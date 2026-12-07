Read README and /docs before starting on a new task.

Never commit anything to git unless explicitly asked by user. When asked, work on a branch and open a pull request; before opening one, go through "Reviewing a pull request" in CONTRIBUTING.md as its reviewer will, and fill in the template's "Memory bank" part: the "PR docs" check fails a PR that changes code without `memory/`, or decides something without an ADR, unless its description says why ([ADR 0003](memory/adr/0003-pull-requests-keep-the-memory-bank-up-to-date.md)).
Do not launch dev server yourself, ask user to do that instead

## Verification

Run `yarn lint:full` to check the project (oxlint with type checks, oxfmt, knip, jscpd, `scripts/check-source.ts`, and the ADR index with `scripts/check-pr-docs.ts`).
Run `yarn typecheck` for TypeScript alone, and `yarn build` to build the site.
Run `yarn format` after you're done with the code.

## Lint rules

`yarn lint` turns these into errors ([ADR 0001](memory/adr/0001-lint-rules-against-shortcuts.md)). When one fires, fix the code; don't silence it.

- `any`, or a value typed `any` (`JSON.parse`, `response.json()`, a database row): type it `unknown` and narrow it with a check, or give the call a type.
- A narrowing `as` (`no-unsafe-type-assertion`): check the value (`typeof`, `in`, `instanceof`, a type guard that throws on a bad shape) or fix the type where it comes from. Never `as unknown as`. Tests may assert. A value from outside (JSON, a form, a database row, an event's target) goes through one named guard where it comes in; add a guard beside its type rather than a cast. A discriminated union narrows by its tag.
- `@ts-ignore`: never; `@ts-expect-error` with the reason after it.
- A lint directive (`oxlint-disable-next-line`): only for a rule that is wrong in that place, naming the rule, with `--` and why.
- An import cycle: move what both files need into a third, or pass it in.
- TODO, FIXME, HACK: finish the work, or name what is left in the pull request. Comments that explain why the code is so are welcome.
- TypeScript 7 ([ADR 0002](memory/adr/0002-typescript-7.md)): `import type` for types, no `enum` or parameter properties.

## Memory Bank (SSoT)

The memory bank lives in `memory/` and is the single source of truth for requirements, decisions, and plans.

Annotated references:

- [memory/index.md](memory/index.md) — Main memory bank index (navigation to spec/plans/adr/mbb). Read to quickly find the SSoT for a topic and avoid creating orphan documents.
- [memory/mbb/index.md](memory/mbb/index.md) — Memory bank "bible": rules for SSoT, annotated links, duo pattern, and indexes. Read before creating new documents to follow standards and avoid duplicates.
- [memory/structure.md](memory/structure.md) — Repository structure by folders (apps/packages) and layer boundaries. Read to place code correctly and keep business logic out of UI/CLI.
- [memory/spec/index.md](memory/spec/index.md) — Specifications (WHAT). Read to implement domain rules and integrations correctly.
- [memory/adr/index.md](memory/adr/index.md) — ADRs (WHY). Read to avoid accidentally reversing decisions and to understand trade-offs.
- [memory/plans/index.md](memory/plans/index.md) — Epic/feature plans and scenarios. Read to deliver work as vertical slices with automated verification.

## Lessons Learned & Insights

During task execution, capture friction and undocumented knowledge as you go:

- **Lessons learned** (`xxx-lessons-learned.md`) — Log moments where you hit difficulties due to unclear, missing, or incorrect documentation. Anything you weren't prepared for.
- **Insights** (`xxx-insights.md`) — Log any task-relevant information that turned out to be important but wasn't documented anywhere.

Place these files in the task's working directory.

When the task is complete, process all lessons learned and insights files:

1. Identify what was undocumented, unclear, insufficiently detailed, or wrong.
2. Update the memory bank with the relevant findings.
3. Verify against MBB principles before merging — don't pull in noise, only meaningful improvements.

This creates a self-improving documentation cycle grounded in practice.

## Tools

Local cli tools like `gh`, `gcloud`, `vercel` and `supabase` are set up and configured. Use them when necessary.

# ADR 0003 - Pull requests keep the memory bank up to date, checked on GitHub

Status: Active (2026-12-07)

## Decision

- **A pull request that changes code changes `memory/` too**: the spec or plan that says what the code now does. Code is any file but `memory/`, `docs/`, `content/`, `public/`, Markdown and `yarn.lock`.
- **A pull request that decides something has an ADR**, new or amended: one that adds or removes a package, or changes `.oxlintrc.json`, `.oxfmtrc.json`, `tsconfig.json`, `next.config.ts`, `vite.config.ts`, `vercel.json`, `knip.json`, `jscpd.config.json` or a workflow.
- **Either can be excused, with a reason, in the pull request's description**: a line `Memory: none, <why>` or `ADR: none, <why>`. The template (`.github/pull_request_template.md`) asks for it.
- **Every ADR is listed in `memory/adr/index.md`, and the index links no ADR that is gone.**
- **GitHub checks it on every pull request** (`.github/workflows/pr-docs.yml`, "PR docs"), again when the description is edited; `yarn lint:full` checks the index (`yarn lint:docs`). The rules are `scripts/lib/pr-docs.ts`, the same file in every project made from this template; a change to it is made in all of them.

## Why

The memory bank is the source of truth only while it keeps up with the code; an agent reads it before it reads the code, so a stale spec misleads every task after.

- **What a file is, not what a change means.** A script can't tell an important decision from a small one; it can tell that a config or the package list changed, and it asks. The reviewer judges the rest (CONTRIBUTING.md, "Reviewing a pull request").
- **A reason, not a ban.** A typo fix needs no spec change; saying so takes one line, and the reason can be reviewed.
- **No model in the check.** Judging the diff with an LLM would need an API key on the repository and would not give the same answer twice.

## Trade-offs

- **A change can pass with the wrong document touched**: the check sees that `memory/` changed, not that the right part did.
- **A decision made in code alone** (a new module boundary, a new table) is not caught; the review checklist asks for it.
- **No tests here for the check's rules**: the template has no test runner; they are tested where one is (`scripts/pr-docs.test.ts` in the assessment repo).

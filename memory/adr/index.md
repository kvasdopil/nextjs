# ADR - Index

Status: Draft (2026-03-26)

This section stores durable architectural and policy decisions. Create a numbered ADR when a tradeoff should not have to be rediscovered later.

Related documents:

- [Artifact types](../mbb/artifacts.md): Explains what belongs in an ADR versus a spec or plan. Read this before creating a new decision record.
- [Authoring workflows](../mbb/workflows.md): Step-by-step guidance for recording a new architectural decision. Read this when adding the next ADR.
- [Examples](../mbb/examples.md): Short ADR example and template. Read this if you want a concrete starting point.

Decisions:

- [0001 Lint rules against the shortcuts an agent takes](0001-lint-rules-against-shortcuts.md): No `any` or values typed `any`, no narrowing `as` outside tests (a value from outside is checked where it comes in, by a named guard), no `@ts-ignore`, every lint directive names its rule and says why, no import cycles, no TODO/FIXME/HACK comments; comments that say why stay. Read this before turning a rule off or casting a value.
- [0002 TypeScript 7, with the strict module options](0002-typescript-7.md): TypeScript 7.0.2, versions pinned exactly and kept the same across projects; `verbatimModuleSyntax`, `erasableSyntaxOnly`, `types: ["node"]`. Read this before adding a dependency or a compiler option.
- [0003 A review subagent checks that the memory bank and ADRs keep up with a change](0003-a-review-subagent-checks-the-memory-bank.md): Before a PR is opened or updated, the `pr-review` subagent (`.claude/agents/pr-review.md`, the same in every project) reviews the branch: whether `memory/` still says what the code does, whether each decision has an ADR, then the CONTRIBUTING checklist; it reports, the author fixes. Not a CI check: a script sees file names, not meaning. Read this before changing how pull requests are reviewed.

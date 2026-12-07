// Whether a pull request keeps the memory bank up to date: what changed in the code is in memory/, and a change that
// decides something has its ADR. Shared by every project made from github.com/kvasdopil/nextjs; the same file in each.
// Checked by scripts/check-pr-docs.ts, on every pull request (.github/workflows/pr-docs.yml) and by `yarn lint:full`.

export interface PrDocs {
  /** The files the pull request changes, from the repository's root. */
  changed: string[];
  /** The pull request's description; null when there is none to read (run locally). */
  body: string | null;
  /** The ADR files in memory/adr/ as the pull request leaves them (`0001-some-decision.md`). */
  adrs: string[];
  /** memory/adr/index.md as the pull request leaves it. */
  index: string;
  /** The packages package.json names (dependencies and devDependencies), before and after. */
  packages: { before: string[]; after: string[] };
}

/** Files that are not code: a change to only these needs no memory update. */
const NOT_CODE = [
  /^memory\//,
  /^docs\//,
  /^content\//,
  /^public\//,
  /\.md$/,
  /^yarn\.lock$/,
  /^\.gitignore$/,
];

/** Files whose change decides how the project is built, checked or run. */
const DECISIONS = [
  /^\.oxlintrc\.json$/,
  /^\.oxfmtrc\.json$/,
  /^tsconfig\.json$/,
  /^next\.config\.ts$/,
  /^vite\.config\.ts$/,
  /^vercel\.json$/,
  /^knip\.json$/,
  /^jscpd\.config\.json$/,
  /^\.github\/workflows\//,
];

const ADR_FILE = /^memory\/adr\/\d{4}-[^/]+\.md$/;

/** A line in the description that says why nothing needs writing: `Memory: none, <why>` or `ADR: none, <why>`. */
const excused = (body: string | null, what: "Memory" | "ADR") =>
  body !== null && new RegExp(`^\\s*${what}: none\\b[,:.\\s-]*\\S.{9,}$`, "mi").test(body);

/** What the ADR index and the ADR files disagree on. */
export function adrIndexProblems(adrs: string[], index: string): string[] {
  const linked = new Set([...index.matchAll(/\]\((\d{4}-[^)\s]+\.md)\)/g)].map((m) => m[1]));
  return [
    ...adrs
      .filter((adr) => !linked.has(adr))
      .map(
        (adr) =>
          `memory/adr/${adr} is not in memory/adr/index.md: add a line for it there, with what it decides and when to read it.`,
      ),
    ...[...linked]
      .filter((adr) => !adrs.includes(adr))
      .map(
        (adr) =>
          `memory/adr/index.md links to ${adr}, which is not in memory/adr/: fix the link, or restore the ADR (a decision that no longer holds is marked Superseded, not deleted).`,
      ),
  ];
}

/** What the pull request leaves undocumented, each said as what to do about it. */
export function prDocsProblems(pr: PrDocs): string[] {
  const out = adrIndexProblems(pr.adrs, pr.index);
  if (pr.body === null) return out;

  const code = pr.changed.filter((f) => !NOT_CODE.some((p) => p.test(f)));
  const memory = pr.changed.some((f) => f.startsWith("memory/"));
  if (code.length > 0 && !memory && !excused(pr.body, "Memory"))
    out.push(
      [
        `The code changes (${code.slice(0, 5).join(", ")}${code.length > 5 ? ", …" : ""}) but nothing in memory/ does.`,
        "Update the spec or plan that describes what changed (memory/spec/, memory/plans/).",
        "If no document there says anything this change affects, add a line to the pull request's description:",
        "`Memory: none, <why>`.",
      ].join(" "),
    );

  const added = pr.packages.after.filter((p) => !pr.packages.before.includes(p));
  const removed = pr.packages.before.filter((p) => !pr.packages.after.includes(p));
  const decisions = [
    ...pr.changed.filter((f) => DECISIONS.some((p) => p.test(f))),
    ...added.map((p) => `adds ${p}`),
    ...removed.map((p) => `removes ${p}`),
  ];
  const adr = pr.changed.some((f) => ADR_FILE.test(f));
  if (decisions.length > 0 && !adr && !excused(pr.body, "ADR"))
    out.push(
      [
        `This decides something (${decisions.join(", ")}) and no ADR records it.`,
        "Write one (memory/adr/NNNN-<what-is-decided>.md, the next number, listed in memory/adr/index.md) or change",
        "the ADR it amends. If it decides nothing new, add a line to the pull request's description:",
        "`ADR: none, <why>`.",
      ].join(" "),
    );
  return out;
}

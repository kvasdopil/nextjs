// Checks that the memory bank keeps up with the code (scripts/lib/pr-docs.ts). Locally (`yarn lint:full`) only that the
// ADR index and the ADRs agree; on a pull request (.github/workflows/pr-docs.yml, which sets PR_BODY and BASE_REF) also
// that what changed is written down.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { prDocsProblems } from "./lib/pr-docs.ts";

const ROOT = join(import.meta.dirname, "..");
const git = (...args: string[]) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" });

/** The package names a package.json lists, from its text; none when there is no such file. */
function packagesOf(text: string | null): string[] {
  if (text === null) return [];
  const json: unknown = JSON.parse(text);
  if (typeof json !== "object" || json === null) return [];
  return ["dependencies", "devDependencies"].flatMap((field) => {
    const list: unknown = Reflect.get(json, field);
    return typeof list === "object" && list !== null ? Object.keys(list) : [];
  });
}

const inPr = "PR_BODY" in process.env;
const base = process.env.BASE_REF ?? "origin/main";
const before = (path: string) => {
  try {
    return git("show", `${base}:${path}`);
  } catch {
    return null;
  }
};

const problems = prDocsProblems({
  changed: inPr ? git("diff", "--name-only", `${base}...HEAD`).split("\n").filter(Boolean) : [],
  body: inPr ? (process.env.PR_BODY ?? "") : null,
  adrs: readdirSync(join(ROOT, "memory/adr")).filter((f) => /^\d{4}-.+\.md$/.test(f)),
  index: readFileSync(join(ROOT, "memory/adr/index.md"), "utf8"),
  packages: inPr
    ? {
        before: packagesOf(before("package.json")),
        after: packagesOf(readFileSync(join(ROOT, "package.json"), "utf8")),
      }
    : { before: [], after: [] },
});

if (problems.length) {
  console.error(
    ["The memory bank is behind the code:", ...problems.map((p) => `- ${p}`)].join("\n"),
  );
  process.exit(1);
}

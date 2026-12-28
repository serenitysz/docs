// Writes again what the site takes from Serenity: the JSON Schema of the config, and the facts of each
// rule with what it says of its example. It runs the serenity of the PATH, or the one in $SERENITY.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const serenity = (...args) => execFileSync(process.env.SERENITY ?? "serenity", args, { encoding: "utf8" });

// The packages whose import the examples leave out.
const imports = ["context", "encoding/json", "errors", "fmt", "io", "log", "math", "net/http", "os", "regexp", "runtime",
  "slices", "sort", "strconv", "strings", "sync", "sync/atomic", "testing", "time"];

function goFile(code) {
  if (/^package /m.test(code)) return code + "\n";
  const used = imports.filter(path => new RegExp("\\b" + path.split("/").pop() + "\\.").test(code));
  return "package example\n\n" + used.map(path => `import "${path}"\n\n`).join("") + code + "\n";
}

// The code of a rule about paths starts with the one of its file.
const pathOf = code => code.match(/^\/\/ (.+\.go)\n/)?.[1] ?? (code.includes("testing.") ? "example_test.go" : "example.go");

const { rules } = JSON.parse(serenity("explain", "-f", "json"));
const folder = mkdtempSync(join(tmpdir(), "serenity-"));
const config = join(folder, "serenity.json");

for (const { name, examples } of rules) {
  if (!examples) continue;
  const file = join(folder, name, pathOf(examples.wrong));
  const check = (...flags) => JSON.parse(serenity("check", "-c", config, "-f", "json", "--fail-on", "never", ...flags, file)).diagnostics;

  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(config, JSON.stringify({ linter: { preset: "none", rules: { [name]: examples.with ?? "warn" } }, cache: { use: false } }));
  writeFileSync(file, goFile(examples.wrong));
  const [issue] = check();
  if (!issue) throw new Error("no issue in the example of " + name);
  examples.message = issue.message;

  if (issue.fix === "none") continue;
  examples.fix = issue.fix;
  check("--write", "--unsafe");
  examples.fixed = readFileSync(file, "utf8") === goFile(examples.right);
}

rmSync(folder, { recursive: true });
writeFileSync("public/schema.json", serenity("schema"));
writeFileSync("src/data/rules.json", JSON.stringify(rules, null, 2) + "\n");

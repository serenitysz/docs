import { fixes, groups, rules, type Rule } from "./rules";

export const repository = "https://github.com/serenitysz/serenity";
export const skillCommand = "npx skills add serenitysz/docs --all";
export const installCommand = "go install github.com/serenitysz/serenity@latest";
export const site = "https://serenity-website-amber.vercel.app";

export type Block = string | { code: string; language?: string; filename?: string }
  | { table: { head: string[]; rows: string[][]; plain?: boolean } } | { note: string } | { list: string[] }
  | { rules: Rule[] } | { compare: Rule } | { generator: true };
export type Section = { id: string; title: string; blocks: Block[]; step?: boolean };
export type Page = {
  path: string;
  title: string;
  group: string;
  intro: string;
  sections: Section[];
  rule?: Rule;
};

const section = (id: string, title: string, ...blocks: Block[]): Section => ({ id, title, blocks });
const step = (id: string, title: string, ...blocks: Block[]): Section => ({ id, title, blocks, step: true });
const table = (head: string[], rows: string[][]): Block => ({ table: { head, rows } });
const grid = (head: string[], rows: string[][]): Block => ({ table: { head, rows, plain: true } });
const list = (...items: string[]): Block => ({ list: items });

export const rulePath = (rule: Rule) => "/docs/rules/" + rule.name;
export const ruleConfig = (rule: Rule) => JSON.stringify({
  linter: { rules: { recommended: false, [rule.group]: { [rule.key]: rule.options ? { severity: "warn", ...rule.options } : "warn" } } },
}, null, 2);

const sampleOutput = `Warn • use-slice-capacity (10) [fixable]
orders.go:6:2

  5 │ func Totals(orders []Order) []int {
> 6 │     totals := []int{}
    │     ^
  7 │     for _, o := range orders {

Hint:
  provide slice capacity when initializing "totals" in function "Totals"

──────────────────
1 issue found (1 warning), 1 issue is fixable. Use --write to apply automatic fixes.`;

const presetRows = (preset: "recommended" | "strict") => rules
  .filter(rule => rule.presets?.[preset])
  .map(rule => [`[${rule.name}](${rulePath(rule)})`, groups[rule.group], "`" + rule.presets![preset] + "`"]);

const fixRows = () => rules.filter(rule => rule.fix !== "Manual")
  .map(rule => [`[${rule.name}](${rulePath(rule)})`, rule.fix, rule.rewrite ?? ""]);

export const pages: Page[] = [
  {
    path: "/docs", title: "Getting started", group: "Essentials",
    intro: "Install Serenity and run your first lint check on a Go project in minutes.",
    sections: [
      step("installation", "Install Serenity",
        "With [Go](https://go.dev/dl/) installed, run this command in your terminal. It places the `serenity` binary in `$(go env GOPATH)/bin`, so make sure that directory is on your `PATH`.",
        { code: installCommand + "\nserenity --version" },
        "Prefer a binary? [GitHub Releases](https://github.com/serenitysz/serenity/releases) has archives for Linux, macOS and Windows on `amd64` and `arm64`. To build from source, clone the repository and run `go build`.",
        { code: "git clone https://github.com/serenitysz/serenity.git\ncd serenity\ngo build -o serenity ." },
        "Later, `serenity update` installs the newest version. See [Update Serenity](/docs/cli#update)."),
      step("first-check", "Run your first check",
        "Open the directory containing `go.mod` and check every package. Serenity accepts Go patterns such as `./...`, directories and single files.",
        { code: "serenity check ./..." },
        "Each diagnostic shows the severity, the rule name and ID, the location, a short code frame and a hint. A clean run prints nothing and exits with `0`.",
        { code: sampleOutput, language: "text", filename: "Output" },
        "Without a config file, Serenity uses the [recommended preset](/docs/configuration#presets), stops after 20 issues, caches results and never edits files. Add `--max-issues 0` to see every issue."),
      step("safe-fixes", "Apply safe fixes",
        "Diagnostics marked `[fixable]` have a safe rewrite. Add `--write` to apply them. Only the code that a fix is about changes.",
        { code: "serenity check --write ./..." },
        "Fixed issues are reported with a `[fixed]` label and no longer fail the run. Review the diff, run the check again and test the affected packages.",
        { code: "git diff\nserenity check ./...\ngo test ./..." }),
      step("setup", "Configure your project",
        "Create a config file so every developer and CI job runs the same rules. `serenity init` writes `serenity.json` with the recommended preset. The wizard also lets you choose the path and the strict preset.",
        { code: "serenity init --interactive" },
        "Commit the file next to `go.mod`. Serenity finds it from any subdirectory."),
      section("next-steps", "Next steps",
        list(
          "Browse the [lint rules](/docs/rules) and choose the ones your team needs.",
          "Get results as JSON, SARIF or pull request annotations with [output formats](/docs/output).",
          "Learn how the [cache](/docs/cache) keeps repeated checks fast.",
          "Give your [coding agent](/docs/agents) the Serenity skill.",
          "Check every pull request with [GitHub Actions](/docs/ci).",
        )),
    ],
  },
  {
    path: "/docs/configuration", title: "Configuration", group: "Essentials",
    intro: "Choose the checks your team needs and share them across local runs and CI.",
    sections: [
      section("create", "Create a config",
        "`serenity init` writes `serenity.json` in the current directory with the recommended preset and the address of the [JSON schema](/schema.json), so editors complete and check the keys. Everything else keeps its [default](#reference). It fails if the folder already has a config.",
        { code: "serenity init" },
        "The wizard asks for the file path, which ends in `.json` or `.jsonc`, and the strict preset. If the file exists, the wizard asks before replacing it.",
        { code: "serenity init --interactive" }),
      section("generator", "Config generator",
        "Choose individual rules, then copy or download the file to your module root. The generator sets `recommended` to `false` and lists every rule, so a rule you leave out stays off.",
        { generator: true }),
      section("discovery", "File discovery",
        "Serenity picks one config file, in this order:",
        list(
          "The path given to `--config` (or `-c` on `check`), a `.json` or `.jsonc` file.",
          "The path in the `SERENITY_CONFIG_PATH` environment variable. If that file is missing, the command fails with exit code `2`.",
          "The first file found walking up from the working directory. In each directory Serenity looks for `serenity.json` or `serenity.jsonc`.",
        ),
        "A folder with both files is a configuration error (exit code `2`), since Serenity would have to guess which one you mean.",
        "Without a file, Serenity uses the recommended preset. Run `serenity status` to see which file is found and whether it is valid. A `--config` path that does not exist is a configuration error (exit code `2`).",
        { code: "serenity status\nserenity check --config ./ci/serenity.json ./..." }),
      section("presets", "Presets",
        "With `recommended` set to `true`, Serenity turns on the rules below and keeps any rule you configure yourself. To change a recommended rule, list it in its group. To turn one off, set it to `\"off\"`. To run only the rules you list, set `recommended` to `false`.",
        { code: '{\n  "linter": {\n    "rules": {\n      "bestPractices": {\n        "noMagicNumbers": "off",\n        "maxParams": { "max": 8 }\n      }\n    }\n  }\n}', language: "json", filename: "serenity.json" },
        grid(["Rule", "Group", "Recommended severity"], presetRows("recommended")),
        "The recommended preset also sets [max-params](/docs/rules/max-params) to 5 and [max-func-lines](/docs/rules/max-func-lines) to 20 when you don't give a `max`.",
        "The strict preset is only available through `serenity init --interactive`. It writes an explicit config with `recommended` set to `false`, every listed rule at `error` and a limit of 10 issues.",
        grid(["Rule", "Group", "Strict severity"], presetRows("strict")),
        "Strict sets `max-params` to 4, `max-func-lines` to 40, `max-line-length` to 80 and `receiver-name` to 1 character."),
      section("rules", "Rule settings",
        "Rules live under `linter.rules`, grouped by domain. A rule is its severity, `error`, `warn`, `info` or `off`, or an object with `severity` and options such as `max`, `packages`, `pattern`, `maxSize` or `maxUnnamedSameType`. Each [rule page](/docs/rules) lists them. Every rule also takes [`exclude`](#exclude) and [`fix`](/docs/fixes#per-rule).",
        { code: `{
  "linter": {
    "rules": {
      "recommended": false,
      "imports": {
        "noDotImports": "error",
        "disallowedPackages": { "severity": "warn", "packages": ["log"] }
      },
      "complexity": {
        "maxLineLength": { "severity": "warn", "max": 100 }
      }
    },
    "issues": { "max": 50 }
  }
}`, language: "json", filename: "serenity.json" },
        "Set `use` to `false` in a group to turn all its rules off without removing them.",
        "Use the CLI name (such as `no-dot-imports`) in [suppressions](/docs/suppressions) and the config key (such as `noDotImports`) in this file."),
      section("comments", "Comments",
        "Both file names accept `//` and `/* */` comments and trailing commas. Editors highlight comments in a `.jsonc` file without any setup.",
        { code: `{
  // The team's rules: see CONTRIBUTING.md.
  "linter": {
    "rules": { "recommended": true },
    "issues": { "max": 50 }, /* 0 means no limit */
  },
}`, language: "json", filename: "serenity.jsonc" },
        "Serenity does not read YAML or TOML. A `serenity.yaml`, `serenity.yml` or `serenity.toml` is a configuration error, so an old file is never ignored in silence: convert it to `serenity.json` with the same keys."),
      section("mistakes", "Mistakes",
        "A config that Serenity does not understand stops the run with exit code `2`: a key that does not exist, the wrong type of value, a malformed pattern, or a rule without the option it needs. Every problem is listed at once, with its line and column and the closest valid name.",
        { code: `config error: 2 problems in the config file
  serenity.json:4:23: unknown key "maxFuncLine"; did you mean "maxFuncLines"?
  serenity.json:7:15: unknown value "warning" for linter.failOn; did you mean "warn"?
hint: every key and its values: ${site}/docs/configuration#reference`, language: "text", filename: "stderr" },
        "`serenity status` makes the same check without linting. With `-f json`, `serenity check` returns the problems [as data](/docs/output#errors)."),
      section("fail-on", "Failing the run",
        "`linter.failOn` sets the lowest severity that makes `serenity check` exit with `1`. Issues below it are still reported. Issues fixed during the run never fail it. `--fail-on` overrides the setting for one run.",
        table(["Value", "Exit code 1 when"], [
          ["error", "An `error` issue remains."],
          ["warn", "An `error` or `warn` issue remains. This is the default."],
          ["info", "Any issue remains."],
          ["never", "Never. Useful while you adopt a new rule."],
        ]),
        { code: '{\n  "linter": {\n    "failOn": "error"\n  }\n}', language: "json", filename: "serenity.json" }),
      section("exclude", "Skipping files",
        "`go.exclude` is a list of globs of files that no rule checks. Folders that match are not even read, and a file you name on the command line is skipped too. Each rule also takes an `exclude` list: that rule skips the files, and every other rule still checks them. Patterns are relative to the folder that holds the config file and always use `/`, on Windows too.",
        list(
          "Patterns read as in `.gitignore`. One without a `/` matches a file or folder name at any depth: `*_test.go`, `mocks`.",
          "One with a `/` at its start or in its middle matches from the config folder: `internal/gen/*.go`, `/main.go`. A leading `./` means the same.",
          "A pattern that matches a folder covers everything in it: `internal/gen` and `internal/gen/` skip the whole folder. A trailing `/` matches folders only.",
          "`**` matches any number of folders, none included: `**/*.pb.go`, `internal/gen/**`.",
          "A malformed pattern, or one that can match nothing, such as `../shared/**`, is a configuration error (exit code `2`).",
        ),
        { code: '{\n  "go": { "exclude": ["internal/gen", "*_mock.go"] },\n  "linter": {\n    "rules": {\n      "bestPractices": {\n        "noMagicNumbers": { "exclude": ["*_test.go"] }\n      },\n      "complexity": {\n        "maxLineLength": { "severity": "warn", "max": 120, "exclude": ["*_test.go"] }\n      }\n    }\n  }\n}', language: "json", filename: "serenity.json" },
        "`go.maxFileSize` skips files larger than a number of bytes. `--max-file-size` overrides it.",
        "To silence one place rather than a whole file, use a [suppression comment](/docs/suppressions)."),
      section("generated", "Generated files",
        "Serenity skips files with the standard marker of generated Go code: a line that matches `// Code generated … DO NOT EDIT.` before the `package` clause. Set `go.generated` to `lint` to check them too. Their issues are then reported without a fix, since the generator would overwrite it.",
        { code: '{\n  "go": { "generated": "lint" }\n}', language: "json", filename: "serenity.json" }),
      section("limits", "Issue limit",
        "`linter.issues.max` caps how many issues one run reports. `0` means no limit, as does setting `linter.issues.use` to `false`. `--max-issues` on the command line overrides both. A limited run reports the first issues by path and then by position, the same ones on every machine and with any number of workers. Runs that apply fixes ignore the limit, so every fix is reported."),
      section("performance", "Performance",
        "`performance.caching` reuses results for unchanged packages and `performance.threads` sets the number of workers. See [Cache and performance](/docs/cache) for how the cache works and how to keep it in CI."),
      section("reference", "All keys",
        table(["Key", "Default", "Description"], [
          ["$schema", "—", "Schema URL for editor validation. You can use [this site's schema](/schema.json)."],
          ["linter.use", "`true`", "`false` checks nothing, with a warning."],
          ["linter.rules.recommended", "`true`", "Turns on the [recommended preset](#presets)."],
          ["linter.rules.<group>.use", "`true`", "`false` turns off every rule of the group, those of the preset too."],
          ["linter.rules.<group>.<rule>", "—", "The [severity](#rules) of a rule, or an object with `severity` and its options."],
          ["linter.rules.<group>.<rule>.severity", "`warn`", "`error`, `warn`, `info` or `off`. A recommended rule defaults to its severity in the preset."],
          ["linter.rules.<group>.<rule>.exclude", "—", "Globs of files the rule [skips](#exclude), relative to the config folder."],
          ["linter.rules.<group>.<rule>.fix", "—", "What [applies its fixes](/docs/fixes#per-rule): `safe`, `unsafe` or `none`."],
          ["linter.failOn", "`warn`", "Lowest severity that [fails the run](#fail-on): `error`, `warn`, `info` or `never`."],
          ["linter.issues.use", "`true`", "`false` lifts the issue limit."],
          ["linter.issues.max", "`20`", "Maximum issues per run. `0` means no limit."],
          ["performance.use", "`true`", "`false` ignores `caching` and `threads`: no cache, and one worker per CPU."],
          ["performance.caching", "`true`", "Reuses results for unchanged packages. See [Cache and performance](/docs/cache)."],
          ["performance.threads", "CPUs", "Number of parallel workers."],
          ["go.generated", "`skip`", "What to do with [generated files](#generated): `skip` or `lint`."],
          ["go.exclude", "—", "Globs of files that [no rule checks](#exclude), relative to the config folder."],
          ["go.maxFileSize", "`0`", "Skips files larger than this many bytes. `0` means no limit."],
        ]),
        "A key you leave out has its default, so `{}` is the same as no config file."),
    ],
  },
  {
    path: "/docs/fixes", title: "Auto-fixes", group: "Essentials",
    intro: "Learn which changes Serenity can make and how to verify the result.",
    sections: [
      section("modes", "Fix modes",
        "Serenity only edits files when you ask it to. Nothing in the config changes that: without `--write`, a check only reads.",
        grid(["Mode", "Command", "Effect"], [
          ["Report only", "`serenity check ./...`", "Reports issues and marks the ones that can be fixed."],
          ["Safe fixes", "`serenity check --write ./...`", "Applies safe fixes. The rest of each file stays as it is."],
          ["Unsafe fixes", "`serenity check --write --unsafe ./...`", "Also applies fixes that can change behavior or the build."],
        ]),
        "`--unsafe` without `--write` is a usage error (exit code `2`)."),
      section("labels", "Read the labels",
        "Each diagnostic header ends with a label that tells you what Serenity can do with it. In `--format json` the same information is in the `fix` field.",
        table(["Label", "JSON fix", "Meaning"], [
          ["[fixable]", "`safe`", "Run with `--write` to fix it."],
          ["[unsafe fix]", "`unsafe`", "Run with `--write --unsafe` to fix it."],
          ["[fixed]", "`fixed`", "Serenity changed the file during this run."],
          ["no label", "`none`", "You fix the code yourself."],
        ]),
        "The summary line repeats the counts, for example `1 issue is fixable with --write and 1 issue requires --write --unsafe to apply automatic fixes`."),
      section("catalog", "What each fix changes",
        grid(["Rule", "Fix", "Rewrite"], fixRows())),
      section("write", "Apply safe fixes",
        "Run the fix on the smallest path you want to change. Serenity edits only the code that each fix is about.",
        { code: "serenity check --write ./internal/api/..." },
        list(
          "The rest of the file stays the same, byte for byte: formatting, comments and line breaks.",
          "A file formatted with `gofmt` stays formatted, for example when a shorter line leaves the comments next to it out of line.",
          "A fix that would delete a comment is not offered. The issue is reported without a label.",
          "A file that changes on disk while Serenity runs is left alone, with a warning.",
        ),
        "One fix can make room for another, so Serenity checks the files it changed again and goes on until no fix is left. It stops after 10 passes, with a warning that names the rules, if two rules keep undoing each other. In `--format json`, `summary.fixPasses` says how many passes it took.",
        { note: "Runs that apply fixes ignore the issue limit, so every fix is reported. Use the path to control which files Serenity can change." }),
      section("unsafe", "Unsafe fixes",
        "Unsafe fixes are correct in most code but can change behavior or break the build somewhere else. Run them on a small path, then build and test.",
        list(
          "[context-first-param](/docs/rules/context-first-param) moves `context.Context` to the front of the signature, but does not update callers or interfaces.",
          "[error-not-wrapped](/docs/rules/error-not-wrapped) wraps returned errors, so callers comparing with `==` (such as `err == io.EOF`) stop matching.",
          "[boolean-literal-expressions](/docs/rules/boolean-literal-expressions) simplifies comparisons on values that may not be a plain `bool`.",
        ),
        { code: "serenity check --write --unsafe ./internal/api/...\ngo build ./..." }),
      section("per-rule", "Change what applies a fix",
        "Whether a fix is safe also depends on your project. `fix`, in the [settings of a rule](/docs/configuration#rules), decides it for all the fixes of that rule.",
        table(["Value", "What applies the fixes of the rule"], [
          ["safe", "`--write`, even those that Serenity marks as unsafe."],
          ["unsafe", "Only `--write --unsafe`, even those that Serenity marks as safe."],
          ["none", "Nothing. The rule still reports its issues."],
        ]),
        { code: `{
  "linter": {
    "rules": {
      "errors": {
        "errorStringFormat": { "severity": "warn", "fix": "unsafe" },
        "errorNotWrapped": { "severity": "warn", "fix": "none" }
      },
      "bestPractices": {
        "useSliceCapacity": { "fix": "safe" }
      }
    }
  }
}`, language: "json", filename: "serenity.json" },
        "With this config, `--write` also preallocates slices declared with `var`, error messages change only with `--unsafe`, and Serenity never wraps an error for you. The [labels](#labels), the counts and the JSON output follow the config.",
        "Without `fix`, each fix is safe or unsafe as [listed above](#catalog). In a rule that has no fix, the setting changes nothing."),
      section("verify", "Verify changes",
        "Fixed issues do not fail the run: a `--write` run exits with `0` when every remaining issue is below [`failOn`](/docs/configuration#fail-on). Inspect the diff, run a fresh check and run your tests.",
        { code: "git diff\nserenity check ./...\ngo test ./..." }),
    ],
  },
  {
    path: "/docs/output", title: "Output formats", group: "Guides",
    intro: "Print results for people, editors, scripts, coding agents and GitHub, from a single run.",
    sections: [
      section("formats", "Formats",
        "Choose a format with `--format` (short `-f`). Without one, Serenity prints the `pretty` format.",
        table(["Format", "Stream", "Use it for"], [
          ["pretty", "stderr", "People in a terminal: code frame, hint and summary. The default."],
          ["concise", "stdout", "One line per issue, for editors, `grep` and agents on a token budget."],
          ["json", "stdout", "One JSON document with a summary and every diagnostic, for scripts and agents."],
          ["sarif", "stdout", "SARIF 2.1.0 for GitHub code scanning and other SARIF viewers."],
          ["github", "stdout", "GitHub Actions annotations on the pull request diff."],
        ]),
        "Every format lists issues sorted by path, line, column and rule, so the output is the same from one run to the next."),
      section("pretty", "Pretty",
        { code: sampleOutput, language: "text", filename: "serenity check ./..." },
        list(
          "**Header:** severity (`Error`, `Warn` or `Info`), rule name, numeric rule ID and an optional [fix label](/docs/fixes#labels).",
          "**Location:** `file:line:column`, relative to the working directory when possible.",
          "**Frame:** the reported line with one line of context on each side. A caret marks the column. Long lines are cropped around it.",
          "**Hint:** what is wrong, with names from your code such as the function or variable.",
          "**Summary:** the total, the count per severity, how many issues [comments suppress](/docs/suppressions) and what can be fixed.",
        )),
      section("concise", "Concise",
        "One `path:line:col: severity rule: message` line per remaining issue. Fixable issues end with `[fixable]` or `[unsafe fix]`. Fixed issues are left out.",
        { code: `orders.go:6:2: warn use-slice-capacity: provide slice capacity when initializing "totals" in function "Totals" [fixable]
orders.go:14:13: warn no-magic-numbers: extract magic number "500" into a named constant in function "Discount"
orders.go:15:18: warn no-magic-numbers: extract magic number "10" into a named constant in function "Discount"`, language: "text", filename: "serenity check -f concise ./..." }),
      section("json", "JSON",
        "One document per run. It is the most complete format: fixed issues stay in it with `\"fix\": \"fixed\"`.",
        { code: `{"version":1,"serenity":"1.0.0","summary":{"total":1,"errors":0,"warnings":1,"infos":0,"fixable":1,"unsafeFixable":0,"fixed":0,"suppressed":0,"failOn":"warn","failed":true,"limitReached":false},"diagnostics":[
{"rule":"use-slice-capacity","id":10,"severity":"warn","path":"orders.go","line":6,"column":2,"message":"provide slice capacity when initializing \\"totals\\" in function \\"Totals\\"","fix":"safe","docs":"${site}/docs/rules/use-slice-capacity","source":"\\ttotals := []int{}"}
]}`, language: "json", filename: "serenity check -f json ./..." },
        table(["Field", "Description"], [
          ["version", "Document version. It changes only when a field changes meaning or is removed."],
          ["summary.failed", "Whether the run fails under `summary.failOn`. Same as exit code `1`."],
          ["summary.limitReached", "The issue limit may have cut the list. Rerun with `--max-issues 0`."],
          ["summary.fixable / unsafeFixable / fixed", "Counts by fix state."],
          ["summary.fixPasses", "How many [passes](/docs/fixes#write) the fixes took. Only there when something was fixed."],
          ["summary.suppressed", "Issues that [comments suppress](/docs/suppressions). Left out when the run reached its limit."],
          ["diagnostics[].rule / id", "Rule name, as used in [suppressions](/docs/suppressions), and its numeric ID."],
          ["diagnostics[].severity", "`error`, `warn` or `info`."],
          ["diagnostics[].line / column", "1-based. Columns count bytes, as in `go vet`."],
          ["diagnostics[].endColumn", "The column after the last one of the problem, when the rule knows it."],
          ["diagnostics[].fix", "`none`, `safe`, `unsafe` or `fixed`, after the rule's [`fix` setting](/docs/fixes#per-rule)."],
          ["diagnostics[].docs", "Link to the rule's page. The three [special diagnostics](#special) link to that section."],
          ["diagnostics[].source", "The text of the reported line. Left out for fixed issues and for lines over 1 KiB."],
        ]),
        { code: "serenity check -f json ./... | jq '.diagnostics[] | select(.fix == \"safe\")'" }),
      section("sarif", "SARIF",
        "SARIF 2.1.0 with one result per remaining issue and a rule entry, with a documentation link, for each rule that reported. Severities map to `error`, `warning` and `note`. Upload the file to GitHub code scanning to see results in the Security tab; [GitHub Actions](/docs/ci#code-scanning) has a complete workflow.",
        { code: "serenity check -f sarif=serenity.sarif ./..." }),
      section("github", "GitHub annotations",
        "One workflow command per remaining issue. GitHub shows it on the changed line of the pull request. `error` becomes an error annotation, `warn` a warning and `info` a notice.",
        { code: `::warning file=orders.go,line=6,col=2,title=serenity%3A use-slice-capacity::provide slice capacity when initializing "totals" in function "Totals" (fix with serenity check --write)`, language: "text", filename: "serenity check -f github ./..." }),
      section("multiple", "Several outputs at once",
        "Repeat `--format` to write several formats from one lint pass. Add `=file` to send a format to a file instead of its stream. Only one format can write to stdout, and Serenity refuses to write to a `.go` file.",
        { code: "serenity check -f github -f sarif=serenity.sarif ./...\nserenity check -f concise -f json=serenity.json ./..." },
        "When `--format` is not given, Serenity reads the same list, separated by commas, from `SERENITY_FORMAT`.",
        { code: "SERENITY_FORMAT=github,sarif=serenity.sarif serenity check ./..." }),
      section("colors", "Colors",
        "Pretty output is colored only when stderr is a terminal. `FORCE_COLOR` turns colors on, `NO_COLOR` turns them off, and `--no-color` always wins. Machine formats never contain colors."),
      section("hyperlinks", "Links in the terminal",
        "In a terminal that supports hyperlinks, `pretty` and `concise` link each rule name to its page in these docs, and each path to the file. Most terminals open a link with Ctrl+click, or Cmd+click on macOS.",
        "A path opens in the default program for `.go` files. Set `SERENITY_EDITOR` to open it in your editor, at the line and column of the issue.",
        { code: "export SERENITY_EDITOR=vscode # or cursor, zed, idea" },
        list(
          "In the terminals of VS Code, Cursor, Zed and Orca, paths open in that same program, at the line. You do not need `SERENITY_EDITOR` there.",
          "The terminal must accept links to the editor. VS Code asks the first time, and Orca opens only web and file links.",
          "`idea` is for IntelliJ IDEA.",
        ),
        "Serenity turns links on in iTerm2, WezTerm, Ghostty, kitty, Alacritty, foot, Warp, Windows Terminal, GNOME Terminal and others based on VTE, Konsole, tmux 3.4 or newer, and the terminals above. They are off in CI, in pipes, in output files and in terminals it does not know.",
        "`SERENITY_HYPERLINKS=1` turns them on anyway, for example to read the output in a pager, and `SERENITY_HYPERLINKS=0` turns them off. Output files and machine formats never have links.",
        { code: "SERENITY_HYPERLINKS=1 serenity check -f concise ./... | less -R" }),
      section("errors", "When the run fails",
        "If Serenity cannot finish, for example because of an unknown flag, a missing path or an invalid config, it prints a message with a prefix and a hint to stderr and exits with `2` or `3`.",
        { code: `failed: path "nope/" does not exist
hint: pass a Go file, a directory or a pattern such as ./...`, language: "text", filename: "stderr" },
        table(["Prefix", "JSON kind", "Exit code"], [
          ["failed:", "`usage`", "`2`"],
          ["config error:", "`config`", "`2`"],
          ["internal error:", "`internal`", "`3`"],
        ]),
        "The `json` and `sarif` outputs still contain one valid document, so a reader that expects JSON always gets JSON.",
        { code: `{"version":1,"serenity":"1.0.0","error":{"kind":"config","message":"config file \\"nope.json\\" does not exist","hint":"run serenity init to create one, or drop --config to use the recommended preset"}}`, language: "json", filename: "serenity check -f json --config nope.json ./..." },
        "For an invalid config, `error.problems` lists every problem with its `path`, `line`, `column`, `key` and `message`, and a `suggestion` when there is a close valid name.",
        { code: `{"version":1,"serenity":"1.0.0","error":{"kind":"config","message":"serenity.json:4:23: unknown key \\"maxFuncLine\\"; did you mean \\"maxFuncLines\\"?","hint":"every key and its values: ${site}/docs/configuration#reference","problems":[{"path":"serenity.json","line":4,"column":23,"key":"linter.rules.complexity.maxFuncLine","message":"unknown key \\"maxFuncLine\\"; did you mean \\"maxFuncLines\\"?","suggestion":"maxFuncLines"}]}}`, language: "json", filename: "serenity check -f json ./..." }),
      section("special", "Special diagnostics",
        "Three diagnostics do not come from lint rules and cannot be configured.",
        table(["Name", "ID", "Severity", "Meaning"], [
          ["unused-suppression", "`28`", "`warn`", "A `@serenity-ignore` comment covers no issue of its rule."],
          ["invalid-suppression", "`29`", "`warn`", "A `@serenity-ignore` comment has [a mistake](/docs/suppressions#mistakes), such as an unknown rule or no reason."],
          ["parse-error", "`30`", "`error`", "The file has a syntax error and was not linted."],
        ])),
    ],
  },
  {
    path: "/docs/cache", title: "Cache and performance", group: "Guides",
    intro: "How Serenity reuses earlier results, where it keeps them and how to tune parallel work.",
    sections: [
      section("how", "How the cache works",
        "Serenity checks one package directory at a time. After a package is checked, it stores the issues found together with a hash of each file. On the next run, a package whose files, config and Serenity version all match is not parsed or analyzed again: the stored issues are reported instead.",
        list(
          "Files are compared by size and timestamps first, without opening them. If those differ, Serenity compares a hash of the content, so a fresh checkout with new timestamps can still use the cache.",
          "Any change to the config (other than the `performance` section) or a new Serenity version starts fresh.",
          "Editing one file only re-checks its own package.",
          "All packages of a project live in one index file per config, read once when a run starts.",
        )),
      section("enable", "Turn it on or off",
        "The cache is on when `performance.use` and `performance.caching` are both `true`. That is the default.",
        { code: '{\n  "performance": { "caching": false }\n}', language: "json", filename: "serenity.json" },
        "With `caching` set to `false`, Serenity always analyzes every package."),
      section("fixes", "Cache and fixes",
        "The cache stores the fix of each issue too. After a check, `--write` applies the stored fixes and only analyzes the files that they change. Runs with `--unsafe` use the cache in the same way."),
      section("location", "Where it lives",
        "Serenity keeps the cache in `serenity/lint-cache` under your user cache directory.",
        grid(["System", "Default location"], [
          ["Linux", "`$XDG_CACHE_HOME/serenity/lint-cache`, usually `~/.cache/serenity/lint-cache`"],
          ["macOS", "`~/Library/Caches/serenity/lint-cache`"],
          ["Windows", "`%LocalAppData%\\serenity\\lint-cache`"],
        ]),
        "Set `SERENITY_CACHE_DIR` to use another directory. `serenity cache dir` prints the one in use.",
        { code: "SERENITY_CACHE_DIR=.serenity-cache serenity check ./...\nserenity cache dir" }),
      section("size", "See its size",
        "Each project and config has its own index in the cache, and nothing removes the old ones on its own. `serenity cache info` shows how much there is.",
        { code: `Directory:  /home/ana/.cache/serenity/lint-cache
Size:       5.2 MB
Indexes:    3 (one per project and config)
Packages:   428
Oldest:     2026-12-02 09:14
Newest:     2026-12-26 18:29`, language: "text", filename: "serenity cache info" },
        list(
          "`Oldest` and `Newest` are when an index was last written. A run that the cache answers in full writes nothing.",
          "An `Outdated` line appears when there are files that this version of Serenity does not read. They count in the size.",
          "Add `-f json` for a JSON document with `bytes`, `indexes`, `packages`, `oldest`, `newest` and `outdated`.",
        )),
      section("clean", "Clean it",
        "The cache only holds derived data, so you can remove it at any time. The next check analyzes the packages again.",
        { code: "serenity cache clean                  # everything\nserenity cache clean .                # the packages in this directory and below\nserenity cache clean --project ../api # the same, for another project\nserenity cache clean --dry-run        # only show what would be removed" },
        list(
          "A path and `--project` do the same: they remove the packages at or below a directory, for every config. Both can be repeated, and the directory may no longer exist.",
          "Outdated files are only removed when you clean the whole cache, since they do not tell which packages they are for.",
          "Only files that Serenity wrote are removed, even if `SERENITY_CACHE_DIR` is a directory with other files.",
          "A path with nothing in the cache is not an error. The command says so and exits with `0`.",
          "Add `-f json` for a JSON document with `bytes`, `packages`, `dryRun` and `notCached`, the paths that had nothing in the cache.",
        )),
      section("ci", "Keep the cache in CI",
        "Point `SERENITY_CACHE_DIR` at a directory your CI saves between runs. Results are reused when the checkout path stays the same, which is the case on GitHub-hosted runners.",
        { code: `      - uses: actions/cache@v4
        with:
          path: .serenity-cache
          key: serenity-\${{ hashFiles('serenity.json', '**/*.go') }}
          restore-keys: serenity-
      - run: serenity check -f github ./...
        env:
          SERENITY_CACHE_DIR: .serenity-cache`, language: "yaml", filename: ".github/workflows/serenity.yml" }),
      section("workers", "Parallel workers",
        "Each worker reads, parses and checks one file at a time, and moves on to the files of other packages when its own has none left. The number of workers defaults to the number of CPUs Go can use (`GOMAXPROCS`); a run that the cache answers uses fewer, since there is little left to do. Set `performance.threads` to change it, for example on a shared CI machine.",
        { code: '{\n  "performance": { "threads": 4 }\n}', language: "json", filename: "serenity.json" },
        "The rules that depend on the whole package, such as [always-prefer-const](/docs/rules/always-prefer-const), decide after its last file.",
        "The number of workers never changes the result. A run with an issue limit uses every worker too, and stops reading packages that can no longer reach the output. Output is written in order while the check runs."),
      section("memory", "Memory",
        "A check is a short job that allocates a lot and keeps little, so `serenity check` runs Go's garbage collector less often than usual (`GOGC=200`), with a soft memory limit at half the memory available. In containers and CI that is the cgroup limit. Set `GOGC` or `GOMEMLIMIT` yourself to use your own values instead."),
      section("large-files", "Large files",
        "[Generated files](/docs/configuration#generated) are skipped by default. Skip other large files with `--max-file-size` or `go.maxFileSize`, in bytes, or by name with [`go.exclude`](/docs/configuration#exclude).",
        { code: "serenity check --max-file-size 1048576 ./..." }),
    ],
  },
  {
    path: "/docs/suppressions", title: "Suppressions", group: "Guides",
    intro: "Document an exception while keeping the rule active elsewhere.",
    sections: [
      section("inline", "Ignore a line",
        "Write `@serenity-ignore`, the rule's name and, after a colon, the reason. At the end of a line, the comment covers that line.",
        { code: "listen(8080) // @serenity-ignore no-magic-numbers: fixed wire protocol port", language: "go" }),
      section("block", "Ignore a block",
        "On a line of its own, the comment covers the whole declaration, statement or element below it: a function with its body, an `if` with its `else`, a `case`, a field of a struct.",
        { code: "// @serenity-ignore max-func-lines, no-magic-numbers: one case per opcode\nfunc decode(op byte) int {\n\t// ...\n}\n\nfunc retry() {\n\t// @serenity-ignore no-magic-numbers: retry budget agreed with the API team\n\tfor i := 0; i < 5; i++ {\n\t\ttime.Sleep(200 * time.Millisecond)\n\t}\n}", language: "go" },
        "The comment can be among the lines of a function's documentation. A blank line below it separates it from the code, so it covers nothing and Serenity says so."),
      section("range", "Ignore a range",
        "`@serenity-ignore-start` covers everything up to `@serenity-ignore-end`. Use it for neighbors that are not one block, such as a list of declarations.",
        { code: "// @serenity-ignore-start no-magic-numbers: tables from RFC 1951\nvar lengths = []int{3, 4, 5, 6, 7, 8, 9, 10}\nvar extra = []int{0, 0, 0, 0, 1, 1, 2, 2}\n// @serenity-ignore-end", language: "go" },
        "An end closes the last start that is still open. To close one rule of several, name it: `// @serenity-ignore-end no-magic-numbers`."),
      section("whole-file", "Ignore a file",
        "`@serenity-ignore-file` covers every line in the file. Put it before the `package` declaration.",
        { code: '// @serenity-ignore-file no-dot-imports: test DSL\npackage example_test\n\nimport . "example.org/testdsl"', language: "go" },
        "There is no comment that turns every rule off. To leave a file out, list it in [`go.exclude`](/docs/configuration#exclude)."),
      section("syntax", "Syntax",
        { code: "// @serenity-ignore <rule>[, <rule>...]: <reason>", language: "text", filename: "Comment" },
        list(
          "Use the rule name from the diagnostic, such as `no-magic-numbers`, not the config key `noMagicNumbers`.",
          "Separate several rules with commas. Serenity checks each one on its own.",
          "The reason tells reviewers why the exception exists. A comment without one still works, but Serenity asks for it.",
          "Comments can be stacked, one per line, and block comments (`/* ... */`) work too.",
          "`--write` leaves suppressed code untouched.",
        )),
      section("mistakes", "Mistakes and stale comments",
        "Serenity also checks the comments. Two warnings, which cannot be turned off, tell you when one does not do what it says:",
        table(["Diagnostic", "Reported when"], [
          ["unused-suppression", "The comment covers no issue of its rule. The code was fixed, or the comment is in the wrong place: remove or move it."],
          ["invalid-suppression", "The rule does not exist, the reason is missing, there is no code under the comment, a range has no start or no end, or `@serenity-ignore-file` comes after `package`."],
        ]),
        { code: `store.go:12:1: warn unused-suppression: suppression for rule "no-magic-numbers" does not match any issue
store.go:20:4: warn invalid-suppression: unknown rule "no-magic-number"; did you mean "no-magic-numbers"?
store.go:31:14: warn invalid-suppression: suppression has no reason; write one after a colon: "@serenity-ignore max-params: <reason>"`, language: "text", filename: "serenity check -f concise ./..." }),
      section("list", "List them all",
        "`serenity suppressions` lists every suppression in the files that `serenity check` would read. It runs no rule, so it is fast even in a large repository.",
        { code: `internal/codec/decode.go
  14:4   max-func-lines    block  one case per opcode
  14:4   no-magic-numbers  block  one case per opcode
internal/server/server.go
  9:15   no-magic-numbers  line   fixed wire protocol port
  42:16  no-magic-numbers  line   (no reason)

4 suppressions in 2 files, 1 without a reason`, language: "text", filename: "serenity suppressions" },
        { code: "serenity suppressions ./internal/...\nserenity suppressions --rule no-magic-numbers\nserenity suppressions -f json | jq '.suppressions[] | select(.reason == \"\")'" },
        "In JSON, each suppression has `path`, `line`, `column`, `rule`, `scope` (`line`, `block`, `range` or `file`), `startLine`, `endLine` and `reason`, and `summary` has `total`, `files` and `withoutReason`.",
        "The summary of `serenity check` counts the issues that comments hide, as in `3 issues found (3 warnings; 8 suppressed)`."),
    ],
  },
  {
    path: "/docs/cli", title: "CLI reference", group: "Reference",
    intro: "Look up commands, flags, environment variables and exit codes.",
    sections: [
      section("commands", "Commands", table(["Command", "Description"], [
        ["serenity check [path...]", "Check packages, directories or files. Without a path, checks the working directory and everything below it."],
        ["serenity init", "Create `serenity.json` with the recommended preset. Add `-i` or `--interactive` to choose the path and the strict preset."],
        ["serenity status", "Print the version, commit, OS, architecture, Go version and the config file in use. Exits with `2` if the config is invalid."],
        ["serenity suppressions [path...]", "List the [comments that suppress issues](/docs/suppressions#list), with their scope and reason."],
        ["serenity cache dir", "Print the [cache](/docs/cache) directory."],
        ["serenity cache info", "Print the size of the cache and what it holds. `-f json` prints a JSON document."],
        ["serenity cache clean [path...]", "Remove the whole cache, or only the packages at or below some directories. See [Clean it](/docs/cache#clean)."],
        ["serenity docs", "Open this documentation in your default browser."],
        ["serenity update [version]", "Install the latest release, or the version given, in place of this binary. See [Update Serenity](#update)."],
        ["serenity completion <shell>", "Print a completion script for `bash`, `zsh`, `fish` or `powershell`."],
        ["serenity --version", "Print the installed version. Short form: `-v`."],
      ])),
      section("check-flags", "Check flags", table(["Flag", "Description"], [
        ["--write, -w", "Apply safe fixes. The rest of each file stays as it is."],
        ["--unsafe, -u", "Also apply unsafe fixes. Requires `--write`."],
        ["--format, -f <fmt[=file]>", "Output format: `pretty`, `concise`, `json`, `sarif` or `github`. Repeatable. See [Output formats](/docs/output)."],
        ["--fail-on <level>", "Lowest severity that exits with `1`: `error`, `warn`, `info` or `never`. Overrides [`linter.failOn`](/docs/configuration#fail-on)."],
        ["--max-issues <n>", "Report only the first `n` issues, by path and then by position. `0` means no limit. Overrides `linter.issues.max`."],
        ["--max-file-size, -m <bytes>", "Skip files larger than this many bytes. Overrides `go.maxFileSize`."],
      ])),
      section("suppressions-flags", "Suppressions flags", table(["Flag", "Description"], [
        ["--rule <name>", "Show only this rule. Repeatable."],
        ["--format, -f <fmt>", "Output format: `pretty` or `json`. `SERENITY_FORMAT` has no effect here."],
      ])),
      section("cache-clean-flags", "Cache clean flags", table(["Flag", "Description"], [
        ["--project <dir>", "Remove the packages at or below this directory, like a path argument. Repeatable."],
        ["--dry-run", "Show what would be removed without removing it."],
        ["--format, -f <fmt>", "Output format: `pretty` or `json`. `cache info` accepts it too. `SERENITY_FORMAT` has no effect here."],
      ])),
      section("update-flags", "Update flags", table(["Flag", "Description"], [
        ["--check", "Only tell whether there is a newer version, and which command installs it. Exits with `0` either way."],
      ])),
      section("global-flags", "Global flags", table(["Flag", "Description"], [
        ["--no-color", "Print without ANSI colors."],
        ["--config, -c <path>", "Use this config file instead of searching for one. The file must exist. `check`, `status` and `suppressions` read it."],
        ["--verbose", "Accepted, but has no effect in this release."],
        ["--help, -h", "Show help for any command."],
      ])),
      section("targets", "Target paths",
        "Pass any mix of Go package patterns, directories and `.go` files. Serenity walks directories recursively and checks every `.go` file, including `_test.go` files.",
        list(
          "`./...` and `dir/...` mean the directory and everything below it, as with the `go` command.",
          "Targets that overlap are checked once. `serenity check ./... ./internal` checks each file a single time.",
          "Inside a directory being walked, Serenity skips what the `go` command skips for `./...`: `vendor` and `testdata` directories, files and directories whose name starts with `.` or `_`, and directories with their own `go.mod`, which are other modules. A directory or file you name directly is checked anyway.",
          "[Generated files](/docs/configuration#generated) are skipped unless the config says otherwise, and so are the files in [`go.exclude`](/docs/configuration#exclude).",
          "A path that does not exist, or a file that is not a `.go` file, is a usage error (exit code `2`).",
          "With `--max-issues`, the limit is shared across all paths.",
        ),
        { code: "serenity check ./...\nserenity check ./cmd/... ./internal/api\nserenity check main.go" }),
      section("update", "Update Serenity",
        "`serenity update` downloads the latest release and compares it with the SHA-256 checksum that the release publishes. Only then does it replace the binary, in one step: if anything fails, the old one stays.",
        { code: "serenity update          # the latest version\nserenity update v0.3.1   # that version, newer or older\nserenity update --check  # only tell whether there is a newer one" },
        { code: `Serenity 0.1.0 → 0.2.0

  release  v0.2.0 • 2026-12-26
  commit   0566c06
  changes  v0.1.0...v0.2.0

done  the archive has the checksum of the release
done  replaced /usr/local/bin/serenity`, language: "text", filename: "Output" },
        "The release, its commit and the changes since your version are [links](/docs/output#hyperlinks). Terminals without links get the URLs.",
        "A binary that something else installed is not replaced. `serenity update` exits with `2` and prints the command to run:",
        grid(["Installed with", "Command"], [
          ["Homebrew", "`brew upgrade serenity`"],
          ["`go install`", "`go install github.com/serenitysz/serenity@latest`"],
          ["`go get -tool`", "`go get -tool github.com/serenitysz/serenity@latest`"],
        ]),
        "When there is a newer version, `serenity check` and `serenity status` end with one line that says so, on stderr. It only appears in a terminal: never in CI, in a pipe or with a machine format. A check never waits for the network. Once a day it starts a separate process that asks GitHub for the latest version, for the checks after it.",
        { note: "Set `SERENITY_NO_UPDATE_NOTIFIER=1` to turn the notice off, along with the request. Binaries built from source never look for a new version." }),
      section("environment", "Environment variables", table(["Variable", "Description"], [
        ["SERENITY_CONFIG_PATH", "Config file to use when `--config` is not given. The file must exist."],
        ["SERENITY_FORMAT", "Output formats when `--format` is not given, separated by commas, such as `github,sarif=serenity.sarif`."],
        ["SERENITY_CACHE_DIR", "Directory for the [lint cache](/docs/cache)."],
        ["SERENITY_EDITOR", "Editor that opens the [path links](/docs/output#hyperlinks) in the terminal: `vscode`, `cursor`, `zed` or `idea`."],
        ["SERENITY_HYPERLINKS", "`1` turns [links in the terminal](/docs/output#hyperlinks) on and `0` turns them off. By default, Serenity detects the terminal."],
        ["SERENITY_NO_UPDATE_NOTIFIER", "`1` turns off the notice of a [new version](#update), and the daily request behind it."],
        ["NO_COLOR", "Turns colors off."],
        ["FORCE_COLOR", "Turns colors on even when stderr is not a terminal."],
      ])),
      section("exit-codes", "Exit codes", table(["Code", "Meaning"], [
        ["0", "No remaining issue at or above `--fail-on`. Issues fixed during the run do not count."],
        ["1", "At least one remaining issue at or above `--fail-on` (default `warn`), including `parse-error`."],
        ["2", "Usage or configuration error: unknown command, flag or format, missing path, missing or invalid config file."],
        ["3", "Internal error inside Serenity, such as a file it could not write."],
      ])),
    ],
  },
  {
    path: "/docs/rules", title: "Lint rules", group: "Reference",
    intro: "Every diagnostic Serenity reports, with its ID, configuration key and whether Serenity can fix it for you.",
    sections: Object.entries(groups).map(([key, title]) => section(key, title,
      { rules: rules.filter(rule => rule.group === key) })),
  },
  {
    path: "/docs/agents", title: "AI agents", group: "Integrations",
    intro: "Give your coding agent the Serenity skill, a machine-readable report and a clear scope for each change.",
    sections: [
      section("install-skill", "Install the skill", "Install the [Serenity skill](https://github.com/serenitysz/docs/blob/main/skills/serenity/SKILL.md) for compatible tools such as Claude Code and Codex. Install the [Serenity CLI](/docs#installation) separately.",
        { code: skillCommand }),
      section("json", "Give the agent JSON",
        "Agents should read `--format json` instead of the pretty output. Each diagnostic has the file, line, column, the text of the line, the fix state and a link to the rule's documentation. Use `--format concise` to save tokens.",
        { code: "serenity check -f json --max-issues 0 ./...\nserenity check -f concise --max-issues 0 ./..." },
        list(
          "Read `summary.failed` or the exit code: `0` clean, `1` issues, `2` usage or config error, `3` internal error.",
          "Check `summary.limitReached`. Runs stop at 20 issues by default.",
          "Apply `\"fix\": \"safe\"` issues with `serenity check --write`, then edit the rest using `path`, `line` and `source`.",
          "Read `error.problems` when the config is invalid: each one has the line, the key and a suggestion.",
          "Run `serenity suppressions -f json` to review the exceptions in the code and their reasons.",
          "Run `serenity check` as often as you like: it never edits files without `--write`.",
        )),
      section("review", "Request a review", "Start with a read-only task and ask for a structured report.",
        { code: "Use the Serenity skill to review this Go module without editing source.\nRun serenity check -f json --max-issues 0 ./... and report the exit\ncode, then each issue grouped by rule with its location and suggested\nfix.", language: "text", filename: "Review prompt" }),
      section("fix", "Authorize fixes", "Scope edits to the package you want to change. Review the diff before committing.",
        { code: "Apply safe Serenity fixes in ./internal/api only. Leave --unsafe off.\nInspect the diff, rerun serenity check -f json ./internal/api/... and\ntest the affected Go packages. Report changed files and remaining\nissues separately.", language: "text", filename: "Fix prompt" }),
      section("markdown", "Markdown resources",
        "Every page has a Markdown twin: add `.md` to its URL, or request the page with `Accept: text/markdown`. The Use with agent menu copies the page or a scoped prompt.",
        table(["Resource", "Contents"], [
          ["/llms.txt", "Index of every page and rule, with links to their Markdown."],
          ["/llms-full.txt", "All pages and rules in one file."],
          ["/docs/rules/<name>.md", "One rule: facts, options, example and config."],
          ["/SKILL.md", "Skill instructions for coding agents."],
          ["/schema.json", "JSON schema for `serenity.json`."],
        ])),
    ],
  },
  {
    path: "/docs/ci", title: "GitHub Actions", group: "Integrations",
    intro: "Check pull requests with the same configuration your team uses locally, with annotations on the diff.",
    sections: [
      section("workflow", "Create a workflow", "Commit a [configuration](/docs/configuration). Save this workflow under `.github/workflows/serenity.yml`.",
        { code: `name: Serenity
on: [push, pull_request]

permissions:
  contents: read

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with:
          go-version: stable
      - run: ${installCommand}
      - run: serenity check -f github --max-issues 0 ./...`, language: "yaml", filename: ".github/workflows/serenity.yml" },
        "`-f github` turns each issue into an annotation on the changed line of the pull request. `--max-issues 0` reports every issue instead of stopping at the configured limit."),
      section("code-scanning", "Code scanning",
        "To also send results to GitHub code scanning, write SARIF in the same run and upload it. The upload step runs even when the check fails.",
        { code: `    permissions:
      contents: read
      security-events: write
    steps:
      # checkout, setup-go and install as above
      - run: serenity check -f github -f sarif=serenity.sarif --max-issues 0 ./...
      - if: always()
        uses: github/codeql-action/upload-sarif@v3
        with:
          sarif_file: serenity.sarif
          category: serenity`, language: "yaml", filename: "Code scanning steps" }),
      section("gate", "Choose what fails the job",
        "The job fails on `error` and `warn` issues by default. Set [`linter.failOn`](/docs/configuration#fail-on) in the config, or pass `--fail-on`, to change that. While you adopt a new rule, `--fail-on never` shows annotations without blocking merges.",
        { code: "serenity check -f github --fail-on error ./..." }),
      section("pin", "Pin the CLI", "Replace `@latest` with a [release tag](https://github.com/serenitysz/serenity/releases) so every run uses the same rules. Update the tag on purpose, in its own pull request."),
      section("cache", "Cache results",
        "Keep the [lint cache](/docs/cache) between runs to skip unchanged packages.",
        { code: `      - uses: actions/cache@v4
        with:
          path: .serenity-cache
          key: serenity-\${{ hashFiles('serenity.json', '**/*.go') }}
          restore-keys: serenity-
      - run: serenity check -f github --max-issues 0 ./...
        env:
          SERENITY_CACHE_DIR: .serenity-cache`, language: "yaml", filename: "Cache steps" }),
      section("monorepo", "Monorepos",
        "Each module finds its own config by walking up from the working directory. Run one step per module, with `working-directory`, when modules have different configs.",
        { code: `      - run: serenity check -f github ./...
        working-directory: services/api`, language: "yaml", filename: "Per-module step" }),
      section("failures", "Read failures", "Exit code `1` means issues were found: fix them locally and push again. Exit code `2` means the check could not run, for example because the config is invalid, and the log shows a `hint:` line. See [Output formats](/docs/output#errors) and [exit codes](/docs/cli#exit-codes)."),
    ],
  },
];

const label = (rule: Rule) => rule.fix === "Safe fix" ? " [fixable]" : rule.fix === "Unsafe fix" ? " [unsafe fix]" : "";

export const rulePages: Page[] = rules.map(rule => ({
  path: rulePath(rule), title: rule.name, group: "Lint rules", intro: rule.description, rule,
  sections: [
    section("checks", "What it checks", list(...rule.checks)),
    section("example", "Example", { compare: rule }),
    ...rule.rewrite ? [section("fix", rule.fix === "Unsafe fix" ? "Unsafe fix" : "Safe fix",
      rule.rewrite,
      { code: rule.fix === "Unsafe fix" ? "serenity check --write --unsafe ./..." : "serenity check --write ./...", language: "bash" },
      "To change what applies it, set [`fix`](/docs/fixes#per-rule) in the rule's config.")] : [],
    ...rule.caveats ? [section("limitations", "Limitations", list(...rule.caveats))] : [],
    section("output", "Output",
      { code: `Warn • ${rule.name} (${rule.id})${label(rule)}\nfile.go:12:5\n\nHint:\n  ${rule.message}`, language: "text", filename: "Diagnostic" }),
    ...rule.optionDocs ? [section("options", "Options",
      table(["Option", "Type", "Default", "Description"], rule.optionDocs.map(o => [o.name, "`" + o.type + "`", "`" + o.default + "`", o.description])))] : [],
    section("configure", "Configure",
      `Add the rule under \`linter.rules.${rule.group}\`. Choose \`info\`, \`warn\` or \`error\` as the severity.` +
        (rule.presets?.recommended ? ` The rule is part of the [recommended preset](/docs/configuration#presets) at \`${rule.presets.recommended}\`; list it only to change its settings, or set it to \`"off"\`.` : ""),
      { code: ruleConfig(rule), language: "json", filename: "serenity.json" }),
    section("suppress", "Suppress",
      "Keep the rule on and document one exception with the rule name. At the end of a line the comment covers that line, and above a declaration or statement it covers all of it. `@serenity-ignore-file` covers the file. `--write` never changes suppressed code. See [Suppressions](/docs/suppressions).",
      { code: `value := compute() // @serenity-ignore ${rule.name}: explain why\n\n// @serenity-ignore-file ${rule.name}: explain why\npackage store`, language: "go" }),
  ],
}));

export const presetText = (rule: Rule) => [
  rule.presets?.recommended && `Recommended (${rule.presets.recommended})`,
  rule.presets?.strict && `Strict (${rule.presets.strict})`,
].filter(Boolean).join(", ") || "None";

export const allPages = [...pages, ...rulePages];
export const findPage = (path: string) => allPages.find(page => page.path === (path.replace(/\/$/, "") || "/"));

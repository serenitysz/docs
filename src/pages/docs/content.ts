import { definitions, properties } from "../../../public/schema.json";
import { exampleSettings, fixes, groupId, groups, json, presetOf, presets, ruleSettings, rules, title, type Rule, type Settings } from "./rules";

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
const code = (text: unknown) => "`" + text + "`";
const ruleLink = (rule: Rule) => `[${rule.name}](${rulePath(rule)})`;

const sampleOutput = `Warn • use-slice-capacity (10) [fixable]
orders.go:6:2

  5 │ func Totals(orders []Order) []int {
> 6 │     totals := []int{}
    │     ^
  7 │     for _, o := range orders {

Hint:
  provide slice capacity when initializing "totals" in function "Totals"

──────────────────
fail  1 issue found (1 warning)

  fix      serenity check ./... --write • 1 issue`;

const changedOutput = `Warn • use-slice-capacity (10) [fixable]
orders.go:32:2

  31 │ func Totals(orders []Order) []int {
> 32 │     totals := []int{}
     │     ^
  33 │     for _, o := range orders {

Hint:
  provide slice capacity when initializing "totals" in function "Totals"

──────────────────
fail  1 new issue found since origin/main (1 warning)

  fix      serenity check --changed --write • 1 issue`;

const migrateOutput = `done  created serenity.json from .golangci.yml, with 6 rules

  funlen                      max-func-lines • max 62
  lll                         max-line-length • max 120
  nakedret                    no-bare-returns
  revive argument-limit       max-params • max 4
  revive context-as-argument  use-context-first
  revive dot-imports          no-dot-imports

warn  1 difference
  funlen  comments do not count there, and count here

info  no match here, keep them in golangci-lint:
  errcheck, gosec

  check    serenity check ./...
  comments serenity migrate --comments • 4 comments`;

// What does the same as each rule, in Revive and in golangci-lint.
const names = (all: string[] = [], inRevive: boolean) =>
  all.filter(name => name.startsWith("revive ") === inRevive).map(name => code(name.replace("revive ", ""))).join(", ") || "—";
const sameRows = () => rules.filter(rule => rule.sameAs).map(rule => [ruleLink(rule), names(rule.sameAs, true), names(rule.sameAs, false)]);
const similarRows = () => rules.filter(rule => rule.similarTo).map(rule => [ruleLink(rule), rule.similarTo!.map(code).join(", ")]);

const limits = (set: Settings) => ["max", "min"].filter(key => key in set).map(key => `, ${key} ${set[key]}`).join("");
const presetRows = () => rules.map(rule =>
  [ruleLink(rule), ...presets.map(preset => { const set = rule.presets[preset]; return set ? code(set.severity) + limits(set) : "—"; })]);

const fixRows = () => rules.filter(rule => rule.fix !== "Manual").map(rule => [ruleLink(rule), rule.fix, rule.rewrite ?? ""]);
const unsafeRows = () => rules.filter(rule => rule.unsafe)
  .map(rule => [ruleLink(rule), rule.unsafe![0].toUpperCase() + rule.unsafe!.slice(1) + "."]);

type Key = {
  description?: string; type?: string; default?: string | number; const?: boolean; enum?: string[]; $ref?: string;
  properties?: Record<string, Key>; items?: Key; anyOf?: { type: string }[];
};

// The sections that say more about a key.
const keySections: Record<string, string> = {
  $schema: "schema", extends: "extends", "linter.preset": "presets", "linter.rules": "rules", "linter.overrides": "overrides",
  "files.exclude": "exclude", "files.generated": "generated", "issues.max": "limits", "issues.failOn": "fail-on",
  "git.base": "git",
};

// Every key of the config, from its JSON Schema.
const keyRows = (keys: Record<string, Key>, path = ""): string[][] => Object.entries(keys).flatMap(([name, key]) => {
  const at = path + name;
  const { type, anyOf, default: value, const: only, enum: values, description = "", items }: Key =
    { ...key.$ref && (definitions as Record<string, Key>)[key.$ref.split("/").pop()!], ...key };
  return [
    [keySections[at] ? `[\`${at}\`](/docs/configuration#${keySections[at]})` : code(at),
      only === false ? "`false`" : values?.map(code).join(", ") ?? type ?? anyOf?.map(({ type }) => type).join(" or ") ?? "", value === undefined ? "—" : code(value),
      description.replace(/"[^"]+"|--\w+( --\w+)*/g, value => code(value.replace(/"/g, "")))],
    ...at === "linter.rules" ? ruleKeyRows() : [],
    ...keyRows(key.properties ?? {}, at + "."),
    ...keyRows(items?.properties ?? {}, at + "[]."),
  ];
});

const ruleKeyRows = () => {
  const [, { properties: shared }] = definitions.rule.anyOf;
  return keyRows(shared as Record<string, Key>, "linter.rules.<rule>.");
};

// The settings that only some rules have, and which rules these are.
const settingRows = () => [...new Set(rules.flatMap(rule => (rule.settings ?? []).map(({ key }) => key)))].sort().map(key =>
  [key, rules.filter(rule => rule.settings?.some(setting => setting.key === key)).map(ruleLink).join(", ")]);

export const pages: Page[] = [
  {
    path: "/docs", title: "Getting started", group: "Essentials",
    intro: "Install Serenity and run your first lint check on a Go project in minutes.",
    sections: [
      step("installation", "Install Serenity",
        "With [Go](https://go.dev/dl/) installed, run this command in your terminal. It places the `serenity` binary in `$(go env GOPATH)/bin`, so make sure that directory is on your `PATH`.",
        { code: installCommand + "\nserenity --version" },
        "Prefer a binary? [GitHub Releases](https://github.com/serenitysz/serenity/releases) has archives for Linux, macOS and Windows on `amd64` and `arm64`, and `gh attestation verify <archive> -R serenitysz/serenity` shows where one was built. To build from source, clone the repository and run `go build`.",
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
        "Create a config file so every developer and CI job runs the same rules. `serenity init` writes `serenity.json` with the recommended preset. Add `--preset strict` to start with more of them.",
        { code: "serenity init" },
        "In a project with Revive or golangci-lint, `serenity migrate` creates the file [from their config](/docs/migrate) instead.",
        "Commit the file next to `go.mod`. Serenity finds it from any subdirectory. To know what a rule wants, how to set it and how to ignore it, ask Serenity:",
        { code: "serenity explain use-slice-capacity" }),
      section("next-steps", "Next steps",
        list(
          "Browse the [lint rules](/docs/rules) and choose the ones your team needs.",
          "Get results as JSON, SARIF or pull request annotations with [output formats](/docs/output).",
          "Check [only what your branch adds](/docs/changes) in a project that already has issues.",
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
        "`serenity init` writes `serenity.json` in the current directory. The file names a [preset](#presets), and everything else keeps its default.",
        { code: "serenity init                   # the recommended preset\nserenity init --preset strict   # also those about bugs, simpler code and names\nserenity init --preset all      # every rule\nserenity init --preset none     # no rule, to turn on one by one" },
        "`-o services/api/serenity.jsonc` writes another file, `--force` overwrites one that exists, and `-i` asks for the file and the preset.",
        "In a folder below another config of the repository, the new file [extends](#extends) that one, unless you name a `--preset`.",
        "`serenity migrate` creates the file from the config of Revive or golangci-lint. See [Migrate to Serenity](/docs/migrate)."),
      section("format", "Format",
        "A config has a block for each subject. What you leave out keeps its default, so `{}` does the same as no config file.",
        { code: `{
  "$schema": "${site}/schema.json",
  "linter": {
    "preset": "recommended",
    "rules": {
      "use-const": "off",
      "max-params": 4,
      "max-func-lines": { "severity": "error", "max": 60 }
    },
    "overrides": [
      { "files": ["*_test.go"], "rules": { "max-func-lines": "off" } }
    ]
  },
  "files": { "exclude": ["internal/gen"] },
  "issues": { "max": 50, "failOn": "error" }
}`, language: "json", filename: "serenity.json" },
        list(
          "`linter` says which rules run: those of a [preset](#presets), then your [changes](#rules), then [other rules for some files](#overrides).",
          "`files` says what is checked.",
          "`issues` says how many a run reports, and which ones make it fail.",
          "`cache` is about the [results kept between runs](/docs/cache).",
          "`extends` puts all of it on top of [another config](#extends).",
        ),
        "What the file has is on, so no key turns it on. `\"use\": false` turns off a block, an override or a rule and keeps the rest of it, for example while you look for the cause of a problem:",
        { code: '{\n  "linter": {\n    "rules": {\n      "max-func-lines": { "use": false, "max": 60 }\n    }\n  }\n}', language: "json", filename: "serenity.json" }),
      section("generator", "Config generator",
        "Choose a preset and change its rules, then copy or download the file to your module root. It only has what is different from the preset.",
        { generator: true }),
      section("show", "See what applies",
        "`serenity config` shows every setting and rule, with the line of the config that sets it, or the preset that has it.",
        { code: `Serenity • serenity.json

  linter.preset               serenity.json:4   recommended
  files.exclude               serenity.json:14  internal/gen
  files.maxSize               default           no limit
  files.generated             default           skip
  issues.max                  serenity.json:15  50
  issues.failOn               serenity.json:15  error
  git.base                    default           the default branch of origin
  cache                       default           on

  max-func-lines              serenity.json:8   error  max 60
  max-params                  serenity.json:7   warn   max 4
  no-atomic-assign            recommended       error
  no-bare-returns             recommended       error
  no-captured-results         recommended       error
  no-defer-in-loop            recommended       error
  no-dot-imports              recommended       error
  no-empty-structs            recommended       warn
  no-identical-conditions     recommended       error
  no-identical-operands       recommended       error
  no-recover-outside-defer    recommended       error
  no-return-in-defer          recommended       error
  no-sync-by-value            recommended       error
  no-unconditional-recursion  recommended       error
  no-value-receiver-changes   recommended       error
  use-const                   serenity.json:6   off
  use-context-first           recommended       warn
  use-slice-capacity          recommended       warn

  *_test.go
  max-func-lines              serenity.json:11  off`, language: "text", filename: "serenity config" },
        "Name a Go file to see the rules of that file, after the [overrides](#overrides) that cover it, or why it is not checked. `-f json` prints a `serenity.json` that says the same.",
        { code: "serenity config internal/api/user_test.go\nserenity config -f json" }),
      section("discovery", "Which config applies",
        "The config of a file is the closest one to it. Serenity looks for `serenity.json` or `serenity.jsonc` in the folder of the file, and then in each folder above. So a file has the same rules in a check of the whole repository, of its folder or of that file alone.",
        list(
          "`--config` (or `-c`) names the only config of the run, for all the files. It is a `.json` or `.jsonc` file.",
          "The `SERENITY_CONFIG_PATH` environment variable does the same, when there is no `--config`.",
          "Without any config, Serenity uses the recommended preset.",
        ),
        "A file that you name and does not exist is a configuration error (exit code `2`). So is a folder with both files, since Serenity would have to guess which one you mean.",
        { code: "serenity status   # which file is in use, and whether it is valid\nserenity check --config ./ci/serenity.json ./..." }),
      section("extends", "Extend another config",
        "`extends` names a config that this one goes on top of, by its path from the folder of the file. Then write only what is different:",
        { code: `{
  "extends": "../../serenity.json",
  "linter": {
    "rules": { "max-params": { "severity": "error", "max": 3 } }
  },
  "files": { "exclude": ["*.pb.go"] }
}`, language: "json", filename: "services/api/serenity.json" },
        "`serenity config` shows the file and the line that each value comes from:",
        { code: `Serenity • serenity.json

  linter.preset    ../../serenity.json:3  none
  files.exclude    ../../serenity.json:9  internal/gen
                   serenity.json:6        *.pb.go
  files.maxSize    default                no limit
  files.generated  default                skip
  issues.max       default                20
  issues.failOn    default                warn
  git.base         default                the default branch of origin
  cache            default                on

  max-params       serenity.json:4        error  max 3
  no-dot-imports   ../../serenity.json:6  error`, language: "text", filename: "serenity config" },
        list(
          "The file wins key by key, and rule by rule. `\"max-params\": 3` alone would change the limit and keep the severity.",
          "The two lists add up: `files.exclude` and `linter.overrides` have those of the other config first, and then those of the file.",
          "`extends` can be a list of paths. Each config goes on top of the one before it, and the file on top of them all.",
          "What a config extends can extend others. A circle is a configuration error.",
          "It takes paths only, so a check never needs the network.",
        ),
        "A [pattern](#exclude) starts from the folder of the file where it is written: `internal/gen` in the config of the root is always that of the root. In a config that is not above your code, such as `../shared/go.json`, it could match nothing. Serenity says so, and what to write there: `**/internal/gen`."),
      section("monorepos", "Monorepos",
        "`serenity check ./...` goes into every folder, also into those with a `go.mod` of their own, with or without a `go.work`. Any of them can have a config, for the files there and below:",
        { code: `serenity.json                 # for all that has no config of its own
services/api/serenity.json    # { "extends": "../../serenity.json", ... }
services/api/order.go         # goes by services/api/serenity.json
services/web/page.go          # goes by serenity.json`, language: "text", filename: "Repository" },
        list(
          "A config has nothing of the one above it, unless it [extends](#extends) it. `serenity init` in a folder below another config writes one that does.",
          "What [`files.exclude`](#exclude) leaves out is not checked, even where there is another config. Name there the modules that you do not want.",
          "`issues.max`, `issues.failOn` and `git.base` are about the whole run, so they come from the config of the folder where it starts.",
        ),
        "If the config of a folder has a mistake, or the folder cannot be read, nothing in it is checked. The rest is, and then the run says what is wrong and exits with `2`:",
        { code: `services/web/page.go:3:1: warn max-params: function "Page" has 5 parameters; limit is 4
config error: services/api was not checked
  services/api/serenity.json:3:26: unknown rule "max-parms"; did you mean "max-params"?
hint: every key and its values:
      ${site}/docs/configuration#reference`, language: "text", filename: "serenity check -f concise" }),
      section("presets", "Presets",
        "`linter.preset` names the rules to start from. Those of [`linter.rules`](#rules) go on top.",
        table(["Preset", "What it has"], [
          ["recommended", "The rules that most projects want. It is the default."],
          ["strict", "Also the other rules that find bugs, simplify code and keep names as Go has them. Each is an `error`."],
          ["all", "Also the rules about comments, sizes and style. The only ones left out need a choice of yours, such as the packages of [no-restricted-imports](/docs/rules/no-restricted-imports)."],
          ["none", "No rule. Only those of `linter.rules` run."],
        ]),
        grid(["Rule", "Recommended", "Strict", "All"], presetRows())),
      section("rules", "Rules",
        "List a rule in `linter.rules` by its name. Write as much as you need:",
        grid(["Value", "What it does"], [
          ["`\"warn\"`", "Sets the severity: `error`, `warn`, `info` or `off`."],
          ["`4`", "Sets the limit of a rule with a `max`, and keeps the severity."],
          ["`{ \"severity\": \"error\", \"max\": 60 }`", "Sets any of `severity`, [`fix`](/docs/fixes#per-rule) and the [settings that the rule has](#rule-settings)."],
        ]),
        { code: `{
  "linter": {
    "preset": "none",
    "rules": {
      "no-dot-imports": "error",
      "max-line-length": 120,
      "no-magic-numbers": { "severity": "warn", "allow": [10, 100] },
      "no-restricted-imports": { "severity": "warn", "packages": { "log": "use log/slog" } }
    }
  }
}`, language: "json", filename: "serenity.json" },
        "What you leave out comes from the preset. When the preset does not have the rule, it comes from the default of the rule, which its [page](/docs/rules) and `serenity explain <rule>` tell.",
        "The names are the same in the config, in the output and in [suppressions](/docs/suppressions). They say what the rule wants: `no-` forbids something, `use-` asks for it, and `max-` and `min-` limit it."),
      section("rule-settings", "Settings of the rules",
        "Some rules have settings of their own. The page of the rule says what each one does, and `serenity explain <rule>` too.",
        table(["Setting", "Rules"], settingRows())),
      section("overrides", "Rules for some files",
        "`linter.overrides` changes the rules of the files that one of its [patterns](#exclude) matches.",
        { code: `{
  "linter": {
    "overrides": [
      { "files": ["*_test.go"], "rules": { "max-params": "off", "no-magic-numbers": "off" } },
      { "files": ["internal/api/**"], "rules": { "no-unwrapped-errors": "error", "max-params": 3 } }
    ]
  }
}`, language: "json", filename: "serenity.json" },
        list(
          "When several overrides match a file, all of them apply, in order. Each one changes only what it says, so `\"max-params\": 3` keeps the severity.",
          "A rule that an override mentions is on for those files, even when it is off for the others, unless the override says `off`.",
          "`\"use\": false` in an override ignores it.",
        )),
      section("exclude", "Skipping files",
        "`files.exclude` is a list of patterns of files that no rule checks. Folders that match are not even read, and a file you name on the command line is skipped too. Patterns are relative to the folder of the config file that has them and always use `/`, on Windows too.",
        { code: '{\n  "files": { "exclude": ["internal/gen", "*_mock.go"] }\n}', language: "json", filename: "serenity.json" },
        list(
          "Patterns read as in `.gitignore`. One without a `/` matches a file or folder name at any depth: `*_test.go`, `mocks`.",
          "One with a `/` at its start or in its middle matches from the config folder: `internal/gen/*.go`, `/main.go`. A leading `./` means the same.",
          "A pattern that matches a folder covers everything in it: `internal/gen` and `internal/gen/` skip the whole folder. A trailing `/` matches folders only.",
          "`**` matches any number of folders, none included: `**/*.pb.go`, `internal/gen/**`.",
          "A malformed pattern, or one that can match nothing, such as `../shared/**`, is a configuration error (exit code `2`). So are `!keep.go` and `{a,b}.go`: no pattern brings files back, and each name needs a pattern of its own.",
        ),
        "`files.maxSize` skips files larger than a number of bytes. `--max-file-size` overrides it.",
        "To silence one place rather than a whole file, use a [suppression comment](/docs/suppressions)."),
      section("generated", "Generated files",
        "Serenity skips files with the standard marker of generated Go code: a line that matches `// Code generated … DO NOT EDIT.` before the `package` clause. Set `files.generated` to `lint` to check them too. Their issues are then reported without a fix, since the generator would overwrite it.",
        { code: '{\n  "files": { "generated": "lint" }\n}', language: "json", filename: "serenity.json" }),
      section("fail-on", "Failing the run",
        "`issues.failOn` sets the lowest severity that makes `serenity check` exit with `1`. Issues below it are still reported. Issues fixed during the run never fail it. `--fail-on` overrides the setting for one run.",
        table(["Value", "Exit code 1 when"], [
          ["error", "An `error` issue remains."],
          ["warn", "An `error` or `warn` issue remains. This is the default."],
          ["info", "Any issue remains."],
          ["never", "Never. Useful while you adopt a new rule."],
        ]),
        { code: '{\n  "issues": { "failOn": "error" }\n}', language: "json", filename: "serenity.json" }),
      section("limits", "Issue limit",
        "`issues.max` caps how many issues one run reports. `0` means no limit. `--max-issues` overrides it. Without either, a run stops at 20 issues, except in [GitHub Actions](/docs/output#github-actions), where it reports all of them. A limited run reports the first issues by path and then by position, the same ones on every machine and with any number of threads. Runs that apply fixes ignore the limit, so every fix is reported."),
      section("git", "Base branch",
        "`git.base` is what [`--changed`](/docs/changes) compares your branch with. Without it, that is the default branch of `origin`.",
        { code: '{\n  "git": { "base": "origin/develop" }\n}', language: "json", filename: "serenity.json" }),
      section("schema", "Editor support",
        "Editors complete the config and check it as you type, with the JSON Schema that `$schema` names. `serenity init` writes it for you.",
        table(["Schema", "What it is for"], [
          ["/v1.9.3/schema.json", "The config of one version, here 1.9.3. `serenity init` names the one of the version you run."],
          ["/schema.json", "The config of the newest version."],
        ]),
        "After an update, `serenity status` and `serenity update` say which line to change when `$schema` is of another version. Only editors read the schema, so a check works the same without it.",
        "`serenity schema` prints the one of your version, for a machine that cannot reach this site: save it, and write its path in `$schema`."),
      section("comments", "Comments",
        "Both file names accept `//` and `/* */` comments and trailing commas. Editors highlight comments in a `.jsonc` file without any setup.",
        { code: `{
  // The team's rules: see CONTRIBUTING.md.
  "linter": {
    "preset": "strict",
  },
  "issues": { "max": 0 }, /* no limit */
}`, language: "json", filename: "serenity.jsonc" },
        "Serenity does not read YAML or TOML. A `serenity.yaml`, `serenity.yml` or `serenity.toml` is a configuration error, so an old file is never ignored in silence: convert it to `serenity.json`."),
      section("mistakes", "Mistakes",
        "A config that Serenity does not understand stops the run with exit code `2`: a key that does not exist, the wrong type of value, a malformed pattern, or a rule without the setting it needs. Every problem is listed at once, with its line and column and what you may have meant.",
        { code: `config error: 3 problems in the config file
  serenity.json:3:15: unknown value "stric" for linter.preset; did you mean "strict"?
  serenity.json:4:5: "max-params" goes in linter.rules
  serenity.json:5:16: unknown rule "max-func-line"; did you mean "max-func-lines"?
hint: every key and its values:
      ${site}/docs/configuration#reference`, language: "text", filename: "stderr" },
        "`serenity status` makes the same check without linting. With `-f json`, `serenity check` returns the problems [as data](/docs/output#errors). A mistake in the config of a folder below leaves only [that folder](#monorepos) out."),
      section("reference", "All keys",
        grid(["Key", "Value", "Default", "Description"], keyRows(properties as Record<string, Key>)),
        "A rule is also a [severity or a number](#rules) on its own."),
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
        "The summary has the commands that apply them, ready to copy, and how many issues each one fixes:",
        { code: `fail  4 issues found (4 warnings)

  fix      serenity check --write • 3 issues
  unsafe   serenity check --write --unsafe • 1 more`, language: "text", filename: "Output" }),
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
        grid(["Rule", "Why its fix can be unsafe"], unsafeRows()),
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
      "use-slice-capacity": { "fix": "safe" },
      "use-error-string-format": { "severity": "warn", "fix": "unsafe" },
      "no-unwrapped-errors": { "severity": "warn", "fix": "none" }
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
    path: "/docs/migrate", title: "Migrate to Serenity", group: "Guides",
    intro: "Turn the config of Revive or golangci-lint into one of Serenity, with the same limits and for the same files.",
    sections: [
      step("config", "Create the config",
        "Run `serenity migrate` in your project. It reads the `revive.toml` or the `.golangci.yml`, of version 1 or 2, and creates `serenity.json` next to it.",
        { code: "serenity migrate" },
        { code: migrateOutput, language: "text", filename: "Output" },
        "On the left is what the other linter has on, and on the right what does the same here. Then come the [differences](#differences), and what Serenity has no rule for. The other config stays as it is, and `--dry-run` only shows what would come of it."),
      step("compare", "Compare the results",
        "Run both once. golangci-lint shows at most 50 issues of a linter and 3 with the same text, and Serenity stops at 20, so ask both for all of them:",
        { code: "golangci-lint run --max-issues-per-linter 0 --max-same-issues 0 ./...\nserenity check --max-issues 0 ./..." },
        "Until step 3, Serenity also shows what your `//nolint` comments hide."),
      step("comments", "Replace the comments",
        "`--comments` turns the comments that hide issues into [those of Serenity](/docs/suppressions). Use it right away, or later: with a `serenity.json` in the project, nothing else changes.",
        { code: "serenity migrate --comments\ngit diff" },
        { code: "//nolint:gosec,revive // the signature of the old API\nfunc create(name, city, street, zip, phone string) (out string) {\n\tout = strings.ToUpper(name + city + street + zip + phone)\n\n\treturn //nolint:nakedret\n}", language: "go", filename: "Before" },
        { code: "//serenity:ignore max-params: the signature of the old API\n//nolint:gosec // the signature of the old API\nfunc create(name, city, street, zip, phone string) (out string) {\n\tout = strings.ToUpper(name + city + street + zip + phone)\n\n\treturn //serenity:ignore no-bare-returns: migrated from golangci-lint\n}", language: "go", filename: "After" },
        list(
          "A comment gets the rules whose issues it hides, so it hides as much as before. `//nolint`, `//revive:disable-line`, `//revive:disable-next-line` and the ranges of `//revive:disable` all work.",
          "What Serenity has no rule for, such as `gosec`, stays in its comment, for the linter that you keep.",
          "The report says which comments stay as they are: where Serenity finds nothing, and where one of ours would hide more, or less, than they do.",
        )),
      step("rest", "Keep the other linter for the rest",
        "Keep golangci-lint for what no rule here does, such as `errcheck` or `govet`, and turn off in its config what Serenity does now. Nothing is then reported twice. In the example, this is left:",
        { code: "version: \"2\"\nlinters:\n  default: none\n  enable: [errcheck, gosec]", language: "yaml", filename: ".golangci.yml" },
        "When the report says that nothing else is on there, delete the config and its step in [your CI](/docs/ci)."),
      section("what", "What the config has",
        list(
          "**Only the rules that were on.** The [preset](/docs/configuration#presets) is `none`. With `--preset recommended`, the rules that most projects want are on too, except those that the other config turns off by name.",
          "**The same limits.** Some have another number and give the same result: the 60 lines of `funlen` are 62 here, where the first and the last line of a function count too.",
          "**The same files.** Excluded paths are regular expressions there and [patterns](/docs/configuration#exclude) here. One is taken over when it has the same Go files of your project, and the report names the others.",
          "**The same severity.** One that the other config does not set is what that linter does without it: an `error` in golangci-lint and a `warn` in Revive.",
        ),
        "Without a config, name the linter to get what it does by default: `serenity migrate revive`. For scripts and agents, `-f json` has the config and the report in one document."),
      section("rules", "The same rules",
        "`serenity explain` knows these names too: `serenity explain funlen` is about `max-func-lines`. golangci-lint has the rules of Revive in its linter `revive`.",
        grid(["Serenity", "Revive", "golangci-lint"], sameRows())),
      section("missing", "Rules that stay out",
        "Eight rules of Revive have none here, on purpose. The report names those that your config has.",
        grid(["Revive", "Why", "What finds the same"], [
          ["`unhandled-error`", "It needs the types of the code, which Serenity does not look at.", "`errcheck`"],
          ["`unclosed-http-body`", "It needs the types.", "`bodyclose`"],
          ["`time-equal`", "It needs the types.", "`QF1009` of staticcheck"],
          ["`string-of-int`", "It needs the types.", "`go vet`"],
          ["`inefficient-map-lookup`, `redundant-var-decl`", "They need the types.", "—"],
          ["`range-val-address`, `range-val-in-closure`", "Since Go 1.22 each turn of a loop has its own variables, so they find nothing.", "—"],
        ])),
      section("similar", "Similar rules",
        "These find other issues than the ones that they are close to, so only `--similar` turns them on:",
        grid(["Serenity", "golangci-lint"], similarRows())),
      section("differences", "Differences",
        "The report has those that matter for your config. These are the ones to know:",
        grid(["Here", "There"], [
          ["[max-cognitive-complexity](/docs/rules/max-cognitive-complexity) has the numbers of `gocognit`.", "`cognitive-complexity` of Revive often has lower ones."],
          ["In [max-cyclomatic-complexity](/docs/rules/max-cyclomatic-complexity), a `default` does not count.", "It counts in `cyclomatic` and `cyclop`."],
          ["[min-comment-density](/docs/rules/min-comment-density) compares comments with lines.", "`comments-density` compares them with statements."],
          ["[no-magic-numbers](/docs/rules/no-magic-numbers) looks everywhere but in constants.", "`mnd` looks at some places, and never in tests."],
          ["In [no-empty-blocks](/docs/rules/no-empty-blocks), a comment in the block is enough.", "`empty-block` still reports it."],
          ["In [no-defer-in-loop](/docs/rules/no-defer-in-loop), a `defer` is fine if the loop always ends after it.", "`defer` still reports it."],
          ["[no-flag-params](/docs/rules/no-flag-params) only reports a parameter that chooses between two bodies.", "`flag-parameter` reports any condition on it."],
          ["[no-param-reassign](/docs/rules/no-param-reassign) only reports a value that drops what the caller passed.", "`modifies-parameter` reports any new value, with a `confidence` of 0.5 or less."],
          ["[no-confusing-names](/docs/rules/no-confusing-names) accepts pairs such as `Close` and `close`.", "`confusing-naming` reports them."],
          ["[use-comment-spacing](/docs/rules/use-comment-spacing) accepts code that is commented out.", "`comment-spacings` and `commentFormatting` report it."],
          ["[use-error-string-format](/docs/rules/use-error-string-format) also reports a capital letter.", "`error-strings` only does with a low `confidence`."],
          ["In [no-redundant-if-return](/docs/rules/no-redundant-if-return), the last of several checks in a row is fine.", "`if-return` reports it."],
          ["[no-value-receiver-changes](/docs/rules/no-value-receiver-changes) only reports a change that the method does not read later.", "`modifies-value-receiver` reports any."],
          ["[no-nested-structs](/docs/rules/no-nested-structs) only looks at declared types.", "`nested-structs` also looks at variables."],
          ["In [use-switch-default](/docs/rules/use-switch-default), a switch with a single case, or whose cases all leave, needs no `default`.", "`enforce-switch-style` asks for one."],
          ["[use-lowercase-locals](/docs/rules/use-lowercase-locals) accepts names of one or two letters, such as `B` and `X1`.", "`unexported-naming` reports them."],
          ["[use-matching-package-name](/docs/rules/use-matching-package-name) has one issue per package.", "`package-directory-mismatch` has one per file."],
          ["Files that a build tag leaves out, such as `lock_windows.go`, are checked too.", "Only those of the build that it runs with."],
        ])),
    ],
  },
  {
    path: "/docs/output", title: "Output formats", group: "Guides",
    intro: "Print results for people, editors, scripts, coding agents and GitHub, from a single run.",
    sections: [
      section("formats", "Formats",
        "Choose a format with `--format` (short `-f`). Without one, Serenity prints the `pretty` format, and more [in GitHub Actions](#github-actions).",
        table(["Format", "Stream", "Use it for"], [
          ["pretty", "stderr", "People in a terminal: code frame, hint and summary. The default."],
          ["concise", "stdout", "One line per issue, for editors, `grep` and agents on a token budget."],
          ["json", "stdout", "One JSON document with a summary and every diagnostic, for scripts and agents."],
          ["sarif", "stdout", "SARIF 2.1.0 for GitHub code scanning and other SARIF viewers."],
          ["github", "stdout", "GitHub Actions annotations on the pull request diff."],
          ["markdown", "stdout", "The counts and a table with a row for each issue, for a comment or a page."],
        ]),
        "Every format lists issues sorted by path, line, column and rule, so the output is the same from one run to the next."),
      section("pretty", "Pretty",
        { code: sampleOutput, language: "text", filename: "serenity check ./..." },
        list(
          "**Header:** severity (`Error`, `Warn` or `Info`), rule name, numeric rule ID and an optional [fix label](/docs/fixes#labels).",
          "**Location:** `file:line:column`, relative to the working directory when possible.",
          "**Frame:** the reported line with one line of context on each side. A caret marks the column. Long lines are cropped around it. A control character shows as a picture, such as `␛`, so your code cannot change the terminal.",
          "**Hint:** what is wrong, with names from your code such as the function or variable.",
          "**Summary:** the total, the count per severity and how many issues [comments suppress](/docs/suppressions). It starts with `fail` when the exit code is `1`, and with `warn` or `done` when it is `0`.",
          "**Next commands:** the ones that fix the issues, and the one that shows the rest when the run stopped at its [limit](/docs/configuration#limits).",
        )),
      section("concise", "Concise",
        "One `path:line:col: severity rule: message` line per remaining issue. Fixable issues end with `[fixable]` or `[unsafe fix]`. Fixed issues are left out. When the run stops at its [limit](/docs/configuration#limits), a line on stderr says so.",
        { code: `orders.go:6:2: warn use-slice-capacity: provide slice capacity when initializing "totals" in function "Totals" [fixable]
orders.go:14:13: warn no-magic-numbers: extract magic number "500" into a named constant in function "Discount"
orders.go:15:18: warn no-magic-numbers: extract magic number "10" into a named constant in function "Discount"`, language: "text", filename: "serenity check -f concise ./..." }),
      section("json", "JSON",
        "One document per run. It is the most complete format: fixed issues stay in it with `\"fix\": \"fixed\"`.",
        { code: `{"version":1,"serenity":"1.0.0","diagnostics":[
{"rule":"use-slice-capacity","id":10,"severity":"warn","path":"orders.go","line":6,"column":2,"message":"provide slice capacity when initializing \\"totals\\" in function \\"Totals\\"","fix":"safe","docs":"${site}/docs/rules/use-slice-capacity","source":"\\ttotals := []int{}"}
],"summary":{"total":1,"errors":0,"warnings":1,"infos":0,"fixable":1,"unsafeFixable":0,"fixed":0,"suppressed":0,"failOn":"warn","failed":true,"limitReached":false}}`, language: "json", filename: "serenity check -f json ./..." },
        table(["Field", "Description"], [
          ["version", "Document version. It changes only when a field changes meaning or is removed."],
          ["summary.failed", "Whether the run fails under `summary.failOn`. Same as exit code `1`."],
          ["summary.limitReached", "The issue limit may have cut the list. Rerun with `--max-issues 0`."],
          ["summary.fixable / unsafeFixable / fixed", "Counts by fix state."],
          ["summary.fixPasses", "How many [passes](/docs/fixes#write) the fixes took. Only there when something was fixed."],
          ["summary.suppressed", "Issues that [comments suppress](/docs/suppressions). Left out when the run did not check everything, and with `--changed`, `--since` or `--staged`."],
          ["summary.changes", "What the code was [compared with](/docs/changes#agents): `since`, `commit` and how many `files` changed. `staged` is there with `--staged`."],
          ["diagnostics[].rule / id", "Rule name, as used in [suppressions](/docs/suppressions), and its numeric ID."],
          ["diagnostics[].severity", "`error`, `warn` or `info`."],
          ["diagnostics[].line / column", "1-based. Columns count bytes, as in `go vet`."],
          ["diagnostics[].endColumn", "The column after the last one of the problem, when the rule knows it."],
          ["diagnostics[].fix", "`none`, `safe`, `unsafe` or `fixed`, after the rule's [`fix` setting](/docs/fixes#per-rule)."],
          ["diagnostics[].docs", "Link to the rule's page. The four [special diagnostics](#special) link to that section."],
          ["diagnostics[].source", "The text of the reported line. Left out for fixed issues and for lines over 1 KiB."],
        ]),
        { code: "serenity check -f json ./... | jq '.diagnostics[] | select(.fix == \"safe\")'" }),
      section("sarif", "SARIF",
        "SARIF 2.1.0 with one result per remaining issue and a rule entry, with a documentation link, for each rule that reported. Severities map to `error`, `warning` and `note`. Upload the file to GitHub code scanning to see results in the Security tab; [GitHub Actions](/docs/ci#code-scanning) has a complete workflow.",
        { code: "serenity check -f sarif=serenity.sarif ./..." }),
      section("github", "GitHub annotations",
        "One workflow command per remaining issue. GitHub shows it on the changed line of the pull request. `error` becomes an error annotation, `warn` a warning and `info` a notice.",
        { code: `::warning file=orders.go,line=6,col=2,title=serenity%3A use-slice-capacity::provide slice capacity when initializing "totals" in function "Totals" (fix with serenity check --write)`, language: "text", filename: "serenity check -f github ./..." }),
      section("markdown", "Markdown",
        "The counts and a table with one row per remaining issue. In GitHub Actions, each location links to its line.",
        { code: `### Serenity found 1 issue: 1 warning

1 issue is fixable. Use --write to apply automatic fixes.

| Severity | Where | Rule | Problem |
| --- | --- | --- | --- |
| warn | orders.go:6 | [use-slice-capacity](${site}/docs/rules/use-slice-capacity) | provide slice capacity when initializing "totals" in function "Totals" |`, language: "text", filename: "serenity check -f markdown ./..." }),
      section("github-actions", "In GitHub Actions",
        "In a step of GitHub Actions, without `--format` and `SERENITY_FORMAT`, one check writes what each place needs:",
        list(
          "`pretty` to the log.",
          "`github` for the lines of the pull request, up to the 10 annotations of each severity that GitHub shows for a step.",
          "`markdown` to the page of the run, with every issue that fits in the 1 MiB that GitHub takes.",
        ),
        "It reports every issue, unless [`issues.max`](/docs/configuration#limits) or `--max-issues` sets a limit. With a format of your choice, it writes only that one. An agent that works in a workflow, where `AI_AGENT` is set, gets the output of a terminal. See [GitHub Actions](/docs/ci) for the workflow."),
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
        "If Serenity cannot finish, it prints a message with a prefix to stderr, often with a hint, and exits with `2` or `3`.",
        { code: `failed: path "nope/" does not exist
hint: pass a Go file, a directory or a pattern such as ./...`, language: "text", filename: "stderr" },
        table(["Prefix", "JSON kind", "Exit code", "What is wrong"], [
          ["failed:", "`usage`", "`2`", "The command, such as an unknown flag or a missing path, or something that the system refuses, such as writing to a full disk."],
          ["config error:", "`config`", "`2`", "The config."],
          ["internal error:", "`internal`", "`3`", "Serenity itself. [Report it](https://github.com/serenitysz/serenity/issues), please."],
        ]),
        "The `json` and `sarif` outputs still contain one valid document, so a reader that expects JSON always gets JSON.",
        { code: `{"version":1,"serenity":"1.0.0","error":{"kind":"config","message":"config file \\"nope.json\\" does not exist","hint":"run serenity init to create one, or drop --config to use the recommended preset"}}`, language: "json", filename: "serenity check -f json --config nope.json ./..." },
        "For an invalid config, `error.problems` lists every problem with its `path`, `line`, `column`, `key` and `message`, and a `suggestion` when there is a close valid name. A folder that cannot be read is there too, with only a `path` and a `message`.",
        { code: `{"version":1,"serenity":"1.0.0","error":{"kind":"config","message":"serenity.json:3:16: unknown rule \\"max-func-line\\"; did you mean \\"max-func-lines\\"?","hint":"every key and its values: ${site}/docs/configuration#reference","problems":[{"path":"serenity.json","line":3,"column":16,"key":"linter.rules.max-func-line","message":"unknown rule \\"max-func-line\\"; did you mean \\"max-func-lines\\"?","suggestion":"max-func-lines"}]}}`, language: "json", filename: "serenity check -f json ./..." },
        "If the problems are only about [folders below](/docs/configuration#monorepos), the document also has the `diagnostics` and the `summary` of the rest, before the `error`."),
      section("special", "Special diagnostics",
        "Four diagnostics do not come from lint rules and cannot be configured.",
        table(["Name", "ID", "Severity", "Meaning"], [
          ["unused-suppression", "`28`", "`warn`", "A `//serenity:ignore` comment covers no issue of its rule."],
          ["expired-suppression", "`126`", "That of the worst issue it hides", "The [last day](/docs/suppressions#until) of a `//serenity:ignore` comment is over."],
          ["invalid-suppression", "`29`", "`warn`", "A `//serenity:ignore` comment has [a mistake](/docs/suppressions#mistakes), such as an unknown rule, no reason or a space after the slashes."],
          ["parse-error", "`30`", "`error`", "The file has a syntax error and was not linted."],
        ])),
    ],
  },
  {
    path: "/docs/changes", title: "Only new issues", group: "Guides",
    intro: "Adopt Serenity in a project that already has issues: check what a branch or a commit adds, and leave the rest for later.",
    sections: [
      section("branch", "Check a branch",
        "`--changed` reports only the issues that your branch adds, and only they make the command fail. It looks at the files as they are now, with the work that is not committed yet and the files that git does not track.",
        { code: "serenity check --changed" },
        { code: changedOutput, language: "text", filename: "Output" },
        "The summary always names what the code was compared with. Without new issues, that line is all there is:",
        { code: "done  no new issues in 5 changed files since origin/main", language: "text", filename: "Output" },
        "Only the packages with changes are checked, so it stays fast in a large repository."),
      section("base", "Choose what to compare with",
        "Your branch is compared with the commit where it left the default branch of `origin`, so what others added there since then does not count. `--since` takes another branch, tag or commit:",
        { code: "serenity check --since origin/develop\nserenity check --since v1.4.0\nserenity check --since HEAD     # only the work that is not committed yet" },
        "If your team always branches off another one, set `git.base` and `--changed` uses it:",
        { code: '{\n  "git": { "base": "origin/develop" }\n}', language: "json", filename: "serenity.json" }),
      section("new", "What counts as new",
        "Serenity checks the old version of each package too, and an issue is new when that version did not have it. This is not the same as looking at the lines of the diff:",
        list(
          "A function that you make too long is a new issue, even if the line that Serenity reports did not change.",
          "A function that was already too long is not, even if you edit its first line.",
          "Code that moves to another place or file of its package, or that gets another indentation, brings nothing new.",
          "A change can bring an issue to a file that you did not touch, such as a variable that nothing sets any more. It counts.",
          "While you merge a branch, the issues that it already has are not new.",
        ),
        "Issues that comments [suppress](/docs/suppressions) are never reported, new or not."),
      section("fix", "Fix only the new ones",
        "With `--write`, the new issues are fixed and the old ones stay as they are, so the diff has nothing that is not yours.",
        { code: "serenity check --changed --write" }),
      section("hooks", "Before a commit",
        "`--staged` checks the code that the next commit has: what git has staged, even when the files on the disk have changed again. It reports the issues that the commit adds. Save this as `.git/hooks/pre-commit`, and make it executable:",
        { code: "#!/bin/sh\nexec serenity check --staged", language: "sh", filename: ".git/hooks/pre-commit" },
        "With a tool that shares hooks with your team, the command is the same. Let it run once, without the names of the files: Serenity finds the staged ones, and checks each together with the rest of its package.",
        { code: "serenity check --staged", language: "sh", filename: "husky: .husky/pre-commit" },
        { code: `pre-commit:
  jobs:
    - name: serenity
      glob: "*.go"
      run: serenity check --staged`, language: "yaml", filename: "lefthook: lefthook.yml" },
        "For [pre-commit](https://pre-commit.com), the repository of Serenity has the hook. It builds Serenity by itself:",
        { code: `repos:
  - repo: https://github.com/serenitysz/serenity
    rev: v0.1.0-alpha.3
    hooks:
      - id: serenity`, language: "yaml", filename: ".pre-commit-config.yaml" },
        "This is a hook for commits. In CI, `pre-commit run --all-files` has nothing staged and the hook always passes, so check pull requests with the [action](/docs/ci).",
        "`--staged` never writes, because a fix goes to the files and not to what git has staged. To fix what the hook reports:",
        { code: "serenity check --write --since HEAD\ngit add -u" }),
      section("ci", "In CI",
        "In GitHub Actions, set `only-new` in the [action](/docs/ci). It knows what each pull request, push and merge queue is compared with:",
        { code: `      - uses: actions/checkout@v7
      - uses: serenitysz/action@v0
        with:
          only-new: true`, language: "yaml", filename: "Steps" },
        "In another CI, run `serenity check --changed`. It needs the commit where the branch started, and many CI systems get only the last one, so ask yours for the whole history."),
      section("agents", "For scripts and agents",
        "In the [JSON](/docs/output#json), `diagnostics` has only the new issues, and `summary.changes` says what was compared:",
        { code: `"changes": {
  "since": "origin/main",
  "commit": "06c591b30e1d995ada8c469f20d0cfe2dde240f5",
  "files": 5
}`, language: "json", filename: "serenity check --changed -f json" },
        "An [agent](/docs/agents) that runs `--changed` gets the issues of its own work, and does not start to fix those of the whole project."),
      section("errors", "When git cannot tell",
        "A comparison that is not possible is an error, with exit code `2`. Serenity never reports everything, or nothing, without a word.",
        { code: `failed: origin/main and HEAD have no commit in common
hint: a shallow clone may lack it: run git fetch --unshallow, or set fetch-depth: 0 in actions/checkout`, language: "text", filename: "stderr" },
        "It is the same outside a git repository, without git, and with a branch that does not exist. The hint says what to do in each case."),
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
          "A change to the rules or a new version of Serenity starts over. A change to `issues`, `files.exclude` or `files.maxSize` does not.",
          "Editing one file only re-checks its own package. So does a [suppression](/docs/suppressions#until) whose last day is over.",
          "All packages of a project live in one index file per config, read once when a run starts.",
        )),
      section("enable", "Turn it off",
        "The cache is on by default. Without it, Serenity analyzes every package in each run.",
        { code: '{\n  "cache": { "use": false }\n}', language: "json", filename: "serenity.json" }),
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
        { code: `Serenity cache

  folder   /home/ana/.cache/serenity/lint-cache
  size     5.2 MB • 428 packages in 3 index files
  written  2026-12-02 09:14 • the oldest index file
           2026-12-26 18:29 • the newest one

  clean    serenity cache clean`, language: "text", filename: "serenity cache info" },
        list(
          "`written` is when an index file last changed. A run that the cache answers in full writes nothing.",
          "An `unused` line appears when there are files that this version of Serenity does not read. They count in the size.",
          "Add `-f json` for a JSON document with `bytes`, `indexes`, `packages`, `oldest`, `newest` and `outdated`, the unused files.",
        )),
      section("clean", "Clean it",
        "The cache only holds derived data, so you can remove it at any time. The next check analyzes the packages again.",
        { code: "serenity cache clean                  # everything\nserenity cache clean .                # the packages in this directory and below\nserenity cache clean --project ../api # the same, for another project\nserenity cache clean --dry-run        # only show what would be removed" },
        list(
          "A path and `--project` do the same: they remove the packages at or below a directory, for every config. Both can be repeated, and the directory may no longer exist.",
          "Unused files are only removed when you clean the whole cache, since they do not tell which packages they are for.",
          "Only files that Serenity wrote are removed, even if `SERENITY_CACHE_DIR` is a directory with other files.",
          "A path with nothing in the cache is not an error. The command says so and exits with `0`.",
          "Add `-f json` for a JSON document with `bytes`, `packages`, `dryRun` and `notCached`, the paths that had nothing in the cache.",
        )),
      section("ci", "Keep the cache in CI",
        "Most repositories are checked in less time than a CI takes to download a cache, so there is usually nothing to do. For a check of more than two seconds, the [GitHub action](/docs/ci#cache) has an input:",
        { code: `      - uses: serenitysz/action@v0
        with:
          cache: true`, language: "yaml", filename: ".github/workflows/serenity.yml" },
        "In another CI, point `SERENITY_CACHE_DIR` at a directory that it saves between runs. Results are reused when the checkout path stays the same."),
      section("threads", "Threads",
        "Each thread reads, parses and checks one file at a time, and moves on to the files of other packages when its own has none left. A check uses one for each CPU that Go can use (`GOMAXPROCS`), or fewer when the cache answers and there is little left to do. `--threads` sets a limit, for example on a shared CI machine.",
        { code: "serenity check --threads 4 ./..." },
        "The rules that depend on the whole package, such as [use-const](/docs/rules/use-const), decide after its last file.",
        "The number of threads never changes the result. A run with an issue limit uses all of them too, and stops reading packages that can no longer reach the output. Output is written in order while the check runs."),
      section("memory", "Memory",
        "A check is a short job that allocates a lot and keeps little, so `serenity check` runs Go's garbage collector less often than usual. The first collection starts when the process has 32 MB plus 8 MB for each thread, up to 128 MB, and many projects are done before that. From there on, the heap can grow to three times what is in use.",
        "On Linux and macOS there is also a soft limit at half the memory of the machine, or of the container when it has less. Set `GOGC` or `GOMEMLIMIT` yourself to use your own values instead."),
      section("large-files", "Large files",
        "[Generated files](/docs/configuration#generated) are skipped by default. Skip other large files with `--max-file-size` or `files.maxSize`, in bytes, or by name with [`files.exclude`](/docs/configuration#exclude).",
        { code: "serenity check --max-file-size 1048576 ./..." }),
    ],
  },
  {
    path: "/docs/suppressions", title: "Suppressions", group: "Guides",
    intro: "Document an exception while keeping the rule active elsewhere.",
    sections: [
      section("inline", "Ignore a line",
        "Write `//serenity:ignore`, the rule's name and, after a colon, the reason. At the end of a line, the comment covers that line.",
        { code: "listen(8080) //serenity:ignore no-magic-numbers: fixed wire protocol port", language: "go" }),
      section("block", "Ignore a block",
        "On a line of its own, the comment covers the whole declaration, statement or element below it: a function with its body, an `if` with its `else`, a `case`, a field of a struct.",
        { code: "//serenity:ignore max-func-lines, no-magic-numbers: one case per opcode\nfunc decode(op byte) int {\n\t// ...\n}\n\nfunc retry() {\n\t//serenity:ignore no-magic-numbers: retry budget agreed with the API team\n\tfor i := 0; i < 5; i++ {\n\t\ttime.Sleep(200 * time.Millisecond)\n\t}\n}", language: "go" },
        "In the documentation of a function, `gofmt` moves the comment to the end. Wherever it is, it covers the documentation too. A blank line below it separates it from the code, so it covers nothing and Serenity says so."),
      section("range", "Ignore a range",
        "`//serenity:ignore-start` covers everything up to `//serenity:ignore-end`. Use it for neighbors that are not one block, such as a list of declarations.",
        { code: "//serenity:ignore-start no-magic-numbers: tables from RFC 1951\nvar lengths = []int{3, 4, 5, 6, 7, 8, 9, 10}\nvar extra = []int{0, 0, 0, 0, 1, 1, 2, 2}\n//serenity:ignore-end", language: "go" },
        "An end closes the last start that is still open. To close one rule of several, name it: `//serenity:ignore-end no-magic-numbers`."),
      section("whole-file", "Ignore a file",
        "`//serenity:ignore-file` covers every line in the file. Put it before the `package` declaration.",
        { code: '//serenity:ignore-file no-dot-imports: test DSL\npackage example_test\n\nimport . "example.org/testdsl"', language: "go" },
        "There is no comment that turns every rule off. To leave a file out, list it in [`files.exclude`](/docs/configuration#exclude)."),
      section("until", "Ignore until a day",
        "What is only for a while can have a last day. Write `until` and the date before the colon, in any of the comments above:",
        { code: "//serenity:ignore max-params until 2027-03-01: the next version takes a struct\nfunc Charge(customer, plan, coupon, currency string, units, tax int) float64 {\n\t// ...\n}", language: "go" },
        "The comment is for that day too, in UTC, so that your machine and CI agree. From the next one on, there is an issue at the comment, as severe as what it hides:",
        { code: "billing/prices.go:6:1: error expired-suppression: suppression was only until 2027-03-01; fix what it hides, or write a later date", language: "text", filename: "serenity check -f concise" },
        list(
          "It is one issue for each comment. What the comment hides stays hidden.",
          "With [`--changed`](/docs/changes), only a comment that your branch adds is reported. The others are in a check of the whole project.",
        )),
      section("syntax", "Syntax",
        { code: "//serenity:ignore <rule>[, <rule>...][ until <YYYY-MM-DD>]: <reason>", language: "text", filename: "Comment" },
        list(
          "Use the name of the rule, as in the output and in the config.",
          "Separate several rules with commas. Serenity checks each one on its own.",
          "The reason tells reviewers why the exception exists. A comment without one still works, but Serenity asks for it.",
          "All of it goes in one line, also a long reason. For several reasons, stack several comments.",
          "`--write` leaves suppressed code untouched.",
          "`serenity migrate --comments` turns `//nolint` and `//revive:disable` comments [into these](/docs/migrate#comments).",
        ),
        "The comments are [directives](https://go.dev/doc/comment#directives) of Go, as `//go:generate` is: there is no space after the slashes, and `go doc` does not take them for documentation. It only shows them where it prints code, as it does for the fields of a struct and their comments.",
        "In another form, such as `// serenity:ignore`, with a space, or in `/* ... */`, a comment still works, but it is text for Go. Serenity says so, and `serenity check --write` makes a directive of it when all of it is in one line."),
      section("mistakes", "Mistakes and stale comments",
        "Serenity also checks the comments. Three diagnostics, which cannot be turned off, tell you when one does not do what it says:",
        table(["Diagnostic", "Reported when"], [
          ["unused-suppression", "The comment covers no issue of its rule. The code was fixed, or the comment is in the wrong place: remove or move it."],
          ["expired-suppression", "The [last day](#until) of the comment is over."],
          ["invalid-suppression", "The rule does not exist, the reason is missing, the date is not a day such as `2027-03-01`, there is no code under the comment, a range has no start or no end, `//serenity:ignore-file` comes after `package`, or the comment is [not a directive](#syntax)."],
        ]),
        { code: `store.go:12:1: warn unused-suppression: suppression for rule "no-magic-numbers" does not match any issue
store.go:20:1: warn invalid-suppression: unknown rule "no-magic-number"; did you mean "no-magic-numbers"?
store.go:31:1: warn invalid-suppression: suppression has no reason; write one after a colon: "//serenity:ignore max-params: <reason>"`, language: "text", filename: "serenity check -f concise ./..." }),
      section("list", "List them all",
        "`serenity suppressions` lists every suppression in the files that `serenity check` would read. It runs no rule, so it is fast even in a large repository.",
        { code: `  billing/prices.go
  3:1    no-magic-numbers (block, until 2026-12-01,
         expired): legacy pricing table
  6:1    max-params (block, until 2027-03-01): the next
         version takes a struct

  internal/codec/decode.go
  14:1   max-func-lines (block): one case per opcode
  14:1   no-magic-numbers (block): one case per opcode

  internal/server/server.go
  9:14   no-magic-numbers: fixed wire protocol port
  42:14  no-magic-numbers: no reason

warn  6 suppressions in 3 files, 1 expired, 1 without a reason`, language: "text", filename: "serenity suppressions" },
        { code: "serenity suppressions ./internal/...\nserenity suppressions --rule no-magic-numbers\nserenity suppressions -f json | jq '.suppressions[] | select(.expired)'" },
        "In JSON, each suppression has `path`, `line`, `column`, `rule`, `scope` (`line`, `block`, `range` or `file`), `startLine`, `endLine`, `reason`, `until` and `expired`. `reason` and `until` are empty when the comment has none. `summary` has `total`, `files`, `withoutReason` and `expired`.",
        "If the config of [a folder below](/docs/configuration#monorepos) has a mistake, or the folder cannot be read, the list has only the other folders. The command then says what is wrong, also in the `error` of the JSON, and exits with `2`.",
        "The summary of `serenity check` counts the issues that comments hide, as in `3 issues found (3 warnings; 8 suppressed)`."),
    ],
  },
  {
    path: "/docs/cli", title: "CLI reference", group: "Reference",
    intro: "Look up commands, flags, environment variables and exit codes.",
    sections: [
      section("commands", "Commands", table(["Command", "Description"], [
        ["serenity check [path...]", "Check packages, directories or files. Without a path, checks the working directory and everything below it."],
        ["serenity init", "Create `serenity.json` with the rules of a preset, or on top of the config of a folder above. See [Create a config](/docs/configuration#create)."],
        ["serenity migrate [linter]", "Create `serenity.json` from the config of `revive` or `golangci`, and say what is not the same. See [Migrate to Serenity](/docs/migrate)."],
        ["serenity config [file]", "Show every setting and rule that applies, to the project or to one file, and [where each comes from](/docs/configuration#show)."],
        ["serenity explain [rule...]", "Say [what a rule does](#explain), how to set it and how to ignore it. Without a rule, lists all of them."],
        ["serenity status", "Print the version, the commit, the platform and the config file in use. Exits with `2` if the config is invalid."],
        ["serenity schema", "Print the [JSON Schema](/docs/configuration#schema) of the config."],
        ["serenity suppressions [path...]", "List the [comments that suppress issues](/docs/suppressions#list), with their scope, last day and reason."],
        ["serenity cache dir", "Print the [cache](/docs/cache) directory."],
        ["serenity cache info", "Print the size of the cache and what it holds. `-f json` prints a JSON document."],
        ["serenity cache clean [path...]", "Remove the whole cache, or only the packages at or below some directories. See [Clean it](/docs/cache#clean)."],
        ["serenity docs", "Open this documentation in your default browser."],
        ["serenity update [version]", "Install the latest release, or the version given, in place of this binary. See [Update Serenity](#update)."],
        ["serenity completion <shell>", "Print a completion script for `bash`, `zsh`, `fish` or `powershell`."],
        ["serenity --version", "Print the installed version. Short form: `-v`."],
      ])),
      section("check-flags", "Check flags", table(["Flag", "Description"], [
        ["--changed", "Report only the issues that your branch adds. See [Only new issues](/docs/changes)."],
        ["--since <ref>", "Same as `--changed`, compared with [another branch or commit](/docs/changes#base)."],
        ["--staged", "Report only the issues that the next commit adds, for a [hook](/docs/changes#hooks)."],
        ["--write, -w", "Apply safe fixes. The rest of each file stays as it is."],
        ["--unsafe, -u", "Also apply unsafe fixes. Requires `--write`."],
        ["--format, -f <fmt[=file]>", "Output format: `pretty`, `concise`, `json`, `sarif`, `github` or `markdown`. Repeatable. See [Output formats](/docs/output)."],
        ["--fail-on <level>", "Lowest severity that exits with `1`: `error`, `warn`, `info` or `never`. Overrides [`issues.failOn`](/docs/configuration#fail-on)."],
        ["--max-issues <n>", "Report only the first `n` issues, at most 65535, by path and then by position. `0` means no limit, which is the default in GitHub Actions. Overrides `issues.max`."],
        ["--max-file-size, -m <bytes>", "Skip files larger than this many bytes. Overrides `files.maxSize`."],
        ["--threads <n>", "Use at most this many [threads](/docs/cache#threads). By default, one for each CPU."],
      ])),
      section("init-flags", "Init flags", table(["Flag", "Description"], [
        ["--preset <name>", "Rules to start from: `recommended` (the default), `strict`, `all` or `none`. Without it, a config in a folder below another one [extends](/docs/configuration#extends) that one."],
        ["--output, -o <file>", "File to create instead of `serenity.json`. It ends in `.json` or `.jsonc`."],
        ["--force", "Overwrite the file if there is one."],
        ["--interactive, -i", "Ask for the file and the preset."],
      ])),
      section("migrate-flags", "Migrate flags", table(["Flag", "Description"], [
        ["--path <file>", "Config to read. Without it, that is the one in the current folder, or in the closest one above it of the repository."],
        ["--output, -o <file>", "File to create instead of the `serenity.json` next to the other config. `-` prints it."],
        ["--preset <name>", "Rules to add the migrated ones to: `none` (the default), `recommended`, `strict` or `all`. What the other config turns off by its name stays off."],
        ["--similar", "Also turn on the rules that are [only similar](/docs/migrate#similar)."],
        ["--comments", "Also replace the [comments that hide issues](/docs/migrate#comments), in the current folder and below. If there is a `serenity.json` already, only they change."],
        ["--dry-run", "Only say what it would do."],
        ["--force", "Overwrite the file if there is one."],
        ["--format, -f <fmt>", "Report format: `pretty` or `json`, which has the config and the report in one document. `SERENITY_FORMAT` has no effect here."],
      ])),
      section("config-flags", "Config and explain flags", table(["Flag", "Description"], [
        ["--format, -f <fmt>", "Output format: `pretty` or `json`. `SERENITY_FORMAT` has no effect here."],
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
        ["--config, -c <path>", "Use this config for all the files, instead of the [closest one](/docs/configuration#discovery) to each. The file must exist."],
        ["--verbose", "Print the long lists of `serenity migrate` in full. The other commands have nothing more to print."],
        ["--help, -h", "Show help for any command."],
      ])),
      section("targets", "Target paths",
        "Pass any mix of Go package patterns, directories and `.go` files. Serenity walks directories recursively and checks every `.go` file, including `_test.go` files.",
        list(
          "`./...` and `dir/...` mean the directory and everything below it, as with the `go` command.",
          "Targets that overlap are checked once. `serenity check ./... ./internal` checks each file a single time.",
          "Inside a directory being walked, Serenity skips `vendor` and `testdata` directories, and files and directories whose name starts with `.` or `_`, as the `go` command does. A directory or file you name directly is checked anyway.",
          "Directories with their own `go.mod` are checked too, unlike with the `go` command. See [Monorepos](/docs/configuration#monorepos).",
          "[Generated files](/docs/configuration#generated) are skipped unless the config says otherwise, and so are the files in [`files.exclude`](/docs/configuration#exclude).",
          "A path that is empty or does not exist, or a file that is not a `.go` file, is a usage error (exit code `2`).",
          "A run that finds no Go file to check says so on stderr and exits with `0`.",
          "With `--max-issues`, the limit is shared across all paths.",
        ),
        { code: "serenity check ./...\nserenity check ./cmd/... ./internal/api\nserenity check main.go" }),
      section("explain", "Explain a rule",
        "`serenity explain` says what a rule does without leaving the terminal: the presets that have it, what applies its fixes, wrong and right code, and what to write to set it or to ignore it.",
        { code: `Serenity max-params

  Group parameters in a struct when a function takes too
  many.

  group    Best practices
  preset   recommended • warn • max 5
           strict • error • max 4
           all • error • max 4
  fix      none
  max      The most parameters that a function can have.
  same as  revive argument-limit
  docs     docs/rules/max-params

wrong

  func Draw(x, y, w, h int, color string, fill bool)

right

  type Rect struct{ X, Y, W, H int }

  func Draw(r Rect, color string, fill bool)

To set it, in linter.rules of serenity.json:

  "max-params": { "severity": "warn", "max": 5 }

To ignore it, above the code or on its line:

  //serenity:ignore max-params: the reason`, language: "text", filename: "serenity explain max-params" },
        "The last line of the list is a [link](/docs/output#hyperlinks) to the page of the rule. Terminals without links get the URL.",
        "The name of a rule of Revive or golangci-lint works too, when one here [does the same](/docs/migrate#rules): `serenity explain argument-limit`.",
        "Name several rules to read about each, or none to list all of them. `-f json` has everything about every rule, for scripts and agents."),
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
        ["SERENITY_CONFIG_PATH", "Config for all the files when `--config` is not given. The file must exist."],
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
        ["2", "It could not run: unknown command, flag or format, missing path, missing or invalid config file, or something that the system refuses, such as writing to a full disk. Also when it had to leave out [a folder](/docs/configuration#monorepos)."],
        ["3", "A bug of Serenity. [Report it](https://github.com/serenitysz/serenity/issues), please."],
      ])),
    ],
  },
  {
    path: "/docs/rules", title: "Lint rules", group: "Reference",
    intro: "Every rule, with what it asks for and whether Serenity can fix it for you.",
    sections: groups.map(group => section(groupId(group), group, { rules: rules.filter(rule => rule.group === group) })),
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
          "Read `summary.failed` or the exit code: `0` clean, `1` issues, `2` it could not run, or not in every folder, `3` a bug of Serenity.",
          "Add `--changed` to get only the issues of the work at hand, and not those that the project [already had](/docs/changes).",
          "Check `summary.limitReached`. Runs stop at 20 issues by default.",
          "Apply `\"fix\": \"safe\"` issues with `serenity check --write`, then edit the rest using `path`, `line` and `source`.",
          "Run `serenity explain -f json <rule>` before you change code for a rule you don't know. It says what the rule wants, with wrong and right code, and why a fix is unsafe.",
          "Run `serenity config -f json <file>` to know which rules apply to a file. The answer is a `serenity.json`.",
          "Read `error.problems` when the config is invalid: each one has the line, the key and often a suggestion.",
          "Run `serenity suppressions -f json` to review the exceptions in the code, with their reasons and last days.",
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
          ["/schema.json", "JSON Schema of `serenity.json`. `/v<version>/schema.json` has the one of a version."],
        ])),
    ],
  },
  {
    path: "/docs/ci", title: "GitHub Actions", group: "Integrations",
    intro: "Check pull requests with the same rules your team uses locally, and see each issue on its line.",
    sections: [
      section("workflow", "Create a workflow", "Save this workflow as `.github/workflows/serenity.yml`. It follows the [configuration](/docs/configuration) of your project, or the recommended preset if there is none.",
        { code: `name: Serenity
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: serenitysz/action@v0`, language: "yaml", filename: ".github/workflows/serenity.yml" },
        "The [action](https://github.com/serenitysz/action) installs a release of Serenity and runs `serenity check ./...`. It needs neither Go nor a token, and works on Linux, macOS and Windows. You get:",
        list(
          "**Annotations** on the lines of the pull request. GitHub shows up to 10 errors, 10 warnings and 10 notices for a step.",
          "**A table** with every issue in the page of the run, with links to the lines.",
          "**The report** in the log, the same as in your terminal.",
        )),
      section("pin", "Choose the version",
        "The action uses the version of your project, so a new release never brings new issues by surprise. It takes the first one that it finds here, in the working directory or in a folder above it:",
        list(
          "`go.mod`, if Serenity is a tool of your module: `go get -tool github.com/serenitysz/serenity@latest`.",
          "The [`$schema`](/docs/configuration#schema) of `serenity.json`, which `serenity init` writes.",
          "The latest release, with a warning.",
        ),
        "Set `version` to use another one. The action itself can have a fixed version too: `serenitysz/action@<commit> # v0.2.0`.",
        { code: `      - uses: serenitysz/action@v0
        with:
          version: 0.1.0-alpha.3`, language: "yaml", filename: "Pinned step" }),
      section("only-new", "Only new issues",
        "In a project that already has issues, start with the ones that a change adds. With `only-new`, only they are in the report, and only they fail the job:",
        { code: `      - uses: actions/checkout@v7
      - uses: serenitysz/action@v0
        with:
          only-new: true`, language: "yaml", filename: "Steps" },
        "An issue is new when the code before the change [did not have it](/docs/changes#new). What that code is depends on the event:",
        table(["Event", "The code before the change"], [
          ["pull_request", "The branch that the pull request goes into."],
          ["merge_group", "What the merge queue has before it."],
          ["push", "The commit before the push, in the default branch or in a protected one. In another branch, the default branch or [`git.base`](/docs/configuration#git)."],
          ["schedule and others", "Nothing. The report has all the issues."],
        ]),
        "The action gets the history that it needs, so `actions/checkout` stays as it is. Only a private repository with `persist-credentials: false` also needs `fetch-depth: 0`."),
      section("inputs", "Inputs", table(["Input", "Description"], [
        ["version", "The version of Serenity, such as `0.1.0-alpha.3`, or `latest`. See [Choose the version](#pin)."],
        ["args", "The arguments of `serenity`. The default is `check ./...`. No shell reads them, and quotes keep spaces."],
        ["only-new", "`true` reports only the issues that a change adds. See [Only new issues](#only-new)."],
        ["working-directory", "The folder to run in, from the root of the repository."],
        ["install-only", "`true` installs `serenity` for the next steps, and does not run it."],
        ["cache", "`true` keeps the results for the next runs. See [Cache](#cache)."],
      ]),
        "The output `version` is the version that was installed."),
      section("gate", "Choose what fails the job",
        "The job fails on `error` and `warn` issues by default. Set [`issues.failOn`](/docs/configuration#fail-on) in the config, or pass `--fail-on`, to change that. While you adopt a new rule, `--fail-on never` shows the issues without blocking merges.",
        { code: `      - uses: serenitysz/action@v0
        with:
          args: check --fail-on error ./...`, language: "yaml", filename: "Step with arguments" }),
      section("code-scanning", "Code scanning",
        "To send the issues to GitHub code scanning, write [SARIF](/docs/output#sarif) and upload it. Code scanning then shows them in the pull request and decides whether it passes, so the check itself never fails.",
        { code: `    permissions:
      contents: read
      security-events: write
    steps:
      - uses: actions/checkout@v7
      - uses: serenitysz/action@v0
        with:
          args: check --fail-on never -f sarif=serenity.sarif ./...
      - uses: github/codeql-action/upload-sarif@v4
        with:
          sarif_file: serenity.sarif
          category: serenity`, language: "yaml", filename: "Code scanning steps" }),
      section("commands", "Run other commands",
        "With `install-only`, the next steps have `serenity` in their `PATH`. A `serenity check` of yours writes the same annotations and the same table: they come from Serenity, not from the action.",
        { code: `      - uses: serenitysz/action@v0
        with:
          install-only: true
      - run: serenity suppressions ./...
      - run: serenity check ./...`, language: "yaml", filename: "Steps of yours" }),
      section("monorepo", "Monorepos",
        "One step checks every module, and each file goes by [the config closest to it](/docs/configuration#monorepos). To check only a part of the repository, such as the service that a workflow is about, set `working-directory`:",
        { code: `      - uses: serenitysz/action@v0
        with:
          working-directory: services/api`, language: "yaml", filename: "Step for one folder" }),
      section("cache", "Cache",
        "Leave it off, unless a check takes more than two seconds. Getting the results of the last run from GitHub takes 0.3 to 0.6 seconds, saving the new ones takes as much again, and most repositories are checked in less than that.",
        { code: `      - uses: serenitysz/action@v0
        with:
          cache: true`, language: "yaml", filename: "Step with a cache" }),
      section("without-the-action", "Without the action",
        "Install Serenity with Go and run it. In another CI, do the same: the [exit code](/docs/cli#exit-codes) says whether the check passed.",
        { code: `      - uses: actions/setup-go@v7
        with:
          go-version: stable
      - run: ${installCommand}
      - run: serenity check ./...`, language: "yaml", filename: "Steps with Go" }),
      section("failures", "Read failures", "Exit code `1` means issues were found: fix them locally and push again. Exit code `2` means the check could not run, for example because the config is invalid, and the log shows a `hint:` line. See [Output formats](/docs/output#errors) and [exit codes](/docs/cli#exit-codes)."),
    ],
  },
];

const labels = { none: "", safe: " [fixable]", unsafe: " [unsafe fix]" };
const value = (value: unknown) => code(typeof value === "string" ? value : JSON.stringify(value));

export const rulePages: Page[] = rules.map(rule => ({
  path: rulePath(rule), title: rule.name, group: "Lint rules", intro: rule.summary, rule,
  sections: [
    section("checks", "What it checks", list(...rule.checks)),
    section("example", "Example", ...exampleSettings(rule) ? [`With ${code(exampleSettings(rule)!)}:`] : [], { compare: rule }),
    ...rule.rewrite ? [section("fix", rule.fix === "Unsafe fix" ? "Unsafe fix" : "Safe fix",
      rule.rewrite,
      { code: rule.fix === "Unsafe fix" ? "serenity check --write --unsafe ./..." : "serenity check --write ./...", language: "bash" },
      ...rule.unsafe && rule.fix === "Safe fix" ? [`A fix is unsafe, and needs \`--unsafe\`, where ${rule.unsafe}.`] : [],
      "To change what applies it, set [`fix`](/docs/fixes#per-rule) in the rule's config.")] : [],
    ...rule.caveats ? [section("limitations", "Limitations", list(...rule.caveats))] : [],
    section("output", "Output",
      { code: `Warn • ${rule.name} (${rule.id})${labels[rule.examples.fix ?? "none"]}\nfile.go:12:5\n\nHint:\n  ${rule.examples.message}`, language: "text", filename: "Diagnostic" }),
    section("configure", "Configure",
      rule.presets.recommended
        ? `The rule is on in the [recommended preset](/docs/configuration#presets), as ${code(rule.presets.recommended.severity)}. List it in \`linter.rules\` to change that, or set it to \`"off"\`.`
        : "Add the rule to `linter.rules`, with `info`, `warn` or `error` as its severity."
          + (presetOf(rule) ? ` The [${presetOf(rule)} preset](/docs/configuration#presets) has it.` : ""),
      { code: json({ linter: { rules: { [rule.name]: ruleSettings(rule, rule.presets.recommended?.severity === "warn" ? "error" : "warn", true) } } }),
        language: "json", filename: "serenity.json" },
      ...rule.settings ? [table(["Setting", "Default", "Description"], rule.settings.map(({ key, summary, required }) =>
        [key, required ? "Required" : key in rule.default ? value(rule.default[key]) : "—", summary]))] : [],
      ...rule.settings?.some(({ key }) => key === "max") ? [`A number on its own sets \`max\`: \`"${rule.name}": ${rule.default.max ?? 30}\`.`] : []),
    section("suppress", "Suppress",
      "Keep the rule on and document one exception with the rule name. At the end of a line the comment covers that line, and above a declaration or statement it covers all of it. `//serenity:ignore-file` covers the file. `--write` never changes suppressed code. See [Suppressions](/docs/suppressions).",
      { code: `value := compute() //serenity:ignore ${rule.name}: explain why\n\n//serenity:ignore-file ${rule.name}: explain why\npackage store`, language: "go" }),
  ],
}));

export const presetText = (rule: Rule) => presets.flatMap(preset => {
  const set = rule.presets[preset];
  return set ? [`${title(preset)} (${set.severity}${limits(set)})`] : [];
}).join(", ") || "None";

/** What does the same as a rule in the other linters, and what is close to it. */
export const equivalents = ({ sameAs, similarTo }: Rule) =>
  Object.entries({ "Same as": sameAs, "Similar to": similarTo }).flatMap(([title, names]) => names ? [[title, names.map(code).join(", ")]] : []);

export const allPages = [...pages, ...rulePages];
export const findPage = (path: string) => allPages.find(page => page.path === (path.replace(/\/$/, "") || "/"));

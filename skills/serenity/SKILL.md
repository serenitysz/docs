---
name: serenity
description: Use the Serenity Go linter to check a Go module or package, explain diagnostics, configure rules, or apply and verify Serenity fixes.
---

# Serenity for Go

Work from the relevant module root. Use the project's pinned Serenity binary if available. For a new installation, the Go command is `go install github.com/serenitysz/serenity@latest`. Check the installed CLI's options with `serenity check --help`. Full documentation: https://serenity-website-amber.vercel.app/llms.txt

## Review a module

- Run `serenity status` to find the active config. A check never edits files without `--write`.
- Run `serenity check -f json --max-issues 0 ./...`. It prints one JSON document on stdout. Use `-f concise` instead to save tokens. Without `--max-issues 0`, runs stop at 20 issues: `summary.limitReached` says so in JSON, and a line on stderr with `concise`.
- After a change of your own, run `serenity check --changed -f json --max-issues 0`. It reports only the issues that the branch adds, work that is not committed yet included, and leaves out those that the project already had: fix these only when the user asks. `--since <ref>` compares with another branch or commit, and `--since HEAD` is only about what is not committed. `summary.changes` says what was compared.
- Exit codes: `0` no issues at or above `failOn`, `1` issues found, `2` it could not run, for example because of a flag or the config, `3` a bug of Serenity. In JSON, a failed run has an `error` object with `kind`, `message` and `hint`. For an invalid config, `error.problems` lists every problem with `path`, `line`, `column`, `key`, `message` and often a `suggestion`. If only the config of a folder below is invalid, or a folder cannot be read, that folder is not checked: the document has the diagnostics of the rest, the `error`, and the exit code is `2`.
- `./...` also checks the other Go modules in the folders below, with or without a `go.work`.
- Each diagnostic has `rule`, `severity`, `path`, `line`, `column`, `message`, `fix` (`none`, `safe`, `unsafe` or `fixed`), `docs` and `source`. A `parse-error` diagnostic means the file was not linted.
- For each finding, cite the rule and file location, explain the consequence in context and suggest the smallest change that addresses it. Read the rule's page (`docs` link, or `/docs/rules/<rule>.md`) for its known limitations.

## Configure rules

Run `serenity config` before an edit: it shows every setting and rule that applies, with the line of the config that sets it or the preset that has it. `serenity config <file.go>` does it for one file, or says why the file is not checked. `serenity explain <rule>` says what a rule does, with wrong and right code, how to set it and how to ignore it. `serenity explain -f json <rule>` has the same for a program: `examples`, `settings`, `presets` and `fixes`. Without a rule it has all of them, which is long: name the ones that you need.

Edit `serenity.json` next to `go.mod`, or create it with `serenity init --preset recommended` (or `strict`, `all` or `none`). What is left out keeps its default:

```json
{
  "linter": {
    "preset": "recommended",
    "rules": {
      "use-const": "off",
      "max-params": 4,
      "max-func-lines": { "severity": "error", "max": 60 }
    },
    "overrides": [{ "files": ["*_test.go"], "rules": { "max-func-lines": "off" } }]
  },
  "files": { "exclude": ["internal/gen"] },
  "issues": { "max": 50, "failOn": "error" }
}
```

- A rule is a severity (`error`, `warn`, `info` or `off`), a number for its limit, or an object with `severity`, `fix` and its own settings, such as `max`, `allow` or `pattern`. `serenity explain <rule>` names them.
- What the file has is on. There is no `"use": true`, only `"use": false`, which turns off a block, an override or a rule without deleting it.
- `linter.overrides` changes the rules of some files. `files.exclude` skips files for every rule. Their patterns are as in `.gitignore`, but without `!`, and there is no `{a,b}`: write one pattern for each.
- The config of a file is the closest one, in its folder or in one above, wherever the run starts. It has nothing of the configs further up unless it extends one: `{ "extends": "../../serenity.json", "linter": { "rules": { "max-params": 3 } } }`. Write only what is different there, and never copy the other config. `serenity init` in a folder below another config writes one that extends it.
- With `extends`, the file wins key by key and rule by rule, and `files.exclude` and `linter.overrides` add up. A pattern starts from the folder of the file that has it.
- Unknown keys and rules are errors. Run `serenity status` after an edit: it exits with `2` and lists the problems if the config is invalid.

## Migrate from Revive or golangci-lint

Run `serenity migrate --dry-run -f json` first. `rules` has what does the same here, `differences` what is not the same, `unmatched` what Serenity has no rule for and `similar` what `--similar` would add. `serenity migrate` then creates `serenity.json` with only the rules that were on, and leaves the other config as it is. Keep the other linter for what is in `unmatched`.

`serenity migrate --comments` also replaces the `//nolint` and `//revive:disable` comments, right away or later on. It edits Go files, so run it only when the user wants that, and review the diff. In the JSON, `comments.left` has those that stay as they are. `serenity explain <name>` finds the rule for one of the other linter, such as `funlen` or `argument-limit`.

## Apply fixes

When edits are requested, scope `serenity check --write` to the requested path, such as `./internal/api/...`. Only the code that a fix is about changes, and one run applies every fix it can. Inspect the diff, rerun the check and test affected Go packages with `go build ./...` and `go test`. Leave `--unsafe` off unless the user asks for it: unsafe fixes reorder `context.Context` parameters without updating callers, wrap returned errors (which breaks `==` comparisons such as `err == io.EOF`) and simplify boolean comparisons on values that may not be a plain `bool`. Build and test after them. Suppressed code is never changed. A rule's `fix` setting decides for the project what applies its fixes: `"no-unwrapped-errors": { "fix": "safe" }` lets `--write` do it, `"unsafe"` needs `--unsafe` and `"none"` never fixes. The `fix` field of the JSON output already follows it. Change it only when the user asks. Report remaining findings separately from fixes.

## Set up a commit hook

Run `serenity check --staged` in it, without the names of the files. It checks what git has staged, reports only the issues that the commit adds and never writes. To fix them, run `serenity check --write --since HEAD` and stage the files again. The recipes for a git hook, husky, lefthook and pre-commit are in `/docs/changes.md`.

## Set up GitHub Actions

Add `- uses: serenitysz/action@v0` after the checkout. It needs neither Go nor a token, installs the version that `go.mod` or the `$schema` of `serenity.json` names and runs `serenity check ./...`. It already writes annotations on the pull request and a table with every issue, so leave `-f` out. In a project that already has issues, set `only-new: true`: only the issues that a pull request or a push adds are reported, and `actions/checkout` needs no `fetch-depth`. The other inputs are `version`, `args`, `working-directory`, `install-only` and `cache`, which is best left off. For a comment or a report, `-f markdown` prints that table.

## Manage the cache

Serenity reuses the results of packages that did not change, so there is no need to clean the cache before a check. `serenity cache info -f json` prints its directory and size. `serenity cache clean <dir>` removes the packages at or below a directory, and `serenity cache clean` removes the cache of every project: add `--dry-run` first to see what would go, and clean only what the user asked for.

## Suppress an exception

Prefer fixing the code. When the exception is right, write `//serenity:ignore <rule>[, <rule>...]: <reason>`, with a reason that explains why the code is fine. It is a directive of Go: one line, without a space after the slashes.

- At the end of a line, it covers that line: `x := 42 //serenity:ignore no-magic-numbers: reason`.
- On its own line right above code, it covers the whole declaration or statement below.
- `//serenity:ignore-start <rule>: <reason>` covers up to `//serenity:ignore-end`.
- `//serenity:ignore-file <rule>: <reason>` before the `package` line covers the file.

When the exception is only for a while, give it a last day, before the colon: `//serenity:ignore max-params until 2027-03-01: <reason>`. From the next day on, `expired-suppression` is an issue at the comment. Then fix the code that it hides, and do not write a later date unless the user asks for it.

Use the smallest scope that fits. There is no way to turn every rule off in a comment. Rerun the check afterwards: `invalid-suppression` and `unused-suppression` say what is wrong with a comment. `serenity suppressions -f json` lists every one with its scope, reason, last day (`until`) and whether it is over (`expired`).

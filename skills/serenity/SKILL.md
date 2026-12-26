---
name: serenity
description: Use the Serenity Go linter to check a Go module or package, explain diagnostics, configure rules, or apply and verify Serenity fixes.
---

# Serenity for Go

Work from the relevant module root. Use the project's pinned Serenity binary if available. For a new installation, the Go command is `go install github.com/serenitysz/serenity@latest`. Check the installed CLI's options with `serenity check --help`. Full documentation: https://serenity-website-amber.vercel.app/llms.txt

## Review a module

- Run `serenity status` to find the active config. If `assistance.autofix` is true, a check edits files: use a temporary config with `"assistance": { "use": true, "autofix": false }` and pass it with `--config`.
- Run `serenity check -f json --max-issues 0 ./...`. It prints one JSON document on stdout. Use `-f concise` instead to save tokens. Without `--max-issues 0`, runs stop at 20 issues; check `summary.limitReached`.
- Exit codes: `0` no issues at or above `failOn`, `1` issues found, `2` usage or config error, `3` internal error. In JSON, a failed run has an `error` object with `kind`, `message` and `hint`.
- Each diagnostic has `rule`, `severity`, `path`, `line`, `column`, `message`, `fix` (`none`, `safe`, `unsafe` or `fixed`), `docs` and `source`. A `parse-error` diagnostic means the file was not linted.
- For each finding, cite the rule and file location, explain the consequence in context and suggest the smallest change that addresses it. Read the rule's page (`docs` link, or `/docs/rules/<rule>.md`) for its known limitations.

## Apply fixes

When edits are requested, scope `serenity check --write` to the requested path, such as `./internal/api/...`. Fixes reformat the whole file. Inspect the diff, rerun the check and test affected Go packages with `go build ./...` and `go test`. Leave `--unsafe` off unless the user asks for it: unsafe fixes reorder `context.Context` parameters without updating callers, wrap returned errors (which breaks `==` comparisons such as `err == io.EOF`) and simplify boolean comparisons on values that may not be a plain `bool`. Build and test after them. Suppressed code is never changed. Report remaining findings separately from fixes.

## Manage the cache

Serenity reuses the results of packages that did not change, so there is no need to clean the cache before a check. `serenity cache info -f json` prints its directory and size. `serenity cache clean <dir>` removes the packages at or below a directory, and `serenity cache clean` removes the cache of every project: add `--dry-run` first to see what would go, and clean only what the user asked for.

## Suppress an exception

Use the rule name, not the config key, at the end of the flagged line or on the line above: `x := 42 // @serenity-ignore no-magic-numbers: reason`. Use `// @serenity-ignore-all <rule>: reason` before the `package` line for a whole file.

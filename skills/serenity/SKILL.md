---
name: serenity
description: Use the Serenity Go linter to check a Go module or package, explain diagnostics, configure rules, or apply and verify Serenity fixes.
---

# Serenity for Go

Work from the relevant module root. Use the project's pinned Serenity binary if available. For a new installation, the Go command is `go install github.com/serenitysz/serenity@latest`. Check the installed CLI's options with `serenity check --help`.

## Review a module

- Inspect the active configuration before a read-only review. Check explicit `--config` paths, `SERENITY_CONFIG_PATH` and local `serenity.json`, `serenity.yaml`, `serenity.yml` or `serenity.toml`. If `assistance.autofix` is enabled, use a temporary config with it disabled and pass that path via `--config`.
- Run `serenity check .` or target a directory such as `serenity check ./internal/api`. Serenity walks directories directly. Avoid Go package patterns such as `./...`.
- Use `--max-issues 10` for a short first pass. State any limit when reporting results. Distinguish an incomplete run or configuration error from a clean check.
- For each finding, cite the rule and file location, explain the consequence in context and suggest the smallest change that addresses it.

## Apply fixes

When edits are requested, scope `serenity check --write .` to the requested directory. Inspect the diff, rerun the check and test affected Go packages. Leave `--unsafe` off unless the user specifically requests potentially behavior-changing rewrites. Report remaining findings separately from fixes.

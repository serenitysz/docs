import { installCommand, site, skillCommand, type Page } from "./content";
import { ruleSettings, type Rule } from "./rules";

const review = "Before checking, run serenity status to find the active configuration (it honors SERENITY_CONFIG_PATH and parent directories). Use serenity check -f json --max-issues 0 ./... so you get every issue as one JSON document on stdout; runs otherwise stop at 20 issues. A check edits files only with --write.";
const report = "Report the commands you ran and their exit codes (0 clean, 1 issues at or above failOn, 2 it could not run, or not in every folder, 3 a bug of Serenity). Treat parse-error diagnostics as files that were not linted. Include the rule, file and line for each finding.";
const rulesTask = "Audit the active Serenity lint rules in this Go module. Run serenity config to see them, with the line of the config that sets each one or the preset that has it, and serenity explain -f json for what each rule does. Run serenity check -f json --max-issues 0 ./... and group findings by rule. Explain the impact and show a minimal Go revision for each group. Separate safe rewrites, manual changes and changes that may break callers. Leave source and configuration unchanged.";

export function rulePrompt(rule: Rule) {
  return [
    `Review this Go module for Serenity's ${rule.name} diagnostic (ID ${rule.id}). ${rule.summary}`,
    review,
    `Run serenity config to see whether the rule is on. If it is not, turn it on in a temporary config only, with ${JSON.stringify({ [rule.name]: ruleSettings(rule) })} in linter.rules. Run serenity check -f json --max-issues 0 ./... with the appropriate config.`,
    `Focus on this rule. What it checks: ${rule.checks.join(" ")}`,
    ...rule.caveats ? [`Known limitations: ${rule.caveats.join(" ")}`] : [],
    `The fix category is "${rule.fix}".${rule.rewrite ? " Serenity's rewrite: " + rule.rewrite : ""} Show a minimal before/after diff for each affected site, explain any risks and leave the working tree untouched.`,
    report,
  ].join("\n\n");
}

// A short request for chat apps: the agent reads the page itself.
export const askPrompt = (page: Page) =>
  `I use Serenity, a Go linter. Read ${site}${page.path}.md and help me apply it to my project.`;

export function pagePrompt(page: Page, config: { filename: string; output: string }) {
  if (page.rule) return rulePrompt(page.rule);
  switch (page.path) {
    case "/docs":
      return [
        "Set up Serenity for this Go project and run a first lint check. Locate the relevant go.mod and follow the repository's tooling instructions.",
        `Use the pinned Serenity binary if available. Otherwise verify Go is installed and run ${installCommand}. Verify the installation with serenity check --help.`,
        review,
        "From the module root run serenity check -f json ./... without --write or --unsafe. If there is no config, use the defaults. Do not change tracked files.",
        report + " Suggest the smallest safe next step for each issue.",
      ].join("\n\n");
    case "/docs/configuration":
      return [
        `Configure Serenity for this Go module using the following ${config.filename}. Locate go.mod and inspect any existing Serenity settings before editing.`,
        "If a config exists, preserve unrelated settings and flag conflicting values before replacing them. Avoid creating competing configs: in a folder below another one, extend it and write only what is different. Save the selected settings, then validate them with serenity status --config <actual-config-path>, which exits with 2 and lists every problem if the config is invalid. Run serenity config with the same --config to confirm which rules apply, then serenity check.",
        review + " Leave Go source files untouched.",
        "Show the configuration diff and validation result. " + report,
        config.filename + "\n```" + config.filename.split(".").pop() + "\n" + config.output + "\n```",
      ].join("\n\n");
    case "/docs/migrate":
      return [
        "Migrate this Go module from Revive or golangci-lint to Serenity. Find the config of the other linter, inspect git status and preserve existing work.",
        "Run serenity migrate --dry-run -f json first. In the document, rules has what does the same here, differences what is not the same, unmatched what Serenity has no rule for, and similar what --similar would add. Explain what matters for this project, then run serenity migrate. It creates serenity.json and leaves the other config as it is.",
        "Compare serenity check -f json --max-issues 0 ./... with the other linter: golangci-lint needs --max-issues-per-linter 0 --max-same-issues 0 to show everything. Explain each group of issues that only one of them reports.",
        "Then run serenity migrate --comments, which edits the //nolint and //revive:disable comments in Go files. Review the git diff and list the comments.left of its JSON output. Run it a second time to confirm that nothing else changes.",
        "Show, as a diff to approve, the config of the other linter without what Serenity does now. Do not edit that config or the CI, and do not push.",
        report,
      ].join("\n\n");
    case "/docs/fixes":
      return [
        "Apply only safe Serenity fixes in the current Go module. Inspect git status and preserve existing work. Skip files with unrelated edits if you cannot isolate the changes.",
        review,
        "Run serenity check -f json ./... first. Run serenity check --write on the eligible files only. Never pass --unsafe. Review git diff and confirm that all edits address the reported issues. Rerun the check and test the affected packages with go test.",
        "Summarize changed files, test results and remaining manual fixes separately. " + report,
      ].join("\n\n");
    case "/docs/cli":
      return [
        "Identify the correct Serenity CLI invocation for this repository. Locate the Go modules, check serenity --version and serenity check --help, and identify the active configuration.",
        review,
        "Run a read-only check with -f concise and --max-issues 10 from the relevant module root. Explain the selected flags and give a reproducible command for a full run. Do not edit project files.",
        report,
      ].join("\n\n");
    case "/docs/output":
      return [
        "Run Serenity on this Go module and turn its output into a structured report. Do not edit files.",
        review,
        "Run serenity check -f json --max-issues 0 ./... from the module root. Read summary.failed, summary.limitReached and the counts, then group diagnostics by rule using rule, path, line, column, fix and source. If the document has an error object instead, report its kind, message and hint, and error.problems for an invalid config.",
        report,
      ].join("\n\n");
    case "/docs/cache":
      return [
        "Check how Serenity's lint cache is set up for this repository and its CI. Do not change files unless asked.",
        "Run serenity config to see whether the cache is on. Run serenity cache info -f json to see where the cache is and how large it is. Note whether SERENITY_CACHE_DIR is set locally or in CI workflows, and whether the CI saves that directory between runs with a key that includes the config and Go files.",
        "Time two consecutive runs of serenity check -f concise --max-issues 0 ./... to confirm the second one reuses results. Suggest the smallest change that would enable or improve caching in CI.",
        report,
      ].join("\n\n");
    case "/docs/rules":
      return [rulesTask, review, report].join("\n\n");
    case "/docs/suppressions":
      return [
        "Audit the //serenity:ignore comments in this Go module. Run serenity suppressions -f json ./... to list them with their scope, reason and last day, and serenity check -f json --max-issues 0 ./... for the unused-suppression, expired-suppression and invalid-suppression diagnostics. Identify stale, overly broad, unexplained or misplaced exceptions.",
        review,
        "Use the CLI rule name for suppressions, followed by a colon and the reason. An exception that is only for a while has its last day before the colon, as in until 2027-03-01. A comment at the end of a line covers that line, one above code covers the whole declaration or statement, //serenity:ignore-start and //serenity:ignore-end cover the lines between them, and //serenity:ignore-file goes before the package declaration. Each is one line, without a space after the slashes. Propose the narrowest justified exception or a code fix. Do not edit files or hide findings.",
        report,
      ].join("\n\n");
    case "/docs/agents":
      return [
        "Set up the Serenity skill for the coding agent used in this repository. Check project instructions and existing skills first. Avoid changing other agents or global settings.",
        `If the skill is missing, use npx skills add serenitysz/docs and select the Serenity skill for this project. The all-agents command is ${skillCommand}, but only use it if explicitly requested. Verify the CLI separately with serenity check --help.`,
        review,
        "Verify setup with a read-only serenity check -f concise --max-issues 10 ./... from the Go module root. Show the skill location and any setup changes. " + report,
      ].join("\n\n");
    case "/docs/ci": {
      const workflow = page.sections[0].blocks.find(block => typeof block !== "string" && "filename" in block);
      return [
        "Integrate Serenity into this repository's GitHub Actions checks for pushes and pull requests. Inspect existing workflows, module roots and pinned versions. Update an existing lint job if possible and avoid duplicate runs.",
        "Adapt the example below. Use read-only contents permissions and the correct working directory. The action takes the version of Serenity from go.mod or from the $schema of serenity.json: if neither has one, set its version input. Do not pass --write in CI. Run the lint command locally, validate the YAML and show the diff. Do not push, publish or change Go source.",
        report,
        typeof workflow === "object" && "code" in workflow ? workflow.code : "Add uses: serenitysz/action@v0 after the checkout.",
      ].join("\n\n");
    }
    default:
      return `Follow the Serenity guide for ${page.title} in this repository. ${page.intro} ${report}`;
  }
}

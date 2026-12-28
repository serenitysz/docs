import { allPages, equivalents, pages, presetText, rulePages, rulePath, site, type Block, type Page } from "./content";
import { fixes } from "./rules";

export const markdownPath = (page: Page) => page.path + ".md";

const absolute = (text: string) => text.replace(/\]\(\//g, "](" + site + "/");
const fence = (code: string, language = "bash", filename?: string) =>
  (filename ? filename + "\n\n" : "") + "```" + language + "\n" + code + "\n```";
const row = (cells: string[]) => "| " + cells.map(cell => cell.replace(/\|/g, "\\|")).join(" | ") + " |";

function renderBlock(block: Block): string {
  if (typeof block === "string") return absolute(block);
  if ("note" in block) return "> " + absolute(block.note);
  if ("list" in block) return block.list.map(item => "- " + absolute(item)).join("\n");
  if ("table" in block) {
    const { head, rows, plain } = block.table;
    return [row(head), row(head.map(() => "---")),
      ...rows.map(([key, ...rest]) => row([plain ? absolute(key) : "`" + key + "`", ...rest.map(absolute)]))].join("\n");
  }
  if ("rules" in block) return [row(["ID", "Rule", "Checks", "Fix"]), row(["---", "---", "---", "---"]),
    ...block.rules.map(r => row([String(r.id), `[${r.name}](${site}${rulePath(r)}.md)`, r.summary, r.fix]))].join("\n");
  if ("compare" in block) return fence("// Flagged\n" + block.compare.before + "\n\n// " + (block.compare.fix === "Manual" ? "Revised" : block.compare.fix === "Safe fix" ? "After --write" : "After --write --unsafe") + "\n" + block.compare.after, "go");
  if ("generator" in block) return `[Open the interactive generator](${site}/docs/configuration#generator)`;
  return fence(block.code, block.language, block.filename);
}

function facts(page: Page) {
  const r = page.rule;
  if (!r) return [];
  return [[
    "- ID: " + r.id,
    "- Group: " + r.group,
    "- Fix: " + r.fix + ". " + fixes[r.fix],
    "- Presets: " + presetText(r),
    ...equivalents(r).map(([title, names]) => `- ${title}: ${names}`),
  ].join("\n")];
}

export function markdown(page: Page) {
  return ["# " + page.title + " — Serenity", site + page.path, page.intro, ...facts(page),
    ...page.sections.flatMap(s => ["## " + s.title, ...s.blocks.map(renderBlock)]),
  ].join("\n\n") + "\n";
}

export function resources() {
  const index = [
    "# Serenity", "", "> A Go linter with configurable rules and opt-in fixes.", "",
    "## Documentation", "",
    ...pages.map(page => `- [${page.title}](${site}${markdownPath(page)}): ${page.intro}`),
    "", "## Rules", "",
    ...rulePages.map(page => `- [${page.title}](${site}${markdownPath(page)}): ${page.rule!.summary}`),
    "", "## Resources", "",
    `- [Full documentation](${site}/llms-full.txt)`,
    `- [Agent skill](${site}/SKILL.md)`,
    `- [Configuration schema](${site}/schema.json), or ${site}/v<version>/schema.json for one version`, "",
  ].join("\n");
  return new Map([
    ["/llms.txt", index],
    ["/llms-full.txt", allPages.map(markdown).join("\n---\n\n")],
    ...allPages.map(page => [markdownPath(page), markdown(page)] as const),
  ]);
}

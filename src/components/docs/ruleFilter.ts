import type { Preset, Rule } from "@/pages/docs/rules";

export type RuleFilter = { query: string; preset: Preset | "any"; fix: Rule["fix"] | "all" };
export const noFilter: RuleFilter = { query: "", preset: "any", fix: "all" };

export function matches(rule: Rule, { query, preset, fix }: RuleFilter) {
  if (fix !== "all" && rule.fix !== fix || preset !== "any" && !rule.presets[preset]) return false;
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const text = [rule.name, rule.group, String(rule.id), rule.summary, rule.sameAs, rule.similarTo].join(" ").toLowerCase();
  return terms.every(term => text.includes(term));
}

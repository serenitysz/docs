import facts from "../../data/rules.json";
import { notes, type Notes } from "./notes";

type Severity = "error" | "warn" | "info";
/** What a preset or a config sets for a rule. */
export type Settings = { severity: Severity; [setting: string]: unknown };

export const presets = ["recommended", "strict", "all"] as const;
export type Preset = typeof presets[number];

/** What Serenity says about a rule. `npm run sync` writes data/rules.json again. */
type Facts = {
  id: number;
  name: string;
  group: string;
  summary: string;
  presets: Partial<Record<Preset, Settings>>;
  /** What the rule has when a config only turns it on. */
  default: Settings;
  /** The settings that only some rules have. One that is required has no default, and the rule does nothing without it. */
  settings?: { key: string; summary: string; example?: unknown; required?: boolean }[];
  fixes: string[];
  /** Why some of its fixes are unsafe. */
  unsafe?: string;
  /** Code with an issue, the settings that it is for, its hint, and what fixes it; and code without one, which `fixed` says is what the fix writes. */
  examples: { wrong: string; with?: Record<string, unknown>; message: string; fix?: "safe" | "unsafe"; right: string; fixed?: boolean };
  /** What does the same in golangci-lint and Revive, such as "funlen" and "revive function-length", and what is only close. */
  sameAs?: string[];
  similarTo?: string[];
};

export type Rule = Facts & Notes & { fix: "Safe fix" | "Unsafe fix" | "Manual" };

export const rules: Rule[] = (facts as Facts[]).filter(rule => rule.default).map(rule => {
  if (!notes[rule.name]) throw new Error("the notes say nothing about " + rule.name);
  const fix = rule.fixes.includes("safe") ? "Safe fix" : rule.fixes.length ? "Unsafe fix" : "Manual";
  return { ...rule, ...notes[rule.name], fix };
});

/** What turns a rule on in a config, with only the settings that it needs or with all of them. */
export const ruleSettings = ({ settings = [], default: set }: Rule, severity = set.severity, all = false) => {
  const own = settings.map(({ key, example, required }) => [key, set[key] ?? (all || required ? example : undefined)])
    .filter(([, value]) => value !== undefined);
  return own.length ? { severity, ...Object.fromEntries(own) } : severity;
};

const oneLine = (json: string) => json.replace(/\s*\n\s*/g, " ").replace(/\[ | \]/g, bracket => bracket.trim());

/** A config as people write it: what a rule has goes on one line. */
export const json = (config: object) => JSON.stringify(config, null, 2)
  .replace(/\{\s+"severity"(?:[^{}]|\{[^{}]*\})+\}/g, oneLine);

/** The settings that the example of a rule is for, when they are not those that it has by default. */
export const exampleSettings = ({ examples }: Rule) => examples.with && oneLine(JSON.stringify(examples.with, null, 2));

/** The smallest preset that has a rule. */
export const presetOf = (rule: Rule) => presets.find(preset => rule.presets[preset]);
export const title = (word: string) => word[0].toUpperCase() + word.slice(1);

export const groups = [...new Set(rules.map(rule => rule.group))];
export const groupId = (group: string) => group.toLowerCase().replace(" ", "-");

/** Where the right code of the example comes from. */
export const revised = ({ examples: { fix, fixed } }: Rule) =>
  !fixed ? "Revised" : fix === "safe" ? "After --write" : "After --write --unsafe";

export const fixes: Record<Rule["fix"], string> = {
  "Safe fix": "Applied by `serenity check --write`.",
  "Unsafe fix": "Applied only with `--write --unsafe`. The fix can change behavior or break callers: review the diff and run your tests.",
  "Manual": "Reported only. You change the code.",
};

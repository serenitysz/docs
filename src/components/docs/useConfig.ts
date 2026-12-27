import { useState } from "react";
import { SCHEMA_URL } from "@/lib/schema";
import { json, ruleSettings, rules } from "@/pages/docs/rules";

export type Preset = "recommended" | "strict" | "none";

const inPreset = (preset: Preset) => rules.filter(rule => preset !== "none" && rule.presets[preset]).map(rule => rule.name);

export function useConfig() {
  const [preset, setPreset] = useState<Preset>("recommended");
  const [selected, setSelected] = useState(inPreset(preset));
  const base = inPreset(preset);
  const changes = rules.filter(rule => selected.includes(rule.name) !== base.includes(rule.name))
    .map(rule => [rule.name, base.includes(rule.name) ? "off" : ruleSettings(rule)]);

  const output = json({
    $schema: SCHEMA_URL,
    linter: { preset, ...changes.length && { rules: Object.fromEntries(changes) } },
  });

  function choose(preset: Preset) {
    setPreset(preset);
    setSelected(inPreset(preset));
  }

  function toggle(name: string, on: boolean) {
    setSelected(names => on ? [...names, name] : names.filter(other => other !== name));
  }

  return { preset, choose, selected, toggle, filename: "serenity.json", output };
}

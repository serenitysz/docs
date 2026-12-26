import { useState } from "react";
import { SCHEMA_URL } from "@/lib/schema";
import { rules } from "@/pages/docs/rules";

type Settings = { [key: string]: Settings | string | number | boolean | string[] };

const recommended = [3, 6, 7, 8, 9, 10, 11, 12, 13, 20];

export function useConfig() {
  const [level, setLevel] = useState("standard");
  const [project, setProject] = useState("application");
  const [autoFix, setAutoFix] = useState(false);
  const [selected, setSelected] = useState(recommended);
  const strict = level === "strict";
  const lenient = level === "lenient";
  const config: Settings = { recommended: false };
  for (const rule of rules) {
    if (!selected.includes(rule.id)) continue;
    const group = (config[rule.group] ??= { use: true }) as Settings;
    const severity = strict || (!lenient && [3, 6, 8].includes(rule.id)) ? "error" : lenient ? "info" : "warn";
    const settings: Settings = { severity, ...rule.options };
    if (rule.key === "maxParams") settings.max = strict ? 4 : lenient ? 8 : 5;
    if (rule.key === "maxFuncLines") settings.max = strict ? 15 : lenient ? 100 : project === "api" ? 80 : 20;
    if (rule.key === "maxLineLength") settings.max = strict ? 80 : lenient ? 140 : 120;
    group[rule.key] = settings;
  }

  const output = JSON.stringify({
    $schema: SCHEMA_URL,
    linter: { use: true, rules: config, issues: { use: true, max: 20 } },
    assistance: { use: true, autofix: autoFix },
  }, null, 2);
  const filename = "serenity.json";

  function toggle(id: number, enabled: boolean) {
    setSelected(prev => enabled ? [...new Set([...prev, id])] : prev.filter(n => n !== id));
  }

  return { level, setLevel, project, setProject, autoFix, setAutoFix, selected, toggle, filename, output };
}

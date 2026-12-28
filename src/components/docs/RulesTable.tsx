import { Link } from "react-router-dom";
import { Hand, ShieldAlert, Sparkles } from "lucide-react";
import { rulePath } from "@/pages/docs/content";
import { fixes, presetOf, presets, rules, title, type Rule } from "@/pages/docs/rules";
import type { RuleFilter } from "./ruleFilter";

const icons = { "Safe fix": Sparkles, "Unsafe fix": ShieldAlert, "Manual": Hand };

export function Mark({ text, query }: { text: string; query: string }) {
  const terms = query.trim().split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!terms.length) return <>{text}</>;
  const pattern = new RegExp("(" + terms.join("|") + ")", "gi");
  return <>{text.split(pattern).map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part)}</>;
}

export function FixLabel({ fix }: { fix: Rule["fix"] }) {
  const Icon = icons[fix];
  return <span className="doc-fix" data-fix={fix} title={fixes[fix]}><Icon aria-hidden />{fix}</span>;
}

export function RuleFilters({ filter, onChange }: { filter: RuleFilter; onChange: (f: RuleFilter) => void }) {
  const options = ["all", "Safe fix", "Unsafe fix", "Manual"] as const;
  return (
    <div className="doc-rule-filters">
      <input type="search" value={filter.query} aria-label="Filter rules" placeholder="Filter by name or ID"
        onChange={e => onChange({ ...filter, query: e.target.value })} />
      <select value={filter.preset} aria-label="Preset" onChange={e => onChange({ ...filter, preset: e.target.value as RuleFilter["preset"] })}>
        <option value="any">Any preset</option>
        {presets.map(preset => <option key={preset} value={preset}>{title(preset)} ({rules.filter(r => r.presets[preset]).length})</option>)}
      </select>
      <div role="group" aria-label="Fix type" className="doc-segment">
        {options.map(fix => (
          <button key={fix} type="button" aria-pressed={filter.fix === fix} onClick={() => onChange({ ...filter, fix })}>
            {fix === "all" ? "All" : fix}
            <span>{rules.filter(r => fix === "all" || r.fix === fix).length}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const presetTitle = (rule: Rule) => presetOf(rule) ? "The smallest preset that has it" : "No preset has it: it needs a choice of yours";

export default function RulesTable({ list, query }: { list: Rule[]; query: string }) {
  return (
    <table className="doc-table doc-rules">
      <colgroup><col className="c-name" /><col /><col className="c-preset" /><col className="c-fix" /></colgroup>
      <thead><tr><th scope="col">Rule</th><th scope="col">Checks</th><th scope="col">Preset</th><th scope="col">Fix</th></tr></thead>
      <tbody>
        {list.map(rule => (
          <tr key={rule.id}>
            <th scope="row"><Link to={rulePath(rule)}><Mark text={rule.name} query={query} /></Link></th>
            <td><Mark text={rule.summary} query={query} /></td>
            <td title={presetTitle(rule)}>{presetOf(rule) ?? "—"}</td>
            <td><FixLabel fix={rule.fix} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

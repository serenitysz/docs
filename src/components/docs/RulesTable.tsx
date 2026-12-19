import { Link } from "react-router-dom";
import { Hand, ShieldAlert, Sparkles } from "lucide-react";
import { rulePath } from "@/pages/docs/content";
import { fixes, rules, summary, type Rule } from "@/pages/docs/rules";

export type RuleFilter = { query: string; fix: Rule["fix"] | "all" };

const icons = { "Safe fix": Sparkles, "Unsafe fix": ShieldAlert, "Manual": Hand };

export function matches(rule: Rule, { query, fix }: RuleFilter) {
  if (fix !== "all" && rule.fix !== fix) return false;
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const text = [rule.name, rule.key, rule.group, String(rule.id), rule.description].join(" ").toLowerCase();
  return terms.every(term => text.includes(term));
}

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
      <input type="search" value={filter.query} aria-label="Filter rules" placeholder="Filter by name, ID or config key"
        onChange={e => onChange({ ...filter, query: e.target.value })} />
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

export default function RulesTable({ list, query }: { list: Rule[]; query: string }) {
  return (
    <table className="doc-table doc-rules">
      <colgroup><col className="c-id" /><col className="c-name" /><col /><col className="c-fix" /></colgroup>
      <thead><tr><th scope="col">ID</th><th scope="col">Rule</th><th scope="col">Checks</th><th scope="col">Fix</th></tr></thead>
      <tbody>
        {list.map(rule => (
          <tr key={rule.id}>
            <td className="doc-num">{rule.id}</td>
            <th scope="row"><Link to={rulePath(rule)}><Mark text={rule.name} query={query} /></Link></th>
            <td><Mark text={summary(rule)} query={query} /></td>
            <td><FixLabel fix={rule.fix} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

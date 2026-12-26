import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Download } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import mechanic from "@/assets/mechanic.webp";

const severities = { info: "Info", warn: "Warning", error: "Error" };
const limits = [5, 10, 20, 50, 0].map(n => [String(n), n ? String(n) : "No limit"] as const);

type ConfigSelectProps = {
  label: string;
  value: string;
  options: ReadonlyArray<readonly [string, string]>;
  onChange: (value: string) => void;
};

function ConfigSelect({ label, value, options, onChange }: ConfigSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="config-trigger">
        <SelectValue>{options.find(([id]) => id === value)?.[1]}</SelectValue>
      </SelectTrigger>
      <SelectContent className="config-options" align="end" collisionPadding={12}>
        {options.map(([id, text]) => <SelectItem key={id} value={id}>{text}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

export default function Configuration() {
  const [limit, setLimit] = useState(20);
  const [severity, setSeverity] = useState("warn");
  const [caching, setCaching] = useState(true);
  const config = {
    linter: {
      use: true,
      rules: {
        recommended: true,
        errors: { use: true, errorNotWrapped: { severity } },
        bestPractices: { use: true, noDeferInLoop: { severity }, useContextInFirstParam: { severity } },
      },
      issues: { use: true, max: limit },
    },
    performance: { use: true, caching },
    assistance: { use: true, autofix: false },
  };
  const json = JSON.stringify(config, null, 2) + "\n";

  return (
    <section className="story-section settings" data-nav-tint="#eaf6fb" aria-labelledby="config-title">
      <div className="story-width story-pair">
        <div className="story-intro">
          <img src={mechanic} width="650" height="610" loading="lazy" alt="" />
          <h2 id="config-title">Set the rules<br />for <em>your team.</em></h2>
          <p>Enforce the same checks locally and in CI. Pick how strict three key rules should be, then commit <code>serenity.json</code> alongside <code>go.mod</code>.</p>
          <Link to="/docs/configuration" className="story-link">More configuration options <ArrowRight /></Link>
        </div>
        <div className="config-sheet">
          <h3>serenity.json <span>Recommended preset</span></h3>
          <label>
            <span>Rule severity<small>Deferred calls, context and errors</small></span>
            <ConfigSelect label="Rule severity" value={severity} options={Object.entries(severities)} onChange={setSeverity} />
          </label>
          <label>
            <span>Issue limit<small>Maximum findings per read-only run</small></span>
            <ConfigSelect label="Issue limit" value={String(limit)} options={limits} onChange={value => setLimit(Number(value))} />
          </label>
          <label>
            <span>Local cache<small>Reuse results for unchanged files</small></span>
            <input type="checkbox" role="switch" checked={caching} onChange={e => setCaching(e.target.checked)} />
          </label>
          <a className="story-button" download="serenity.json" href={`data:application/json;charset=utf-8,${encodeURIComponent(json)}`}>
            <Download /> Download config
          </a>
        </div>
      </div>
    </section>
  );
}

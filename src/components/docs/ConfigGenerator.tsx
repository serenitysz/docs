import { ChevronRight, Download } from "lucide-react";
import { groups, rules } from "@/pages/docs/rules";
import CodeBlock from "./CodeBlock";
import type { useConfig } from "./useConfig";

function Field({ label, value, onChange, options }: {
  label: string; value: string; onChange: (value: string) => void; options: [string, string][];
}) {
  return (
    <label className="doc-field">
      <span>{label}</span>
      <select value={value} onChange={e => onChange(e.target.value)}>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </label>
  );
}

export default function ConfigGenerator({ config }: { config: ReturnType<typeof useConfig> }) {
  const { format, setFormat, level, setLevel, project, setProject, autoFix, setAutoFix, selected, toggle, filename, output } = config;
  return (
    <div className="doc-generator">
      <div className="doc-fields">
        <Field label="Project" value={project} onChange={value => { setProject(value); toggle(25, value === "library"); }}
          options={[["application", "Application"], ["library", "Library"], ["api", "API service"]]} />
        <Field label="Strictness" value={level} onChange={setLevel}
          options={[["lenient", "Lenient"], ["standard", "Standard"], ["strict", "Strict"]]} />
        <Field label="Format" value={format} onChange={setFormat}
          options={["json", "yaml", "yml", "toml"].map(f => [f, f.toUpperCase()])} />
      </div>
      <details className="doc-picker">
        <summary><ChevronRight aria-hidden />Rules <span>{selected.length} of {rules.length} selected</span></summary>
        <div>
          {Object.entries(groups).map(([group, name]) => (
            <fieldset key={group}>
              <legend>{name}</legend>
              {rules.filter(r => r.group === group).map(r => (
                <label key={r.id}>
                  <input type="checkbox" checked={selected.includes(r.id)} onChange={e => toggle(r.id, e.target.checked)} />
                  <code>{r.name}</code>
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      </details>
      <label className="doc-check">
        <input type="checkbox" checked={autoFix} onChange={e => setAutoFix(e.target.checked)} />
        <span>Apply safe fixes on every check<small>Sets <code>assistance.autofix</code>, so checks edit files without <code>--write</code>.</small></span>
      </label>
      <CodeBlock code={output} language={format === "yml" ? "yaml" : format} filename={filename} action={
        <a className="doc-download" href={`data:text/plain;charset=utf-8,${encodeURIComponent(output)}`} download={filename}>
          <Download aria-hidden />Download
        </a>
      } />
    </div>
  );
}

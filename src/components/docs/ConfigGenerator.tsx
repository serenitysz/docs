import { ChevronRight, Download } from "lucide-react";
import { groups, rules } from "@/pages/docs/rules";
import CodeBlock from "./CodeBlock";
import type { Preset, useConfig } from "./useConfig";

export default function ConfigGenerator({ config }: { config: ReturnType<typeof useConfig> }) {
  const { preset, choose, selected, toggle, filename, output } = config;
  return (
    <div className="doc-generator">
      <label className="doc-field">
        <span>Preset</span>
        <select value={preset} onChange={e => choose(e.target.value as Preset)}>
          <option value="recommended">Recommended</option>
          <option value="strict">Strict</option>
          <option value="none">None</option>
        </select>
      </label>
      <details className="doc-picker">
        <summary><ChevronRight aria-hidden />Rules <span>{selected.length} of {rules.length} on</span></summary>
        <div>
          {groups.map(group => (
            <fieldset key={group}>
              <legend>{group}</legend>
              {rules.filter(rule => rule.group === group).map(({ name }) => (
                <label key={name}>
                  <input type="checkbox" checked={selected.includes(name)} onChange={e => toggle(name, e.target.checked)} />
                  <code>{name}</code>
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      </details>
      <CodeBlock code={output} language="json" filename={filename} action={
        <a className="doc-download" href={`data:text/plain;charset=utf-8,${encodeURIComponent(output)}`} download={filename}>
          <Download aria-hidden />Download
        </a>
      } />
    </div>
  );
}

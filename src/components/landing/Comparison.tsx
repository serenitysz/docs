import { useState } from "react";
import { ArrowUpRight, Clock3, Cpu, MemoryStick } from "lucide-react";
import showdown from "@/assets/showdown.webp";
import "./comparison.css";

const metrics = [
  { key: "time", label: "Run time", unit: "s", icon: Clock3, digits: 2 },
  { key: "cpu", label: "CPU time", unit: "s", icon: Cpu, digits: 2 },
  { key: "memory", label: "Peak memory", unit: "MB", icon: MemoryStick, digits: 0 },
] as const;

const runs = [
  { key: "first", label: "First run" },
  { key: "repeat", label: "Repeat run" },
] as const;

// Medians of 10 runs of serenity/bench/compare.py on caddy v2.11.9 (2026-12-19). Rerun it rather than editing these.
const linters = [
  {
    name: "Serenity",
    url: "https://github.com/serenitysz/serenity",
    focus: "Source-level hints and separate controls for safe and unsafe fixes.",
    first: { time: 0.05, cpu: 0.18, memory: 45 },
    repeat: { time: 0.01, cpu: 0.01, memory: 17 },
  },
  {
    name: "Revive",
    url: "https://github.com/revive-lint/revive",
    focus: "An extensible Go linter for teams writing custom rules and formatters.",
    first: { time: 2.53, cpu: 9.79, memory: 406 },
    repeat: { time: 2.59, cpu: 10.04, memory: 398 },
  },
  {
    name: "golangci-lint",
    url: "https://golangci-lint.run/",
    focus: "A runner that combines multiple Go linters, including type-checked ones, in one workflow.",
    first: { time: 11.95, cpu: 44.95, memory: 1009 },
    repeat: { time: 0.80, cpu: 2.36, memory: 129 },
  },
];

export default function Comparison() {
  const [metric, setMetric] = useState<(typeof metrics)[number]>(metrics[0]);
  const [run, setRun] = useState<(typeof runs)[number]>(runs[0]);
  const value = (tool: (typeof linters)[number]) => tool[run.key][metric.key];
  const max = Math.max(...linters.map(value));

  return (
    <section id="comparison" className="story-section story-width story-pair comparison" aria-labelledby="comparison-title">
      <div className="story-intro">
        <img src={showdown} alt="" width="1080" height="540" loading="lazy" />
        <h2 id="comparison-title">Go linters,<br /><em>head to head.</em></h2>
        <p>Serenity, Revive and golangci-lint on the same 122,000-line Go project, each with its default rules.</p>
      </div>
      <div className="comparison-data">
        <div className="comparison-switch" role="group" aria-label="Metric">
          {metrics.map(item => (
            <button key={item.key} aria-pressed={item === metric} onClick={() => setMetric(item)}>
              <item.icon size={17} aria-hidden="true" /> {item.label}
            </button>
          ))}
        </div>
        <div className="comparison-runs" role="group" aria-label="Run">
          {runs.map(item => (
            <button key={item.key} aria-pressed={item === run} onClick={() => setRun(item)}>
              {item.label}
            </button>
          ))}
        </div>
        <ul aria-live="polite" aria-describedby="benchmark-note">
          {linters.map(tool => (
            <li key={tool.name}>
              <div className="comparison-label">
                <a href={tool.url} target="_blank" rel="noopener noreferrer">
                  {tool.name} <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <span>
                  <span className="sr-only">{run.label}, {metric.label}: </span>
                  {value(tool).toFixed(metric.digits)} {metric.unit}
                </span>
              </div>
              <div className="comparison-track" aria-hidden="true">
                <div style={{ width: `${Math.max(1.5, 100 * value(tool) / max)}%` }} />
              </div>
              <p>{tool.focus}</p>
            </li>
          ))}
        </ul>
        <p className="comparison-disclosure" id="benchmark-note">
          <strong>How we measured.</strong> Median of 10 runs per tool on{" "}
          <a href="https://github.com/caddyserver/caddy/tree/v2.11.9">caddy v2.11.9</a> (389 files), taking turns,
          each with its default rules and reporting every issue. A first run starts with an empty tool cache; a
          repeat run reuses it, and Revive has none. Revive and golangci-lint load type information; Serenity reads
          the syntax only. Linux, 4 CPUs of an Intel Core i7-13620H, Go 1.27.4, Serenity at 1f5e1f6, Revive 1.17.1,
          golangci-lint 2.16.0, December 2026. Run the{" "}
          <a href="https://github.com/serenitysz/serenity/tree/main/bench">same benchmark</a> with{" "}
          <code>python3 bench/compare.py</code>: the versions, projects and CPU count are pinned, and it rejects a
          run whose issue counts differ. Times change with the processor; issue counts do not.
        </p>
      </div>
    </section>
  );
}

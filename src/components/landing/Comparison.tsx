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

const ruleSets = [
  {
    key: "defaults",
    label: "Default rules",
    note: "Each tool as it ships. golangci-lint's default linters and Revive load type information; Serenity reads the syntax only.",
  },
  {
    key: "same",
    label: "Same rules",
    note: "The seven Serenity rules that Revive also has, configured alike in all three. golangci-lint runs them through its Revive linter.",
  },
] as const;

// Medians of 10 runs of serenity/bench/compare.py on caddy v2.11.9, from the Benchmark workflow
// (run 50525310121, 2026-12-19). Rerun it rather than editing these.
const linters = [
  {
    name: "Serenity",
    url: "https://github.com/serenitysz/serenity",
    focus: "Source-level hints and separate controls for safe and unsafe fixes.",
    defaults: {
      first: { time: 0.05, cpu: 0.17, memory: 42 },
      repeat: { time: 0.01, cpu: 0.02, memory: 15 },
    },
    same: {
      first: { time: 0.05, cpu: 0.17, memory: 42 },
      repeat: { time: 0.01, cpu: 0.02, memory: 15 },
    },
  },
  {
    name: "Revive",
    url: "https://github.com/revive-lint/revive",
    focus: "An extensible Go linter for teams writing custom rules and formatters.",
    defaults: {
      first: { time: 2.75, cpu: 10.56, memory: 415 },
      repeat: { time: 2.78, cpu: 10.60, memory: 419 },
    },
    same: {
      first: { time: 0.14, cpu: 0.41, memory: 69 },
      repeat: { time: 0.14, cpu: 0.39, memory: 68 },
    },
  },
  {
    name: "golangci-lint",
    url: "https://golangci-lint.run/",
    focus: "A runner that combines multiple Go linters, including type-checked ones, in one workflow.",
    defaults: {
      first: { time: 10.92, cpu: 40.13, memory: 1069 },
      repeat: { time: 0.84, cpu: 2.42, memory: 137 },
    },
    same: {
      first: { time: 0.72, cpu: 1.86, memory: 146 },
      repeat: { time: 0.58, cpu: 1.38, memory: 106 },
    },
  },
];

export default function Comparison() {
  const [metric, setMetric] = useState<(typeof metrics)[number]>(metrics[0]);
  const [run, setRun] = useState<(typeof runs)[number]>(runs[0]);
  const [rules, setRules] = useState<(typeof ruleSets)[number]>(ruleSets[0]);
  const value = (tool: (typeof linters)[number]) => tool[rules.key][run.key][metric.key];
  const max = Math.max(...linters.map(value));

  return (
    <section id="comparison" className="story-section story-width story-pair comparison" aria-labelledby="comparison-title">
      <div className="story-intro">
        <img src={showdown} alt="" width="1080" height="540" loading="lazy" />
        <h2 id="comparison-title">Go linters,<br /><em>head to head.</em></h2>
        <p>Serenity, Revive and golangci-lint on the same 122,000-line Go project: each with its default rules, and all three with the same rules.</p>
      </div>
      <div className="comparison-data">
        <div className="comparison-switch" role="group" aria-label="Metric">
          {metrics.map(item => (
            <button key={item.key} aria-pressed={item === metric} onClick={() => setMetric(item)}>
              <item.icon size={17} aria-hidden="true" /> {item.label}
            </button>
          ))}
        </div>
        <div className="comparison-toggles">
          <div className="comparison-runs" role="group" aria-label="Rules">
            {ruleSets.map(item => (
              <button key={item.key} aria-pressed={item === rules} onClick={() => setRules(item)}>
                {item.label}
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
        </div>
        <p className="comparison-rules-note">{rules.note}</p>
        <ul aria-live="polite" aria-describedby="benchmark-note">
          {linters.map(tool => (
            <li key={tool.name}>
              <div className="comparison-label">
                <a href={tool.url} target="_blank" rel="noopener noreferrer">
                  {tool.name} <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <span>
                  <span className="sr-only">{rules.label}, {run.label}, {metric.label}: </span>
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
          <a href="https://github.com/caddyserver/caddy/tree/v2.11.9">caddy v2.11.9</a> (389 files), taking turns
          and reporting every issue. A first run starts with an empty tool cache; a repeat run reuses it, and Revive
          has none. Default rules: Serenity's recommended preset, Revive's defaults and golangci-lint's default
          linters. Same rules: dot imports, context as first parameter, parameter limit, magic numbers, defer in a
          loop, bare returns and function length, in all three; they count a few cases differently, so the issue
          counts are close but not equal. Measured by the{" "}
          <a href="https://github.com/serenitysz/serenity/actions/runs/50525310121">Benchmark workflow</a> on a
          GitHub-hosted runner: Linux, 4 CPUs of an AMD EPYC 9V74, Go 1.27.4, Serenity at 0eb8e51, Revive 1.17.1,
          golangci-lint 2.16.0, December 2026. Run the{" "}
          <a href="https://github.com/serenitysz/serenity/tree/main/bench">same benchmark</a> with{" "}
          <code>python3 bench/compare.py</code>: the versions, projects and CPU count are pinned, and it rejects a
          run whose issue counts differ. Times change with the processor; issue counts do not.
        </p>
      </div>
    </section>
  );
}

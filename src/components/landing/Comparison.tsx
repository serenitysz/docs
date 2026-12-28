import { useState } from "react";
import { ArrowUpRight, Clock3, Cpu, MemoryStick } from "lucide-react";
import showdown from "@/assets/showdown.webp";
import { linters, readableTime } from "./benchmark";
import Methodology from "./Methodology";
import "./comparison.css";

const metrics = [
  { key: "time", label: "Run time", icon: Clock3, format: readableTime },
  { key: "cpu", label: "CPU time", icon: Cpu, format: (seconds: number) => `${seconds.toFixed(2)} s` },
  { key: "memory", label: "Peak memory", icon: MemoryStick, format: (megabytes: number) => `${megabytes} MB` },
] as const;

const runs = [
  { key: "first", label: "First" },
  { key: "repeat", label: "Repeat" },
] as const;

const ruleSets = [
  {
    key: "defaults",
    label: "Default",
    note: "Each tool as it ships. golangci-lint's default linters and Revive load type information; Serenity reads the syntax only.",
  },
  {
    key: "same",
    label: "Same 23",
    note: <>Revive's 23 default rules in all three. golangci-lint runs them through its Revive linter, and Serenity runs what <code>serenity migrate</code> makes of them.</>,
  },
  {
    key: "all",
    label: "Same 90",
    note: "90 rules of Revive in all three: every one that Serenity has too, but for those that need a choice of yours.",
  },
] as const;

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
      <div className="comparison-data panel">
        <div className="comparison-switch" role="group" aria-label="Metric">
          {metrics.map(item => (
            <button className="choice" key={item.key} aria-pressed={item === metric} onClick={() => setMetric(item)}>
              <item.icon size={17} aria-hidden="true" /> {item.label}
            </button>
          ))}
        </div>
        <div className="comparison-toggles">
          <div className="comparison-runs" role="group" aria-label="Rules">
            <span aria-hidden="true">Rules</span>
            {ruleSets.map(item => (
              <button className="choice" key={item.key} aria-pressed={item === rules} onClick={() => setRules(item)}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="comparison-runs" role="group" aria-label="Run">
            <span aria-hidden="true">Run</span>
            {runs.map(item => (
              <button className="choice" key={item.key} aria-pressed={item === run} onClick={() => setRun(item)}>
                {item.label}
              </button>
            ))}
          </div>
          <Methodology />
        </div>
        <p className="comparison-rules-note">{rules.note}</p>
        <ul aria-live="polite">
          {linters.map(tool => (
            <li key={tool.name}>
              <div className="comparison-label">
                <a href={tool.url} target="_blank" rel="noopener noreferrer">
                  {tool.name} <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <span>
                  <span className="sr-only">{rules.label} rules, {run.label} run, {metric.label}: </span>
                  {metric.format(value(tool))}
                </span>
              </div>
              <div className="comparison-track" aria-hidden="true">
                <div style={{ width: `${Math.max(1.5, 100 * value(tool) / max)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

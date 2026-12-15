import { useState } from "react";
import { ArrowUpRight, Clock3, MemoryStick } from "lucide-react";
import showdown from "@/assets/showdown.webp";
import "./comparison.css";

const metrics = [
  { key: "time", label: "Run time", unit: "s", icon: Clock3 },
  { key: "memory", label: "Peak memory", unit: "MB", icon: MemoryStick },
] as const;

// These values illustrate the chart only. Keep them out of search snippets.
const linters = [
  {
    name: "Serenity",
    url: "https://github.com/serenitysz/serenity",
    focus: "Source-level hints and separate controls for safe and unsafe fixes.",
    sample: { time: 1.2, memory: 64 },
  },
  {
    name: "Revive",
    url: "https://github.com/revive-lint/revive",
    focus: "An extensible Go linter for teams writing custom rules and formatters.",
    sample: { time: 1.8, memory: 108 },
  },
  {
    name: "golangci-lint",
    url: "https://golangci-lint.run/",
    focus: "A runner that combines multiple Go linters in one workflow.",
    sample: { time: 3.6, memory: 272 },
  },
];

export default function Comparison() {
  const [metric, setMetric] = useState<(typeof metrics)[number]>(metrics[0]);
  const max = Math.max(...linters.map(tool => tool.sample[metric.key]));

  return (
    <section id="comparison" className="story-section story-width story-pair comparison" aria-labelledby="comparison-title">
      <div className="story-intro">
        <img src={showdown} alt="" width="1080" height="540" loading="lazy" />
        <h2 id="comparison-title">Go linters,<br /><em>head to head.</em></h2>
        <p>Serenity, Revive or golangci-lint? Compare how each tool fits your code review process.</p>
      </div>
      <div className="comparison-data">
        <div className="comparison-switch" role="group" aria-label="Illustrative metric">
          {metrics.map(item => (
            <button key={item.key} aria-pressed={item === metric} onClick={() => setMetric(item)}>
              <item.icon size={17} aria-hidden="true" /> {item.label}
            </button>
          ))}
        </div>
        <p className="comparison-disclosure" id="sample-note">
          <strong>Simulated data.</strong> These values are illustrative. No benchmarks were run.
        </p>
        <ul aria-live="polite" aria-describedby="sample-note">
          {linters.map(({ name, url, focus, sample }) => (
            <li key={name}>
              <div className="comparison-label">
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {name} <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <span data-nosnippet="">
                  <span className="sr-only">Simulated {metric.label} </span>
                  {sample[metric.key]} {metric.unit}
                </span>
              </div>
              <div className="comparison-track" aria-hidden="true">
                <div style={{ width: `${100 * sample[metric.key] / max}%` }} />
              </div>
              <p>{focus}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

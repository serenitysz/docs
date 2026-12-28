import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, RotateCcw } from "lucide-react";
import runner from "@/assets/scarf.webp";
import { linters, readableTime } from "./benchmark";
import "./race.css";

// The race replays the measured "same rules, first run" times, slowed down so you can see it.
const slowdown = 2;

const reasons = [
  {
    name: "It fixes what it finds",
    detail: <>One <code>--write</code> repairs error messages, slice allocations, redundant imports and more. Anything that could change behavior waits for your explicit OK.</>,
  },
  {
    name: "Zero setup",
    detail: <>One binary with a recommended preset built in. Install it, run <code>serenity check</code> and read your first results. The config file can wait.</>,
  },
  {
    name: "Ready for your AI agent",
    detail: <>Claude Code and Codex get a dedicated skill and JSON output with the rule, the line, the fix and a docs link. They can lint and repair their own Go.</>,
  },
];

export default function Capabilities() {
  const track = useRef<HTMLOListElement>(null);
  const [heat, setHeat] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setHeat(1);
      observer.disconnect();
    }, { threshold: 0.35 });
    observer.observe(track.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="race" aria-labelledby="race-title">
      <div className="story-width" data-nav-tint="#a5e2ff">
        <div className="race-intro">
          <h2 id="race-title">Faster than a <em>blink.</em></h2>
          <p>122,000 lines of Go, checked in <strong>0.05 seconds</strong>. That is more than 50× faster than Revive and golangci-lint running the same rules, so you can lint on every save, commit and push.</p>
        </div>

        <ol className="race-track" ref={track}>
          {linters.map(({ name, same }, i) => (
            <li key={name}>
              <span className="race-name">{name}</span>
              <div className="race-lane" aria-hidden="true">
                <div
                  key={heat}
                  className={heat ? "race-run racing" : "race-run"}
                  style={{ animationDuration: `${same.first.time * slowdown}s` }}
                >
                  {i === 0 ? <img src={runner} alt="" width="960" height="686" /> : <i />}
                </div>
              </div>
              <span className="race-time">{readableTime(same.first.time)}</span>
            </li>
          ))}
        </ol>
        <div className="race-foot">
          <button onClick={() => setHeat(heat + 1)}><RotateCcw aria-hidden="true" /> Race again</button>
          <span>Same 23 rules, first run, shown {slowdown}× slower.</span>
          <a href="#comparison">See the full benchmark</a>
        </div>

        <div className="race-reasons">
          {reasons.map(({ name, detail }) => (
            <div key={name}>
              <h3>{name}</h3>
              <p>{detail}</p>
            </div>
          ))}
        </div>
        <Link className="story-link" to="/docs">Start using Serenity <ArrowRight /></Link>
      </div>
    </section>
  );
}

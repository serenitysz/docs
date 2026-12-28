import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, SquareTerminal } from "lucide-react";
import reader from "@/assets/reader.webp";
import "./terminal.css";

type Part = "rule" | "place" | "frame" | "hint" | "summary";
type Line = { part?: Part; text: [string, string?][] };

const parts: { key: Part; name: string; detail: string }[] = [
  { key: "rule", name: "How bad is it?", detail: "Severity, rule name and whether Serenity can fix it for you." },
  { key: "place", name: "Where is it?", detail: "File, line and column. Most terminals open it in one click." },
  { key: "frame", name: "What does it look like?", detail: "Your own code, with a marker on the exact spot." },
  { key: "hint", name: "What do I do?", detail: "A plain sentence that names your function and variable." },
  { key: "summary", name: "What’s next?", detail: "A total, plus the command that fixes the rest." },
];

// Real output of `serenity check ./storage ./users` with the recommended preset.
// The second value of each pair is the ANSI color the CLI prints.
const output: Line[] = [
  { part: "rule", text: [["Error", "red"], [" • no-defer-in-loop (6)", "dim"]] },
  { part: "place", text: [["storage/upload.go", "dim"], [":"], ["14:3", "dim"]] },
  { text: [[""]] },
  { part: "frame", text: [["  13 │", "dim"], ["         }"]] },
  { part: "frame", text: [[">", "red"], [" 14 │", "dim"], ["         defer f.Close()"]] },
  { part: "frame", text: [["     │", "dim"], ["         "], ["^", "red"]] },
  { part: "frame", text: [["  15 │", "dim"]] },
  { text: [[""]] },
  { part: "hint", text: [["Hint:", "bold"]] },
  { part: "hint", text: [['  avoid defer inside loops in function "UploadAll"']] },
  { text: [[""]] },
  { text: [["──────────────────", "dim"]] },
  { part: "rule", text: [["Warn", "yellow"], [" • use-slice-capacity (10) ", "dim"], ["[fixable]", "green"]] },
  { part: "place", text: [["users/export.go", "dim"], [":"], ["15:2", "dim"]] },
  { text: [[""]] },
  { part: "frame", text: [["  14 │", "dim"], [" func ExportRows(users []User) []Row {"]] },
  { part: "frame", text: [[">", "yellow"], [" 15 │", "dim"], ["     rows := []Row{}"]] },
  { part: "frame", text: [["     │", "dim"], ["     "], ["^", "yellow"]] },
  { part: "frame", text: [["  16 │", "dim"]] },
  { text: [[""]] },
  { part: "hint", text: [["Hint:", "bold"]] },
  { part: "hint", text: [['  provide slice capacity when initializing "rows" in function "ExportRows"']] },
  { text: [[""]] },
  { text: [["──────────────────", "dim"]] },
  { part: "summary", text: [["fail", "red"], ["  2 issues found (1 error and 1 warning)"]] },
  { text: [[""]] },
  { part: "summary", text: [["  fix      ", "dim"], ["serenity check ./storage ./users --write"], [" • 1 issue", "dim"]] },
];

export default function TerminalOutput() {
  const [active, setActive] = useState<Part | null>(null);

  return (
    <section className="story-section story-width terminal" aria-labelledby="terminal-title">
      <div className="terminal-intro">
        <h2 id="terminal-title">Errors you’ll <em>enjoy</em> reading.</h2>
        <p>No walls of text to decode. Each finding answers your questions in the order you ask them.</p>
      </div>
      <div className="terminal-stage">
        <img src={reader} width="430" height="530" loading="lazy" alt="" />
        <div className="panel terminal-pair">
        <div className="terminal-window">
          <div className="go-bar"><SquareTerminal size={16} /><code>~/shop</code></div>
          <pre tabIndex={0} aria-label="Serenity terminal output" data-active={active ?? undefined}>
            <span className="term-line"><span className="term-green">$</span> serenity check ./storage ./users{"\n"}</span>
            <span className="term-line">{"\n"}</span>
            {output.map(({ part, text }, i) => (
              <span key={i} className={part && part === active ? "term-line on" : "term-line"}>
                {text.map(([value, color], j) => <span key={j} className={color && `term-${color}`}>{value}</span>)}
                {"\n"}
              </span>
            ))}
          </pre>
        </div>
        <div>
          <ul className="terminal-parts" onPointerLeave={() => setActive(null)}>
            {parts.map(({ key, name, detail }) => (
              <li key={key}>
                <button
                  aria-pressed={active === key}
                  onPointerEnter={e => { if (e.pointerType === "mouse") setActive(key); }}
                  onFocus={() => setActive(key)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(key)}
                >
                  <strong>{name}</strong>
                  {detail}
                </button>
              </li>
            ))}
          </ul>
        </div>
        </div>
      </div>
      <Link className="story-link" to="/docs/output">See JSON, SARIF and GitHub output <ArrowRight /></Link>
    </section>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FileCode2, Undo2, WandSparkles } from "lucide-react";
import { Highlight } from "prism-react-renderer";
import { codeTheme } from "./codeTheme";
import detective from "@/assets/detective.webp";

// Every "after" is what `serenity check --write` writes for that file. Rerun it if you edit one.
// The allocation numbers come from `go test -bench` with 10,000 users.
const examples = [
  {
    title: "Performance",
    file: "users/export.go",
    rules: "use-slice-capacity",
    firstLine: 14,
    code: `func ExportRows(users []User) []Row {
	rows := []Row{}

	for _, u := range users {
		rows = append(rows, Row{
			Name:  u.Name,
			Email: strings.ToLower(u.Email),
		})
	}

	return rows
}`,
    fixes: [["[]Row{}", "make([]Row, 0, len(users))"]],
    hint: "The final size is known, but rows starts empty. Go keeps allocating bigger arrays and copying everything over.",
    result: "Exporting 10,000 users went from 18 allocations to 1, and from 1.47 MB to 0.33 MB.",
  },
  {
    title: "Error messages",
    file: "config/load.go",
    rules: "use-error-string-format",
    firstLine: 14,
    code: `func Load(path string) (*Config, error) {
	raw, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("Failed to read config: %w.", err)
	}

	var cfg Config
	if err := json.Unmarshal(raw, &cfg); err != nil {
		return nil, fmt.Errorf("Invalid config file: %w!", err)
	}

	if cfg.Addr == "" {
		return nil, errors.New("Missing server address.")
	}

	return &cfg, nil
}`,
    fixes: [
      ['"Failed to read config: %w."', '"failed to read config: %w"'],
      ['"Invalid config file: %w!"', '"invalid config file: %w"'],
      ['"Missing server address."', '"missing server address"'],
    ],
    hint: "Go errors get chained. These would log as “start server: Failed to read config: open app.json: no such file.”",
    result: "Three messages rewritten to Go conventions. The %w verbs stay, so errors.Is and errors.As still work.",
  },
  {
    title: "Full cleanup",
    file: "billing/charge.go",
    rules: "4 rules",
    firstLine: 3,
    code: `import (
	fmt "fmt"
)

func PayAll(gw Gateway, orders []Order, dry bool) (int, error) {
	n := 0

	for _, o := range orders {
		if dry == true {
			continue
		}
		if err := gw.Charge(o.ID); err != nil {
			return n, fmt.Errorf("Charge %s: %w.", o.ID, err)
		}
		n += 1
	}

	return n, nil
}`,
    fixes: [
      ['fmt "fmt"', '"fmt"'],
      ["dry == true", "dry"],
      ['"Charge %s: %w."', '"charge %s: %w"'],
      ["n += 1", "n++"],
    ],
    hint: "A redundant alias, a comparison with true, a badly formatted error and a clumsy increment. Review comments nobody wants to write.",
    result: "Four rules, four fixes, one command. Your reviewers can talk about the billing logic instead.",
  },
];

export default function Features() {
  const [example, setExample] = useState(examples[0]);
  const [fixed, setFixed] = useState(false);
  const { file, rules, firstLine, code, fixes } = example;
  const after = fixes.reduce((text, [from, to]) => text.replace(from, to), code);
  const shown = fixed ? after : code;
  const beforeLines = code.split("\n");
  const afterLines = after.split("\n");
  const count = `${fixes.length} ${fixes.length === 1 ? "issue" : "issues"}`;

  return (
    <section className="story-section" id="examples" aria-labelledby="example-title">
      <div className="story-width story-pair">
        <div className="story-intro">
          <img src={detective} width="640" height="470" loading="lazy" alt="" />
          <h2 id="example-title">Catch bugs<br />before <em>review.</em></h2>
          <p>Serenity reads your Go code, finds the slow, sloppy and risky parts, and rewrites the ones it can prove safe.</p>
          <p>Press the button. The result is exactly what <code>serenity check --write</code> saves to your file.</p>
          <Link className="story-link" to="/docs/rules">Explore Go lint rules <ArrowRight /></Link>
        </div>
        <div className="example">
          <div className="example-choices" role="group" aria-label="Go examples">
            {examples.map(item => (
              <button className="choice" key={item.file} aria-pressed={item === example} onClick={() => {
                setExample(item);
                setFixed(false);
              }}>{item.title}</button>
            ))}
          </div>
          <div className="go-window" data-fixed={fixed}>
            <div className="go-bar">
              <FileCode2 size={16} />
              <code>{file}</code>
              <span>Safe fix</span>
            </div>
            <Highlight theme={codeTheme} language="go" code={shown}>
              {({ tokens, getTokenProps }) => (
                <pre tabIndex={0} aria-label={file} key={file}>
                  {tokens.map((row, i) => (
                    <span className={beforeLines[i] !== afterLines[i] ? "go-line marked" : "go-line"} key={i}>
                      <span aria-hidden="true">{i + firstLine}</span>
                      {row.map((token, j) => <span key={j} {...getTokenProps({ token })} />)}
                    </span>
                  ))}
                </pre>
              )}
            </Highlight>
            <div className="go-note">
              <div aria-live="polite">
                <strong>{fixed ? `${count} automatically fixed` : `${count} found · ${rules}`}</strong>
                <p>{fixed ? example.result : example.hint}</p>
              </div>
              <button className="story-button" onClick={() => setFixed(!fixed)}>
                {fixed ? <Undo2 size={17} /> : <WandSparkles size={17} />}
                {fixed ? "Undo" : "Fix with --write"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

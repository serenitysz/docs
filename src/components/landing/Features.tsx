import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FileCode2, GitCompareArrows } from "lucide-react";
import { Highlight, themes } from "prism-react-renderer";
import detective from "@/assets/detective.webp";

const examples = [
  {
    title: "Resource lifetime",
    rule: "no-defer-in-loop",
    mode: "Manual review",
    file: "archive.go",
    code: `func scan(paths []string) error {
    for _, path := range paths {
        f, err := os.Open(path)
        if err != nil {
            return fmt.Errorf("open: %w", err)
        }
        defer f.Close()
        index(f)
    }
    return nil
}`,
    change: `func scan(paths []string) error {
    for _, path := range paths {
        if err := scanFile(path); err != nil {
            return fmt.Errorf("scan: %w", err)
        }
    }
    return nil
}

func scanFile(path string) error {
    f, err := os.Open(path)
    if err != nil {
        return fmt.Errorf("open: %w", err)
    }
    defer f.Close()
    index(f)
    return nil
}`,
    before: "defer f.Close()",
    after: "defer f.Close()",
    hint: "Each file stays open until scan returns. A large batch can exhaust the process’s file descriptors.",
    result: "Move each file into its own function so Close runs after every iteration. This refactor needs a human review.",
  },
  {
    title: "Error handling",
    rule: "error-not-wrapped",
    mode: "Unsafe fix · --write --unsafe",
    file: "publish.go",
    code: `func publish(job Job) error {
    if err := queue.Push(job); err != nil {
        return err
    }
    return nil
}`,
    before: "return err",
    after: 'return fmt.Errorf("%w", err)',
    hint: "The queue error passes through unchanged. Serenity can wrap it and add the fmt import for you.",
    result: "The wrapper preserves the cause for errors.Is and errors.As, but err == target comparisons stop matching, so the fix needs --unsafe. Add operation details to the message if needed.",
  },
  {
    title: "API design",
    rule: "context-first-param",
    mode: "Unsafe fix · --write --unsafe",
    file: "users.go",
    code: `func lookup(
    id string,
    ctx context.Context,
) (*User, error) {
    return store.Get(ctx, id)
}`,
    before: "    id string,\n    ctx context.Context,",
    after: "    ctx context.Context,\n    id string,",
    hint: "Go callers expect context first. Changing this signature can break call sites, so --write alone leaves it untouched.",
    result: "The context now comes first. Update callers and run your tests before merging this signature change.",
  },
];

export default function Features() {
  const [example, setExample] = useState(examples[0]);
  const [changed, setChanged] = useState(false);
  const code = changed ? example.change ?? example.code.replace(example.before, example.after) : example.code;
  const match = changed ? example.after : example.before;
  const line = code.slice(0, code.indexOf(match)).split("\n").length;
  const lines = match.split("\n").length;

  return (
    <section className="story-section" id="examples" aria-labelledby="example-title">
      <div className="story-width story-pair">
        <div className="story-intro">
          <img src={detective} width="640" height="470" loading="lazy" alt="" />
          <h2 id="example-title">Catch bugs<br />before <em>review.</em></h2>
          <p>Serenity is an open-source Go linter that analyzes your code’s syntax tree. Every finding includes the rule, source location and a hint about what to change.</p>
          <p>Compare a manual refactor, a safe automatic fix and a signature change that needs explicit approval.</p>
          <Link className="story-link" to="/docs/rules">Explore Go lint rules <ArrowRight /></Link>
        </div>
        <div className="example">
          <div className="example-choices" role="group" aria-label="Go examples">
            {examples.map(item => (
              <button key={item.rule} aria-pressed={item === example} onClick={() => {
                setExample(item);
                setChanged(false);
              }}>{item.title}</button>
            ))}
          </div>
          <div className="go-window" data-fixed={changed}>
            <div className="go-bar">
              <FileCode2 size={16} />
              <code>{example.file}</code>
              <span>{example.mode}</span>
            </div>
            <Highlight theme={themes.nightOwl} language="go" code={code.replace(/ {4}/g, "\t")}>
              {({ tokens, getTokenProps }) => (
                <pre tabIndex={0} aria-label={example.file} key={example.rule}>
                  {tokens.map((row, i) => (
                    <span className={i + 1 >= line && i + 1 < line + lines ? "go-line marked" : "go-line"} key={i}>
                      <span aria-hidden="true">{i + 1}</span>
                      {row.map((token, j) => <span key={j} {...getTokenProps({ token })} />)}
                    </span>
                  ))}
                </pre>
              )}
            </Highlight>
            <div className="go-note">
              <div aria-live="polite">
                <strong>{example.rule} · {example.file}:{line}</strong>
                <p>{changed ? example.result : example.hint}</p>
              </div>
              <button onClick={() => setChanged(!changed)}>
                <GitCompareArrows size={17} /> {changed ? "Show original" : example.change ? "View refactor" : "Preview fix"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

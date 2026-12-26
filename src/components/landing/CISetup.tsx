import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Copy, FileCode2 } from "lucide-react";
import { Highlight } from "prism-react-renderer";
import { codeTheme } from "./codeTheme";
import { toast } from "sonner";
import logo from "@/assets/serenity-logo.png";
import "./ci.css";

const head = `name: Lint
on: [push, pull_request]

permissions:
  contents: read

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-go@v7
        with:
          go-version: stable`;

const added = `      - run: go install github.com/serenitysz/serenity@latest
      - run: serenity check -f github --max-issues 0 ./...`;

const linters = [
  {
    name: "golangci-lint",
    removed: `      - uses: golangci/golangci-lint-action@v9
        with:
          version: v2.16`,
  },
  {
    name: "Revive",
    removed: `      - run: go install github.com/mgechev/revive@latest
      - run: revive -set_exit_status ./...`,
  },
];

export default function CISetup() {
  const [from, setFrom] = useState(linters[0]);
  const [copied, setCopied] = useState(false);
  const start = head.split("\n").length;
  const cut = start + from.removed.split("\n").length;

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${head}\n${added}\n`);
      setCopied(true);
      toast.success("Workflow copied");
    } catch {
      toast.error("Could not copy. The full workflow is in the GitHub Actions docs.");
    }
  }

  return (
    <section className="story-section ci" id="ci" aria-labelledby="ci-title">
      <div className="story-width story-pair">
        <div className="story-intro">
          <h2 id="ci-title">Switch your CI in <em>two lines.</em></h2>
          <p>Take out the old linter, drop in Serenity. The next pull request gets its findings right on the diff, next to the code that caused them.</p>
          <figure className="panel ci-finding">
            <pre><span>14</span>{"\t"}<mark>defer f.Close()</mark></pre>
            <figcaption>
              <img src={logo} width="52" height="52" loading="lazy" alt="" />
              <div>
                <strong>Avoid defer inside loops</strong>
                <span>Function UploadAll, line 14 of storage/upload.go</span>
              </div>
            </figcaption>
          </figure>
          <p className="ci-note">Relying on type-checked linters such as staticcheck? Run both, and add <code>--fail-on never</code> while your team tries Serenity.</p>
          <Link className="story-link" to="/docs/ci">Read the CI guide <ArrowRight /></Link>
        </div>
        <div>
          <div className="example-choices" role="group" aria-label="Linter to replace">
            {linters.map(item => (
              <button className="choice" key={item.name} aria-pressed={item === from} onClick={() => setFrom(item)}>From {item.name}</button>
            ))}
          </div>
          <div className="go-window ci-window">
            <div className="go-bar">
              <FileCode2 size={16} />
              <code>.github/workflows/lint.yml</code>
              <button onClick={copy} aria-label="Copy new file">{copied ? <Check size={15} /> : <Copy size={15} />} Copy new file</button>
            </div>
            <Highlight theme={codeTheme} language="yaml" code={`${head}\n${from.removed}\n${added}`}>
              {({ tokens, getTokenProps }) => (
                <pre tabIndex={0} aria-label="Workflow changes">
                  {tokens.map((row, i) => {
                    const kind = i < start ? "" : i < cut ? "removed" : "added";
                    return (
                      <span className={`go-line ${kind}`} key={i}>
                        <span>{kind === "removed" ? "-" : kind === "added" ? "+" : " "}</span>
                        {row.map((token, j) => <span key={j} {...getTokenProps({ token })} />)}
                      </span>
                    );
                  })}
                </pre>
              )}
            </Highlight>
          </div>
        </div>
      </div>
    </section>
  );
}

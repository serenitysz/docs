import { ChevronDown } from "lucide-react";
import reader from "@/assets/reader.webp";

const faqs = [
  {
    question: "What does the Serenity Go linter check?",
    answer: <>Serenity uses Go’s abstract syntax tree (AST) to detect patterns such as deferred calls inside loops, unwrapped errors and misplaced context parameters. You can also restrict imports, function length and parameter count.</>,
  },
  {
    question: "How does Serenity compare with golangci-lint and Staticcheck?",
    answer: <><a href="https://golangci-lint.run/">golangci-lint</a> runs a collection of linters. <a href="https://staticcheck.dev/">Staticcheck</a> analyzes Go for bugs, performance issues and simplifications. Serenity pairs its own focused checks with source excerpts, reproducible issue limits and separate controls for safe and unsafe fixes. Run it on one package with <code>serenity check ./internal/api</code> to compare findings in your codebase.</>,
  },
  {
    question: "How do I lint a Go project without a config file?",
    answer: <>Run <code>serenity check .</code> to start with the recommended rules. Use <code>serenity init -i</code> to choose a preset, a file format and whether to apply fixes automatically.</>,
  },
  {
    question: "Which configuration formats does Serenity support?",
    answer: <>Serenity looks for <code>serenity.json</code>, <code>serenity.yaml</code>, <code>serenity.yml</code> or <code>serenity.toml</code> in your working directory and its parents. Pass <code>--config</code> to use a specific file.</>,
  },
  {
    question: "Will Serenity change my code?",
    answer: <>The starter file above turns automatic edits off. Add <code>--write</code> to apply safe fixes and format the changed files. Rewrites marked unsafe require both <code>--write</code> and <code>--unsafe</code>.</>,
  },
  {
    question: "Can I ignore a single warning?",
    answer: <>Yes. Put a comment like <code>// @serenity-ignore no-magic-numbers: HTTP status code</code> above the line. That leaves the rule active everywhere else.</>,
  },
  {
    question: "How do I keep the first run manageable?",
    answer: <>Try <code>serenity check --max-issues 10 .</code>. Work through those findings, then run it again. Set the limit to <code>0</code> to see everything.</>,
  },
  {
    question: "How do I run Serenity in CI?",
    answer: <>Install Serenity in a job with Go available and run <code>serenity check .</code> from your module root. Commit your configuration so the job checks the same rules as your team.</>,
  },
];

export default function FAQ() {
  return (
    <section className="story-section questions" id="faq" aria-labelledby="faq-title">
      <div className="story-width story-pair">
        <div className="story-intro">
          <img src={reader} alt="" width="430" height="530" loading="lazy" />
          <h2 id="faq-title">Common <em>questions.</em></h2>
        </div>
        <div className="answers">
          {faqs.map(({ question, answer }) => (
            <details key={question} name="serenity-faq">
              <summary>{question}<ChevronDown aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

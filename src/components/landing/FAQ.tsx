import { ChevronDown } from "lucide-react";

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
    answer: <>Run <code>serenity check .</code> to start with the recommended rules. To change them, run <code>serenity init</code> and edit the file. <code>serenity explain</code> says what each rule does.</>,
  },
  {
    question: "Which configuration formats does Serenity support?",
    answer: <>JSON, with comments and trailing commas. Serenity looks for <code>serenity.json</code> or <code>serenity.jsonc</code> in your working directory and its parents. Pass <code>--config</code> to use a specific file.</>,
  },
  {
    question: "Will Serenity change my code?",
    answer: <>Not unless you ask. Add <code>--write</code> to apply safe fixes. Only the code that a fix is about changes. Rewrites marked unsafe require both <code>--write</code> and <code>--unsafe</code>.</>,
  },
  {
    question: "Can I ignore a single warning?",
    answer: <>Yes. Put a comment like <code>// @serenity-ignore no-magic-numbers: HTTP status code</code> at the end of the line, or above a function to cover all of it. The rule stays active everywhere else.</>,
  },
  {
    question: "How do I keep the first run manageable?",
    answer: <>Try <code>serenity check --max-issues 10 .</code>. Work through those findings, then run it again. Set the limit to <code>0</code> to see everything.</>,
  },
  {
    question: "How do I run Serenity in CI?",
    answer: <>In GitHub Actions, add <code>uses: serenitysz/action@v0</code> after the checkout. It installs Serenity, checks your code and shows each issue on its line of the pull request. Commit your configuration so the job checks the same rules as your team.</>,
  },
];

export default function FAQ() {
  return (
    <section className="story-section questions" id="faq" aria-labelledby="faq-title">
      <div className="story-width story-pair">
        <div className="story-intro">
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

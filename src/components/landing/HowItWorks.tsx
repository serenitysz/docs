import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

const steps = [
  { title: "Install with Go", command: "go install github.com/serenitysz/serenity@latest" },
  { title: "Check your module", command: "serenity check ." },
  { title: "Apply safe fixes", command: "serenity check --write ." },
];

export default function HowItWorks() {
  const [copied, setCopied] = useState("");

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(""), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy(command: string) {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(command);
      toast.success("Command copied");
    } catch {
      toast.error("Select the command and copy it manually.");
    }
  }

  return (
    <section className="story-section quick-start" id="quick-start" aria-labelledby="start-title">
      <div className="story-width">
        <h2 id="start-title">Get started with <em>Serenity.</em></h2>
        <p>Install the Go CLI, check your module, then apply safe fixes. Review the diff before committing.</p>
        <ol className="panel">
          {steps.map(({ title, command }, index) => (
            <li key={command}>
              <span aria-hidden="true">{index + 1}</span>
              <h3>{title}</h3>
              <code>{command}</code>
              <button aria-label={`Copy command: ${title}`} onClick={() => copy(command)} title="Copy command">
                {copied === command ? <Check /> : <Copy />}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

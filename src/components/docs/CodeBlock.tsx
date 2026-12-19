import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Check, Copy, type LucideIcon } from "lucide-react";
import { Highlight, type PrismTheme } from "prism-react-renderer";
import { toast } from "sonner";

// Token colors come from docs.css so code follows the active theme.
const classesOnly: PrismTheme = { plain: {}, styles: [] };

export async function copyText(value: string, done?: string) {
  try {
    await navigator.clipboard.writeText(value);
    if (done) toast.success(done);
    return true;
  } catch {
    toast.error("Clipboard unavailable. Select the text and copy it manually.");
    return false;
  }
}

export function CopyButton({ value, label, icon: Icon = Copy, children }: {
  value: string; label: string; icon?: LucideIcon; children?: ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);
  useEffect(() => setCopied(false), [value]);

  return (
    <button type="button" className="doc-copy" data-copied={copied} aria-label={children ? undefined : label} title={label}
      onClick={async () => setCopied(await copyText(value))}>
      <span className="doc-copy-icon" aria-hidden><Icon /><Check /></span>
      {children}
      <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
    </button>
  );
}

type Props = { code: string; language?: string; filename?: string; caption?: ReactNode; action?: ReactNode };

export default function CodeBlock({ code, language = "bash", filename, caption, action }: Props) {
  if (language === "bash") {
    return (
      <div className="doc-code doc-shell-code">
        <pre><code>{code.split("\n").map((line, i) => (
          // Long paths wrap after a slash, never inside a word.
          <span key={i} className="doc-cmd">{line.split("/").map((part, n) => <Fragment key={n}>{n > 0 && <>/<wbr /></>}{part}</Fragment>)}</span>
        ))}</code></pre>
        <CopyButton value={code} label={code.includes("\n") ? "Copy commands" : "Copy command"} />
      </div>
    );
  }
  const label = caption ?? filename ?? (language === "go" ? "Go" : language === "text" ? null : language.toUpperCase());
  return (
    <figure className="doc-code">
      {label && <figcaption>{label}{action}</figcaption>}
      <Highlight theme={classesOnly} code={code} language={language === "text" ? "markup" : language}>
        {({ tokens, getTokenProps }) => (
          <pre><code>{tokens.map((line, i) => (
            <span key={i} className="doc-line">
              {language === "text" ? line.map(t => t.content).join("") : line.map((token, n) => <span key={n} {...getTokenProps({ token })} />)}
            </span>
          ))}</code></pre>
        )}
      </Highlight>
      <CopyButton value={code} label="Copy code" />
    </figure>
  );
}

import { useEffect, useState } from "react";
import { SiClaude } from "react-icons/si";
import { RiOpenaiFill } from "react-icons/ri";

const command = "npx skills add serenitysz/docs --all";

export default function AgentSetup() {
  const [status, setStatus] = useState<"ready" | "copied" | "failed">("ready");

  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("ready"), 2000);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div>
      <button type="button" className="story-button agent-trigger" onClick={copy} title={command}>
        <SiClaude aria-hidden="true" className="text-[#c45834]" />
        <RiOpenaiFill aria-hidden="true" />
        <span aria-live="polite">{status === "copied" ? "Command copied!" : "Copy skill command"}</span>
      </button>
      {status === "failed" && (
        <p role="status" className="mt-3 text-sm">
          Copy manually <code className="block select-all">{command}</code>
        </p>
      )}
    </div>
  );
}

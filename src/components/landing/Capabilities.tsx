import { Cpu, GitBranch, ListFilter, ScanLine } from "lucide-react";

const capabilities = [
  {
    icon: ScanLine,
    name: "Source-level diagnostics",
    detail: "Jump from a CI log to the exact file, line and column. A code frame shows the surrounding Go code and a hint explains the finding.",
  },
  {
    icon: Cpu,
    name: "Parallel package checks",
    detail: "Analyze packages concurrently on unlimited runs. Enable the local cache to reuse results for unchanged code across repeated checks.",
  },
  {
    icon: ListFilter,
    name: "Repeatable issue limits",
    detail: "Start with ten findings in a large repository. Capped checks use a single worker so traversal order decides which issues surface first.",
  },
  {
    icon: GitBranch,
    name: "Function boundaries",
    detail: "Set limits on function length and parameter count. Flag oversized handlers and unwieldy signatures while the change is still small.",
  },
];

export default function Capabilities() {
  return (
    <section className="story-width capabilities" aria-label="Go static analysis features">
      {capabilities.map(({ icon: Icon, name, detail }) => (
        <div key={name}>
          <Icon aria-hidden="true" />
          <h3>{name}</h3>
          <p>{detail}</p>
        </div>
      ))}
    </section>
  );
}

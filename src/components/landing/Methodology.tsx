import { useRef, useState, type PointerEvent } from "react";
import { CircleHelp } from "lucide-react";
import { Link } from "react-router-dom";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/** The "?" next to the benchmark. Opens on hover, and on click or tap so it works without a mouse. */
export default function Methodology() {
  const [open, setOpen] = useState(false);
  const pinned = useRef(false);
  const timer = useRef<number>();

  function change(next: boolean) {
    window.clearTimeout(timer.current);
    pinned.current = next;
    setOpen(next);
  }

  const hover = {
    onPointerEnter: (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      window.clearTimeout(timer.current);
      setOpen(true);
    },
    onPointerLeave: (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || pinned.current) return;
      timer.current = window.setTimeout(() => setOpen(false), 180);
    },
  };

  return (
    <Popover open={open} onOpenChange={change}>
      <PopoverTrigger
        className="method-trigger"
        aria-label="How we measured"
        {...hover}
        onClick={e => {
          e.preventDefault(); // a click on a note opened by hover keeps it open
          change(!pinned.current);
        }}
      >
        <CircleHelp aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent
        className="method-note"
        align="end"
        collisionPadding={16}
        aria-label="How we measured"
        onOpenAutoFocus={e => { if (!pinned.current) e.preventDefault(); }}
        onCloseAutoFocus={e => e.preventDefault()}
        {...hover}
      >
        <h3>How we measured</h3>
        <dl>
          <dt>Project</dt>
          <dd><a href="https://github.com/caddyserver/caddy/tree/v2.11.9">caddy v2.11.9</a>, 389 files. Median of 10 runs per tool, taking turns and reporting every issue.</dd>
          <dt>First and repeat runs</dt>
          <dd>A first run starts with an empty tool cache. A repeat run reuses it; Revive has none.</dd>
          <dt>Default rules</dt>
          <dd>Serenity's recommended preset, Revive's defaults and golangci-lint's default linters.</dd>
          <dt>Same rules</dt>
          <dd>Revive and golangci-lint report 539 issues with the 23 rules, and 11,824 with the 90. Serenity reports 543 and 10,800, since it <Link to="/docs/migrate#differences">differs in a few cases</Link>.</dd>
          <dt>Machine and versions</dt>
          <dd>GitHub-hosted Linux runner with 4 CPUs, Go 1.27.4, December 28, 2026. Serenity at cd7ff1a, Revive 1.17.1, golangci-lint 2.16.0.</dd>
        </dl>
        <p>
          See the <a href="https://github.com/serenitysz/serenity/actions/runs/52366335271">original run</a> or{" "}
          <a href="https://github.com/serenitysz/serenity/tree/main/bench">reproduce it</a> with <code>python3 bench/compare.py</code>.
          Times change with the processor.
        </p>
      </PopoverContent>
    </Popover>
  );
}

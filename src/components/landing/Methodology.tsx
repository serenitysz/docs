import { useRef, useState, type PointerEvent } from "react";
import { CircleHelp } from "lucide-react";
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
          <dd>Dot imports, context as first parameter, parameter limit, magic numbers, defer in a loop, bare returns and function length. The tools count a few cases differently, so issue counts are close but not equal.</dd>
          <dt>Machine and versions</dt>
          <dd>GitHub-hosted Linux runner, 4 CPUs of an AMD EPYC 9V74, Go 1.27.4, December 2026. Serenity at 0eb8e51, Revive 1.17.1, golangci-lint 2.16.0.</dd>
        </dl>
        <p>
          See the <a href="https://github.com/serenitysz/serenity/actions/runs/50525310121">original run</a> or{" "}
          <a href="https://github.com/serenitysz/serenity/tree/main/bench">reproduce it</a> with <code>python3 bench/compare.py</code>.
          Times change with the processor.
        </p>
      </PopoverContent>
    </Popover>
  );
}

import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import DocsHeader from "./DocsHeader";
import DocsSidebar from "./DocsSidebar";
import DocPage from "./DocPage";
import { matches, type RuleFilter } from "./RulesTable";
import NotFound from "@/pages/NotFound";
import { findPage, pages, rulePages, type Page } from "@/pages/docs/content";
import { markdownPath } from "@/pages/docs/markdown";
import "@fontsource-variable/inter";
import "@fontsource-variable/fredoka";

function useActiveSection(sections: Page["sections"]) {
  const [active, setActive] = useState("");
  useEffect(() => {
    function update() {
      const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      let current = sections[0]?.id ?? "";
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && (atEnd || el.getBoundingClientRect().top <= 120)) current = s.id;
      }
      setActive(current);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);
  return active;
}

function Outline({ sections, active, inline = false }: { sections: Page["sections"]; active: string; inline?: boolean }) {
  if (sections.length < 2) return <></>;
  const links = (
    <ul>
      {sections.map(s => (
        <li key={s.id}>
          <Link to={"#" + s.id} aria-current={active === s.id ? "location" : undefined}
            onClick={e => e.currentTarget.closest("details")?.removeAttribute("open")}>{s.title}</Link>
        </li>
      ))}
    </ul>
  );
  return inline
    ? <details className="doc-outline-inline"><summary><ChevronRight aria-hidden />On this page</summary>{links}</details>
    : <nav className="doc-outline" aria-label="On this page"><h2>On this page</h2>{links}</nav>;
}

// System theme until the reader picks one; index.html applies the stored choice before paint.
function useSystemTheme() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      let stored: string | null = null;
      try { stored = localStorage.getItem("serenity-docs-theme"); } catch { /* Storage disabled. */ }
      document.documentElement.dataset.docTheme = stored ?? (media.matches ? "dark" : "light");
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
}

function Document({ page }: { page: Page }) {
  const { hash, key } = useLocation();
  const [filter, setFilter] = useState<RuleFilter>({ query: "", fix: "all" });
  const filtering = page.path === "/docs/rules" && (filter.query.trim() !== "" || filter.fix !== "all");
  const sections = useMemo(() => !filtering ? page.sections : page.sections
    .map(s => ({ ...s, blocks: s.blocks.map(b => typeof b === "object" && "rules" in b ? { rules: b.rules.filter(r => matches(r, filter)) } : b) }))
    .filter(s => s.blocks.some(b => typeof b === "object" && "rules" in b && b.rules.length)), [filtering, filter, page]);
  const active = useActiveSection(sections);

  useEffect(() => {
    document.title = (page.rule ? page.title + " rule" : page.title) + " — Serenity Docs";
    document.querySelector('meta[name="description"]')?.setAttribute("content", page.intro);
    const alternate = document.querySelector<HTMLLinkElement>('link[type="text/markdown"]') ?? document.createElement("link");
    Object.assign(alternate, { rel: "alternate", type: "text/markdown", href: markdownPath(page) });
    document.head.append(alternate);
    return () => alternate.remove();
  }, [page]);

  useEffect(() => setFilter({ query: "", fix: "all" }), [page]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) target.scrollIntoView({ behavior: "instant" });
      else window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, key]);

  return (
    <div className="doc-ui doc-shell">
      <a className="doc-skip" href="#doc-main">Skip to content</a>
      <DocsHeader page={page} />
      <div className="doc-grid">
        <aside className="doc-rail"><DocsSidebar current={page} /></aside>
        <div className="doc-center" key={page.path}>
          <DocPage page={page} sections={sections} filter={filter} onFilter={setFilter}
            outline={<Outline sections={sections} active={active} inline />} />
        </div>
        <aside className="doc-aside"><Outline sections={sections} active={active} /></aside>
      </div>
    </div>
  );
}

export default function DocsLayout() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const page = findPage(pathname);
  useSystemTheme();

  // Old single-page anchors (/docs#cli, /docs/rules#no-defer-in-loop) move to their own routes.
  useEffect(() => {
    const anchor = decodeURIComponent(hash.slice(1));
    if (!anchor) return;
    const legacy = page?.path === "/docs" ? pages.find(p => p.path === "/docs/" + anchor)
      : page?.path === "/docs/rules" ? rulePages.find(p => p.rule!.name === anchor) : undefined;
    if (legacy) navigate(legacy.path, { replace: true });
  }, [page, hash, navigate]);

  useEffect(() => {
    if (page) return;
    document.title = "Page not found — Serenity Docs";
    document.querySelector('meta[name="robots"]')?.setAttribute("content", "noindex");
  }, [page]);

  if (!page) return <NotFound />;
  return <Document page={page} />;
}

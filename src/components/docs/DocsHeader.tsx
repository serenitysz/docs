import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import { CornerDownLeft, Github, Menu as MenuIcon, Moon, Search, Sun, X } from "lucide-react";
import logo from "@/assets/serenity-logo.png";
import { allPages, pages, repository, type Page } from "@/pages/docs/content";
import { summary } from "@/pages/docs/rules";
import DocsSidebar from "./DocsSidebar";

type Result = { title: string; context: string; url: string; text: string; code?: boolean };

const results: Result[] = allPages.flatMap(page => page.rule
  ? [{ title: page.title, context: "Rule " + page.rule.id, url: page.path, code: true,
      text: [page.rule.key, page.rule.description, page.rule.fix].join(" ") }]
  : [
      { title: page.title, context: page.group, url: page.path, text: page.intro },
      ...page.sections.map(s => ({ title: s.title, context: page.title, url: page.path + "#" + s.id, text: JSON.stringify(s.blocks) })),
    ]);

function search(query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return results.filter(r => !r.url.includes("#") && pages.some(p => p.path === r.url));
  const score = (r: Result) => {
    const title = r.title.toLowerCase();
    return (title === terms.join(" ") ? 4 : 0) + (title.startsWith(terms[0]) ? 2 : 0) + (title.includes(terms[0]) ? 1 : 0);
  };
  return results
    .filter(r => terms.every(t => [r.title, r.context, r.text].join(" ").toLowerCase().includes(t)))
    .sort((a, b) => score(b) - score(a))
    .slice(0, 30);
}

function SearchDocs() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const typing = event.target instanceof HTMLElement && event.target.matches("input, textarea, select, [contenteditable]");
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" || (event.key === "/" && !typing)) {
        event.preventDefault();
        setOpen(value => !value);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const matches = search(query);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="doc-search">
        <Search aria-hidden /><span>Search docs and rules</span><kbd>Ctrl K</kbd>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="doc-overlay" />
        <Dialog.Content className="doc-ui doc-palette" aria-describedby={undefined} onCloseAutoFocus={() => setQuery("")}>
          <Dialog.Title className="sr-only">Search documentation</Dialog.Title>
          <Command label="Search documentation" shouldFilter={false} loop>
            <div className="doc-query">
              <Search aria-hidden />
              <Command.Input autoFocus value={query} onValueChange={setQuery} placeholder="Search pages, flags and rules" />
              <Dialog.Close className="doc-icon-button" aria-label="Close search"><X /></Dialog.Close>
            </div>
            <Command.List>
              <Command.Empty>No results for “{query}”. Try a rule name such as no-defer-in-loop or a flag such as --write.</Command.Empty>
              {matches.map(r => (
                <Command.Item key={r.url} value={r.url} onSelect={() => { setOpen(false); navigate(r.url); }}>
                  <span className={r.code ? "is-code" : undefined}>{r.title}</span>
                  <small>{r.code ? summary(allPages.find(p => p.path === r.url)!.rule!) : r.context}</small>
                  <CornerDownLeft className="doc-enter" aria-hidden />
                </Command.Item>
              ))}
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.docTheme === "dark" ? "light" : "dark";
  root.dataset.docTheme = next;
  try {
    localStorage.setItem("serenity-docs-theme", next);
  } catch { /* The choice still applies to this visit. */ }
}

export default function DocsHeader({ page }: { page: Page }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="doc-header">
      <div className="doc-header-row">
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className="doc-icon-button doc-menu-button" aria-label="Open navigation"><MenuIcon /></Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="doc-overlay" />
            <Dialog.Content className="doc-ui doc-drawer" aria-describedby={undefined}>
              <div className="doc-drawer-head">
                <Dialog.Title>Documentation</Dialog.Title>
                <Dialog.Close className="doc-icon-button" aria-label="Close navigation"><X /></Dialog.Close>
              </div>
              <DocsSidebar current={page} close={() => setOpen(false)} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        <Link to="/" className="doc-brand" aria-label="Serenity home"><img src={logo} alt="" width="30" height="30" />Serenity</Link>
        <Link to="/docs" className="doc-section-link">Docs</Link>
        <SearchDocs />
        <div className="doc-actions">
          <a className="doc-icon-button" href={repository} target="_blank" rel="noreferrer" aria-label="Serenity on GitHub"><Github /></a>
          <button type="button" className="doc-icon-button doc-theme" onClick={toggleTheme} aria-label="Toggle dark theme">
            <Moon className="doc-moon" /><Sun className="doc-sun" />
          </button>
        </div>
      </div>
    </header>
  );
}

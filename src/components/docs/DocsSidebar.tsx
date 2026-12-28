import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { pages, repository, rulePages, type Page } from "@/pages/docs/content";
import { groups } from "@/pages/docs/rules";

export default function DocsSidebar({ current, close }: { current: Page; close?: () => void }) {
  const inRules = current.path.startsWith("/docs/rules");
  return (
    <nav className="doc-nav" aria-label="Documentation">
      {Array.from(new Set(pages.map(page => page.group))).map(group => (
        <div key={group}>
          <h2>{group}</h2>
          <ul>
            {pages.filter(page => page.group === group).map(page => (
              <li key={page.path}>
                <Link to={page.path} onClick={close} aria-current={current === page ? "page" : undefined}>
                  <span>{page.title}</span>
                  {page.path === "/docs/rules" && <small>{rulePages.length}</small>}
                </Link>
                {page.path === "/docs/rules" && inRules && (
                  <div className="doc-subnav">
                    {groups.map(group => (
                      <details key={group} open={current.rule?.group === group}>
                        <summary><ChevronRight aria-hidden />{group}</summary>
                        <ul>
                          {rulePages.filter(page => page.rule!.group === group).map(rule => (
                            <li key={rule.path}>
                              <Link to={rule.path} onClick={close} aria-current={current === rule ? "page" : undefined}>
                                <span>{rule.title}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </details>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div>
        <h2>Project</h2>
        <ul>
          <li><a href={repository + "/releases"} target="_blank" rel="noreferrer"><span>Releases</span><ArrowUpRight aria-hidden /></a></li>
          <li><a href={repository + "/issues"} target="_blank" rel="noreferrer"><span>Report an issue</span><ArrowUpRight aria-hidden /></a></li>
        </ul>
      </div>
    </nav>
  );
}

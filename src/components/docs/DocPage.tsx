import { Fragment } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, CircleCheck, CircleX, Info, Link2 } from "lucide-react";
import CodeBlock, { CopyButton } from "./CodeBlock";
import ConfigGenerator from "./ConfigGenerator";
import AgentMenu from "./AgentMenu";
import RulesTable, { FixLabel, RuleFilters, type RuleFilter } from "./RulesTable";
import { useConfig } from "./useConfig";
import { pagePrompt } from "@/pages/docs/prompts";
import { pages, presetText, rulePages, type Block, type Page } from "@/pages/docs/content";
import { fixes, groups, type Rule } from "@/pages/docs/rules";

function Inline({ text }: { text: string }) {
  return <>{text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`")) {
      const value = part.slice(1, -1);
      return <code key={i} className={value.length <= 24 ? "nb" : undefined}>{value}</code>;
    }
    const linkedCode = part.match(/^\[`([^`]+)`\]\((.+)\)$/);
    if (linkedCode) return <Link key={i} to={linkedCode[2]}><code>{linkedCode[1]}</code></Link>;
    const link = part.match(/^\[(.+)\]\((.+)\)$/);
    if (!link) return part;
    const [, title, url] = link;
    if (url.startsWith("/docs")) return <Link key={i} to={url}>{title}</Link>;
    const external = url.startsWith("http");
    return <a key={i} href={url} {...external && { target: "_blank", rel: "noreferrer" }}>{title}{external && <ArrowUpRight className="doc-out" aria-hidden />}</a>;
  })}</>;
}

const afterCaption = { "Safe fix": "After --write", "Unsafe fix": "After --write --unsafe", Manual: "Revised" };

// Side by side only when both snippets fit half the column.
const pairable = (rule: Rule) =>
  Math.max(...(rule.before + "\n" + rule.after).split("\n").map(line => line.length)) <= 42;

function Content({ block, generator, query }: { block: Block; generator: JSX.Element; query: string }) {
  if (typeof block === "string") return <p><Inline text={block} /></p>;
  if ("list" in block) return <ul className="doc-list">{block.list.map((item, i) => <li key={i}><Inline text={item} /></li>)}</ul>;
  if ("note" in block) return <aside className="doc-note"><Info aria-hidden /><p><Inline text={block.note} /></p></aside>;
  if ("generator" in block) return generator;
  if ("rules" in block) return <RulesTable list={block.rules} query={query} />;
  if ("compare" in block) return (
    <div className={pairable(block.compare) ? "doc-compare is-pair" : "doc-compare"}>
      <CodeBlock language="go" code={block.compare.before} caption={<><CircleX className="doc-bad" aria-hidden />Flagged</>} />
      <CodeBlock language="go" code={block.compare.after} caption={<><CircleCheck className="doc-good" aria-hidden />{afterCaption[block.compare.fix]}</>} />
    </div>
  );
  if ("table" in block) return (
    <table className={block.table.plain ? "doc-table is-plain" : "doc-table"}>
      <thead><tr>{block.table.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{block.table.rows.map(([key, ...rest]) => (
        <tr key={key}><th scope="row">{block.table.plain ? <Inline text={key} /> : <code>{key}</code>}</th>{rest.map((cell, i) => <td key={i}><Inline text={cell} /></td>)}</tr>
      ))}</tbody>
    </table>
  );
  return <CodeBlock {...block} />;
}

function RuleFacts({ page }: { page: Page }) {
  const rule = page.rule!;
  const key = `linter.rules.${rule.group}.${rule.key}`;
  return (
    <dl className="doc-facts">
      <div><dt>ID</dt><dd className="doc-num">{rule.id}</dd></div>
      <div><dt>Group</dt><dd><Link to={"/docs/rules#" + rule.group}>{groups[rule.group]}</Link></dd></div>
      <div><dt>Presets</dt><dd>{presetText(rule)}</dd></div>
      <div className="doc-fact-wide"><dt>Fix</dt><dd><FixLabel fix={rule.fix} /><small><Inline text={fixes[rule.fix]} /></small></dd></div>
      <div className="doc-fact-key"><dt>Config key</dt><dd><code>{key.split(".").map((part, i) => <Fragment key={i}>{i > 0 && <>.<wbr /></>}{part}</Fragment>)}</code><CopyButton value={key} label="Copy config key" /></dd></div>
    </dl>
  );
}

function Pagination({ page }: { page: Page }) {
  const list = page.rule ? rulePages : pages;
  const index = list.indexOf(page);
  const prev = list[index - 1];
  const next = list[index + 1];
  return (
    <nav className="doc-pagination" aria-label={page.rule ? "More rules" : "More pages"}>
      {prev ? <Link to={prev.path} rel="prev"><small><ArrowLeft aria-hidden />Previous</small><span>{prev.title}</span></Link> : <span />}
      {next && <Link to={next.path} rel="next"><small>Next<ArrowRight aria-hidden /></small><span>{next.title}</span></Link>}
    </nav>
  );
}

export default function DocPage({ page, sections, filter, onFilter, outline }: {
  page: Page; sections: Page["sections"]; filter: RuleFilter; onFilter: (f: RuleFilter) => void; outline: JSX.Element;
}) {
  const config = useConfig();
  const prompt = pagePrompt(page, config);
  const generator = <ConfigGenerator config={config} />;
  const rulesIndex = page.path === "/docs/rules";
  let stepNumber = 0;

  return (
    <main id="doc-main" tabIndex={-1} className={page.rule ? "doc-main is-rule" : "doc-main"}>
      {page.rule && <Link className="doc-back" to="/docs/rules"><ArrowLeft aria-hidden />All rules</Link>}
      <header className="doc-title">
        <h1>{page.title}</h1>
        <AgentMenu page={page} prompt={prompt} />
        <p>{page.intro}</p>
      </header>
      {page.rule && <RuleFacts page={page} />}
      {rulesIndex && <RuleFilters filter={filter} onChange={onFilter} />}
      {outline}
      <article className="doc-body">
        {rulesIndex && sections.length === 0 && (
          <p className="doc-empty" role="status">
            No rule matches “{filter.query || filter.fix}”.{" "}
            <button type="button" onClick={() => onFilter({ query: "", fix: "all" })}>Clear filters</button>
          </p>
        )}
        {sections.map(({ id, title, blocks, step }) => (
          <section key={id} id={id} aria-labelledby={id + "-title"}>
            <h2 id={id + "-title"}>
              {step && <span className="doc-step" aria-hidden>{++stepNumber}</span>}
              <Link to={"#" + id}>{title}<Link2 aria-hidden /></Link>
            </h2>
            {blocks.map((block, i) => <Content key={i} block={block} generator={generator} query={filter.query} />)}
          </section>
        ))}
      </article>
      <Pagination page={page} />
    </main>
  );
}

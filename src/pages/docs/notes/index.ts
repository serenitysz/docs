import bestPractices from "./best-practices";
import comments from "./comments";
import complexity from "./complexity";
import concurrency from "./concurrency";
import correctness from "./correctness";
import errors from "./errors";
import imports from "./imports";
import naming from "./naming";
import style from "./style";

/** What only the docs say about a rule. The rest comes from Serenity: see data/rules.json. */
export type Notes = {
  /** What the rule looks at and what it skips. */
  checks: string[];
  /** Behavior worth knowing before relying on the rule or its fix. */
  caveats?: string[];
  /** The exact change Serenity makes, for fixable rules. */
  rewrite?: string;
};

export const notes: Record<string, Notes> = {
  ...errors, ...imports, ...bestPractices, ...correctness, ...concurrency, ...complexity, ...naming, ...comments, ...style,
};

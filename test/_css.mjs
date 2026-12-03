import { read } from "./_root.mjs";
import { splitRules, splitSelectorList, stripComments } from "../scripts/lib/css.mjs";

/** marketing.css as flat rule records (nested @media/@supports rules surface on their own). */
export const marketingRules = () =>
  splitRules(stripComments(read("marketing.css"))).filter((r) => !r.selector.startsWith("@"));

export { splitSelectorList };

/** `prop: value` pairs declared directly in a rule body. */
export const decls = (body) => Object.fromEntries(
  body.split(";").map((d) => d.split(/:(.*)/s)).filter(([k, v]) => k && v !== undefined).map(([k, v]) => [k.trim(), v.trim()])
);

/** The declarations of the one rule whose selector list holds `sel` (inside an at-rule
 *  containing `media`, or outside any); fails naming the selector when there is none. */
export const rule = (sel, media) => {
  const r = marketingRules().find((x) => splitSelectorList(x.selector).includes(sel) && (media ? x.atRule.includes(media) : !x.atRule));
  if (!r) throw new Error(`${sel}${media ? ` in @media (${media})` : ""} is missing from marketing.css`);
  return decls(r.body);
};

/** The declarations of the unconditional rule whose whole selector is `sel`; fails naming it. */
export const exactRule = (sel) => {
  const r = marketingRules().find((x) => !x.atRule && x.selector === sel);
  if (!r) throw new Error(`a rule for exactly ${sel} is missing from marketing.css`);
  return decls(r.body);
};

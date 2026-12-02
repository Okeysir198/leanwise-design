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

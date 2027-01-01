/* The consumer action lint: buttons in an app's source that start at the left of their place.
   It reads the markup with a parser of its own, whatever TypeScript the app has, and follows each button up to the element that decides where it
   stands. What it cannot see (an unknown component, a `className` from elsewhere) it leaves alone. */
import { existsSync, readFileSync } from "node:fs";
import { relative } from "node:path";
import { parse } from "@babel/parser";
import { STOCK } from "./lint.mjs";
import { walk } from "./word-lint.mjs";

const OK = /lw-actions: ok/;
/* What TypeScript reads without an option. */
const SYNTAX = ["typescript", "jsx", "decorators-legacy", "decoratorAutoAccessors", "deferredImportEvaluation", "explicitResourceManagement"];
/* Stock and plain parts that stand on the line of what follows them. */
const ON_THE_LINE = /^(span|a|b|i|strong|em|small|code|kbd|label|Badge|Kbd|Link)$/;
/* What goes to the far left, apart from the others. */
const REFUSES = /destructive|Trash|<X(Icon)?\b|delete|remove|reject|discard/i;

/* Stock parts that fill their place, as their own classes lay out what is in them. */
const STACK = "flex flex-col";
const PARTS = {
  Card: STACK, FieldGroup: STACK, FieldSet: STACK, SheetContent: STACK, SheetFooter: STACK, DialogContent: "grid", AlertDialogContent: "grid", CardFooter: "flex",
  CardContent: "", TabsContent: "", AccordionContent: "", CollapsibleContent: "", AlertDescription: "", TableCell: "",
};
const BOXES = new Set(["div", "section", "article", "main", "form", "fieldset", "footer", "li", "td", "p", "ul", "ol"]);
/* They add no box, or hand theirs to their child. */
const NO_BOX = /^(Fragment|React\.Fragment|Suspense|React\.Suspense|Form|Tooltip|TooltipProvider|(Alert)?Dialog|Sheet|(Tooltip|Dialog|AlertDialog|Sheet)Trigger|(Dialog|Sheet)Close)$/;

/* The classes that decide a place, by what they set: within a group the widest breakpoint that applies wins. */
const GROUPS = [/^(flex|inline-flex|grid|inline-grid|block|inline-block|inline|hidden|contents)$/, /^flex-(row|col)/, /^grid-cols-/, /^justify-(start|end|center|between|around|evenly|normal|stretch)$/,
  /^justify-items-/, /^justify-self-/, /^items-/, /^self-/, /^place-items-/, /^place-content-/, /^place-self-/, /^text-(left|right|center|start|end|justify)$/, /^w-/, /^(flex-(1|auto|none|initial)|(flex-)?grow(-0)?)$/, /^m[lsx]-/, /^m[re]-/, /^(absolute|fixed|static|relative|sticky)$/];
const WIDTHS = ["sm", "md", "lg", "xl", "2xl"];
/* `classes` as they stand on a phone or on a computer. Two in one group at one width come from a condition: both stay. */
function at(classes, phone, stock = "") {
  const best = new Map();
  for (const [text, base] of [[stock, -1], [classes, 0]]) for (const c of text.split(/\s+/).filter(Boolean)) {
    const parts = c.split(/:(?![^[]*\])/), name = parts.pop().replace(/^!|!$/g, "");
    let rank = base;
    for (const v of parts) {
      const width = v.replace(/^@/, "").replace(/\/.*$/, ""), up = /^min-\[/.test(width) ? 3 : WIDTHS.indexOf(width) + 1;
      rank = up ? (phone ? NaN : Math.max(rank, up)) : width.startsWith("max-") ? (phone ? 9 : NaN) : NaN;
    }
    if (Number.isNaN(rank)) continue;
    const group = GROUPS.findIndex((g) => g.test(name)), key = group < 0 ? name : group, had = best.get(key);
    if (!had || rank > had.rank) best.set(key, { rank, names: [name] });
    else if (rank === had.rank) had.names.push(name);
  }
  const all = new Set([...best.values()].flatMap((b) => b.names));
  return (...names) => names.some((n) => all.has(n));
}

/* The buttons of one file: { line, name, left }, `left` being "" or where: "on a phone", "on a computer", "everywhere". */
export function actionsIn(src) {
  const { program } = parse(src, { sourceType: "module", errorRecovery: true, plugins: SYNTAX });
  const above = new Map();
  const nodes = (n) => Object.entries(n).filter(([key]) => !/Comments$|^(loc|extra|errors|tokens)$/.test(key)).flatMap(([, v]) => v).filter((v) => typeof v?.type === "string");
  (function link(n) { for (const c of nodes(n)) { above.set(c, n); link(c); } })(program);
  const textOf = (n) => src.slice(n.start, n.end);
  const isTag = (n) => n.type === "JSXElement" || n.type === "JSXFragment";
  const tag = (n) => (n.type === "JSXFragment" ? "Fragment" : textOf(n.openingElement.name));
  const attr = (n, name) => n.openingElement?.attributes.find((a) => a.type === "JSXAttribute" && a.name.name === name);
  const literal = (n) => (n?.type === "StringLiteral" ? n.value : n?.type === "TemplateLiteral" && !n.expressions.length ? n.quasis[0].value.cooked : undefined);
  /* The file's own `const ROW = "flex gap-2"`. */
  const words = new Map();
  for (const st of program.body) for (const d of (st.declaration ?? st).declarations ?? []) if (literal(d.init) != null) words.set(d.id.name, literal(d.init));
  /* What an expression can come to: the texts, and null for what is not known here (`className` itself is the caller's). */
  const results = (x) => {
    if (!x) return [];
    if (literal(x) != null) return [literal(x)];
    switch (x.type) {
      case "Identifier": return words.has(x.name) ? [words.get(x.name)] : /^(className|undefined)$/.test(x.name) ? [] : [null];
      case "MemberExpression": case "OptionalMemberExpression": return x.property.name === "className" ? [] : [null];
      case "JSXExpressionContainer": case "TSAsExpression": case "TSSatisfiesExpression": case "TSNonNullExpression": return results(x.expression);
      case "ConditionalExpression": return [...results(x.consequent), ...results(x.alternate)];
      case "LogicalExpression": case "BinaryExpression": return [...(x.operator === "&&" ? [] : results(x.left)), ...results(x.right)];
      case "TemplateLiteral": return [...x.quasis.map((q) => q.value.cooked), ...x.expressions.flatMap(results)];
      case "ArrayExpression": return x.elements.flatMap(results);
      case "ObjectExpression": return x.properties.map((p) => (p.computed || !p.key ? null : (p.key.value ?? p.key.name)));
      /* A helper that is not known may add to what it is given. */
      case "CallExpression": return /^(cn|cx|clsx|class[nN]ames|twMerge|twJoin)$/.test(textOf(x.callee)) ? x.arguments.flatMap(results)
        : [null, ...x.arguments.flatMap((a) => (a.type === "ObjectExpression" ? a.properties.flatMap((p) => results(p.value)) : results(a)))];
      case "NumericLiteral": case "NullLiteral": case "BooleanLiteral": return [];
      default: return [null];
    }
  };
  const values = (n, name) => results(attr(n, name)?.value);
  const classes = (n) => values(n, "className").filter((v) => v != null).join(" ");
  const isVague = (n) => values(n, "className").includes(null);
  /* The element a node stands in; none when that cannot be known: a prop, a variable, the end of a component, or a
     list made from data, which is a choice (chips, suggestions) and not an action row. */
  const parent = (n) => {
    for (let p = above.get(n); p; p = above.get(p)) {
      if (isTag(p)) return p;
      if (/^(JSXAttribute|ReturnStatement|VariableDeclarator|ObjectProperty|ArrowFunctionExpression|FunctionExpression)$/.test(p.type)) return;
    }
  };
  const isSpace = (c) => (c.type === "JSXText" ? !/[^ \t\r\n]/.test(c.value) : c.type === "JSXExpressionContainer" && (c.expression.type === "JSXEmptyExpression" || literal(c.expression)?.trim() === ""));
  const inside = (n) => n.children.filter((c) => !isSpace(c));
  /* The elements in a child: itself, or those in its expression. */
  const tags = (c) => (isTag(c) ? [c] : nodes(c).flatMap(tags));
  const isButton = (n) => tag(n) === "Button";
  const isAction = (c) => {
    const all = tags(c);
    return all.length > 0 && all.every((t) => isButton(t) || (NO_BOX.test(tag(t)) && inside(t).some(isAction)));
  };
  /* A spinner or a message, shown only sometimes; not a field or a title. */
  const isMaybe = (c) => {
    const e = c.expression;
    const when = e?.type === "LogicalExpression" ? e.operator === "&&" : e?.type === "ConditionalExpression" && [e.consequent, e.alternate].some((x) => x.type === "NullLiteral");
    return when && !tags(c).some((t) => /Input|Select|Textarea|Search|Field|Label|Title|^(h[1-6]|input|select|label)$/.test(tag(t)));
  };

  /* A button that is no action of its own: a picker, a switch, a small icon, a way back, a link in a text; and a refusal at the far left. */
  const exempt = (b) => {
    const all = (name, re) => { const s = values(b, name); return s.length > 0 && s.every((v) => re.test(v)); };
    const own = classes(b), text = textOf(b);
    return attr(b, "role") || attr(b, "aria-pressed") || all("size", /icon/) || all("variant", /^link$/) || /(^|\s)(justify-(start|between)|-m[lsx]-\S+)(\s|$)/.test(own) || /\b(Arrow|Chevron)Left(Icon)?\b/.test(text)
      || (/\bmr-auto\b/.test(own) && REFUSES.test(text));
  };

  const look = (n, phone) => at(classes(n), phone, PARTS[tag(n)] ?? (tag(n) === "Field" ? (values(n, "orientation").includes("horizontal") ? "flex" : STACK) : ""));
  const isRow = (is) => (is("flex", "inline-flex") || (!is("grid", "inline-grid") && is("justify-end", "justify-between", "justify-center"))) && (!is("flex-col", "flex-col-reverse") || is("flex-row", "flex-row-reverse"));

  /* Text alignment is inherited: the nearest element that sets it decides. */
  const isAligned = (el, phone) => {
    for (let n = el; n; n = parent(n)) {
      const is = look(n, phone);
      if (is("text-right", "text-end", "text-center")) return true;
      if (is("text-left", "text-start", "text-justify")) return false;
    }
    return false;
  };

  function left(b, phone) {
    /* `box` holds the button at its left edge; `from` is `box`, or what stands around it without a box of its own. */
    let box = b, from = b, earlier = [];
    for (;;) {
      const is = look(box, phone), el = parent(from);
      /* In a place that is not known, only a button sent to the left by name. */
      const sent = box === b && is("self-start", "justify-self-start");
      if (is("hidden", "contents", "sr-only", "absolute", "fixed", "float-right", "float-end", "ml-auto", "ms-auto", "mx-auto", "place-self-end", "place-self-center")) return false;
      if (!el) return sent;
      if (box === b && is("w-full", "basis-full", "flex-1", "grow", "flex-grow", "flex-auto")) return false;
      const name = tag(el), kids = inside(el), before = [...kids.slice(0, kids.findIndex((k) => k.start <= from.start && k.end >= from.end)), ...earlier];
      if (NO_BOX.test(name)) { from = el; earlier = before; continue; }
      if (box === b && name.endsWith("Footer") && is("mr-auto", "me-auto")) return true;
      if (!(name in PARTS) && !BOXES.has(name) && name !== "Field") return sent;
      if (isVague(el)) return sent && !isRow(look(el, phone));
      const up = look(el, phone), sure = before.filter((k) => !isMaybe(k) || isAction(k));
      const outer = parent(el), fills = !outer || NO_BOX.test(tag(outer)) || !isRow(look(outer, phone)) || up("w-full", "flex-1", "grow", "flex-grow", "flex-auto", "basis-full");
      let found = fills;

      if (isRow(up)) {
        if (is("mr-auto", "me-auto")) return !REFUSES.test(textOf(box));
        const packed = up("justify-end") || up("justify-start", "justify-normal") || !up("justify-center", "justify-between", "justify-around", "justify-evenly", "place-content-center", "place-content-end");
        if (!packed && !(up("justify-between") && kids.length === 1)) return false;
        if (packed && (up("flex-row-reverse") ? !up("justify-end") : up("justify-end"))) return false;
        /* Beside a field or a title a button belongs to it; a `Delete` at the far left pushes the others right. */
        if (sure.some((k) => !isAction(k) || tags(k).some((t) => /\bmr-auto\b/.test(classes(t))))) return false;
        if (name === "CardFooter") {
          /* The theme sets a footer's own buttons right, unless the footer has a layout of its own. */
          return box !== b || /justify-|flex-col|grid|reverse/.test(classes(el));
        }
        found = false;
      } else if (up("flex", "inline-flex")) {
        if (up("items-end", "items-center") ? !is("self-start") : is("self-end", "self-center")) return false;
        /* Stretched, a button is as wide as its place. */
        if (box === b && !is("self-start", "mr-auto", "me-auto") && !up("items-start")) return false;
      } else if (up("grid", "inline-grid")) {
        if (up("place-items-center", "place-items-end") || (up("justify-items-end", "justify-items-center") ? !is("justify-self-start") : is("justify-self-end", "justify-self-center"))) return false;
        const start = is("justify-self-start", "mr-auto", "me-auto") || up("justify-items-start", "place-items-start");
        if (!start && (box === b || (/(^|[\s:])grid-cols-(?!1\b)/.test(classes(el)) && !is("col-span-full")))) return false;
      } else {
        const inline = box === b || is("inline-flex", "inline-block", "inline-grid", "inline");
        if (inline && isAligned(el, phone)) return false;
        if (name === "td" || name === "TableCell") return kids.every(isAction) || (box !== b && kids.length === 1);
        /* Words before the button, on its line. */
        if (inline && before.some((k) => !tags(k).length)) return false;
        const last = before.at(-1);
        if (inline && last && isTag(last) && ON_THE_LINE.test(tag(last)) && !look(last, phone)("block", "flex", "grid")) return false;
        found &&= sure.some((k) => !isAction(k)) || name in PARTS || name === "form";
      }
      if (found) return true;
      box = from = el;
      earlier = [];
    }
  }

  const found = [];
  (function visit(n) {
    if (isTag(n) && isButton(n) && !exempt(n)) {
      const phone = left(n, true), computer = left(n, false);
      found.push({ line: n.loc.start.line, name: textOf(n).replace(/\s+/g, " "), left: phone && computer ? "everywhere" : phone ? "on a phone" : computer ? "on a computer" : "" });
    }
    nodes(n).forEach(visit);
  })(program);
  return found;
}

/* The buttons under `paths` that start at the left, and the files that could not be read. One with `lw-actions: ok` on its line or the line above it stays. */
export function actionLint(paths, { cwd = process.cwd() } = {}) {
  const wrong = [], unread = [];
  let actions = 0;
  for (const file of new Set(paths.flatMap((p) => walk(p)))) {
    if (!/\.[jt]sx$/.test(file) || STOCK.test(file)) continue;
    const src = readFileSync(file, "utf8");
    if (!src.includes("<Button")) continue;
    const lines = src.split("\n");
    let all;
    try { all = actionsIn(src); } catch (e) { unread.push({ file: relative(cwd, file), why: e.message }); continue; }
    for (const { line, name, left } of all) {
      actions++;
      if (left && ![line, line - 1].some((l) => OK.test(lines[l - 1] ?? ""))) wrong.push({ file: relative(cwd, file), line, name, left });
    }
  }
  return { wrong, actions, unread };
}

/* The CLI. `--allow N` is a ratchet for an app that has such buttons today: more than N fail. */
export function runActionLint(argv) {
  const paths = [];
  let allow = 0;
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) paths.push(argv[i]);
    else if (argv[i] === "--allow" && /^\d+$/.test(argv[i + 1] ?? "")) allow = Number(argv[++i]);
    else { console.error(`lw-action-lint: ${argv[i]} is not an option, or has no number`); return 2; }
  }
  if (!paths.length) { console.error("usage: lw-action-lint [--allow 0] <src-dir or file>..."); return 2; }
  for (const p of paths) if (!existsSync(p)) { console.error(`lw-action-lint: no such path: ${p}`); return 2; }
  const { wrong, actions, unread } = actionLint(paths);
  for (const { file, why } of unread) console.error(`${file}: not read: ${why}`);
  if (!actions && !unread.length) { console.error("lw-action-lint: no <Button> found; name the folder that holds the app's pages"); return 1; }
  for (const { file, line, name, left } of wrong) console.log(`${file}:${line}  ${left}  ${name.length > 110 ? `${name.slice(0, 110)}…` : name}`);
  console.log(`action lint: ${wrong.length} of ${actions} buttons start at the left${allow ? ` (allowed: ${allow}${wrong.length < allow ? `; set --allow ${wrong.length}` : ""})` : ""}.`);
  return unread.length ? 2 : wrong.length > allow ? 1 : 0;
}

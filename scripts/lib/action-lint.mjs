/* The consumer action lint: buttons in an app's source that start at the left of their place.
   It reads the markup with the app's own TypeScript and follows each button up to the element that decides where it
   stands. What it cannot see (an unknown component, a `className` from elsewhere) it leaves alone. */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative, resolve } from "node:path";

const SKIP = /^(node_modules|dist|build|coverage|__tests__|__mocks__|fixtures|mocks|e2e)$|\.(test|spec|stories)\.[jt]sx$/;
/* shadcn's own files, used unmodified. */
const STOCK = /(^|[\\/])components[\\/]ui[\\/]/;
const OK = /lw-actions: ok/;

/* Stock parts that fill their place and stack or hold what is in them, as their own classes would say. */
const STACK = "flex flex-col", BLOCK = "";
const PARTS = {
  Card: STACK, FieldGroup: STACK, FieldSet: STACK, DialogContent: "grid", AlertDialogContent: "grid", SheetContent: STACK,
  CardContent: BLOCK, TabsContent: BLOCK, AccordionContent: BLOCK, CollapsibleContent: BLOCK, AlertDescription: BLOCK, TableCell: BLOCK,
  /* The theme sets a footer's own buttons right; a row inside it is the app's. */
  CardFooter: "flex", SheetFooter: STACK,
};
/* They add no box, or hand theirs to their child. */
const THROUGH = /^(Fragment|React\.Fragment|Suspense|React\.Suspense|Tooltip|TooltipProvider|TooltipTrigger|DialogTrigger|AlertDialogTrigger|SheetTrigger|DialogClose|SheetClose|Dialog|AlertDialog|Sheet|Form)$/;
const FILLS = new Set(["div", "section", "article", "main", "form", "fieldset", "footer", "li", "td", "p", "ul", "ol"]);

const RIGHT = /^(m[ls]-auto|mx-auto|self-(end|center)|justify-self-(end|center)|float-(right|end)|absolute|fixed|sticky|w-full|flex-1|grow|flex-grow|basis-full|hidden|contents|sr-only)$/;
const PLACES = /^(justify-(end|center|between|around|evenly)|text-(right|end|center)|place-(items|content)-(end|center)|justify-items-(end|center)|flex-row-reverse)$/;
const bare = (c) => c.replace(/^(?:[^[\]:]|\[[^\]]*\])*:/, "").replace(/^!|!$/g, "");

/* The app's TypeScript: looked for from the first path, then from where the command runs. */
function typescript(path) {
  for (const from of [path, process.cwd(), import.meta.url]) {
    try {
      const ts = createRequire(from.startsWith("file:") ? from : join(resolve(from), "_.js"))("typescript");
      if (ts.createSourceFile && ts.isJsxElement) return ts;
    } catch { /* the next place */ }
  }
  return null;
}

const walk = (p, out = []) => {
  if (statSync(p).isFile()) { if (/\.[jt]sx$/.test(p)) out.push(p); return out; }
  for (const e of readdirSync(p, { withFileTypes: true })) {
    if (e.name.startsWith(".") || SKIP.test(e.name)) continue;
    const at = join(p, e.name);
    if (STOCK.test(`${at}/`)) continue;
    if (e.isDirectory()) walk(at, out);
    else if (e.isFile() && /\.[jt]sx$/.test(e.name)) out.push(at);
  }
  return out;
};

/* The buttons of one file: { line, name, left }. */
export function actionsIn(ts, src, file = "a.tsx") {
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, /x$/.test(file) ? ts.ScriptKind.TSX : undefined);
  const isTag = (n) => ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n);
  const open = (n) => (ts.isJsxElement(n) ? n.openingElement : n);
  const tag = (n) => (ts.isJsxFragment(n) ? "Fragment" : open(n).tagName.getText(sf));
  const attr = (n, name) => (ts.isJsxFragment(n) ? undefined : open(n).attributes.properties.find((a) => ts.isJsxAttribute(a) && a.name.getText(sf) === name));
  /* Every string in an attribute: `cn("a", on && "b")` may be both. */
  const strings = (a) => {
    const out = [];
    const read = (n) => { if (ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) out.push(n.text); else ts.forEachChild(n, read); };
    if (a?.initializer) read(a.initializer);
    return out.join(" ");
  };
  const classes = (n) => strings(attr(n, "className")).split(/\s+/).filter(Boolean).map(bare);
  /* The element a node stands in. `out` when that cannot be known: a prop, a variable, the end of a component. */
  const parent = (n) => {
    let chosen = false;
    for (let p = n.parent; p; p = p.parent) {
      if (isTag(p) || ts.isJsxFragment(p)) return { el: p, chosen };
      if (ts.isJsxAttribute(p) || ts.isReturnStatement(p) || ts.isVariableDeclaration(p) || ts.isPropertyAssignment(p) || ts.isSourceFile(p)) return { chosen };
      /* A list of buttons made from data is a choice (chips, suggestions), not an action row. */
      if (ts.isArrowFunction(p) || ts.isFunctionExpression(p)) chosen = true;
    }
    return { chosen };
  };
  const inside = (n) => (ts.isJsxElement(n) || ts.isJsxFragment(n) ? n.children.filter((c) => !(ts.isJsxText(c) && c.containsOnlyTriviaWhiteSpaces) && !(ts.isJsxExpression(c) && !c.expression)) : []);
  /* The elements in a child: itself, or those in its expression. */
  const tags = (c) => { const out = []; const read = (n) => { if (isTag(n)) out.push(n); else ts.forEachChild(n, read); }; read(c); return out; };
  const isButton = (n) => isTag(n) && tag(n) === "Button";
  const isAction = (c) => { const all = tags(c); return all.length > 0 && all.every((t) => isButton(t) || (THROUGH.test(tag(t)) && inside(t).flatMap(tags).some(isButton))); };

  /* A button that is no action of its own: a picker, a small icon, a way back, a link in a text. */
  const exempt = (b) => {
    const cls = classes(b), size = strings(attr(b, "size")), variant = strings(attr(b, "variant"));
    return attr(b, "role") || /icon/.test(size) || /\blink\b/.test(variant) || cls.some((c) => c === "justify-start" || c === "justify-between" || /^-m[lsx]-/.test(c))
      || /\b(Arrow|Chevron)Left(Icon)?\b/.test(b.getText(sf)) || (/destructive/.test(variant + cls.join(" ")) && cls.includes("mr-auto"));
  };

  function left(b) {
    if (classes(b).some((c) => c === "self-start" || c === "mr-auto")) return true;
    let at = b;
    for (;;) {
      if (classes(at).some((c) => RIGHT.test(c))) return false;
      const { el, chosen } = parent(at);
      if (chosen || !el) return false;
      const name = tag(el);
      if (THROUGH.test(name)) { at = el; continue; }
      if (!(name in PARTS) && !FILLS.has(name) && name !== "Field") return false;
      const own = classes(el), cls = [...(PARTS[name] ?? (name === "Field" ? (/horizontal/.test(strings(attr(el, "orientation"))) ? "flex" : STACK) : "")).split(" "), ...own];
      if (own.some((c) => PLACES.test(c))) return false;
      const has = (c) => cls.includes(c);
      /* `className={look}` says nothing here. */
      if (attr(el, "className") && !own.length) return false;
      const kids = inside(el), here = kids.findIndex((k) => k.pos <= at.pos && k.end >= at.end);
      const before = kids.slice(0, here);
      if (name === "CardFooter" && at === b) return false;
      if (has("flex") || has("inline-flex")) {
        if (has("flex-col") && !has("flex-row")) {
          if (own.some((c) => c === "items-end" || c === "items-center")) return false;
          /* Stretched, a button is as wide as its place. */
          return at !== b || own.includes("items-start");
        }
        /* Beside a field or a title a button belongs to it; a `Delete` at the far left pushes the others right. */
        if (!before.every((k) => isAction(k) && !tags(k).some((t) => classes(t).includes("mr-auto")))) return false;
        if (name === "CardFooter") return true;
        at = el;
        continue;
      }
      if (has("grid")) return !own.some((c) => /^grid-cols-/.test(c)) && at !== b;
      if (name === "td" || name === "TableCell") return kids.every(isAction);
      /* A block: words before the button on its line, or the button below what came before. */
      if (before.some((k) => ts.isJsxText(k))) return false;
      if (before.some((k) => !isAction(k)) || name in PARTS || name === "form") return true;
      at = el;
    }
  }

  const found = [];
  const visit = (n) => {
    if (isButton(n) && !exempt(n)) found.push({ line: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1, name: n.getText(sf).replace(/\s+/g, " "), left: left(n) });
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return found;
}

/* The buttons under `paths` that start at the left. One with `lw-actions: ok` on its line or the line above it stays. */
export function actionLint(ts, paths, { cwd = process.cwd() } = {}) {
  const wrong = [];
  let actions = 0;
  for (const file of new Set(paths.flatMap((p) => walk(p)))) {
    const src = readFileSync(file, "utf8");
    if (!src.includes("<Button")) continue;
    const lines = src.split("\n");
    for (const { line, name, left } of actionsIn(ts, src, file)) {
      actions++;
      if (left && ![line, line - 1].some((l) => OK.test(lines[l - 1] ?? ""))) wrong.push({ file: relative(cwd, file), line, name });
    }
  }
  return { wrong, actions };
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
  const ts = typescript(paths[0]);
  if (!ts) { console.error("lw-action-lint: needs the `typescript` package (5 or 6) in the app"); return 2; }
  const { wrong, actions } = actionLint(ts, paths);
  if (!actions) { console.error("lw-action-lint: no <Button> found; name the folder that holds the app's pages"); return 1; }
  for (const { file, line, name } of wrong) console.log(`${file}:${line}  ${name.length > 110 ? `${name.slice(0, 110)}…` : name}`);
  console.log(`action lint: ${wrong.length} of ${actions} buttons start at the left${allow ? ` (allowed: ${allow}${wrong.length < allow ? `; set --allow ${wrong.length}` : ""})` : ""}.`);
  return wrong.length > allow ? 1 : 0;
}

/* The consumer word lint: texts of an app's source and message files that are longer than a screen should hold. */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

export const MAX_WORDS = 12;
const EXT = new Set([".tsx", ".ts", ".jsx", ".js", ".mjs", ".json", ".vue", ".svelte"]);
/* Files whose words no one reads on a screen. */
const SKIP = /^(node_modules|dist|build|coverage|__tests__|__mocks__|fixtures|mocks|e2e)$|\.(test|spec|stories|d)\.[jt]sx?$|^(package|package-lock|tsconfig.*|components)\.json$/;
const OK = /lw-words: ok/;

/* A link in the tree is not followed: it may be broken, or lead back up. */
export const walk = (p, out = []) => {
  if (statSync(p).isFile()) { if (EXT.has(extname(p))) out.push(p); return out; }
  for (const e of readdirSync(p, { withFileTypes: true })) {
    if (e.name.startsWith(".") || SKIP.test(e.name)) continue;
    if (e.isDirectory()) walk(join(p, e.name), out);
    else if (e.isFile() && EXT.has(extname(e.name))) out.push(join(p, e.name));
  }
  return out;
};

const words = (text) => text.replace(/\$?\{[^}]*\}/g, "0").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));

/* A sentence, not a list of classes, a path of an svg, a query or a piece of code. */
function isProse(text) {
  if (/^(SELECT|INSERT|UPDATE|DELETE|WITH|CREATE|ALTER)\s/.test(text) || /=>|[=!]=|&&|\|\|/.test(text)) return false;
  if (/^M\s*(?:\$\{|[-\d.])/.test(text)) return false;
  const all = text.split(" ");
  /* Letters and digits, with marks around them only: `gap-2`, `md:flex` and `a[0]` are not words. */
  const plain = all.filter((w) => w.length <= 60 && !/[=<>[\]]|:\/\//.test(w) && !/[\p{L}\p{N}][^\p{L}\p{M}\p{N}'’.,@/]+[\p{L}\p{N}]/u.test(w));
  const named = all.filter((w) => /\p{L}{2}/u.test(w));
  return plain.length >= 0.7 * all.length && named.length >= 0.5 * all.length && /[\p{Lu}.,?!…]|[^\p{ASCII}]/u.test(text);
}

const DOUBLE = String.raw`"[^"\\\n]*(?:\\.[^"\\\n]*)*"`, SINGLE = String.raw`'[^'\\\n]*(?:\\.[^'\\\n]*)*'`, TICK = "`[^`\\\\]*(?:\\\\[^][^`\\\\]*)*`";
const LITERAL = new RegExp(`${DOUBLE}|${SINGLE}|${TICK}`, "g");
/* A comment, or a regex where a value can stand: a quote in one opens no string. */
const UNREAD = new RegExp(String.raw`(${DOUBLE}|${SINGLE}|${TICK})|\/\*[^]*?\*\/|(?<![:\\])\/\/.*|(?<=(?:^|[(,=:[!&|?{;]|\breturn)[ \t]{0,9})\/(?![/*>])(?:[^/\\\n[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/[a-z]*`, "gm");
/* What stands between two tags, with the values in it. */
const BETWEEN = /(?<!=)>((?:[^<>{}]|\{\{[^{}]*\}\}|\{[^{}]*\})+)(?=<)/g;
const ENTITIES = { "&nbsp;": " ", "&amp;": "&", "&lt;": "‹", "&gt;": "›", "&quot;": "”", "&ldquo;": "“", "&rdquo;": "”" };
const blank = (s) => s.replace(/[^\n]/g, " ");
const flat = (s) => s.replace(/\s+/g, " ").trim();

/* Every text in `src`: { text, line, from }, `from` being the line of the tag it stands in. `tags` is false for a
   file without markup, where `>` only compares. */
export function textsIn(src, tags = true) {
  const found = [];
  const add = (text, at, from = at) => { if (text && isProse(text)) { found.push({ text, at, from }); return true; } return false; };
  let code = src.replace(UNREAD, (all, literal) => literal ?? blank(all));
  if (tags) {
    /* Taken out once read, so that an apostrophe in it opens no string; the values in it stay to be read below. */
    code = code.replace(BETWEEN, (all, run, at) => {
      /* Code between a generic's `>` and the next `<`. */
      if (/;[ \t]*\n|\n\s*(?:const|let|return|export|import|function|if)\b/.test(run.replace(/&#?\w+;/g, ""))) return all;
      const text = flat(run.replace(/\{\s*(["'`])\s*\1\s*\}/g, " ").replace(/\{+[^{}]*\}+/g, "{…}").replace(/&#?\w+;/g, (e) => ENTITIES[e] ?? "’"));
      const start = at + 1 + (run.length - run.trimStart().length);
      return add(text, start, src.lastIndexOf("<", at)) ? ">" + run.replace(/\{[^{}]*\}|[^{}\n]/g, (part) => (part.length > 1 ? part : " ")) : all;
    });
  }
  for (const m of code.matchAll(LITERAL)) {
    /* What a developer reads is not on the screen. */
    if (/(?:\bnew\s+\w*Error|\bconsole\.\w+)\(\s*$/.test(code.slice(Math.max(0, m.index - 40), m.index))) continue;
    add(flat(m[0].slice(1, -1).replace(/\\n/g, " ").replace(/\\(.)/g, "$1")), m.index);
  }
  const starts = [0];
  for (let i = src.indexOf("\n"); i !== -1; i = src.indexOf("\n", i + 1)) starts.push(i + 1);
  const line = (at) => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= at) lo = mid; else hi = mid - 1; } return lo + 1; };
  return found.sort((a, b) => a.at - b.at).map(({ text, at, from }) => ({ text, line: line(at), from: line(Math.max(0, from)) }));
}

/* The texts over `max` words under `paths`, the longest first. A text with `lw-words: ok` on its line, or on the
   line above it or its tag, stays: a legal text, a sentence that protects someone. */
export function wordLint(paths, { max = MAX_WORDS, cwd = process.cwd() } = {}) {
  const long = [];
  let texts = 0;
  for (const file of paths.flatMap((p) => walk(p))) {
    const src = readFileSync(file, "utf8"), lines = src.split("\n");
    for (const { text, line, from } of textsIn(src, !/\.(ts|json)$/.test(file))) {
      texts++;
      const n = words(text).length;
      if (n > max && ![line, line - 1, from - 1].some((l) => OK.test(lines[l - 1] ?? ""))) long.push({ file: relative(cwd, file), line, n, text });
    }
  }
  return { long: long.sort((a, b) => b.n - a.n), texts };
}

/* The CLI. `--allow N` is a ratchet for an app that has long texts today: more than N fail. */
export function runWordLint(argv) {
  const paths = [], num = { max: MAX_WORDS, allow: 0 };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i].replace(/^--/, "");
    if (key === argv[i]) paths.push(argv[i]);
    else if (key in num && /^\d+$/.test(argv[i + 1] ?? "")) num[key] = Number(argv[++i]);
    else { console.error(`lw-word-lint: ${argv[i]} is not an option, or has no number`); return 2; }
  }
  if (!paths.length) { console.error("usage: lw-word-lint [--max 12] [--allow 0] <src-dir or message file>..."); return 2; }
  for (const p of paths) if (!existsSync(p)) { console.error(`lw-word-lint: no such path: ${p}`); return 2; }
  const { long, texts } = wordLint(paths, num);
  if (!texts) { console.error("lw-word-lint: no text found; name the folder or the file that holds the app's texts"); return 1; }
  for (const { file, line, n, text } of long) console.log(`${file}:${line}  ${n} words  ${text.length > 120 ? `${text.slice(0, 120)}…` : text}`);
  const over = long.length > num.allow;
  console.log(`word lint: ${long.length} of ${texts} texts are longer than ${num.max} words${num.allow ? ` (allowed: ${num.allow}${long.length < num.allow ? `; set --allow ${long.length}` : ""})` : ""}.`);
  return over ? 1 : 0;
}

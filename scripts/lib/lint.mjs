/* The consumer token lint: a deny-list over app source. */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { report } from "./report.mjs";

/* The theme's colour roles. Only these are flagged inside an arbitrary value: a layout
   var such as stock shadcn's `w-[var(--sidebar-width)]` or `h-[var(--radix-…)]` is not a
   theme colour and has no registered utility to use instead. */
const TOKENS = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "tokens.json"), "utf8"));
const ROLES = new Set([...Object.keys(TOKENS.light), ...Object.keys(TOKENS.brand).map((k) => `brand-${k}`)]);

const EXT = new Set([".tsx", ".ts", ".jsx", ".js", ".mdx", ".html", ".vue", ".svelte"]);
const PALETTES = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const PREFIX = "bg|text|border|ring|ring-offset|fill|stroke|from|to|via|accent|caret|divide|outline|decoration|shadow|placeholder";

/* shadcn's own files, as `shadcn add` writes them: stock is used unmodified, so the colour
   rules (`stock: false`) do not judge it. The stock radix-nova button mixes two roles in an
   arbitrary value; that is shadcn's design, not the app's. */
export const STOCK = /(^|[\\/])components[\\/]ui[\\/]/;

/* May `file` import "cn"? Only when the app declares it and the nearest installed copy, looked up the
   way Node does, is shadcn's own by its repository. The name alone also fits an unrelated package, and
   an undeclared copy is only there because npm hoisted it for `shadcn`. */
const SHADCN_CN = /^(?:github:|(?:git\+)?(?:https?|ssh|git):\/\/(?:[^/@]+@)?github\.com\/)?shadcn-ui\/cn(?:\.git)?(?:#.*)?$/;
const readPkg = (file) => { try { return JSON.parse(readFileSync(file, "utf8")); } catch { return {}; } };
function mayImportCn(file) {
  let declared = false;
  for (let dir = dirname(resolve(file)); ; dir = dirname(dir)) {
    const own = readPkg(join(dir, "package.json"));
    declared ||= [own.dependencies, own.devDependencies, own.peerDependencies].some((d) => d?.cn);
    const installed = join(dir, "node_modules", "cn", "package.json");
    if (existsSync(installed)) {
      const { repository } = readPkg(installed);
      return declared && SHADCN_CN.test(repository?.url ?? repository ?? "");
    }
    if (dir === dirname(dir)) return false;
  }
}

export const RULES = [
  { id: "raw-hex", re: /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b(?![-\w])/g,
    msg: "raw hex colour — use a theme role (bg-primary, text-muted-foreground…)",
    skipLine: /^\s*(\/\/|\*|\/\*)|&#/ },
  { id: "palette-class", re: new RegExp(`\\b(?:${PREFIX})-(?:${PALETTES})-\\d{2,3}\\b`, "g"),
    msg: "raw Tailwind palette class — use a theme role (bg-success, text-destructive…)" },
  { id: "arbitrary-var", re: /\[[^\]\s]*var\(--([\w-]+)/g, keep: (m) => ROLES.has(m[1]),
    msg: "theme colour reached through an arbitrary value — use the registered utility (bg-primary)" },
  /* Stock radix-nova files import `cn` from a bare "cn" that some shadcn CLI runs leave as
     written: right with shadcn's `cn` package installed, wrong without it. Stock files too. */
  { id: "cn-import", re: /\bfrom\s+["']cn["']/g, stock: true, keep: (m, file) => !mayImportCn(file),
    msg: '"cn" is not a dependency of this app, not installed, or not the package from shadcn-ui/cn — add that one, or import cn from your utils alias ("@/lib/utils")' },
];

export function walk(p, out = []) {
  if (statSync(p).isFile()) { if (EXT.has(extname(p))) out.push(p); return out; }
  for (const e of readdirSync(p)) {
    if (e === "node_modules" || e.startsWith(".") || e === "dist" || e === "build") continue;
    walk(join(p, e), out);
  }
  return out;
}

/* The line of every amber CTA in `src`: a JSX `variant=` whose value names "cta" anywhere
   (`variant="cta"`, `variant={x ? "cta" : "brand"}`), once per attribute. */
export function ctaLines(src) {
  const starts = [0];
  for (let i = src.indexOf("\n"); i !== -1; i = src.indexOf("\n", i + 1)) starts.push(i + 1);
  const line = (i) => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= i) lo = mid; else hi = mid - 1; } return lo + 1; };
  const at = [...src.matchAll(/\bvariant\s*=\s*(["'`])cta\1/g)].map((m) => line(m.index));
  for (const m of src.matchAll(/\bvariant\s*=\s*\{/g)) {
    /* To the matching brace; a brace inside a string does not count. */
    let depth = 1, j = m.index + m[0].length;
    for (; j < src.length && depth; j++) {
      const c = src[j];
      if (c === '"' || c === "'" || c === "`") { for (j++; j < src.length && src[j] !== c; j++) if (src[j] === "\\") j++; }
      else depth += c === "{" ? 1 : c === "}" ? -1 : 0;
    }
    const q = /(["'`])cta\1/.exec(src.slice(m.index, j));
    if (q) at.push(line(m.index + q.index));
  }
  return at.sort((x, y) => x - y);
}

/* [line, class] of every Button that looks like a badge at rest: a soft status fill, or amber. A hover tint
   and a solid green approval are fine. */
export function statusButtons(src) {
  const out = [];
  for (const m of src.matchAll(/<Button(?![\w.])/g)) {
    /* Through the opening tag, to its own `className`: not one in braces, in a string or in a comment. */
    let depth = 0, from = -1;
    for (let j = m.index + m[0].length; j < src.length; j++) {
      const c = src[j], two = src.slice(j, j + 2);
      if (two === "//" || two === "/*") {
        const end = two === "//" ? src.indexOf("\n", j) : src.indexOf("*/", j);
        if (end < 0) break;
        j = end + (two === "//" ? 0 : 1);
        continue;
      }
      if (c === '"' || c === "'" || c === "`") { for (j++; j < src.length && src[j] !== c; j++) if (src[j] === "\\") j++; }
      else if (c === "{") depth++;
      else if (c === "}") depth--;
      if (depth) continue;
      if (from >= 0 && /["'}]/.test(src[j])) {
        const hit = /(?<![\w:-])bg-(?:warning|(?:warning|success|info|review|destructive)-soft)(?![\w-])/.exec(src.slice(from, j));
        if (hit) out.push([src.slice(0, from + hit.index).split("\n").length, hit[0]]);
        break;
      }
      if (c === ">") break;
      if (c === "c" && /\s/.test(src[j - 1]) && /^className\s*=/.test(src.slice(j, j + 40))) { from = j; j += /^className\s*=/.exec(src.slice(j, j + 40))[0].length - 1; }
    }
  }
  return out;
}

/* The CTA rule's setting: `"lw-token-lint": { "ctaFiles": [...] }` in the package.json at
   `cwd`, paths relative to it. Unset, the amber CTA is one per file. */
export function ctaConfig(cwd = process.cwd()) {
  const pkg = join(cwd, "package.json");
  let files;
  try { files = existsSync(pkg) ? JSON.parse(readFileSync(pkg, "utf8"))["lw-token-lint"]?.ctaFiles : undefined; }
  catch (e) { throw new Error(`lw-token-lint: cannot parse ${pkg}: ${e.message}`); }
  if (files === undefined) return undefined;
  if (!Array.isArray(files) || !files.length || files.some((f) => typeof f !== "string"))
    throw new Error('lw-token-lint: "ctaFiles" in package.json must be a non-empty list of paths');
  return files;
}

/* { problems, files } over every source file under `paths`. `ctaFiles` (paths relative to
   `cwd`) lists the only files that may use the amber CTA, as often as they need; without it
   each file may use it once. */
export function lint(paths, cwd = process.cwd(), { ctaFiles } = {}) {
  const allowed = ctaFiles && new Set(ctaFiles.map((f) => relative(cwd, resolve(cwd, f))));
  const problems = [];
  let files = 0;
  for (const f of allowed ?? []) if (!existsSync(resolve(cwd, f)) || !statSync(resolve(cwd, f)).isFile()) problems.push(`${f}  [cta-files]  listed in ctaFiles but not a file — list files, not folders`);
  for (const p of paths) {
    for (const file of walk(p)) {
      files++;
      const rel = relative(cwd, file);
      const src = readFileSync(file, "utf8");
      src.split("\n").forEach((line, i) => {
        for (const r of RULES) {
          if (r.skipLine?.test(line) || (!r.stock && STOCK.test(rel))) continue;
          const hits = r.keep ? [...line.matchAll(r.re)].filter((m) => r.keep(m, file)).map((m) => m[0]) : line.match(r.re) ?? [];
          for (const hit of new Set(hits)) problems.push(`${rel}:${i + 1}  [${r.id}]  ${hit}  — ${r.msg}`);
        }
      });
      if (STOCK.test(rel)) continue;
      for (const [n, hit] of statusButtons(src)) problems.push(`${rel}:${n}  [status-button]  ${hit}  — a button in this colour reads as a badge: use a variant (default, outline, ghost, destructive), and say the state in a Badge`);
      const ctas = ctaLines(src);
      if (allowed) {
        if (!allowed.has(rel)) for (const n of ctas) problems.push(`${rel}:${n}  [cta-outside]  variant "cta" — only the files in ctaFiles may use the amber CTA`);
      } else if (ctas.length > 1) problems.push(`${rel}:${ctas[1]}  [multiple-cta]  ${ctas.length}x variant "cta" — the amber CTA is one per file; demote the rest, or list the files that may use it in ctaFiles`);
    }
  }
  return { problems, files };
}

/* The CLI: lint `paths` (relative to the cwd, whose package.json may set ctaFiles) and
   report; the exit code. */
export function runLint(paths) {
  for (const p of paths) if (!existsSync(p)) { console.error(`lw-token-lint: no such path: ${p}`); return 2; }
  let ctaFiles;
  try { ctaFiles = ctaConfig(); } catch (e) { console.error(e.message); return 2; }
  const { problems, files } = lint(paths, process.cwd(), { ctaFiles });
  return report("lw-token-lint", { problems, checked: files, minChecked: 1, summary: `token lint: ${files} file(s) clean.` });
}

/* The Design System artifact in Claude, built from this repo: { "project/path": content }.
   The type's page wants one preview and one README per component, a usage note per token, assets in groups,
   one stylesheet and a bundle that also runs on React 18. The hand-written parts are in preview/artifact/. */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import esbuild from "esbuild";
import ts from "typescript";
import { NAMESPACE } from "./bundle.mjs";

const TITLE = "LeanWise design system";
const UI = "preview/src/ui", BLOCKS = "registry/blocks";
/* Previews made from a repo card, with a size where the card's own viewport less its heading is not right.
   `pattern`: not a component, nothing to install. `drop`: an icon the card draws and the bundle of v8.1.0 does not export. */
const CARDS = {
  SignInForm: { card: "sign-in-form" }, LoginCard: { card: "login-card" }, StatCard: { card: "stat-card", height: 830 },
  HexBoard: { card: "hex-board", height: 580 }, Timeline: { card: "timeline", height: 545 }, AppShell: { card: "app-shell", height: 640 },
  SiteHeader: { card: "site-header-panel" }, ChatFrame: { card: "chat" }, Story: { card: "story", height: 520 },
  StoryPlayer: { card: "story-player", height: 460 }, FilmPlayer: { card: "film-player" },
  AppFrame: { card: "app-frame", width: 1400, height: 940, pattern: true, drop: "LogOutIcon" },
  DatePicker: { card: "date-picker", height: 340, pattern: true },
};
const CARD_HEADING = 60;

/* ---- changes to what the repo generates ---- */

/** Our components read `ref` from their props and set `inert` as a boolean (React 19); a design canvas supplies
    React 18, which takes the ref out and drops the boolean. */
export const REACT_18 = `function (R) {
  if (parseInt(R.version, 10) >= 19) return R;
  var seen = new WeakMap(), X = Object.assign({}, R), slice = Array.prototype.slice;
  function plain(T) { return typeof T === "function" && !(T.prototype && T.prototype.isReactComponent); }
  function wrap(T) {
    var W = seen.get(T);
    if (!W) {
      W = R.forwardRef(function (p, r) { return T(r == null ? p : Object.assign({}, p, { ref: r })); });
      W.displayName = T.displayName || T.name;
      seen.set(T, W);
    }
    return W;
  }
  X.createElement = function (T, p) {
    var a = slice.call(arguments);
    if (plain(T) && p && p.ref != null) a[0] = wrap(T);
    if (typeof T === "string" && p && typeof p.inert === "boolean") a[1] = Object.assign({}, p, { inert: p.inert ? "" : undefined });
    return R.createElement.apply(R, a);
  };
  X.cloneElement = function (el, p) {
    var a = slice.call(arguments);
    if (el && plain(el.type) && ((p && p.ref != null) || el.ref != null))
      a[0] = R.createElement(wrap(el.type), Object.assign({}, el.props, { ref: el.ref }, el.key == null ? null : { key: el.key }));
    return R.cloneElement.apply(R, a);
  };
  return X;
}`;

/** The committed bundle on the page's own React, 18 or 19, with `components` as its list. */
export function artifactBundle(bundle, components) {
  const nl = bundle.indexOf("\n");
  const head = { ...JSON.parse(bundle.slice(0, nl).match(/@ds-bundle: (.*) \*\//)[1]), components };
  const REACT = /globalThis\.React(?!DOM)/g, body = bundle.slice(nl + 1), hits = body.match(REACT)?.length ?? 0;
  if (hits !== 2) throw new Error(`the bundle reads globalThis.React ${hits} times, not 2: check the shims in bundle.mjs`);
  const out = `/* @ds-bundle: ${JSON.stringify(head)} */\nvar __lwReact = (${REACT_18})(globalThis.React);\n${body.replace(REACT, "__lwReact")}`;
  if (/<\/script|<!--/i.test(out)) throw new Error("the bundle holds text that ends a script tag");
  return out;
}

/** The type's page and a canvas set data-theme; `.dark:hover` as part of an escaped class name stays. */
export const darkByAttribute = (css) => css.replace(/\.dark(?![\\\w-])/g, ':is(.dark, [data-theme="dark"])');

/** assets/<file> -> its place in the artifact. `moved`: { "logo.svg": "Logos/logo.svg", "providers/": "Providers/" } */
export const groupedAssets = (text, moved) =>
  Object.entries(moved).reduce((t, [from, to]) => t.replaceAll(`assets/${from}`, `assets/${to}`), text);

/* ---- parts ---- */

/** `//@ Name | Group | height | width`, then the code of the preview. */
export const parsePreviews = (text) => text.split(/^\/\/@ /m).slice(1).map((block) => {
  const nl = block.indexOf("\n");
  const [name, group, height, width] = block.slice(0, nl).split("|").map((s) => s.trim());
  return { name, group, height: +height, width: width ? +width : undefined, code: block.slice(nl + 1) };
});

function cardPreview(name, { card, width, height, pattern, drop }, text, moved, exported) {
  const [, w, h] = text.match(/viewport="(\d+)x(\d+)"/);
  let code = groupedAssets(text, moved).replace(/^\/\/ @dsCard.*\n/, "");
  if (drop) code = code.replace(new RegExp(`\\b${drop}, ?`), "").replaceAll(`<${drop} />`, "");
  for (const [, names] of code.matchAll(/const \{([^}]+)\} = window\.\w+/g))
    for (const n of names.split(",").map((x) => x.trim())) if (n && !exported.has(n)) throw new Error(`${card}.card.jsx draws ${n}, which the bundle does not export`);
  return { name, code, card: true, pattern, group: pattern ? "Patterns" : "Blocks", width: width ?? +w, height: height ?? h - CARD_HEADING };
}

/* Names a preview uses and nothing declares: each preview is a page of its own, so one borrowed from its neighbour
   stops the page and leaves it empty. [preview, name] of each. */
export function undeclared(previews, exported) {
  /* The browser's own names stand here one by one: Node, which runs this, does not have them. */
  const given = new Set([...exported, "React", "ReactDOM", "window", "document", "MouseEvent", "mount", "lwCard"]);
  const files = new Map(previews.map((c, i) => [`/${i}.jsx`, `export {};\n${c.code}`]));
  const host = {
    getSourceFile: (f, v) => (files.has(f) ? ts.createSourceFile(f, files.get(f), v, true, ts.ScriptKind.JSX) : undefined),
    fileExists: (f) => files.has(f), readFile: (f) => files.get(f), writeFile() {}, getDefaultLibFileName: () => "", getCurrentDirectory: () => "/",
    getCanonicalFileName: (f) => f, useCaseSensitiveFileNames: () => true, getNewLine: () => "\n",
  };
  const program = ts.createProgram([...files.keys()], { allowJs: true, checkJs: true, noLib: true, jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ESNext, types: [] }, host);
  const names = [...files.keys()].flatMap((f, i) => program.getSemanticDiagnostics(program.getSourceFile(f))
    .map((d) => /^Cannot find name '(\w+)'/.exec(ts.flattenDiagnosticMessageText(d.messageText, " "))?.[1])
    .filter((n) => n && !given.has(n) && !(n in globalThis)).map((n) => `${previews[i].name}: ${n}`));
  return [...new Set(names)];
}

const FOLLOW_THEME = `(function(){var r=document.documentElement;function s(){r.classList.toggle("dark",r.getAttribute("data-theme")==="dark")}s();new MutationObserver(s).observe(r,{attributes:true,attributeFilter:["data-theme"]});try{localStorage.setItem("lw-theme",r.getAttribute("data-theme")==="dark"?"dark":"light")}catch(e){}})();`;

function previewPage(c, exported) {
  let code = `const mount = (el) => ReactDOM.createRoot(document.getElementById("root")).render(el);\n`;
  if (c.card) code += `const lwCard = (title, note, body) => mount(<div className="flex flex-col gap-8">{body}</div>);\n${c.code}`;
  else {
    const used = [...new Set(c.code.match(/\b[A-Za-z]\w*\b/g))]
      .filter((n) => exported.has(n) && !new RegExp(`(const|function) ${n}\\b`).test(c.code));
    code += `const { ${used.join(", ")} } = window.${NAMESPACE};\n${c.code}`;
  }
  const js = esbuild.transformSync(code, { loader: "jsx", format: "iife", target: "es2020", charset: "utf8" }).code;
  if (/<\/script|<!--/i.test(js)) throw new Error(`${c.name}: the preview holds text that ends a script tag`);
  const size = `height=${c.height}${c.width ? ` width=${c.width}` : ""}${c.pattern ? " page" : ""}`;
  return `<!-- @dsCard group="${c.group}" ${size} -->
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${c.name}</title></head>
<body>
<div id="root" class="p-6"></div>
<script>${FOLLOW_THEME}</script>
<script>
${js}</script>
</body>
</html>
`;
}

/** Every component's props, as text, read from the sources. */
function propsText(files, exported) {
  const out = [], seen = new Set();
  const type = (name, text) => { if (!seen.has(name)) { seen.add(name); out.push(text); } };
  for (const [file, text] of files) {
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    out.push(`\n/* ---- ${file.replace(".tsx", "")} ---- */`);
    for (const n of sf.statements) {
      if (ts.isTypeAliasDeclaration(n) || ts.isInterfaceDeclaration(n))
        type(n.name.text, n.getText(sf).replace(/^export /, "").replace(/[ \t]+\n/g, "\n"));
      if (ts.isVariableStatement(n)) for (const { name: id, initializer: made } of n.declarationList.declarations) {
        const name = id.getText(sf);
        if (!/^[A-Z][a-z]/.test(name) || !exported.has(name)) continue;
        const props = made && ts.isArrowFunction(made) && made.parameters[0]?.type?.getText(sf);
        out.push(props ? `export declare function ${name}(props: ${props}): React.ReactElement` : `export declare const ${name}: typeof ${made.getText(sf)}`);
      }
      if (!ts.isFunctionDeclaration(n) || !n.name || !/^[A-Z]/.test(n.name.text) || !exported.has(n.name.text)) continue;
      const name = n.name.text, props = n.parameters[0]?.type?.getText(sf) ?? "{}";
      if (props !== `${name}Props`) type(`${name}Props`, `export type ${name}Props = ${props}`);
      out.push(`export declare function ${name}(props: ${name}Props): React.ReactElement`);
    }
  }
  return `import type * as React from "react"\n/* Props as documentation, read from the component sources; not type-checked. */\n${out.join("\n")}\n`;
}

function componentReadme(c, text, source, items) {
  if (!text) throw new Error(`${c.name}: no text in preview/artifact/components.json`);
  if (c.pattern) return `# ${c.name}\n\n${text}\n`;
  const file = source[c.name], id = path.basename(file).replace(/\.tsx?$/, "");
  const block = file.startsWith(BLOCKS), item = block && items.find((r) => r.name === id);
  const parts = Object.keys(source).filter((n) => source[n] === file && /^[A-Z]/.test(n) && !/^CHAT/.test(n) && n !== c.name);
  return [
    `# ${c.name}`, text, "## Install", `\`\`\`bash\nnpx shadcn add ${block ? "@leanwise/" : ""}${id}\n\`\`\``,
    ...(parts.length ? ["## Parts", `${parts.map((n) => `\`${n}\``).join(", ")}.`] : []),
    ...(item ? ["## What it does", item.description] : []),
    ...(item && /marketing\.css/.test(item.description) ? [/site\.css/.test(item.description)
      ? "Import `@leanwise/design/site.css` as well, or `marketing.css` if the app also uses its other sections; never both."
      : "Import `@leanwise/design/marketing.css` as well."] : []),
    block ? "The app provides the data and every word; the block sends nothing itself."
      : "This is the stock shadcn component, unmodified. The theme gives it the LeanWise look: never edit the component to brand it.",
  ].join("\n\n") + "\n";
}

/** What a role is for: its own text, or the one its base role implies. */
export function tokenUsage(name, texts) {
  if (texts[name]) return texts[name];
  const [, base, part] = name.match(/^(.*?)-(soft-foreground|foreground|soft|border|line)$/) ?? [];
  if (!texts[base]) throw new Error(`${name}: no text in preview/artifact/tokens.json`);
  return {
    "soft-foreground": `Text and icons on \`${base}-soft\`.`,
    foreground: `Text and icons on \`${base}\`.`,
    soft: `Ground of a ${base} alert, callout or chip.`,
    border: `Edge of a \`${base}-soft\` ground.`,
    line: `Edge of a \`${base}\` cell.`,
  }[part];
}

const TEXT_USAGE = {
  xs: "Captions and meta; 12px is the floor.", sm: "App body copy and controls.", base: "Long-form body copy.", lg: "Lead paragraph.",
  xl: "Card title.", "2xl": "Section heading, semibold.", "3xl": "Page title, semibold.",
  "display-sm": "Marketing titles.", display: "Marketing hero.",
};
const SEMIBOLD = new Set(["2xl", "3xl", "display-sm", "display"]);
const CODE = [{ name: "code", fontSize: "14px", lineHeight: "20px", fontWeight: 400, usage: "Code and figures; the utility is `font-mono text-sm`." }];
const SPACING = [{ name: "spacing", value: "0.25rem", usage: "The one step, 4px. Every gap and padding is a multiple: `gap-4` is 16px, `p-6` is 24px." }];
const RADIUS_USAGE = {
  sm: "Small marks inside a control.", md: "Chips and small inner tiles.", lg: "Controls: buttons, fields, menus.", xl: "Cards and panels.",
};

const px = (rem) => `${parseFloat(rem) * 16}px`;
/** One step of the type scale; a fluid one, clamp(min, …, max), is shown at its largest. */
function textStyle([name, t]) {
  if (!TEXT_USAGE[name]) throw new Error(`text-${name}: no usage text in scripts/lib/artifact.mjs`);
  const fluid = t.$value.match(/^clamp\(([^,]+),.*,([^,]+)\)$/), line = t.$extensions.lineHeight;
  return {
    name: `text-${name}`, fontSize: px(fluid ? fluid[2] : t.$value), lineHeight: /rem$/.test(line) ? px(line) : +line, fontWeight: SEMIBOLD.has(name) ? 600 : 400,
    usage: TEXT_USAGE[name] + (fluid ? ` Fluid from ${px(fluid[1])} on a phone to ${px(fluid[2])}; shown at its largest.` : ""),
  };
}

/** `--radius` and its steps, which theme.css states as multiples. */
function radiusTokens(base, themeCss) {
  const steps = [...themeCss.matchAll(/--radius-(\w+): (?:calc\(var\(--radius\) \* ([\d.]+)\)|var\(--radius\));/g)].map(([, step, k = 1]) => {
    if (!RADIUS_USAGE[step]) throw new Error(`radius-${step}: no usage text in scripts/lib/artifact.mjs`);
    return { name: `radius-${step}`, value: `${+(parseFloat(base) * k).toFixed(4)}rem`, usage: RADIUS_USAGE[step] };
  });
  if (steps.length !== Object.keys(RADIUS_USAGE).length) throw new Error(`theme.css states ${steps.length} radius steps`);
  return [{ name: "radius", value: base, usage: "The source of the four steps." }, ...steps];
}

/** Our DTCG tokens.json in the type's list form. */
function tokensList(dtcg, themeCss, faces, texts, meta) {
  const hex = (t) => t.$value.toLowerCase();
  const RAMP = "For illustration and data, not UI state.", anchor = { 600: ", the cyan anchor", 900: ", the navy anchor" };
  const color = Object.keys(dtcg.light).map((n) => ({ name: n, value: { light: hex(dtcg.light[n]), dark: hex(dtcg.dark[n]) }, usage: tokenUsage(n, texts) }));
  for (const s of Object.keys(dtcg.brand).filter((k) => /^\d/.test(k))) color.push({ name: `brand-${s}`, value: hex(dtcg.brand[s]), usage: `Brand ramp${anchor[s] ?? ""}. ${RAMP}` });
  const fonts = faces.map(({ family, files, weight, style, unicodeRange }) => ({ family, file: files[0], weight, style, unicodeRange }));
  const styles = Object.entries(dtcg.text).filter(([k]) => !k.startsWith("$")).map(textStyle), display = (t) => t.name.startsWith("text-display");
  return {
    name: TITLE, version: 1, meta,
    color: { themes: [{ id: "light", name: "Light" }, { id: "dark", name: "Dark" }], tokens: color },
    type: {
      fonts, families: { sans: dtcg.font.sans.$value, mono: dtcg.font.mono.$value },
      groups: [{ name: "App", family: "sans", styles: styles.filter((t) => !display(t)) }, { name: "Display", family: "sans", styles: styles.filter(display) }, { name: "Code", family: "mono", styles: CODE }],
    },
    spacing: { tokens: SPACING }, radius: { tokens: radiusTokens(dtcg.radius.$value, themeCss) },
  };
}

const ASSET_README = {
  Logos: `# Logos

Never recolour or redraw a logo.

- \`logo-lockup.svg\`: mark and name, on light grounds.
- \`logo-lockup-ondark.svg\`: mark and name, on navy and in dark mode.
- \`logo-mark.svg\`: the mark alone, on light grounds.
- \`logo-mark-ondark.svg\`: the mark alone, on navy and in dark mode.
- \`logo-mark-mono.svg\`: the mark in one ink.
- \`logo-favicon.svg\`: the browser tab.
- \`logo-icon.png\`: the app icon where a bitmap is needed.
`,
  Artwork: `# Artwork

Background drawings of the marketing pages, built from the logo's hexagon.

- \`hero-mark.svg\`, \`hex-lattice.svg\`: on dark and navy grounds.
- \`hero-mark-ink.svg\`, \`hex-lattice-ink.svg\`: on light grounds.
`,
  Providers: `# Providers

The marks of the sign-in providers, for the buttons of \`SignInForm\`. They belong to Google and Microsoft: use them unchanged.

- \`google.svg\`
- \`microsoft.svg\`
`,
};

/* ---- the whole artifact ---- */

/** `dir`: the release's files, its hand-written parts among them: those of another release name components and roles it lacks. `release`: { tag, sha, repo, at, older }. */
export function buildArtifact(dir, release) {
  const own = path.join(dir, "preview/artifact");
  if (!fs.existsSync(own)) throw new Error(`${release.tag} has no preview/artifact/: it is older than this build`);
  const read = (p) => fs.readFileSync(path.join(dir, p), "utf8"), list = (d) => fs.readdirSync(path.join(dir, d)).sort();
  const mine = (p) => fs.readFileSync(path.join(own, p), "utf8");
  const out = {}, copy = (from, to = from) => { out[to] = fs.readFileSync(path.join(dir, from)); };

  const groups = { Logos: [], Artwork: [], Providers: [] };
  const moved = { "providers/": "Providers/" };
  for (const f of list("assets")) if (f !== "providers") {
    const g = f.startsWith("logo") ? "Logos" : "Artwork";
    groups[g].push(f); moved[f] = `${g}/${f}`; copy(`assets/${f}`, `assets/${g}/${f}`);
  }
  for (const f of list("assets/providers")) { groups.Providers.push(f); copy(`assets/providers/${f}`, `assets/Providers/${f}`); }
  for (const g of Object.keys(groups)) {
    out[`assets/${g}/README.md`] = ASSET_README[g];
    for (const f of groups[g]) if (!ASSET_README[g].includes(`\`${f}\``)) throw new Error(`${f}: not named in the ${g} README of scripts/lib/artifact.mjs`);
  }
  for (const f of list("fonts")) copy(`fonts/${f}`);
  copy("theme.css");
  copy("skills/leanwise-ui/SKILL.md");
  copy("preview/_vendor/react.js", "components/lib/react.js");
  copy("preview/_vendor/react-dom.js", "components/lib/react-dom.js");

  const css = [
    read("fonts.css").replace(/url\(\.\/fonts\//g, "url(../fonts/"),
    darkByAttribute(read("preview/preview.css")),
    darkByAttribute(groupedAssets(read("marketing.css"), moved).replace(/url\("assets\//g, 'url("../assets/')),
    /* Tailwind leaves out the steps no utility uses; a design's own markup may name any. */
    `:root {\n${read("theme.css").match(/^ *--radius-\w+: .*;$/gm).join("\n")}\n}\n`,
  ].join("\n");
  out["components/bundle.css"] = css;
  for (const [, url] of css.matchAll(/url\("?\.\.\/([^")]+)/g)) if (!out[url]) throw new Error(`the stylesheet draws ${url}, which is not in the artifact`);

  for (const f of ["using.md", "cover.html"]) for (const [, v] of mine(f).matchAll(/var\((--[\w-]+)/g))
    if (!css.includes(`${v}:`)) throw new Error(`${f} names ${v}, which the stylesheet does not declare`);

  const manifest = JSON.parse(read("_ds_manifest.json")), listed = manifest.components;
  const source = Object.fromEntries(listed.map((c) => [c.name, c.sourcePath]));
  const exported = new Set(Object.keys(source));
  const previews = [
    ...parsePreviews(mine("stock.jsx")), ...parsePreviews(mine("blocks.jsx")),
    ...Object.entries(CARDS).map(([name, c]) => cardPreview(name, c, read(`preview/cards/${c.card}.card.jsx`), moved, exported)),
  ];
  const loose = undeclared(previews, exported);
  if (loose.length) {
    const fault = `a preview uses a name it does not declare: ${loose.join(", ")}`;
    /* An older release is built only to compare with: its fault can't be mended any more. */
    if (!release.older) throw new Error(fault);
    console.warn(fault);
  }
  const components = previews.filter((c) => !c.pattern);
  for (const c of components) if (!exported.has(c.name)) throw new Error(`${c.name}: a preview of something the bundle does not export`);
  const names = new Set(components.map((c) => c.name)), shown = new Set(listed.filter((c) => names.has(c.name)).map((c) => c.sourcePath));
  /* A further file of a block is shown with the block. */
  const items = JSON.parse(read("registry.json")).items, parts = new Set(items.flatMap((r) => (r.files ?? []).slice(1).map((f) => f.path)));
  const bare = [UI, BLOCKS].flatMap((d) => list(d).map((f) => `${d}/${f}`)).filter((f) => !shown.has(f) && !parts.has(f));
  if (bare.length) throw new Error(`no preview in preview/artifact/ for: ${bare.join(", ")}`);
  const classes = new Set([...css.matchAll(/\.((?:\\.|[\w-])+)/g)].map((m) => m[1].replace(/\\/g, "")));
  for (const c of previews) if (!c.card) for (const [, value] of c.code.matchAll(/className="([^"]+)"/g))
    for (const k of value.split(/\s+/)) if (!classes.has(k)) throw new Error(`${c.name}: no style for the class ${k}`);

  out["components/bundle.js"] = artifactBundle(read("_ds_bundle.js"), components.map((c) => ({ name: c.name, sourcePath: source[c.name] })));
  out["components/index.d.ts"] = propsText([UI, BLOCKS].flatMap((d) => list(d).map((f) => [f, read(`${d}/${f}`)])), exported);
  const texts = JSON.parse(mine("components.json"));
  for (const c of previews) {
    out[`components/${c.name}/preview.html`] = previewPage(c, exported);
    out[`components/${c.name}/README.md`] = componentReadme(c, texts[c.name], source, items);
  }
  out["components/Cover/preview.html"] = `<!-- @dsCard height=288 -->\n${mine("cover.html")}`;

  const paths = { tokens: ["src/palette.mjs", "theme.css"], fonts: ["fonts"], assets: ["assets"], docs: ["README.md"] };
  const meta = { source: "github", repo: release.repo, ref: `${release.tag}@${release.sha}`, package: "@leanwise/design", paths, synced: release.at.slice(0, 10) };
  out["tokens.json"] = JSON.stringify(tokensList(JSON.parse(read("tokens.json")), read("theme.css"), manifest.fonts, JSON.parse(mine("tokens.json")), meta), null, 1) + "\n";
  out["README.md"] = `${read("README.md").trimEnd()}\n\n${mine("using.md")}`;
  for (const [, p] of mine("using.md").matchAll(/`project\/([^`<]+\.\w+)`/g)) if (!out[p]) throw new Error(`using.md names ${p}, which is not in the artifact`);

  const react = read("preview/_vendor/react.js").match(/react@(\d+\.\d+\.\d+)/)[1];
  const group = (name, tile) => ({ name, tile, order: groups[name], files: {} });
  out["design-system.json"] = JSON.stringify({
    v: 3, layout: "files", createdOnFiles: { v: 1, at: release.at }, title: TITLE, namespace: NAMESPACE,
    libraries: [
      { name: "react", version: react, global: "React", file: "components/lib/react.js" },
      { name: "react-dom", version: react, global: "ReactDOM", file: "components/lib/react-dom.js" },
    ],
    sections: {}, groups: Object.keys(groups),
    assetGroups: { Logos: group("Logos", "l"), Artwork: group("Artwork", "l"), Providers: group("Providers", "s") },
    blobs: {}, docs: { readme: "project/README.md", sections: [] },
    lastChange: { by: "Claude", at: release.at, via: `GitHub · ${release.repo}@${release.sha}`, note: `Release ${release.tag}` },
  }, null, 1) + "\n";
  return Object.fromEntries(Object.entries(out).map(([p, content]) => [`project/${p}`, content]));
}

/* ---- against what the artifact holds ---- */

export const INDEX = "project/design-system.json";
/* Written by the artifact's own page when a person saves. */
const PAGE_OWN = /^project\/(tokens\.css$|manifest\.json$|api\/)/;
export const sha256 = (content) => createHash("sha256").update(content).digest("hex");

const json = (s) => { try { return JSON.parse(s); } catch { return undefined; } };
/** Every { files: [...] } that lists the index, in order, also inside strings that hold JSON. */
function* lists(v) {
  if (typeof v === "string") { if (v.includes(INDEX)) yield* lists(json(v)); return; }
  if (!v || typeof v !== "object") return;
  if (Array.isArray(v.files) && v.files.some((f) => f?.path === INDEX && f.sha256)) yield v;
  for (const x of Object.values(v)) yield* lists(x);
}
/** The answers of list_files in a session transcript, in order. read_file answers with a list of the same shape, of the files it read. */
function listAnswers(transcript) {
  const blocks = transcript.split("\n").filter((l) => l.includes("list_files") || l.includes(INDEX)).flatMap((l) => json(l)?.message?.content ?? []);
  const asked = new Set(blocks.filter((b) => b.type === "tool_use" && /(^|__)list_files$/.test(b.name)).map((b) => b.id));
  return blocks.filter((b) => b.type === "tool_result" && asked.has(b.tool_use_id)).map((b) => b.content);
}
/** { slug, version, files: { path: sha256 } } from an answer of list_files: the JSON itself, or a session transcript that holds it (the last one counts). */
export function liveFiles(text) {
  const whole = json(text), docs = whole ? [whole] : listAnswers(text);
  const last = docs.flatMap((d) => [...lists(d)]).at(-1);
  if (!last) throw new Error("no list of the artifact's files found in that file");
  const files = Object.fromEntries(last.files.filter((f) => f.path.startsWith("project/")).map((f) => [f.path, f.sha256]));
  return { slug: last.slug, version: last.version, files };
}

/** What to send and what to remove. The index goes along only with another change. */
export function changes(built, live) {
  const send = Object.keys(built).filter((p) => p !== INDEX && live[p] !== sha256(built[p])).sort();
  const remove = Object.keys(live).filter((p) => !(p in built) && !PAGE_OWN.test(p)).sort();
  return { send: send.length || remove.length ? [...send, INDEX] : [], remove };
}

/** The artifact's own index with this release's facts: a person may have edited the rest, and may have added assets of their own. */
export function mergeIndex(live, built) {
  const assetGroups = { ...live.assetGroups };
  for (const [name, group] of Object.entries(built.assetGroups)) {
    const order = assetGroups[name]?.order ?? [];
    assetGroups[name] = { ...group, ...assetGroups[name], order: [...order, ...group.order.filter((f) => !order.includes(f))] };
  }
  const groups = [...new Set([...(live.groups ?? []), ...built.groups])];
  return JSON.stringify({ ...live, libraries: built.libraries, groups, assetGroups, lastChange: built.lastChange }, null, 1) + "\n";
}

/* Builds the mock-up into dist/: node mockups/app-frame/build.mjs
   index.html (switches + frames), app.html (one app in a frame), app.js, app.css. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import esbuild from "esbuild";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(process.env.LW_ROOT ?? path.join(HERE, "../.."));
const DIST = path.join(HERE, "dist");
const at = (p) => path.join(ROOT, p);
fs.mkdirSync(DIST, { recursive: true });

await esbuild.build({
  entryPoints: [path.join(HERE, "src/main.jsx")], outfile: path.join(DIST, "app.js"),
  bundle: true, minify: true, format: "iife", target: "es2020", jsx: "automatic", legalComments: "none",
  loader: { ".svg": "dataurl" }, tsconfigRaw: { compilerOptions: {} },
  define: { "process.env.NODE_ENV": '"production"' },
  alias: {
    "@/components/ui": at("preview/src/ui"), "@/lib": at("preview/src/lib"), "@/hooks": at("preview/src/hooks"),
    "@/blocks": at("registry/blocks"), "@/assets": at("assets"), cn: at("preview/src/lib/utils.ts"),
    "@leanwise/design/hooks": at("hooks.js"),
  },
});

/* The three Geist files that Vietnamese and English need, inside the stylesheet. */
const faces = fs.readFileSync(at("fonts.css"), "utf8").match(/@font-face\s*\{[^}]*\}/g)
  .filter((f) => /geist-(vietnamese|latin-ext|latin)-\d/.test(f))
  .map((f) => f.replace(/url\(\.\/([^)]+)\)/, (_, p) => `url(data:font/woff2;base64,${fs.readFileSync(at(p)).toString("base64")})`));
/* Archivo (SIL Open Font License), the headline face on trial: width 100-125, weight 500-800. */
const RANGES = [
  "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB",
  "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
];
const display = RANGES.map((range, i) => `@font-face { font-family: "Archivo"; font-weight: 500 800; font-stretch: 100% 125%; font-display: swap; unicode-range: ${range}; src: url(data:font/woff2;base64,${fs.readFileSync(path.join(HERE, `fonts/archivo-${i + 1}.woff2`)).toString("base64")}) format("woff2"); }`);
if (faces.length !== 3) throw new Error(`expected 3 Geist faces, found ${faces.length}`);
const entry = `@import "tailwindcss" source(none);
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "${at("theme.css")}";
@import "${at("marketing.css")}";
/* A phone draws no scrollbar beside the page; the 390px frame should not either. */
@media (width < 30rem) { html { scrollbar-width: none; } }
@utility headline {
  font-family: var(--headline, "Archivo", "Geist", sans-serif);
  font-stretch: 112%;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-wrap: balance;
}
@source "${HERE}/src";
@source "${at("registry/blocks")}";
@source "${at("preview/src/ui")}";
`;
const css = (await postcss([tailwind()]).process(entry, { from: path.join(HERE, "entry.css") })).css;
fs.writeFileSync(path.join(DIST, "app.css"), [...faces, ...display].join("\n") + "\n" + css);

const page = (role, title, extra = "") => `<!DOCTYPE html>
<html lang="en" data-role="${role}">
<head>
<meta charset="utf-8">
<title>${title}</title>
${extra}<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="app.css">
</head>
<body class="bg-background text-foreground antialiased">
<div id="root"></div>
<script src="app.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(DIST, "index.html"), page("stage", "App frame and sign-in",
  `<meta name="claude:search" content="Clickable mock-up of one shared app frame and sign-in for LeanWise Chat, Time, Inspect, Vision and Quality. Switch the app, the screen, phone or computer, light or dark, Vietnamese or English. Shows the phone header and full-screen menu, the sidebar, the company switcher, sign-in, sign-up and errors. Sample data only.">\n`));
fs.writeFileSync(path.join(DIST, "app.html"), page("app", "LeanWise app"));
for (const f of fs.readdirSync(DIST)) console.log(f, fs.statSync(path.join(DIST, f)).size);

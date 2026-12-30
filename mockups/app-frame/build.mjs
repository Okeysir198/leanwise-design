/* Builds the mock-up into dist/: node mockups/app-frame/build.mjs
   index.html (switches + frames), app.html (one app in a frame), app.js, app.css. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import esbuild from "esbuild";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import { stopWhenHot } from "../../scripts/heat.mjs";

stopWhenHot();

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
if (faces.length !== 3) throw new Error(`expected 3 Geist faces, found ${faces.length}`);
const entry = `@import "tailwindcss" source(none);
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "${at("theme.css")}";
@import "${at("site.css")}";
/* A phone draws no scrollbar beside the page; the 390px frame should not either. */
@media (width < 30rem) { html { scrollbar-width: none; } }
@utility headline {
  font-weight: 650;
  letter-spacing: -0.03em;
  text-wrap: balance;
}
@source "${HERE}/src";
@source "${at("registry/blocks")}";
@source "${at("preview/src/ui")}";
`;
const css = (await postcss([tailwind()]).process(entry, { from: path.join(HERE, "entry.css") })).css;
fs.writeFileSync(path.join(DIST, "app.css"), faces.join("\n") + "\n" + css);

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
  `<meta name="claude:search" content="Clickable mock-up of one shared app frame and sign-in for LeanWise Chat, Time, Inspect, Vision and Quality. Switch the app, the screen, phone or computer, light or dark, Vietnamese or English. Shows the phone header and full-screen menu, the sidebar, the account menu, reports, sign-in, sign-up and errors. Sample data only.">\n`));
fs.writeFileSync(path.join(DIST, "app.html"), page("app", "LeanWise app"));
for (const f of fs.readdirSync(DIST)) console.log(f, fs.statSync(path.join(DIST, f)).size);

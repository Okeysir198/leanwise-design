import fs from "node:fs";
import path from "node:path";
import esbuild from "esbuild";
import { ROOT } from "./_root.mjs";

const cache = new Map();

/** Bundle a shipped block with esbuild (once per file) and render one export with react-dom/server. */
export const renderBlock = (file, name, props) => renderTree(file, (M, h) => h(M[name], props));

/** Render a tree built from every export of a shipped block: `build(module, createElement)`. */
export async function renderTree(file, build) {
  if (!cache.has(file)) cache.set(file, bundle(file));
  return (await cache.get(file))(build);
}

async function bundle(file) {
  const entry = `import * as M from "./${file}";
        import { createElement } from "react";
        import { renderToStaticMarkup } from "react-dom/server";
        export default (build) => renderToStaticMarkup(build(M, createElement));`;
  const out = await esbuild.build({
    stdin: {
      contents: entry,
      resolveDir: ROOT,
      loader: "tsx",
    },
    alias: {
      "@/lib/utils": path.join(ROOT, "preview/src/lib/utils.ts"),
      "@/components/ui": path.join(ROOT, "preview/src/ui"),
      "@/hooks": path.join(ROOT, "preview/src/hooks"),
      "@leanwise/design/hooks": path.join(ROOT, "hooks.js"),
    },
    bundle: true, write: false, format: "esm", platform: "node", jsx: "automatic",
    external: ["react", "react-dom", "react-dom/server", "clsx", "tailwind-merge", "lucide-react", "radix-ui", "class-variance-authority"],
  });
  const tmp = path.join(ROOT, "node_modules", `.render-${process.pid}-${path.basename(file, ".tsx")}.mjs`);
  fs.writeFileSync(tmp, out.outputFiles[0].text);
  try {
    return (await import(tmp)).default;
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

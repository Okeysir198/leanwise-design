/* Opens every template in the browser: the runtime shows a component's crash as a box on the
   page, which no static check sees. Templates load over http only, so without LW_CARDS_URL a
   server for the repo runs as long as the check. Returns { problems, checked }. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

import { readTemplates } from "./bundle.mjs";

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };
const CRASH = ".sc-placeholder-error, .sc-logic-error";

async function serve(ROOT) {
  const server = http.createServer((req, res) => {
    const file = path.join(ROOT, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": MIME[path.extname(file)] ?? "application/octet-stream" }).end(fs.readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

export async function renderTemplates(ROOT, page) {
  const problems = [];
  let checked = 0;
  const own = process.env.LW_CARDS_URL ? null : await serve(ROOT);
  const base = own?.url ?? process.env.LW_CARDS_URL.replace(/\/$/, "");
  try {
    for (const { entryPath } of readTemplates(ROOT)) {
      checked++;
      await page.goto(`${base}/${entryPath}`, { waitUntil: "load" });
      const seen = await page.waitForFunction((crash) => {
        const box = document.querySelector(crash);
        return box ? `crashed: ${box.textContent.trim()}` : document.querySelector("main")?.querySelector("[data-slot]") ? "ok" : false;
      }, CRASH, { timeout: 8000 }).then((h) => h.jsonValue(), () => "rendered no component within 8 s");
      /* A crash box can follow the first component by a frame. */
      await page.waitForTimeout(200);
      const late = await page.evaluate((crash) => document.querySelector(crash)?.textContent.trim(), CRASH);
      if (seen !== "ok" || late) problems.push(`${entryPath} ${seen === "ok" ? `crashed: ${late}` : seen}`);
    }
  } finally {
    own?.close();
  }
  return { problems, checked };
}

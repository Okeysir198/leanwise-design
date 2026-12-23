import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { renderBlock } from "./_render.mjs";

const count = (html, re) => (html.match(re) ?? []).length;

test("hex-board: one image with a name, a cell per item, and a mark on each state that is not done", async () => {
  const tones = ["done", "wait", "alert", "empty"];
  const html = await renderBlock("registry/blocks/hex-board.tsx", "HexBoard", { cells: tones.map((tone) => ({ tone })), rows: 2, label: "4 lots", caption: "One cell is one lot" });
  assert.match(html, /<svg[^>]*role="img"[^>]*aria-label="4 lots"/);
  assert.equal(count(html, /data-cell="/g), 4);
  assert.equal(count(html, /<circle/g), 1, "a waiting cell has a dot");
  assert.equal(count(html, /M-7-7 7 7/g), 1, "an alert has a cross");
  assert.match(html, /motion-reduce:animate-none/);
});

test("hex-mark: its hexagon keeps its size inside a stock control that sizes every svg", async () => {
  const html = await renderBlock("registry/blocks/hex-board.tsx", "HexMark", { children: "MH" });
  assert.match(html, /data-hex=""[^>]*class="[^"]*size-full!/);
});

test("timeline: the current step alone is aria-current, and the line is dashed after it", async () => {
  const html = await renderBlock("registry/blocks/timeline.tsx", "Timeline", {
    items: [{ title: "A" }, { title: "B" }, { title: "C", state: "now" }, { title: "D", state: "next" }], stateLabels: { now: "current" },
  });
  assert.equal(count(html, /aria-current="step"/g), 1);
  assert.match(html, /data-state="now" aria-current="step"/);
  assert.equal(count(html, /border-primary/g), 2);
  assert.equal(count(html, /border-dashed/g), 1);
  assert.match(html, /<span class="sr-only">, current<\/span>/);
});

test("timeline: a history of things that happened has no dashed line, a late one included", async () => {
  const html = await renderBlock("registry/blocks/timeline.tsx", "Timeline", { items: [{ title: "C", state: "now" }, { title: "B", state: "late" }, { title: "A" }] });
  assert.equal(count(html, /border-dashed/g), 0);
  assert.equal(count(html, /border-primary/g), 2);
});

test("password-input: hidden at first, and the button says what a press does", async () => {
  const html = await renderBlock("registry/blocks/password-input.tsx", "PasswordInput", { id: "p", showLabel: "Hiện mật khẩu" });
  assert.match(html, /<input[^>]*type="password"/);
  assert.match(html, /<button[^>]*type="button"[^>]*aria-label="Hiện mật khẩu"|<button[^>]*aria-label="Hiện mật khẩu"[^>]*type="button"/);
  assert.match(html, /autoComplete="current-password"/i);
});

test("app-shell: navy is scoped inside the sidebar too, where a phone's sheet keeps it", async () => {
  const src = fs.readFileSync(new URL("../registry/blocks/app-shell.tsx", import.meta.url), "utf8");
  assert.match(src, /<div className=\{cn\("flex size-full min-h-0 flex-col", tone === "navy" && "dark bg-sidebar/);
});

test("login-card: alone it is one card; with aside the brand side is dark and there is no card", async () => {
  const props = { title: "Sign in", children: "form", footer: "Privacy", corner: "EN" };
  const alone = await renderBlock("registry/blocks/login-card.tsx", "LoginCard", props);
  assert.match(alone, /data-slot="card"/);
  const plain = await renderBlock("registry/blocks/login-card.tsx", "LoginCard", { title: "Sign in", children: "form" });
  assert.match(plain, /data-slot="login-card" class="[^"]*p-6 md:p-10/, "a call-site padding must replace the page's own");
  const split = await renderBlock("registry/blocks/login-card.tsx", "LoginCard", { ...props, aside: "brand" });
  assert.match(split, /data-slot="login-aside" class="dark /);
  assert.ok(!split.includes('data-slot="card"'));
  for (const html of [alone, split]) assert.match(html, /<footer[^>]*>Privacy/);
});

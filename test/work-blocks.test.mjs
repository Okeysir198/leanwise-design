import { test } from "node:test";
import assert from "node:assert/strict";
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

test("login-card: alone it is one card; with aside there is no card, and light stays light", async () => {
  const props = { title: "Sign in", children: "form", footer: "Privacy", corner: "EN" };
  const alone = await renderBlock("registry/blocks/login-card.tsx", "LoginCard", props);
  assert.match(alone, /data-slot="card"/);
  const plain = await renderBlock("registry/blocks/login-card.tsx", "LoginCard", { title: "Sign in", children: "form" });
  assert.match(plain, /data-slot="login-card" class="[^"]*p-6 md:p-10/, "a call-site padding must replace the page's own");
  const split = await renderBlock("registry/blocks/login-card.tsx", "LoginCard", { ...props, aside: "brand" });
  assert.ok(!/data-slot="login-aside" class="([^"]* )?dark[ "]/.test(split));
  assert.ok(!split.includes('data-slot="card"'));
  for (const html of [alone, split]) assert.match(html, /<footer[^>]*>(<div[^>]*>)?Privacy/);
});

test("work-panel: the counts are those of its cells, in the legend and in the board's name", async () => {
  const cells = ["done", "done", "wait"].map((tone) => ({ tone }));
  const html = await renderBlock("registry/blocks/work-panel.tsx", "WorkPanel", { title: "1 waits", cells, states: { done: "Passed", wait: "Waiting" }, label: "Lots" });
  assert.match(html, /aria-label="Lots: Passed 2, Waiting 1"/);
  assert.ok(!/data-slot="work-panel" class="[^"]*(^|\s|")dark[ "]/.test(html), "light stays light");
});

test("code-input: as many sides are drawn as digits typed; a wrong code says so to the field", async () => {
  const html = await renderBlock("registry/blocks/code-input.tsx", "CodeInput", { value: "481", onChange() {} });
  assert.equal(count(html, /stroke-dashoffset="0"/g), 3);
  assert.ok(!html.includes('aria-invalid="true"'));
  assert.match(await renderBlock("registry/blocks/code-input.tsx", "CodeInput", { value: "", onChange() {}, invalid: true }), /<input[^>]*aria-invalid="true"/);
});

test("app-header: the menu is a native <details> with every page, the current one marked", async () => {
  const html = await renderBlock("registry/blocks/app-header.tsx", "AppHeader", { brand: "B", items: [{ title: "Home", href: "/", current: true }, { title: "People", href: "/people" }] });
  assert.match(html, /<details[^>]*class="lw-site-menu"/);
  assert.equal(count(html, /<a /g), 2);
  assert.equal(count(html, /aria-current="page"/g), 1);
});

test("company-switcher: inline it names the company and stays closed until pressed", async () => {
  const companies = [{ id: "a", name: "Alpha", short: "AL" }, { id: "b", name: "Beta", short: "BE" }];
  const html = await renderBlock("registry/blocks/company-switcher.tsx", "CompanySwitcher", { companies, value: "a", onSelect() {}, inline: true });
  assert.match(html, /aria-expanded="false" aria-label="Company: Alpha. Switch"/);
  assert.ok(!html.includes("Beta"));
  const lost = await renderBlock("registry/blocks/company-switcher.tsx", "CompanySwitcher", { companies, value: "gone", onSelect() {}, inline: true });
  assert.match(lost, /aria-label="Choose a company"/, "a lost company must not take the switcher away");
});

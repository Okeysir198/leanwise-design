import { test } from "node:test";
import assert from "node:assert/strict";
import { read } from "./_root.mjs";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import esbuild from "esbuild";
import { ROOT } from "./_root.mjs";
import { createElement, __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE } from "react";
import { renderBlock, renderTree } from "./_render.mjs";

const count = (html, re) => (html.match(re) ?? []).length;

test("hex-board: one image with a name, a cell per item, and a mark on each state that is not done", async () => {
  const tones = ["done", "wait", "alert", "empty"];
  const html = await renderBlock("registry/blocks/hex-board.tsx", "HexBoard", { cells: tones.map((tone) => ({ tone })), rows: 2, label: "4 lots", caption: "One cell is one lot" });
  assert.match(html, /<svg[^>]*role="img"[^>]*aria-label="4 lots"/);
  assert.equal(count(html, /data-cell="/g), 4);
  assert.equal(count(html, /<circle/g), 1, "a waiting cell has a dot");
  assert.equal(count(html, /M-7-7 7 7/g), 1, "an alert has a cross");
  assert.match(html, /motion-reduce:animate-none/);
  assert.ok(!/gradient/i.test(html), "every cell is one flat colour");
});

test("honeycomb: its mask is one a browser takes: no percentage inside the size of a gradient", () => {
  const masks = [...fs.readFileSync(path.join(ROOT, "theme.css"), "utf8").matchAll(/mask-image: ([^\n]*);/g)].map((m) => m[1]);
  assert.equal(masks.length, 1);
  for (const m of masks) {
    assert.equal(count(m, /radial-gradient\(/g), 2);
    assert.ok(!/min\([^)]*%/.test(m), "CSS drops the whole mask, and the page is tinted instead");
  }
});

test("the solid surface in forced colours: its hexagons and logo take the system's colours", () => {
  const at = (file, re) => fs.readFileSync(path.join(ROOT, file), "utf8").match(re)?.[0] ?? "";
  const panel = at("theme.css", /@utility bg-panel \{[^]*?\n\}/);
  assert.match(panel, /forced-colors: active[^]*--primary: CanvasText[^]*--hex-done: CanvasText[^]*--hex-done-ink: Canvas[^]*--hex-alert-ink: Canvas/);
  const rule = ".bg-panel .lw-site-brand:not(.dark *)";
  assert.ok(at("marketing.css", /@media \(forced-colors: active\) \{ \.bg-panel[^\n]*/).includes(`${rule} { filter: none; }`), "the reset needs the same weight as the rule it undoes");
});

test("hex-mark: a failed one keeps a dark icon on the solid surface, like the board's cross", async () => {
  const html = await renderBlock("registry/blocks/hex-board.tsx", "HexMark", { tone: "alert", children: "x" });
  assert.match(html, /text-\(--hex-alert-ink,var\(--background\)\)/);
});

test("state-view: a page that holds nothing else is marked for the honeycomb, a view inside a card is not", async () => {
  const at = (props) => renderBlock("registry/blocks/state-view.tsx", "StateView", { state: "empty", ...props });
  assert.match(await at({ page: true }), /data-page="true"/);
  assert.ok(!(await at({})).includes("data-page"));
});

test("state-view: an error can be tried again, and every word can be the app's", async () => {
  const at = (props) => renderBlock("registry/blocks/state-view.tsx", "StateView", { onRetry() {}, ...props });
  assert.match(await at({ state: "error" }), /<button[^>]*type="button"[^>]*><svg[^>]*data-icon="inline-start"[^]*<\/svg>Try again<\/button>/);
  const texts = { empty: "Chưa có gì", loading: "Đang tải", error: "Có lỗi", retry: "Thử lại" };
  const html = await at({ state: "error", texts, action: "OWN-ACTION" });
  assert.match(html, /Có lỗi[^]*Thử lại<\/button>[^]*OWN-ACTION/);
  for (const state of ["empty", "loading"]) {
    const other = await at({ state, texts });
    assert.ok(other.includes(texts[state]) && !other.includes("<button"), `${state}: its title, and nothing to try again`);
  }
  assert.match(await at({ state: "error", texts, title: "No network" }), /No network/);
  const loading = await at({ state: "loading", texts });
  assert.ok(loading.includes('data-slot="spinner"') && !loading.includes("Loading"), "the spinner beside the app's words says nothing in English");
  assert.ok(!(await at({ state: "error", onRetry: undefined })).includes("<button"));
  assert.match(await at({ state: "offline" }), /role="status"[^]*lucide-wifi-off[^]*No connection[^]*Try again<\/button>/);
  const denied = await at({ state: "denied" });
  assert.match(denied, /lucide-lock[^]*No access/);
  assert.ok(!denied.includes("<button"), "trying again gives no access");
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

test("timeline: up to four milestones stay side by side on a phone, more become a column there; the current step is the one solid mark", async () => {
  const at = (n, props) => renderBlock("registry/blocks/timeline.tsx", "Timeline", { items: Array.from({ length: n }, (_, i) => ({ title: `S${i}`, state: i === 1 ? "now" : i > 1 ? "next" : "done" })), ...props });
  const list = (html) => html.match(/data-slot="timeline" class="([^"]*)"/)[1].split(" ");
  const four = await at(4, { milestones: true });
  assert.ok(list(four).includes("grid"));
  const six = list(await at(6, { milestones: true }));
  assert.ok(six.includes("md:grid") && !six.includes("grid"));
  assert.ok(!list(await at(4, {})).some((c) => /grid/.test(c)), "a history is a column");
  assert.equal(count(four, /bg-\(--hex-done/g), 1);
});

test("password-input: hidden at first, and the button says what a press does", async () => {
  const html = await renderBlock("registry/blocks/password-input.tsx", "PasswordInput", { id: "p", showLabel: "Hiện mật khẩu" });
  assert.match(html, /<input[^>]*type="password"/);
  assert.match(html, /<button[^>]*type="button"[^>]*aria-label="Hiện mật khẩu"|<button[^>]*aria-label="Hiện mật khẩu"[^>]*type="button"/);
  assert.match(html, /autoComplete="current-password"/i);
  assert.match(html, /<span role="status" class="sr-only"><\/span>/, "the place of the Caps Lock line is there before it speaks, and takes no room");
});

test("login-card: alone it is one card; with aside there is no card, and light stays light", async () => {
  const props = { title: "Sign in", children: "form", footer: "Privacy", corner: "EN" };
  const alone = await renderBlock("registry/blocks/login-card.tsx", "LoginCard", props);
  assert.match(alone, /data-slot="card"/);
  const plain = await renderBlock("registry/blocks/login-card.tsx", "LoginCard", { title: "Sign in", children: "form" });
  assert.match(plain, /data-slot="login-card" class="[^"]*p-6 md:p-10/, "a call-site padding must replace the page's own");
  const split = await renderBlock("registry/blocks/login-card.tsx", "LoginCard", { ...props, aside: "brand" });
  for (const html of [alone, plain, split]) {
    assert.match(html, /class="[^"]*bg-background honeycomb/, "both shapes stand on the page's own ground");
    assert.match(html, /class="[^"]*text-3xl[^"]*"[^>]*>Sign in</, "the title has one size in both shapes");
  }
  assert.ok(!/data-slot="login-aside" class="([^"]* )?dark[ "]/.test(split));
  assert.ok(!split.includes('data-slot="card"'));
  assert.match(split, /data-slot="login-aside" class="bg-panel text-panel-foreground/);
  assert.match(split, /class="[^"]*honeycomb/, "the form side has the light honeycomb");
  for (const html of [alone, split]) assert.match(html, /<footer[^>]*>(<div[^>]*>)?Privacy/);
});

test("work-panel: the counts are those of its cells, in the legend and in the board's name", async () => {
  const cells = ["done", "done", "wait"].map((tone) => ({ tone }));
  const html = await renderBlock("registry/blocks/work-panel.tsx", "WorkPanel", { title: "1 waits", cells, states: { done: "Passed", wait: "Waiting" }, label: "Lots" });
  assert.match(html, /aria-label="Lots: Passed 2, Waiting 1"/);
  assert.match(html, /data-slot="work-panel" class="bg-panel text-panel-foreground/);
  for (const [part, cls] of [[/<div class="([^"]*items-start[^"]*)"/, "max-md:items-center"], [/data-slot="hex-board" class="([^"]*)"/, "max-md:items-center"], [/data-slot="hex-legend" class="([^"]*lg:hidden)"/, "auto-cols-fr"]])
    assert.ok([...html.matchAll(new RegExp(part, "g"))].some((m) => m[1].includes(cls)), `${cls}: a part is not centred on a phone`);
});

test("hex-legend: every state has its own mark, a done one too", async () => {
  const html = await renderBlock("registry/blocks/hex-board.tsx", "HexLegend", { items: ["done", "wait", "alert"].map((tone) => ({ tone, label: tone, value: 1 })) });
  const marks = html.match(/<svg.*?<\/svg>/g).map((svg) => svg.replace(/<svg[^>]*><path[^>]*>(<\/path>)?/, "").replace("</svg>", ""));
  assert.equal(marks.length, 3);
  assert.ok(marks.every(Boolean) && new Set(marks).size === 3, marks.join("\n"));
});

test("code-input: as many sides are drawn as digits typed; a wrong code says so to the field", async () => {
  const html = await renderBlock("registry/blocks/code-input.tsx", "CodeInput", { value: "481", onChange() {} });
  assert.equal(count(html, /stroke-dashoffset="0"/g), 3);
  assert.ok(!html.includes('aria-invalid="true"'));
  assert.match(await renderBlock("registry/blocks/code-input.tsx", "CodeInput", { value: "", onChange() {}, invalid: true }), /<input[^>]*aria-invalid="true"/);
  const empty = await renderBlock("registry/blocks/code-input.tsx", "CodeInput", { value: "", onChange() {}, invalid: true });
  assert.equal(count(empty, /stroke-destructive\/40/g), 1, "the see-through outline is one path, so its corners do not overlap");
  const wrong = await renderBlock("registry/blocks/code-input.tsx", "CodeInput", { value: "481205", onChange() {}, invalid: true });
  assert.equal(count(wrong, /stroke-dashoffset="0"[^>]*stroke-destructive-bright/g), 6, "every typed side is red");
  assert.ok(!wrong.includes("stroke-primary"), "no cyan around a red cross");
});

test("app-header: the menu is a native <details> with every page, the current one marked", async () => {
  const html = await renderBlock("registry/blocks/app-header.tsx", "AppHeader", { brand: "B", items: [{ title: "Home", href: "/", current: true }, { title: "People", href: "/people" }] });
  assert.match(html, /<details[^>]*class="lw-site-menu"/);
  assert.equal(count(html, /<a /g), 2);
  assert.equal(count(html, /aria-current="page"/g), 1);
  assert.match(html, /<header[^>]*class="[^"]*not-has-\[:focus-visible,details\[open\]\]:data-away:-translate-y-full/, "the bar must not step aside with its menu open");
});

test("a phone has one menu: in the bottom nav, and then none in the header", async () => {
  const bare = await renderBlock("registry/blocks/app-header.tsx", "AppHeader", { brand: "B", title: "People" });
  assert.ok(!bare.includes("<details"), "a header without items keeps a menu button");
  const at = (current) => renderTree("registry/blocks/bottom-nav-menu.tsx", (M) => createElement(M.BottomNavMenu, { items: [{ title: "People", href: "/people", current }] }));
  assert.match(await at(true), /<button[^>]*aria-current="true"[^>]*>/);
  assert.ok(!(await at(false)).includes("aria-current"), "the entry is marked though none of its pages is open");
  const nav = await renderBlock("registry/blocks/bottom-nav.tsx", "BottomNav", { items: [{ title: "Home", href: "/", icon: "svg" }], menu: "MENU" });
  assert.match(nav, /<li class="[^"]*md:hidden[^"]*">MENU<\/li><\/ul>/, "the menu is not the last entry, or shows on a wide screen");
  const row = await renderBlock("registry/blocks/bottom-nav.tsx", "BottomNav", { row: true, items: [], menu: "MENU" });
  assert.ok(!/<li class="[^"]*md:hidden[^"]*">MENU/.test(row), "the row of a wide screen loses the only menu");
});

test("app-header: the bar stays away when Safari springs back at the foot, and returns on a move up", async () => {
  let stepAside;
  await renderTree("registry/blocks/app-header.tsx", (M) => { stepAside = M.stepAside; return null; });
  const read = (steps, state = [false, 0]) => steps.map(([y, foot]) => (state = stepAside(...state, y, foot))[0]);
  assert.deepEqual(read([[300, 1000], [1000, 1000], [1060, 1000], [1020, 1000], [1000, 1000], [999.5, 1000]]), [true, true, true, true, true, true]);
  assert.deepEqual(read([[1000, 1000], [920, 920], [919.6, 920]]), [true, true, true], "the toolbar hides and the foot moves up");
  assert.deepEqual(read([[1000, 1000], [980, 1000]]), [true, false], "a real move up");
  assert.deepEqual(read([[600, 1000], [500, 1000], [300, 300]]), [true, false, false], "a page that got shorter does not hide it");
  assert.deepEqual(read([[600, 1000], [-40, 1000]]), [true, false], "past the top");
  assert.deepEqual(read([[600, 1000], [596, 1000], [590, 1000]]), [true, true, false], "a slow move up adds up");
});

test("app-header: back takes the place of the brand, and a title is left to the page's own h1", async () => {
  const at = (props) => renderBlock("registry/blocks/app-header.tsx", "AppHeader", { brand: "BRAND", items: [], ...props });
  const back = await at({ title: "Lot 2418", back: { href: "/lots", label: "Lots" } });
  assert.match(back, /<a href="\/lots" aria-label="Lots".*>Lot 2418<\/span>/s);
  assert.ok(!back.includes("BRAND"));
  assert.match(await at({ title: "Reports" }), /BRAND.*<span aria-hidden="true"[^>]*>Reports<\/span>/s);
});

test("company-label: it names the company, and nothing in it can be pressed", async () => {
  const html = await renderBlock("registry/blocks/company-label.tsx", "CompanyLabel", { company: { name: "Alpha", short: "AL" } });
  assert.match(html, />Alpha<\/span>/);
  assert.ok(!/<(button|a) /.test(html));
});

test("user-menu, company-label: a long name or address is cut only in the sidebar row, which opens the whole of it", async () => {
  const user = { name: "Lan", initials: "L", email: "lan@example.com" };
  assert.ok(!(await renderBlock("registry/blocks/user-menu.tsx", "UserLabel", { user })).includes("truncate"));
  assert.ok(!(await renderBlock("registry/blocks/company-label.tsx", "CompanyLabel", { company: { name: "Alpha", short: "AL", detail: "Site 2" } })).includes("truncate"));
  assert.ok(!/truncate/.test(fs.readFileSync(path.join(ROOT, "registry/blocks/user-menu.tsx"), "utf8").replace("[&>span>span]:truncate", "")), "the open menu cuts something");
});

test("stat-card: the trend is hidden from a screen reader, and one value draws none", async () => {
  const props = { label: "Failed", value: "2", change: { children: "3 fewer", direction: "down", tone: "good" } };
  const html = await renderBlock("registry/blocks/stat-card.tsx", "StatCard", { ...props, trend: [5, 5, 2] });
  assert.match(html, /data-slot="stat-trend" aria-hidden="true"[^>]*>.*class="fill-success".*class="stroke-success".*bg-success"/, "the line has the colour of the change");
  assert.ok(!/stat-trend.*currentColor|bg-current/.test(html), "no colour of text paints the line");
  assert.match(html, /text-success-soft-foreground[^>]*>.*3 fewer/);
  assert.ok(!(await renderBlock("registry/blocks/stat-card.tsx", "StatCard", { ...props, trend: [5] })).includes("stat-trend"));
});

test("stat-card: the base of a number stands under it, and nothing without one", async () => {
  const at = (note) => renderBlock("registry/blocks/stat-card.tsx", "StatCard", { label: "Claims", value: 25, unit: "%", note });
  assert.match(await at("3 of 12 lots"), />25<[^]*data-slot="stat-note"[^>]*>3 of 12 lots</);
  assert.ok(!(await at()).includes("stat-note"));
});

test("stat-card: a long number gets smaller until it fits, and another node keeps the full size", async () => {
  const at = (value) => renderBlock("registry/blocks/stat-card.tsx", "StatCard", { label: "Returned", value, unit: "đ" });
  assert.match(await at("98.765.432.100"), /--fit:calc\(\(100cqi - 2 \* var\(--card-spacing\)\) \/ 8\.4\)/);
  assert.match(await at(36), /--fit:calc\([^"]*\/ 1\.2\)/);
  assert.ok(!(await at(createElement("b", null, "36"))).includes("--fit:"));
});

test("hex-gauge: one named image; the outline is drawn as far as the share, never past it", async () => {
  const at = async (value) => (await renderBlock("registry/blocks/stat-card.tsx", "HexGauge", { value, label: "Passed" })).match(/stroke-dashoffset="([^"]+)"/)?.[1];
  assert.equal(await at(75), "0.25");
  assert.equal(await at(140), "0");
  assert.equal(await at(0), undefined);
  assert.match(await renderBlock("registry/blocks/stat-card.tsx", "HexGauge", { value: 75, label: "Passed" }), /role="img" aria-label="Passed"/);
});

test("a block that calls a client hook says so, or a server component cannot render it", () => {
  const dir = path.join(ROOT, "registry/blocks");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".tsx"));
  assert.ok(files.length > 20);
  for (const f of files) {
    const src = fs.readFileSync(path.join(dir, f), "utf8");
    if (/\buse(State|Effect|Ref|Sidebar|Theme)\b *[(<]/.test(src)) assert.match(src, /^"use client"/, f);
  }
});

test("hex-board: a big board arrives as fast as a small one, and an empty one takes no room", async () => {
  const at = (n) => renderBlock("registry/blocks/hex-board.tsx", "HexBoard", { cells: Array.from({ length: n }, () => ({ tone: "done" })), label: "Lots", caption: "Lots" });
  const last = Math.max(...[...(await at(400)).matchAll(/animation-delay:(\d+)ms/g)].map((m) => Number(m[1])));
  assert.ok(last > 0 && last <= 700, `the last cell starts after ${last} ms`);
  assert.ok(!(await at(0)).includes("<svg"));
});

const signIn = (props) => renderBlock("registry/blocks/sign-in-form.tsx", "SignInForm", { onSubmit() {}, ...props });
const input = (html, name) => html.match(new RegExp(`<input[^>]*name="${name}"[^>]*>`))?.[0] ?? "";

test("sign-in-form: with an email only, the field is type email and the button sends a code", async () => {
  const html = await signIn();
  assert.match(input(html, "email"), /type="email"/);
  assert.match(input(html, "email"), /autoComplete="email"/i);
  assert.ok(!html.includes('type="password"'));
  assert.match(html, /<button[^>]*type="submit"[^>]*>Send code</);
  assert.match(html, /<form[^>]*method="post"/, "a submit before the script runs must not put the fields in the address");
});

test("sign-in-form: the button's own icon gives way to the spinner", async () => {
  assert.match(await signIn({ submitIcon: "ICON" }), /type="submit"[^>]*>ICON/);
  assert.ok(!(await signIn({ submitIcon: "ICON", busy: true })).includes("ICON"));
});

test("sign-in-form: email or username is plain text that a phone does not correct, named for a password manager", async () => {
  const html = await signIn({ identifier: "email-or-username", password: true });
  const field = input(html, "username");
  for (const want of ['type="text"', 'inputMode="email"', 'autoCapitalize="none"', 'autoCorrect="off"', 'spellCheck="false"', 'autoComplete="username"']) assert.ok(field.toLowerCase().includes(want.toLowerCase()), `${want} in ${field}`);
  assert.match(input(html, "password"), /type="password"/);
  assert.match(input(html, "password"), /autoComplete="current-password"/i);
  assert.match(html, />Email or username</);
  assert.match(input(await signIn({ password: true }), "email"), /autoComplete="username"/i);
});

test("sign-in-form: no providers, no buttons for them and no line; a provider is a link or a button", async () => {
  const none = await signIn();
  assert.ok(!none.includes("field-separator"));
  assert.equal(count(none, /<button/g), 1);
  const both = await signIn({ providers: [{ label: "Continue with A", href: "/auth/a" }, { label: "Continue with B", onClick() {} }] });
  assert.ok(both.includes("field-separator"));
  assert.match(both, /<a [^>]*href="\/auth\/a"[^>]*>.*Continue with A/);
  assert.match(both, /<button[^>]*type="button"[^>]*>.*Continue with B/);
});

test("sign-in-form: while the request runs, no link leads away from it", async () => {
  const props = { providers: [{ label: "Continue with A", href: "/auth/a" }], link: { label: "Get a code", href: "/code" } };
  assert.equal(count(await signIn(props), /<a [^>]*href=/g), 2);
  const busy = await signIn({ ...props, busy: true });
  assert.equal(count(busy, /<a [^>]*aria-disabled="true"/g), 2);
  assert.equal(count(busy, /<a [^>]*href=/g), 2, "the browser reads the address after the press that made the form busy");
});

test("sign-in-form: a press on a link is stopped only while the form is busy, and the app gets the event", async () => {
  let Action;
  await renderTree("registry/blocks/sign-in-form.tsx", (M) => { Action = M.SignInAction; return null; });
  const press = (disabled) => {
    const seen = [], event = { prevented: false, preventDefault() { this.prevented = true; } };
    Action({ action: { label: "A", href: "/auth/a", onClick: (e) => seen.push(e) }, variant: "outline", className: "", disabled }).props.onClick(event);
    return [event.prevented, seen.length === 1 && seen[0] === event];
  };
  assert.deepEqual(press(false), [false, true]);
  assert.deepEqual(press(true), [true, false]);
});

test("app-shell: with a phone header the shell's own header gives way below md; without one it stays", async () => {
  const at = (props) => renderBlock("registry/blocks/app-shell.tsx", "AppShell", { nav: [], breadcrumb: "Home", ...props });
  const both = await at({ phoneHeader: "PHONE" });
  assert.match(both, /<div data-slot="app-shell-phone" class="contents md:hidden">PHONE<\/div><header class="[^"]*max-md:hidden/, "no box around it: a box would end the sticky bar at its own foot");
  for (const none of [undefined, false, ""]) assert.ok(!(await at({ phoneHeader: none })).includes("max-md:hidden"), "no phone header, so the shell keeps its own");
});

test("app-shell: `fill` takes the padding and the page's own height away; no rule of the shell looks at the whole page", async () => {
  const at = (props) => renderBlock("registry/blocks/app-shell.tsx", "AppShell", { nav: [], children: "PAGE", ...props });
  const content = (html) => /<div data-slot="app-shell-content" class="([^"]*)">PAGE/.exec(html)?.[1].split(" ");
  const plain = await at({}), filled = await at({ fill: true });
  assert.ok(content(plain).includes("p-4") && !content(plain).includes("min-h-0"));
  assert.ok(content(filled).includes("min-h-0") && !content(filled).some((c) => /(^|:)(p[xytb]?|gap)-/.test(c)));
  const wrapper = (html) => /<div[^>]*data-slot="sidebar-wrapper"[^>]*>/.exec(html)[0];
  assert.match(wrapper(filled), /\bh-dvh\b/);
  assert.doesNotMatch(wrapper(filled), /min-h-svh/);
  assert.doesNotMatch(wrapper(plain), /data-folded/);
  assert.match(wrapper(await at({ defaultOpen: false })), /data-folded=""/);
  for (const file of ["app-shell", "app-shell-nav"]) assert.doesNotMatch(read(`registry/blocks/${file}.tsx`), /group-has-|\bhas-data-/, `${file}: a :has() around the page restyles it with each element added`);
});

test("sign-in-form: a field error is tied to its field, and busy holds the button", async () => {
  const html = await signIn({ password: true, errors: { password: "Too short." }, busy: true });
  const id = input(html, "password").match(/aria-describedby="([^"]+)"/)?.[1];
  assert.ok(id && html.includes(`id="${id}"`), "the message has the id the field points to");
  assert.match(input(html, "password"), /aria-invalid="true"/);
  assert.ok(!input(html, "email").includes('aria-invalid="true"'));
  assert.match(html, /<button[^>]*type="submit"[^>]*disabled=""[^>]*>.*data-slot="spinner"|<button[^>]*disabled=""[^>]*type="submit"[^>]*>.*data-slot="spinner"/);
});

test("info-card: every part has its place, and a card without a last line draws none", async () => {
  const at = (props) => renderBlock("registry/blocks/info-card.tsx", "InfoCard", { title: "Lot 1", ...props });
  const html = await at({ icon: "i", description: "Line 3", badge: "BADGE", info: "INFO", actions: "SAVE", children: "BODY" });
  const order = ["Lot 1", "Line 3", 'data-slot="card-action"', "BADGE", "BODY", "INFO", "SAVE"].map((x) => html.indexOf(x));
  assert.ok(order.every((n, i) => n > (order[i - 1] ?? -1)), String(order));
  const bare = await at({ icon: false, badge: null, info: undefined, actions: false, children: false });
  for (const slot of ["info-card-foot", "card-action", "hex-mark"]) assert.ok(!bare.includes(`data-slot="${slot}"`), slot);
});

test("info-card: with href the title's one link covers the card, and a button lies above it", async () => {
  const at = (props) => renderBlock("registry/blocks/info-card.tsx", "InfoCard", { title: "Lot 1", href: "#lot", as: "h2", ...props });
  const html = await at({ actions: "SAVE" });
  assert.equal(html.match(/<a /g).length, 1);
  assert.match(html, /data-slot="card"[^>]*class="[^"]*hover:bg-row-hover/);
  assert.doesNotMatch(await at({ href: undefined }), /hover:bg-row-hover/);
  assert.match(html, /<h2><a href="#lot"[^>]*class="[^"]*after:absolute after:inset-0[^"]*"[^>]*>Lot 1<\/a><\/h2>/);
  assert.match(html, /class="relative z-10[^"]*">SAVE/);
  assert.match(html, /data-slot="card-header" class="[^"]*\[container-type:normal\]!/, "a container between the Card and the link holds its overlay in older browsers");
  assert.ok(!html.includes("lucide-arrow-right") && (await at({})).includes("lucide-arrow-right"), "the arrow stands only where no button does");
});

test("stat-card: the change stands at the top right of a wide card and under the number of a narrow one", async () => {
  const html = await renderBlock("registry/blocks/stat-card.tsx", "StatCard", { label: "Failed", value: "2", change: { children: "3 fewer", tone: "good" } });
  const tag = html.match(/<span data-slot="stat-change"[^>]*>/)[0];
  for (const c of ["order-2", "@min-[16rem]/stat:order-none", "bg-success-soft"]) assert.ok(tag.includes(c), c);
});

test("app-shell: every nav item goes through the app's own link, with its address, state and the menu button's look", async () => {
  const nav = [{ items: [{ title: "Studies", url: "/studies", isActive: true }] }, { label: "More", items: [{ title: "Users", url: "/users" }] }];
  const html = await renderTree("registry/blocks/app-shell.tsx", (M, h) => h(M.AppShell, { nav, linkAs: ({ href, ...rest }) => h("a", { "data-router": "", href, ...rest }) }));
  const links = html.match(/<a data-router=""[^>]*>/g);
  assert.equal(links.length, 2);
  assert.match(links[0], /href="\/studies"/);
  assert.match(links[0], /aria-current="page"/);
  for (const link of links) assert.match(link, /data-slot="sidebar-menu-button"/);
  assert.equal((html.match(/<a /g)).length, 2, "no plain link beside them");
  assert.match(html, /data-slot="sidebar-inset"[^>]*class="[^"]*min-w-0/);
});

test("app-shell: a press on any link of the sidebar closes the phone's sheet and the tablet's menu, and the shell itself needs no client", async () => {
  const built = await esbuild.build({
    entryPoints: [path.join(ROOT, "registry/blocks/app-shell-nav.tsx")], bundle: true, write: false, format: "cjs", platform: "node", jsx: "automatic", external: ["react", "react/jsx-runtime"],
    alias: { "@/lib/utils": path.join(ROOT, "preview/src/lib/utils.ts") },
    plugins: [{ name: "sidebar", setup(b) {
      b.onResolve({ filter: /ui\/sidebar$/ }, () => ({ path: "sidebar", namespace: "stub" }));
      b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: "export const calls = globalThis.__sheet = []; export const SidebarProvider = 'div'; export const useSidebar = () => ({ setOpenMobile: (open) => calls.push(open) })" }));
    } }],
  });
  const module = { exports: {} };
  new Function("module", "exports", "require", built.outputFiles[0].text)(module, module.exports, createRequire(import.meta.url));
  const { props } = module.exports.AppShellLinks({ onGo: () => globalThis.__sheet.push("tablet"), children: null });
  /* An element inside a link of the sidebar, one inside a link of the page, one inside no link. */
  const press = (link) => { globalThis.__sheet.length = 0; props.onClick({ target: { closest: () => link } }); return [...globalThis.__sheet]; };
  assert.deepEqual(press({ closest: () => null }), [false, "tablet"]);
  assert.deepEqual(press({ closest: (s) => (s === '[data-slot="sidebar-inset"]' ? {} : null) }), []);
  assert.deepEqual(press(null), []);
  const shell = fs.readFileSync(path.join(ROOT, "registry/blocks/app-shell.tsx"), "utf8");
  assert.ok(!/use client|useSidebar|onClick/.test(shell), "a server component cannot hold these");
  assert.match(shell, /at=\{at \?\? /, "an app whose pages share one nav item names the address itself");
});

test("app-shell: the fold button and the sidebar's edge take the app's own words", async () => {
  const html = await renderBlock("registry/blocks/app-shell.tsx", "AppShell", { nav: [], toggleLabel: "Thu gọn menu" });
  for (const slot of ["sidebar-trigger", "sidebar-rail"]) {
    const tag = html.match(new RegExp(`<button[^>]*data-slot="${slot}"[^>]*>`))[0];
    assert.match(tag, /aria-label="Thu gọn menu"/);
    assert.doesNotMatch(tag, /Toggle/);
  }
});

test("login-card: a notice is centred in both shapes, and none leaves no gap", async () => {
  const at = (props) => renderBlock("registry/blocks/login-card.tsx", "LoginCard", { title: "Sign in", children: "FORM", ...props });
  for (const aside of [undefined, "brand"]) {
    assert.match(await at({ aside, notice: "NOTE" }), /<div class="[^"]*alert\]\]:text-center[^"]*">NOTE<\/div>FORM/);
    assert.match(await at({ aside, notice: false }), /gap-4">FORM/);
  }
});

const PEOPLE = [{ id: "1", name: "Lan", email: "lan@example.com", role: "admin", you: true }, { id: "2", name: "Bao", email: "bao@example.com", role: "member" }, { id: "3", email: "dung@example.com", role: "member", waiting: true }];
const ROLES = [{ id: "admin", label: "Admin" }, { id: "member", label: "Member" }];

test("people-list: your own row has nothing to press, an invited one only its withdrawal", async () => {
  const html = await renderBlock("registry/blocks/people-list.tsx", "PeopleList", { title: "People", people: PEOPLE, roles: ROLES, onRemove() {}, texts: { withdraw: "Thu hồi", roleOf: (n) => `Vai trò của ${n}` } });
  const [you, other, invited] = html.split('role="listitem"').slice(1);
  assert.ok(!/<button|<select/.test(you), "the last admin could step down");
  assert.match(other, /<select[^>]*aria-label="Vai trò của Bao"/);
  assert.match(other, /Remove<\/button>/);
  assert.ok(!/<select/.test(invited));
  assert.match(invited, /Thu hồi<\/button>/);
  assert.match(invited, />Invited</);
  assert.doesNotMatch(invited, /Send again/, "no button without onResend");
  const again = await renderBlock("registry/blocks/people-list.tsx", "PeopleList", { title: "People", people: [{ ...PEOPLE[2], state: "Expired", ended: true, detail: "Until 20 December" }], roles: ROLES, onResend() {} });
  assert.match(again, />Expired</);
  assert.match(again, /Until 20 December/);
  assert.match(again, /Send again<\/button>/);
});

test("company-settings: the customer number is shown when set, and is never a field", async () => {
  const at = (company) => renderBlock("registry/blocks/company-settings.tsx", "CompanySettings", { company: { name: "Minh Hoa", ...company } });
  const html = await at({ customerNo: "LW-00184" });
  assert.match(html, /<dd[^>]*>LW-00184<\/dd>/);
  assert.equal(count(html, /<input/g), 2);
  assert.doesNotMatch(await at({}), /customer number/);
});

const people = (list, props) => renderBlock("registry/blocks/people-list.tsx", "PeopleList", { title: "People", people: list, roles: ROLES, onRemove() {}, onInvite() {}, ...props });

test("people-list: a person without a name shows the role once, an invited one under the address", async () => {
  const bare = { id: "7", email: "ha@example.com", role: "member" };
  assert.doesNotMatch(await people([bare]), /data-slot="item-description"/);
  assert.doesNotMatch(await people([{ ...bare, you: true }]), /data-slot="item-description"/);
  assert.match(await people([{ ...bare, waiting: true }]), /data-slot="item-description"[^>]*>Member</);
});

test("people-list: any person can carry a status, in its own colour", async () => {
  const at = (status) => people([{ ...PEOPLE[1], status }]);
  assert.match(await at({ label: "Not invited" }), /data-slot="badge" data-variant="outline"[^>]*>Not invited</);
  assert.match(await at({ label: "Expires today", tone: "warning" }), /data-slot="badge"[^>]*bg-warning-soft[^>]*>Expires today</);
  assert.equal(count(await people([{ ...PEOPLE[2], status: { label: "Letter failed", tone: "destructive" } }]), /data-slot="badge"/g), 1, "one badge, also on an invitation");
});

test("people-list: the app adds to a row, beside Invite and to an empty list, and leaves Remove out", async () => {
  const rowActions = (p) => (p.you ? null : `EDIT-${p.id}`);
  const html = await people(PEOPLE, { rowActions, actions: "OWN-ACTION", onRemove: undefined, empty: "NOBODY" });
  assert.doesNotMatch(html, /Remove<\/button>/);
  assert.doesNotMatch(html, /EDIT-1|NOBODY/);
  assert.match(html, /EDIT-2[^]*EDIT-3/);
  assert.match(html, /OWN-ACTION[^]*Invite<\/button>/, "the first choice stays last");
  assert.match(await people([], { empty: "NOBODY" }), /NOBODY/);
});

test("company-settings: what can't be changed here is text, and with nothing to change there is no Save", async () => {
  const at = (props) => renderBlock("registry/blocks/company-settings.tsx", "CompanySettings", { company: { name: "Minh Hoa", taxCode: "0312345678" }, ...props });
  const name = await at({ readOnly: ["name"], onSave() {} });
  assert.match(name, /<dd[^>]*>Minh Hoa<\/dd>/);
  assert.equal(count(name, /<input/g), 1);
  assert.match(name, /Save<\/button>/);
  const all = await at({ readOnly: true });
  assert.match(all, /<dt[^>]*>Tax code<\/dt><dd[^>]*>0312345678<\/dd>/);
  assert.doesNotMatch(all, /<input|<button|<form/);
  assert.doesNotMatch(await at({ company: { name: "Minh Hoa" }, readOnly: true }), /Tax code/, "an empty one is left out");
});

test("state-view: the compact one is a row inside a card, with the same words and button", async () => {
  const at = (props) => renderBlock("registry/blocks/state-view.tsx", "StateView", { state: "error", compact: true, onRetry() {}, ...props });
  const html = await at({ description: "WHY" });
  assert.match(html, /^<div data-slot="state-view"[^>]*data-state="error"[^>]*role="alert"[^>]*data-compact="true"/);
  assert.match(html, /Something went wrong[^]*WHY[^]*Try again<\/button>/);
  assert.doesNotMatch(html, /data-slot="empty/);
  assert.ok(!(await at({ state: "empty" })).includes("<button"));
});

/* Drops `files` on the real zone and says what the app hears. */
async function drop(files, props) {
  const heard = [];
  let zone;
  await renderTree("registry/blocks/file-upload.tsx", (M, h) => h(function Probe() {
    const el = M.FileUpload({ value: [OLD], onValueChange: (f) => heard.push(["value", ...f.map((x) => x.name)]), onReject: (f, why) => heard.push([why, ...f.map((x) => x.name)]), ...props });
    zone = [el.props.children].flat()[0];
    return el;
  }));
  zone.props.onDrop({ preventDefault() {}, dataTransfer: { files } });
  return heard;
}
const file = (name, type = "", size = 1) => ({ name, type, size });
const OLD = file("old.pdf");

test("file-upload: a drop that brings nothing usable keeps the chosen file", async () => {
  assert.deepEqual(await drop([]), []);
  assert.deepEqual(await drop([file("big.pdf", "", 9)], { maxSize: 5 }), [["size", "big.pdf"]]);
  assert.deepEqual(await drop([file("new.pdf")]), [["value", "new.pdf"]]);
  assert.deepEqual(await drop([file("new.pdf")], { multiple: true }), [["value", "old.pdf", "new.pdf"]]);
});

test("file-upload: a dropped file has to match `accept`, by its ending or its type", async () => {
  const accept = ".XLSX, image/*,application/pdf";
  const files = [file("a.xlsx"), file("b.png", "image/png"), file("c", "application/pdf"), file("d.txt", "text/plain"), file("xlsx")];
  assert.deepEqual(await drop(files, { accept, multiple: true, value: [] }), [["type", "d.txt", "xlsx"], ["value", "a.xlsx", "b.png", "c"]]);
  assert.deepEqual(await drop([file("d.txt")], { accept: "*/*" }), [["value", "d.txt"]]);
  assert.deepEqual(await drop([file("d.txt")], { accept: "" }), [["value", "d.txt"]]);
});

test("file-upload: a kind the browser ignores refuses nothing", async () => {
  for (const accept of ["*", "xlsx"]) assert.deepEqual(await drop([file("a.pdf")], { accept }), [["value", "a.pdf"]], accept);
});

test("file-upload: without the drop zone the button, the hint and the file list stay", async () => {
  const at = (props) => renderBlock("registry/blocks/file-upload.tsx", "FileUpload", { value: [OLD], onValueChange() {}, hint: "HINT", accept: ".pdf", ...props });
  const html = await at({ dropzone: false, browseVariant: "secondary", browseSize: "lg" });
  assert.doesNotMatch(html, /file-upload-dropzone|Drop files here/);
  assert.match(html, /HINT<\/p><div class="ml-auto"><button[^>]*data-variant="secondary"[^>]*data-size="lg"[^>]*>[^]*Browse<\/button><\/div><\/div><input[^>]*type="file"[^>]*accept="\.pdf"[^>]*><div[^>]*data-slot="file-upload-list"[^]*old\.pdf/);
  assert.match(await at({}), /file-upload-dropzone[^]*<button[^>]*data-variant="outline"[^>]*data-size="sm"/);
});

/* The first element in a tree that `is` says yes to; a component in it is not opened. */
const find = (el, is) => (Array.isArray(el) ? el.reduce((hit, e) => hit ?? find(e, is), undefined) : !el?.props ? undefined : is(el) ? el : find(el.props.children, is));
/* Sends the form of the component that `open` makes, filled with `values`. */
async function submit(file, open, values) {
  let form;
  await renderTree(file, (M, h) => h(function Outer() {
    const { type, props } = open(M, h);
    return h(function Inner() {
      const el = type(props);
      form = find(el, (e) => e.type === "form");
      return el;
    });
  }));
  const real = globalThis.FormData;
  globalThis.FormData = class { get(key) { return values[key] ?? null; } };
  try { form.props.onSubmit({ preventDefault() {} }); } finally { globalThis.FormData = real; }
}

test("people-list: who is already here can't be invited, who was never invited can", async () => {
  const heard = [];
  const props = { title: "People", roles: ROLES, people: [PEOPLE[1], { ...PEOPLE[1], id: "9", email: "chau@example.com", invitable: true }], onInvite: ({ email }) => void heard.push(email) };
  for (const email of ["BAO@example.com", "Chau@example.com"])
    await submit("registry/blocks/people-list.tsx", (M) => find(M.PeopleList(props), (e) => e.type.name === "Invite"), { email });
  assert.deepEqual(heard, ["chau@example.com"]);
});

test("people-list: without parts of the app the heading keeps its one line beside Invite", async () => {
  const head = (html) => html.match(/<div class="([^"]*)">People/)[1];
  assert.doesNotMatch(head(await people(PEOPLE)), /flex-wrap/);
  assert.match(head(await people(PEOPLE, { actions: "OWN" })), /flex-wrap/);
});

test("people-list: a long address is shown whole and breaks after its @", async () => {
  const html = await people([{ id: "1", name: "Lan", email: "lan.nguyen@example.com", role: "a" }, { id: "2", email: "ha.le@example.com", role: "a", waiting: true }]);
  for (const part of ["lan.nguyen@<wbr/>example.com", "ha.le@<wbr/>example.com"]) assert.ok(html.includes(part), part);
  assert.doesNotMatch(html, /class="[^"]*\btruncate\b/);
});

test("company-settings: a read-only name goes along as it was given", async () => {
  const heard = [];
  const props = { company: { name: "Minh Hoa", taxCode: "1" }, readOnly: ["name"], unsaved: true, onSave: (v) => void heard.push(v) };
  await submit("registry/blocks/company-settings.tsx", (M, h) => h(M.CompanySettings, props), { taxCode: " 22 " });
  assert.deepEqual(heard, [{ name: "Minh Hoa", taxCode: "22" }]);
});

test("people-list: without onInvite there is no Invite, and the app's own button stands alone", async () => {
  assert.match(await people(PEOPLE), /Invite<\/button>/);
  assert.doesNotMatch(await people(PEOPLE, { actions: "OWN", onInvite: undefined }), /Invite<\/button>/);
});

test("people-list: on an invitation the block's two buttons wrap as one group, after the app's own", async () => {
  const html = await renderBlock("registry/blocks/people-list.tsx", "PeopleList", { title: "People", people: [PEOPLE[2]], roles: ROLES, onResend() {}, rowActions: () => "OWN" });
  const group = /OWN<div class="([^"]*)">(.*?)<\/div>/s.exec(html);
  assert.ok(group, "the app's part, then the group");
  assert.match(group[1], /flex-wrap/);
  assert.match(group[2], /Send again.*Withdraw/s);
});

test("sign-in-form: a provider's mark takes its own room, so a narrow button's label never runs under it", async () => {
  const html = await signIn({ providers: [{ label: "Continue with Microsoft", icon: createElement("svg"), href: "#" }] });
  const cls = /<a data-slot="button"[^>]*class="([^"]*)"/.exec(html)[1];
  assert.doesNotMatch(cls, /absolute/);
  assert.match(cls, /after:w-5/);
});

test("stat-card: a share of a limit is a bar without a second number, in the tone of the card", async () => {
  const at = (props) => renderBlock("registry/blocks/stat-card.tsx", "StatCard", { label: "Credits used", value: "7.200", ...props });
  const html = await at({ meter: 72, tone: "warn" });
  assert.match(html, /data-slot="stat-meter" aria-hidden="true"/, "the number says it; the bar is for the eye");
  assert.match(html, /bg-warning[ "][^>]*style="width:72%"/);
  assert.ok(!html.includes("72%<"), "no second printed percentage");
  assert.match(await at({ meter: 140, tone: "bad" }), /bg-destructive-bright[^>]*style="width:100%"/);
  assert.match(await at({ meter: 30 }), /bg-primary[^>]*style="width:30%"/);
  assert.ok(!(await at({})).includes("stat-meter"));
  assert.match(await at({ meter: 0 / 0 }), /style="width:0%"/, "no limit yet is an empty bar, not a full one");
  assert.match(await at({ trend: [1, 2], tone: "warn" }), /data-slot="stat-trend".*class="stroke-warning-soft-foreground"/, "amber on a card is too faint for a line");
  assert.match(await at({ trend: [1, 2], tone: "warn", change: { children: "2 fewer", tone: "good" } }), /data-slot="stat-trend".*class="stroke-success"/, "the change's own tone leads the trend");
});

test("stat-card: a warning or a bad state colours the number, good news does not", async () => {
  const number = async (tone) => (await renderBlock("registry/blocks/stat-card.tsx", "StatCard", { label: "Credits used", value: "9.400", tone })).match(/<span style="[^"]*" class="([^"]*)">9\.400/)[1];
  assert.match(await number("warn"), /text-warning-soft-foreground/);
  assert.match(await number("bad"), /text-destructive-soft-foreground/);
  for (const tone of ["good", "even", undefined]) assert.doesNotMatch(await number(tone), /soft-foreground/, String(tone));
  const change = await renderBlock("registry/blocks/stat-card.tsx", "StatChange", { children: "near the limit", tone: "warn" });
  assert.match(change, /text-warning-soft-foreground/);
  assert.match(await renderBlock("registry/blocks/stat-card.tsx", "Meter", { value: 80, tone: "warn" }), /bg-warning[ "]/);
});

test("stat-card: a state in words stands in the corner without an arrow, and a note may have lines", async () => {
  const html = await renderBlock("registry/blocks/stat-card.tsx", "StatCard", { label: "Credits used", value: "10.400", status: "Exceeded", note: ["600 left", "Renews 1 January"] });
  assert.match(html, /data-slot="stat-status"[^>]*>Exceeded</);
  assert.ok(!html.includes("stat-change") && !html.includes("lucide"), "no arrow beside a state");
  assert.equal([...html.matchAll(/<span class="block">/g)].length, 2, "one line per note");
  const at = (props) => renderBlock("registry/blocks/stat-card.tsx", "StatCard", { label: "Credits used", value: "10.400", ...props });
  for (const none of [false, null, ""]) assert.ok(!/stat-status|stat-note/.test(await at({ status: none, note: none })), `${JSON.stringify(none)} leaves an empty place`);
  assert.ok(!(await at({ status: "Exceeded", change: { children: "3 more" } })).includes("stat-change"), "one corner, one thing");
  assert.match(await at({ status: false, change: { children: "3 more" } }), /stat-change/);
  assert.match(await at({ status: "Exceeded", tone: "bad", trend: [1, 2], change: { children: "3 more", tone: "good" } }), /data-slot="stat-trend".*class="stroke-destructive-bright"/, "a change that is not shown colours nothing");
  assert.match(html, /data-slot="stat-note"[^>]*><span class="block">600 left<\/span><span class="block">Renews 1 January</);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { read } from "./_root.mjs";
import { renderBlock } from "./_render.mjs";
import { decls } from "./_css.mjs";
import { splitRules, stripComments } from "../scripts/lib/css.mjs";
import { transformCss } from "@shadcn/registry/internal/updaters/update-css";

const Icon = () => null;
const render = (name, component, props) => renderBlock(`registry/blocks/${name}.tsx`, component, props);
const cls = (html, slot) => {
  const tag = new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`).exec(html);
  assert.ok(tag, `no data-slot="${slot}" in the markup`);
  return tag[0].match(/class="([^"]*)"/)[1].split(" ");
};
const count = (html, re) => [...html.matchAll(re)].length;

test("bottom-nav: one current page, hidden from md up unless it is a row", async () => {
  const items = [{ title: "One", href: "#1", icon: Icon, current: true }, { title: "Two", href: "#2", icon: Icon }];
  const bar = await render("bottom-nav", "BottomNav", { items });
  assert.equal(count(bar, /aria-current="page"/g), 1);
  assert.match(bar, /<a[^>]*href="#1"[^>]*aria-current="page"/);
  assert.ok(cls(bar, "bottom-nav").includes("md:hidden"));
  assert.ok(!cls(await render("bottom-nav", "BottomNav", { items, row: true }), "bottom-nav").includes("md:hidden"));
});

test("save-bar: absent until something changed, its status line always there", async () => {
  const idle = await render("save-bar", "SaveBar", { changed: false, onUndo() {} });
  assert.ok(!idle.includes('data-slot="save-bar"'));
  assert.match(idle, /<p role="status"[^>]*><\/p>/);
  const html = await render("save-bar", "SaveBar", { changed: true, onUndo() {}, note: "Not saved" });
  assert.match(html, /<p role="status"[^>]*>Not saved<\/p>/);
  assert.deepEqual([...html.matchAll(/<button[^>]*type="(\w+)"/g)].map((m) => m[1]), ["button", "submit"]);
  const saving = await render("save-bar", "SaveBar", { changed: true, saving: true, onUndo() {} });
  assert.equal(count(saving, /<button[^>]*aria-disabled="true"/g), 2);
  assert.ok(html.includes("lucide-save") && html.includes("lucide-undo-2"), "a button lost its icon");
  assert.ok(!saving.includes("lucide-save"), "the spinner stands beside the save icon");
  assert.ok(!/\sdisabled=""/.test(saving), "a disabled button drops the focus");
});

test("save-bar: a refusal stands before the buttons, inside the bar, and is announced", async () => {
  const at = (props) => render("save-bar", "SaveBar", { changed: true, onUndo() {}, ...props });
  const html = await at({ error: "Name is taken" });
  assert.match(html, /data-slot="save-bar"[^]*<div role="alert"[^>]*>Name is taken<\/div>[^]*<button/);
  assert.ok(cls(html, "save-bar").includes("flex-wrap"), "the message does not get a line of its own");
  for (const error of [undefined, null, ""]) assert.ok(!(await at({ error })).includes('role="alert"'));
});

test("setup-checklist: an action's icon stands before its label, in a link and in a button", async () => {
  const icon = (props) => createElement("svg", props);
  const steps = [{ title: "A", detail: "a", action: { label: "Go", href: "#go", icon } }, { title: "B", detail: "b", action: { label: "Run", onClick() {}, icon } }];
  const html = await render("setup-checklist", "SetupChecklist", { title: "Start", steps });
  assert.match(html, /<a [^>]*href="#go"[^>]*><svg data-icon="inline-start" aria-hidden="true"><\/svg>Go<\/a>/);
  assert.match(html, /<button [^>]*><svg data-icon="inline-start" aria-hidden="true"><\/svg>Run<\/button>/);
});

test("setup-checklist: where the card is narrow a done step is its title alone", async () => {
  const html = await render("setup-checklist", "SetupChecklist", { title: "Start", steps: [{ title: "A", detail: "first", done: true }, { title: "B", detail: "second" }] });
  assert.match(html, /<p class="[^"]*@max-lg:hidden[^"]*">first</);
  assert.doesNotMatch(html, /<p class="[^"]*hidden[^"]*">second</);
});

test("no button of a block sends itself to the left", () => {
  const dir = new URL("../registry/blocks/", import.meta.url), files = readdirSync(dir).filter((f) => f.endsWith(".tsx"));
  const buttons = files.flatMap((f) => (readFileSync(new URL(f, dir), "utf8").match(/<Button\b(?:=>|[^>])*/g) ?? []).map((b) => `${f}: ${b}`));
  assert.ok(buttons.length > 15 && buttons.some((b) => b.startsWith("setup-checklist")), "the buttons were not found");
  assert.deepEqual(buttons.filter((b) => /\bself-start\b/.test(b) || (/\bm[re]-auto\b/.test(b) && !b.includes("destructive"))), []);
});

test("setup-checklist: the first step not done is the next one, with the only primary button", async () => {
  const action = { label: "Go", href: "#go" };
  const steps = [{ title: "A", detail: "a", done: true, action }, { title: "B", detail: "b", action }, { title: "C", detail: "c", action: { label: "Go", onClick() {} } }];
  const html = await render("setup-checklist", "SetupChecklist", { title: "Start", steps });
  assert.match(html, /1 of 3 done/);
  assert.equal(count(html, /aria-current="step"/g), 1);
  assert.match(html.split("<li")[2], /aria-current="step"/);
  assert.deepEqual([...html.matchAll(/data-variant="(\w+)"/g)].map((m) => m[1]), ["default", "outline"]);
  const all = await render("setup-checklist", "SetupChecklist", { title: "Start", steps: steps.map((s) => ({ ...s, done: true })) });
  assert.ok(!all.includes("aria-current") && !all.includes("<button") && !all.includes("<a "));
});

const rules = splitRules(stripComments(read("theme.css")));
const at = (sel) => {
  const i = rules.findIndex((r) => r.selector === sel);
  assert.ok(i >= 0, `theme.css has no rule for ${sel}`);
  return { i, atRule: rules[i].atRule, ...decls(rules[i].body) };
};

test("sidebar-inset may shrink, so a wide child scrolls inside it", () => {
  assert.equal(at('[data-slot="sidebar-inset"]')["min-width"], "0");
});

/* Unlayered: it must beat the stock overflow-hidden utility on the same element. */
const CARD = '[data-slot="card"].overflow-hidden:has([data-slot="save-bar"])';
test("a Card holding a save-bar is no scroll container, so the bar pins to the screen", () => {
  assert.equal(at(CARD).overflow, "clip");
  assert.ok(!/@layer/.test(at(CARD).atRule ?? ""), "layered, the stock overflow-hidden wins");
});

test("theme.css publishes the nav's height on phones and clears a focused field of both bars", () => {
  const nav = at('html:has([data-slot="bottom-nav"])');
  const save = at('html:has([data-slot="save-bar"])');
  const refused = at('html:has([data-slot="save-bar-error"])');
  assert.equal(refused["--bottom-clear"], "calc(var(--bottom-nav-h, 1rem) + 9rem)");
  assert.ok(save.i < refused.i, "a refusal makes the bar taller, so its rule comes last");
  assert.match(nav.atRule, /width < 48rem/);
  assert.equal(nav["--bottom-nav-h"], "calc(3.5rem + 1px + env(safe-area-inset-bottom))");
  assert.equal(nav["--bottom-clear"], "calc(var(--bottom-nav-h) + 0.5rem)");
  assert.equal(save["--bottom-clear"], "calc(var(--bottom-nav-h, 1rem) + 4.5rem)");
  assert.ok(nav.i < save.i, "the save-bar rule counts the nav in, so it comes second");
  assert.match(at('html:has([data-slot="bottom-nav"], [data-slot="save-bar"])')["scroll-padding-bottom"], /^var\(--bottom-clear/);
});

const cli = await transformCss("", JSON.parse(read("r/leanwise-base.json")).css);
test("the shadcn CLI writes the same rules from leanwise-base", () => {
  const css = splitRules(stripComments(cli));
  for (const [sel, media, prop] of [
    ['html:has([data-slot="bottom-nav"])', /width < 48rem/, "--bottom-nav-h"],
    ['html:has([data-slot="save-bar"])', /^(?!.*@media)/, "--bottom-clear"],
    ['html:has([data-slot="app-header"]) :focus-visible:not([data-slot="app-header"] *, [data-slot="notice-bar"] *, [data-slot="section-nav"][class*="sticky"] *, [role="dialog"] *, [role="alertdialog"] *)', /width < 48rem/, "scroll-margin-top"],
    ['html:has([data-slot="app-header"]:not([data-slot="app-shell-phone"] *)) :focus-visible:not([data-slot="app-header"] *, [data-slot="notice-bar"] *, [data-slot="section-nav"][class*="sticky"] *, [role="dialog"] *, [role="alertdialog"] *)', /width >= 48rem/, "scroll-margin-top"],
    ['html:has([data-slot="notice-bar"] > [data-tone]) :focus-visible:not([data-slot="app-header"] *, [data-slot="notice-bar"] *, [data-slot="section-nav"][class*="sticky"] *, [role="dialog"] *, [role="alertdialog"] *)', /^(?!.*@media)/, "scroll-margin-top"],
    ['[data-slot="sidebar-inset"]', /^(?!.*@media)/, "min-width"],
    [CARD, /^(?!.*@(media|layer))/, "overflow"],
  ]) {
    const rule = css.find((r) => r.selector === sel && prop in decls(r.body));
    assert.ok(rule, `no ${sel} with ${prop} in the CLI's output`);
    assert.match(rule.atRule, media);
  }
});

test("the shadcn CLI writes the hover fills, the row grounds and the solid surface as theme.css does", () => {
  const fills = (css) => [...stripComments(css).matchAll(/@utility bg-[^{]+\{[^]*?\n\}/g)].map((m) => m[0].replace(/\s+/g, " "));
  assert.equal(fills(cli).length, 9);
  assert.deepEqual(fills(cli), fills(read("theme.css")));
});

test("app-shell: on touch its header leaves room above and below a 44px control", async () => {
  const html = await render("app-shell", "AppShell", { nav: [], children: "PAGE" });
  assert.match(html, /<header class="[^"]*\bh-16\b[^"]*pointer-coarse:min-h-14/);
});

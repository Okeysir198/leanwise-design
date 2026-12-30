import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { ROOT } from "./_root.mjs";
import { renderBlock, renderTree } from "./_render.mjs";
import { compile } from "../scripts/lib/tw.mjs";

const bar = (props, name = "NoticeBar") => renderBlock("registry/blocks/notice-bar.tsx", name, props);

test("notice-bar: its live region is in the page before it speaks, and is empty then", async () => {
  for (const children of [undefined, null, false, "", [false, null], true])
    assert.match(await bar({ children, action: "ACTION" }), /^<div data-slot="notice-bar"[^>]*><div><span role="status" tabindex="-1"><\/span><\/div><\/div>$/i, String(children));
  assert.match(await bar({}, "OfflineBar"), /<span role="status"[^>]*><\/span>/, "the server cannot know: it says nothing");
});

test("notice-bar: the words and their tone; the action stands outside what is read out", async () => {
  const html = await bar({ children: "3 wait", tone: "info", action: "ACTION" });
  assert.match(html, /data-tone="info" class="[^"]*bg-info-soft[^"]*text-info-soft-foreground[^]*lucide-info[^]*3 wait<\/span><\/span><span[^>]*>ACTION/);
  assert.match(await bar({ children: "x" }), /bg-warning-soft/);
  assert.match(await bar({ children: 0 }), />0</);
});

test("app-shell: the notice comes right after the phone header's wrapper, where its place is taken from", async () => {
  const header = await renderBlock("registry/blocks/app-shell.tsx", "AppShell", { nav: [], phoneHeader: createElement("header", { "data-slot": "app-header" }), notice: "NOTICE", children: "PAGE" });
  assert.match(header, /<div data-slot="app-shell-phone" class="contents md:hidden"><header data-slot="app-header"><\/header><\/div><header[^]*<\/header>NOTICE<div[^>]*>PAGE/);
});

test("notice-bar: every form of its place under the phone header compiles, and it lies above the page's own z-10", async () => {
  const html = (await bar({ children: "x" })).replaceAll("&amp;", "&").replaceAll("&gt;", ">");
  const places = html.match(/\[\S*:top-14/g);
  assert.equal(places.length, 3);
  assert.ok(html.includes(" z-30 "));
  const css = await compile(ROOT, places);
  assert.equal(css.split("top: calc(var(--spacing) * 14)").length - 1, 3);
});

test("theme.css keeps a focused field clear of a notice that speaks", () => {
  const css = fs.readFileSync(path.join(ROOT, "theme.css"), "utf8");
  const room = /:focus-visible:not\(\[data-slot="app-header"\] \*, \[data-slot="notice-bar"\] \*, \[data-slot="section-nav"\]\[class\*="sticky"\] \*, \[role="dialog"\] \*, \[role="alertdialog"\] \*\) \{\s*scroll-margin-top: calc\(var\(--app-header-clear, 0\.5rem\) \+ var\(--notice-h, 0px\)\);/.source;
  assert.match(css, new RegExp(/html:has\(\[data-slot="notice-bar"\] > \[data-tone\]\) /.source + room));
  assert.match(css, new RegExp(/@media \(width < 48rem\) \{[^@]*html:has\(\[data-slot="app-header"\]\) \{\s*--app-header-clear: 4rem;\s*\}\s*html:has\(\[data-slot="app-header"\]\) /.source + room));
  const alone = /html:has\(\[data-slot="app-header"\]:not\(\[data-slot="app-shell-phone"\] > \*\)\)/.source;
  assert.match(css, new RegExp(/@media \(width >= 48rem\) \{[^@]*/.source + alone + / \{\s*--app-header-clear: 4rem;\s*\}\s*/.source + alone + " " + room), "a header that stands alone keeps its room on a wide screen, the one of an AppShell none");
  assert.doesNotMatch(css, /html[^{}]*\{[^}]*scroll-padding-top: (?!auto)/, "focus on a control of the bar would move the page");
});

test("app-header: the way back hands the press to the app", async () => {
  let press = null;
  await renderTree("registry/blocks/app-header.tsx", (M) => createElement(M.AppHeader, { brand: "B", items: [], back: { href: "/lots", label: "Lots", onClick: () => {} }, linkAs: (p) => { if (p["aria-label"] === "Lots") press = p; return null; } }));
  assert.equal(press.href, "/lots");
  assert.equal(typeof press.onClick, "function");
});

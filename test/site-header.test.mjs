import { test } from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderBlock, renderTree } from "./_render.mjs";
import { marketingRules, splitSelectorList, decls, rule, exactRule } from "./_css.mjs";

// The header has to work with JavaScript off (native <details>), keep the CTA at every
// width, and let its panels cover the viewport: no ancestor of a panel may become the
// containing block of fixed descendants.
const ITEMS = [
  { title: "Product", items: [{ title: "Overview", href: "/product" }, { title: "Workflow", href: "/product#workflow", current: true }] },
  { title: "Pricing", href: "/pricing" },
];
const render = (props = {}) => renderBlock("registry/blocks/site-header.tsx", "SiteHeader", {
  brand: "BRAND", items: ITEMS, cta: "CTA-MARK", actions: "ACTIONS-MARK", ...props,
});

test("the nav group and the small-screen menu are native <details>", async () => {
  const html = await render();
  assert.match(html, /<li class="lw-site-nav-group"><details><summary[^>]*>Product<\/summary>/);
  assert.match(html, /<details[^>]*class="lw-site-menu"><summary aria-label="Menu">/);
  assert.match(html, /<summary data-current="true">Product/, "a group holding the current page is not marked");
});

test("the CTA and actions sit outside the menu, once", async () => {
  const html = await render();
  const menu = html.indexOf('class="lw-site-menu"');
  for (const mark of ["CTA-MARK", "ACTIONS-MARK"]) {
    assert.equal(html.split(mark).length - 1, 1, `${mark} renders more than once`);
    assert.ok(html.indexOf(mark) < menu, `${mark} is inside the collapsible menu`);
  }
});

test("every link goes through linkAs", async () => {
  const { createElement } = await import("react");
  const html = await render({ linkAs: (p) => createElement("a", { ...p, "data-router": "" }) });
  const links = html.match(/<a [^>]*>/g);
  assert.equal(links.length, 6, "desktop and menu copies of 3 links");
  for (const a of links) assert.match(a, /data-router/, `${a} bypassed linkAs`);
  assert.equal(html.match(/aria-current="location"/g).length, 2, "the current #hash link is not location in both copies");
  assert.ok(!/aria-current="page"/.test(html), "a #hash link claims to be the page");
  const route = await render({ items: [{ title: "Pricing", href: "/pricing", current: true }] });
  assert.equal(route.match(/aria-current="page"/g).length, 2, "the current route link is not page in both copies");
});

const RULES = marketingRules();
const CB_PROPS = ["backdrop-filter", "filter", "transform", "translate", "rotate", "scale", "perspective", "contain", "container-type", "will-change", "animation"];
const PANEL_ANCESTORS = ["lw-site-header", "lw-container", "lw-site-nav", "lw-site-nav-list", "lw-site-nav-group", "lw-site-menu"];

test("no ancestor of a header panel is a containing block for fixed elements", () => {
  let seen = 0;
  for (const r of RULES) {
    for (const sel of splitSelectorList(r.selector)) {
      const subject = sel.trim().split(/\s+|>|\+|~/).filter(Boolean).pop();
      const cls = /^\.([\w-]+)(?![\w-])/.exec(subject)?.[1];
      if (!PANEL_ANCESTORS.includes(cls) || /::?(before|after)/.test(subject)) continue;
      seen++;
      const d = decls(r.directBody);
      for (const p of CB_PROPS) assert.ok(!(p in d) || d[p] === "none", `${sel} sets ${p}: the menu panel would be trapped in it`);
    }
  }
  assert.ok(seen > 5, "matched almost no rules: the check measures nothing");
});

test("the frosted layer survives, on the header's ::before", () => {
  const r = RULES.find((x) => x.selector === ".lw-site-header::before");
  assert.ok(r && /backdrop-filter\s*:/.test(r.directBody), "the header lost its frosted background");
});

test("the brand never shrinks below the mark", () => {
  const rules = marketingRules().filter((r) => splitSelectorList(r.selector).includes(".lw-site-brand"));
  assert.ok(rules.length, "no .lw-site-brand rule");
  for (const r of rules) {
    const v = decls(r.body)["min-inline-size"];
    if (v === undefined) continue;
    assert.ok(/^(\d*\.?\d+)rem$/.test(v) && parseFloat(v) >= 1.75, `.lw-site-brand min-inline-size: ${v} lets the logo collapse to nothing`);
  }
  assert.ok(rules.some((r) => decls(r.body)["min-inline-size"] !== undefined), ".lw-site-brand has no min-inline-size");
});

test("on a touch screen the brand is 2.75rem wide to press, and stands where it stood", () => {
  const d = rule(".lw-site-header .lw-site-brand", "pointer: coarse");
  assert.equal(d["min-inline-size"], "2.75rem");
  assert.equal(d["box-sizing"], "border-box");
  assert.equal(parseFloat(d["padding-inline"]), 0.5, "the 1.75rem mark needs 0.5rem on each side");
  assert.equal(parseFloat(d["margin-inline"]), -0.5, "the padding is not taken back, so the mark moves");
});

test("--site-brand-h sets the brand height from 640px; a phone keeps 1.75rem whatever it says", () => {
  const img = (media) => marketingRules().find((r) => splitSelectorList(r.selector).includes(".lw-site-brand img") && (media ? r.atRule.includes(media) : !r.atRule));
  assert.equal(decls(img().body).height, "var(--site-brand-h, 2.25rem)", "the brand height is not --site-brand-h, default 2.25rem");
  assert.equal(decls(img("max-width: 639.98px")?.body ?? "").height, "1.75rem", "a phone does not keep the 1.75rem mark");
});

test("lw-hero-plain drops the hero mark", () => {
  const r = marketingRules().find((x) => splitSelectorList(x.selector).includes(".lw-hero.lw-hero-plain::after"));
  assert.equal(r && decls(r.body).display, "none");
});

const RICH = [
  {
    title: "Product", heading: "The platform", status: { label: "Beta", tone: "info" },
    featured: "FEATURED-MARK", footer: { title: "All features", href: "/features" },
    items: [{ title: "Plans", href: "/plans", description: "DESC-MARK", status: { label: "New", tone: "success" }, icon: "ICON-MARK", image: "IMAGE-MARK" }],
  },
  { title: "Pricing", href: "/pricing" },
];

test("a group's panel holds the heading, cards, featured column and footer; a menu row drops the image", async () => {
  const html = await render({ items: RICH, menuFooter: "MENU-FOOT" });
  const menu = html.indexOf('class="lw-site-menu"');
  const [bar, sheet] = [html.slice(0, menu), html.slice(menu)];
  assert.match(bar, /<p class="lw-site-panel-head">The platform<span class="lw-chip" data-tone="info">Beta<\/span><\/p>/);
  assert.match(bar, /<div class="lw-site-nav-panel" data-featured="">/);
  for (const mark of ["IMAGE-MARK", "ICON-MARK", "DESC-MARK", "FEATURED-MARK"]) assert.ok(bar.includes(mark), `${mark} is not in the desktop panel`);
  assert.match(bar, /<span class="lw-site-link-title">Plans<span class="lw-site-link-status"><span class="lw-chip" data-tone="success">New<\/span><\/span><\/span><span class="lw-site-link-desc">DESC-MARK<\/span><span class="lw-site-link-image">IMAGE-MARK<\/span>/, "the card's parts are not in order (status on the title line, image last)");
  assert.ok(!sheet.includes("IMAGE-MARK"), "a menu row shows the image");
  assert.ok(!sheet.includes("FEATURED-MARK"), "the menu shows the featured column");
  for (const mark of ["ICON-MARK", "DESC-MARK"]) assert.ok(sheet.includes(mark), `${mark} is not in the menu row`);
  assert.match(sheet, /<div class="lw-site-menu-footer">MENU-FOOT<\/div><\/div><\/details>/, "menuFooter is not at the foot of the sheet");
  assert.ok(!bar.includes("MENU-FOOT"), "menuFooter renders in the bar");
});

test("the footer link goes through linkAs in both copies", async () => {
  const { createElement } = await import("react");
  const html = await render({ items: RICH, linkAs: (p) => createElement("a", { ...p, "data-router": "" }) });
  const foot = html.match(/<a [^>]*class="lw-site-panel-foot"[^>]*>/g);
  assert.equal(foot?.length, 2);
  for (const a of foot) assert.match(a, /data-router/);
});

test("a current group footer is the page in both copies and marks its summary", async () => {
  const items = [{ title: "Product", footer: { title: "Overview", href: "/product", current: true }, items: [{ title: "Plans", href: "/product#plans" }] }];
  const html = await render({ items });
  assert.equal(html.match(/<a [^>]*class="lw-site-panel-foot" aria-current="page"/g)?.length, 2);
  assert.match(html, /<summary data-current="true">Product/);
  assert.match(await render({ items: [{ ...items[0], footer: { title: "Overview", href: "/product" } }] }), /<summary>Product/);
});

test("the burger holds a menu and a close icon; CSS shows one by [open]", async () => {
  const html = await render();
  assert.match(html, /<summary aria-label="Menu"><svg[^>]*lw-site-menu-open[^>]*>.*<\/svg><svg[^>]*lw-site-menu-close/);
  assert.equal(rule(".lw-site-menu-close").display, "none");
  assert.equal(rule(".lw-site-menu[open] .lw-site-menu-close").display, "block");
});

test("below 1024px the nav collapses into the menu, which locks the page and dims it", () => {
  const lg = "max-width: 1023.98px";
  assert.equal(rule(".lw-site-nav:has(> .lw-site-nav-list)", lg).display, "none");
  assert.equal(rule(".lw-site-menu", lg).display, "block");
  assert.equal(rule("body:has(.lw-site-menu[open])", lg).overflow, "hidden");
  assert.equal(rule(".lw-site-menu[open]::before").position, "fixed");
  const sheet = rule(".lw-site-menu-panel");
  assert.equal(sheet.position, "fixed");
  assert.equal(sheet["inset-block"], "var(--lw-menu-top, var(--header-h)) 0");
});

test("a bar label never wraps", () => {
  assert.equal(rule(":is(.lw-site-nav > a, .lw-site-nav-list > li > a, .lw-site-nav-list summary)")["white-space"], "nowrap");
});

test("a link description is never truncated", () => {
  const cut = ["line-clamp", "-webkit-line-clamp", "text-overflow", "max-height", "max-block-size"];
  let seen = 0;
  for (const r of RULES) {
    if (!splitSelectorList(r.selector).some((s) => /\.lw-site-link-desc(?![\w-])/.test(s))) continue;
    seen++;
    const d = decls(r.directBody);
    for (const p of cut) assert.ok(!(p in d), `${r.selector} sets ${p}: a description is cut`);
    assert.ok(!/hidden|clip/.test(d.overflow ?? "") && !("white-space" in d && d["white-space"] === "nowrap"), `${r.selector} hides or unwraps the description`);
  }
  assert.ok(seen > 0, "no .lw-site-link-desc rule: the check measures nothing");
});

test("a panel without a featured column is as wide as its cards, three to a row", () => {
  const p = rule(".lw-site-nav-panel:not([data-featured])");
  assert.equal(p["inline-size"], "max-content");
  assert.match(p["max-inline-size"], /100% - 2 \* var\(--lw-gutter\)/, "the panel can outgrow the container");
  assert.equal(rule(".lw-site-nav-panel:not([data-featured]) > .lw-site-panel-cards")["grid-template-columns"], "repeat(var(--lw-cards, 3), minmax(0, 15rem))");
});

test("CSS counts the cards: one, two, else three columns", () => {
  assert.equal(exactRule(".lw-site-panel-cards:has(> li:only-child)")["--lw-cards"], "1");
  assert.equal(exactRule(".lw-site-panel-cards:has(> li:nth-child(2):last-child)")["--lw-cards"], "2");
});

test("a card's parts share a subgrid: title (with its status), description, image in fixed rows", () => {
  assert.equal(rule(".lw-site-panel-cards > li")["grid-template-rows"], "subgrid");
  const card = exactRule(".lw-site-card");
  assert.equal(card["grid-template-rows"], "subgrid");
  assert.equal(card["grid-row"], "span 3");
  assert.ok(!marketingRules().some((r) => r.selector.includes(".lw-site-card > .lw-site-link-status")), "the status left the title line");
  ["title", "desc", "image"].forEach((part, i) => assert.equal(exactRule(`.lw-site-card > .lw-site-link-${part}`)["grid-row"], String(i + 1)));
});

test("a group whose own page is current marks its summary and its menu label", async () => {
  const items = [{ title: "Product", current: true, items: [{ title: "Plans", href: "/product#plans" }] }];
  const html = await render({ items });
  assert.match(html, /<summary data-current="true">Product/);
  assert.match(html, /<p class="lw-site-menu-group" data-current="true">Product<\/p>/);
  const plain = await render({ items: [{ ...items[0], current: undefined }] });
  assert.ok(!plain.includes('data-current'), "a group that is not current is marked");
});

/* iPhone Safari gives a tapped link's focus to the nearest focusable ancestor, a <main tabindex="-1"> around the header. */
test("an open menu closes when focus or a press leaves it, not when focus goes to what holds it", async () => {
  const on = {};
  const listen = { addEventListener: (type, fn) => { on[type] = fn; }, removeEventListener() {} };
  const node = (...inside) => { const self = { contains: (n) => n === self || inside.includes(n) }; return self; };
  const link = node(), beside = node(), menu = Object.assign(node(link), { open: true });
  const main = node(menu, link, beside);
  const internals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  const page = globalThis.document;
  await renderTree("registry/blocks/site-header.tsx", (M, h) => {
    const rendering = internals.H;
    internals.H = { useEffect: (fn) => { fn(); }, useRef: (current) => ({ current }) };
    globalThis.document = listen;
    try { M.useDisclosureDismiss({ current: { ...listen, querySelectorAll: () => (menu.open ? [menu] : []) } }); }
    finally { internals.H = rendering; }
    return h("i");
  });
  try {
    const stays = (type, target) => { menu.open = true; on[type]({ target }); return menu.open; };
    assert.equal(stays("focusin", main), true, "focus on the page around the menu closed it");
    assert.equal(stays("focusin", link), true);
    assert.equal(stays("focusin", beside), false);
    assert.equal(stays("pointerdown", main), false, "a press on the page beside the menu must close it");
    assert.equal(stays("pointerdown", menu), false, "a press on the backdrop must close it");
  } finally { globalThis.document = page; }
});

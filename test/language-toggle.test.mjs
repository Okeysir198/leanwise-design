import { test } from "node:test";
import assert from "node:assert/strict";
import { renderBlock } from "./_render.mjs";

const render = (props = {}) => renderBlock("registry/blocks/language-toggle.tsx", "LanguageToggle", {
  href: "/vi", current: "EN", other: "VI", label: "Tiếng Việt", hrefLang: "vi", lang: "vi", ...props,
});

test("one link to the other locale, named by its visible codes then label, the current code bold", async () => {
  const html = await render();
  assert.equal(html.match(/<a /g).length, 1);
  assert.match(html, /<a [^>]*href="\/vi"/);
  for (const attr of ['hrefLang="vi"', 'data-slot="language-toggle"']) assert.ok(html.includes(attr), `${attr} missing`);
  assert.ok(!/aria-label|aria-hidden="true"><span/.test(html), "the visible codes are not in the accessible name");
  assert.match(html, /<span class="sr-only" lang="vi">, Tiếng Việt<\/span>/);
  assert.match(html, /<span class="text-foreground font-semibold">EN<\/span><span class="text-muted-foreground"> \/ VI<\/span>/);
  assert.match(html, /pointer-coarse:min-h-11/, "no 44px target on a coarse pointer");
});

test("the link goes through linkAs", async () => {
  const { createElement } = await import("react");
  const html = await render({ linkAs: (p) => createElement("a", { ...p, "data-router": "" }) });
  assert.match(html, /<a [^>]*data-router/);
});

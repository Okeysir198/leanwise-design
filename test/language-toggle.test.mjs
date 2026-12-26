import { test } from "node:test";
import assert from "node:assert/strict";
import { renderBlock } from "./_render.mjs";

const render = (props = {}) => renderBlock("registry/blocks/language-toggle.tsx", "LanguageToggle", {
  href: "/vi", other: "VI", label: "Tiếng Việt", hrefLang: "vi", lang: "vi", ...props,
});

test("one link to the other locale: a globe and its code, named by the code then label", async () => {
  const html = await render();
  assert.equal(html.match(/<a /g).length, 1);
  assert.match(html, /<a [^>]*href="\/vi"/);
  for (const attr of ['hrefLang="vi"', 'data-slot="language-toggle"']) assert.ok(html.includes(attr), `${attr} missing`);
  assert.ok(!/aria-label|aria-hidden="true"><span/.test(html), "the visible codes are not in the accessible name");
  assert.match(html, /<span class="sr-only" lang="vi">, Tiếng Việt<\/span>/);
  assert.match(html, /lucide-globe/);
  assert.match(html, /<span class="text-foreground font-semibold">VI<\/span><span class="sr-only" lang="vi">, Tiếng Việt<\/span>/);
  assert.ok(!html.includes("EN"), "the current language's code is shown");
  assert.match(html, /pointer-coarse:min-h-11/, "no 44px target on a coarse pointer");
});

test("the link goes through linkAs", async () => {
  const { createElement } = await import("react");
  const html = await render({ linkAs: (p) => createElement("a", { ...p, "data-router": "" }) });
  assert.match(html, /<a [^>]*data-router/);
});

test("compact drops the globe and the side padding below 480px only", async () => {
  const html = await render({ compact: true });
  assert.match(html, /lucide-globe[^"]*max-\[479\.98px\]:hidden/, "the globe is not hidden on a phone");
  assert.match(html, /max-\[479\.98px\]:px-2/);
  assert.ok(!(await render()).includes("479.98px"), "the default toggle changed");
});

test("with onClick in place of href it is a button with the same words", async () => {
  const html = await render({ href: undefined, hrefLang: undefined, onClick() {} });
  assert.match(html, /^<button [^>]*type="button"/);
  assert.ok(!/<a |href/.test(html));
  assert.match(html, /VI<\/span><span class="sr-only" lang="vi">, Tiếng Việt<\/span>/);
});

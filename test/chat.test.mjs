import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { renderBlock, renderTree } from "./_render.mjs";
import { ROOT } from "./_root.mjs";
import { chainAt, exactRule, marketingCss, rule } from "./_css.mjs";

// Renders the shipped block. Each test pins one defect of the chat stand-in it replaces.
const FILE = "registry/blocks/chat.tsx";
const render = (name, props) => renderBlock(FILE, name, props);
const classesOf = (html, tag) => {
  const m = new RegExp(`<${tag}\\b[^>]*class="([^"]*)"`).exec(html);
  assert.ok(m, `no <${tag} class> in ${html}`);
  return m[1].replaceAll("&amp;", "&").split(" ");
};

test("the frame rings inset on keyboard focus only; a closed <dialog> or [hidden] frame stays hidden", () => {
  assert.equal(exactRule(".lw-chat-frame:focus:not(:focus-visible)").outline, "none");
  const ring = exactRule(".lw-chat-frame:focus-visible");
  assert.equal(ring.outline, "2px solid var(--ring)");
  assert.equal(ring["outline-offset"], "-2px", "an outer ring doubles the border and overflow: clip cuts it");
  assert.equal(exactRule(".lw-chat-frame:is(dialog:not([open]), [hidden])").display, "none");
});

test("on a phone the frame is an inset card over the visual viewport; compact until the composer has focus", () => {
  const phone = rule(".lw-chat-frame", "max-width: 639.98px");
  assert.equal(phone["inset-inline"], "0.5rem");
  assert.match(phone["inset-block-end"], /var\(--vv-bottom, 0px\)/);
  assert.equal(phone["block-size"], "calc(var(--vv-height, 100dvh) - 1.5rem)");
  const compact = rule('.lw-chat-frame[data-size="compact"]:not(:has(textarea:focus))', "max-width: 639.98px");
  assert.equal(compact["block-size"], "min(34rem, calc(var(--vv-height, 100dvh) * 0.68))");
  const desk = rule(".lw-chat-frame", "min-width: 640px");
  assert.equal(desk["block-size"], "min(40rem, calc(100dvh - 2rem))");
  assert.match(desk["inline-size"], /^min\(24rem/);
});

test("the frame lands on the child with asChild, without renaming its slot", async () => {
  const { createElement } = await import("react");
  const html = await render("ChatFrame", { size: "compact", asChild: true, children: createElement("dialog", { "data-slot": "x" }) });
  assert.match(html, /^<dialog[^>]*data-slot="x"/);
  assert.match(html, /class="lw-chat-frame [^"]*bg-popover/);
  assert.match(html, /data-size="compact"/);
});

test("the empty state is a title line only, anchored above the composer", async () => {
  const html = await render("ChatEmpty", { title: "Ask about LeanWise" });
  assert.ok(classesOf(html, "div").includes("mt-auto"), "the empty state is not pushed to the end of the log");
  assert.doesNotMatch(html, /<(img|svg)\b|lw-chat-mark/, "the empty state repeats the brand mark");
});

test("chips are full-width, wrapping, start-aligned text-sm rows with a trailing arrow", async () => {
  const html = await render("ChatChips", { label: "Try asking", chips: [{ label: "A question" }] });
  const cls = classesOf(html, "button");
  for (const c of ["w-full", "text-sm", "whitespace-normal", "text-start", "h-auto"]) assert.ok(cls.includes(c), `chip lacks ${c}`);
  assert.match(html, /<\/span><svg[^>]*aria-hidden="true"/, "no trailing arrow after the label");
});

test("the textarea is one 16px line growing to 8rem; Send is never disabled, only aria-disabled", async () => {
  const ta = classesOf(await render("ChatTextarea", {}), "textarea");
  for (const c of ["text-base", "md:text-base", "max-h-32", "min-h-10"]) assert.ok(ta.includes(c), `textarea lacks ${c}`);
  assert.ok(!ta.includes("md:text-sm"), "the textarea drops to 14px from md");
  const idle = await render("ChatSubmit", { label: "Send" });
  assert.match(idle, /type="submit"/);
  assert.match(idle, /aria-disabled="true"/);
  assert.doesNotMatch(idle, /\sdisabled(=|\s|>)/);
  assert.doesNotMatch(await render("ChatSubmit", { label: "Send", ready: true }), /\saria-disabled=/);
  const stop = await render("ChatSubmit", { label: "Stop", mode: "stop" });
  assert.match(stop, /type="button"[^>]*aria-label="Stop"|aria-label="Stop"[^>]*type="button"/);
  for (const html of [idle, stop]) assert.ok(classesOf(html, "button").includes("rounded-full"));
});

test("the disclosure is one centred line under the composer", async () => {
  const html = await render("ChatComposer", { disclosure: "AI-generated answers." });
  assert.match(html, /<p class="[^"]*text-center[^"]*">AI-generated answers\.<\/p><\/form>$/);
});

test("an answer is full width below 640px; the user bubble keeps its start inset", async () => {
  const answer = classesOf(await render("ChatMessage", { from: "assistant" }), "div");
  assert.ok(answer.includes("sm:me-8") && !answer.includes("me-8"), answer.join(" "));
  const user = classesOf(await render("ChatMessage", { from: "user" }), "div");
  for (const c of ["ms-8", "self-end", "bg-primary", "text-primary-foreground", "rounded-2xl", "rounded-ee-sm"]) assert.ok(user.includes(c), `user bubble lacks ${c}`);
});

test("sources truncate, text-sm on a phone; a pressed action fills its icon", async () => {
  const src = await render("ChatSources", { label: "Sources", links: [{ href: "/a", label: "A" }] });
  assert.ok(classesOf(src, "div").includes("text-sm"));
  assert.match(src, /<span class="truncate">A<\/span>/);
  assert.ok(classesOf(src, "a").includes("pointer-coarse:min-h-11"), "a source link is under 44px on touch");
  const pressed = await render("ChatAction", { label: "Helpful", pressed: true });
  assert.match(pressed, /aria-pressed="true"/);
  assert.ok(classesOf(pressed, "button").includes("aria-pressed:[&_svg]:fill-current"));
});

test("thinking is framed as an answer, still under reduced motion; error and limit share one notice", async () => {
  const thinking = await render("ChatThinking", { children: "Thinking" });
  assert.ok(classesOf(thinking, "div").includes("sm:me-8"));
  assert.match(thinking, /motion-reduce:animate-none/);
  const error = classesOf(await render("ChatNotice", { tone: "error", children: "x" }), "div");
  const limit = classesOf(await render("ChatNotice", { children: "x" }), "div");
  const shape = (c) => c.filter((x) => /^(rounded|border$|px-|py-|flex)/.test(x)).sort();
  assert.deepEqual(shape(error), shape(limit));
  for (const c of ["rounded-xl", "border"]) assert.ok(limit.includes(c), `the notice is not a bordered box: no ${c}`);
  assert.ok(error.includes("bg-destructive-soft") && limit.includes("bg-muted"));
});

test("the log scrolls a focused control in with room for its ring", async () => {
  const log = classesOf(await render("ChatLog", {}), "div");
  assert.ok(log.includes("p-4") && log.includes("scroll-p-4"), log.join(" "));
});

test("the frame module carries the frame, bar and title only: no stock control lands in a stand-in", () => {
  const src = fs.readFileSync(path.join(ROOT, "registry/blocks/chat-frame.tsx"), "utf8");
  assert.doesNotMatch(src, /@\/components\/ui\//, "chat-frame.tsx imports a stock component");
  assert.match(src, /export \{ ChatFrame, ChatHeader, ChatTitle, CHAT_LINK_CLASS/);
  const chat = fs.readFileSync(path.join(ROOT, "registry/blocks/chat.tsx"), "utf8");
  assert.match(chat, /^export \{ ChatFrame, ChatHeader, ChatTitle, CHAT_LINK_CLASS, type ChatFrameProps \} from "\.\/chat-frame"$/m, "chat.tsx does not re-export the frame");
});

test("the frame sets its own radius, so a drawer's rounded-t does not win", async () => {
  assert.equal(rule(".lw-chat-frame")["border-radius"], "1rem");
  const cls = classesOf(await render("ChatFrame", {}), "div");
  assert.ok(!cls.some((c) => c.startsWith("rounded")), cls.join(" "));
});

test("on touch the 44px send button has 2px of room in a 48px row", async () => {
  const addon = classesOf(await render("ChatSubmit", { label: "Send" }), "div");
  assert.ok(addon.includes("pointer-coarse:py-0.5"), addon.join(" "));
  const ta = classesOf(await render("ChatTextarea", {}), "textarea");
  assert.ok(ta.includes("pointer-coarse:py-3"), ta.join(" "));
});

test("a <dialog> frame enters with a slide and fade, none under reduced motion", () => {
  assert.match(rule("dialog.lw-chat-frame[open]", "prefers-reduced-motion: no-preference").animation, /^lw-chat-enter /);
});

test("links in the frame are underlined; notice and disclosure links are 44px on touch; all layered", () => {
  const css = marketingCss();
  const at = css.indexOf(".lw-chat-frame :where(a:not([data-slot])) { text-decoration-line: underline");
  assert.ok(at > 0, "no default link rule");
  assert.deepEqual(chainAt(css, at), ["@layer base"]);
  const touch = css.indexOf('.lw-chat-frame :where([data-slot="chat-notice"], [data-slot="chat-composer"]) :where(a:not([data-slot])) { display: inline-flex; min-block-size: 2.75rem');
  assert.ok(touch > 0, "no 44px touch rule for the notice and disclosure links");
  assert.doesNotMatch(css, /\.lw-chat-frame :where\(a:not\(\[data-slot\]\)\) \{[^}]*inline-flex/, "a link in an answer is an unbreakable box");
  assert.deepEqual(chainAt(css, touch), ["@layer base", "@media (pointer: coarse)"]);
});

test("the hint is styled and describes the textarea; label renders the textarea's hidden label", async () => {
  const html = await renderTree(FILE, (M, h) =>
    h(M.ChatComposer, { hint: "120 / 500" }, h(M.ChatTextarea, { label: "Ask a question" }), h(M.ChatSubmit, { label: "Send" })));
  const hintId = /<div id="([^"]+)" class="text-xs text-muted-foreground">120 \/ 500<\/div>/.exec(html)?.[1];
  assert.ok(hintId, "the hint is not a styled line with an id");
  const ta = /<textarea[^>]*>/.exec(html)[0];
  assert.match(ta, new RegExp(`aria-describedby="${hintId}"`));
  const taId = /\sid="([^"]+)"/.exec(ta)[1];
  assert.match(html, new RegExp(`<label for="${taId}" class="sr-only">Ask a question</label>`));
  for (const hint of [undefined, false, ""]) {
    const bare = await renderTree(FILE, (M, h) => h(M.ChatComposer, { hint }, h(M.ChatTextarea, {})));
    assert.doesNotMatch(bare, /aria-describedby|<label|text-xs text-muted-foreground"><\/div>/, `hint=${JSON.stringify(hint)}`);
  }
});

test("onLinkClick gets each source link's own click", async () => {
  const seen = [];
  const html = await renderTree(FILE, (M, h) =>
    h(M.ChatSources, {
      label: "Sources",
      links: [{ href: "/a", label: "A" }],
      linkAs: (p) => { seen.push(typeof p.onClick); return h("a", p); },
      onLinkClick: () => {},
    }));
  assert.match(html, /href="\/a"/);
  assert.deepEqual(seen, ["function"]);
});

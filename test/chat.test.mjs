import { test } from "node:test";
import assert from "node:assert/strict";
import { renderBlock } from "./_render.mjs";
import { exactRule, rule } from "./_css.mjs";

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

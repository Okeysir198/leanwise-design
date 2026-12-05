import { test } from "node:test";
import assert from "node:assert/strict";
import { renderBlock } from "./_render.mjs";
import { chainAt, marketingCss } from "./_css.mjs";

// The static state is the complete story: every caption and every frame in the server HTML,
// in order. The motion hides frames only inside the gate, so a reader that cannot scrub
// (print, reduced motion, no view timelines, a narrow screen) gets every frame shown.
const render = (props) => renderBlock("registry/blocks/story.tsx", "Story", props);
const STEPS = ["One", "Two", "Three"].map((n) => ({
  stage: `Stage ${n}`,
  caption: `Caption ${n}`,
  title: "App",
  frame: `Frame ${n}`,
}));

test("every caption and frame is in the server HTML, in order", async () => {
  const html = await render({ label: "How it works", tag: "Illustrative data", steps: STEPS });
  let at = 0;
  for (const s of STEPS) {
    for (const word of [s.stage, s.caption, s.frame]) {
      const i = html.indexOf(word, at);
      assert.ok(i > at, `${word} missing or out of order`);
      at = i;
    }
  }
  assert.equal((html.match(/class="lw-story-step"/g) ?? []).length, STEPS.length);
  assert.equal((html.match(/Illustrative data/g) ?? []).length, STEPS.length);
  assert.match(html, /<ol[^>]*aria-label="How it works"/);
});

test("more steps than the stylesheet names timelines for is refused", async () => {
  const seven = Array.from({ length: 7 }, (_, i) => ({ caption: `c${i}`, frame: `f${i}` }));
  await assert.rejects(() => render({ label: "x", steps: seven }), /at most 6/);
});

const css = marketingCss();

test("the story's motion and sticky layout exist only inside the gate", () => {
  const uses = [...css.matchAll(/(animation-timeline\s*:\s*--lw-story|view-timeline-name\s*:\s*--lw-story|position\s*:\s*sticky;\s*top:\s*calc\(50svh|animation\s*:\s*lwStoryIn linear both, lwStoryOut)/g)];
  assert.ok(uses.length >= 13, `expected the timelines, the frame and part rules (found ${uses.length})`);
  for (const m of uses) {
    const chain = chainAt(css, m.index).join(" | ");
    assert.match(chain, /@supports\s*\(\s*animation-timeline\s*:\s*view\(\)\s*\)/, `outside @supports: ${chain}`);
    assert.match(chain, /@media\s+screen\s+and\s*\(min-width:\s*1024px\)\s+and\s*\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)/, `not gated: ${chain}`);
  }
});

test("six timelines are named, scoped and used", () => {
  for (let n = 1; n <= 6; n++) {
    assert.match(css, new RegExp(`timeline-scope:[^;]*--lw-story-${n}\\b`), `--lw-story-${n} not scoped`);
    assert.match(css, new RegExp(`view-timeline-name:\\s*--lw-story-${n};`), `--lw-story-${n} not named`);
    assert.match(css, new RegExp(`animation-timeline:\\s*--lw-story-${n}[;,]`), `--lw-story-${n} not used`);
  }
});

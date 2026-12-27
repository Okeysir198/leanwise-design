import { test } from "node:test";
import assert from "node:assert/strict";
import { renderBlock } from "./_render.mjs";
import { chainAt, marketingCss, marketingRules, splitSelectorList, decls } from "./_css.mjs";

// The server renders every scene's words, scene 1 active and the controls disabled until the
// block hydrates; the stylesheet shows every scene when scripting is off.
const render = (props) => renderBlock("registry/blocks/story-player.tsx", "StoryPlayer", props);
const STEPS = ["One", "Two", "Three"].map((n) => ({ stage: `Stage ${n}`, caption: `Caption ${n}`, frame: `Frame ${n}` }));
const LABELS = { play: "Play", pause: "Pause", seek: "Progress" };

test("every step and every scene is in the server HTML, in order, scene 1 active", async () => {
  const html = await render({ label: "How it works", title: "App", tag: "Illustrative data", labels: LABELS, steps: STEPS });
  for (const words of [STEPS.map((s) => s.caption), STEPS.map((s) => s.frame)]) {
    let at = 0;
    for (const w of words) {
      const i = html.indexOf(w, at);
      assert.ok(i >= at, `${w} missing or out of order`);
      at = i;
    }
  }
  assert.equal((html.match(/class="lw-player-scene"/g) ?? []).length, STEPS.length);
  assert.equal((html.match(/data-active="true"/g) ?? []).length, 1);
  assert.match(html, /<ol[^>]*aria-label="How it works"/);
  assert.match(html, /aria-current="step"/);
  assert.doesNotMatch(html, /inert|aria-hidden="true"[^>]*class="lw-player-scene"/, "no scene is hidden before hydration");
  assert.match(html, /aria-label="Play"/, "the server renders the paused state");
  assert.match(html, /role="slider"[^>]*aria-valuenow="1"/);
});

const css = marketingCss();
const scene = marketingRules().filter((r) => splitSelectorList(r.selector).some((s) => /lw-player-scene/.test(s)));

test("no scene is ever removed from the page: opacity only, never display none or visibility hidden", () => {
  assert.ok(scene.length >= 3, "read the scene rules");
  for (const r of scene) {
    const d = decls(r.body);
    if (/lw-player-scene\s*(\[data-active\])?\s*$/.test(r.selector)) {
      assert.notEqual(d.display, "none", r.selector);
      assert.notEqual(d.visibility, "hidden", r.selector);
    }
  }
});

test("every scene shows with scripting off and in print", () => {
  const at = css.indexOf(".lw-player-scene { opacity: 1; }");
  assert.ok(at > 0, "the fallback rule is missing");
  assert.match(chainAt(css, at).join(" | "), /@media \(scripting: none\), print/);
});

test("the in-scene motion runs only for a live player without a reduced-motion preference, and pauses with the clock", () => {
  const uses = [...css.matchAll(/animation:\s*lw(Reveal 0\.5s|Pop|Wipe|Cursor|Click)\b/g)];
  assert.ok(uses.length >= 5, `expected the part, pop, wipe, cursor and click animations (found ${uses.length})`);
  for (const m of uses) {
    const chain = chainAt(css, m.index);
    assert.match(chain.join(" | "), /prefers-reduced-motion:\s*no-preference/, `not gated: ${chain.join(" | ")}`);
    assert.match(chain.at(-1), /:is\(\.lw-player, \.lw-film\)\[data-live\] \.lw-player-scene\[data-active\]/, `not scoped to the playing scene: ${chain.at(-1)}`);
  }
  assert.match(css, /:is\(\.lw-player, \.lw-film\)\[data-running="false"\] \.lw-player-scene\[data-active\] :is\(\.lw-story-part[^{]*\{\s*animation-play-state:\s*paused;/);
  assert.match(css, /\[data-running="false"\] \.lw-player-scene\[data-active\] \.lw-story-cursor::after \{ animation-play-state: paused;/, "the press under the pointer stops with it");
  for (const [, name] of css.matchAll(/@keyframes ([\w-]+)/g)) assert.ok(css.split(name).length > 2, `nothing plays ${name}`);
});

test("the scroll story's gated rules reach only inside a .lw-story, never a player's frame", () => {
  const gated = marketingRules().filter((r) => chainAt(css, r.start + 1).some((c) => c.includes("timeline-scope")));
  assert.ok(gated.length >= 10, `read the story's gated rules (found ${gated.length})`);
  for (const r of gated)
    for (const sel of splitSelectorList(r.selector))
      assert.match(sel, /^\.lw-story(-step\b|\s|$)/, `${sel} would also reach a .lw-player`);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { renderBlock } from "./_render.mjs";
import { chainAt, marketingCss, marketingRules, splitSelectorList, decls } from "./_css.mjs";

// The server renders every chapter's words, chapter 1 active, never zoomed, and the controls
// disabled until the block hydrates; the stylesheet shows every chapter when scripting is off.
const render = (props) => renderBlock("registry/blocks/film-player.tsx", "FilmPlayer", props);
const CHAPTERS = ["One", "Two", "Three"].map((n, i) => ({
  stage: `Stage ${n}`,
  name: `Name ${n}`,
  caption: `Caption ${n}`,
  frame: `Frame ${n}`,
  focus: i === 1 ? [0.2, 0.8] : undefined,
}));
const PROPS = { title: "App", number: 2, slogan: "Slogan", tag: "Illustrative data", crumb: "Home › App", label: "App, chapter by chapter", labels: { play: "Play", pause: "Pause", seek: "Progress" }, chapters: CHAPTERS };

test("every chapter is in the server HTML, in order, chapter 1 active and nothing zoomed", async () => {
  const html = await render(PROPS);
  for (const words of [CHAPTERS.map((c) => c.frame), CHAPTERS.map((c) => c.caption), CHAPTERS.map((c) => c.name)]) {
    let at = 0;
    for (const w of words) {
      const i = html.indexOf(w, at);
      assert.ok(i >= at, `${w} missing or out of order`);
      at = i;
    }
  }
  assert.equal((html.match(/class="lw-player-scene lw-film-scene"/g) ?? []).length, CHAPTERS.length);
  assert.equal((html.match(/data-active="true"/g) ?? []).length, 1);
  assert.match(html, /<ol[^>]*aria-label="App, chapter by chapter"/);
  assert.match(html, /aria-current="step"/);
  assert.doesNotMatch(html, /data-zoom/, "the static state is never zoomed");
  assert.doesNotMatch(html, /inert|aria-hidden="true"[^>]*class="lw-player-scene/, "no chapter is hidden before hydration");
  assert.match(html, /aria-label="Play"/, "the server renders the paused state");
  assert.equal((html.match(/Home › App/g) ?? []).length, CHAPTERS.length, "each chapter draws the whole window");
});

const css = marketingCss();

test("every chapter shows with scripting off and in print, and the bar is hidden there", () => {
  const at = css.indexOf(".lw-film-scenes { display: flex;");
  assert.ok(at > 0, "the fallback rule is missing");
  assert.match(chainAt(css, at).join(" | "), /@media \(scripting: none\), print/);
});

test("no film rule removes a chapter: opacity only", () => {
  for (const r of marketingRules().filter((r) => splitSelectorList(r.selector).some((s) => /lw-film-scene/.test(s)))) {
    const d = decls(r.body);
    assert.notEqual(d.display, "none", r.selector);
    assert.notEqual(d.visibility, "hidden", r.selector);
  }
});

test("the camera's transitions run only for a live film without a reduced-motion preference", () => {
  const uses = [...css.matchAll(/\.lw-film\[data-live\] [^{]*\{\s*transition:/g)];
  assert.ok(uses.length >= 2, `expected the camera and dim transitions (found ${uses.length})`);
  for (const m of uses) assert.match(chainAt(css, m.index).join(" | "), /prefers-reduced-motion:\s*no-preference/);
  /* Only the clock sets data-zoom, so a zoomed or dimmed look can never be the static state. */
  for (const r of marketingRules().filter((r) => /lw-film-dim|\[data-focus\]/.test(r.selector) && /opacity:\s*1|box-shadow/.test(r.body)))
    assert.match(r.selector, /\[data-zoom\]|\[data-live\]/, `${r.selector} shows the camera without the clock`);
});

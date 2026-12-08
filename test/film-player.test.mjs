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

test("a plain chapter draws on the bare stage, and each chapter may carry its own window", async () => {
  const chapters = [{ ...CHAPTERS[0], plain: true }, { ...CHAPTERS[1], crumb: "Home › Other" }, CHAPTERS[2]];
  const html = await render({ ...PROPS, chapters });
  assert.equal((html.match(/class="lw-film-plain"/g) ?? []).length, 1);
  assert.equal((html.match(/class="lw-app"/g) ?? []).length, 2, "a plain chapter has no app window");
  assert.equal((html.match(/Home › Other/g) ?? []).length, 1);
  assert.equal((html.match(/Home › App/g) ?? []).length, 1);
});

test("groups replace the chapter list, and every chapter's words stay in the HTML", async () => {
  const groups = [{ from: 0, name: "Group A" }, { from: 2, name: "Group B" }];
  const html = await render({ ...PROPS, groups });
  assert.equal((html.match(/class="lw-player-step lw-film-chapter"/g) ?? []).length, groups.length);
  for (const g of groups) assert.ok(html.includes(g.name), `${g.name} missing`);
  for (const c of CHAPTERS) assert.ok(html.includes(c.caption) && html.includes(c.frame), `${c.caption} missing`);
  assert.equal((html.match(/aria-current="step"/g) ?? []).length, 1);
});

test("an unlisted group keeps its track mark but no button; the listed ones become numbered jumps", async () => {
  const groups = [{ from: 0, name: "Opening", listed: false }, { from: 1, name: "Group A" }, { from: 2, name: "Group B" }];
  const html = await render({ ...PROPS, groups });
  assert.match(html, /class="lw-film-controls" data-jumps="true"/);
  assert.equal((html.match(/class="lw-player-step lw-film-chapter"/g) ?? []).length, 2);
  assert.ok(!html.includes("Opening"), "an unlisted group has no button");
  assert.ok(html.includes("1 · <!-- -->") || html.includes("1 · "), "the first listed jump is numbered 1");
  assert.equal((html.match(/style="--lw-mark/g) ?? []).length, 2, "every group after the first keeps its mark");
  /* The opening is current, and it is unlisted: no jump claims it. */
  assert.equal((html.match(/aria-current="step"/g) ?? []).length, 0);
});

test("a voice adds a sound button, off, and the server sends no audio", async () => {
  const labels = { ...PROPS.labels, sound: "Sound on", mute: "Sound off" };
  const html = await render({ ...PROPS, labels, voice: "/voice.mp3" });
  assert.match(html, /aria-pressed="false"[^>]*aria-label="Sound on"|aria-label="Sound on"[^>]*aria-pressed="false"/);
  assert.doesNotMatch(html, /<audio|voice\.mp3|autoplay/i, "nothing fetches or plays the voice before a press");
  assert.doesNotMatch(await render(PROPS), /Sound on/, "no voice, no button");
});

test("the scan line plays only in a live film without a reduced-motion preference", () => {
  const uses = [...css.matchAll(/\.lw-app-scan::after \{\s*animation:/g)];
  assert.equal(uses.length, 1);
  assert.match(chainAt(css, uses[0].index).join(" | "), /prefers-reduced-motion:\s*no-preference/);
  const rest = marketingRules().find((r) => r.selector === ".lw-app-scan::after");
  assert.equal(decls(rest.body).opacity, "0", "the static state shows no scan line");
});

test("the track's marks follow each chapter's own length", async () => {
  const chapters = CHAPTERS.map((c, i) => ({ ...c, ms: [1000, 3000, 4000][i] }));
  const html = await render({ ...PROPS, chapters });
  assert.deepEqual([...html.matchAll(/--lw-mark:([\d.]+)/g)].map((m) => Number(m[1])), [0.125, 0.5]);
});

test("a transcript lists every caption, closed, and stays a closed list on paper (never hidden text)", async () => {
  const html = await render({ ...PROPS, transcript: "Read as text" });
  const list = html.slice(html.indexOf("<details"), html.indexOf("</details>"));
  assert.match(list, /^<details class="lw-film-transcript"><summary>Read as text<\/summary>/);
  for (const c of CHAPTERS) assert.ok(list.includes(c.caption), `${c.caption} missing`);
  assert.doesNotMatch(css, /lw-film-transcript[^{]*\{[^}]*display:\s*none/, "hiding it would hide text on paper");
});

test("the spec table stacks below 768px and keeps its head for assistive tech", () => {
  const at = css.indexOf(".lw-spec, .lw-spec :is(tbody, tr, th, td) { display: block; }");
  assert.ok(at > 0, "the stacking rule is missing");
  assert.match(chainAt(css, at).join(" | "), /max-width: 767\.98px/);
  const head = marketingRules().find((r) => r.selector === ".lw-spec thead" );
  assert.notEqual(decls(head.body).display, "none", "a hidden head would leave the cells unnamed");
});

test("a still draws one chapter's window with no clock or controls", async () => {
  const html = await renderBlock("registry/blocks/film-player.tsx", "FilmStill", { chapter: CHAPTERS[1], crumb: "Home › App" });
  assert.ok(html.includes("Frame Two") && html.includes("Home › App"));
  assert.equal((html.match(/class="lw-app"/g) ?? []).length, 1);
  assert.doesNotMatch(html, /<button|role="slider"|data-live|data-zoom/);
});

test("a transcript can carry its own lines and language (a translation of a film in another language)", async () => {
  const html = await render({ ...PROPS, transcript: { label: "Đọc dạng văn bản", lang: "vi", lines: ["một", "hai"] } });
  const details = html.match(/<details[^>]*class="lw-film-transcript"[^>]*>[\s\S]*?<\/details>/)?.[0] ?? "";
  assert.match(details, /^<details[^>]*lang="vi"/);
  assert.match(details, /<summary>Đọc dạng văn bản<\/summary>/);
  assert.deepEqual([...details.matchAll(/<li>([^<]*)<\/li>/g)].map((m) => m[1]), ["một", "hai"]);
});

// The app window's parts the film draws (owner, 2026-12-08): a four-column plan whose clause
// column has one width across the header and the rows, so "§" sits over its clauses; a test
// column read from the start, not pushed to the end like a two-column row's value; tabs with a
// current one; a step list; a bar of work; a dialog over the window.
test("app window parts: four-column rows, tabs, steps, bar, dialog", () => {
  const four = decls(marketingRules().find((r) => r.selector === '.lw-app-row[data-cols="4"]')?.body ?? "");
  const tracks = four["grid-template-columns"]?.split(/\s+(?![^(]*\))/) ?? [];
  assert.equal(tracks.length, 4, "a plan row has four columns");
  assert.doesNotMatch(tracks[2], /auto|fr/, "the clause column is a fixed width, the same in the header and every row");
  const last = decls(marketingRules().find((r) => r.selector === '.lw-app-row[data-cols="4"] > span:last-child')?.body ?? "");
  assert.equal(last["text-align"], "start", "the test column reads from the start");
  for (const sel of [".lw-app-tabs > span[aria-current]", '.lw-app-steps > li[data-state="done"] > svg', ".lw-app-bar > i", ".lw-app-dialog > .lw-app-card", '.lw-app-row[data-cols="status"]'])
    assert.ok(marketingRules().some((r) => splitSelectorList(r.selector).includes(sel)), `${sel} is styled`);
});

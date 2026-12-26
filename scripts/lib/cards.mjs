/* Every preview card: an .html file whose source carries an `@dsCard` marker.
   Both browser checks enumerate from here, and refuse an empty list. */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { attrs } from "./card-build.mjs";

const SKIP = new Set(["node_modules", "dist", "r", "fonts", "assets"]);

export function collectCards(ROOT) {
  const found = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith(".") || SKIP.has(e.name)) continue;
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".html") && readFileSync(p, "utf8").includes("@dsCard")) found.push(p);
    }
  };
  walk(ROOT);
  if (!found.length) throw new Error("no @dsCard pages found — refusing to report a clean run over nothing");
  return found.sort();
}

/* `LW_CARDS_URL` serves the repo root over http, for a browser that cannot read this checkout. */
export const served = (url) =>
  process.env.LW_CARDS_URL
    ? process.env.LW_CARDS_URL + new URL(url).pathname.slice(process.cwd().length)
    : url;

/* A card's marker: its viewport, and for a card that opens a menu the three lists of selectors, split at ";":
   `press` are pressed in turn, `shows` is what must then be visible, `closes` is pressed to close it again.
   `escape` names what has the focus when, opened once more, one press of Escape has to close it. */
export function readMarker(card) {
  const a = attrs(readFileSync(card, "utf8").split("\n", 1)[0]);
  const [width, height] = (a.viewport ?? "").split("x").map(Number);
  const list = (s) => (s ?? "").split(";").map((x) => x.trim()).filter(Boolean);
  return { width, height, press: list(a.press), shows: list(a.shows), closes: list(a.closes), escape: a.escape };
}

const settle = async (page, file, selectors, state) => {
  for (const s of selectors) {
    await page.locator(s).first().waitFor({ state, timeout: 5000 })
      .catch(() => { throw new Error(`${file}: ${s} is not ${state}`); });
  }
};
const pressAll = async (page, file, selectors) => {
  for (const s of selectors) {
    await page.locator(s).first().click({ timeout: 5000 }).catch((e) => { throw new Error(`${file}: ${s} cannot be pressed: ${String(e).split("\n")[0]}`); });
  }
};

/* Runs `steps`, then fails on any page error thrown meanwhile or an empty page: a crash unmounts everything. */
async function unbroken(page, file, when, steps) {
  const errors = [];
  const onErr = (e) => errors.push(String(e));
  page.on("pageerror", onErr);
  try {
    await steps();
    const kids = await page.evaluate(() => document.body.querySelectorAll("*").length);
    if (errors.length) throw new Error(`${file} threw while ${when}:\n  ${errors.join("\n  ")}`);
    if (!kids) throw new Error(`${file} has no elements after ${when}`);
  } finally {
    page.off("pageerror", onErr);
  }
}

/* Load a card at its own viewport, wait for fonts, open its menu, fail on any uncaught page error or an empty body. */
export async function openCard(page, ROOT, card) {
  const file = relative(ROOT, card);
  const { width, height, press, shows, closes } = readMarker(card);
  if (!(width > 0 && height > 0)) throw new Error(`${file}: no viewport="WxH" in its @dsCard marker`);
  if (press.length && !(shows.length && closes.length)) throw new Error(`${file}: a card with press= needs shows= and closes= too`);
  await unbroken(page, file, "rendering", async () => {
    await page.setViewportSize({ width, height });
    await page.goto(served(pathToFileURL(card).href), { waitUntil: "load" });
    await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important}" });
    await page.evaluate(() => document.fonts.ready);
    /* Recharts animates in JS (not CSS), so the style tag above cannot stop it: let it settle. */
    if (await page.evaluate(() => !!document.querySelector(".recharts-wrapper"))) await page.waitForTimeout(2000);
    await pressAll(page, file, press);
    await settle(page, file, shows, "visible");
  });
}

/* The menu an opened card shows: still open, then closed by the press its marker names, and by Escape where it says so. False for a card without one. */
export async function closeMenu(page, ROOT, card) {
  const file = relative(ROOT, card);
  const { press, shows, closes, escape } = readMarker(card);
  if (!closes.length) return false;
  await unbroken(page, file, "closing its menu", async () => {
    await settle(page, file, shows, "visible");
    await pressAll(page, file, closes);
    await settle(page, file, shows, "hidden");
    if (!escape) return;
    await pressAll(page, file, press);
    await settle(page, file, shows, "visible");
    await page.locator(escape).first().focus();
    await page.keyboard.press("Escape");
    await settle(page, file, shows, "hidden");
  });
  return true;
}

export const setTheme = (page, dark) => page.evaluate((d) => {
  document.documentElement.classList.toggle("dark", d);
  return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}, dark);

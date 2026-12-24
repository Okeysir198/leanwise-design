import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { DropdownMenu } from "radix-ui";
import { renderBlock, renderTree } from "./_render.mjs";
import { THEME_BOOTSTRAP, THEME_KEY, storedTheme, paintTheme } from "../theme-script.js";

// The page is CDN-cached with no Vary: the toggle's server HTML must not depend on the
// visitor's stored theme, and the bootstrap must paint that theme before React runs.
const render = (props = {}) => renderBlock("registry/blocks/theme-toggle.tsx", "ThemeToggle", props);

/** Renders with a visitor who stored "dark" in both localStorage and the cookie. */
async function asDarkVisitor(fn) {
  globalThis.document = { cookie: "lw-theme=dark" };
  globalThis.localStorage = { getItem: () => "dark", setItem() {} };
  try { return await fn(); } finally { delete globalThis.document; delete globalThis.localStorage; }
}

test("server HTML is the fixed default whatever the visitor stored", async () => {
  for (const [props, label] of [[{}, "System"], [{ binary: true }, "Light. Switch to Dark"]]) {
    const clean = await render(props);
    assert.match(clean, new RegExp(`aria-label="Theme: ${label}"`), `${JSON.stringify(props)}: the default does not state what it shows`);
    assert.equal(await asDarkVisitor(() => render(props)), clean, `${JSON.stringify(props)}: the stored theme leaked into the server render`);
  }
  assert.notEqual(await render({ binary: true }), await render(), "binary renders the same as the cycle");
});

test("binary picks its icon from the painted .dark, by CSS", async () => {
  const html = await render({ binary: true });
  assert.match(html, /<svg[^>]*lucide-sun[^>]*\[:root\.dark_&amp;\]:hidden/);
  assert.match(html, /<svg[^>]*lucide-moon[^>]*hidden \[:root\.dark_&amp;\]:block/);
});

test("defaultTheme sets the server render", async () => {
  assert.match(await render({ binary: true, defaultTheme: "dark" }), /aria-label="Theme: Dark. Switch to Light"/);
  assert.match(await render({ defaultTheme: "dark" }), /data-mode="dark"/);
});

test("the target grows to 44px on a coarse pointer", async () => {
  assert.match(await render(), /pointer-coarse:size-11/);
});

/** A fake page: storage, cookie, matchMedia and an <html> that records what is painted. */
function fakePage({ ls, cookie = "", prefersDark = false, lsThrows = false, mmThrows = false, themeDefault = null }) {
  const classes = new Set();
  const attrs = {};
  const ctx = {
    localStorage: { getItem: (k) => { if (lsThrows) throw new Error("blocked"); return k === "lw-theme" ? ls ?? null : null; } },
    document: {
      cookie,
      documentElement: {
        classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) },
        setAttribute: (k, v) => { attrs[k] = v; },
        getAttribute: (k) => (k === "data-theme-default" ? themeDefault : null),
      },
    },
    matchMedia: () => { if (mmThrows) throw new Error("no matchMedia"); return { matches: prefersDark }; },
  };
  ctx.window = ctx;
  ctx.painted = () => ({ dark: classes.has("dark"), theme: attrs["data-theme"] });
  return ctx;
}

function boot(page) {
  const ctx = fakePage(page);
  vm.runInNewContext(THEME_BOOTSTRAP, ctx);
  return ctx.painted();
}

const CASES = [
  ["localStorage wins over the cookie", { ls: "dark", cookie: "lw-theme=light" }, "dark"],
  ["the cookie when localStorage is empty", { cookie: "a=1; lw-theme=dark" }, "dark"],
  ["an invalid stored value falls through to the cookie", { ls: "sepia", cookie: "lw-theme=dark" }, "dark"],
  ["system follows prefers-color-scheme", { prefersDark: true }, "dark"],
  ["system, light preference", { prefersDark: false }, "light"],
  ["explicit light beats a dark preference", { cookie: "lw-theme=light", prefersDark: true }, "light"],
  ["blocked storage still reads the cookie", { lsThrows: true, cookie: "lw-theme=dark" }, "dark"],
  ["a look-alike cookie is ignored", { cookie: "xlw-theme=dark; lw-theme=darkest" }, "light"],
  ["data-theme-default applies when nothing is stored", { themeDefault: "dark" }, "dark"],
  ["data-theme-default beats the system preference", { themeDefault: "light", prefersDark: true }, "light"],
  ["a stored choice beats data-theme-default", { cookie: "lw-theme=light", themeDefault: "dark" }, "light"],
  ["a stored system beats data-theme-default", { ls: "system", themeDefault: "dark" }, "light"],
  ["an invalid data-theme-default is system", { themeDefault: "sepia", prefersDark: true }, "dark"],
];

for (const [name, page, want] of CASES) {
  test(`bootstrap: ${name}`, () => {
    const got = boot(page);
    assert.deepEqual(got, { dark: want === "dark", theme: want });
  });
}

test("the bootstrap reads the key the hook writes", () => {
  const keys = new Set(THEME_BOOTSTRAP.match(/lw-[a-z]+/g));
  assert.deepEqual([...keys], [THEME_KEY]);
});

/** The same fake page as boot(), through the functions useTheme runs. */
function viaHook(page) {
  const ctx = fakePage(page);
  const saved = Object.fromEntries(["localStorage", "document", "window"].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  for (const k of ["localStorage", "document", "window"]) Object.defineProperty(globalThis, k, { value: ctx[k], configurable: true, writable: true });
  try {
    paintTheme(storedTheme());
  } finally {
    for (const [k, d] of Object.entries(saved)) d ? Object.defineProperty(globalThis, k, d) : delete globalThis[k];
  }
  return ctx.painted();
}

for (const [name, page] of CASES) {
  test(`bootstrap and useTheme agree: ${name}`, () => assert.deepEqual(boot(page), viaHook(page)));
}

test("bootstrap never throws into the page", () => {
  assert.doesNotThrow(() => boot({ mmThrows: true }));
});

test("describe words the name from the current and next labels", async () => {
  const describe = (cur, next) => `Giao diện: ${cur}. Chuyển sang ${next}`;
  const labels = { theme: "Giao diện", light: "Sáng", dark: "Tối", system: "Hệ thống" };
  assert.match(await render({ binary: true, labels, describe }), /aria-label="Giao diện: Sáng. Chuyển sang Tối"/);
  assert.match(await render({ labels, describe }), /aria-label="Giao diện: Hệ thống. Chuyển sang Sáng"/, "the cycle's next is not light after system");
});

/* The stock content is a portal, which renders nothing on the server: Radix's own holds the row. */
test("theme-menu: one row of a menu that names the choice in force, in the app's words", async () => {
  const labels = { theme: "Giao diện", light: "Sáng", dark: "Tối", system: "Theo thiết bị" };
  const row = (props) => renderTree("registry/blocks/theme-menu.tsx", (M, h) =>
    h(DropdownMenu.Root, { open: true }, h(DropdownMenu.Trigger), h(DropdownMenu.Content, null, h(M.ThemeMenu, props))));
  assert.match(await row({ labels }), /role="menuitem"[^]*lucide-monitor[^]*Giao diện<span[^>]*>Theo thiết bị<\/span>/);
  assert.match(await row({ defaultTheme: "dark" }), /lucide-moon[^]*Theme<span[^>]*>Dark<\/span>/);
});

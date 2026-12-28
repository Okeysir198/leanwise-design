/* What only a key press shows, read on blocks rendered into an open card page:
   the Caps Lock line of two password fields, and a control reached backwards under a phone's bars. */
import { NAMESPACE } from "./bundle.mjs";

const render = (page, build) => page.evaluate(([ns, src]) => {
  document.body.innerHTML = '<div id="keys"></div>';
  window.ReactDOM.createRoot(document.getElementById("keys")).render(new Function("N", "h", `return ${src}`)(window[ns], window.React.createElement));
}, [NAMESPACE, build]).then(() => page.waitForSelector("#keys > *"));

export async function keyChecks(page) {
  const problems = [];
  let checked = 0;
  const need = (ok, msg) => { checked++; if (!ok) problems.push(`keys: ${msg}`); };

  /* Simulated events: the browser's own key press carries no Caps Lock. */
  await render(page, `h("form", null, h(N.PasswordInput, { id: "a", "aria-label": "A" }), h(N.PasswordInput, { id: "b", "aria-label": "B" }))`);
  const press = (id, caps) => page.evaluate(async ([id, caps]) => {
    const el = document.getElementById(id);
    el.focus();
    el.dispatchEvent(caps === null ? new Event("keydown", { bubbles: true }) : new KeyboardEvent("keydown", { key: "a", bubbles: true, modifierCapsLock: caps }));
    await new Promise((r) => setTimeout(r, 60));
    return [...document.querySelectorAll("#keys [role=status]")].map((s) => Boolean(s.textContent)).join();
  }, [id, caps]);
  for (const [id, caps, lines, what] of [
    ["a", true, "true,false", "Caps Lock on shows the line of that field"],
    ["b", true, "true,true", "the second field shows its own line too"],
    ["b", false, "false,false", "Caps Lock off in one field clears the line of both"],
    ["a", true, "true,false", "Caps Lock on again shows the line again"],
    ["a", null, "true,false", "a key event that knows no Caps Lock leaves the line"],
  ]) {
    const seen = await press(id, caps);
    need(seen === lines, `${what}: expected ${lines}, saw ${seen}`);
  }

  /* A page scrolled down, its header away; Shift+Tab to a row the top edge cuts. */
  const size = page.viewportSize();
  await page.setViewportSize({ width: 375, height: 600 });
  for (const notice of [false, true]) {
    await render(page, `h("div", null, h(N.AppHeader, { brand: "B", items: [{ title: "A", href: "#a" }] }),
      ${notice ? `h(N.NoticeBar, null, "No connection"),` : ""}
      h("main", null, Array.from({ length: 40 }, (_, i) => h("p", { key: i }, h("button", { id: "r" + i, style: { height: 48 } }, "Row " + i)))))`);
    let returned = 0;
    for (const cut of [4, 16, 32, 44]) {
      const at = await page.evaluate(async (cut) => {
        const rest = (ms) => new Promise((r) => setTimeout(r, ms));
        scrollTo(0, 0); await rest(60);
        const row = document.getElementById("r20"), y = row.getBoundingClientRect().top + scrollY;
        scrollTo(0, y - 200); await rest(60);
        document.getElementById("r21").focus({ preventScroll: true });
        scrollTo(0, y + cut); await rest(300);
        return document.querySelector("[data-slot=app-header]").hasAttribute("data-away");
      }, cut);
      need(at, `the header did not step aside (row cut by ${cut}px)`);
      await page.keyboard.press("Shift+Tab");
      await page.waitForTimeout(350);
      const r = await page.evaluate(() => {
        const foot = Math.max(...[...document.querySelectorAll("[data-slot=app-header], [data-slot=notice-bar]")].map((b) => b.getBoundingClientRect().bottom));
        return { id: document.activeElement.id, top: Math.round(document.activeElement.getBoundingClientRect().top), foot: Math.round(foot), away: document.querySelector("[data-slot=app-header]").hasAttribute("data-away") };
      });
      if (!r.away) returned++;
      need(r.id === "r20" && r.top >= r.foot + 4, `a focused row or its ring lies under the bars${notice ? " with a notice" : ""} (cut by ${cut}px): ${JSON.stringify(r)}`);
    }
    need(returned > 0, "the header never came back, so nothing was measured");
    /* A control of the header itself keeps its place: focusing it must not move the page. */
    const moved = await page.evaluate(async () => {
      const rest = (ms) => new Promise((r) => setTimeout(r, ms));
      scrollTo(0, 900); await rest(80); scrollTo(0, 700); await rest(300);
      const before = scrollY;
      const header = document.querySelector("[data-slot=app-header]"), menu = header.querySelector("summary");
      const shown = !header.hasAttribute("data-away");
      menu.focus(); await rest(120);
      return { shown, focused: menu.matches(":focus-visible"), by: scrollY - before };
    });
    need(moved.shown && moved.focused && moved.by === 0, `focus on the header's menu moved the page, or was not measured: ${JSON.stringify(moved)}`);
  }
  await page.setViewportSize(size);
  return { problems, checked };
}

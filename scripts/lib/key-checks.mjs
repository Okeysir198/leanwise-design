/* What only a key press shows, read on blocks rendered into an open card page:
   the Caps Lock line of two password fields, and a control reached backwards under a header's bars,
   on a phone and where the header stands alone on a wider screen, and five titles in the narrowest bottom nav.
   Then what only a finger shows. */
import { NAMESPACE } from "./bundle.mjs";
import { compareShots } from "./png.mjs";

/* `shown`: what tells that it is drawn; a window draws outside its root. */
const render = (page, build, shown = "#keys > *") => page.evaluate(([ns, src]) => {
  /* The tree before goes first, with what it listens to on the window. */
  window.keysRoot?.unmount();
  document.body.innerHTML = '<div id="keys"></div>';
  window.keysRoot = window.ReactDOM.createRoot(document.getElementById("keys"));
  window.keysRoot.render(new Function("N", "h", `return ${src}`)(window[ns], window.React.createElement));
}, [NAMESPACE, build]).then(() => page.waitForSelector(shown));

/* A bottom nav of one section. */
const NAV = `h(N.BottomNav, { items: [{ title: "A", href: "#a", icon: "svg", current: true }] })`;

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
  for (const [width, notice] of [[375, false], [375, true], [900, false], [900, true]]) {
    await page.setViewportSize({ width, height: 600 });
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
      need(r.id === "r20" && r.top >= r.foot + 4, `a focused row or its ring lies under the bars${notice ? " with a notice" : ""} (${width}px, cut by ${cut}px): ${JSON.stringify(r)}`);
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
  /* Five sections on the narrowest phone: every title whole. */
  await page.setViewportSize({ width: 320, height: 600 });
  await render(page, `h(N.BottomNav, { items: ["Tổng quan", "Kiểm tra", "Báo cáo", "Nhân viên", "Cài đặt"].map((title, i) => ({ title, href: "#" + i, icon: "svg", current: !i })) })`);
  const cut = await page.evaluate(() => [...document.querySelectorAll("[data-slot=bottom-nav-link] > span")].filter((t) => t.scrollWidth > t.clientWidth).map((t) => t.textContent));
  need((await page.locator("[data-slot=bottom-nav-link]").count()) === 5 && !cut.length, `a title of the bottom nav is cut at 320px: ${cut.join(", ")}`);

  /* Four pages and the menu: the same width each. The menu opens with a press, holds every other page whole, and a press on one closes it. */
  await render(page, `h(N.BottomNav, { items: ["Tổng quan", "Kiểm tra", "Báo cáo", "Công việc"].map((title, i) => ({ title, href: "#" + i, icon: "svg" })),
    menu: h(N.BottomNavMenu, { items: Array.from({ length: 14 }, (_, i) => ({ title: "Page " + i, href: "#p" + i, current: i === 3 })), account: h(N.UserLabel, { user: { name: "Lan Nguyen", initials: "LN", email: "lan@example.com" } }), footer: h(N.Button, { id: "out" }, "Out") }) })`);
  const bar = await page.evaluate(() => [...document.querySelectorAll("[data-slot=bottom-nav-link]")].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), getComputedStyle(e).color, e.querySelector("span").scrollWidth > e.querySelector("span").clientWidth].join("|"); }));
  const last = bar.at(-1).split("|"), plain = bar[0].split("|");
  need(bar.length === 5 && last[0] === "64" && last[1] === plain[1] && last[2] !== plain[2] && !bar.some((b) => b.endsWith("true")), `the menu entry does not stand like the four pages beside it, or is not marked: ${bar.join("  ")}`);
  await page.click("button[data-slot=bottom-nav-link]");
  await page.waitForSelector("[data-slot=sheet-content]");
  await page.waitForTimeout(350);
  const sheet = await page.evaluate(() => { const c = document.querySelector("[data-slot=sheet-content]"), r = c.getBoundingClientRect(), x = c.querySelector("[data-slot=sheet-close], [data-slot=button][aria-label=Close]").getBoundingClientRect(), a = c.querySelector("a").getBoundingClientRect(); return { top: Math.round(r.top), foot: Math.round(innerHeight - r.bottom), clear: a.top >= x.bottom, head: Math.round(a.top - r.top), on: document.activeElement === c, pages: c.querySelectorAll("a").length, scrolls: c.scrollHeight > c.clientHeight, wide: c.scrollWidth - c.clientWidth }; });
  need(sheet.top >= 80 && sheet.foot === 0 && sheet.clear && sheet.head <= 72 && sheet.on && sheet.pages === 14 && sheet.scrolls && sheet.wide <= 0, `the phone's menu does not hold its pages above the foot, its person takes two lines, or a button in it took the focus: ${JSON.stringify(sheet)}`);
  /* Any link closes it, the person's too; so does a new path, and a width where the entry is gone, but not one where the row keeps it. */
  const menus = async (row, act) => {
    await page.setViewportSize({ width: 320, height: 600 });
    await render(page, `h(function Two() { const [at, go] = React.useState(0); window.goTo = go; return h(N.BottomNav, { row: ${row}, items: [], menu: h(N.BottomNavMenu, { closeKey: at, defaultOpen: true, items: [{ title: "A", href: "#a" }], account: h("a", { id: "me", href: "#me" }, "Lan") }) }); })`, "[data-slot=sheet-content]");
    await page.waitForTimeout(300);
    await act();
    await page.waitForTimeout(450);
    return page.locator("[data-slot=sheet-content]").count();
  };
  const click = (sel) => () => page.evaluate((sel) => document.querySelector(sel).click(), sel), widen = () => page.setViewportSize({ width: 900, height: 600 });
  const left = [await menus(false, click("[data-slot=sheet-content] nav a")), await menus(false, click("#me")), await menus(false, () => page.evaluate(() => window.goTo(1))), await menus(false, widen), await menus(true, widen)];
  need(left.join() === "0,0,0,0,1", `the phone's menu stays open after a page, the person, a new path or a wide screen, or closes where the row keeps its entry: ${left}`);
  /* The focus goes back to the entry from the X, not after a page was chosen: the new page's title would be skipped. */
  const focused = [];
  for (const sel of ["[data-slot=sheet-content] nav a", "[data-slot=sheet-close]"]) {
    await menus(false, async () => { await page.keyboard.press("Escape"); await page.waitForTimeout(450); await page.click("button[data-slot=bottom-nav-link]"); await page.waitForTimeout(450); await click(sel)(); });
    focused.push(await page.evaluate(() => document.activeElement.dataset.slot ?? document.activeElement.tagName));
  }
  need(focused.join() === "BODY,bottom-nav-link", `the focus after the phone's menu closed by a page, then by its X: ${focused}`);
  /* It goes back too when nobody left: a new tab, the page that is open already, also with a filter in its address, the X of a menu an app kept open at a link.
     From a sub-page to its section, which is `current`, somebody did. Where the app stops the change, nobody did; without a
     `closeKey` the menu cannot tell, and a page that changes under the same address is one. */
  const back = [];
  for (const way of ["tab", "same", "filtered", "kept", "section", "query", "stopped", "unknown", "inside"]) {
    await page.evaluate((q) => history.replaceState(null, "", location.pathname + q), way === "filtered" || way === "query" ? "?q=abc" : "");
    await render(page, `h(function Two() { const [open, set] = React.useState(false), n = React.useRef(0), [at, go] = React.useState(0); window.goTo = go; return h(N.BottomNav, { items: [], menu: h(N.BottomNavMenu, { closeKey: ${way === "unknown" ? "undefined" : "at"}, open, onOpenChange: (to) => { if (!to && ${way === "kept"} && !n.current++) return; set(to); }, items: [{ title: "A", href: ${way === "same" ? "location.href" : way === "filtered" ? "location.pathname" : way === "query" ? `"?q=other"` : `"#${way}"`}, current: ${way === "section"} }] }) }); })`, "button[data-slot=bottom-nav-link]");
    await page.click("button[data-slot=bottom-nav-link]");
    await page.waitForTimeout(450);
    await page.evaluate(([ctrlKey, goes, inside]) => {
      const a = document.querySelector("[data-slot=sheet-content] nav a");
      document.addEventListener("click", (e) => { e.preventDefault(); if (goes) history.pushState(null, "", a.href); if (inside) window.goTo(1); }, { once: true });
      a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey }));
    }, [way === "tab", way === "section" || way === "query", way === "inside"]);
    if (way === "kept") { await page.waitForTimeout(200); await click("[data-slot=sheet-close]")(); }
    await page.waitForTimeout(["stopped", "unknown", "inside"].includes(way) ? 2200 : 450);
    back.push(await page.evaluate(() => document.activeElement.dataset.slot ?? document.activeElement.tagName));
  }
  const entry = "bottom-nav-link";
  need(back.join() === `${entry},${entry},${entry},${entry},BODY,BODY,${entry},BODY,BODY`, `the focus after the phone's menu closed by a new tab, the open page, the same with a filter in the address, the X of a menu kept open, a section from its sub-page, a page chosen by its query, a change the app stopped, the same without a closeKey, and a page under the same address: ${back}`);
  /* The app asks first: the focus stays in the question, then goes to the entry when the person stays. A page that comes late takes it from the entry,
     and one that comes soon never finds it there. */
  const holds = () => page.evaluate(() => { const at = document.activeElement; return at.id || at.dataset.slot || at.tagName; });
  const ASKS = { window: `h(N.AlertDialog, { open: ask, onOpenChange: set }, h(N.AlertDialogContent, { "aria-describedby": undefined }, h(N.AlertDialogTitle, null, "Leave?"), h(N.AlertDialogCancel, { id: "stay" }, "Stay")))`,
    native: `ask ? h("dialog", { ref: (e) => { if (e && !e.open) e.showModal(); } }, h("button", { id: "stay", onClick: () => set(false) }, "Stay")) : null`, none: "null" };
  for (const [way, question] of Object.entries(ASKS)) {
    await render(page, `h(function Asks() { const [ask, set] = React.useState(false), [at, go] = React.useState(0); window.goTo = go;
      return h("div", { onClick: (e) => { if (e.target.closest("a")) { e.preventDefault(); set(true); } } },
        h(N.BottomNav, { items: [], menu: h(N.BottomNavMenu, { closeKey: at, items: [{ title: "A", href: "#late" }] }) }), ${question}); })`, "button[data-slot=bottom-nav-link]");
    await page.click("button[data-slot=bottom-nav-link]");
    await page.waitForTimeout(450);
    const seen = [];
    for (const act of [click("[data-slot=sheet-content] nav a"), ...(way === "none" ? [] : [click("#stay")]), () => page.evaluate(() => window.goTo(1))]) {
      await act();
      await page.waitForTimeout(600);
      seen.push(await holds());
    }
    need(seen.join() === (way === "none" ? "BODY,BODY" : `stay,${entry},BODY`), `the focus while the app asks before a page change (${way}), after "Stay", and once the page came after all: ${seen}`);
  }

  /* A wrong field stays red while it has the focus, with a ring of its own. */
  await render(page, `h("div", { id: "wrong", className: "grid gap-4" }, h(N.Input, { "aria-invalid": true }), h(N.Textarea, { "aria-invalid": true }), h(N.NativeSelect, { "aria-invalid": true }), h(N.Select, null, h(N.SelectTrigger, { "aria-invalid": true })), h(N.InputGroup, null, h(N.InputGroupInput, { "aria-invalid": true })), h(N.Input, null))`, "#wrong");
  const fields = page.locator("#wrong :is(input, textarea, select:not([aria-hidden]), button)"), tones = [];
  for (let i = 0; i < await fields.count(); i++) {
    /* By key: a button shows its ring only then. */
    if (i) await page.keyboard.press("Tab");
    else await fields.first().focus();
    await page.waitForTimeout(300);
    tones.push(await fields.nth(i).evaluate((el) => {
      const probe = document.body.appendChild(Object.assign(document.createElement("i"), { style: "color: var(--destructive)" })), red = getComputedStyle(probe).color;
      probe.remove();
      const s = getComputedStyle(el.closest("[data-slot=input-group]") ?? el);
      return document.activeElement === el && s.borderTopColor === red && s.boxShadow.includes(`${red} 0px 0px 0px 2px`);
    }));
  }
  need(tones.join() === "true,true,true,true,true,false", `a wrong field with the focus is not red, or a right one is (input, textarea, native select, select, group, right input): ${tones}`);

  /* A radio or checkbox the app leaves to the browser: in dark an empty one has the colours of a field at the size it had; a chosen one, and all in light, are the browser's. */
  await render(page, `h("div", { id: "own" }, ...["radio", "checkbox"].flatMap((type) => [false, true].map((on) => h("input", { type, key: type + on, name: type + on, defaultChecked: on }))))`, "#own");
  const drawn = (dark) => page.evaluate((dark) => {
    const was = document.documentElement.className;
    document.documentElement.classList.toggle("dark", dark);
    const probe = document.body.appendChild(Object.assign(document.createElement("i"), { style: "color: var(--input)" })), edge = getComputedStyle(probe).color;
    const out = [...document.querySelectorAll("#own input")].map((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return `${s.appearance === "none" && s.borderTopColor === edge}:${r.width}x${r.height}`; }).join();
    probe.remove();
    document.documentElement.className = was;
    return out;
  }, dark);
  const inDark = await drawn(true), inLight = await drawn(false);
  need(inDark === "true:13x13,false:13x13,true:13x13,false:13x13" && !inLight.includes("true"), `an empty radio or checkbox of the browser's own keeps its grey in dark, changes its size, or is redrawn in light or when chosen: ${inDark} / ${inLight}`);

  /* A tall text area reached with Tab while only its first line is in view: the whole box comes clear of the bar at the foot. */
  for (const [what, bar] of [["bottom nav", NAV], ["save bar", `h(N.SaveBar, { changed: true, onUndo() {} })`],
    ["bottom nav, after a save bar left", `h(function Two() { const [changed, set] = React.useState(true); React.useEffect(() => { const t = setTimeout(set, 30, false); return () => clearTimeout(t); }, []); return h("div", null, ${NAV}, h(N.SaveBar, { changed, onUndo() {} })); })`]]) {
    await page.setViewportSize({ width: 320, height: 568 });
    await render(page, `h("form", { style: { padding: 16 } }, h("button", { id: "before", type: "button" }, "A"), h("div", { style: { height: 900 } }), h(N.Textarea, { id: "area", style: { height: 200 } }), h("div", { style: { height: 900 } }), ${bar})`);
    await page.waitForTimeout(100);
    const start = await page.evaluate(() => { document.getElementById("before").focus({ preventScroll: true }); scrollTo(0, document.getElementById("area").getBoundingClientRect().top + scrollY - innerHeight + 130); return scrollY; });
    await page.keyboard.press("Tab");
    await page.waitForTimeout(150);
    const area = await page.evaluate(() => { const bar = document.querySelector("[data-slot=bottom-nav], [data-slot=save-bar]").getBoundingClientRect(); return { on: document.activeElement.id, room: Math.round(bar.top - document.getElementById("area").getBoundingClientRect().bottom) }; });
    need(start > 0 && area.on === "area" && area.room >= 4, `a text area reached with Tab stays behind the ${what}: ${JSON.stringify(area)}`);
    /* A Tab that left the page never came up; the click that follows leaves the page where it is. */
    const box = await page.evaluate((y) => { document.activeElement.blur(); window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" })); scrollTo(0, y); const r = document.getElementById("area").getBoundingClientRect(); return { x: r.left + 40, y: r.top + 15, from: scrollY }; }, start);
    await page.mouse.click(box.x, box.y);
    await page.waitForTimeout(100);
    const clicked = await page.evaluate(() => ({ on: document.activeElement.id, at: scrollY }));
    need(clicked.on === "area" && clicked.at === box.from, `a click into a text area moved the page from ${box.from}: ${JSON.stringify(clicked)}`);
  }

  /* Beside a keyboard a phone has no room for the drawing of the sign-in page. */
  const boards = [];
  for (const width of [375, 900, 1200]) {
    await page.setViewportSize({ width, height: 700 });
    await render(page, `h(N.LoginCard, { title: "Sign in", aside: h("div", null, h("p", { id: "line" }, "Brand"), h(N.HexBoard, { cells: [{ tone: "done" }], label: "Lots" })) }, h(N.Input, { "aria-label": "Email" }))`);
    boards.push(await page.evaluate(() => [document.querySelector("[data-slot=hex-board]"), document.getElementById("line")].map((el) => el.getClientRects().length > 0).join()));
  }
  need(boards.join(" ") === "false,true true,true true,true", `the drawing of the sign-in page shows on a phone, or is missing from md up: ${boards.join(" ")}`);
  /* A phone on its side: no drawing, and the form's button in view. Beside the form the panel is a third, its drawing in the middle. A notice that says nothing takes no room. */
  const signIn = `h(N.LoginCard, { title: "Sign in", notice: h(() => null), aside: h("div", { className: "flex flex-col gap-5 p-5" }, h("p", { className: "text-2xl" }, "Brand"), h("p", { className: "text-2xl" }, "One line about it."), h(N.HexBoard, { cells: Array.from({ length: 12 }, () => ({ tone: "done" })), rows: 3, scale: 0.8, label: "Lots" })) },
    h("div", { id: "form" }, h(N.Label, { htmlFor: "e" }, "Email"), h(N.Input, { id: "e" }), h(N.Label, { htmlFor: "p" }, "Password"), h(N.PasswordInput, { id: "p" }), h(N.Button, { id: "go", className: "mt-4 w-full" }, "Sign in")))`;
  const seenAt = async (width, height) => {
    await page.setViewportSize({ width, height });
    await render(page, signIn);
    return page.evaluate(() => {
      const at = (sel) => document.querySelector(sel).getBoundingClientRect(), panel = at("[data-slot=login-aside]"), board = at("[data-slot=hex-board]"), svg = at("[data-slot=hex-board] > svg");
      return { part: panel.width / innerWidth, board: board.height > 0, off: Math.round(Math.abs(svg.left + svg.right - board.left - board.right) / 2), under: Math.round(at("#go").bottom - innerHeight), notice: at("#form").top - document.getElementById("form").parentElement.getBoundingClientRect().top };
    });
  };
  const side = await seenAt(844, 390), beside = await seenAt(1440, 900), least = await seenAt(1024, 768);
  need(!side.board && side.under <= 0, `on a phone on its side the sign-in page shows its drawing, or its button is out of view: ${JSON.stringify(side)}`);
  need(beside.board && Math.abs(beside.part - 1 / 3) < 0.01 && Math.abs(least.part - 384 / 1024) < 0.01 && beside.off <= 1, `the brand panel is not a third of the page, or its drawing is off its middle: ${JSON.stringify([beside, least])}`);
  need(side.notice === 0, `a notice that says nothing takes ${side.notice}px above the form`);
  await page.setViewportSize({ width: 844, height: 390 });
  await render(page, `h(N.LoginCard, { title: "Code", aside: h("p", { className: "py-5" }, "Brand"), corner: h(N.Button, { id: "corner", className: "min-h-11" }, "VI") }, h(N.Input, { "aria-label": "Code" }))`);
  const low = await page.evaluate(() => document.querySelector("[data-slot=login-aside]").getBoundingClientRect().bottom - document.getElementById("corner").getBoundingClientRect().bottom);
  need(low >= 4, `a low brand band leaves ${low}px under its language button, less than a ring`);
  await page.setViewportSize({ width: 320, height: 568 });

  /* In dark a field is one step above the card, not the stock mix with its bright edge. */
  await render(page, `h(N.Card, { className: "dark" }, h(N.Input, { id: "field", "aria-label": "Name" }), h("i", { id: "want", style: { background: "var(--field)" } }))`);
  const field = await page.evaluate(() => ["field", "want"].map((id) => getComputedStyle(document.getElementById(id)).backgroundColor));
  need(field[0] === field[1] && field[1] !== "rgba(0, 0, 0, 0)", `a dark field is not painted in the field role: ${field.join(" / ")}`);

  /* A field the browser filled in is painted like one that was typed in: the same picture but for the smoothed
     edge of its corners and of three password dots (30 pixels; one missing rule changes 120 and more), also with the focus and where the value is refused. */
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  for (const ground of ["bg-background text-foreground", "dark bg-background text-foreground", "bg-panel text-panel-foreground"]) {
    await render(page, `h("form", { id: "filled", className: "${ground} flex flex-col gap-3 p-4" }, h(N.Input, { id: "mail", "aria-label": "Email", defaultValue: "lan@example.com" }), h(N.Field, { "data-invalid": true }, h(N.Input, { id: "bad", "aria-label": "Name", "aria-invalid": true, defaultValue: "Lan" })), h(N.PasswordInput, { id: "pass", "aria-label": "Password", defaultValue: "abc" }))`);
    await page.addStyleTag({ content: "#filled input { caret-color: transparent !important }" });
    const { root } = await cdp.send("DOM.getDocument");
    for (const id of ["mail", "bad", "pass"]) {
      const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: `#${id}` });
      const box = await page.evaluate((id) => { const f = document.getElementById("filled").getBoundingClientRect(), el = document.getElementById(id), r = (el.closest("[data-slot=input-group]") ?? el).getBoundingClientRect(); return { left: r.left - f.left, right: r.right - f.left, top: r.top - f.top, bottom: r.bottom - f.top }; }, id);
      for (const focused of [false, true]) {
        const shot = async (forcedPseudoClasses) => {
          await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses });
          const filled = await page.evaluate(([id, focused]) => { const el = document.getElementById(id); focused ? el.focus() : el.blur(); return el.matches(":autofill"); }, [id, focused]);
          await page.waitForTimeout(200);
          return { filled, png: await page.locator("#filled").screenshot() };
        };
        const typed = await shot([]), filled = await shot(["autofill"]);
        if (id !== "pass" && !focused) {
          await page.emulateMedia({ forcedColors: "active" });
          const inks = await page.evaluate((id) => { const s = getComputedStyle(document.getElementById(id)); return [s.color, s.webkitTextFillColor]; }, id);
          need(inks[0] === inks[1], `a filled-in field keeps an ink of its own in forced colours: ${inks.join(" / ")}`);
          await page.emulateMedia({ forcedColors: "none" });
        }
        await shot([]);
        const { mask = [], width } = compareShots(typed.png, filled.png);
        const near = (at, from, to) => Math.min(Math.abs(at - from), Math.abs(at - to)) <= 10;
        const soft = mask.reduce((n, m, i) => n + (m > 0 && !(near(i % width, box.left, box.right) && near(Math.floor(i / width), box.top, box.bottom))), 0);
        need(!typed.filled && filled.filled && soft <= 40, `the field "${id}" on "${ground}"${focused ? " with the focus" : ""} looks different when the browser fills it in (${soft} pixels), or was not filled in`);
      }
    }
  }
  await cdp.detach();

  /* Inside an AppShell the phone's header is gone from md up: nothing keeps room for it there. */
  await page.setViewportSize({ width: 900, height: 600 });
  await render(page, `h(N.AppShell, { nav: [], phoneHeader: h(N.AppHeader, { brand: "B", items: [] }) }, h("button", { id: "in" }, "Row"))`);
  await page.keyboard.press("Tab");
  const inShell = await page.evaluate(() => {
    const row = document.getElementById("in");
    row.focus();
    return { seen: row.matches(":focus-visible"), hidden: !document.querySelector("[data-slot=app-header]").getClientRects().length, room: getComputedStyle(row).scrollMarginTop };
  });
  need(inShell.seen && inShell.hidden && inShell.room === "0px", `a hidden phone header keeps room at 900px, or was not measured: ${JSON.stringify(inShell)}`);

  /* A filled shell: the page does not scroll, the pane does, between the bars. And its header is lower beside a folded sidebar, never on a phone. */
  for (const [width, open, head] of [[1200, true, 64], [1200, false, 48], [375, false, 64]]) {
    await page.setViewportSize({ width, height: 600 });
    await render(page, `h(N.AppShell, { nav: [{ items: [{ title: "A", url: "#a" }] }], defaultOpen: ${open}, fill: true, notice: h(N.NoticeBar, null, "No connection") },
      h("div", { id: "pane", style: { overflowY: "auto", flex: "1 1 0%", minHeight: 0 } }, Array.from({ length: 60 }, (_, i) => h("p", { key: i }, "Row " + i))),
      ${NAV})`);
    await page.waitForTimeout(400);
    const filled = await page.evaluate(() => {
      const box = (sel) => document.querySelector(sel).getBoundingClientRect(), pane = document.getElementById("pane"), nav = box("[data-slot=bottom-nav]");
      const s = getComputedStyle(document.querySelector("[data-slot=app-shell-content]"));
      scrollTo(0, 500);
      return { page: scrollY, scrolls: pane.scrollHeight > pane.clientHeight + 100, top: Math.round(box("#pane").top - box("[data-slot=notice-bar] > *").bottom), foot: Math.round((nav.height ? nav.top : innerHeight) - box("#pane").bottom), pad: s.padding, head: Math.round(box("[data-slot=sidebar-inset] > header").height) };
    });
    need(filled.page === 0 && filled.scrolls && filled.top === 0 && filled.foot === 0 && filled.pad === "0px", `a filled shell at ${width}px does not hold its pane between the bars: ${JSON.stringify(filled)}`);
    need(filled.head === head, `the shell's header is ${filled.head}px at ${width}px with the sidebar ${open ? "open" : "folded"}, not ${head}px`);
  }
  await page.setViewportSize(size);

  /* A stacked table on a phone: a heading with a control stays, whole and with its ring; a plain one is out of sight but still read. */
  await page.setViewportSize({ width: 375, height: 600 });
  const table = (control, header = {}) => `h(N.Table, { className: "table-stack" },
    h(N.TableHeader, ${JSON.stringify(header)}, h(N.TableRow, null, h(N.TableHead, { id: "plain", className: "w-[390px]" }, "Contact"), h(N.TableHead, null, ${control ? `h(N.Button, { id: "sort", variant: "ghost", size: "sm" }, "Name")` : `"Name"`}))),
    h(N.TableBody, null, h(N.TableRow, null, h(N.TableCell, { "data-label": "Contact" }, "a@example.com"), h(N.TableCell, { "data-label": "Name" }, "An"))))`;
  const stacked = () => page.evaluate(() => {
    const at = (sel) => document.querySelector(sel)?.getBoundingClientRect() ?? null, frame = at("[data-slot=table-container]"), sort = at("#sort"), plain = document.getElementById("plain");
    return {
      cards: at("[data-slot=table-body] > tr").top - frame.top, plain: at("#plain").width,
      read: plain.checkVisibility(), wide: document.querySelector("[data-slot=table-container]").scrollWidth - Math.round(frame.width), room: sort && Math.min(sort.left - frame.left, sort.top - frame.top), sort: sort && sort.width > 0 && sort.bottom <= at("[data-slot=table-body]").top,
    };
  });
  await render(page, table(true));
  const held = await stacked();
  need(held.sort && held.room >= 4, `the sort button of a stacked table is not whole above its cards: ${JSON.stringify(held)}`);
  const band = await page.evaluate(() => getComputedStyle(document.querySelector("[data-slot=table-header]")).backgroundColor);
  need(band === "rgba(0, 0, 0, 0)", `the sort button above the cards stands on a tinted band: ${band}`);
  need(held.plain <= 1 && held.read && held.wide <= 0, `a plain heading beside a sort button is seen, not read, or scrolls the table: ${JSON.stringify(held)}`);
  /* The state at the top right and the buttons at the bottom right, on a stacked row and on a stock Card. */
  await render(page, `h("div", null, h(N.Table, { className: "table-stack" }, h(N.TableBody, null, h(N.TableRow, { id: "row" },
      h(N.TableCell, { id: "first", "data-label": "Name" }, "A long name that takes more than the one line it has beside a state"),
      h(N.TableCell, { "data-label": "Contact" }, "a@example.com"),
      h(N.TableCell, { id: "state", "data-corner": true, "data-label": "Status" }, h(N.Badge, null, "New"))))),
    h(N.Card, null, h(N.CardFooter, { id: "foot" }, h("span", { id: "note" }, "Note"), h(N.Button, { id: "no", variant: "ghost" }, "Cancel"), h(N.Button, { id: "yes" }, "Save"))),
    h(N.Card, null, h(N.CardFooter, { id: "apart" }, h(N.Button, { id: "del", className: "mr-auto" }, "Delete"), h(N.Button, { id: "ok" }, "Save"))),
    h(N.Card, null, h(N.CardFooter, { id: "steps" }, h(N.Button, { id: "back" }, "Back"), h(N.Button, { id: "next", className: "ml-auto" }, "Next"))),
    h(N.Card, null, h(N.CardFooter, { id: "halves", className: "grid grid-cols-2" }, h(N.Button, { id: "half" }, "A"), h(N.Button, null, "B"))),
    h(N.Card, null, h(N.CardFooter, { id: "agree" }, h(N.Checkbox, { id: "box", "aria-label": "Agree" }), h(N.Button, { id: "send" }, "Send"))))`);
  const place = await page.evaluate(() => {
    /* How far inside its frame's padding each stands, from the left and from the right. */
    const inside = (id, frame) => {
      const r = document.querySelector(id).getBoundingClientRect(), f = document.querySelector(frame), b = f.getBoundingClientRect(), s = getComputedStyle(f);
      return { left: Math.round(r.left - b.left - parseFloat(s.paddingLeft)), right: Math.round(b.right - r.right - parseFloat(s.paddingRight)), top: Math.round(r.top - b.top - parseFloat(s.paddingTop)) };
    };
    const first = document.getElementById("first").getBoundingClientRect(), badge = document.querySelector("#state > *").getBoundingClientRect();
    return { badge: inside("#state > *", "#row"), over: first.right > badge.left, label: getComputedStyle(document.getElementById("state"), "::before").content,
      note: inside("#note", "#foot"), yes: inside("#yes", "#foot"), no: inside("#no", "#foot"), del: inside("#del", "#apart"), ok: inside("#ok", "#apart"),
      own: [inside("#back", "#steps").left, inside("#next", "#steps").right, inside("#half", "#halves").left, inside("#box", "#agree").left, inside("#send", "#agree").right] };
  });
  need(place.badge.right <= 2 && place.badge.top <= 4 && !place.over && place.label === "none", `the state of a stacked row is not at the top right of its card: ${JSON.stringify(place)}`);
  need(place.note.left === 0 && place.yes.right === 0 && place.no.left > 60, `the buttons of a CardFooter are not at the right, or its note not at the left: ${JSON.stringify(place)}`);
  need(place.del.left === 0 && place.ok.right === 0, `a button sent to the far left of a CardFooter is not there: ${JSON.stringify(place)}`);
  need(place.own.every((n) => n === 0), `a CardFooter with a layout of its own, or a checkbox before its button, is moved: ${JSON.stringify(place.own)}`);

  /* In a Card the rows of a stacked table are lines, outside one they are cards; the totals keep a line above them, and flush with the card's edge a row keeps an inset. */
  const row = (name) => `h(N.TableRow, null, h(N.TableCell, { "data-label": "Name" }, "${name}"))`;
  const listed = (content, own = "") => `h(N.Card, null, h(N.CardContent, { className: "${content}" }, h(N.Table, { className: "table-stack" }, h(N.TableBody, null, ${row("An")}, h(N.TableRow, { className: "${own}" }, h(N.TableCell, null, "Ha"))), h(N.TableFooter, null, ${row("2")}))))`;
  await render(page, `h("div", null, ${table(false)}, ${listed("")}, ${listed("px-0", "px-8")})`);
  const edges = await page.evaluate(() => [...document.querySelectorAll(":is([data-slot=table-body], [data-slot=table-footer]) > tr")].map((tr) => { const s = getComputedStyle(tr); return [s.borderLeftWidth, s.borderTopWidth, s.borderTopLeftRadius === "0px" ? "flat" : "round", s.paddingLeft].join(" "); }).join(", "));
  need(edges === "1px 1px round 16px, 0px 0px flat 8px, 0px 1px flat 8px, 0px 1px flat 8px, 0px 0px flat 16px, 0px 1px flat 32px, 0px 1px flat 16px", `a stacked table in a Card draws cards in a card, misses a line or touches the edge: ${edges}`);

  /* Its words on the line of the card's own, no sideways scroll, stacked or not; a responsive px-0 and a frame between keep the row's own inset. */
  for (const width of [375, 900]) {
    await page.setViewportSize({ width, height: 600 });
    await render(page, `h("div", null, ${listed("")}, ${listed("max-md:px-0")}, h(N.Card, null, h(N.CardContent, null, h("div", { id: "frame", style: { overflowX: "auto" } }, h(N.Table, { className: "table-stack" }, h(N.TableBody, null, ${row("An")}))))))`);
    const held = await page.evaluate(() => {
      const left = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().left; };
      const line = (content) => content.getBoundingClientRect().left + parseFloat(getComputedStyle(content).paddingLeft);
      const contents = [...document.querySelectorAll("[data-slot=card-content]")];
      return { off: contents.map((c) => Math.round(left(c.querySelector("td")) - line(c))), scrolls: [...document.querySelectorAll("[data-slot=table-container], #frame")].filter((e) => e.scrollWidth > e.clientWidth).length };
    });
    need(held.off.join() === (width < 640 ? "0,16,16" : "8,8,8") && !held.scrolls, `the words of a table in a card at ${width}px are off its line, or it scrolls sideways: ${JSON.stringify(held)}`);
  }

  /* One plain wrapper between the card and its table keeps the words on the card's line. */
  await page.setViewportSize({ width: 375, height: 600 });
  await render(page, `h(N.Card, null, h(N.CardContent, null, h("div", { "data-slot": "table-frame" }, h(N.Table, { className: "table-stack" }, h(N.TableBody, null, ${row("An")})))))`);
  const framed = await page.evaluate(() => { const c = document.querySelector("[data-slot=card-content]"), r = document.createRange(); r.selectNodeContents(document.querySelector("td")); return r.getBoundingClientRect().left - c.getBoundingClientRect().left - parseFloat(getComputedStyle(c).paddingLeft); });
  need(Math.round(framed) === 0, `a table in a table-frame stands ${framed}px off the line of its card`);

  /* The sort button of a list: in a narrow place only; it says the column and the direction, and the same column again turns it round. */
  const places = [];
  for (const width of [375, 900]) {
    await page.setViewportSize({ width, height: 600 });
    await render(page, `h(() => { const [sort, setSort] = window.React.useState(null); return h("div", null, h(N.SortMenu, { columns: [{ key: "name", label: "Name" }, { key: "sent", label: "Sent" }], sort, onSort: setSort }), h("p", null, "List")); })`);
    places.push(await page.evaluate(() => document.querySelector("[data-slot=sort-menu] button").getClientRects().length));
  }
  need(places.join() === "1,0", `the sort button shows at 375px and 900px: ${places.join()}`);
  await page.setViewportSize({ width: 375, height: 600 });
  const spoken = [];
  for (const column of ["Sent", "Sent", "Name"]) {
    await page.click("[data-slot=sort-menu] button");
    await page.click(`[role=menuitemradio]:has-text("${column}")`);
    await page.waitForSelector("[role=menu]", { state: "detached" });
    spoken.push(await page.evaluate(() => document.querySelector("[data-slot=sort-menu] button").textContent));
  }
  need(spoken.join(" | ") === "Sort: Sent, ascending | Sort: Sent, descending | Sort: Name, ascending", `the sort button says: ${spoken.join(" | ")}`);

  /* More tabs than a phone has room for: one row, the chosen tab in view, also the one an arrow key chooses, and the page stays where it is. */
  const TABS = ["Company", "People", "Calendars", "Devices", "Connections"];
  await page.setViewportSize({ width: 320, height: 600 });
  await render(page, `h(N.Tabs, { defaultValue: "Connections" }, h(N.TabsRow, { "aria-label": "Settings" }, ${JSON.stringify(TABS)}.map((t) => h(N.TabsTrigger, { key: t, value: t, id: t }, t))))`);
  const tabs = () => page.evaluate(async () => {
    await new Promise((r) => setTimeout(r, 120));
    const row = document.querySelector("[data-slot=tabs-row]"), r = row.getBoundingClientRect(), on = row.querySelector("[aria-selected=true]"), t = on.getBoundingClientRect();
    return { on: on.id, whole: t.left >= r.left && t.right <= r.right, lines: new Set([...row.querySelectorAll("[role=tab]")].map((x) => Math.round(x.getBoundingClientRect().top))).size,
      more: ["start", "end"].filter((e) => row.hasAttribute("data-more-" + e)).join(), faded: getComputedStyle(row).maskImage !== "none", wide: document.documentElement.scrollWidth - innerWidth };
  });
  const end = await tabs();
  need(end.on === "Connections" && end.whole && end.lines === 1 && end.more === "start" && end.faded && end.wide <= 0, `the last of five tabs is not whole in one row: ${JSON.stringify(end)}`);
  await page.focus("#Connections");
  await page.keyboard.press("Home");
  const first = await tabs();
  need(first.on === "Company" && first.whole && first.more === "end", `the first tab, chosen with a key, is not in view: ${JSON.stringify(first)}`);
  /* A tab that comes later: the edge says that there is more, and a chosen last tab stays in view. */
  await page.keyboard.press("End");
  await tabs();
  await page.evaluate(() => { document.getElementById("Company").textContent = "A company with a much longer name"; });
  const later = await tabs();
  need(later.on === "Connections" && later.whole, `a tab that grew pushed the chosen one out of view: ${JSON.stringify(later)}`);
  /* Swiped away from the chosen tab: a tab that grows leaves the row where it is. */
  await page.evaluate(async () => { document.querySelector("[data-slot=tabs-row]").scrollLeft = 0; await new Promise((r) => setTimeout(r, 120)); document.getElementById("People").textContent = "People (10)"; });
  const swiped = await tabs();
  need(!swiped.whole && swiped.more === "end", `a tab that grew threw the row back to the chosen one: ${JSON.stringify(swiped)}`);
  await page.setViewportSize({ width: 900, height: 600 });
  const roomy = await tabs();
  need(roomy.more === "" && !roomy.faded, `a tabs row with room for all its tabs still fades: ${JSON.stringify(roomy)}`);

  /* A row that wraps on a phone keeps its buttons at the right: people, a compact state, a chat notice, a file to choose, the end of an account. */
  await page.setViewportSize({ width: 320, height: 900 });
  await render(page, `h("div", null,
    h(N.PeopleList, { id: "people", title: "People", roles: [{ id: "a", label: "Admin" }, { id: "m", label: "Member" }], onInvite() {}, onRoleChange() {}, onRemove() {}, onWithdraw() {}, onResend() {},
      rowActions: (p) => p.id === "4" && h(N.Button, { size: "sm" }, "Edit"),
      people: [{ id: "1", name: "Lan", email: "lan@example.com", role: "a", you: true }, { id: "2", name: "Bao", email: "bao@example.com", role: "m" }, { id: "3", email: "dung@example.com", role: "m", waiting: true }, { id: "4", name: "Ha", email: "ha@example.com", role: "a", you: true }] }),
    h(N.StateView, { id: "state", state: "error", compact: true, title: "The list did not load, so nothing is shown here", onRetry() {} }),
    h(N.ChatNotice, { id: "notice", action: h(N.Button, { size: "sm" }, "Again") }, "Not sent."),
    h(N.FileUpload, { id: "upload", value: [], onValueChange() {}, dropzone: false, hint: "PDF" }),
    h(N.CloseAccount, { id: "close", name: "Acme", onClose() {} }))`);
  const gaps = await page.evaluate(() => [["#people [data-slot=item]", 3], ["#state", 1], ["#notice", 1], ["#upload > div", 1], ["#close [data-slot=card-content]", 1]].map(([sel, want]) => {
    const rows = [...document.querySelectorAll(sel)].map((el) => {
      const right = Math.max(...[...el.querySelectorAll("button, select")].map((b) => b.getBoundingClientRect().right)), s = getComputedStyle(el);
      return Math.round(el.getBoundingClientRect().right - parseFloat(s.paddingRight) - parseFloat(s.borderRightWidth) - right);
    }).filter(Number.isFinite);
    return { sel, want, rows };
  }));
  for (const { sel, want, rows } of gaps) need(rows.length === want && rows.every((n) => n === 0), `the buttons of ${sel} are not at the right on a phone: ${rows.join(", ")}px from it, ${rows.length} of ${want} rows measured`);
  const own = await page.evaluate(() => { const row = document.querySelector("#people [data-slot=item]"), t = row.querySelector("[data-slot=item-actions] > span").getBoundingClientRect(); return Math.round(t.left - row.getBoundingClientRect().left); });
  need(own < 60, `the reader's own role is a text, not a button: it stands under the name, not ${own}px in`);
  await page.setViewportSize({ width: 375, height: 600 });

  for (const [what, tree] of [["without a control in its headings", table(false)], ["whose TableHeader is hidden", table(true, { className: "@max-[40rem]/table:hidden" })]]) {
    await render(page, tree);
    const bare = await stacked();
    need(bare.cards < 1, `a stacked table ${what} keeps room for them: ${JSON.stringify(bare)}`);
  }
  await page.setViewportSize(size);

  const touch = await touchChecks(page.context().browser(), page.url());
  return { problems: [...problems, ...touch.problems], checked: checked + touch.checked };
}

/* A finger: 44px for what it presses, the X of a window grown evenly and its ring whole where the window scrolls, a taller header on a tablet. */
async function touchChecks(browser, url) {
  const problems = [];
  let checked = 0;
  const need = (ok, msg) => { checked++; if (!ok) problems.push(`touch: ${msg}`); };
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 820, height: 900 } });
  try {
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "load" });
    await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important}" });
    need(await page.evaluate(() => matchMedia("(pointer: coarse)").matches), "this browser shows no coarse pointer, so nothing below was measured");
    const box = (sel) => page.evaluate((sel) => {
      const r = document.querySelector(sel)?.getBoundingClientRect();
      return r ? { x: r.x, y: r.y, w: r.width, h: r.height } : null;
    }, sel);
    const is44 = (r) => r && Math.round(r.w) === 44 && Math.round(r.h) === 44;

    for (const [name, slot, inset, tree] of [
      ["dialog", "dialog", 8, `h(N.Dialog, { defaultOpen: true }, h(N.DialogContent, { style: { maxHeight: 160, overflowY: "auto" } }, h(N.DialogTitle, null, "T"), h(N.DialogDescription, null, "D"), h("div", { style: { height: 400 } })))`],
      ["sheet", "sheet", 12, `h(N.Sheet, { defaultOpen: true }, h(N.SheetContent, null, h(N.SheetTitle, null, "T"), h(N.SheetDescription, null, "D")))`],
    ]) {
      await render(page, tree, `[data-slot=${slot}-close]`);
      /* The frame without its border and without a scrollbar that takes room: where the X is placed. */
      const x = await box(`[data-slot=${slot}-close]`), frame = await page.evaluate((sel) => {
        const el = document.querySelector(sel), r = el.getBoundingClientRect();
        return { x: r.x + el.clientLeft, y: r.y + el.clientTop, w: el.clientWidth, h: el.clientHeight };
      }, `[data-slot=${slot}-content]`);
      /* A mouse sees a 28px X at `inset` from the corner: the same middle. */
      const mid = inset + 14;
      need(is44(x) && Math.abs(frame.x + frame.w - (x.x + 22) - mid) <= 1 && Math.abs(x.y + 22 - frame.y - mid) <= 1, `the X of a ${name} is not 44px around the middle a mouse sees: ${JSON.stringify({ x, frame })}`);
      await page.keyboard.press("Tab");
      const ring = await page.evaluate((slot) => {
        const el = document.querySelector(`[data-slot=${slot}-close]`);
        el.focus();
        const r = el.getBoundingClientRect(), f = el.closest(`[data-slot=${slot}-content]`).getBoundingClientRect(), s = getComputedStyle(el);
        const reach = s.boxShadow.split(/,(?![^(]*\))/).every((part) => /inset/.test(part)) ? 0 : 4;
        return { seen: el.matches(":focus-visible"), shadow: s.boxShadow, whole: r.top - reach >= f.top && r.right + reach <= f.right };
      }, slot);
      need(ring.seen && ring.shadow !== "none" && ring.whole, `the focus ring of a ${name}'s X reaches past the window, where a scrolling window cuts it: ${JSON.stringify(ring)}`);
    }

    await render(page, `h(N.AppShell, { nav: [] }, h(N.Button, { id: "icon", size: "icon", "aria-label": "Add" }, "+"), h(N.Button, { id: "word", size: "sm" }, "Save"))`);
    need(is44(await box("#icon")), `a square icon button is not 44px: ${JSON.stringify(await box("#icon"))}`);
    const word = await box("#word");
    need(word && Math.round(word.h) === 44 && word.w >= 44, `a small button is not 44px tall: ${JSON.stringify(word)}`);
    await render(page, `h(N.AlertDialog, { defaultOpen: true }, h(N.AlertDialogContent, { "aria-describedby": undefined }, h(N.AlertDialogTitle, null, "T"), h(N.AlertDialogCancel, null, "No"), h(N.AlertDialogAction, null, "Go")))`, "[data-slot=alert-dialog-action]");
    const answers = [await box("[data-slot=alert-dialog-cancel]"), await box("[data-slot=alert-dialog-action]")];
    need(answers.every((b) => b && Math.round(b.h) === 44 && b.w >= 44), `a button of an alert dialog is not 44px tall: ${JSON.stringify(answers)}`);
    /* A long title has air between its lines; a short one starts where the padding ends. */
    await render(page, `h(N.Dialog, { defaultOpen: true }, h(N.DialogContent, { "aria-describedby": undefined }, h(N.DialogTitle, null, "One", h("br"), "Two")))`, "[data-slot=dialog-title]");
    const title = await page.evaluate(() => { const t = document.querySelector("[data-slot=dialog-title]"), s = getComputedStyle(t), c = t.closest("[data-slot=dialog-content]"); return { line: parseFloat(s.lineHeight) / parseFloat(s.fontSize), top: t.getBoundingClientRect().top + (parseFloat(s.lineHeight) - parseFloat(s.fontSize)) / 2 - c.getBoundingClientRect().top - parseFloat(getComputedStyle(c).paddingTop) }; });
    need(Math.abs(title.line - 1.375) < 0.01 && Math.abs(title.top) <= 1.5, `the lines of a dialog's title touch, or its first line moved: ${JSON.stringify(title)}`);
    /* On a tablet too, wider than the phone rules of the blocks. */
    await render(page, `h("div", { style: { padding: 16 } },
      h(N.PeopleList, { title: "People", roles: [{ id: "a", label: "Admin" }, { id: "m", label: "Member" }], onInvite() {}, onRoleChange() {}, onRemove() {}, people: [{ id: "1", name: "Lan", email: "lan@example.com", role: "a", you: true }, { id: "2", name: "Bao", email: "bao@example.com", role: "m" }] }),
      h(N.FileUpload, { id: "flat", value: [new File(["a"], "a.pdf")], onValueChange() {}, dropzone: "row", hint: "PDF" }))`);
    const pressed = await page.evaluate(() => [...document.querySelectorAll("#keys :is(button, select)")].map((b) => { const r = b.getBoundingClientRect(); return [b.getAttribute("aria-label") || b.textContent || b.tagName, Math.round(r.width), Math.round(r.height)]; }));
    need(pressed.length >= 5 && pressed.every(([, w, h]) => w >= 44 && h >= 44), `a control of people-list or file-upload is under 44px on a tablet: ${JSON.stringify(pressed)}`);
    const flat = await page.evaluate(() => { const z = document.querySelector("[data-slot=file-upload-dropzone]").getBoundingClientRect(), b = document.querySelector("[data-slot=file-upload-dropzone] button").getBoundingClientRect(); return { high: z.height, right: Math.round(z.right - b.right) }; });
    need(flat.high <= 72 && flat.right === 13, `the one-line drop zone is not one line with its button at the right: ${JSON.stringify(flat)}`);
    await render(page, `h(N.AppShell, { nav: [] })`);
    const head = await box("[data-slot=sidebar-inset] > header");
    need(head && head.h >= 56, `the header of a tablet is lower than 56px: ${JSON.stringify(head)}`);
  } finally {
    await context.close();
  }
  return { problems, checked };
}

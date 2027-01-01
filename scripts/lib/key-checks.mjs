/* What only a key press shows, read on blocks rendered into an open card page:
   the Caps Lock line of two password fields, and a control reached backwards under a header's bars,
   on a phone and where the header stands alone on a wider screen, and five titles in the narrowest bottom nav.
   Then what only a finger shows. */
import { NAMESPACE } from "./bundle.mjs";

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
  await render(page, `h(N.BottomNav, { items: ["Tổng quan", "Kiểm tra", "Báo cáo", "Nhân sự", "Cài đặt"].map((title, i) => ({ title, href: "#" + i, icon: "svg", current: !i })) })`);
  const cut = await page.evaluate(() => [...document.querySelectorAll("[data-slot=bottom-nav-link] > span")].filter((t) => t.scrollWidth > t.clientWidth).map((t) => t.textContent));
  need((await page.locator("[data-slot=bottom-nav-link]").count()) === 5 && !cut.length, `a title of the bottom nav is cut at 320px: ${cut.join(", ")}`);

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
  await page.setViewportSize({ width: 320, height: 568 });

  /* In dark a field is one step above the card, not the stock mix with its bright edge. */
  await render(page, `h(N.Card, { className: "dark" }, h(N.Input, { id: "field", "aria-label": "Name" }), h("i", { id: "want", style: { background: "var(--field)" } }))`);
  const field = await page.evaluate(() => ["field", "want"].map((id) => getComputedStyle(document.getElementById(id)).backgroundColor));
  need(field[0] === field[1] && field[1] !== "rgba(0, 0, 0, 0)", `a dark field is not painted in the field role: ${field.join(" / ")}`);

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
    const head = await box("[data-slot=sidebar-inset] > header");
    need(head && head.h >= 56, `the header of a tablet is lower than 56px: ${JSON.stringify(head)}`);
  } finally {
    await context.close();
  }
  return { problems, checked };
}

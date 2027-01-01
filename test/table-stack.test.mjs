import { test } from "node:test";
import assert from "node:assert/strict";
import { transformCss } from "@shadcn/registry/internal/updaters/update-css";
import { TABLE_STACK } from "../scripts/lib/theme.mjs";
import { read } from "./_root.mjs";
import { decls } from "./_css.mjs";
import { renderBlock } from "./_render.mjs";
import { splitRules, stripComments } from "../scripts/lib/css.mjs";

const PLACE = '[data-slot="table-container"]:has(> .table-stack)';
const CONTENT = '[data-slot="card-content"]:not([class*="px-0"], [class*="p-0"])';
const ROOM = ` | :is(${CONTENT}, ${CONTENT} > [data-slot="table-frame"]) > [data-slot="table-container"].w-full:has(> .table-stack)`;

/** Every rule naming .table-stack, as "at-rule chain | selector" -> declarations. */
const stackRules = (css) => Object.fromEntries(
  splitRules(stripComments(css)).filter((r) => r.selector.includes(".table-stack"))
    .map((r) => [`${r.atRule} | ${r.selector}`.replace(/\s+/g, " "), decls(r.body)]));

test("table-stack changes a table only where its own place is narrower than 40rem, whatever the window", () => {
  const { [`@layer base | ${PLACE}`]: place, [ROOM]: room, ...rules } = stackRules(read("theme.css"));
  assert.ok(room, "a table in a card keeps no room for a focus ring");
  assert.deepEqual(place, { container: "table / inline-size" });
  assert.ok(Object.keys(rules).length >= 10, "theme.css has the table-stack rules");
  for (const k of Object.keys(rules)) assert.match(k, /@container table \(width < 40rem\)/, `${k} applies at every width`);
  const label = Object.entries(rules).find(([k]) => k.endsWith("[data-label]::before"));
  assert.equal(label?.[1].content, "attr(data-label)");
});

test("the stock table still carries the classes table-stack resets", () => {
  const src = read("preview/src/ui/table.tsx");
  const classes = Object.keys(Object.values(TABLE_STACK.unlayered)[0]).map((s) => /\.([\w-]+(?:\\\/\d+)?)$/.exec(s)?.[1].replace("\\", "")).filter(Boolean);
  assert.deepEqual([...new Set(classes)], ["border-t", "bg-muted/50", "border-b", "px-2", "h-10", "whitespace-nowrap", "p-2"]);
  for (const c of classes) assert.match(src, new RegExp(`[" ]${c}[" ]`), `table.tsx lacks ${c}`);
});

test("the shadcn CLI writes the same table-stack rules as theme.css", async () => {
  const cli = await transformCss("", JSON.parse(read("r/leanwise-base.json")).css);
  assert.deepEqual(stackRules(cli), stackRules(read("theme.css")));
});

test("file-upload: every word can be passed in", async () => {
  const html = await renderBlock("registry/blocks/file-upload.tsx", "FileUpload", {
    value: [{ name: "a.pdf", size: 10 }], onValueChange() {}, progress: [40], label: "L",
    browseLabel: "Pick", removeLabel: (n) => `Drop ${n}`, uploadingLabel: (n) => `Sending ${n}`,
  });
  for (const s of [">Pick<", 'aria-label="Drop a.pdf"', 'aria-label="Sending a.pdf"']) assert.ok(html.includes(s), s);
  assert.ok(!/Browse|Remove|Uploading/.test(html));
});

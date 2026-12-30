/* useCountUp run for real, frame by frame, over a stub React and a hand-cranked clock. */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT, read } from "./_root.mjs";

const el = { dataset: {} };
let effect;
globalThis.__react = { useRef: () => ({ current: el }), useEffect: (fn) => { effect = fn; } };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lw-count-"));
const file = path.join(dir, "hooks.mjs");
fs.writeFileSync(file, read("hooks.js")
  .replace(/import \{[^}]*\} from "react";/, "const { useState, useEffect, useLayoutEffect: layoutEffect, useCallback, useMemo, useRef } = globalThis.__react;")
  .replaceAll('"./theme-script.js"', JSON.stringify(pathToFileURL(path.join(ROOT, "theme-script.js")).href)));
const { useCountUp } = await import(pathToFileURL(file).href);
fs.rmSync(dir, { recursive: true, force: true });

/** What `data-n` shows at each tenth of the count. */
function frames(value) {
  let seen, next;
  globalThis.window = { matchMedia: () => ({ matches: false }) };
  globalThis.IntersectionObserver = class { constructor(cb) { seen = cb; } observe() {} disconnect() {} };
  globalThis.requestAnimationFrame = (fn) => { next = fn; return 1; };
  globalThis.cancelAnimationFrame = () => {};
  useCountUp(value, { duration: 1000 });
  effect();
  assert.equal(el.dataset.n, value, "the figure is whole before the count");
  seen([{ isIntersecting: true }]);
  const start = performance.now();
  const out = [];
  for (let t = 0; t <= 1100 && next; t += 100) {
    const tick = next;
    next = null;
    tick(start + t);
    out.push(el.dataset.n);
  }
  return out;
}
const number = (s) => Number(/^[\d.,]+/.exec(s)[0].replace(/[.,]/g, ""));

for (const [value, shape] of [["14.000+", /^\d{1,3}(\.\d{3})*\+$/], ["9.100+", /^\d{1,3}(\.\d{3})*\+$/], ["1.234.567", /^\d{1,3}(\.\d{3})*$/], ["14,000+", /^\d{1,3}(,\d{3})*\+$/], ["98%", /^\d+%$/]])
  test(`useCountUp: ${value} counts from zero to itself in its own grouping`, () => {
    const seen = frames(value);
    assert.ok(seen.length >= 10);
    for (const s of seen) assert.match(s, shape);
    const n = seen.map(number);
    assert.ok(n[0] <= number(value) * 0.01, `starts at ${seen[0]}`);
    assert.ok(new Set(n).size >= 8 && n.every((x, i) => !i || x >= n[i - 1]), `not a smooth count: ${seen}`);
    if (number(value) > 1000) assert.ok(new Set(n.map((x) => x % 1000)).size > 2, `only the thousands move: ${seen}`);
    assert.equal(seen.at(-1), value);
  });

test("useCountUp: a full stop that groups nothing stays in the suffix", () => {
  for (const value of ["4.5x", "14.0000", "3.14", "0.125s"]) {
    const seen = frames(value);
    assert.ok(seen.every((s) => s.endsWith(value.slice(value.indexOf(".")))), `${value}: ${seen}`);
    assert.equal(seen.at(-1), value);
  }
});

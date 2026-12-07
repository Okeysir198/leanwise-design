import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

// An IntersectionObserver may hand its callback several queued entries for one target:
// scrolled away and back before the callback ran. Reading only the first one keeps the
// stale state (a film frozen "out of view" while on screen), so every callback reads the
// latest entry, never `([e]) =>`.
const files = ["hooks.js", ...readdirSync("registry/blocks").map((f) => `registry/blocks/${f}`)];

test("no IntersectionObserver callback reads only the first entry", () => {
  let seen = 0;
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/new IntersectionObserver\(\s*(\([^)]*\))/g)) {
      seen++;
      assert.doesNotMatch(m[1], /^\(\s*\[/, `${file}: ${m[1]} reads only the first entry`);
    }
  }
  assert.ok(seen >= 2, "expected the counter and the player clock observers");
});

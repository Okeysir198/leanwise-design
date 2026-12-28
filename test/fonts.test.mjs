import { test } from "node:test";
import assert from "node:assert/strict";
import { read } from "./_root.mjs";

// Where two files hold a letter, the browser loads the one whose rule stands later.
const faces = [...read("fonts.css").matchAll(/@font-face \{([^}]*)\}/g)].map(([, b]) => ({
  family: b.match(/font-family:\s*'([^']+)'/)[1],
  file: b.match(/fonts\/([\w-]+)\.woff2/)[1],
  ranges: b.match(/unicode-range:\s*([^;]+);/)[1].split(",").map((r) => r.trim().slice(2).split("-").map((h) => parseInt(h, 16))),
}));
const fileFor = (family, char) => faces.filter((f) => f.family === family && f.ranges.some(([a, b = a]) => char.codePointAt(0) >= a && char.codePointAt(0) <= b)).at(-1)?.file;

test("a Vietnamese text loads the vietnamese and latin files only", () => {
  const text = "Đăng nhập bằng mật khẩu, người dùng thử lại: ĩ ũ Ơ Ư ₫ – …";
  for (const family of ["Geist", "Geist Mono"]) {
    const files = new Set([...text].map((c) => fileFor(family, c).replace(/-\d+$/, "").replace(/^geist-(mono-)?/, "")));
    assert.deepEqual([...files].sort(), ["latin", "vietnamese"], family);
    assert.match(fileFor(family, "ł"), /latin-ext/, "other languages keep latin-ext");
  }
});

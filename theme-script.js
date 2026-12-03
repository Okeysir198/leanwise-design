/**
 * The theme bootstrap — @leanwise/design/theme-script. Runs before first paint, so a
 * server-rendered page that ships one fixed theme still paints the visitor's choice
 * without a flash. No React, no "use client": a server component can import the string.
 *
 *   <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />   // first in <head>
 *
 * THEME_BOOTSTRAP is a literal, so it is byte-identical in every bundle (server and client
 * HTML agree). It does what storedTheme + paintTheme do — the functions useTheme runs —
 * and test/theme-toggle.test.mjs runs one fixture matrix through both.
 */

/** The localStorage key and the cookie name. */
export const THEME_KEY = "lw-theme";

/* localStorage is for this document; the cookie is what a server reads. */
export function persistTheme(mode) {
  try { localStorage.setItem(THEME_KEY, mode); } catch { /* storage blocked */ }
  try { document.cookie = `${THEME_KEY}=${mode}; max-age=31536000; path=/; samesite=lax`; } catch { /* no document */ }
}

/** localStorage, then the `lw-theme` cookie, then <html data-theme-default="light|dark">, then
 *  "system"; an invalid value at any step falls through to the next. */
export function storedTheme() {
  var ok = { light: 1, dark: 1, system: 1 };
  var v = null;
  try { v = localStorage.getItem("lw-theme"); } catch (e) { /* storage blocked */ }
  if (ok[v] === 1) return v;
  try {
    var m = /(?:^|;\s*)lw-theme=([a-z]+)/.exec(document.cookie);
    if (m && ok[m[1]] === 1) return m[1];
  } catch (e) { /* no cookie access */ }
  try { v = document.documentElement.getAttribute("data-theme-default"); } catch (e) { v = null; }
  return v === "light" || v === "dark" ? v : "system";
}

/** `.dark` and `data-theme` on <html>; returns what is painted. */
export function paintTheme(mode) {
  var dark = mode === "dark" || (mode !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  var root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.setAttribute("data-theme", dark ? "dark" : "light");
  return dark ? "dark" : "light";
}

export const THEME_BOOTSTRAP =
  '(function(){var o={light:1,dark:1,system:1},m="system",v=null;' +
  'try{v=localStorage.getItem("lw-theme")}catch(e){}' +
  'if(o[v]===1)m=v;else{var c=null;try{c=/(?:^|;\\s*)lw-theme=([a-z]+)/.exec(document.cookie)}catch(e){}' +
  'if(c&&o[c[1]]===1)m=c[1];else try{v=document.documentElement.getAttribute("data-theme-default");if(v==="light"||v==="dark")m=v}catch(e){}}' +
  'try{var d=m==="dark"||(m!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches),r=document.documentElement;' +
  'r.classList.toggle("dark",d);r.setAttribute("data-theme",d?"dark":"light")}catch(e){}})()';

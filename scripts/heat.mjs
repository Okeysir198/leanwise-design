/* Stops a build or a check before it starts on a machine that is already hot: exit 75, nothing ran.
   Reads the kernel's thermal zones (Linux); a machine without them is not measured. Any limit the machine
   itself sets stands beside it. `node scripts/heat.mjs && <command>`, or import and call `stopWhenHot()`. */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const START_BELOW = 78;

/* The hottest zone in degrees Celsius, or null without a readable one. */
export function hottest(dir = "/sys/class/thermal") {
  let names = [];
  try { names = fs.readdirSync(dir).filter((n) => /^thermal_zone\d+$/.test(n)); } catch { return null; }
  const temps = names.map((n) => {
    try { return Number.parseInt(fs.readFileSync(path.join(dir, n, "temp"), "utf8"), 10) / 1000; } catch { return NaN; }
  }).filter(Number.isFinite);
  return temps.length ? Math.max(...temps) : null;
}

export function stopWhenHot(dir) {
  const now = hottest(dir);
  if (now === null || now < START_BELOW) return;
  console.error(`heat: ${now.toFixed(1)} C, a start needs less than ${START_BELOW} C. Nothing ran: wait, or use another machine.`);
  process.exit(75);
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) stopWhenHot(process.argv[2]);

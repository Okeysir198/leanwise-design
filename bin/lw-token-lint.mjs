#!/usr/bin/env node
/* lw-token-lint <src...> — the consumer token lint; its rules are README §lw-token-lint.
   Run it where your package.json is: that is where it reads "lw-token-lint".ctaFiles. */
import { runLint } from "../scripts/lib/lint.mjs";

const paths = process.argv.slice(2).filter((a) => !a.startsWith("-"));
if (!paths.length) { console.error("usage: lw-token-lint <src-dir>..."); process.exit(2); }
process.exit(runLint(paths));

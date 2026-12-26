#!/usr/bin/env node
/* lw-word-lint [--max 12] [--allow 0] <paths...>: texts longer than a screen should hold; README §Few words. */
import { runWordLint } from "../scripts/lib/word-lint.mjs";

process.exitCode = runWordLint(process.argv.slice(2));

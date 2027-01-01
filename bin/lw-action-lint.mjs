#!/usr/bin/env node
/* lw-action-lint [--allow 0] <paths...>: buttons that start at the left of their place; README §Where the buttons stand. */
import { runActionLint } from "../scripts/lib/action-lint.mjs";

process.exitCode = runActionLint(process.argv.slice(2));

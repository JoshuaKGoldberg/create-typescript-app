#!/usr/bin/env node
import { runTemplateCli } from "bingo";

import { template } from "../dist/index.mjs";

process.exitCode = await runTemplateCli(template);

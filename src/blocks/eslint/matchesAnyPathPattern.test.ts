import { describe, expect, test } from "vitest";

import { matchesAnyPathPattern } from "./matchesAnyPathPattern.ts";

describe(matchesAnyPathPattern, () => {
	test.each([
		["eslint.config.ts", []],
		["eslint.config.ts", ["src"]],
		["eslint.config.ts", ["*.config.js"]],
		["eslint.config.ts", ["src/*.config.ts"]],
		["eslint.config.ts", ["!eslint.config.ts"]],
		["bin/index.js", ["dist"]],
		["distribution/index.js", ["dist"]],
	])("returns false for %s with %j", (filePath, patterns) => {
		expect(matchesAnyPathPattern(filePath, patterns)).toBe(false);
	});

	test.each([
		["eslint.config.ts", ["."]],
		["eslint.config.ts", ["./"]],
		["eslint.config.ts", ["**/*"]],
		["eslint.config.ts", ["*"]],
		["eslint.config.ts", ["*.ts"]],
		["eslint.config.ts", ["*.config.ts"]],
		["eslint.config.ts", ["./*.config.ts"]],
		["eslint.config.ts", ["*.config.*"]],
		["eslint.config.ts", ["eslint.config.ts"]],
		["eslint.config.mts", ["*.config.mts", "src"]],
		["dist/cli.mjs", ["dist"]],
		["dist/cli.mjs", ["dist/"]],
		["dist/cli.mjs", ["./dist"]],
		["dist/cli.mjs", ["coverage", "dist"]],
	])("returns true for %s with %j", (filePath, patterns) => {
		expect(matchesAnyPathPattern(filePath, patterns)).toBe(true);
	});
});

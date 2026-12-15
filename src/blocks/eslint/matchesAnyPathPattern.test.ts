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

	test.each([
		["bin/index.ts", ["*"], "include", false],
		["bin/index.ts", ["bin"], "include", true],
		["bin/index.ts", ["bin/"], "include", true],
		["bin/index.ts", ["."], "include", true],
		["bin/index.ts", ["bin/*"], "include", true],
		["bin/nested/index.ts", ["bin/*"], "include", false],
		["bin/nested/index.ts", ["bin/**/*"], "include", true],
		["eslint.config.ts", ["*.config.{js,ts}"], "include", false],
		["bin/index.ts", ["*"], "exclude", true],
		["bin/index.ts", ["bin"], "exclude", true],
		["bin/index.ts", ["{bin,lib}"], "exclude", false],
		["bin/index.ts", ["{bin,lib}"], undefined, true],
	] as const)(
		"for %s with %j and tsconfig field %s returns %s",
		(filePath, patterns, tsconfigField, expected) => {
			expect(
				matchesAnyPathPattern(filePath, [...patterns], tsconfigField),
			).toBe(expected);
		},
	);
});

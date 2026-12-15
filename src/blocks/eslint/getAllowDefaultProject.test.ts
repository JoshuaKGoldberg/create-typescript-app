import { describe, expect, test } from "vitest";

import { getAllowDefaultProject } from "./getAllowDefaultProject.ts";

const settingsBase = {
	bins: [],
	ignores: ["dist"],
	scriptFiles: "**/*.{js,ts}",
};

const scriptFilesCommonJS = "**/*.{js,mjs,mts,ts}";

describe(getAllowDefaultProject, () => {
	test.each([
		[["src"], [], ["*.config.*s"]],
		[["src"], ["node_modules"], ["*.config.*s"]],
		[["*.config.js", "src"], [], ["*.config.*s"]],
		[["*.config.{js,ts}", "src"], [], ["*.config.*s"]],
		[["src/*.config.ts"], [], ["*.config.*s"]],
		[["!eslint.config.ts"], [], ["*.config.*s"]],
		[["*.config.ts", "src"], [], ["*.config.!(ts)"]],
		[["**/*.config.ts", "src"], [], ["*.config.!(ts)"]],
		[["."], [], ["*.config.!(ts|*.ts)"]],
		[["."], ["*.config.ts"], ["*.config.!(*.ts)"]],
		[["."], ["**/*.config.*"], ["*.config.*s"]],
		[["."], ["vitest.config.ts"], ["*.config.!(ts|*.ts)", "vitest.config.ts"]],
		[
			["./eslint.config.ts", "src"],
			[],
			["*.config.!(ts)", "@(!(eslint)).config.ts"],
		],
		[
			["eslint.config.ts", "vite*.config.ts"],
			["vitest.config.ts"],
			["*.config.!(ts)", "@(!(eslint|vite*)).config.ts", "vitest.config.ts"],
		],
	])("with include %j and exclude %j", (include, exclude, expected) => {
		const actual = getAllowDefaultProject({
			...settingsBase,
			tsconfig: { exclude, include },
		});

		expect(actual).toEqual(expected);
	});

	test.each([
		[["*.config.ts"], ["*.config.!(ts)"]],
		[["*.config.*"], []],
		[["*"], []],
	])("with allowJs and include %j", (include, expected) => {
		const actual = getAllowDefaultProject({
			...settingsBase,
			tsconfig: { allowJs: true, exclude: [], include },
		});

		expect(actual).toEqual(expected);
	});

	test.each([
		[["*.config.mts"], ["*.config.!(mts)"]],
		[["*.config.ts"], ["*.config.!(ts)"]],
		[["*.config.mts", "*.config.ts"], ["*.config.!(mts|ts)"]],
	])("with CommonJS script files and include %j", (include, expected) => {
		const actual = getAllowDefaultProject({
			...settingsBase,
			scriptFiles: scriptFilesCommonJS,
			tsconfig: { exclude: [], include },
		});

		expect(actual).toEqual(expected);
	});

	test.each([
		[["src"], ["*.config.*s"]],
		[["*.config.ts"], ["*.config.!(ts)"]],
		[["**/*.ts", "**/*.tsx"], ["*.config.!(ts|*.ts|tsx|*.tsx)"]],
	])("with TSX script files and include %j", (include, expected) => {
		const actual = getAllowDefaultProject({
			...settingsBase,
			scriptFiles: "**/*.{js,ts,tsx}",
			tsconfig: { exclude: [], include },
		});

		expect(actual).toEqual(expected);
	});

	test.each([
		["bin/index.js", { exclude: [], include: ["bin"] }, true],
		["bin/index.js", { allowJs: true, exclude: [], include: ["bin"] }, false],
		["bin/index.ts", { exclude: [], include: ["bin"] }, false],
		["bin/index.ts", { exclude: [], include: ["src"] }, true],
		["bin/index.ts", { exclude: [], include: ["*", "src"] }, true],
		["bin/index.ts", { exclude: [], include: ["bin/*"] }, false],
		["bin/nested/index.ts", { exclude: [], include: ["bin/*"] }, true],
		["bin/index.ts", { exclude: ["bin"], include: ["."] }, true],
		["bin/index", { allowJs: true, exclude: [], include: ["bin"] }, true],
		["dist/index.js", { exclude: [], include: ["src"] }, false],
		["src/index.ts", { exclude: [], include: ["src"] }, false],
	])("with bin %s and tsconfig %j", (bin, tsconfig, expected) => {
		const actual = getAllowDefaultProject({
			...settingsBase,
			bins: [bin],
			tsconfig,
		});

		expect(actual.includes(bin)).toBe(expected);
	});
});

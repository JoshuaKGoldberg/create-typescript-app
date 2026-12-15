import { describe, expect, it } from "vitest";

import { intakeBinOnly } from "./intakeBinOnly.ts";

describe(intakeBinOnly, () => {
	it("returns undefined when package.json does not exist", () => {
		expect(intakeBinOnly({})).toBeUndefined();
	});

	it("returns undefined when package.json does not contain a bin", () => {
		expect(
			intakeBinOnly({ "package.json": [JSON.stringify({ name: "test" })] }),
		).toBeUndefined();
	});

	it.each([
		["exports", { bin: "./dist/cli.mjs", exports: "./dist/index.mjs" }],
		["main", { bin: "./dist/cli.mjs", main: "./dist/index.mjs" }],
	])("returns undefined when package.json contains %s", (_, packageData) => {
		expect(
			intakeBinOnly({ "package.json": [JSON.stringify(packageData)] }),
		).toBeUndefined();
	});

	it("returns undefined when src/index.ts exists", () => {
		expect(
			intakeBinOnly({
				"package.json": [JSON.stringify({ bin: "./dist/cli.mjs" })],
				src: { "index.ts": ["export {};"] },
			}),
		).toBeUndefined();
	});

	it("returns the normalized bin when package.json bin is a string", () => {
		expect(
			intakeBinOnly({
				"package.json": [JSON.stringify({ bin: "./dist/cli.mjs" })],
				src: { "cli.ts": ["export {};"] },
			}),
		).toEqual(["dist/cli.mjs"]);
	});

	it("returns the normalized bins when package.json bin is an object", () => {
		expect(
			intakeBinOnly({
				"package.json": [
					JSON.stringify({
						bin: { a: "./dist/a.mjs", b: "dist/b.mjs" },
					}),
				],
			}),
		).toEqual(["dist/a.mjs", "dist/b.mjs"]);
	});
});

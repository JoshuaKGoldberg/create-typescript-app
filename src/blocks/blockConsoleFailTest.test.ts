import { testBlock } from "bingo-stratum-testers";
import { describe, expect, test } from "vitest";

import { getPackageDependencies } from "../data/packageData.ts";
import { blockConsoleFailTest } from "./blockConsoleFailTest.ts";
import { blockVitest } from "./blockVitest.ts";
import { optionsBase } from "./options.fakes.ts";

describe(blockConsoleFailTest, () => {
	test("extends Vitest with the console checks", () => {
		const creation = testBlock(blockConsoleFailTest, {
			options: optionsBase,
		});

		expect(creation.extensions).toEqual([
			blockVitest({
				setup: {
					devDependencies: getPackageDependencies("console-fail-test"),
					documentation: [expect.stringContaining("console-fail-test")],
					files: ["console-fail-test/setup"],
				},
			}),
		]);
	});
});

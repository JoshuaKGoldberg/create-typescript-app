import { describe, expect, expectTypeOf, it } from "vitest";

import {
	blockCSpell,
	createConfig,
	type CreateTypeScriptAppConfig,
	template,
} from "./index.ts";

describe(createConfig, () => {
	it("returns a CreateTypeScriptAppConfig for the template", () => {
		const refinements = {
			extensions: [blockCSpell({ words: ["joshuakgoldberg"] })],
		};

		const config = createConfig({ refinements });

		expectTypeOf(config).toEqualTypeOf<CreateTypeScriptAppConfig>();
		expect(config).toEqual({ refinements, template });
	});
});

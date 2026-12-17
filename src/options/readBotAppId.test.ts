import { describe, expect, it } from "vitest";

import { readBotAppId } from "./readBotAppId.ts";

const getOwner = () => Promise.resolve("test-owner");
const getRepository = () => Promise.resolve("test-repository");

describe(readBotAppId, () => {
	it("returns undefined without requesting when there is no ruleset", async () => {
		const take = () => Promise.reject(new Error("Should not be called"));

		const actual = await readBotAppId(take, getOwner, getRepository, () =>
			Promise.resolve(undefined),
		);

		expect(actual).toBeUndefined();
	});

	it("returns undefined when the GET request does not retrieve the ruleset", async () => {
		const take = () => Promise.resolve(undefined);

		const actual = await readBotAppId(take, getOwner, getRepository, () =>
			Promise.resolve("123"),
		);

		expect(actual).toBeUndefined();
	});

	it("returns undefined when the ruleset has no Integration bypass actor", async () => {
		const take = () =>
			Promise.resolve({
				bypass_actors: [{ actor_id: 5, actor_type: "RepositoryRole" }],
			});

		const actual = await readBotAppId(take, getOwner, getRepository, () =>
			Promise.resolve("123"),
		);

		expect(actual).toBeUndefined();
	});

	it("returns the Integration bypass actor's ID when the ruleset has one", async () => {
		const take = () =>
			Promise.resolve({
				bypass_actors: [
					{ actor_id: 5, actor_type: "RepositoryRole" },
					{ actor_id: 6254582, actor_type: "Integration" },
				],
			});

		const actual = await readBotAppId(take, getOwner, getRepository, () =>
			Promise.resolve("123"),
		);

		expect(actual).toBe("6254582");
	});
});

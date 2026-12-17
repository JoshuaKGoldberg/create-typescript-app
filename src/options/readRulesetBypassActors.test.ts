import { describe, expect, it } from "vitest";

import { readRulesetBypassActors } from "./readRulesetBypassActors.ts";

const getOwner = () => Promise.resolve("test-owner");
const getRepository = () => Promise.resolve("test-repository");
const getRulesetId = () => Promise.resolve("123");

describe(readRulesetBypassActors, () => {
	it("returns undefined without requesting when there is no ruleset", async () => {
		const take = () => Promise.reject(new Error("Should not be called"));

		const actual = await readRulesetBypassActors(
			take,
			getOwner,
			getRepository,
			() => Promise.resolve(undefined),
		);

		expect(actual).toBeUndefined();
	});

	it("returns undefined when the GET request does not retrieve the ruleset", async () => {
		const take = () => Promise.resolve(undefined);

		const actual = await readRulesetBypassActors(
			take,
			getOwner,
			getRepository,
			getRulesetId,
		);

		expect(actual).toBeUndefined();
	});

	it("returns undefined when the ruleset has no bypass actors", async () => {
		const take = () => Promise.resolve({});

		const actual = await readRulesetBypassActors(
			take,
			getOwner,
			getRepository,
			getRulesetId,
		);

		expect(actual).toBeUndefined();
	});

	it("returns the ruleset's bypass actors without extra properties", async () => {
		const take = () =>
			Promise.resolve({
				bypass_actors: [
					{ actor_id: 5, actor_type: "RepositoryRole", bypass_mode: "always" },
					{
						actor_id: 6254582,
						actor_type: "Integration",
						bypass_mode: "pull_request",
						extra: true,
					},
					{ actor_type: "OrganizationAdmin", bypass_mode: "always" },
				],
			});

		const actual = await readRulesetBypassActors(
			take,
			getOwner,
			getRepository,
			getRulesetId,
		);

		expect(actual).toEqual([
			{ actor_id: 5, actor_type: "RepositoryRole", bypass_mode: "always" },
			{
				actor_id: 6254582,
				actor_type: "Integration",
				bypass_mode: "pull_request",
			},
			{
				actor_id: null,
				actor_type: "OrganizationAdmin",
				bypass_mode: "always",
			},
		]);
	});
});

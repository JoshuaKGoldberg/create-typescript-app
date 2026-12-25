import { describe, expect, it, vi } from "vitest";

import { readActionsPolicyId } from "./readActionsPolicyId.ts";

const getOwner = () => Promise.resolve("test-owner");
const getRepository = () => Promise.resolve("test-repository");

describe(readActionsPolicyId, () => {
	it("only requests policies from the repository itself", async () => {
		const take = vi.fn().mockResolvedValue(undefined);

		await readActionsPolicyId(take, getOwner, getRepository);

		expect(take).toHaveBeenCalledExactlyOnceWith(expect.anything(), {
			endpoint: "GET /repos/{owner}/{repo}/actions/policies",
			options: {
				has_parents: false,
				owner: "test-owner",
				per_page: 100,
				repo: "test-repository",
			},
		});
	});

	it("returns undefined when the GET request does not retrieve policies", async () => {
		const take = () => Promise.resolve(undefined);

		const actual = await readActionsPolicyId(take, getOwner, getRepository);

		expect(actual).toBeUndefined();
	});

	it("returns undefined when no policies match the name", async () => {
		const take = () =>
			Promise.resolve({ policies: [{ id: "1", name: "Other policy" }] });

		const actual = await readActionsPolicyId(take, getOwner, getRepository);

		expect(actual).toBeUndefined();
	});

	it("returns the policy ID when one existing policy matches the name", async () => {
		const policy = { id: "2", name: "Allow pull_request_target workflows" };
		const take = () =>
			Promise.resolve({
				policies: [
					{ id: "1", name: "Other policy" },
					policy,
					{ id: "3", name: "Other policy" },
				],
			});

		const actual = await readActionsPolicyId(take, getOwner, getRepository);

		expect(actual).toBe(policy.id);
	});
});

import { createMockFetchers, testInput } from "bingo-testers";
import { describe, expect, it, vi } from "vitest";

import { inputFromOctokit } from "./inputFromOctokit.ts";

describe(inputFromOctokit, () => {
	it("returns data when the request resolves", async () => {
		const data = JSON.stringify({ found: true });

		const actual = await testInput(inputFromOctokit, {
			fetchers: createMockFetchers(
				vi.fn().mockResolvedValueOnce(new Response(data)),
			),
			props: {
				endpoint: "GET /repos/{owner}/{repo}/rulesets",
				options: {},
			},
		});

		expect(actual).toEqual(data);
	});

	it("returns undefined when the request rejects", async () => {
		const actual = await testInput(inputFromOctokit, {
			fetchers: createMockFetchers(
				vi.fn().mockResolvedValueOnce(
					new Response("", {
						status: 404,
						statusText: "Not found.",
					}),
				),
			),
			props: {
				endpoint: "GET /repos/{owner}/{repo}/rulesets",
				options: {},
			},
		});

		expect(actual).toBe(undefined);
	});

	it("returns undefined when there is no octokit fetcher", async () => {
		const actual = await testInput(inputFromOctokit, {
			fetchers: {
				fetch: vi.fn(),
				octokit: undefined,
			},
			props: {
				endpoint: "GET /repos/{owner}/{repo}/rulesets",
				options: {},
			},
		});

		expect(actual).toBe(undefined);
	});
});

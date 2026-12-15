import { describe, expect, it, vi } from "vitest";

import { readRepoVisibility } from "./readRepoVisibility.ts";

const getOwner = () => Promise.resolve("test-owner");
const getRepository = () => Promise.resolve("test-repository");

describe(readRepoVisibility, () => {
	it("returns public without requesting when there is no owner", async () => {
		const take = vi.fn();

		const actual = await readRepoVisibility(
			take,
			() => Promise.resolve(undefined),
			getRepository,
		);

		expect(actual).toBe("public");
		expect(take).not.toHaveBeenCalled();
	});

	it("returns public without requesting when there is no repository", async () => {
		const take = vi.fn();

		const actual = await readRepoVisibility(take, getOwner, () =>
			Promise.resolve(undefined),
		);

		expect(actual).toBe("public");
		expect(take).not.toHaveBeenCalled();
	});

	it("returns public when the GET request does not retrieve a repository", async () => {
		const take = () => Promise.resolve(undefined);

		const actual = await readRepoVisibility(take, getOwner, getRepository);

		expect(actual).toBe("public");
	});

	it.each(["internal", "private", "public"])(
		"returns %s when the repository is %s",
		async (visibility) => {
			const take = () => Promise.resolve({ visibility });

			const actual = await readRepoVisibility(take, getOwner, getRepository);

			expect(actual).toBe(visibility);
		},
	);
});

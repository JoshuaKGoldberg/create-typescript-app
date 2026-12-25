import { TakeInput } from "bingo";

import { inputFromOctokit } from "../inputs/inputFromOctokit.ts";

export const actionsPolicyName = "Allow pull_request_target workflows";

export async function readActionsPolicyId(
	take: TakeInput,
	getOwner: () => Promise<string | undefined>,
	getRepository: () => Promise<string | undefined>,
) {
	const response = (await take(inputFromOctokit, {
		endpoint: "GET /repos/{owner}/{repo}/actions/policies",
		options: {
			// Policies from an organization or enterprise can't be updated by a repository
			has_parents: false,
			owner: await getOwner(),
			per_page: 100,
			repo: await getRepository(),
		},
	})) as undefined | { policies: { id: string; name: string }[] };

	return response?.policies.find((policy) => policy.name === actionsPolicyName)
		?.id;
}

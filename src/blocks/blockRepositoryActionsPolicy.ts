import type { CreatedOctokitRequest } from "bingo-requests";

import { z } from "zod";

import { base, BaseOptions } from "../base.ts";
import { actionsPolicyName } from "../options/readActionsPolicyId.ts";

// GitHub blocks pull_request_target by default in public repositories.
// https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target#default-policy-for-pull_request_target
export const blockRepositoryActionsPolicy = base.createBlock({
	about: {
		name: "Repository Actions Policy",
	},
	props: {
		events: z.array(z.string()).optional(),
		workflows: z.array(z.string()).optional(),
	},
	setup({ options, props }) {
		return {
			requests: createPolicyRequests(props, options),
		};
	},
	transition({ options, props }) {
		return {
			requests: createPolicyRequests(props, options, options.actionsPolicyId),
		};
	},
	// TODO: Make produce() optional, so this empty-ish produce() can be removed
	// https://github.com/JoshuaKGoldberg/bingo/issues/295
	produce() {
		return {};
	},
});

function createPolicyRequests(
	{ events = [], workflows = [] }: { events?: string[]; workflows?: string[] },
	options: BaseOptions,
	policyId?: string,
) {
	if (!workflows.length) {
		return undefined;
	}

	// Existing policies still apply after a repository is no longer public,
	// so they need to be kept up-to-date with any new workflow events.
	const visibility = options["repo-visibility"] ?? "public";
	if (!policyId && visibility !== "public") {
		return undefined;
	}

	return [
		// TODO: Remove this assertion once Bingo's @octokit/types is at least v19,
		// which is the first version to include the Actions policies endpoints
		{
			endpoint: policyId
				? "PUT /repos/{owner}/{repo}/actions/policies/{policy_id}"
				: "POST /repos/{owner}/{repo}/actions/policies",
			parameters: {
				conditions: {
					workflow_path: {
						exclude: [],
						include: workflows
							.toSorted()
							.map((workflow) => `.github/workflows/${workflow}`),
					},
				},
				enforcement: "active",
				name: actionsPolicyName,
				owner: options.owner,
				...(policyId && { policy_id: Number(policyId) }),
				repo: options.repository,
				rules: [
					{
						parameters: { allowed_events: events.toSorted() },
						type: "restrict_action_events",
					},
				],
			},
			type: "octokit",
		} as unknown as CreatedOctokitRequest,
	];
}

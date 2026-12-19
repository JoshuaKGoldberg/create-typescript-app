import type { CreatedOctokitRequest } from "bingo-requests";

import { z } from "zod";

import { base, BaseOptions } from "../base.ts";
import { RulesetBypassActor } from "../schemas.ts";

export const blockRepositoryBranchRuleset = base.createBlock({
	about: {
		name: "Repository Branch Ruleset",
	},
	produce({ options }) {
		return isRulesetUnreadable(options)
			? {
					suggestions: [
						`- the main branch ruleset was left unchanged because its bypass list couldn't be read${options.botAppId ? `, so GitHub App ${options.botAppId} wasn't added to it` : ""}; re-run with admin access to the repository to update it`,
					],
				}
			: {};
	},
	props: {
		requiredStatusChecks: z.array(z.string()).optional(),
	},
	setup({ options, props }) {
		return {
			requests: [
				{
					endpoint: "POST /repos/{owner}/{repo}/rulesets",
					parameters: createRulesetParameters(
						props.requiredStatusChecks,
						options,
					),
					type: "octokit",
				},
			],
		};
	},
	transition({ options, props }) {
		return {
			requests: [
				{
					endpoint: "DELETE /repos/{owner}/{repo}/branches/{branch}/protection",
					parameters: {
						branch: "main",
						owner: options.owner,
						repo: options.repository,
					},
					silent: true,
					type: "octokit",
				},
				...createTransitionRulesetRequests(props.requiredStatusChecks, options),
			],
		};
	},
});

export function mayNeedBotAppId(options: BaseOptions) {
	return (
		!options.botAppId &&
		!isRulesetUnreadable(options) &&
		!options.rulesetBypassActors?.some(
			(actor) => actor.actor_type === "Integration",
		)
	);
}

function createBypassActors(options: BaseOptions) {
	const botAppId =
		options.botAppId === undefined ? undefined : Number(options.botAppId);
	const actors: RulesetBypassActor[] = (
		options.rulesetBypassActors ?? []
	).filter(
		(actor) =>
			actor.actor_type !== "Integration" || actor.actor_id !== botAppId,
	);

	if (
		!actors.some(
			(actor) => actor.actor_type === "RepositoryRole" && actor.actor_id === 5,
		)
	) {
		actors.push({
			// This *seems* to be the Repository Admin role always?
			// https://github.com/github/rest-api-description/issues/4406
			actor_id: 5,
			actor_type: "RepositoryRole",
			bypass_mode: "always",
		});
	}

	if (botAppId !== undefined) {
		actors.push({
			actor_id: botAppId,
			actor_type: "Integration",
			bypass_mode: "always",
		});
	}

	return actors;
}

function createRulesetParameters(
	contexts: string[] | undefined,
	options: BaseOptions,
	rulesetId?: string,
) {
	return {
		bypass_actors: createBypassActors(options),
		conditions: {
			ref_name: {
				exclude: [],
				include: ["refs/heads/main"],
			},
		},
		enforcement: "active",
		name: "Branch protection for main",
		owner: options.owner,
		repo: options.repository,
		rules: [
			{ type: "deletion" },
			{
				parameters: {
					allowed_merge_methods: ["squash"],
					dismiss_stale_reviews_on_push: false,
					require_code_owner_review: false,
					require_last_push_approval: false,
					required_approving_review_count: 0,
					required_review_thread_resolution: false,
				},
				type: "pull_request",
			},
			{
				parameters: {
					required_status_checks:
						contexts?.map((context) => ({
							context,
						})) ?? [],
					strict_required_status_checks_policy: false,
				},
				type: "required_status_checks",
			},
		],
		ruleset_id: rulesetId === undefined ? rulesetId : Number(rulesetId),
		target: "branch",
	} satisfies CreatedOctokitRequest["parameters"];
}

function createTransitionRulesetRequests(
	contexts: string[] | undefined,
	options: BaseOptions,
): CreatedOctokitRequest[] {
	if (!options.rulesetId) {
		return [
			{
				endpoint: "POST /repos/{owner}/{repo}/rulesets",
				parameters: createRulesetParameters(contexts, options),
				type: "octokit",
			},
		];
	}

	if (isRulesetUnreadable(options)) {
		return [];
	}

	return [
		{
			endpoint: "PUT /repos/{owner}/{repo}/rulesets/{ruleset_id}",
			parameters: createRulesetParameters(contexts, options, options.rulesetId),
			type: "octokit",
		},
	];
}

function isRulesetUnreadable(options: BaseOptions) {
	return !!options.rulesetId && !options.rulesetBypassActors;
}

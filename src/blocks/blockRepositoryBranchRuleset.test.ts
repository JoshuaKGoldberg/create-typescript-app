import { testBlock } from "bingo-stratum-testers";
import { describe, expect, test } from "vitest";

import { blockRepositoryBranchRuleset } from "./blockRepositoryBranchRuleset.ts";
import { optionsBase } from "./options.fakes.ts";

describe(blockRepositoryBranchRuleset, () => {
	test("without props when mode is undefined", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			options: optionsBase,
		});

		expect(creation).toMatchInlineSnapshot(`{}`);
	});

	test("without props when mode is setup", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			mode: "setup",
			options: optionsBase,
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "requests": [
			    {
			      "endpoint": "POST /repos/{owner}/{repo}/rulesets",
			      "parameters": {
			        "bypass_actors": [
			          {
			            "actor_id": 5,
			            "actor_type": "RepositoryRole",
			            "bypass_mode": "always",
			          },
			        ],
			        "conditions": {
			          "ref_name": {
			            "exclude": [],
			            "include": [
			              "refs/heads/main",
			            ],
			          },
			        },
			        "enforcement": "active",
			        "name": "Branch protection for main",
			        "owner": "test-owner",
			        "repo": "test-repository",
			        "rules": [
			          {
			            "type": "deletion",
			          },
			          {
			            "parameters": {
			              "allowed_merge_methods": [
			                "squash",
			              ],
			              "dismiss_stale_reviews_on_push": false,
			              "require_code_owner_review": false,
			              "require_last_push_approval": false,
			              "required_approving_review_count": 0,
			              "required_review_thread_resolution": false,
			            },
			            "type": "pull_request",
			          },
			          {
			            "parameters": {
			              "required_status_checks": [],
			              "strict_required_status_checks_policy": false,
			            },
			            "type": "required_status_checks",
			          },
			        ],
			        "ruleset_id": undefined,
			        "target": "branch",
			      },
			      "type": "octokit",
			    },
			  ],
			}
		`);
	});

	test("without props when mode is transition", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			mode: "transition",
			options: optionsBase,
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "requests": [
			    {
			      "endpoint": "DELETE /repos/{owner}/{repo}/branches/{branch}/protection",
			      "parameters": {
			        "branch": "main",
			        "owner": "test-owner",
			        "repo": "test-repository",
			      },
			      "silent": true,
			      "type": "octokit",
			    },
			    {
			      "endpoint": "POST /repos/{owner}/{repo}/rulesets",
			      "parameters": {
			        "bypass_actors": [
			          {
			            "actor_id": 5,
			            "actor_type": "RepositoryRole",
			            "bypass_mode": "always",
			          },
			        ],
			        "conditions": {
			          "ref_name": {
			            "exclude": [],
			            "include": [
			              "refs/heads/main",
			            ],
			          },
			        },
			        "enforcement": "active",
			        "name": "Branch protection for main",
			        "owner": "test-owner",
			        "repo": "test-repository",
			        "rules": [
			          {
			            "type": "deletion",
			          },
			          {
			            "parameters": {
			              "allowed_merge_methods": [
			                "squash",
			              ],
			              "dismiss_stale_reviews_on_push": false,
			              "require_code_owner_review": false,
			              "require_last_push_approval": false,
			              "required_approving_review_count": 0,
			              "required_review_thread_resolution": false,
			            },
			            "type": "pull_request",
			          },
			          {
			            "parameters": {
			              "required_status_checks": [],
			              "strict_required_status_checks_policy": false,
			            },
			            "type": "required_status_checks",
			          },
			        ],
			        "ruleset_id": undefined,
			        "target": "branch",
			      },
			      "type": "octokit",
			    },
			  ],
			}
		`);
	});

	test("with props when mode is undefined", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			options: optionsBase,
			props: {
				requiredStatusChecks: ["build", "test"],
			},
		});

		expect(creation).toMatchInlineSnapshot(`{}`);
	});

	test("with props when mode is setup", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			mode: "setup",
			options: optionsBase,
			props: {
				requiredStatusChecks: ["build", "test"],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "requests": [
			    {
			      "endpoint": "POST /repos/{owner}/{repo}/rulesets",
			      "parameters": {
			        "bypass_actors": [
			          {
			            "actor_id": 5,
			            "actor_type": "RepositoryRole",
			            "bypass_mode": "always",
			          },
			        ],
			        "conditions": {
			          "ref_name": {
			            "exclude": [],
			            "include": [
			              "refs/heads/main",
			            ],
			          },
			        },
			        "enforcement": "active",
			        "name": "Branch protection for main",
			        "owner": "test-owner",
			        "repo": "test-repository",
			        "rules": [
			          {
			            "type": "deletion",
			          },
			          {
			            "parameters": {
			              "allowed_merge_methods": [
			                "squash",
			              ],
			              "dismiss_stale_reviews_on_push": false,
			              "require_code_owner_review": false,
			              "require_last_push_approval": false,
			              "required_approving_review_count": 0,
			              "required_review_thread_resolution": false,
			            },
			            "type": "pull_request",
			          },
			          {
			            "parameters": {
			              "required_status_checks": [
			                {
			                  "context": "build",
			                },
			                {
			                  "context": "test",
			                },
			              ],
			              "strict_required_status_checks_policy": false,
			            },
			            "type": "required_status_checks",
			          },
			        ],
			        "ruleset_id": undefined,
			        "target": "branch",
			      },
			      "type": "octokit",
			    },
			  ],
			}
		`);
	});

	test("with props when mode is transition", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			mode: "transition",
			options: optionsBase,
			props: {
				requiredStatusChecks: ["build", "test"],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "requests": [
			    {
			      "endpoint": "DELETE /repos/{owner}/{repo}/branches/{branch}/protection",
			      "parameters": {
			        "branch": "main",
			        "owner": "test-owner",
			        "repo": "test-repository",
			      },
			      "silent": true,
			      "type": "octokit",
			    },
			    {
			      "endpoint": "POST /repos/{owner}/{repo}/rulesets",
			      "parameters": {
			        "bypass_actors": [
			          {
			            "actor_id": 5,
			            "actor_type": "RepositoryRole",
			            "bypass_mode": "always",
			          },
			        ],
			        "conditions": {
			          "ref_name": {
			            "exclude": [],
			            "include": [
			              "refs/heads/main",
			            ],
			          },
			        },
			        "enforcement": "active",
			        "name": "Branch protection for main",
			        "owner": "test-owner",
			        "repo": "test-repository",
			        "rules": [
			          {
			            "type": "deletion",
			          },
			          {
			            "parameters": {
			              "allowed_merge_methods": [
			                "squash",
			              ],
			              "dismiss_stale_reviews_on_push": false,
			              "require_code_owner_review": false,
			              "require_last_push_approval": false,
			              "required_approving_review_count": 0,
			              "required_review_thread_resolution": false,
			            },
			            "type": "pull_request",
			          },
			          {
			            "parameters": {
			              "required_status_checks": [
			                {
			                  "context": "build",
			                },
			                {
			                  "context": "test",
			                },
			              ],
			              "strict_required_status_checks_policy": false,
			            },
			            "type": "required_status_checks",
			          },
			        ],
			        "ruleset_id": undefined,
			        "target": "branch",
			      },
			      "type": "octokit",
			    },
			  ],
			}
		`);
	});

	test("with props and no rulesetId option when mode is transition", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			mode: "transition",
			options: optionsBase,
			props: {
				requiredStatusChecks: ["build", "test"],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "requests": [
			    {
			      "endpoint": "DELETE /repos/{owner}/{repo}/branches/{branch}/protection",
			      "parameters": {
			        "branch": "main",
			        "owner": "test-owner",
			        "repo": "test-repository",
			      },
			      "silent": true,
			      "type": "octokit",
			    },
			    {
			      "endpoint": "POST /repos/{owner}/{repo}/rulesets",
			      "parameters": {
			        "bypass_actors": [
			          {
			            "actor_id": 5,
			            "actor_type": "RepositoryRole",
			            "bypass_mode": "always",
			          },
			        ],
			        "conditions": {
			          "ref_name": {
			            "exclude": [],
			            "include": [
			              "refs/heads/main",
			            ],
			          },
			        },
			        "enforcement": "active",
			        "name": "Branch protection for main",
			        "owner": "test-owner",
			        "repo": "test-repository",
			        "rules": [
			          {
			            "type": "deletion",
			          },
			          {
			            "parameters": {
			              "allowed_merge_methods": [
			                "squash",
			              ],
			              "dismiss_stale_reviews_on_push": false,
			              "require_code_owner_review": false,
			              "require_last_push_approval": false,
			              "required_approving_review_count": 0,
			              "required_review_thread_resolution": false,
			            },
			            "type": "pull_request",
			          },
			          {
			            "parameters": {
			              "required_status_checks": [
			                {
			                  "context": "build",
			                },
			                {
			                  "context": "test",
			                },
			              ],
			              "strict_required_status_checks_policy": false,
			            },
			            "type": "required_status_checks",
			          },
			        ],
			        "ruleset_id": undefined,
			        "target": "branch",
			      },
			      "type": "octokit",
			    },
			  ],
			}
		`);
	});

	test("with props and a rulesetId option when mode is transition", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			mode: "transition",
			options: {
				...optionsBase,
				rulesetBypassActors: [],
				rulesetId: "1234",
			},
			props: {
				requiredStatusChecks: ["build", "test"],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "requests": [
			    {
			      "endpoint": "DELETE /repos/{owner}/{repo}/branches/{branch}/protection",
			      "parameters": {
			        "branch": "main",
			        "owner": "test-owner",
			        "repo": "test-repository",
			      },
			      "silent": true,
			      "type": "octokit",
			    },
			    {
			      "endpoint": "PUT /repos/{owner}/{repo}/rulesets/{ruleset_id}",
			      "parameters": {
			        "bypass_actors": [
			          {
			            "actor_id": 5,
			            "actor_type": "RepositoryRole",
			            "bypass_mode": "always",
			          },
			        ],
			        "conditions": {
			          "ref_name": {
			            "exclude": [],
			            "include": [
			              "refs/heads/main",
			            ],
			          },
			        },
			        "enforcement": "active",
			        "name": "Branch protection for main",
			        "owner": "test-owner",
			        "repo": "test-repository",
			        "rules": [
			          {
			            "type": "deletion",
			          },
			          {
			            "parameters": {
			              "allowed_merge_methods": [
			                "squash",
			              ],
			              "dismiss_stale_reviews_on_push": false,
			              "require_code_owner_review": false,
			              "require_last_push_approval": false,
			              "required_approving_review_count": 0,
			              "required_review_thread_resolution": false,
			            },
			            "type": "pull_request",
			          },
			          {
			            "parameters": {
			              "required_status_checks": [
			                {
			                  "context": "build",
			                },
			                {
			                  "context": "test",
			                },
			              ],
			              "strict_required_status_checks_policy": false,
			            },
			            "type": "required_status_checks",
			          },
			        ],
			        "ruleset_id": 1234,
			        "target": "branch",
			      },
			      "type": "octokit",
			    },
			  ],
			}
		`);
	});

	test("with a rulesetId option but no rulesetBypassActors when mode is transition", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			mode: "transition",
			options: {
				...optionsBase,
				botAppId: "6254582",
				rulesetId: "1234",
			},
		});

		expect(creation.requests).toEqual([
			expect.objectContaining({
				endpoint: "DELETE /repos/{owner}/{repo}/branches/{branch}/protection",
			}),
		]);
	});

	test("with a rulesetId option but no rulesetBypassActors when mode is undefined", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			options: {
				...optionsBase,
				rulesetId: "1234",
			},
		});

		expect(creation).toEqual({
			suggestions: [
				"- the main branch ruleset was left unchanged because its bypass list couldn't be read; re-run with admin access to the repository to update it",
			],
		});
	});

	test("with rulesetId and botAppId options but no rulesetBypassActors when mode is undefined", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			options: {
				...optionsBase,
				botAppId: "6254582",
				rulesetId: "1234",
			},
		});

		expect(creation).toEqual({
			suggestions: [
				"- the main branch ruleset was left unchanged because its bypass list couldn't be read, so GitHub App 6254582 wasn't added to it; re-run with admin access to the repository to update it",
			],
		});
	});

	test("with a botAppId option when mode is setup", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			mode: "setup",
			options: {
				...optionsBase,
				botAppId: "6254582",
			},
		});

		expect(creation.requests?.at(-1)).toMatchObject({
			parameters: {
				bypass_actors: [
					{
						actor_id: 5,
						actor_type: "RepositoryRole",
						bypass_mode: "always",
					},
					{
						actor_id: 6254582,
						actor_type: "Integration",
						bypass_mode: "always",
					},
				],
			},
		});
	});

	test("with rulesetBypassActors and a botAppId option when mode is transition", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			mode: "transition",
			options: {
				...optionsBase,
				botAppId: "6254582",
				rulesetBypassActors: [
					{ actor_id: 5, actor_type: "RepositoryRole", bypass_mode: "always" },
					{
						actor_id: 1234,
						actor_type: "Integration",
						bypass_mode: "pull_request",
					},
					{ actor_id: null, actor_type: "DeployKey", bypass_mode: "always" },
				],
				rulesetId: "1234",
			},
		});

		expect(creation.requests?.at(-1)).toMatchObject({
			endpoint: "PUT /repos/{owner}/{repo}/rulesets/{ruleset_id}",
			parameters: {
				bypass_actors: [
					{
						actor_id: 5,
						actor_type: "RepositoryRole",
						bypass_mode: "always",
					},
					{
						actor_id: 1234,
						actor_type: "Integration",
						bypass_mode: "pull_request",
					},
					{ actor_id: null, actor_type: "DeployKey", bypass_mode: "always" },
					{
						actor_id: 6254582,
						actor_type: "Integration",
						bypass_mode: "always",
					},
				],
			},
		});
	});

	test("with rulesetBypassActors already including the botAppId and admin role when mode is transition", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			mode: "transition",
			options: {
				...optionsBase,
				botAppId: "6254582",
				rulesetBypassActors: [
					{
						actor_id: 6254582,
						actor_type: "Integration",
						bypass_mode: "pull_request",
					},
					{
						actor_id: 5,
						actor_type: "RepositoryRole",
						bypass_mode: "pull_request",
					},
				],
				rulesetId: "1234",
			},
		});

		expect(creation.requests?.at(-1)).toMatchObject({
			parameters: {
				bypass_actors: [
					{
						actor_id: 5,
						actor_type: "RepositoryRole",
						bypass_mode: "pull_request",
					},
					{
						actor_id: 6254582,
						actor_type: "Integration",
						bypass_mode: "always",
					},
				],
			},
		});
	});
});

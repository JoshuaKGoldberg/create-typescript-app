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

	test("with a private repo-visibility option when mode is setup", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			mode: "setup",
			options: {
				...optionsBase,
				"repo-visibility": "private",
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
			              "required_status_checks": [],
			              "strict_required_status_checks_policy": false,
			            },
			            "type": "required_status_checks",
			          },
			        ],
			        "ruleset_id": undefined,
			        "target": "branch",
			      },
			      "silent": true,
			      "type": "octokit",
			    },
			  ],
			  "suggestions": [
			    "- private repositories need a paid GitHub plan for rulesets, so check for or add the main branch ruleset on:
			   https://github.com/test-owner/test-repository/settings/rules",
			  ],
			}
		`);
	});

	test("with a private repo-visibility option and a rulesetId option when mode is transition", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			mode: "transition",
			options: {
				...optionsBase,
				"repo-visibility": "private",
				rulesetId: "1234",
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
			              "required_status_checks": [],
			              "strict_required_status_checks_policy": false,
			            },
			            "type": "required_status_checks",
			          },
			        ],
			        "ruleset_id": 1234,
			        "target": "branch",
			      },
			      "silent": true,
			      "type": "octokit",
			    },
			  ],
			  "suggestions": [
			    "- private repositories need a paid GitHub plan for rulesets, so check for or add the main branch ruleset on:
			   https://github.com/test-owner/test-repository/settings/rules",
			  ],
			}
		`);
	});

	test("with a private repo-visibility option and no rulesetId option when mode is transition", () => {
		const creation = testBlock(blockRepositoryBranchRuleset, {
			mode: "transition",
			options: {
				...optionsBase,
				"repo-visibility": "private",
			},
		});

		expect(creation.requests?.at(-1)).toMatchObject({
			endpoint: "POST /repos/{owner}/{repo}/rulesets",
			silent: true,
		});
	});

	test.each(["internal", "public"] as const)(
		"without suggestions or silenced rulesets when repo-visibility is %s",
		(visibility) => {
			const creation = testBlock(blockRepositoryBranchRuleset, {
				mode: "transition",
				options: {
					...optionsBase,
					"repo-visibility": visibility,
				},
			});

			expect(creation.suggestions).toBeUndefined();
			expect(creation.requests?.at(-1)).not.toHaveProperty("silent");
		},
	);
});

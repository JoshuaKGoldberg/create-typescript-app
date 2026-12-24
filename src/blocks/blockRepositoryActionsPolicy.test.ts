import { testBlock } from "bingo-stratum-testers";
import { describe, expect, test } from "vitest";

import { blockRepositoryActionsPolicy } from "./blockRepositoryActionsPolicy.ts";
import { optionsBase } from "./options.fakes.ts";

const props = {
	events: ["pull_request_target", "issues"],
	workflows: ["octoguide.yaml", "agentscan.yaml"],
};

describe(blockRepositoryActionsPolicy, () => {
	test.each([undefined, "setup", "transition"] as const)(
		"without props when mode is %s",
		(mode) => {
			const creation = testBlock(blockRepositoryActionsPolicy, {
				mode,
				options: optionsBase,
			});

			expect(creation).toEqual({});
		},
	);

	test("with props when mode is undefined", () => {
		const creation = testBlock(blockRepositoryActionsPolicy, {
			options: optionsBase,
			props,
		});

		expect(creation).toEqual({});
	});

	test("with props when mode is setup", () => {
		const creation = testBlock(blockRepositoryActionsPolicy, {
			mode: "setup",
			options: optionsBase,
			props,
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "requests": [
			    {
			      "endpoint": "POST /repos/{owner}/{repo}/actions/policies",
			      "parameters": {
			        "conditions": {
			          "workflow_path": {
			            "exclude": [],
			            "include": [
			              ".github/workflows/agentscan.yaml",
			              ".github/workflows/octoguide.yaml",
			            ],
			          },
			        },
			        "enforcement": "active",
			        "name": "Allow pull_request_target workflows",
			        "owner": "test-owner",
			        "repo": "test-repository",
			        "rules": [
			          {
			            "parameters": {
			              "allowed_events": [
			                "issues",
			                "pull_request_target",
			              ],
			            },
			            "type": "restrict_action_events",
			          },
			        ],
			      },
			      "type": "octokit",
			    },
			  ],
			}
		`);
	});

	test("with props and no actionsPolicyId option when mode is transition", () => {
		const creation = testBlock(blockRepositoryActionsPolicy, {
			mode: "transition",
			options: optionsBase,
			props,
		});

		expect(creation).toEqual(
			testBlock(blockRepositoryActionsPolicy, {
				mode: "setup",
				options: optionsBase,
				props,
			}),
		);
	});

	test("with props and an actionsPolicyId option when mode is transition", () => {
		const creation = testBlock(blockRepositoryActionsPolicy, {
			mode: "transition",
			options: {
				...optionsBase,
				actionsPolicyId: "1234",
			},
			props,
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "requests": [
			    {
			      "endpoint": "PUT /repos/{owner}/{repo}/actions/policies/{policy_id}",
			      "parameters": {
			        "conditions": {
			          "workflow_path": {
			            "exclude": [],
			            "include": [
			              ".github/workflows/agentscan.yaml",
			              ".github/workflows/octoguide.yaml",
			            ],
			          },
			        },
			        "enforcement": "active",
			        "name": "Allow pull_request_target workflows",
			        "owner": "test-owner",
			        "policy_id": 1234,
			        "repo": "test-repository",
			        "rules": [
			          {
			            "parameters": {
			              "allowed_events": [
			                "issues",
			                "pull_request_target",
			              ],
			            },
			            "type": "restrict_action_events",
			          },
			        ],
			      },
			      "type": "octokit",
			    },
			  ],
			}
		`);
	});

	test.each([
		["setup", "internal"],
		["setup", "private"],
		["transition", "internal"],
		["transition", "private"],
	] as const)(
		"with props when mode is %s and repo-visibility is %s",
		(mode, visibility) => {
			const creation = testBlock(blockRepositoryActionsPolicy, {
				mode,
				options: {
					...optionsBase,
					"repo-visibility": visibility,
				},
				props,
			});

			expect(creation).toEqual({});
		},
	);

	test.each(["internal", "private"] as const)(
		"with props and an actionsPolicyId option when mode is transition and repo-visibility is %s",
		(visibility) => {
			const options = { ...optionsBase, actionsPolicyId: "1234" };
			const creation = testBlock(blockRepositoryActionsPolicy, {
				mode: "transition",
				options: { ...options, "repo-visibility": visibility },
				props,
			});

			expect(creation.requests).toHaveLength(1);
			expect(creation).toEqual(
				testBlock(blockRepositoryActionsPolicy, {
					mode: "transition",
					options,
					props,
				}),
			);
		},
	);
});

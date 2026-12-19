import { testBlock } from "bingo-stratum-testers";
import { describe, expect, test } from "vitest";

import { packageData } from "../data/packageData.ts";
import { blockCSpell } from "./blockCSpell.ts";
import { blockCTATransitions } from "./blockCTATransitions.ts";
import { blockPackageJson } from "./blockPackageJson.ts";
import { blockRepositoryBranchRuleset } from "./blockRepositoryBranchRuleset.ts";
import { blockRepositorySecrets } from "./blockRepositorySecrets.ts";
import { optionsBase } from "./options.fakes.ts";

describe(blockCTATransitions, () => {
	test("production", () => {
		const creation = testBlock(blockCTATransitions, {
			options: optionsBase,
		});

		expect(creation.extensions).toEqual([
			blockCSpell({
				words: ["mshick", optionsBase.owner, "stefanzweifel"],
			}),
			blockPackageJson({
				properties: {
					devDependencies: {
						"create-typescript-app": packageData.version,
					},
				},
			}),
			blockRepositoryBranchRuleset({
				requiredStatusChecks: ["Transition"],
			}),
			blockRepositorySecrets({
				secrets: [
					{
						description:
							"a private key for a GitHub App with Contents write permissions, plus Pull requests and Workflows if you have a cta.yaml",
						name: "BOT_PRIVATE_KEY",
					},
				],
				variables: [
					{
						description: "the Client ID of that GitHub App",
						name: "BOT_CLIENT_ID",
					},
				],
			}),
		]);
		expect(creation.files).toMatchInlineSnapshot(`
			{
			  ".github": {
			    "actions": {
			      "transition": {
			        "action.yaml": [
			          "description: Runs create-typescript-app in transition mode

			inputs:
			  token:
			    description: GitHub token with contents, pull requests, and workflows write permissions.
			    required: true

			name: Transition

			runs:
			  steps:
			    - uses: ./.github/actions/prepare
			    - run: npx create-typescript-app
			      shell: bash
			    - id: auto-commit-action
			      uses: stefanzweifel/git-auto-commit-action@v7
			      with:
			        commit_author: The Friendly Bingo Bot <bot@create.bingo>
			        commit_message: Check in changes from re-running npx create-typescript-app
			        commit_user_email: bot@create.bingo
			        commit_user_name: The Friendly Bingo Bot
			    - if: steps.auto-commit-action.outputs.changes_detected == 'true'
			      uses: mshick/add-pr-comment@v3
			      with:
			        issue: \${{ github.event.pull_request.number }}
			        message: |-
			          🤖 Beep boop! I ran \`npx create-typescript-app\` and it updated some files.

			          I went ahead and checked those changes into this PR for you. Please review the latest commit to see if you want to merge it.

			          Cheers!
			           — _The Friendly Bingo Bot_ 💝

			          > ℹ️ These automatic commits keep your repository up-to-date with new versions of [create-typescript-app](https://github.com/JoshuaKGoldberg/create-typescript-app). If you want to opt out, delete your \`.github/workflows/cta.yaml\` file.
			    - id: package-change
			      uses: JoshuaKGoldberg/package-change-detector-action@v0.0.1
			      with:
			        properties: engines
			    - if: steps.package-change.outputs.changed == 'true'
			      uses: JoshuaKGoldberg/draft-pull-request-once-action@0.1.0
			      with:
			        github-token: \${{ inputs.token }}
			        message: |-
			          🤖 Beep boop! This PR changes the \`engines\` field in \`package.json\`. That might be a breaking change. It's been set to a draft so that it doesn't automatically merge. Go ahead and un-draft the PR if the change is ready for release.

			          Cheers!
			           — _The Friendly Bingo Bot_ 💝
			  using: composite
			",
			          {
			            "previously": [
			              "action.yml",
			            ],
			          },
			        ],
			      },
			    },
			    "workflows": {
			      "cta.yaml": [
			        "jobs:
			  transition:
			    name: Transition
			    permissions:
			      pull-requests: write
			    runs-on: ubuntu-latest
			    steps:
			      - id: app-token
			        if: github.event.pull_request.head.repo.full_name == github.repository && startsWith(github.head_ref, 'renovate/') && contains(github.event.pull_request.title, 'create-typescript-app') && vars.BOT_CLIENT_ID != ''
			        uses: actions/create-github-app-token@v3.4.0
			        with:
			          client-id: \${{ vars.BOT_CLIENT_ID }}
			          permission-contents: write
			          permission-pull-requests: write
			          permission-workflows: write
			          private-key: \${{ secrets.BOT_PRIVATE_KEY }}
			      - id: checkout
			        if: github.event.pull_request.head.repo.full_name == github.repository && startsWith(github.head_ref, 'renovate/') && contains(github.event.pull_request.title, 'create-typescript-app')
			        uses: actions/checkout@v7
			        with:
			          fetch-depth: 0
			          persist-credentials: true
			          ref: \${{github.event.pull_request.head.ref}}
			          repository: \${{github.event.pull_request.head.repo.full_name}}
			          token: \${{ steps.app-token.outputs.token || secrets.ACCESS_TOKEN }}
			      - if: steps.checkout.outcome != 'skipped'
			        uses: ./.github/actions/transition
			        with:
			          token: \${{ steps.app-token.outputs.token || secrets.ACCESS_TOKEN }}
			      - if: steps.checkout.outcome == 'skipped'
			        run: echo 'Skipping transition mode because the PR does not appear to be an update to create-typescript-app from a branch in this repository.'

			name: CTA

			on:
			  pull_request:
			    branches:
			      - main
			",
			        {
			          "previously": [
			            "cta.yml",
			          ],
			        },
			      ],
			    },
			  },
			}
		`);
	});

	test("marks its files as previously .yml files", () => {
		const creation = testBlock(blockCTATransitions, { options: optionsBase });

		expect(creation.files?.[".github"]).toMatchObject({
			actions: {
				transition: {
					"action.yaml": [expect.any(String), { previously: ["action.yml"] }],
				},
			},
			workflows: {
				"cta.yaml": [expect.any(String), { previously: ["cta.yml"] }],
			},
		});
	});
});

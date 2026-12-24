import { z } from "zod";

import { base } from "../base.ts";
import { resolveUses } from "./actions/resolveUses.ts";
import { intakeFileYamlSteps } from "./actions/steps.ts";
import { blockCSpell } from "./blockCSpell.ts";
import { blockRemoveFiles } from "./blockRemoveFiles.ts";
import { blockRepositoryActionsPolicy } from "./blockRepositoryActionsPolicy.ts";
import { createSoloWorkflowFile } from "./files/createSoloWorkflowFile.ts";
import { withPreviously } from "./files/withPreviously.ts";

export const blockOctoGuide = base.createBlock({
	about: {
		name: "OctoGuide",
	},
	intake({ files }) {
		const steps = intakeFileYamlSteps(
			files,
			[".github", "workflows", "octoguide.yaml"],
			["jobs", "octoguide", "steps"],
		);
		if (!steps) {
			return undefined;
		}

		const runOctoGuideStep = steps.find(
			(step) =>
				typeof step.uses === "string" &&
				step.uses.startsWith("JoshuaKGoldberg/octoguide"),
		);
		if (!runOctoGuideStep) {
			return undefined;
		}

		return {
			config: runOctoGuideStep.with?.config as
				"recommended" | "strict" | undefined,
		};
	},
	produce({ options, props }) {
		const on = {
			discussion: {
				types: ["created", "edited"],
			},
			discussion_comment: {
				types: ["created", "deleted", "edited"],
			},
			issue_comment: {
				types: ["created", "deleted", "edited"],
			},
			issues: {
				types: ["edited", "opened"],
			},
			pull_request_review_comment: {
				types: ["created", "deleted", "edited"],
			},
			pull_request_target: {
				types: ["edited", "opened"],
			},
		};

		return {
			extensions: [
				blockCSpell({
					words: ["octoguide"],
				}),
				blockRepositoryActionsPolicy({
					events: Object.keys(on),
					workflows: ["octoguide.yaml"],
				}),
			],
			files: {
				".github": {
					workflows: {
						"octoguide.yaml": withPreviously(
							createSoloWorkflowFile({
								if: "${{ !endsWith(github.actor, '[bot]') }}",
								name: "OctoGuide",
								on,
								permissions: {
									discussions: "write",
									issues: "write",
									"pull-requests": "write",
								},
								steps: [
									{
										uses: resolveUses(
											"JoshuaKGoldberg/octoguide",
											"0.33.1",
											options.workflowsVersions,
											"8d29abce6793b35c6bfab51d4db6bfa62634b871",
										),
										with: {
											config: props.config ?? "recommended",
											"github-token": "${{ secrets.GITHUB_TOKEN }}",
										},
									},
								],
							}),
							["octoguide.yml"],
						),
					},
				},
			},
		};
	},
	props: {
		config: z.union([z.literal("recommended"), z.literal("strict")]).optional(),
	},
	transition() {
		return {
			extensions: [
				blockCSpell({
					wordRemovals: ["mtfoley"],
				}),
				blockRemoveFiles({
					files: [
						".github/workflows/accessibility-alt-text-bot.{yaml,yml}",
						".github/workflows/compliance.{yaml,yml}",
					],
				}),
			],
		};
	},
});

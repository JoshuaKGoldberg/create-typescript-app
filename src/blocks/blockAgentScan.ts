import { z } from "zod";

import { base } from "../base.ts";
import { resolveUses } from "./actions/resolveUses.ts";
import { zActionStep } from "./actions/steps.ts";
import { blockCSpell } from "./blockCSpell.ts";
import { blockRepositoryActionsPolicy } from "./blockRepositoryActionsPolicy.ts";
import { blockSlopIssueUnlink } from "./blockSlopIssueUnlink.ts";
import { createSoloWorkflowFile } from "./files/createSoloWorkflowFile.ts";

export const agentScanLabels: readonly string[] = [
	"agentscan:automated-account",
	"agentscan:community-flagged",
	"agentscan:mixed-signals",
];

export const blockAgentScan = base.createBlock({
	about: {
		name: "AgentScan",
	},
	produce({ options, props }) {
		const { actionSteps } = props;

		const on = {
			issues: {
				types: ["opened"],
			},
			pull_request_target: {
				types: ["opened", "reopened"],
			},
		};

		return {
			extensions: [
				blockCSpell({
					words: ["agentscan", "MatteoGabriele"],
				}),
				blockRepositoryActionsPolicy({
					events: Object.keys(on),
					workflows: ["agentscan.yaml"],
				}),
				blockSlopIssueUnlink({
					labels: [...agentScanLabels],
				}),
			],
			files: {
				".github": {
					workflows: {
						"agentscan.yaml": createSoloWorkflowFile({
							if: "${{ !endsWith(github.actor, '[bot]') }}",
							name: "AgentScan",
							on,
							permissions: {
								contents: "read",
								issues: "write",
								"pull-requests": "write",
							},
							steps: [
								{
									uses: resolveUses(
										"MatteoGabriele/agentscan-action",
										"v2.8.0",
										options.workflowsVersions,
										"7ad606f1e21df2119da8be99b763f282a670a1c5",
									),
									with: {
										"auto-close": true,
										"github-token": "${{ secrets.GITHUB_TOKEN }}",
										"message-automation":
											"This account's recent GitHub activity looks automated, so this has been closed automatically. If that's a mistake, please comment with more context and a maintainer will take a look.",
										"message-community-flagged":
											"This account has been flagged by the community as likely automated. If that's a mistake, please comment with more context and a maintainer will take a look.",
										"message-mixed":
											"This account's recent GitHub activity shows some signs of automation. A maintainer will take a look.",
										"scan-issues": true,
										"trusted-author-associations": "collaborator,member,owner",
									},
								},
								...actionSteps,
							],
						}),
					},
				},
			},
		};
	},
	props: {
		actionSteps: z.array(zActionStep).default([]),
	},
});

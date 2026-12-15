import { z } from "zod";

import { base } from "../base.ts";
import { resolveUses } from "./actions/resolveUses.ts";
import { intakeFileYamlSteps } from "./actions/steps.ts";
import { blockGitHubApps } from "./blockGitHubApps.ts";
import { blockREADME } from "./blockREADME.ts";
import { blockRemoveFiles } from "./blockRemoveFiles.ts";
import { blockRenovate } from "./blockRenovate.ts";
import { blockVitest } from "./blockVitest.ts";
import { blockZizmor } from "./blockZizmor.ts";
import {
	codecovTokenSecret,
	findCodecovStep,
} from "./codecov/findCodecovStep.ts";

export const blockCodecov = base.createBlock({
	about: {
		name: "Codecov",
	},
	intake({ files }) {
		const steps = intakeFileYamlSteps(
			files,
			[".github", "workflows", "ci.yaml"],
			["jobs", "test", "steps"],
		);
		if (!steps) {
			return undefined;
		}

		const step = findCodecovStep(steps);
		if (!step) {
			return undefined;
		}

		const { CODECOV_TOKEN, ...env } = step.env ?? {};
		if (CODECOV_TOKEN && CODECOV_TOKEN !== codecovTokenSecret) {
			env.CODECOV_TOKEN = CODECOV_TOKEN;
		}

		return {
			env: Object.keys(env).length ? env : undefined,
		};
	},
	produce({ options, props }) {
		const env = options.codecovToken
			? { CODECOV_TOKEN: codecovTokenSecret, ...props.env }
			: props.env;
		const isPublic = (options["repo-visibility"] ?? "public") === "public";

		return {
			extensions: [
				blockGitHubApps({
					apps: [
						{
							name: "Codecov",
							url: "https://github.com/apps/codecov",
						},
					],
				}),
				// Shields.io can't read non-public coverage without a Codecov badge token
				...(isPublic
					? [
							blockREADME({
								badges: [
									{
										alt: "🧪 Coverage",
										href: `https://codecov.io/gh/${options.owner}/${options.repository}`,
										src: `https://img.shields.io/codecov/c/github/${options.owner}/${options.repository}?label=%F0%9F%A7%AA%20coverage`,
									},
								],
							}),
						]
					: []),
				blockRenovate({
					ignoreDeps: ["codecov/codecov-action"],
				}),
				blockVitest({
					actionSteps: [
						{
							...(env && { env }),
							if: "always()",
							uses: resolveUses(
								"codecov/codecov-action",
								"v3",
								options.workflowsVersions,
							),
						},
					],
				}),
				blockZizmor({
					rules: {
						"ref-confusion": { ignore: ["ci.yaml"] },
					},
				}),
			],
		};
	},
	props: {
		env: z.record(z.string(), z.string()).optional(),
	},
	transition() {
		return {
			extensions: [
				blockRemoveFiles({
					files: [".github/codecov.{yaml,yml}", "codecov.{yaml,yml}"],
				}),
			],
		};
	},
});

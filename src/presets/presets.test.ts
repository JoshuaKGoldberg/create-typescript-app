import { CreatedOctokitRequest } from "bingo-requests";
import { producePreset } from "bingo-stratum";
import { load } from "js-yaml";
import { describe, expect, test } from "vitest";

import { optionsBase } from "../blocks/options.fakes.ts";
import { presets } from "./index.ts";

interface ActionsPolicyParameters {
	conditions: { workflow_path: { include: string[] } };
	rules: { parameters: { allowed_events: string[] } }[];
}

interface RulesetParameters {
	rules: {
		parameters?: { required_status_checks?: { context: string }[] };
	}[];
}

interface Workflow {
	jobs: Record<string, { name?: string }>;
	on: Record<string, unknown>;
}

describe("presets", () => {
	test.each(Object.entries(presets))(
		"%s requires only status checks that its workflows run",
		(_, preset) => {
			const { files, requests } = producePreset(preset, {
				mode: "setup",
				options: optionsBase,
			});

			const ruleset = requests.find(
				(request): request is CreatedOctokitRequest =>
					request.type === "octokit" &&
					request.endpoint === "POST /repos/{owner}/{repo}/rulesets",
			);
			const contexts = (
				ruleset?.parameters as RulesetParameters | undefined
			)?.rules
				.flatMap((rule) => rule.parameters?.required_status_checks ?? [])
				.map((check) => check.context);

			const workflows = Object.values(
				(files[".github"] as { workflows: object }).workflows,
			) as ([string, unknown] | string)[];
			const jobNames = workflows.flatMap((workflow) =>
				Object.values(
					(load(Array.isArray(workflow) ? workflow[0] : workflow) as Workflow)
						.jobs,
				).map((job) => job.name),
			);

			expect(contexts).not.toHaveLength(0);
			expect(jobNames).toEqual(expect.arrayContaining(contexts ?? []));
		},
	);

	test.each(Object.entries(presets))(
		"%s has an Actions policy allowing exactly its pull_request_target workflows",
		(_, preset) => {
			const { files, requests } = producePreset(preset, {
				mode: "setup",
				options: optionsBase,
			});

			const workflows = Object.entries(
				(files[".github"] as { workflows: object }).workflows,
			)
				.map(([name, contents]: [string, [string] | string]) => ({
					on: Object.keys((load([contents].flat()[0]) as Workflow).on),
					path: `.github/workflows/${name}`,
				}))
				.filter(({ on }) => on.includes("pull_request_target"));

			const policies = requests.filter(
				(request): request is CreatedOctokitRequest =>
					request.type === "octokit" &&
					(request.endpoint as string) ===
						"POST /repos/{owner}/{repo}/actions/policies",
			);
			const { conditions, rules } = policies[0]
				.parameters as unknown as ActionsPolicyParameters;

			expect(policies).toHaveLength(1);
			expect(conditions.workflow_path.include).toEqual(
				workflows.map(({ path }) => path).toSorted(),
			);
			expect(rules[0].parameters.allowed_events).toEqual(
				[...new Set(workflows.flatMap(({ on }) => on))].toSorted(),
			);
		},
	);
});

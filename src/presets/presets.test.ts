import { CreatedOctokitRequest } from "bingo-requests";
import { producePreset } from "bingo-stratum";
import { load } from "js-yaml";
import { describe, expect, test } from "vitest";

import { optionsBase } from "../blocks/options.fakes.ts";
import { template } from "../template.ts";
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

	test.each([
		["minimal", { "add-vitest": true }, false],
		["minimal", { "add-console-fail-test": true, "add-vitest": true }, true],
		[
			"minimal",
			Object.fromEntries([
				["add-vitest", true],
				["add-console-fail-test", true],
			]),
			true,
		],
		["common", {}, true],
		["common", { "exclude-console-fail-test": true }, false],
		["everything", {}, true],
	] as const)(
		"%s with %j transitions existing Vitest setup and dependencies",
		(preset, flags, enabled) => {
			const { files, suggestions } = producePreset(presets[preset], {
				files: {
					"vitest.config.ts": [
						'defineConfig({ test: { setupFiles: ["console-fail-test/setup"] } })',
					],
				},
				mode: "transition",
				options: {
					...optionsBase,
					...flags,
					packageData: { devDependencies: { "console-fail-test": "99.0.0" } },
				},
				template,
			});
			const packageJson = JSON.parse(files["package.json"] as string) as {
				devDependencies: Record<string, string>;
			};
			expect(packageJson.devDependencies["console-fail-test"]).toBe(
				enabled ? "99.0.0" : undefined,
			);
			const config = files["vitest.config.ts"] as string;
			expect(config.split("console-fail-test/setup")).toHaveLength(
				enabled ? 2 : 1,
			);
			expect(
				suggestions.some((suggestion) =>
					suggestion.includes("console-fail-test"),
				),
			).toBe(!enabled);
		},
	);

	test.each([
		["minimal", { "add-vitest": true }, true, false],
		["minimal", { "add-console-fail-test": true }, false, false],
		[
			"minimal",
			{ "add-console-fail-test": true, "add-vitest": true },
			true,
			true,
		],
		[
			"minimal",
			Object.fromEntries([
				["add-vitest", true],
				["add-console-fail-test", true],
			]),
			true,
			true,
		],
		["common", {}, true, true],
		["common", { "exclude-console-fail-test": true }, true, false],
		["everything", {}, true, true],
		["everything", { "exclude-vitest": true }, false, false],
	] as const)(
		"%s with %j generates Vitest and Console Fail Test as selected",
		(preset, flags, hasVitest, hasConsoleFailTest) => {
			const { files } = producePreset(presets[preset], {
				mode: "setup",
				options: { ...optionsBase, ...flags },
				template,
			});
			const packageJson = JSON.parse(files["package.json"] as string) as {
				devDependencies: Record<string, string>;
			};
			const vitestConfig = files["vitest.config.ts"];
			const development = (files[".github"] as Record<string, string>)[
				"DEVELOPMENT.md"
			];

			expect("vitest" in packageJson.devDependencies).toBe(hasVitest);
			expect(typeof vitestConfig === "string").toBe(hasVitest);
			expect("console-fail-test" in packageJson.devDependencies).toBe(
				hasConsoleFailTest,
			);
			expect(
				typeof vitestConfig === "string" &&
					vitestConfig.includes('"console-fail-test/setup"'),
			).toBe(hasConsoleFailTest);
			expect(development.includes("console-fail-test")).toBe(
				hasConsoleFailTest,
			);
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

import { IntakeDirectory } from "bingo-fs";
import { z } from "zod";

import { base } from "../base.ts";
import { getPackageDependencies } from "../data/packageData.ts";
import { formatFile } from "../utils/formatFile.ts";
import { zActionStep } from "./actions/steps.ts";
import { blockCSpell } from "./blockCSpell.ts";
import { blockDevelopmentDocs } from "./blockDevelopmentDocs.ts";
import { blockESLint } from "./blockESLint.ts";
import { blockExampleFiles } from "./blockExampleFiles.ts";
import { blockGitHubActionsCI } from "./blockGitHubActionsCI.ts";
import { blockGitignore } from "./blockGitignore.ts";
import { blockKnip } from "./blockKnip.ts";
import { blockPackageJson } from "./blockPackageJson.ts";
import { blockPrettier } from "./blockPrettier.ts";
import { blockRemoveDependencies } from "./blockRemoveDependencies.ts";
import { blockRemoveFiles } from "./blockRemoveFiles.ts";
import { blockRemoveWorkflows } from "./blockRemoveWorkflows.ts";
import { blockVSCode } from "./blockVSCode.ts";
import { intakeFileDefineConfig } from "./intake/intakeFileDefineConfig.ts";

const zCoverage = z.object({
	exclude: z.array(z.string()).optional(),
	include: z.array(z.string()).optional(),
});

const zEnv = z.record(z.string(), z.string());

const zEnvironment = z.string();

const zExclude = z.array(z.string());

const zTest = z
	.object({
		coverage: zCoverage,
		env: z.record(z.string(), z.unknown()),
		environment: zEnvironment,
		exclude: zExclude,
		setupFiles: z.union([z.string(), z.array(z.string())]),
	})
	.partial();

const testFrameworkMigrations = [
	{
		name: "Jest",
		packageName: "jest",
		url: "https://vitest.dev/guide/migration/jest",
	},
	{
		name: "Mocha",
		packageName: "mocha",
		url: "https://vitest.dev/guide/migration/mocha",
	},
];

function intakeEnv(env: Record<string, unknown> | undefined) {
	if (!env) {
		return undefined;
	}

	const entries = Object.entries(env).filter(
		(entry): entry is [string, string] => typeof entry[1] === "string",
	);

	return entries.length ? Object.fromEntries(entries) : undefined;
}

function intakeFromConfig(files: IntakeDirectory) {
	const rawData = intakeFileDefineConfig(files, ["vitest.config.ts"]);
	if (typeof rawData?.test !== "object") {
		return undefined;
	}

	const parsedData = zTest.safeParse(rawData.test).data;
	if (!parsedData) {
		return undefined;
	}

	const setupFiles = [parsedData.setupFiles ?? []]
		.flat()
		.filter((file) => file !== "console-fail-test/setup");

	return {
		coverage: parsedData.coverage,
		env: intakeEnv(parsedData.env),
		environment: parsedData.environment,
		exclude: parsedData.exclude,
		...(setupFiles.length > 0 && { setup: { files: setupFiles } }),
	};
}

export const blockVitest = base.createBlock({
	about: {
		name: "Vitest",
	},
	intake({ files, options }) {
		return {
			...intakeFromConfig(files),
			flags: options.packageData?.scripts?.test
				?.match(/^vitest (.+)/)?.[1]
				.split(" "),
		};
	},
	produce({ props }) {
		const {
			actionSteps,
			coverage,
			env,
			environment,
			exclude,
			excludeRemovals,
			setup,
		} = props;
		const envEntries = Object.entries(env ?? {}).sort(([a], [b]) =>
			a.localeCompare(b),
		);
		const excludeText = JSON.stringify(
			Array.from(new Set(["node_modules", ...exclude]))
				.filter((entry) => !excludeRemovals.includes(entry))
				.sort(),
		);
		const coverageExclude = coverage.exclude?.filter(
			(entry) => !excludeRemovals.includes(entry),
		);

		return {
			extensions: [
				blockCSpell({
					ignorePaths: ["coverage"],
				}),
				blockDevelopmentDocs({
					sections: {
						Testing: {
							contents: {
								after: setup.documentation?.map((note) => `\n${note}\n`),
								before: `
[Vitest](https://vitest.dev) is used for tests.
You can run it locally on the command-line:

\`\`\`shell
pnpm run test
\`\`\`

Add the \`--coverage\` flag to compute test coverage and place reports in the \`coverage/\` directory:

\`\`\`shell
pnpm run test --coverage
\`\`\`
`,
							},
						},
					},
				}),
				blockESLint({
					extensions: [
						{
							extends: ["vitest.configs.recommended"],
							files: ["**/*.test.*"],
							rules: [
								{
									entries: {
										"@typescript-eslint/no-unsafe-assignment": "off",
										"vitest/prefer-describe-function-title": "error",
									},
								},
							],
							settings: {
								vitest: { typecheck: true },
							},
						},
					],
					ignores: ["coverage", "**/*.snap"],
					imports: [{ source: "@vitest/eslint-plugin", specifier: "vitest" }],
				}),
				blockExampleFiles({
					files: {
						"greet.test.ts": `import { describe, expect, it, vi } from "vitest";

import { greet } from "./greet.ts";

const message = "Yay, testing!";

describe(greet, () => {
	it("logs to the console once when message is provided as a string", () => {
		const logger = vi.spyOn(console, "log").mockImplementation(() => undefined);

		greet(message);

		expect(logger).toHaveBeenCalledWith(message);
		expect(logger).toHaveBeenCalledTimes(1);
	});

	it("logs to the console once when message is provided as an object", () => {
		const logger = vi.spyOn(console, "log").mockImplementation(() => undefined);

		greet({ message });

		expect(logger).toHaveBeenCalledWith(message);
		expect(logger).toHaveBeenCalledTimes(1);
	});

	it("logs once when times is not provided in an object", () => {
		const logger = vi.fn();

		greet({ logger, message });

		expect(logger).toHaveBeenCalledWith(message);
		expect(logger).toHaveBeenCalledTimes(1);
	});

	it("logs a specified number of times when times is provided", () => {
		const logger = vi.fn();
		const times = 7;

		greet({ logger, message, times });

		expect(logger).toHaveBeenCalledWith(message);
		expect(logger).toHaveBeenCalledTimes(7);
	});
});
`,
					},
				}),
				blockGitignore({
					ignores: ["/coverage"],
				}),
				blockGitHubActionsCI({
					jobs: [
						{
							name: "Test",
							steps: [{ run: "pnpm run test --coverage" }, ...actionSteps],
						},
					],
				}),
				blockKnip({
					entry: ["src/**/*.test.*"],
				}),
				blockPackageJson({
					properties: {
						devDependencies: {
							...getPackageDependencies(
								"@vitest/coverage-v8",
								"@vitest/eslint-plugin",
								"vitest",
							),
							...setup.devDependencies,
						},
						scripts: {
							test: `vitest ${props.flags.join(" ")}`.trim(),
						},
					},
				}),
				blockPrettier({
					ignores: ["/coverage"],
				}),
				blockVSCode({
					debuggers: [
						{
							args: ["run", "${relativeFile}"],
							autoAttachChildProcesses: true,
							console: "integratedTerminal",
							name: "Debug Current Test File",
							program: "${workspaceRoot}/node_modules/vitest/vitest.mjs",
							request: "launch",
							skipFiles: ["<node_internals>/**", "**/node_modules/**"],
							smartStep: true,
							type: "node",
						},
					],
					extensions: ["vitest.explorer"],
				}),
			],
			files: {
				"vitest.config.ts": formatFile(
					"vitest.config.ts",
					`import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		clearMocks: true,
		coverage: {
			${
				coverageExclude?.length
					? `exclude: ${JSON.stringify(coverageExclude)},
			`
					: ""
			}include: ${JSON.stringify(coverage.include)},
			reporter: ["html", "lcov"],
		},${
			envEntries.length
				? `
		env: ${JSON.stringify(Object.fromEntries(envEntries))},`
				: ""
		}${
			environment
				? `
		environment: "${environment}",`
				: ""
		}
		exclude: [${excludeText.slice(1, excludeText.length - 1)}],${
			setup.files?.length
				? `\n\t\tsetupFiles: ${JSON.stringify(setup.files)},`
				: ""
		}
	},
});
	`,
				),
			},
		};
	},
	props: {
		actionSteps: z.array(zActionStep).default([]),
		coverage: zCoverage.default({}),
		env: zEnv.optional(),
		environment: zEnvironment.optional(),
		exclude: zExclude.default([]),
		excludeRemovals: z.array(z.string()).default([]),
		flags: z.array(z.string()).default([]),
		setup: z
			.object({
				devDependencies: z.record(z.string(), z.string()).optional(),
				documentation: z.array(z.string()).optional(),
				files: z.array(z.string()).optional(),
			})
			.default({}),
	},
	transition({ options, props }) {
		const existingDependencies = {
			...options.packageData?.dependencies,
			...options.packageData?.devDependencies,
		};
		const suggestions = testFrameworkMigrations
			.filter(({ packageName }) => packageName in existingDependencies)
			.map(({ name, url }) =>
				[`- manually migrate your ${name} tests to Vitest:`, `   ${url}`].join(
					"\n",
				),
			);

		return {
			extensions: [
				blockGitignore({
					removals: ["/coverage*", "coverage*/", "coverage/"],
				}),
				...("console-fail-test" in existingDependencies &&
				!props.setup.files?.includes("console-fail-test/setup")
					? [blockPackageJson({ dependencyRemovals: ["console-fail-test"] })]
					: []),
				blockRemoveDependencies({
					dependencies: [
						"@vitest/coverage-istanbul",
						"eslint-plugin-jest",
						"eslint-plugin-mocha",
						"eslint-plugin-vitest",
						"jest mocha",
					],
				}),
				blockRemoveFiles({
					files: [".mocha*", "jest.config.*", "vitest.config.{c,j,m}*"],
				}),
				blockRemoveWorkflows({
					workflows: ["test"],
				}),
			],
			suggestions: suggestions.length ? suggestions : undefined,
		};
	},
});

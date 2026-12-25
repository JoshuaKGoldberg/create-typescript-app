// @ts-expect-error -- https://github.com/egoist/parse-package-name/issues/30
import { parse as parsePackageName } from "parse-package-name";
import sortKeys from "sort-keys";
import { z } from "zod";

import { base } from "../base.ts";
import { getPackageDependencies } from "../data/packageData.ts";
import { formatFile } from "../utils/formatFile.ts";
import { trimPrecedingSlash } from "../utils/trimPrecedingSlash.ts";
import { zActionStep } from "./actions/steps.ts";
import { blockDevelopmentDocs } from "./blockDevelopmentDocs.ts";
import { blockGitHubActionsCI } from "./blockGitHubActionsCI.ts";
import { blockPackageJson } from "./blockPackageJson.ts";
import { blockRemoveDependencies } from "./blockRemoveDependencies.ts";
import { blockRemoveFiles } from "./blockRemoveFiles.ts";
import { blockRemoveWorkflows } from "./blockRemoveWorkflows.ts";
import { blockVSCode } from "./blockVSCode.ts";
import { blockESLintIntake } from "./eslint/blockESLintIntake.ts";
import { getAllowDefaultProject } from "./eslint/getAllowDefaultProject.ts";
import { getScriptFileExtension } from "./eslint/getScriptFileExtension.ts";
import { mergeAllExtensions } from "./eslint/mergeAllExtensions.ts";
import {
	Extension,
	ExtensionRuleGroup,
	ExtensionRules,
	zExtension,
	zPackageImport,
} from "./eslint/schemas.ts";
import { sortExtensions } from "./eslint/sortExtensions.ts";
import { withPreviously } from "./files/withPreviously.ts";
import { intakeFile } from "./intake/intakeFile.ts";
import { CommandPhase } from "./phases.ts";

export const blockESLint = base.createBlock({
	about: {
		name: "ESLint",
	},
	intake({ files }) {
		const eslintConfigRaw = intakeFile(files, [
			[
				"eslint.config.ts",
				"eslint.config.mts",
				"eslint.config.js",
				"eslint.config.mjs",
			],
		]);

		return eslintConfigRaw ? blockESLintIntake(eslintConfigRaw[0]) : undefined;
	},
	produce({ options, props }) {
		const {
			beforeLintSteps,
			explanations,
			extensions,
			ignoreRemovals,
			ignores,
			imports,
			scriptFileExtensions,
			tsconfigAllowJs,
			tsconfigExclude,
			tsconfigInclude,
		} = props;

		const configFileName =
			options.type === "commonjs" ? "eslint.config.mts" : "eslint.config.ts";

		const explanation =
			explanations.length > 0
				? `${explanations
						.map((explanation) => `/*\n${explanation}\n*/\n`)
						.join("")}\n`
				: "";

		const importLines = [
			'import eslint from "@eslint/js";',
			'import { defineConfig, globalIgnores } from "eslint/config";',
			'import tseslint from "typescript-eslint";',
			...imports.map(
				(packageImport) =>
					`import ${packageImport.specifier} from "${typeof packageImport.source === "string" ? packageImport.source : packageImport.source.packageName}"`,
			),
		].sort((a, b) =>
			a.replace(/.+from/, "").localeCompare(b.replace(/.+from/, "")),
		);

		const ignorePatterns = Array.from(
			new Set(
				["dist", "node_modules", "pnpm-lock.yaml", ...ignores].filter(
					(ignore) => !ignoreRemovals.includes(ignore),
				),
			),
		);
		const ignoreLines = ignorePatterns
			.map((ignore) => JSON.stringify(ignore))
			.sort();

		const bins = (
			typeof options.bin === "object"
				? Object.values(options.bin)
				: [options.bin]
		)
			.map(trimPrecedingSlash)
			.filter((bin) => bin !== undefined);

		const scriptFiles = getScriptFileExtension(options);
		const scriptFilesWithAdditions = getScriptFileExtension(options, [
			...scriptFileExtensions,
			...(bins.some(isSourceModuleBin) ? ["mjs"] : []),
			...(options.type === "commonjs" ? ["mts"] : []),
		]);

		const allowDefaultProject = getAllowDefaultProject({
			bins,
			ignores: ignorePatterns,
			scriptFiles: scriptFilesWithAdditions,
			tsconfig: {
				allowJs: tsconfigAllowJs,
				exclude: tsconfigExclude,
				include: tsconfigInclude,
			},
		});

		const extensionEntries = [
			{
				extends: [
					"eslint.configs.recommended",
					"tseslint.configs.strictTypeChecked",
					"tseslint.configs.stylisticTypeChecked",
				],
				files: [scriptFiles],
				languageOptions: {
					parserOptions: {
						projectService: allowDefaultProject.length
							? { allowDefaultProject }
							: true,
					},
				},
			},
			...extensions,
			...(options.type === "commonjs"
				? [
						{
							files: ["*.mjs"],
							languageOptions: { sourceType: "module" },
						},
					]
				: []),
		].map((extension) => ({
			...extension,
			files: extension.files.map((files) =>
				files === scriptFiles ? scriptFilesWithAdditions : files,
			),
		}));

		const extensionLines = sortExtensions(
			mergeAllExtensions(...extensionEntries),
		).map(printExtension);

		return {
			extensions: [
				blockDevelopmentDocs({
					sections: {
						Linting: {
							contents: {
								after: [
									`
For example, ESLint can be run with \`--fix\` to auto-fix some lint rule complaints:

\`\`\`shell
pnpm run lint --fix
\`\`\`
`,
									...(props.beforeLint ? [props.beforeLint] : []),
								],
								before: `
This package includes several forms of linting to enforce consistent code quality and styling.
Each should be shown in VS Code, and can be run manually on the command-line:
`,
								items: [
									`- \`pnpm lint\` ([ESLint](https://eslint.org) with [typescript-eslint](https://typescript-eslint.io)): Lints source files, including JavaScript, Markdown, and TypeScript`,
								],
								plural: `Read the individual documentation for each linter to understand how it can be configured and used best.`,
							},
						},
					},
				}),
				blockGitHubActionsCI({
					jobs: [
						{
							name: "Lint",
							steps: [
								...(options.bin ? [{ run: "pnpm build" }] : []),
								...beforeLintSteps,
								{ run: "pnpm lint" },
							],
						},
					],
				}),
				blockPackageJson({
					properties: {
						devDependencies: {
							...getPackageDependencies(
								"@eslint/js",
								"@types/node",
								"eslint",
								"jiti",
								"typescript-eslint",
								...imports
									.filter((imported) => typeof imported.source === "string")
									.flatMap(({ source, types }) => {
										// eslint-disable-next-line @typescript-eslint/no-unsafe-call -- https://github.com/egoist/parse-package-name/issues/30
										const { name } = parsePackageName(source) as {
											name: string;
										};
										return types ? [name, `@types/${name}`] : [name];
									}),
							),
							...Object.fromEntries(
								imports
									.filter(
										(
											imported,
										): imported is typeof imported & { source: object } =>
											typeof imported.source === "object",
									)
									.map((imported) => [
										imported.source.packageName,
										imported.source.version,
									]),
							),
						},
						scripts: {
							lint: "eslint . --max-warnings 0",
						},
					},
				}),
				blockVSCode({
					extensions: ["dbaeumer.vscode-eslint"],
					settings: {
						"editor.codeActionsOnSave": {
							"source.fixAll.eslint": "explicit",
						},
						"eslint.probe": [
							"javascript",
							"javascriptreact",
							"json",
							"jsonc",
							"markdown",
							"typescript",
							"typescriptreact",
							"yaml",
						],
						"eslint.rules.customizations": [{ rule: "*", severity: "warn" }],
					},
				}),
			],
			files: {
				[configFileName]: withPreviously(
					formatFile(
						configFileName,
						`${explanation}${importLines.join("\n")}

export default defineConfig(
	globalIgnores( [${ignoreLines.join(", ")}], "Global Ignores" ),
	{ linterOptions: { reportUnusedDisableDirectives: "error" } },
	${extensionLines.join(",")}
);`,
					),
					["eslint.config.js", "eslint.config.mjs"],
				),
			},
			scripts: [
				{
					commands: ["pnpm lint --fix"],
					phase: CommandPhase.Process,
				},
			],
		};
	},
	props: {
		beforeLint: z.string().optional(),
		beforeLintSteps: z.array(zActionStep).default([]),
		explanations: z.array(z.string()).default([]),
		extensions: z.array(zExtension).default([]),
		ignoreRemovals: z.array(z.string()).default([]),
		ignores: z.array(z.string()).default([]),
		imports: z.array(zPackageImport).default([]),
		scriptFileExtensions: z.array(z.string()).default([]),
		tsconfigAllowJs: z.boolean().optional(),
		tsconfigExclude: z.array(z.string()).default([]),
		tsconfigInclude: z.array(z.string()).default(["src"]),
	},
	transition() {
		return {
			extensions: [
				blockRemoveDependencies({
					dependencies: [
						"@types/eslint",
						"@typescript-eslint/eslint-plugin",
						"@typescript-eslint/parser",
						"eslint-plugin-deprecation",
						"eslint-plugin-eslint-comments",
						"eslint-plugin-no-only-tests",
						"yaml-eslint-parser",
					],
				}),
				blockRemoveFiles({
					files: [
						".eslintrc*",
						".eslintignore",
						"eslint.config.{cjs,js,mjs}",
						"tsconfig.eslint.json",
					],
				}),
				blockRemoveWorkflows({
					workflows: ["eslint", "lint"],
				}),
			],
		};
	},
});

function groupByComment(rulesGroups: ExtensionRuleGroup[]) {
	const byComment = new Map<string | undefined, ExtensionRuleGroup>();
	const grouped: typeof rulesGroups = [];

	for (const group of rulesGroups) {
		const existing = byComment.get(group.comment);

		if (existing) {
			existing.entries = {
				...existing.entries,
				...group.entries,
			};
			continue;
		} else {
			byComment.set(group.comment, group);
			grouped.push(group);
		}
	}

	return grouped;
}

function isSourceModuleBin(bin: string) {
	return bin.endsWith(".mjs") && !bin.startsWith("dist/");
}

function printExtension(extension: Extension) {
	return [
		"{",
		extension.extends && `extends: [${extension.extends.join(", ")}],`,
		`files: [${extension.files.map((glob) => JSON.stringify(glob)).join(", ")}],`,
		extension.ignores?.length &&
			`ignores: [${extension.ignores.map((glob) => JSON.stringify(glob)).join(", ")}],`,
		extension.languageOptions &&
			`languageOptions: ${JSON.stringify(extension.languageOptions).replace('"import.meta.dirname"', "import.meta.dirname")},`,
		extension.linterOptions &&
			`linterOptions: ${JSON.stringify(extension.linterOptions)},`,
		extension.rules && `rules: ${printExtensionRules(extension.rules)},`,
		extension.settings &&
			`settings: ${JSON.stringify(sortKeys(extension.settings))},`,
		"}",
	]
		.filter(Boolean)
		.join(" ");
}

function printExtensionRules(rules: ExtensionRules) {
	if (!Array.isArray(rules)) {
		return JSON.stringify(rules);
	}

	return [
		"{",
		...groupByComment(rules).flatMap((group) => [
			printGroupComment(group.comment),
			...Object.entries(group.entries).map(
				([ruleName, options]) => `"${ruleName}": ${JSON.stringify(options)},`,
			),
		]),
		"}",
	].join("");
}

function printGroupComment(comment: string | undefined) {
	return comment ? `\n\n// ${comment.replaceAll("\n", "\n// ")}\n` : "";
}

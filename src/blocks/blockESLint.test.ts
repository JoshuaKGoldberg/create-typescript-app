import { testBlock, testIntake } from "bingo-stratum-testers";
import { describe, expect, it, test, vi } from "vitest";

import { blockESLint } from "./blockESLint.ts";
import { blockGitHubActionsCI } from "./blockGitHubActionsCI.ts";
import { optionsBase } from "./options.fakes.ts";

vi.mock("../data/packageData.ts", async (importOriginal) => {
	const { getPackageDependencies } =
		await importOriginal<typeof import("../data/packageData.ts")>();
	return {
		getPackageDependencies: (...names: string[]) =>
			Object.fromEntries(
				Object.keys(getPackageDependencies(...names)).map((name) => [
					name,
					"0.0.0-mock",
				]),
			),
	};
});

const mockIntakeData = { ignores: ["lib"] };

const mockBlockESLintIntake = vi.fn().mockReturnValue(mockIntakeData);

vi.mock("./eslint/blockESLintIntake.ts", () => ({
	get blockESLintIntake() {
		return mockBlockESLintIntake;
	},
}));

describe(blockESLint, () => {
	test("without props or mode", () => {
		const creation = testBlock(blockESLint, {
			options: optionsBase,
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Linting": {
			            "contents": {
			              "after": [
			                "
			For example, ESLint can be run with \`--fix\` to auto-fix some lint rule complaints:

			\`\`\`shell
			pnpm run lint --fix
			\`\`\`
			",
			              ],
			              "before": "
			This package includes several forms of linting to enforce consistent code quality and styling.
			Each should be shown in VS Code, and can be run manually on the command-line:
			",
			              "items": [
			                "- \`pnpm lint\` ([ESLint](https://eslint.org) with [typescript-eslint](https://typescript-eslint.io)): Lints source files, including JavaScript, Markdown, and TypeScript",
			              ],
			              "plural": "Read the individual documentation for each linter to understand how it can be configured and used best.",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Lint",
			            "steps": [
			              {
			                "run": "pnpm lint",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@eslint/js": "0.0.0-mock",
			            "@types/node": "0.0.0-mock",
			            "eslint": "0.0.0-mock",
			            "jiti": "0.0.0-mock",
			            "typescript-eslint": "0.0.0-mock",
			          },
			          "scripts": {
			            "lint": "eslint . --max-warnings 0",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "extensions": [
			          "dbaeumer.vscode-eslint",
			        ],
			        "settings": {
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
			          "eslint.rules.customizations": [
			            {
			              "rule": "*",
			              "severity": "warn",
			            },
			          ],
			        },
			      },
			    },
			  ],
			  "files": {
			    "eslint.config.ts": [
			      "import eslint from "@eslint/js";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(["dist", "node_modules", "pnpm-lock.yaml"], "Global Ignores"),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,ts}"],
					languageOptions: {
						parserOptions: {
							projectService: { allowDefaultProject: ["*.config.*s"] },
						},
					},
				},
			);
			",
			      {
			        "previously": [
			          "eslint.config.js",
			          "eslint.config.mjs",
			        ],
			      },
			    ],
			  },
			  "scripts": [
			    {
			      "commands": [
			        "pnpm lint --fix",
			      ],
			      "phase": 3,
			    },
			  ],
			}
		`);
	});

	test("transition mode", () => {
		const creation = testBlock(blockESLint, {
			mode: "transition",
			options: optionsBase,
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Linting": {
			            "contents": {
			              "after": [
			                "
			For example, ESLint can be run with \`--fix\` to auto-fix some lint rule complaints:

			\`\`\`shell
			pnpm run lint --fix
			\`\`\`
			",
			              ],
			              "before": "
			This package includes several forms of linting to enforce consistent code quality and styling.
			Each should be shown in VS Code, and can be run manually on the command-line:
			",
			              "items": [
			                "- \`pnpm lint\` ([ESLint](https://eslint.org) with [typescript-eslint](https://typescript-eslint.io)): Lints source files, including JavaScript, Markdown, and TypeScript",
			              ],
			              "plural": "Read the individual documentation for each linter to understand how it can be configured and used best.",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Lint",
			            "steps": [
			              {
			                "run": "pnpm lint",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@eslint/js": "0.0.0-mock",
			            "@types/node": "0.0.0-mock",
			            "eslint": "0.0.0-mock",
			            "jiti": "0.0.0-mock",
			            "typescript-eslint": "0.0.0-mock",
			          },
			          "scripts": {
			            "lint": "eslint . --max-warnings 0",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "extensions": [
			          "dbaeumer.vscode-eslint",
			        ],
			        "settings": {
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
			          "eslint.rules.customizations": [
			            {
			              "rule": "*",
			              "severity": "warn",
			            },
			          ],
			        },
			      },
			    },
			    {
			      "block": "[Block Remove Dependencies]",
			      "props": {
			        "dependencies": [
			          "@types/eslint",
			          "@typescript-eslint/eslint-plugin",
			          "@typescript-eslint/parser",
			          "eslint-plugin-deprecation",
			          "eslint-plugin-eslint-comments",
			          "eslint-plugin-no-only-tests",
			          "yaml-eslint-parser",
			        ],
			      },
			    },
			    {
			      "block": "[Block Remove Files]",
			      "props": {
			        "files": [
			          ".eslintrc*",
			          ".eslintignore",
			          "eslint.config.{cjs,js,mjs}",
			          "tsconfig.eslint.json",
			        ],
			      },
			    },
			    {
			      "block": "[Block Remove Workflows]",
			      "props": {
			        "workflows": [
			          "eslint",
			          "lint",
			        ],
			      },
			    },
			  ],
			  "files": {
			    "eslint.config.ts": [
			      "import eslint from "@eslint/js";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(["dist", "node_modules", "pnpm-lock.yaml"], "Global Ignores"),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,ts}"],
					languageOptions: {
						parserOptions: {
							projectService: { allowDefaultProject: ["*.config.*s"] },
						},
					},
				},
			);
			",
			      {
			        "previously": [
			          "eslint.config.js",
			          "eslint.config.mjs",
			        ],
			      },
			    ],
			  },
			  "scripts": [
			    {
			      "commands": [
			        "pnpm lint --fix",
			      ],
			      "phase": 3,
			    },
			  ],
			}
		`);
	});

	test("transition mode with options.type set to commonjs", () => {
		const creation = testBlock(blockESLint, {
			mode: "transition",
			options: {
				...optionsBase,
				type: "commonjs",
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Linting": {
			            "contents": {
			              "after": [
			                "
			For example, ESLint can be run with \`--fix\` to auto-fix some lint rule complaints:

			\`\`\`shell
			pnpm run lint --fix
			\`\`\`
			",
			              ],
			              "before": "
			This package includes several forms of linting to enforce consistent code quality and styling.
			Each should be shown in VS Code, and can be run manually on the command-line:
			",
			              "items": [
			                "- \`pnpm lint\` ([ESLint](https://eslint.org) with [typescript-eslint](https://typescript-eslint.io)): Lints source files, including JavaScript, Markdown, and TypeScript",
			              ],
			              "plural": "Read the individual documentation for each linter to understand how it can be configured and used best.",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Lint",
			            "steps": [
			              {
			                "run": "pnpm lint",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@eslint/js": "0.0.0-mock",
			            "@types/node": "0.0.0-mock",
			            "eslint": "0.0.0-mock",
			            "jiti": "0.0.0-mock",
			            "typescript-eslint": "0.0.0-mock",
			          },
			          "scripts": {
			            "lint": "eslint . --max-warnings 0",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "extensions": [
			          "dbaeumer.vscode-eslint",
			        ],
			        "settings": {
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
			          "eslint.rules.customizations": [
			            {
			              "rule": "*",
			              "severity": "warn",
			            },
			          ],
			        },
			      },
			    },
			    {
			      "block": "[Block Remove Dependencies]",
			      "props": {
			        "dependencies": [
			          "@types/eslint",
			          "@typescript-eslint/eslint-plugin",
			          "@typescript-eslint/parser",
			          "eslint-plugin-deprecation",
			          "eslint-plugin-eslint-comments",
			          "eslint-plugin-no-only-tests",
			          "yaml-eslint-parser",
			        ],
			      },
			    },
			    {
			      "block": "[Block Remove Files]",
			      "props": {
			        "files": [
			          ".eslintrc*",
			          ".eslintignore",
			          "eslint.config.{cjs,js,mjs}",
			          "tsconfig.eslint.json",
			        ],
			      },
			    },
			    {
			      "block": "[Block Remove Workflows]",
			      "props": {
			        "workflows": [
			          "eslint",
			          "lint",
			        ],
			      },
			    },
			  ],
			  "files": {
			    "eslint.config.mts": [
			      "import eslint from "@eslint/js";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(["dist", "node_modules", "pnpm-lock.yaml"], "Global Ignores"),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{ files: ["*.mjs"], languageOptions: { sourceType: "module" } },
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,mjs,mts,ts}"],
					languageOptions: {
						parserOptions: {
							projectService: { allowDefaultProject: ["*.config.*s"] },
						},
					},
				},
			);
			",
			      {
			        "previously": [
			          "eslint.config.js",
			          "eslint.config.mjs",
			        ],
			      },
			    ],
			  },
			  "scripts": [
			    {
			      "commands": [
			        "pnpm lint --fix",
			      ],
			      "phase": 3,
			    },
			  ],
			}
		`);
	});

	test("with props", () => {
		const creation = testBlock(blockESLint, {
			options: optionsBase,
			props: {
				beforeLint: "Before lint.",
				explanations: ["This is a great config!", "You should use it!"],
				extensions: [
					{
						extends: ["a.configs.recommended"],
						files: ["**/*.a"],
						rules: {
							"a/b": "error",
							"a/c": ["error", { d: "e" }],
						},
					},
					{
						extends: ["b.configs.recommended"],
						files: ["**/*.b"],
						rules: {
							"b/c": "error",
							"b/d": ["error", { e: "f" }],
						},
						settings: {
							react: {
								version: "detect",
							},
						},
					},
				],
				ignores: ["generated"],
				imports: [
					{ source: "@eslint/markdown", specifier: "a" },
					{ source: "eslint-plugin-regexp", specifier: "b" },
					{
						source: { packageName: "eslint-plugin-unknown", version: "1.2.3" },
						specifier: "c",
					},
				],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Linting": {
			            "contents": {
			              "after": [
			                "
			For example, ESLint can be run with \`--fix\` to auto-fix some lint rule complaints:

			\`\`\`shell
			pnpm run lint --fix
			\`\`\`
			",
			                "Before lint.",
			              ],
			              "before": "
			This package includes several forms of linting to enforce consistent code quality and styling.
			Each should be shown in VS Code, and can be run manually on the command-line:
			",
			              "items": [
			                "- \`pnpm lint\` ([ESLint](https://eslint.org) with [typescript-eslint](https://typescript-eslint.io)): Lints source files, including JavaScript, Markdown, and TypeScript",
			              ],
			              "plural": "Read the individual documentation for each linter to understand how it can be configured and used best.",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Lint",
			            "steps": [
			              {
			                "run": "pnpm lint",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@eslint/js": "0.0.0-mock",
			            "@eslint/markdown": "0.0.0-mock",
			            "@types/node": "0.0.0-mock",
			            "eslint": "0.0.0-mock",
			            "eslint-plugin-regexp": "0.0.0-mock",
			            "eslint-plugin-unknown": "1.2.3",
			            "jiti": "0.0.0-mock",
			            "typescript-eslint": "0.0.0-mock",
			          },
			          "scripts": {
			            "lint": "eslint . --max-warnings 0",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "extensions": [
			          "dbaeumer.vscode-eslint",
			        ],
			        "settings": {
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
			          "eslint.rules.customizations": [
			            {
			              "rule": "*",
			              "severity": "warn",
			            },
			          ],
			        },
			      },
			    },
			  ],
			  "files": {
			    "eslint.config.ts": [
			      "/*
			This is a great config!
			*/
			/*
			You should use it!
			*/

			import eslint from "@eslint/js";
			import a from "@eslint/markdown";
			import b from "eslint-plugin-regexp";
			import c from "eslint-plugin-unknown";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(
					["dist", "generated", "node_modules", "pnpm-lock.yaml"],
					"Global Ignores",
				),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{
					extends: [a.configs.recommended],
					files: ["**/*.a"],
					rules: { "a/b": "error", "a/c": ["error", { d: "e" }] },
				},
				{
					extends: [b.configs.recommended],
					files: ["**/*.b"],
					rules: { "b/c": "error", "b/d": ["error", { e: "f" }] },
					settings: { react: { version: "detect" } },
				},
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,ts}"],
					languageOptions: {
						parserOptions: {
							projectService: { allowDefaultProject: ["*.config.*s"] },
						},
					},
				},
			);
			",
			      {
			        "previously": [
			          "eslint.config.js",
			          "eslint.config.mjs",
			        ],
			      },
			    ],
			  },
			  "scripts": [
			    {
			      "commands": [
			        "pnpm lint --fix",
			      ],
			      "phase": 3,
			    },
			  ],
			}
		`);
	});

	test("with identical addon rules comments across two extensions", () => {
		const creation = testBlock(blockESLint, {
			options: optionsBase,
			props: {
				extensions: [
					{
						files: ["**/*.js"],
						rules: [
							{
								comment: "Duplicated comment",
								entries: { a: "error" },
							},
							{
								comment: "Standalone comment",
								entries: { b: "error" },
							},
							{
								comment: "Duplicated comment",
								entries: { c: "error" },
							},
						],
					},
					{
						files: ["**/*.js"],
						rules: [
							{
								comment: "Duplicated comment",
								entries: { d: "error" },
							},
							{
								comment: "Standalone comment",
								entries: { e: "error" },
							},
							{
								comment: "Duplicated comment",
								entries: { f: "error" },
							},
						],
					},
				],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Linting": {
			            "contents": {
			              "after": [
			                "
			For example, ESLint can be run with \`--fix\` to auto-fix some lint rule complaints:

			\`\`\`shell
			pnpm run lint --fix
			\`\`\`
			",
			              ],
			              "before": "
			This package includes several forms of linting to enforce consistent code quality and styling.
			Each should be shown in VS Code, and can be run manually on the command-line:
			",
			              "items": [
			                "- \`pnpm lint\` ([ESLint](https://eslint.org) with [typescript-eslint](https://typescript-eslint.io)): Lints source files, including JavaScript, Markdown, and TypeScript",
			              ],
			              "plural": "Read the individual documentation for each linter to understand how it can be configured and used best.",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Lint",
			            "steps": [
			              {
			                "run": "pnpm lint",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@eslint/js": "0.0.0-mock",
			            "@types/node": "0.0.0-mock",
			            "eslint": "0.0.0-mock",
			            "jiti": "0.0.0-mock",
			            "typescript-eslint": "0.0.0-mock",
			          },
			          "scripts": {
			            "lint": "eslint . --max-warnings 0",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "extensions": [
			          "dbaeumer.vscode-eslint",
			        ],
			        "settings": {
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
			          "eslint.rules.customizations": [
			            {
			              "rule": "*",
			              "severity": "warn",
			            },
			          ],
			        },
			      },
			    },
			  ],
			  "files": {
			    "eslint.config.ts": [
			      "import eslint from "@eslint/js";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(["dist", "node_modules", "pnpm-lock.yaml"], "Global Ignores"),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,ts}"],
					languageOptions: {
						parserOptions: {
							projectService: { allowDefaultProject: ["*.config.*s"] },
						},
					},
				},
				{
					extends: [],
					files: ["**/*.js"],
					rules: {
						// Duplicated comment
						a: "error",
						c: "error",
						d: "error",
						f: "error",

						// Standalone comment
						b: "error",
						e: "error",
					},
				},
			);
			",
			      {
			        "previously": [
			          "eslint.config.js",
			          "eslint.config.mjs",
			        ],
			      },
			    ],
			  },
			  "scripts": [
			    {
			      "commands": [
			        "pnpm lint --fix",
			      ],
			      "phase": 3,
			    },
			  ],
			}
		`);
	});

	test("with multiline addon rules comments", () => {
		const creation = testBlock(blockESLint, {
			options: optionsBase,
			props: {
				extensions: [
					{
						files: ["**/*.js"],
						rules: [
							{
								comment: "One line",
								entries: { a: "error" },
							},
							{
								comment: "Two lines\ntwo lines",
								entries: { a: "error" },
							},
							{
								comment: "Three lines\nthree lines\nthree lines",
								entries: { a: "error" },
							},
						],
					},
				],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Linting": {
			            "contents": {
			              "after": [
			                "
			For example, ESLint can be run with \`--fix\` to auto-fix some lint rule complaints:

			\`\`\`shell
			pnpm run lint --fix
			\`\`\`
			",
			              ],
			              "before": "
			This package includes several forms of linting to enforce consistent code quality and styling.
			Each should be shown in VS Code, and can be run manually on the command-line:
			",
			              "items": [
			                "- \`pnpm lint\` ([ESLint](https://eslint.org) with [typescript-eslint](https://typescript-eslint.io)): Lints source files, including JavaScript, Markdown, and TypeScript",
			              ],
			              "plural": "Read the individual documentation for each linter to understand how it can be configured and used best.",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Lint",
			            "steps": [
			              {
			                "run": "pnpm lint",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@eslint/js": "0.0.0-mock",
			            "@types/node": "0.0.0-mock",
			            "eslint": "0.0.0-mock",
			            "jiti": "0.0.0-mock",
			            "typescript-eslint": "0.0.0-mock",
			          },
			          "scripts": {
			            "lint": "eslint . --max-warnings 0",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "extensions": [
			          "dbaeumer.vscode-eslint",
			        ],
			        "settings": {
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
			          "eslint.rules.customizations": [
			            {
			              "rule": "*",
			              "severity": "warn",
			            },
			          ],
			        },
			      },
			    },
			  ],
			  "files": {
			    "eslint.config.ts": [
			      "import eslint from "@eslint/js";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(["dist", "node_modules", "pnpm-lock.yaml"], "Global Ignores"),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,ts}"],
					languageOptions: {
						parserOptions: {
							projectService: { allowDefaultProject: ["*.config.*s"] },
						},
					},
				},
				{
					files: ["**/*.js"],
					rules: {
						// One line
						a: "error",

						// Two lines
						// two lines
						a: "error",

						// Three lines
						// three lines
						// three lines
						a: "error",
					},
				},
			);
			",
			      {
			        "previously": [
			          "eslint.config.js",
			          "eslint.config.mjs",
			        ],
			      },
			    ],
			  },
			  "scripts": [
			    {
			      "commands": [
			        "pnpm lint --fix",
			      ],
			      "phase": 3,
			    },
			  ],
			}
		`);
	});

	test("with addon extensions merging where the first provides everything", () => {
		const creation = testBlock(blockESLint, {
			options: optionsBase,
			props: {
				extensions: [
					{
						extends: ["a.configs.recommended"],
						files: ["**/*.a"],
						languageOptions: {
							languageOption: true,
						},
						linterOptions: {
							linterOption: true,
						},
						plugins: {
							"plugin-a-key": "plugin-a-value",
						},
						rules: {
							"a/b": "error",
						},
						settings: {
							react: {
								version: "detect",
							},
						},
					},
					{
						files: ["**/*.a"],
					},
				],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Linting": {
			            "contents": {
			              "after": [
			                "
			For example, ESLint can be run with \`--fix\` to auto-fix some lint rule complaints:

			\`\`\`shell
			pnpm run lint --fix
			\`\`\`
			",
			              ],
			              "before": "
			This package includes several forms of linting to enforce consistent code quality and styling.
			Each should be shown in VS Code, and can be run manually on the command-line:
			",
			              "items": [
			                "- \`pnpm lint\` ([ESLint](https://eslint.org) with [typescript-eslint](https://typescript-eslint.io)): Lints source files, including JavaScript, Markdown, and TypeScript",
			              ],
			              "plural": "Read the individual documentation for each linter to understand how it can be configured and used best.",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Lint",
			            "steps": [
			              {
			                "run": "pnpm lint",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@eslint/js": "0.0.0-mock",
			            "@types/node": "0.0.0-mock",
			            "eslint": "0.0.0-mock",
			            "jiti": "0.0.0-mock",
			            "typescript-eslint": "0.0.0-mock",
			          },
			          "scripts": {
			            "lint": "eslint . --max-warnings 0",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "extensions": [
			          "dbaeumer.vscode-eslint",
			        ],
			        "settings": {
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
			          "eslint.rules.customizations": [
			            {
			              "rule": "*",
			              "severity": "warn",
			            },
			          ],
			        },
			      },
			    },
			  ],
			  "files": {
			    "eslint.config.ts": [
			      "import eslint from "@eslint/js";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(["dist", "node_modules", "pnpm-lock.yaml"], "Global Ignores"),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{
					extends: [a.configs.recommended],
					files: ["**/*.a"],
					languageOptions: { languageOption: true },
					linterOptions: { linterOption: true },
					rules: { "a/b": "error" },
					settings: { react: { version: "detect" } },
				},
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,ts}"],
					languageOptions: {
						parserOptions: {
							projectService: { allowDefaultProject: ["*.config.*s"] },
						},
					},
				},
			);
			",
			      {
			        "previously": [
			          "eslint.config.js",
			          "eslint.config.mjs",
			        ],
			      },
			    ],
			  },
			  "scripts": [
			    {
			      "commands": [
			        "pnpm lint --fix",
			      ],
			      "phase": 3,
			    },
			  ],
			}
		`);
	});

	test("with addon extensions merging where the second provides everything", () => {
		const creation = testBlock(blockESLint, {
			options: optionsBase,
			props: {
				extensions: [
					{
						files: ["**/*.a"],
					},
					{
						extends: ["a.configs.recommended"],
						files: ["**/*.a"],
						languageOptions: {
							languageOption: true,
						},
						linterOptions: {
							linterOption: true,
						},
						plugins: {
							"plugin-a-key": "plugin-a-value",
						},
						rules: {
							"a/b": "error",
						},
						settings: {
							react: {
								version: "detect",
							},
						},
					},
				],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Linting": {
			            "contents": {
			              "after": [
			                "
			For example, ESLint can be run with \`--fix\` to auto-fix some lint rule complaints:

			\`\`\`shell
			pnpm run lint --fix
			\`\`\`
			",
			              ],
			              "before": "
			This package includes several forms of linting to enforce consistent code quality and styling.
			Each should be shown in VS Code, and can be run manually on the command-line:
			",
			              "items": [
			                "- \`pnpm lint\` ([ESLint](https://eslint.org) with [typescript-eslint](https://typescript-eslint.io)): Lints source files, including JavaScript, Markdown, and TypeScript",
			              ],
			              "plural": "Read the individual documentation for each linter to understand how it can be configured and used best.",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Lint",
			            "steps": [
			              {
			                "run": "pnpm lint",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@eslint/js": "0.0.0-mock",
			            "@types/node": "0.0.0-mock",
			            "eslint": "0.0.0-mock",
			            "jiti": "0.0.0-mock",
			            "typescript-eslint": "0.0.0-mock",
			          },
			          "scripts": {
			            "lint": "eslint . --max-warnings 0",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "extensions": [
			          "dbaeumer.vscode-eslint",
			        ],
			        "settings": {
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
			          "eslint.rules.customizations": [
			            {
			              "rule": "*",
			              "severity": "warn",
			            },
			          ],
			        },
			      },
			    },
			  ],
			  "files": {
			    "eslint.config.ts": [
			      "import eslint from "@eslint/js";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(["dist", "node_modules", "pnpm-lock.yaml"], "Global Ignores"),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{
					extends: [a.configs.recommended],
					files: ["**/*.a"],
					languageOptions: { languageOption: true },
					linterOptions: { linterOption: true },
					rules: { "a/b": "error" },
					settings: { react: { version: "detect" } },
				},
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,ts}"],
					languageOptions: {
						parserOptions: {
							projectService: { allowDefaultProject: ["*.config.*s"] },
						},
					},
				},
			);
			",
			      {
			        "previously": [
			          "eslint.config.js",
			          "eslint.config.mjs",
			        ],
			      },
			    ],
			  },
			  "scripts": [
			    {
			      "commands": [
			        "pnpm lint --fix",
			      ],
			      "phase": 3,
			    },
			  ],
			}
		`);
	});

	test("with an addon extension that has ignores", () => {
		const creation = testBlock(blockESLint, {
			options: optionsBase,
			props: {
				extensions: [
					{
						files: ["src/core/**/*.ts"],
						ignores: ["**/*.test.ts"],
						rules: { "no-restricted-imports": "error" },
					},
					{
						files: ["src/core/**/*.ts"],
						rules: { "no-console": "error" },
					},
					{
						files: ["src/core/**/*.ts"],
						ignores: [],
						rules: { "no-debugger": "error" },
					},
				],
			},
		});

		expect(creation.files?.["eslint.config.ts"]).toMatchInlineSnapshot(`
			[
			  "import eslint from "@eslint/js";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(["dist", "node_modules", "pnpm-lock.yaml"], "Global Ignores"),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,ts}"],
					languageOptions: {
						parserOptions: {
							projectService: { allowDefaultProject: ["*.config.*s"] },
						},
					},
				},
				{
					files: ["src/core/**/*.ts"],
					ignores: ["**/*.test.ts"],
					rules: { "no-restricted-imports": "error" },
				},
				{
					extends: [],
					files: ["src/core/**/*.ts"],
					rules: { "no-console": "error", "no-debugger": "error" },
				},
			);
			",
			  {
			    "previously": [
			      "eslint.config.js",
			      "eslint.config.mjs",
			    ],
			  },
			]
		`);
	});

	test("with a scriptFileExtensions addon", () => {
		const creation = testBlock(blockESLint, {
			options: optionsBase,
			props: {
				extensions: [
					{
						files: ["**/*.{js,ts}"],
						rules: { "no-console": "error" },
					},
					{
						files: ["**/*.test.*"],
						rules: { "no-debugger": "error" },
					},
				],
				scriptFileExtensions: ["tsx"],
			},
		});

		expect(creation.files?.["eslint.config.ts"]).toMatchInlineSnapshot(`
			[
			  "import eslint from "@eslint/js";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(["dist", "node_modules", "pnpm-lock.yaml"], "Global Ignores"),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,ts,tsx}"],
					languageOptions: {
						parserOptions: {
							projectService: { allowDefaultProject: ["*.config.*s"] },
						},
					},
					rules: { "no-console": "error" },
				},
				{ files: ["**/*.test.*"], rules: { "no-debugger": "error" } },
			);
			",
			  {
			    "previously": [
			      "eslint.config.js",
			      "eslint.config.mjs",
			    ],
			  },
			]
		`);
	});

	test("with a scriptFileExtensions addon and options.type set to commonjs", () => {
		const creation = testBlock(blockESLint, {
			options: {
				...optionsBase,
				type: "commonjs",
			},
			props: {
				scriptFileExtensions: ["tsx"],
			},
		});

		expect(creation.files?.["eslint.config.mts"]).toMatchInlineSnapshot(`
			[
			  "import eslint from "@eslint/js";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(["dist", "node_modules", "pnpm-lock.yaml"], "Global Ignores"),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{ files: ["*.mjs"], languageOptions: { sourceType: "module" } },
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,mjs,mts,ts,tsx}"],
					languageOptions: {
						parserOptions: {
							projectService: { allowDefaultProject: ["*.config.*s"] },
						},
					},
				},
			);
			",
			  {
			    "previously": [
			      "eslint.config.js",
			      "eslint.config.mjs",
			    ],
			  },
			]
		`);
	});

	test("with a beforeLintSteps addon", () => {
		const creation = testBlock(blockESLint, {
			options: optionsBase,
			props: {
				beforeLintSteps: [{ run: "pnpm generate" }],
			},
		});

		expect(creation.extensions).toContainEqual(
			blockGitHubActionsCI({
				jobs: [
					{
						name: "Lint",
						steps: [{ run: "pnpm generate" }, { run: "pnpm lint" }],
					},
				],
			}),
		);
	});

	test("with object options.bin", () => {
		const creation = testBlock(blockESLint, {
			options: {
				...optionsBase,
				bin: { repo: "bin/index.js" },
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Linting": {
			            "contents": {
			              "after": [
			                "
			For example, ESLint can be run with \`--fix\` to auto-fix some lint rule complaints:

			\`\`\`shell
			pnpm run lint --fix
			\`\`\`
			",
			              ],
			              "before": "
			This package includes several forms of linting to enforce consistent code quality and styling.
			Each should be shown in VS Code, and can be run manually on the command-line:
			",
			              "items": [
			                "- \`pnpm lint\` ([ESLint](https://eslint.org) with [typescript-eslint](https://typescript-eslint.io)): Lints source files, including JavaScript, Markdown, and TypeScript",
			              ],
			              "plural": "Read the individual documentation for each linter to understand how it can be configured and used best.",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Lint",
			            "steps": [
			              {
			                "run": "pnpm build",
			              },
			              {
			                "run": "pnpm lint",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@eslint/js": "0.0.0-mock",
			            "@types/node": "0.0.0-mock",
			            "eslint": "0.0.0-mock",
			            "jiti": "0.0.0-mock",
			            "typescript-eslint": "0.0.0-mock",
			          },
			          "scripts": {
			            "lint": "eslint . --max-warnings 0",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "extensions": [
			          "dbaeumer.vscode-eslint",
			        ],
			        "settings": {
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
			          "eslint.rules.customizations": [
			            {
			              "rule": "*",
			              "severity": "warn",
			            },
			          ],
			        },
			      },
			    },
			  ],
			  "files": {
			    "eslint.config.ts": [
			      "import eslint from "@eslint/js";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(["dist", "node_modules", "pnpm-lock.yaml"], "Global Ignores"),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,ts}"],
					languageOptions: {
						parserOptions: {
							projectService: {
								allowDefaultProject: ["*.config.*s", "bin/index.js"],
							},
						},
					},
				},
			);
			",
			      {
			        "previously": [
			          "eslint.config.js",
			          "eslint.config.mjs",
			        ],
			      },
			    ],
			  },
			  "scripts": [
			    {
			      "commands": [
			        "pnpm lint --fix",
			      ],
			      "phase": 3,
			    },
			  ],
			}
		`);
	});

	test("with string options.bin", () => {
		const creation = testBlock(blockESLint, {
			options: {
				...optionsBase,
				bin: "bin/index.js",
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Linting": {
			            "contents": {
			              "after": [
			                "
			For example, ESLint can be run with \`--fix\` to auto-fix some lint rule complaints:

			\`\`\`shell
			pnpm run lint --fix
			\`\`\`
			",
			              ],
			              "before": "
			This package includes several forms of linting to enforce consistent code quality and styling.
			Each should be shown in VS Code, and can be run manually on the command-line:
			",
			              "items": [
			                "- \`pnpm lint\` ([ESLint](https://eslint.org) with [typescript-eslint](https://typescript-eslint.io)): Lints source files, including JavaScript, Markdown, and TypeScript",
			              ],
			              "plural": "Read the individual documentation for each linter to understand how it can be configured and used best.",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Lint",
			            "steps": [
			              {
			                "run": "pnpm build",
			              },
			              {
			                "run": "pnpm lint",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@eslint/js": "0.0.0-mock",
			            "@types/node": "0.0.0-mock",
			            "eslint": "0.0.0-mock",
			            "jiti": "0.0.0-mock",
			            "typescript-eslint": "0.0.0-mock",
			          },
			          "scripts": {
			            "lint": "eslint . --max-warnings 0",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "extensions": [
			          "dbaeumer.vscode-eslint",
			        ],
			        "settings": {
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
			          "eslint.rules.customizations": [
			            {
			              "rule": "*",
			              "severity": "warn",
			            },
			          ],
			        },
			      },
			    },
			  ],
			  "files": {
			    "eslint.config.ts": [
			      "import eslint from "@eslint/js";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(["dist", "node_modules", "pnpm-lock.yaml"], "Global Ignores"),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,ts}"],
					languageOptions: {
						parserOptions: {
							projectService: {
								allowDefaultProject: ["*.config.*s", "bin/index.js"],
							},
						},
					},
				},
			);
			",
			      {
			        "previously": [
			          "eslint.config.js",
			          "eslint.config.mjs",
			        ],
			      },
			    ],
			  },
			  "scripts": [
			    {
			      "commands": [
			        "pnpm lint --fix",
			      ],
			      "phase": 3,
			    },
			  ],
			}
		`);
	});

	test.each([
		["string", "bin/index.mjs"],
		["object", { other: "bin/other.js", "test-bin": "./bin/index.mjs" }],
	])("with an .mjs %s options.bin", (_, bin) => {
		const creation = testBlock(blockESLint, {
			options: { ...optionsBase, bin },
			props: {
				extensions: [
					{
						files: ["**/*.{js,ts}"],
						rules: [{ entries: { "no-console": "error" } }],
					},
					{
						files: ["**/*.{js,mjs,ts}"],
						rules: [{ entries: { "no-debugger": "error" } }],
					},
				],
			},
		});

		const [contents] = creation.files?.["eslint.config.ts"] as [string];

		expect(contents.match(/files: .+/g)).toEqual([
			'files: ["**/*.{js,mjs,ts}"],',
		]);
		expect(contents).toContain(
			'rules: { "no-console": "error", "no-debugger": "error" }',
		);
	});

	test.each(["bin/index.js", "dist/index.mjs", "./dist/index.mjs"])(
		"with options.bin set to %s",
		(bin) => {
			const creation = testBlock(blockESLint, {
				options: { ...optionsBase, bin },
			});

			const [contents] = creation.files?.["eslint.config.ts"] as [string];

			expect(contents).toContain('files: ["**/*.{js,ts}"]');
		},
	);

	test.each([
		["string", "./bin/index.js"],
		["object", { repo: "./bin/index.js" }],
	])("with a ./ path in %s options.bin", (_, bin) => {
		const creation = testBlock(blockESLint, {
			options: { ...optionsBase, bin },
		});

		const [contents] = creation.files?.["eslint.config.ts"] as [string];

		expect(contents).toContain(
			'allowDefaultProject: ["*.config.*s", "bin/index.js"]',
		);
	});

	test.each([["dist/cli.mjs"], [{ cli: "./dist/cli.mjs" }]])(
		"with options.bin %j under an ignored directory",
		(bin) => {
			const creation = testBlock(blockESLint, {
				options: { ...optionsBase, bin },
			});

			const [contents] = creation.files?.["eslint.config.ts"] as [string];

			expect(contents).toContain('allowDefaultProject: ["*.config.*s"]');
		},
	);

	test("with options.bin under an ignored directory and a tsconfigInclude covering config files", () => {
		const creation = testBlock(blockESLint, {
			options: { ...optionsBase, bin: "dist/cli.mjs" },
			props: {
				tsconfigAllowJs: true,
				tsconfigInclude: ["*.config.*", "scripts"],
			},
		});

		const [contents] = creation.files?.["eslint.config.ts"] as [string];

		expect(contents).toContain("parserOptions: { projectService: true }");
		expect(contents).not.toContain("allowDefaultProject");
	});

	test("with options.bin and a tsconfigInclude covering config files", () => {
		const creation = testBlock(blockESLint, {
			options: { ...optionsBase, bin: "bin/index.js" },
			props: { tsconfigInclude: ["*.config.ts"] },
		});

		const [contents] = creation.files?.["eslint.config.ts"] as [string];

		expect(contents).toContain(
			'allowDefaultProject: ["*.config.!(ts)", "bin/index.js"]',
		);
	});

	test.each([[["scripts"]], [["*.config.js"]], [["src/*.config.ts"]]])(
		"with a tsconfigInclude of %j not covering config files",
		(tsconfigInclude) => {
			const creation = testBlock(blockESLint, {
				options: optionsBase,
				props: { tsconfigInclude },
			});

			const [contents] = creation.files?.["eslint.config.ts"] as [string];

			expect(contents).toContain('allowDefaultProject: ["*.config.*s"]');
		},
	);

	test("with a tsconfigExclude covering config files in tsconfigInclude", () => {
		const creation = testBlock(blockESLint, {
			options: optionsBase,
			props: { tsconfigExclude: ["*.config.ts"], tsconfigInclude: ["."] },
		});

		const [contents] = creation.files?.["eslint.config.ts"] as [string];

		expect(contents).toContain('allowDefaultProject: ["*.config.!(*.ts)"]');
	});

	test("with options.type set to commonjs and a tsconfigInclude covering .mts config files", () => {
		const creation = testBlock(blockESLint, {
			options: { ...optionsBase, type: "commonjs" },
			props: { tsconfigInclude: ["*.config.mts"] },
		});

		const [contents] = creation.files?.["eslint.config.mts"] as [string];

		expect(contents).toContain('allowDefaultProject: ["*.config.!(mts)"]');
	});

	test("with options.type set to commonjs", () => {
		const creation = testBlock(blockESLint, {
			options: {
				...optionsBase,
				type: "commonjs",
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Linting": {
			            "contents": {
			              "after": [
			                "
			For example, ESLint can be run with \`--fix\` to auto-fix some lint rule complaints:

			\`\`\`shell
			pnpm run lint --fix
			\`\`\`
			",
			              ],
			              "before": "
			This package includes several forms of linting to enforce consistent code quality and styling.
			Each should be shown in VS Code, and can be run manually on the command-line:
			",
			              "items": [
			                "- \`pnpm lint\` ([ESLint](https://eslint.org) with [typescript-eslint](https://typescript-eslint.io)): Lints source files, including JavaScript, Markdown, and TypeScript",
			              ],
			              "plural": "Read the individual documentation for each linter to understand how it can be configured and used best.",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Lint",
			            "steps": [
			              {
			                "run": "pnpm lint",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@eslint/js": "0.0.0-mock",
			            "@types/node": "0.0.0-mock",
			            "eslint": "0.0.0-mock",
			            "jiti": "0.0.0-mock",
			            "typescript-eslint": "0.0.0-mock",
			          },
			          "scripts": {
			            "lint": "eslint . --max-warnings 0",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "extensions": [
			          "dbaeumer.vscode-eslint",
			        ],
			        "settings": {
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
			          "eslint.rules.customizations": [
			            {
			              "rule": "*",
			              "severity": "warn",
			            },
			          ],
			        },
			      },
			    },
			  ],
			  "files": {
			    "eslint.config.mts": [
			      "import eslint from "@eslint/js";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(["dist", "node_modules", "pnpm-lock.yaml"], "Global Ignores"),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{ files: ["*.mjs"], languageOptions: { sourceType: "module" } },
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,mjs,mts,ts}"],
					languageOptions: {
						parserOptions: {
							projectService: { allowDefaultProject: ["*.config.*s"] },
						},
					},
				},
			);
			",
			      {
			        "previously": [
			          "eslint.config.js",
			          "eslint.config.mjs",
			        ],
			      },
			    ],
			  },
			  "scripts": [
			    {
			      "commands": [
			        "pnpm lint --fix",
			      ],
			      "phase": 3,
			    },
			  ],
			}
		`);
	});

	test("with options.type set to module", () => {
		const creation = testBlock(blockESLint, {
			options: {
				...optionsBase,
				type: "module",
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Linting": {
			            "contents": {
			              "after": [
			                "
			For example, ESLint can be run with \`--fix\` to auto-fix some lint rule complaints:

			\`\`\`shell
			pnpm run lint --fix
			\`\`\`
			",
			              ],
			              "before": "
			This package includes several forms of linting to enforce consistent code quality and styling.
			Each should be shown in VS Code, and can be run manually on the command-line:
			",
			              "items": [
			                "- \`pnpm lint\` ([ESLint](https://eslint.org) with [typescript-eslint](https://typescript-eslint.io)): Lints source files, including JavaScript, Markdown, and TypeScript",
			              ],
			              "plural": "Read the individual documentation for each linter to understand how it can be configured and used best.",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Lint",
			            "steps": [
			              {
			                "run": "pnpm lint",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@eslint/js": "0.0.0-mock",
			            "@types/node": "0.0.0-mock",
			            "eslint": "0.0.0-mock",
			            "jiti": "0.0.0-mock",
			            "typescript-eslint": "0.0.0-mock",
			          },
			          "scripts": {
			            "lint": "eslint . --max-warnings 0",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "extensions": [
			          "dbaeumer.vscode-eslint",
			        ],
			        "settings": {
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
			          "eslint.rules.customizations": [
			            {
			              "rule": "*",
			              "severity": "warn",
			            },
			          ],
			        },
			      },
			    },
			  ],
			  "files": {
			    "eslint.config.ts": [
			      "import eslint from "@eslint/js";
			import { defineConfig, globalIgnores } from "eslint/config";
			import tseslint from "typescript-eslint";

			export default defineConfig(
				globalIgnores(["dist", "node_modules", "pnpm-lock.yaml"], "Global Ignores"),
				{ linterOptions: { reportUnusedDisableDirectives: "error" } },
				{
					extends: [
						eslint.configs.recommended,
						tseslint.configs.strictTypeChecked,
						tseslint.configs.stylisticTypeChecked,
					],
					files: ["**/*.{js,ts}"],
					languageOptions: {
						parserOptions: {
							projectService: { allowDefaultProject: ["*.config.*s"] },
						},
					},
				},
			);
			",
			      {
			        "previously": [
			          "eslint.config.js",
			          "eslint.config.mjs",
			        ],
			      },
			    ],
			  },
			  "scripts": [
			    {
			      "commands": [
			        "pnpm lint --fix",
			      ],
			      "phase": 3,
			    },
			  ],
			}
		`);
	});

	test("with ignoreRemovals", () => {
		const creation = testBlock(blockESLint, {
			options: optionsBase,
			props: {
				ignoreRemovals: ["lib"],
				ignores: ["coverage", "lib"],
			},
		});

		expect(creation.files?.["eslint.config.ts"]).toEqual([
			expect.stringContaining(
				`["coverage", "dist", "node_modules", "pnpm-lock.yaml"],`,
			),
			expect.anything(),
		]);
	});

	describe("intake", () => {
		it("returns undefined when there is no eslint.config file", () => {
			const actual = testIntake(blockESLint, {
				files: {},
			});

			expect(actual).toBeUndefined();
		});

		it("returns data when there is an eslint.config.ts file", () => {
			const sourceText = "export default ...";

			const actual = testIntake(blockESLint, {
				files: {
					"eslint.config.ts": [sourceText],
				},
			});

			expect(mockBlockESLintIntake).toHaveBeenCalledWith(sourceText);
			expect(actual).toBe(mockIntakeData);
		});

		it("returns data when there is an eslint.config.mts file", () => {
			const sourceText = "export default ...";

			const actual = testIntake(blockESLint, {
				files: {
					"eslint.config.mts": [sourceText],
				},
			});

			expect(mockBlockESLintIntake).toHaveBeenCalledWith(sourceText);
			expect(actual).toBe(mockIntakeData);
		});
	});
});

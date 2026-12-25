import { testBlock, testIntake } from "bingo-stratum-testers";
import { describe, expect, it, test, vi } from "vitest";

import { blockDevelopmentDocs } from "./blockDevelopmentDocs.ts";
import { blockPackageJson } from "./blockPackageJson.ts";
import { blockVitest } from "./blockVitest.ts";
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

vi.mock("../utils/resolveBin.ts", () => ({
	resolveBin: (bin: string) => `path/to/${bin}`,
}));

describe(blockVitest, () => {
	test("without props or mode", () => {
		const creation = testBlock(blockVitest, {
			options: optionsBase,
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block CSpell]",
			      "props": {
			        "ignorePaths": [
			          "coverage",
			        ],
			      },
			    },
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Testing": {
			            "contents": {
			              "after": undefined,
			              "before": "
			[Vitest](https://vitest.dev) is used for tests.
			You can run it locally on the command-line:

			\`\`\`shell
			pnpm run test
			\`\`\`

			Add the \`--coverage\` flag to compute test coverage and place reports in the \`coverage/\` directory:

			\`\`\`shell
			pnpm run test --coverage
			\`\`\`
			",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block ESLint]",
			      "props": {
			        "extensions": [
			          {
			            "extends": [
			              "vitest.configs.recommended",
			            ],
			            "files": [
			              "**/*.test.*",
			            ],
			            "rules": [
			              {
			                "entries": {
			                  "@typescript-eslint/no-unsafe-assignment": "off",
			                  "vitest/prefer-describe-function-title": "error",
			                },
			              },
			            ],
			            "settings": {
			              "vitest": {
			                "typecheck": true,
			              },
			            },
			          },
			        ],
			        "ignores": [
			          "coverage",
			          "**/*.snap",
			        ],
			        "imports": [
			          {
			            "source": "@vitest/eslint-plugin",
			            "specifier": "vitest",
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Example Files]",
			      "props": {
			        "files": {
			          "greet.test.ts": "import { describe, expect, it, vi } from "vitest";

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
			",
			        },
			      },
			    },
			    {
			      "block": "[Block Gitignore]",
			      "props": {
			        "ignores": [
			          "/coverage",
			        ],
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Test",
			            "steps": [
			              {
			                "run": "pnpm run test --coverage",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Knip]",
			      "props": {
			        "entry": [
			          "src/**/*.test.*",
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@vitest/coverage-v8": "0.0.0-mock",
			            "@vitest/eslint-plugin": "0.0.0-mock",
			            "vitest": "0.0.0-mock",
			          },
			          "scripts": {
			            "test": "vitest",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block Prettier]",
			      "props": {
			        "ignores": [
			          "/coverage",
			        ],
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "debuggers": [
			          {
			            "args": [
			              "run",
			              "\${relativeFile}",
			            ],
			            "autoAttachChildProcesses": true,
			            "console": "integratedTerminal",
			            "name": "Debug Current Test File",
			            "program": "\${workspaceRoot}/node_modules/vitest/vitest.mjs",
			            "request": "launch",
			            "skipFiles": [
			              "<node_internals>/**",
			              "**/node_modules/**",
			            ],
			            "smartStep": true,
			            "type": "node",
			          },
			        ],
			        "extensions": [
			          "vitest.explorer",
			        ],
			      },
			    },
			  ],
			  "files": {
			    "vitest.config.ts": "import { defineConfig } from "vitest/config";

			export default defineConfig({
				test: {
					clearMocks: true,
					coverage: {
						include: undefined,
						reporter: ["html", "lcov"],
					},
					exclude: ["node_modules"],
				},
			});
			",
			  },
			}
		`);
	});

	test("transition mode", () => {
		const creation = testBlock(blockVitest, {
			mode: "transition",
			options: optionsBase,
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block CSpell]",
			      "props": {
			        "ignorePaths": [
			          "coverage",
			        ],
			      },
			    },
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Testing": {
			            "contents": {
			              "after": undefined,
			              "before": "
			[Vitest](https://vitest.dev) is used for tests.
			You can run it locally on the command-line:

			\`\`\`shell
			pnpm run test
			\`\`\`

			Add the \`--coverage\` flag to compute test coverage and place reports in the \`coverage/\` directory:

			\`\`\`shell
			pnpm run test --coverage
			\`\`\`
			",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block ESLint]",
			      "props": {
			        "extensions": [
			          {
			            "extends": [
			              "vitest.configs.recommended",
			            ],
			            "files": [
			              "**/*.test.*",
			            ],
			            "rules": [
			              {
			                "entries": {
			                  "@typescript-eslint/no-unsafe-assignment": "off",
			                  "vitest/prefer-describe-function-title": "error",
			                },
			              },
			            ],
			            "settings": {
			              "vitest": {
			                "typecheck": true,
			              },
			            },
			          },
			        ],
			        "ignores": [
			          "coverage",
			          "**/*.snap",
			        ],
			        "imports": [
			          {
			            "source": "@vitest/eslint-plugin",
			            "specifier": "vitest",
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Example Files]",
			      "props": {
			        "files": {
			          "greet.test.ts": "import { describe, expect, it, vi } from "vitest";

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
			",
			        },
			      },
			    },
			    {
			      "block": "[Block Gitignore]",
			      "props": {
			        "ignores": [
			          "/coverage",
			        ],
			        "removals": [
			          "/coverage*",
			          "coverage*/",
			          "coverage/",
			        ],
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Test",
			            "steps": [
			              {
			                "run": "pnpm run test --coverage",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Knip]",
			      "props": {
			        "entry": [
			          "src/**/*.test.*",
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "dependencyRemovals": [
			          "console-fail-test",
			        ],
			        "properties": {
			          "devDependencies": {
			            "@vitest/coverage-v8": "0.0.0-mock",
			            "@vitest/eslint-plugin": "0.0.0-mock",
			            "vitest": "0.0.0-mock",
			          },
			          "scripts": {
			            "test": "vitest",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block Prettier]",
			      "props": {
			        "ignores": [
			          "/coverage",
			        ],
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "debuggers": [
			          {
			            "args": [
			              "run",
			              "\${relativeFile}",
			            ],
			            "autoAttachChildProcesses": true,
			            "console": "integratedTerminal",
			            "name": "Debug Current Test File",
			            "program": "\${workspaceRoot}/node_modules/vitest/vitest.mjs",
			            "request": "launch",
			            "skipFiles": [
			              "<node_internals>/**",
			              "**/node_modules/**",
			            ],
			            "smartStep": true,
			            "type": "node",
			          },
			        ],
			        "extensions": [
			          "vitest.explorer",
			        ],
			      },
			    },
			    {
			      "block": "[Block Remove Dependencies]",
			      "props": {
			        "dependencies": [
			          "@vitest/coverage-istanbul",
			          "eslint-plugin-jest",
			          "eslint-plugin-mocha",
			          "eslint-plugin-vitest",
			          "jest mocha",
			        ],
			      },
			    },
			    {
			      "block": "[Block Remove Files]",
			      "props": {
			        "files": [
			          ".mocha*",
			          "jest.config.*",
			          "vitest.config.{c,j,m}*",
			        ],
			      },
			    },
			    {
			      "block": "[Block Remove Workflows]",
			      "props": {
			        "workflows": [
			          "test",
			        ],
			      },
			    },
			  ],
			  "files": {
			    "vitest.config.ts": "import { defineConfig } from "vitest/config";

			export default defineConfig({
				test: {
					clearMocks: true,
					coverage: {
						include: undefined,
						reporter: ["html", "lcov"],
					},
					exclude: ["node_modules"],
				},
			});
			",
			  },
			}
		`);
	});

	test("transition mode with Jest and Mocha dependencies", () => {
		const creation = testBlock(blockVitest, {
			mode: "transition",
			options: {
				...optionsBase,
				packageData: {
					dependencies: { mocha: "1.2.3" },
					devDependencies: { jest: "1.2.3" },
				},
			},
		});

		expect(creation.suggestions).toMatchInlineSnapshot(`
			[
			  "- manually migrate your Jest tests to Vitest:
			   https://vitest.dev/guide/migration/jest",
			  "- manually migrate your Mocha tests to Vitest:
			   https://vitest.dev/guide/migration/mocha",
			]
		`);
	});

	test("with props", () => {
		const creation = testBlock(blockVitest, {
			options: optionsBase,
			props: {
				coverage: {
					exclude: ["other"],
					include: ["src/"],
				},
				env: {
					"MY-APP_DIR": "/tmp/my-app",
					TZ: "UTC",
				},
				environment: "happy-dom",
				exclude: ["lib/"],
				flags: ["--typecheck"],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block CSpell]",
			      "props": {
			        "ignorePaths": [
			          "coverage",
			        ],
			      },
			    },
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Testing": {
			            "contents": {
			              "after": undefined,
			              "before": "
			[Vitest](https://vitest.dev) is used for tests.
			You can run it locally on the command-line:

			\`\`\`shell
			pnpm run test
			\`\`\`

			Add the \`--coverage\` flag to compute test coverage and place reports in the \`coverage/\` directory:

			\`\`\`shell
			pnpm run test --coverage
			\`\`\`
			",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block ESLint]",
			      "props": {
			        "extensions": [
			          {
			            "extends": [
			              "vitest.configs.recommended",
			            ],
			            "files": [
			              "**/*.test.*",
			            ],
			            "rules": [
			              {
			                "entries": {
			                  "@typescript-eslint/no-unsafe-assignment": "off",
			                  "vitest/prefer-describe-function-title": "error",
			                },
			              },
			            ],
			            "settings": {
			              "vitest": {
			                "typecheck": true,
			              },
			            },
			          },
			        ],
			        "ignores": [
			          "coverage",
			          "**/*.snap",
			        ],
			        "imports": [
			          {
			            "source": "@vitest/eslint-plugin",
			            "specifier": "vitest",
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Example Files]",
			      "props": {
			        "files": {
			          "greet.test.ts": "import { describe, expect, it, vi } from "vitest";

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
			",
			        },
			      },
			    },
			    {
			      "block": "[Block Gitignore]",
			      "props": {
			        "ignores": [
			          "/coverage",
			        ],
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Test",
			            "steps": [
			              {
			                "run": "pnpm run test --coverage",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Knip]",
			      "props": {
			        "entry": [
			          "src/**/*.test.*",
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@vitest/coverage-v8": "0.0.0-mock",
			            "@vitest/eslint-plugin": "0.0.0-mock",
			            "vitest": "0.0.0-mock",
			          },
			          "scripts": {
			            "test": "vitest --typecheck",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block Prettier]",
			      "props": {
			        "ignores": [
			          "/coverage",
			        ],
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "debuggers": [
			          {
			            "args": [
			              "run",
			              "\${relativeFile}",
			            ],
			            "autoAttachChildProcesses": true,
			            "console": "integratedTerminal",
			            "name": "Debug Current Test File",
			            "program": "\${workspaceRoot}/node_modules/vitest/vitest.mjs",
			            "request": "launch",
			            "skipFiles": [
			              "<node_internals>/**",
			              "**/node_modules/**",
			            ],
			            "smartStep": true,
			            "type": "node",
			          },
			        ],
			        "extensions": [
			          "vitest.explorer",
			        ],
			      },
			    },
			  ],
			  "files": {
			    "vitest.config.ts": "import { defineConfig } from "vitest/config";

			export default defineConfig({
				test: {
					clearMocks: true,
					coverage: {
						exclude: ["other"],
						include: ["src/"],
						reporter: ["html", "lcov"],
					},
					env: { "MY-APP_DIR": "/tmp/my-app", TZ: "UTC" },
					environment: "happy-dom",
					exclude: ["lib/", "node_modules"],
				},
			});
			",
			  },
			}
		`);
	});

	test("with duplicate excludes props", () => {
		const creation = testBlock(blockVitest, {
			options: optionsBase,
			props: {
				coverage: {
					exclude: ["other"],
					include: ["src/"],
				},
				exclude: ["lib/", "node_modules", "node_modules"],
				flags: ["--typecheck"],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block CSpell]",
			      "props": {
			        "ignorePaths": [
			          "coverage",
			        ],
			      },
			    },
			    {
			      "block": "[Block Development Docs]",
			      "props": {
			        "sections": {
			          "Testing": {
			            "contents": {
			              "after": undefined,
			              "before": "
			[Vitest](https://vitest.dev) is used for tests.
			You can run it locally on the command-line:

			\`\`\`shell
			pnpm run test
			\`\`\`

			Add the \`--coverage\` flag to compute test coverage and place reports in the \`coverage/\` directory:

			\`\`\`shell
			pnpm run test --coverage
			\`\`\`
			",
			            },
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block ESLint]",
			      "props": {
			        "extensions": [
			          {
			            "extends": [
			              "vitest.configs.recommended",
			            ],
			            "files": [
			              "**/*.test.*",
			            ],
			            "rules": [
			              {
			                "entries": {
			                  "@typescript-eslint/no-unsafe-assignment": "off",
			                  "vitest/prefer-describe-function-title": "error",
			                },
			              },
			            ],
			            "settings": {
			              "vitest": {
			                "typecheck": true,
			              },
			            },
			          },
			        ],
			        "ignores": [
			          "coverage",
			          "**/*.snap",
			        ],
			        "imports": [
			          {
			            "source": "@vitest/eslint-plugin",
			            "specifier": "vitest",
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Example Files]",
			      "props": {
			        "files": {
			          "greet.test.ts": "import { describe, expect, it, vi } from "vitest";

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
			",
			        },
			      },
			    },
			    {
			      "block": "[Block Gitignore]",
			      "props": {
			        "ignores": [
			          "/coverage",
			        ],
			      },
			    },
			    {
			      "block": "[Block GitHub Actions CI]",
			      "props": {
			        "jobs": [
			          {
			            "name": "Test",
			            "steps": [
			              {
			                "run": "pnpm run test --coverage",
			              },
			            ],
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Knip]",
			      "props": {
			        "entry": [
			          "src/**/*.test.*",
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@vitest/coverage-v8": "0.0.0-mock",
			            "@vitest/eslint-plugin": "0.0.0-mock",
			            "vitest": "0.0.0-mock",
			          },
			          "scripts": {
			            "test": "vitest --typecheck",
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block Prettier]",
			      "props": {
			        "ignores": [
			          "/coverage",
			        ],
			      },
			    },
			    {
			      "block": "[Block VS Code]",
			      "props": {
			        "debuggers": [
			          {
			            "args": [
			              "run",
			              "\${relativeFile}",
			            ],
			            "autoAttachChildProcesses": true,
			            "console": "integratedTerminal",
			            "name": "Debug Current Test File",
			            "program": "\${workspaceRoot}/node_modules/vitest/vitest.mjs",
			            "request": "launch",
			            "skipFiles": [
			              "<node_internals>/**",
			              "**/node_modules/**",
			            ],
			            "smartStep": true,
			            "type": "node",
			          },
			        ],
			        "extensions": [
			          "vitest.explorer",
			        ],
			      },
			    },
			  ],
			  "files": {
			    "vitest.config.ts": "import { defineConfig } from "vitest/config";

			export default defineConfig({
				test: {
					clearMocks: true,
					coverage: {
						exclude: ["other"],
						include: ["src/"],
						reporter: ["html", "lcov"],
					},
					exclude: ["lib/", "node_modules"],
				},
			});
			",
			  },
			}
		`);
	});

	test("with unsorted env", () => {
		const creation = testBlock(blockVitest, {
			options: optionsBase,
			props: {
				env: Object.fromEntries([
					["TZ", "UTC"],
					["APP_DIR", "/tmp/app"],
				]),
			},
		});

		expect(creation.files?.["vitest.config.ts"]).toContain(
			`env: { APP_DIR: "/tmp/app", TZ: "UTC" },`,
		);
	});

	test("with empty env", () => {
		const creation = testBlock(blockVitest, {
			options: optionsBase,
			props: {
				env: {},
			},
		});

		expect(creation.files?.["vitest.config.ts"]).not.toContain("env:");
	});

	test("with env and setup documentation and files", () => {
		const creation = testBlock(blockVitest, {
			options: optionsBase,
			props: {
				env: { TZ: "UTC" },
				setup: {
					devDependencies: { "test-setup": "1.0.0" },
					documentation: ["First setup note.", "Second setup note."],
					files: ["./setup.ts"],
				},
			},
		});

		const developmentDocs = creation.extensions?.find(
			(extension) => extension.block === blockDevelopmentDocs,
		);
		expect(developmentDocs?.props).toMatchObject({
			sections: {
				Testing: {
					contents: {
						after: ["\nFirst setup note.\n", "\nSecond setup note.\n"],
					},
				},
			},
		});
		expect(creation.extensions).toContainEqual(
			expect.objectContaining({
				block: blockPackageJson,
				props: expect.objectContaining({
					properties: expect.objectContaining({
						devDependencies: expect.objectContaining({ "test-setup": "1.0.0" }),
					}),
				}),
			}),
		);
		expect(creation.files?.["vitest.config.ts"]).toContain(
			`env: { TZ: "UTC" },`,
		);
		expect(creation.files?.["vitest.config.ts"]).toContain(
			`setupFiles: ["./setup.ts"]`,
		);
	});

	test("with excludeRemovals", () => {
		const creation = testBlock(blockVitest, {
			options: optionsBase,
			props: {
				exclude: ["dist", "lib"],
				excludeRemovals: ["lib"],
			},
		});

		expect(creation.files?.["vitest.config.ts"]).toContain(
			`exclude: ["dist", "node_modules"],`,
		);
	});

	test("with excludeRemovals matching some of coverage.exclude", () => {
		const creation = testBlock(blockVitest, {
			options: optionsBase,
			props: {
				coverage: {
					exclude: ["lib", "src/index.ts"],
					include: ["src"],
				},
				excludeRemovals: ["lib"],
			},
		});

		expect(creation.files?.["vitest.config.ts"]).toContain(
			`		coverage: {
			exclude: ["src/index.ts"],
			include: ["src"],`,
		);
	});

	test("with excludeRemovals matching all of coverage.exclude", () => {
		const creation = testBlock(blockVitest, {
			options: optionsBase,
			props: {
				coverage: {
					exclude: ["lib"],
					include: ["src"],
				},
				excludeRemovals: ["lib"],
			},
		});

		expect(creation.files?.["vitest.config.ts"]).toContain(
			`		coverage: {
			include: ["src"],`,
		);
	});

	describe("intake", () => {
		it("keeps a single custom setup file", () => {
			const actual = testIntake(blockVitest, {
				files: {
					"vitest.config.ts": [
						'defineConfig({ test: { setupFiles: "./setup.ts" } })',
					],
				},
				options: optionsBase,
			});
			expect(actual).toMatchObject({ setup: { files: ["./setup.ts"] } });
		});

		it("keeps a custom setup file next to console-fail-test/setup, without it", () => {
			const actual = testIntake(blockVitest, {
				files: {
					"vitest.config.ts": [
						'defineConfig({ test: { setupFiles: ["./src/test/setup.ts", "console-fail-test/setup"] } })',
					],
				},
				options: optionsBase,
			});
			expect(actual).toMatchObject({
				setup: { files: ["./src/test/setup.ts"] },
			});
		});

		it("returns nothing when vitest.config.ts does not pass a test to defineConfig", () => {
			const actual = testIntake(blockVitest, {
				files: {
					"vitest.config.ts": [`defineConfig({ other: true })`],
				},
				options: optionsBase,
			});

			expect(actual).toEqual({});
		});

		it("returns nothing when vitest.config.ts passes unknown test data to defineConfig", () => {
			const actual = testIntake(blockVitest, {
				files: {
					"vitest.config.ts": [`defineConfig({ test: true })`],
				},
				options: optionsBase,
			});

			expect(actual).toEqual({});
		});

		it("returns nothing when vitest.config.ts passes invalid test syntax to defineConfig", () => {
			const actual = testIntake(blockVitest, {
				files: {
					"vitest.config.ts": [`defineConfig({ test: { ! } })`],
				},
				options: optionsBase,
			});

			expect(actual).toEqual({});
		});

		it("returns nothing when vitest.config.ts passes invalid test data to defineConfig", () => {
			const actual = testIntake(blockVitest, {
				files: {
					"vitest.config.ts": [
						`defineConfig({ test: { coverage: 'invalid' } })`,
					],
				},
				options: optionsBase,
			});

			expect(actual).toEqual({});
		});

		it("returns coverage and exclude when they exist in vitest.config.ts", () => {
			const actual = testIntake(blockVitest, {
				files: {
					"vitest.config.ts": [
						`import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		clearMocks: true,
		coverage: {
			all: true,
			exclude: ["src/index.ts"],
			include: ["src", "other"],
			reporter: ["html", "lcov"],
		},
		exclude: ["lib", "node_modules"],
		setupFiles: ["console-fail-test/setup"],
	},
});
`,
					],
				},
				options: optionsBase,
			});

			expect(actual).toEqual({
				coverage: {
					exclude: ["src/index.ts"],
					include: ["src", "other"],
				},
				exclude: ["lib", "node_modules"],
			});
		});

		it("returns environment when it exists in vitest.config.ts", () => {
			const actual = testIntake(blockVitest, {
				files: {
					"vitest.config.ts": [
						`import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		environment: "happy-dom",
	},
});
`,
					],
				},
				options: optionsBase,
			});

			expect(actual).toEqual({
				environment: "happy-dom",
			});
		});

		it("returns env when it exists in vitest.config.ts", () => {
			const actual = testIntake(blockVitest, {
				files: {
					"vitest.config.ts": [
						`import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		env: {
			"MY-APP_DIR": "/tmp/my-app",
			TZ: "UTC",
		},
	},
});
`,
					],
				},
				options: optionsBase,
			});

			expect(actual).toEqual({
				env: {
					"MY-APP_DIR": "/tmp/my-app",
					TZ: "UTC",
				},
			});
		});

		it("skips env values that are not strings in vitest.config.ts", () => {
			const actual = testIntake(blockVitest, {
				files: {
					"vitest.config.ts": [
						`import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		env: {
			DEBUG: true,
			PORT: 3000,
			TZ: "UTC",
		},
		environment: "happy-dom",
	},
});
`,
					],
				},
				options: optionsBase,
			});

			expect(actual).toEqual({
				env: {
					TZ: "UTC",
				},
				environment: "happy-dom",
			});
		});

		it("returns no env when no env values in vitest.config.ts are strings", () => {
			const actual = testIntake(blockVitest, {
				files: {
					"vitest.config.ts": [
						`import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		env: {
			PORT: 3000,
		},
		environment: "happy-dom",
	},
});
`,
					],
				},
				options: optionsBase,
			});

			expect(actual).toEqual({
				environment: "happy-dom",
			});
		});

		it("returns flags when it exists in package.json", () => {
			const actual = testIntake(blockVitest, {
				files: {},
				options: {
					...optionsBase,
					packageData: {
						scripts: {
							test: "vitest --typecheck",
						},
					},
				},
			});

			expect(actual).toEqual({
				flags: ["--typecheck"],
			});
		});
	});
});

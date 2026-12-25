import { testBlock, testIntake } from "bingo-stratum-testers";
import { describe, expect, test } from "vitest";

import { blockGitHubActionsCI } from "./blockGitHubActionsCI.ts";
import { optionsBase } from "./options.fakes.ts";

describe(blockGitHubActionsCI, () => {
	test("without props or mode", () => {
		const creation = testBlock(blockGitHubActionsCI, {
			options: optionsBase,
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Repository Actions Policy]",
			      "props": {
			        "events": [
			          "pull_request_target",
			          "workflow_run",
			        ],
			        "workflows": [
			          "pr-review-labels.yaml",
			        ],
			      },
			    },
			    {
			      "block": "[Block Repository Branch Ruleset]",
			      "props": {
			        "requiredStatusChecks": undefined,
			      },
			    },
			  ],
			  "files": {
			    ".github": {
			      "actions": {
			        "prepare": {
			          "action.yaml": [
			            "description: Prepares the repo for a typical CI job

			name: Setup

			runs:
			  steps:
			    - uses: pnpm/action-setup@v6
			    - uses: actions/setup-node@v7
			      with:
			        cache: pnpm
			        node-version: lts/*
			    - run: pnpm install --frozen-lockfile
			      shell: bash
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
			        "ci.yaml": undefined,
			        "pr-review-labels.yaml": [
			          "jobs:
			  pr_review_labels:
			    permissions:
			      actions: read
			      pull-requests: write
			    runs-on: ubuntu-latest
			    steps:
			      - uses: JoshuaKGoldberg/pr-review-labels-action@v0.1.0

			name: PR Review Labels

			on:
			  pull_request_target: # zizmor: ignore[dangerous-triggers]
			    types:
			      - review_requested
			  workflow_run: # zizmor: ignore[dangerous-triggers]
			    types:
			      - completed
			    workflows:
			      - PR Review Submitted
			",
			          {
			            "previously": [
			              "pr-review-requested.yaml",
			              "pr-review-requested.yml",
			            ],
			          },
			        ],
			        "pr-review-submitted.yaml": "jobs:
			  pr_review_submitted:
			    permissions: {}
			    runs-on: ubuntu-latest
			    steps:
			      - uses: JoshuaKGoldberg/pr-review-labels-action@v0.1.0

			name: PR Review Submitted

			on:
			  pull_request_review:
			    types:
			      - submitted
			",
			      },
			    },
			  },
			}
		`);
	});

	test("transition mode", () => {
		const creation = testBlock(blockGitHubActionsCI, {
			mode: "transition",
			options: optionsBase,
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Repository Actions Policy]",
			      "props": {
			        "events": [
			          "pull_request_target",
			          "workflow_run",
			        ],
			        "workflows": [
			          "pr-review-labels.yaml",
			        ],
			      },
			    },
			    {
			      "block": "[Block Repository Branch Ruleset]",
			      "props": {
			        "requiredStatusChecks": undefined,
			      },
			    },
			    {
			      "block": "[Block Remove Files]",
			      "props": {
			        "files": [
			          ".circleci",
			          ".github/workflows/ci.yml",
			          "travis.{yaml,yml}",
			        ],
			      },
			    },
			  ],
			  "files": {
			    ".github": {
			      "actions": {
			        "prepare": {
			          "action.yaml": [
			            "description: Prepares the repo for a typical CI job

			name: Setup

			runs:
			  steps:
			    - uses: pnpm/action-setup@v6
			    - uses: actions/setup-node@v7
			      with:
			        cache: pnpm
			        node-version: lts/*
			    - run: pnpm install --frozen-lockfile
			      shell: bash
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
			        "ci.yaml": undefined,
			        "pr-review-labels.yaml": [
			          "jobs:
			  pr_review_labels:
			    permissions:
			      actions: read
			      pull-requests: write
			    runs-on: ubuntu-latest
			    steps:
			      - uses: JoshuaKGoldberg/pr-review-labels-action@v0.1.0

			name: PR Review Labels

			on:
			  pull_request_target: # zizmor: ignore[dangerous-triggers]
			    types:
			      - review_requested
			  workflow_run: # zizmor: ignore[dangerous-triggers]
			    types:
			      - completed
			    workflows:
			      - PR Review Submitted
			",
			          {
			            "previously": [
			              "pr-review-requested.yaml",
			              "pr-review-requested.yml",
			            ],
			          },
			        ],
			        "pr-review-submitted.yaml": "jobs:
			  pr_review_submitted:
			    permissions: {}
			    runs-on: ubuntu-latest
			    steps:
			      - uses: JoshuaKGoldberg/pr-review-labels-action@v0.1.0

			name: PR Review Submitted

			on:
			  pull_request_review:
			    types:
			      - submitted
			",
			      },
			    },
			  },
			}
		`);
	});

	test("with props", () => {
		const creation = testBlock(blockGitHubActionsCI, {
			options: optionsBase,
			props: {
				jobs: [
					{
						name: "Validate",
						steps: [
							{
								env: { VAR_ENV: "true" },
								if: "always()",
								run: "pnpm validate",
								with: { VAR_WITH: "true" },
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
			      "block": "[Block Repository Actions Policy]",
			      "props": {
			        "events": [
			          "pull_request_target",
			          "workflow_run",
			        ],
			        "workflows": [
			          "pr-review-labels.yaml",
			        ],
			      },
			    },
			    {
			      "block": "[Block Repository Branch Ruleset]",
			      "props": {
			        "requiredStatusChecks": [
			          "Engines Check",
			          "Validate",
			        ],
			      },
			    },
			    {
			      "block": "[Block Renovate]",
			      "props": {
			        "packageRules": [
			          {
			            "description": "The Engines Check job's Node.js version is the minimum from engines.node.",
			            "enabled": false,
			            "matchDepNames": [
			              "node",
			            ],
			            "matchFileNames": [
			              ".github/workflows/ci.yaml",
			            ],
			          },
			        ],
			      },
			    },
			  ],
			  "files": {
			    ".github": {
			      "actions": {
			        "prepare": {
			          "action.yaml": [
			            "description: Prepares the repo for a typical CI job

			name: Setup

			runs:
			  steps:
			    - uses: pnpm/action-setup@v6
			    - uses: actions/setup-node@v7
			      with:
			        cache: pnpm
			        node-version: lts/*
			    - run: pnpm install --frozen-lockfile
			      shell: bash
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
			        "ci.yaml": [
			          "jobs:
			  engines_check:
			    name: Engines Check
			    runs-on: ubuntu-latest
			    steps:
			      - uses: actions/checkout@v7
			        with:
			          persist-credentials: false
			      - uses: ./.github/actions/prepare
			      - uses: actions/setup-node@v7
			        with:
			          cache: pnpm
			          node-version: 20.12.0
			      - run: pnpm install --prod --engine-strict --ignore-scripts

			  validate:
			    name: Validate
			    runs-on: ubuntu-latest
			    steps:
			      - uses: actions/checkout@v7
			        with:
			          persist-credentials: false
			      - uses: ./.github/actions/prepare
			      - env:
			          VAR_ENV: 'true'
			        if: always()
			        run: pnpm validate
			        with:
			          VAR_WITH: 'true'

			name: CI

			on:
			  pull_request: ~
			  push:
			    branches:
			      - main

			permissions:
			  contents: read
			",
			          {
			            "previously": [
			              "ci.yml",
			            ],
			          },
			        ],
			        "pr-review-labels.yaml": [
			          "jobs:
			  pr_review_labels:
			    permissions:
			      actions: read
			      pull-requests: write
			    runs-on: ubuntu-latest
			    steps:
			      - uses: JoshuaKGoldberg/pr-review-labels-action@v0.1.0

			name: PR Review Labels

			on:
			  pull_request_target: # zizmor: ignore[dangerous-triggers]
			    types:
			      - review_requested
			  workflow_run: # zizmor: ignore[dangerous-triggers]
			    types:
			      - completed
			    workflows:
			      - PR Review Submitted
			",
			          {
			            "previously": [
			              "pr-review-requested.yaml",
			              "pr-review-requested.yml",
			            ],
			          },
			        ],
			        "pr-review-submitted.yaml": "jobs:
			  pr_review_submitted:
			    permissions: {}
			    runs-on: ubuntu-latest
			    steps:
			      - uses: JoshuaKGoldberg/pr-review-labels-action@v0.1.0

			name: PR Review Submitted

			on:
			  pull_request_review:
			    types:
			      - submitted
			",
			      },
			    },
			  },
			}
		`);
	});

	test("with job permissions", () => {
		const creation = testBlock(blockGitHubActionsCI, {
			options: optionsBase,
			props: {
				jobs: [
					{
						checkoutWith: { "fetch-depth": "0" },
						name: "Action",
						permissions: { contents: "read" },
						steps: [
							{
								uses: "./",
								with: { "github-token": "${{ secrets.GITHUB_TOKEN }}" },
							},
						],
					},
					{
						name: "Build",
						steps: [{ run: "pnpm build" }],
					},
				],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Repository Actions Policy]",
			      "props": {
			        "events": [
			          "pull_request_target",
			          "workflow_run",
			        ],
			        "workflows": [
			          "pr-review-labels.yaml",
			        ],
			      },
			    },
			    {
			      "block": "[Block Repository Branch Ruleset]",
			      "props": {
			        "requiredStatusChecks": [
			          "Action",
			          "CI",
			          "Engines Check",
			        ],
			      },
			    },
			    {
			      "block": "[Block Renovate]",
			      "props": {
			        "packageRules": [
			          {
			            "description": "The Engines Check job's Node.js version is the minimum from engines.node.",
			            "enabled": false,
			            "matchDepNames": [
			              "node",
			            ],
			            "matchFileNames": [
			              ".github/workflows/ci.yaml",
			            ],
			          },
			        ],
			      },
			    },
			  ],
			  "files": {
			    ".github": {
			      "actions": {
			        "prepare": {
			          "action.yaml": [
			            "description: Prepares the repo for a typical CI job

			name: Setup

			runs:
			  steps:
			    - uses: pnpm/action-setup@v6
			    - uses: actions/setup-node@v7
			      with:
			        cache: pnpm
			        node-version: lts/*
			    - run: pnpm install --frozen-lockfile
			      shell: bash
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
			        "ci.yaml": [
			          "jobs:
			  action:
			    name: Action
			    permissions:
			      contents: read
			    runs-on: ubuntu-latest
			    steps:
			      - uses: actions/checkout@v7
			        with:
			          fetch-depth: '0'
			          persist-credentials: false
			      - uses: ./.github/actions/prepare
			      - uses: ./
			        with:
			          github-token: \${{ secrets.GITHUB_TOKEN }}

			  ci:
			    name: CI
			    runs-on: ubuntu-latest
			    steps:
			      - uses: actions/checkout@v7
			        with:
			          persist-credentials: false
			      - uses: ./.github/actions/prepare
			      - run: pnpm build

			  engines_check:
			    name: Engines Check
			    runs-on: ubuntu-latest
			    steps:
			      - uses: actions/checkout@v7
			        with:
			          persist-credentials: false
			      - uses: ./.github/actions/prepare
			      - uses: actions/setup-node@v7
			        with:
			          cache: pnpm
			          node-version: 20.12.0
			      - run: pnpm install --prod --engine-strict --ignore-scripts

			name: CI

			on:
			  pull_request: ~
			  push:
			    branches:
			      - main

			permissions:
			  contents: read
			",
			          {
			            "previously": [
			              "ci.yml",
			            ],
			          },
			        ],
			        "pr-review-labels.yaml": [
			          "jobs:
			  pr_review_labels:
			    permissions:
			      actions: read
			      pull-requests: write
			    runs-on: ubuntu-latest
			    steps:
			      - uses: JoshuaKGoldberg/pr-review-labels-action@v0.1.0

			name: PR Review Labels

			on:
			  pull_request_target: # zizmor: ignore[dangerous-triggers]
			    types:
			      - review_requested
			  workflow_run: # zizmor: ignore[dangerous-triggers]
			    types:
			      - completed
			    workflows:
			      - PR Review Submitted
			",
			          {
			            "previously": [
			              "pr-review-requested.yaml",
			              "pr-review-requested.yml",
			            ],
			          },
			        ],
			        "pr-review-submitted.yaml": "jobs:
			  pr_review_submitted:
			    permissions: {}
			    runs-on: ubuntu-latest
			    steps:
			      - uses: JoshuaKGoldberg/pr-review-labels-action@v0.1.0

			name: PR Review Submitted

			on:
			  pull_request_review:
			    types:
			      - submitted
			",
			      },
			    },
			  },
			}
		`);
	});

	test("with jobs that can run in parallel", () => {
		const creation = testBlock(blockGitHubActionsCI, {
			options: optionsBase,
			props: {
				jobs: [
					{
						checkoutWith: { "fetch-depth": "0" },
						name: "Action",
						steps: [{ uses: "./" }],
					},
					{
						name: "Build",
						steps: [
							{ run: "pnpm build" },
							{ run: "node ./dist/index.mjs --version" },
						],
					},
					{
						name: "Lint",
						steps: [{ run: "pnpm build" }, { run: "pnpm lint" }],
					},
					{
						name: "Test",
						steps: [
							{ run: "pnpm run test --coverage" },
							{ if: "always()", uses: "codecov/codecov-action@v3" },
						],
					},
					{
						name: "Type Check",
						steps: [{ run: "pnpm tsc" }],
					},
				],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block Repository Actions Policy]",
			      "props": {
			        "events": [
			          "pull_request_target",
			          "workflow_run",
			        ],
			        "workflows": [
			          "pr-review-labels.yaml",
			        ],
			      },
			    },
			    {
			      "block": "[Block Repository Branch Ruleset]",
			      "props": {
			        "requiredStatusChecks": [
			          "Action",
			          "CI",
			          "Engines Check",
			          "Test",
			        ],
			      },
			    },
			    {
			      "block": "[Block Renovate]",
			      "props": {
			        "packageRules": [
			          {
			            "description": "The Engines Check job's Node.js version is the minimum from engines.node.",
			            "enabled": false,
			            "matchDepNames": [
			              "node",
			            ],
			            "matchFileNames": [
			              ".github/workflows/ci.yaml",
			            ],
			          },
			        ],
			      },
			    },
			  ],
			  "files": {
			    ".github": {
			      "actions": {
			        "prepare": {
			          "action.yaml": [
			            "description: Prepares the repo for a typical CI job

			name: Setup

			runs:
			  steps:
			    - uses: pnpm/action-setup@v6
			    - uses: actions/setup-node@v7
			      with:
			        cache: pnpm
			        node-version: lts/*
			    - run: pnpm install --frozen-lockfile
			      shell: bash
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
			        "ci.yaml": [
			          "jobs:
			  action:
			    name: Action
			    runs-on: ubuntu-latest
			    steps:
			      - uses: actions/checkout@v7
			        with:
			          fetch-depth: '0'
			          persist-credentials: false
			      - uses: ./.github/actions/prepare
			      - uses: ./

			  ci:
			    name: CI
			    runs-on: ubuntu-latest
			    steps:
			      - uses: actions/checkout@v7
			        with:
			          persist-credentials: false
			      - uses: ./.github/actions/prepare
			      - run: pnpm build
			      - parallel:
			          - name: Build
			            run: node ./dist/index.mjs --version
			          - name: Lint
			            run: pnpm lint
			          - name: Type Check
			            run: pnpm tsc

			  engines_check:
			    name: Engines Check
			    runs-on: ubuntu-latest
			    steps:
			      - uses: actions/checkout@v7
			        with:
			          persist-credentials: false
			      - uses: ./.github/actions/prepare
			      - uses: actions/setup-node@v7
			        with:
			          cache: pnpm
			          node-version: 20.12.0
			      - run: pnpm install --prod --engine-strict --ignore-scripts

			  test:
			    name: Test
			    runs-on: ubuntu-latest
			    steps:
			      - uses: actions/checkout@v7
			        with:
			          persist-credentials: false
			      - uses: ./.github/actions/prepare
			      - run: pnpm run test --coverage
			      - if: always()
			        uses: codecov/codecov-action@v3

			name: CI

			on:
			  pull_request: ~
			  push:
			    branches:
			      - main

			permissions:
			  contents: read
			",
			          {
			            "previously": [
			              "ci.yml",
			            ],
			          },
			        ],
			        "pr-review-labels.yaml": [
			          "jobs:
			  pr_review_labels:
			    permissions:
			      actions: read
			      pull-requests: write
			    runs-on: ubuntu-latest
			    steps:
			      - uses: JoshuaKGoldberg/pr-review-labels-action@v0.1.0

			name: PR Review Labels

			on:
			  pull_request_target: # zizmor: ignore[dangerous-triggers]
			    types:
			      - review_requested
			  workflow_run: # zizmor: ignore[dangerous-triggers]
			    types:
			      - completed
			    workflows:
			      - PR Review Submitted
			",
			          {
			            "previously": [
			              "pr-review-requested.yaml",
			              "pr-review-requested.yml",
			            ],
			          },
			        ],
			        "pr-review-submitted.yaml": "jobs:
			  pr_review_submitted:
			    permissions: {}
			    runs-on: ubuntu-latest
			    steps:
			      - uses: JoshuaKGoldberg/pr-review-labels-action@v0.1.0

			name: PR Review Submitted

			on:
			  pull_request_review:
			    types:
			      - submitted
			",
			      },
			    },
			  },
			}
		`);
	});

	test("with more jobs that can run in parallel than the concurrency limit", () => {
		const creation = testBlock(blockGitHubActionsCI, {
			options: optionsBase,
			props: {
				jobs: Array.from({ length: 11 }, (_, i) => ({
					name: `Check ${String(i).padStart(2, "0")}`,
					steps: [{ run: `pnpm check:${i}` }],
				})),
			},
		});

		expect(creation.extensions).toMatchInlineSnapshot(`
			[
			  {
			    "block": "[Block Repository Actions Policy]",
			    "props": {
			      "events": [
			        "pull_request_target",
			        "workflow_run",
			      ],
			      "workflows": [
			        "pr-review-labels.yaml",
			      ],
			    },
			  },
			  {
			    "block": "[Block Repository Branch Ruleset]",
			    "props": {
			      "requiredStatusChecks": [
			        "Check 10",
			        "CI",
			        "Engines Check",
			      ],
			    },
			  },
			  {
			    "block": "[Block Renovate]",
			    "props": {
			      "packageRules": [
			        {
			          "description": "The Engines Check job's Node.js version is the minimum from engines.node.",
			          "enabled": false,
			          "matchDepNames": [
			            "node",
			          ],
			          "matchFileNames": [
			            ".github/workflows/ci.yaml",
			          ],
			        },
			      ],
			    },
			  },
			]
		`);
	});

	test("with an existing matrix job", () => {
		const creation = testBlock(blockGitHubActionsCI, {
			options: {
				...optionsBase,
				workflowsVersions: {
					"actions/checkout": { v7: { hash: "abc123" } },
				},
			},
			props: {
				existingMatrixJobs: {
					other: {
						name: "Other",
						steps: [{ run: "pnpm other" }],
						strategy: { matrix: { os: ["ubuntu-latest"] } },
					},
					test: {
						name: "Test (${{ matrix.os }})",
						"runs-on": "${{ matrix.os }}",
						steps: [
							{ uses: "actions/checkout@abc123" },
							{ run: "pnpm build" },
							{ run: "pnpm run test" },
						],
						strategy: {
							"fail-fast": false,
							matrix: { os: ["ubuntu-latest", "windows-latest"] },
						},
					},
				},
				jobs: [
					{ name: "Lint", steps: [{ run: "pnpm lint" }] },
					{ name: "Test", steps: [{ run: "pnpm run test --coverage" }] },
				],
			},
		});

		expect(creation.extensions?.[0]).toMatchInlineSnapshot(`
			{
			  "block": "[Block Repository Actions Policy]",
			  "props": {
			    "events": [
			      "pull_request_target",
			      "workflow_run",
			    ],
			    "workflows": [
			      "pr-review-labels.yaml",
			    ],
			  },
			}
		`);
		expect(creation.files).toMatchObject({
			".github": {
				workflows: {
					"ci.yaml": [
						expect.stringContaining(`
  test:
    name: Test (\${{ matrix.os }})
    runs-on: \${{ matrix.os }}
    steps:
      - uses: actions/checkout@abc123 # v7
      - run: pnpm build
      - run: pnpm run test
    strategy:
      fail-fast: false
      matrix:
        os:
          - ubuntu-latest
          - windows-latest
`),
						expect.anything(),
					],
				},
			},
		});
	});

	describe("intake", () => {
		test.each([
			["no ci.yaml", undefined],
			["an empty ci.yaml", ""],
			["no jobs", "name: CI"],
			[
				"no matrix jobs",
				"jobs: { test: { name: Test, steps: [{ run: pnpm test }] } }",
			],
		])("returns undefined with %s", (_, contents) => {
			const actual = testIntake(blockGitHubActionsCI, {
				files: {
					".github": {
						workflows: contents === undefined ? {} : { "ci.yaml": [contents] },
					},
				},
			});

			expect(actual).toBeUndefined();
		});

		test("returns only matrix jobs when there are any", () => {
			const actual = testIntake(blockGitHubActionsCI, {
				files: {
					".github": {
						workflows: {
							"ci.yaml": [
								`jobs:
  lint:
    name: Lint
    steps:
      - run: pnpm lint
  test:
    name: Test (\${{ matrix.os }})
    runs-on: \${{ matrix.os }}
    steps:
      - run: pnpm test
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest]
`,
							],
						},
					},
				},
			});

			expect(actual).toEqual({
				existingMatrixJobs: {
					test: {
						name: "Test (${{ matrix.os }})",
						"runs-on": "${{ matrix.os }}",
						steps: [{ run: "pnpm test" }],
						strategy: { matrix: { os: ["ubuntu-latest", "windows-latest"] } },
					},
				},
			});
		});
	});
});

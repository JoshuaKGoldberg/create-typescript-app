import { testBlock, testIntake } from "bingo-stratum-testers";
import { describe, expect, it, test, vi } from "vitest";

import { blockReleaseIt } from "./blockReleaseIt.ts";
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

describe(blockReleaseIt, () => {
	test("without props", () => {
		const creation = testBlock(blockReleaseIt, { options: optionsBase });

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block CSpell]",
			      "props": {
			        "words": [
			          "apexskier",
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@release-it/conventional-changelog": "0.0.0-mock",
			            "release-it": "0.0.0-mock",
			          },
			          "scripts": {
			            "should-semantic-release": undefined,
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block README.md]",
			      "props": {
			        "badges": [
			          {
			            "alt": "📦 npm version",
			            "href": "http://npmjs.com/package/test-repository",
			            "src": "https://img.shields.io/npm/v/test-repository?color=21bb42&label=%F0%9F%93%A6%20npm",
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Repository Secrets]",
			      "props": {
			        "secrets": [
			          {
			            "description": "a private key for a GitHub App with Contents write permissions, plus Pull requests and Workflows if you have a cta.yaml",
			            "name": "BOT_PRIVATE_KEY",
			          },
			        ],
			        "variables": [
			          {
			            "description": "the Client ID of that GitHub App",
			            "name": "BOT_CLIENT_ID",
			          },
			        ],
			      },
			    },
			  ],
			  "files": {
			    ".github": {
			      "workflows": {
			        "post-release.yaml": [
			          "jobs:
			  post_release:
			    permissions:
			      issues: write
			      pull-requests: write
			    runs-on: ubuntu-latest
			    steps:
			      - env:
			          TAG_NAME: \${{ github.event.release.tag_name }}
			        run: echo "npm_version=\${TAG_NAME#v}" >> "$GITHUB_ENV"
			      - uses: apexskier/github-release-commenter@v1
			        with:
			          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
			          comment-template: |
			              :tada: This is included in version {release_link} :tada:

			              The release is available on:

			              * [GitHub releases](https://github.com/test-owner/test-repository/releases/tag/{release_tag})
			              * [npm package (@latest dist-tag)](https://www.npmjs.com/package/test-repository/v/\${{ env.npm_version }})

			              Cheers! 📦🚀

			name: Post Release

			on:
			  release:
			    types:
			      - published
			",
			          {
			            "previously": [
			              "post-release.yml",
			            ],
			          },
			        ],
			        "release.yaml": [
			          "concurrency:
			  group: \${{ github.workflow }}

			jobs:
			  release:
			    permissions:
			      contents: read
			      id-token: write
			    runs-on: ubuntu-latest
			    steps:
			      - id: app-token
			        if: vars.BOT_CLIENT_ID != ''
			        uses: actions/create-github-app-token@v3.4.0
			        with:
			          client-id: \${{ vars.BOT_CLIENT_ID }}
			          permission-contents: write
			          private-key: \${{ secrets.BOT_PRIVATE_KEY }}
			      - env:
			          APP_SLUG: \${{ steps.app-token.outputs.app-slug }}
			          GH_TOKEN: \${{ steps.app-token.outputs.token }}
			        id: bot-user
			        if: steps.app-token.outcome == 'success'
			        run: |-
			          if user_id="$(gh api "/users/\${APP_SLUG}[bot]" --jq .id)"; then
			            echo "email=\${user_id}+\${APP_SLUG}[bot]@users.noreply.github.com" >> "$GITHUB_OUTPUT"
			            echo "name=\${APP_SLUG}[bot]" >> "$GITHUB_OUTPUT"
			          else
			            echo "::warning::Could not look up \${APP_SLUG}[bot], so release commits will be authored by \${GITHUB_ACTOR}."
			          fi
			      - uses: actions/checkout@v7
			        with:
			          fetch-depth: 0
			          persist-credentials: true
			          ref: main
			          token: \${{ steps.app-token.outputs.token || secrets.ACCESS_TOKEN }}
			      - uses: ./.github/actions/prepare
			      - env:
			          GITHUB_TOKEN: \${{ steps.app-token.outputs.token || secrets.ACCESS_TOKEN }}
			        uses: JoshuaKGoldberg/release-it-action@v0.6.4
			        with:
			          git-user-email: \${{ steps.bot-user.outputs.email }}
			          git-user-name: \${{ steps.bot-user.outputs.name }}

			name: Release

			on:
			  push:
			    branches:
			      - main
			",
			          {
			            "previously": [
			              "release.yml",
			            ],
			          },
			        ],
			      },
			    },
			    ".release-it.json": "{
				"git": {
					"commitMessage": "chore: release v\${version}",
					"pushArgs": ["--follow-tags", "--atomic"],
					"requireCommits": true
				},
				"github": { "release": true, "releaseName": "v\${version}" },
				"hooks": { "after:git:release": "npm publish" },
				"npm": { "publish": false, "skipChecks": true },
				"plugins": {
					"@release-it/conventional-changelog": {
						"infile": "CHANGELOG.md",
						"preset": "conventionalcommits"
					}
				}
			}
			",
			  },
			  "suggestions": [
			    "- add test-owner/test-repository and \`release.yaml\` as a Trusted Publisher on:
			   https://www.npmjs.com/package/test-repository/access",
			    "- if you use a bot GitHub App, run \`npx create-typescript-app --botAppId <app-id>\` so it can push release commits to main",
			  ],
			}
		`);
	});

	test("with props", () => {
		const creation = testBlock(blockReleaseIt, {
			options: optionsBase,
			props: {
				builders: [
					{
						order: 1,
						run: "one",
					},
					{
						order: 0,
						run: "zero",
					},
					{
						order: 2,
						run: "two",
					},
				],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "extensions": [
			    {
			      "block": "[Block CSpell]",
			      "props": {
			        "words": [
			          "apexskier",
			        ],
			      },
			    },
			    {
			      "block": "[Block Package JSON]",
			      "props": {
			        "properties": {
			          "devDependencies": {
			            "@release-it/conventional-changelog": "0.0.0-mock",
			            "release-it": "0.0.0-mock",
			          },
			          "scripts": {
			            "should-semantic-release": undefined,
			          },
			        },
			      },
			    },
			    {
			      "block": "[Block README.md]",
			      "props": {
			        "badges": [
			          {
			            "alt": "📦 npm version",
			            "href": "http://npmjs.com/package/test-repository",
			            "src": "https://img.shields.io/npm/v/test-repository?color=21bb42&label=%F0%9F%93%A6%20npm",
			          },
			        ],
			      },
			    },
			    {
			      "block": "[Block Repository Secrets]",
			      "props": {
			        "secrets": [
			          {
			            "description": "a private key for a GitHub App with Contents write permissions, plus Pull requests and Workflows if you have a cta.yaml",
			            "name": "BOT_PRIVATE_KEY",
			          },
			        ],
			        "variables": [
			          {
			            "description": "the Client ID of that GitHub App",
			            "name": "BOT_CLIENT_ID",
			          },
			        ],
			      },
			    },
			  ],
			  "files": {
			    ".github": {
			      "workflows": {
			        "post-release.yaml": [
			          "jobs:
			  post_release:
			    permissions:
			      issues: write
			      pull-requests: write
			    runs-on: ubuntu-latest
			    steps:
			      - env:
			          TAG_NAME: \${{ github.event.release.tag_name }}
			        run: echo "npm_version=\${TAG_NAME#v}" >> "$GITHUB_ENV"
			      - uses: apexskier/github-release-commenter@v1
			        with:
			          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
			          comment-template: |
			              :tada: This is included in version {release_link} :tada:

			              The release is available on:

			              * [GitHub releases](https://github.com/test-owner/test-repository/releases/tag/{release_tag})
			              * [npm package (@latest dist-tag)](https://www.npmjs.com/package/test-repository/v/\${{ env.npm_version }})

			              Cheers! 📦🚀

			name: Post Release

			on:
			  release:
			    types:
			      - published
			",
			          {
			            "previously": [
			              "post-release.yml",
			            ],
			          },
			        ],
			        "release.yaml": [
			          "concurrency:
			  group: \${{ github.workflow }}

			jobs:
			  release:
			    permissions:
			      contents: read
			      id-token: write
			    runs-on: ubuntu-latest
			    steps:
			      - id: app-token
			        if: vars.BOT_CLIENT_ID != ''
			        uses: actions/create-github-app-token@v3.4.0
			        with:
			          client-id: \${{ vars.BOT_CLIENT_ID }}
			          permission-contents: write
			          private-key: \${{ secrets.BOT_PRIVATE_KEY }}
			      - env:
			          APP_SLUG: \${{ steps.app-token.outputs.app-slug }}
			          GH_TOKEN: \${{ steps.app-token.outputs.token }}
			        id: bot-user
			        if: steps.app-token.outcome == 'success'
			        run: |-
			          if user_id="$(gh api "/users/\${APP_SLUG}[bot]" --jq .id)"; then
			            echo "email=\${user_id}+\${APP_SLUG}[bot]@users.noreply.github.com" >> "$GITHUB_OUTPUT"
			            echo "name=\${APP_SLUG}[bot]" >> "$GITHUB_OUTPUT"
			          else
			            echo "::warning::Could not look up \${APP_SLUG}[bot], so release commits will be authored by \${GITHUB_ACTOR}."
			          fi
			      - uses: actions/checkout@v7
			        with:
			          fetch-depth: 0
			          persist-credentials: true
			          ref: main
			          token: \${{ steps.app-token.outputs.token || secrets.ACCESS_TOKEN }}
			      - uses: ./.github/actions/prepare
			      - run: zero
			      - run: one
			      - run: two
			      - env:
			          GITHUB_TOKEN: \${{ steps.app-token.outputs.token || secrets.ACCESS_TOKEN }}
			        uses: JoshuaKGoldberg/release-it-action@v0.6.4
			        with:
			          git-user-email: \${{ steps.bot-user.outputs.email }}
			          git-user-name: \${{ steps.bot-user.outputs.name }}

			name: Release

			on:
			  push:
			    branches:
			      - main
			",
			          {
			            "previously": [
			              "release.yml",
			            ],
			          },
			        ],
			      },
			    },
			    ".release-it.json": "{
				"git": {
					"commitMessage": "chore: release v\${version}",
					"pushArgs": ["--follow-tags", "--atomic"],
					"requireCommits": true
				},
				"github": { "release": true, "releaseName": "v\${version}" },
				"hooks": { "after:git:release": "npm publish" },
				"npm": { "publish": false, "skipChecks": true },
				"plugins": {
					"@release-it/conventional-changelog": {
						"infile": "CHANGELOG.md",
						"preset": "conventionalcommits"
					}
				}
			}
			",
			  },
			  "suggestions": [
			    "- add test-owner/test-repository and \`release.yaml\` as a Trusted Publisher on:
			   https://www.npmjs.com/package/test-repository/access",
			    "- if you use a bot GitHub App, run \`npx create-typescript-app --botAppId <app-id>\` so it can push release commits to main",
			  ],
			}
		`);
	});

	test("marks its workflows as previously .yml files", () => {
		const creation = testBlock(blockReleaseIt, { options: optionsBase });

		expect(creation.files?.[".github"]).toMatchObject({
			workflows: {
				"post-release.yaml": [
					expect.any(String),
					{ previously: ["post-release.yml"] },
				],
				"release.yaml": [expect.any(String), { previously: ["release.yml"] }],
			},
		});
	});

	test("with git props", () => {
		const creation = testBlock(blockReleaseIt, {
			options: optionsBase,
			props: {
				git: {
					getLatestTagFromAllRefs: true,
					requireCommits: false,
				},
			},
		});

		expect(
			JSON.parse(
				(creation.files?.[".release-it.json"] as string | undefined) ?? "",
			),
		).toMatchObject({
			git: {
				commitMessage: "chore: release v${version}",
				getLatestTagFromAllRefs: true,
				pushArgs: ["--follow-tags", "--atomic"],
				requireCommits: true,
			},
		});
	});

	test("with an uppercase options.repository", () => {
		const creation = testBlock(blockReleaseIt, {
			options: {
				...optionsBase,
				repository: "TestRepository",
			},
		});
		const output = JSON.stringify(creation);

		expect(output).toContain("http://npmjs.com/package/testrepository");
		expect(output).toContain("https://img.shields.io/npm/v/testrepository?");
		expect(output).toContain("https://www.npmjs.com/package/testrepository/v/");
		expect(output).toContain(
			"https://www.npmjs.com/package/testrepository/access",
		);
		expect(output).toContain(
			"https://github.com/test-owner/TestRepository/releases",
		);
	});

	test("without options.repository", () => {
		const creation = testBlock(blockReleaseIt, {
			options: {
				...optionsBase,
				repository: undefined as unknown as string,
			},
		});

		expect(Object.keys(creation.files ?? {})).toEqual([
			".github",
			".release-it.json",
		]);
	});

	test.each([
		["a rulesetId option without rulesetBypassActors", { rulesetId: "1234" }],
		["a botAppId option", { botAppId: "123", rulesetBypassActors: [] }],
		[
			"an Integration bypass actor",
			{
				rulesetBypassActors: [
					{ actor_id: 123, actor_type: "Integration", bypass_mode: "always" },
				],
			},
		],
	])("without a botAppId suggestion with %s", (_, options) => {
		const creation = testBlock(blockReleaseIt, {
			options: { ...optionsBase, ...options },
		});

		expect(creation.suggestions).toHaveLength(1);
	});

	test("with a botAppId suggestion when rulesetBypassActors has no Integration", () => {
		const creation = testBlock(blockReleaseIt, {
			options: {
				...optionsBase,
				rulesetBypassActors: [
					{ actor_id: 5, actor_type: "RepositoryRole", bypass_mode: "always" },
				],
			},
		});

		expect(creation.suggestions?.at(-1)).toBe(
			"- if you use a bot GitHub App, run `npx create-typescript-app --botAppId <app-id>` so it can push release commits to main",
		);
	});

	describe("intake", () => {
		it("returns undefined when .release-it.json does not exist", () => {
			const actual = testIntake(blockReleaseIt, {
				files: {},
			});

			expect(actual).toBeUndefined();
		});

		it("returns undefined when .release-it.json has no git options", () => {
			const actual = testIntake(blockReleaseIt, {
				files: {
					".release-it.json": [JSON.stringify({ npm: { publish: false } })],
				},
			});

			expect(actual).toBeUndefined();
		});

		it("returns undefined when .release-it.json only has git options the block sets", () => {
			const actual = testIntake(blockReleaseIt, {
				files: {
					".release-it.json": [
						JSON.stringify({
							git: {
								commitMessage: "chore: release v${version}",
								pushArgs: ["--atomic", "--follow-tags"],
								requireCommits: true,
							},
						}),
					],
				},
			});

			expect(actual).toBeUndefined();
		});

		it("returns other git options when .release-it.json has them", () => {
			const actual = testIntake(blockReleaseIt, {
				files: {
					".release-it.json": [
						JSON.stringify({
							git: {
								commitMessage: "chore: release v${version}",
								getLatestTagFromAllRefs: true,
								requireCommits: true,
							},
						}),
					],
				},
			});

			expect(actual).toEqual({ git: { getLatestTagFromAllRefs: true } });
		});
	});
});

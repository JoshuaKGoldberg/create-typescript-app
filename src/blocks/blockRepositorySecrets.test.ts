import { testBlock } from "bingo-stratum-testers";
import { describe, expect, test } from "vitest";

import { blockRepositorySecrets } from "./blockRepositorySecrets.ts";
import { optionsBase } from "./options.fakes.ts";

describe(blockRepositorySecrets, () => {
	test("without props", () => {
		const creation = testBlock(blockRepositorySecrets, {
			options: optionsBase,
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "suggestions": undefined,
			}
		`);
	});

	test("with props", () => {
		const creation = testBlock(blockRepositorySecrets, {
			options: optionsBase,
			props: {
				secrets: [
					{
						description: "Secret description a.",
						name: "Secret Name A",
					},
					{
						description: "Secret description b.",
						name: "Secret Name B",
					},
				],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "suggestions": [
			    "- populate the secrets on https://github.com/test-owner/test-repository/settings/secrets/actions:
			   - Secret Name A (Secret description a.)
			   - Secret Name B (Secret description b.)",
			  ],
			}
		`);
	});

	test("with variables", () => {
		const creation = testBlock(blockRepositorySecrets, {
			options: optionsBase,
			props: {
				variables: [
					{
						description: "Variable description a.",
						name: "Variable Name A",
					},
				],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "suggestions": [
			    "- populate the variable on https://github.com/test-owner/test-repository/settings/variables/actions:
			   - Variable Name A (Variable description a.)",
			  ],
			}
		`);
	});

	test("with secrets and variables", () => {
		const creation = testBlock(blockRepositorySecrets, {
			options: optionsBase,
			props: {
				secrets: [
					{
						description: "Secret description a.",
						name: "Secret Name A",
					},
				],
				variables: [
					{
						description: "Variable description a.",
						name: "Variable Name A",
					},
				],
			},
		});

		expect(creation).toMatchInlineSnapshot(`
			{
			  "suggestions": [
			    "- populate the secret on https://github.com/test-owner/test-repository/settings/secrets/actions:
			   - Secret Name A (Secret description a.)",
			    "- populate the variable on https://github.com/test-owner/test-repository/settings/variables/actions:
			   - Variable Name A (Variable description a.)",
			  ],
			}
		`);
	});
});

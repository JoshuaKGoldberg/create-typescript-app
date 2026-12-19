import { z } from "zod";

import { base } from "../base.ts";
import { getInstallationSuggestions } from "./getInstallationSuggestions.ts";

const zNamedValues = z
	.array(
		z.object({
			description: z.string(),
			name: z.string(),
		}),
	)
	.default([]);

export const blockRepositorySecrets = base.createBlock({
	about: {
		name: "Repository Secrets",
	},
	produce({ options, props }) {
		const settingsUrl = `https://github.com/${options.owner}/${options.repository}/settings`;
		const suggestions = [
			...(getInstallationSuggestions(
				"populate the secret",
				props.secrets.map((secret) => `${secret.name} (${secret.description})`),
				`${settingsUrl}/secrets/actions`,
			) ?? []),
			...(getInstallationSuggestions(
				"populate the variable",
				props.variables.map(
					(variable) => `${variable.name} (${variable.description})`,
				),
				`${settingsUrl}/variables/actions`,
			) ?? []),
		];

		return {
			suggestions: suggestions.length ? suggestions : undefined,
		};
	},
	props: {
		secrets: zNamedValues,
		variables: zNamedValues,
	},
});

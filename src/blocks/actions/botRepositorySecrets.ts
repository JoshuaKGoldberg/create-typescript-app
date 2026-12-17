export const botRepositorySecrets = {
	secrets: [
		{
			description:
				"a private key for a GitHub App with Contents write permissions, plus Pull requests and Workflows if you have a cta.yaml",
			name: "BOT_PRIVATE_KEY",
		},
	],
	variables: [
		{
			description: "the Client ID of that GitHub App",
			name: "BOT_CLIENT_ID",
		},
	],
};

import { WorkflowsVersions } from "../../schemas.ts";
import { resolveUses } from "./resolveUses.ts";

export const appTokenOrAccessToken =
	"${{ steps.app-token.outputs.token || secrets.ACCESS_TOKEN }}";

export function createAppTokenStep(
	permissions: ("contents" | "pull-requests" | "workflows")[],
	workflowsVersions: undefined | WorkflowsVersions,
	condition?: string,
) {
	return {
		id: "app-token",
		if: [condition, "vars.BOT_CLIENT_ID != ''"].filter(Boolean).join(" && "),
		uses: resolveUses(
			"actions/create-github-app-token",
			"v3.4.0",
			workflowsVersions,
			"f418cff399f7aef4c2f0ad47e25ca7a6abbdd6fc",
		),
		with: {
			"client-id": "${{ vars.BOT_CLIENT_ID }}",
			...Object.fromEntries(
				permissions.map((permission) => [`permission-${permission}`, "write"]),
			),
			"private-key": "${{ secrets.BOT_PRIVATE_KEY }}",
		},
	};
}

export function createBotUserStep() {
	return {
		env: {
			APP_SLUG: "${{ steps.app-token.outputs.app-slug }}",
			GH_TOKEN: "${{ github.token }}",
		},
		id: "bot-user",
		if: "steps.app-token.outcome == 'success'",
		run: [
			'if user_id="$(gh api "/users/${APP_SLUG}[bot]" --jq .id)"; then',
			'  echo "email=${user_id}+${APP_SLUG}[bot]@users.noreply.github.com" >> "$GITHUB_OUTPUT"',
			'  echo "name=${APP_SLUG}[bot]" >> "$GITHUB_OUTPUT"',
			"else",
			'  echo "::warning::Could not look up ${APP_SLUG}[bot], so release commits will be authored by ${GITHUB_ACTOR}."',
			"fi",
		].join("\n"),
	};
}

import { WorkflowsVersions } from "../../schemas.ts";
import { resolveUses } from "./resolveUses.ts";

export const appTokenOrAccessToken =
	"${{ steps.app-token.outputs.token || secrets.ACCESS_TOKEN }}";

export const appTokenCondition = "vars.BOT_CLIENT_ID != ''";

export function createAppTokenStep(
	condition: string,
	permissions: string[],
	workflowsVersions: undefined | WorkflowsVersions,
) {
	return {
		id: "app-token",
		if: condition,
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

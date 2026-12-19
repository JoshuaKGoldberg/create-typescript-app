import { WorkflowsVersions } from "../../schemas.ts";
import { resolveUses } from "./resolveUses.ts";

export const appTokenOrAccessToken =
	"${{ steps.app-token.outputs.token || secrets.ACCESS_TOKEN }}";

export function createAppTokenStep(
	permissions: string[],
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

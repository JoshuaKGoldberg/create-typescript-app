import { TakeInput } from "bingo";

import { inputFromOctokit } from "../inputs/inputFromOctokit.ts";

interface BypassActor {
	actor_id: null | number;
	actor_type: string;
}

export async function readBotAppId(
	take: TakeInput,
	getOwner: () => Promise<string | undefined>,
	getRepository: () => Promise<string | undefined>,
	getRulesetId: () => Promise<string | undefined>,
) {
	const rulesetId = await getRulesetId();
	if (!rulesetId) {
		return undefined;
	}

	const ruleset = (await take(inputFromOctokit, {
		endpoint: "GET /repos/{owner}/{repo}/rulesets/{ruleset_id}",
		options: {
			owner: await getOwner(),
			repo: await getRepository(),
			ruleset_id: rulesetId,
		},
	})) as undefined | { bypass_actors?: BypassActor[] };

	const actorId = ruleset?.bypass_actors?.find(
		(actor) => actor.actor_type === "Integration",
	)?.actor_id;

	return actorId ? String(actorId) : undefined;
}

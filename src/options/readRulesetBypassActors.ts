import { TakeInput } from "bingo";

import { inputFromOctokit } from "../inputs/inputFromOctokit.ts";
import { RulesetBypassActor } from "../schemas.ts";

export async function readRulesetBypassActors(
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
	})) as
		| undefined
		| {
				bypass_actors?: (Omit<RulesetBypassActor, "actor_id"> & {
					actor_id?: null | number;
				})[];
		  };

	return ruleset?.bypass_actors?.map(
		({ actor_id, actor_type, bypass_mode }) => ({
			actor_id: actor_id ?? null,
			actor_type,
			bypass_mode,
		}),
	);
}

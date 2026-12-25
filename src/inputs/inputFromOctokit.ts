import { createInput } from "bingo";
import { z } from "zod";

export const inputFromOctokit = createInput({
	props: {
		endpoint: z.string(),
		options: z.record(z.string(), z.unknown()).optional(),
	},
	// TODO: Strongly type this, then push it upstream to Bingo
	// https://github.com/JoshuaKGoldberg/bingo/issues/296
	async produce({ fetchers, props }): Promise<unknown> {
		if (!fetchers.octokit) {
			return undefined;
		}

		try {
			const response = await fetchers.octokit.request(props.endpoint, {
				headers: {
					"X-GitHub-Api-Version": "2022-11-28",
				},
				request: { retries: 0 },
				...props.options,
			});

			return response.data;
		} catch {
			return undefined;
		}
	},
});

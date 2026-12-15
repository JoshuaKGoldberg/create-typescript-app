import { createInput } from "bingo";
import { z } from "zod";

export const inputFromDirectory = createInput({
	async produce({ fs, props }) {
		return await fs.readDirectory(props.directoryPath);
	},
	props: {
		directoryPath: z.string(),
	},
});

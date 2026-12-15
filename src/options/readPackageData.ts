import { TakeInput } from "bingo";
import { inputFromFileJson } from "input-from-file-json";

import { PartialPackageData } from "../types.ts";
import { swallowError } from "../utils/swallowError.ts";

export async function readPackageData(
	take: TakeInput,
): Promise<PartialPackageData> {
	return (
		swallowError(
			await take(inputFromFileJson, {
				filePath: "./package.json",
			}),
		) || {}
	);
}

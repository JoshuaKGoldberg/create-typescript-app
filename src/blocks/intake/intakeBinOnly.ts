import { IntakeDirectory } from "bingo-fs";
import * as path from "node:path";

import { intakeFile } from "./intakeFile.ts";
import { intakeFileAsJson } from "./intakeFileAsJson.ts";

/**
 * Retrieves the bin file paths of a package that only has bins: no
 * package.json exports or main, and no src/index.ts to build them from.
 */
export function intakeBinOnly(files: IntakeDirectory) {
	const packageData = intakeFileAsJson(files, ["package.json"]);
	if (
		!packageData ||
		packageData.exports !== undefined ||
		packageData.main !== undefined ||
		intakeFile(files, ["src", "index.ts"])
	) {
		return undefined;
	}

	const bin = packageData.bin;
	const bins = (
		typeof bin === "string"
			? [bin]
			: bin && typeof bin === "object"
				? Object.values(bin)
				: []
	)
		.filter((filePath) => typeof filePath === "string")
		.map((filePath) => path.posix.normalize(filePath));

	return bins.length ? bins : undefined;
}

import { IntakeDirectory } from "bingo-fs";
import * as path from "node:path";

import { intakeBinOnly } from "./intakeBinOnly.ts";
import { intakeFileAsJson } from "./intakeFileAsJson.ts";
import { intakeFileDefineConfig } from "./intakeFileDefineConfig.ts";

export function intakeFileTSDown(
	files: IntakeDirectory,
): Record<string, unknown> | undefined {
	const rawData =
		intakeFileDefineConfig(files, [
			["tsdown.config.ts", "tsdown.config.mts"],
		]) ?? intakeFileDefineConfig(files, ["tsup.config.ts"]);

	return (
		rawData && {
			...rawData,
			fixedExtension:
				rawData.fixedExtension ??
				(isEsmOnly(rawData.format) && hasJsEntryPoint(files, rawData.outDir)
					? false
					: undefined),
		}
	);
}

function hasJsEntryPoint(files: IntakeDirectory, outDir: unknown) {
	const packageData = intakeFileAsJson(files, ["package.json"]);
	const exports = packageData?.exports;
	const entryPoint =
		typeof exports === "string"
			? exports
			: ((exports as Record<string, unknown> | undefined)?.["."] ??
				packageData?.main);

	if (entryPoint !== undefined) {
		return typeof entryPoint === "string" && entryPoint.endsWith(".js");
	}

	// Packages with only bins are entered through their built bin files
	const outputRoot = path.posix.normalize(
		typeof outDir === "string" ? outDir.replace(/\/$/u, "") : "dist",
	);
	const builtBins = intakeBinOnly(files)?.filter((bin) =>
		bin.startsWith(`${outputRoot}/`),
	);

	return builtBins?.length
		? builtBins.some((bin) => bin.endsWith(".js"))
		: true;
}

function isEsmOnly(format: unknown) {
	return format === undefined || format === "esm";
}

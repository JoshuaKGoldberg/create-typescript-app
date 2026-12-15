import { minimatch } from "minimatch";

import { matchesAnyPathPattern } from "./matchesAnyPathPattern.ts";

export interface AllowDefaultProjectSettings {
	bins: string[];
	ignores: string[];
	scriptFiles: string;
	tsconfig: TSConfigFiles;
}

export interface TSConfigFiles {
	allowJs?: boolean;
	exclude: string[];
	include: string[];
}

const configExtensions = ["cjs", "cts", "js", "jsx", "mjs", "mts", "ts", "tsx"];

/**
 * Finds the linted files that need to be in typescript-eslint's allowDefaultProject.
 * Files already in the tsconfig.json can't also be default project files.
 */
export function getAllowDefaultProject({
	bins,
	ignores,
	scriptFiles,
	tsconfig,
}: AllowDefaultProjectSettings) {
	return Array.from(
		new Set([
			...getConfigFileGlobs(scriptFiles, tsconfig),
			...bins.filter(
				(bin) =>
					!matchesAnyPathPattern(bin, ignores) && !isInTSConfig(bin, tsconfig),
			),
		]),
	).sort();
}

function getConfigFileGlobs(scriptFiles: string, tsconfig: TSConfigFiles) {
	const suffixes = configExtensions
		.filter((extension) => minimatch(`any.config.${extension}`, scriptFiles))
		.flatMap((extension) => [extension, `*.${extension}`]);

	// Suffixes such as "ts" with at least some config files in the tsconfig.json,
	// along with globs for any other config files that aren't
	const suffixesInTSConfig = new Map<string, string[]>();

	for (const suffix of suffixes) {
		const names = getNamesOutsideTSConfig(suffix, tsconfig);
		if (!names.includes("*")) {
			suffixesInTSConfig.set(
				suffix,
				names.map((name) => `${name}.config.${suffix}`),
			);
		}
	}

	if (!suffixesInTSConfig.size) {
		return ["*.config.*s"];
	}

	return [
		...(suffixesInTSConfig.size === suffixes.length
			? []
			: [`*.config.!(${Array.from(suffixesInTSConfig.keys()).join("|")})`]),
		...Array.from(suffixesInTSConfig.values()).flat(),
	];
}

/**
 * Finds name globs, such as "*" or "vitest", from a tsconfig.json field's entries
 * that match root-level config files with a suffix.
 */
function getConfigNames(
	suffix: string,
	patterns: string[],
	tsconfigField: "exclude" | "include",
) {
	const exampleSuffix = suffix.replace("*", "__any__");
	const exampleFile = `__any__.config.${exampleSuffix}`;

	if (matchesAnyPathPattern(exampleFile, patterns, tsconfigField)) {
		return ["*"];
	}

	return patterns.flatMap((pattern) => {
		const match = /^(?:\.\/|\*\*\/)?([^!/][^/]*)\.config\.([^/]+)$/.exec(
			pattern,
		);

		return match && minimatch(exampleSuffix, match[2], { nobrace: true })
			? [match[1]]
			: [];
	});
}

function getNamesOutsideTSConfig(
	suffix: string,
	{ allowJs, exclude, include }: TSConfigFiles,
) {
	const included = isTSConfigFile(suffix, allowJs)
		? getConfigNames(suffix, include, "include")
		: [];
	const excluded = getConfigNames(suffix, exclude, "exclude");

	if (!included.length || excluded.includes("*")) {
		return ["*"];
	}

	return included.includes("*")
		? excluded
		: // The @() prevents minimatch from treating a leading ! as negating the glob
			[`@(!(${included.join("|")}))`, ...excluded];
}

function isInTSConfig(
	filePath: string,
	{ allowJs, exclude, include }: TSConfigFiles,
) {
	return (
		isTSConfigFile(filePath, allowJs) &&
		matchesAnyPathPattern(filePath, include, "include") &&
		!matchesAnyPathPattern(filePath, exclude, "exclude")
	);
}

function isTSConfigFile(filePath: string, allowJs = false) {
	return (
		allowJs ? /(?:^|\.)(?:[cm]?[jt]s|[jt]sx)$/ : /(?:^|\.)(?:[cm]?ts|tsx)$/
	).test(filePath);
}

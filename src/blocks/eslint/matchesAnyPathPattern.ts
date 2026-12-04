import { minimatch } from "minimatch";

/**
 * Checks whether a file path is matched by any of a list of path patterns,
 * such as ESLint ignores or tsconfig.json `include` entries.
 * A pattern without wildcards may also refer to a directory containing the file.
 */
export function matchesAnyPathPattern(filePath: string, patterns: string[]) {
	return patterns.some((pattern) => {
		if (pattern.startsWith("!")) {
			return false;
		}

		const normalized = pattern.replace(/^\.(?:\/|$)/, "").replace(/\/+$/, "");

		return [normalized || "**", `${normalized}/**`].some((glob) =>
			minimatch(filePath, glob, { dot: true }),
		);
	});
}

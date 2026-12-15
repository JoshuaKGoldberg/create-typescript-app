import { minimatch } from "minimatch";

/**
 * Checks whether a file path is matched by any of a list of path patterns,
 * either ESLint ignores or a tsconfig.json field's entries.
 * A pattern may also refer to a directory containing the file.
 */
export function matchesAnyPathPattern(
	filePath: string,
	patterns: string[],
	tsconfigField?: "exclude" | "include",
) {
	return patterns.some((pattern) => {
		if (pattern.startsWith("!")) {
			return false;
		}

		const normalized = pattern.replace(/^\.(?:\/|$)/, "").replace(/\/+$/, "");
		const globs = [normalized || "**"];

		// TypeScript only expands include entries to directories if they look like one
		if (tsconfigField !== "include" || !/[*.?][^/]*$/.test(normalized)) {
			globs.push(`${normalized}/**`);
		}

		return globs.some((glob) =>
			minimatch(filePath, glob, {
				dot: true,
				nobrace: tsconfigField !== undefined,
			}),
		);
	});
}

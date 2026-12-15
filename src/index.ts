import { template } from "./template.ts";

export { template };

/**
 * Configuration object created by {@link createConfig}, to be default-exported
 * from a `create-typescript-app.config.*` file.
 * @see {@link https://github.com/JoshuaKGoldberg/create-typescript-app/blob/main/docs/Configuration%20Files.md}
 */
// This is an interface, not a type alias, so that TypeScript can name the
// inferred type of `createConfig(...)` in users' declaration files.
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface CreateTypeScriptAppConfig extends ReturnType<
	typeof template.createConfig
> {}

/**
 * Settings to pass to {@link createConfig}.
 */
export type CreateTypeScriptAppConfigSettings = Parameters<
	typeof template.createConfig
>[0];

/**
 * Creates a configuration object to be default-exported from a
 * `create-typescript-app.config.*` file.
 * @see {@link https://github.com/JoshuaKGoldberg/create-typescript-app/blob/main/docs/Configuration%20Files.md}
 */
export const createConfig: (
	settings?: CreateTypeScriptAppConfigSettings,
) => CreateTypeScriptAppConfig = template.createConfig;

export * from "./base.ts";
export * from "./blocks/index.ts";
export * from "./presets/index.ts";

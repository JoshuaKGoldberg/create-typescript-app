# CLI

`create-typescript-app` supports all the flags supported by [Bingo CLI](https://www.create.bingo/cli)s.
It also provides a collection of custom flags per [Bingo CLI > Template Flags](https://www.create.bingo/cli#template-flags).

```shell
npx create-typescript-app
```

## Remote Repositories

By default, `npx create-typescript-app` creates only a local Git repository.
It will not send network requests to create a repository on GitHub.

However, if you have an `origin` remote on GitHub, `create-typescript-app` will synchronize the local repository with it.
That includes pushing the latest commits, setting repository labels, updating repository settings such as allowed merge strategies.

A `--remote` CLI flag exists as a convenience to create a remote repository on GitHub:

```shell
npx create-typescript-app --remote
```

You can run with `--remote` when creating a new repository or transitioning an existing local Git repository.

## Required Flags

These options can only be inferred when running on an existing repository.
Each will be prompted for when creating a new repository if not explicitly provided:

| Flag            | Description                                    |
| --------------- | ---------------------------------------------- |
| `--description` | 'Sentence case.' description of the repository |
| `--directory`   | which directory and repository name to use     |
| `--preset`      | starting set of tooling to use                 |

`npx create-typescript-app` provides three `--preset` options:

1. **Minimal**: Just bare starter tooling: building, formatting, linting, and type checking.
2. **Common**: Bare starters plus testing and automation for all-contributors and releases.
3. **Everything**: The most comprehensive tooling imaginable: sorting, spellchecking, and more!

For example, to create a new repository with the _Everything_ preset and prompt for `description` and `directory`:

```shell
npx create-typescript-app --preset everything
```

Pre-populating all required base options:

```shell
npx create-typescript-app --directory my-app --description "My app! 💖" --preset everything
```

See [Bingo > Stratum > Concepts > Templates > `--preset`](https://www.create.bingo/engines/stratum/concepts/templates#--preset) for more details on presets.

## Optional Flags

The following flags may be provided on the CLI to customize their values.
Each defaults to a value based on the running system, including an repository if transitioning one.

| Flag                | Type       | Description                                                                                                                                                            | Default                                                                                        |
| ------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `--access`          | `string`   | Which [`npm publish --access`](https://docs.npmjs.com/cli/commands/npm-publish#access) to release npm packages with                                                    | `"public"`                                                                                     |
| `--author`          | `string`   | Username on npm to publish packages under                                                                                                                              | An existing npm author, or the currently logged in npm user, or `owner.toLowerCase()`          |
| `--bin`             | `string`   | Value to set in `package.json`'s `"bin"` property, per [FAQs > How can I use `bin`?](./FAQs.md#how-can-i-use-bin)                                                      | _(none)_                                                                                       |
| `--botAppId`        | `string`   | Numeric App ID (not Client ID) of a GitHub App allowed to push release commits past the `main` branch ruleset, per [Setup > Bot GitHub App](./Setup.md#bot-github-app) | _(none)_                                                                                       |
| `--bundle`          | `boolean`  | Whether to bundle build output into a single file, per [FAQs > How can I bundle build output?](./FAQs.md#how-can-i-bundle-build-output)                                | Whether an existing `tsdown.config.ts` or `vite.config.ts` bundles output, or `false`          |
| `--codecovToken`    | `boolean`  | Whether to send a `CODECOV_TOKEN` repository secret to Codecov in CI                                                                                                   | Whether an existing `ci.yml` passes `CODECOV_TOKEN` to `codecov/codecov-action`, or `false`    |
| `--email`           | `string`   | Email address to be listed as the point of contact in docs and packages (e.g. `example@joshuakgoldberg.com`)                                                           | Yours from `gh`, `git config`, or `npm whoami`                                                 |
| `--emoji`           | `string`   | decorative emoji to use in descriptions and docs                                                                                                                       | The last emoji from `description`, or `"💖"`                                                   |
| `--funding`         | `string`   | GitHub organization or username to mention in `funding.yaml`                                                                                                           | The same as `owner`                                                                            |
| `--keywords`        | `string[]` | Any number of keywords to include in `package.json`                                                                                                                    | _(none)_                                                                                       |
| `--owner`           | `string`   | Organization or user owning the repository                                                                                                                             | Yours from `gh` or `git config`                                                                |
| `--pnpm`            | `string`   | pnpm version for `package.json`'s `packageManager` field                                                                                                               | Existing value in `package.json` if it exists                                                  |
| `--repo-visibility` | `string`   | Who can see the repository on GitHub when creating it with `--remote`: `"public"`, `"private"`, or `"internal"`                                                        | The visibility of an existing GitHub repository, or `"public"`                                 |
| `--repository`      | `string`   | Name for the new repository                                                                                                                                            | The same as `--directory`                                                                      |
| `--title`           | `string`   | 'Title Case' title for the repository                                                                                                                                  | Title-cased `repository`                                                                       |
| `--type`            | `string`   | package.json modules type                                                                                                                                              | Existing value in `package.json` if it exists, or `"module"`                                   |
| `--version`         | `string`   | package version to publish as and store in `package.json`                                                                                                              | Existing value in `package.json` if it exists, or `"0.0.0"`                                    |
| `--words`           | `string[]` | additional words to add to the CSpell dictionary                                                                                                                       | Existing `words` in a `cspell.json` file if it exists, and any new words in from other options |

For example, customizing the npm author and funding source to different values than what would be inferred:

```shell
npx create-typescript-app --author my-npm-username --funding MyGitHubOrganization
```

Array flags can be specified as multiple times.
For example, customizing keywords to two:

```shell
npx create-typescript-app --keywords eslint --keywords typescript
```

## Block Exclusion Flags

Per [Bingo > Stratum > Concepts > Templates > Exclusion Options](https://www.create.bingo/engines/stratum/concepts/templates#exclusion-options), individual "Blocks" of tooling may be excluded from running.
Each Block may be excluded with a CLI flag whose name matches `--exclude-*`.

For example, initializing with all tooling except for Renovate:

```shell
npx create-typescript-app --exclude-renovate
```

See [Blocks.md](./Blocks.md) for the list of blocks, which presets contain them, and their corresponding `--exclude-*` flags.

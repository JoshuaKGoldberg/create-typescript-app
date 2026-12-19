# Setup Mode

You can run `npx create-typescript-app` in your terminal to interactively create a new repository:

```shell
npx create-typescript-app
```

The setup script will by default:

1. Prompt you for a directory, which template preset to run with, and some starting information
2. Initialize new directory as a local Git repository
3. Copy the template's files to that directory
4. Create a new repository on GitHub and set it as the local repository's upstream
5. Configure relevant settings on the GitHub repository

You'll then need to do some [manual setup](#app-and-token-permissions) for a bot app, GitHub apps, and npm publishing.
Your new repository will then be ready for development!
Hooray! 🥳

## App and Token Permissions

Some tooling needs a bot app, GitHub apps, and npm settings that `create-typescript-app` can't set up for you.

### Bot GitHub App

The _CTA_ and _Release_ workflows push commits, tags, and releases as a GitHub App that you create.
You only need it if you have a `cta.yaml` or `release.yaml` in `.github/workflows/`.
One app can be shared by all your repositories.

1. [Create a GitHub App](https://github.com/settings/apps/new) with:
   - **Webhook**: _Active_ turned off
   - **Repository permissions**:
     - **Contents**: Read and write, to push commits and tags and create GitHub releases
     - **Pull requests**: Read and write, only if you have a `cta.yaml`, for CTA to mark PRs as drafts
     - **Workflows**: Read and write, only if you have a `cta.yaml`, to push updated workflow files
     - If you add a `cta.yaml` later, give the app the Pull requests and Workflows permissions first, or the _CTA_ workflow fails
   - **Where can this GitHub App be installed?**: _Only on this account_, unless organizations will install it too
2. On the app's _General_ page, note its **App ID** and **Client ID**, then generate a private key, which downloads a `.pem` file
3. Install the app on the account or organization that owns the repository, for either _All repositories_ or just the ones that use it, including this one
4. Add both of these to the repository, either on its _Settings_ > _Secrets and variables_ > _Actions_ page or with `gh`:
   - A `BOT_PRIVATE_KEY` secret with the `.pem` file's contents: `gh secret set BOT_PRIVATE_KEY < path/to/key.pem`
   - A `BOT_CLIENT_ID` variable with the Client ID: `gh variable set BOT_CLIENT_ID --body <client-id>`
5. Run `npx create-typescript-app --botAppId <app-id>` in the repository, using the numeric App ID, so its `main` branch ruleset lets the app push release commits
   - Alternatively, add the app to the bypass list of the `main` ruleset on the repository's _Settings_ > _Rules_ > _Rulesets_ page
   - Later runs keep the ruleset's existing bypass list, so you don't need `--botAppId` again
   - If you replace the app, remove the old one from the ruleset's bypass list on the repository's _Settings_ > _Rules_ > _Rulesets_ page

Organizations can set `BOT_PRIVATE_KEY` and `BOT_CLIENT_ID` once as organization secrets and variables instead of per repository.

> [!WARNING]
> Anyone with the private key can act as the app on every repository it's installed on.
> Only store it in repositories you trust.

Repositories without a `BOT_CLIENT_ID` variable fall back to an `ACCESS_TOKEN` secret: a [fine-grained personal access token](https://github.com/settings/personal-access-tokens/new) with the same permissions, created by a repository admin so it can push to `main`.
If `BOT_CLIENT_ID` is set but `BOT_PRIVATE_KEY` isn't, the workflows fail instead of falling back.
That fallback will be removed in a future version.

### GitHub Apps

Install these apps on the repository:

- [All Contributors](https://github.com/apps/allcontributors), if you have a `contributors.yaml`: sends PRs to add contributors when the _Contributors_ workflow asks
- [Codecov](https://github.com/apps/codecov), if your `ci.yaml` uses `codecov/codecov-action`: reports test coverage
- [Renovate](https://github.com/apps/renovate), if you have a `.github/renovate.json`: sends PRs to update dependencies

Private repositories need `--codecovToken` and a `CODECOV_TOKEN` repository secret from Codecov's repository settings.

### npm

The _Release_ workflow publishes to npm with [trusted publishing](https://docs.npmjs.com/trusted-publishers).
npm only lets existing packages add trusted publishers.
If your package isn't on npm yet, run `pnpm build` and then `npm publish` to publish its first version by hand.
Then, on the package's npm settings page, add a GitHub Actions trusted publisher for your repository with the `release.yaml` workflow, and allow it to `npm publish`.

## Options

You can customize which pieces of tooling are provided and the options they're created with.
See [CLI.md](./CLI.md).

For example, skipping the _"This package was templated with..."_ block:

```shell
npx create-typescript-app --mode create --exclude-templated-with
```

See [Blocks.md](./Blocks.md) for details on the tooling pieces and which presets they're included in.

# Deploy with any CI

A docs-kit site builds to plain static files in `dist/`, so any static host can serve it and any CI service can build it. This page gives the recipe once, then the same recipe for four CI services. The docs-kit sites themselves use CircleCI and Cloudflare Workers.

## Prerequisites

- A site that builds locally, as in [Build a docs site](../01-getting-started/02-docs-site.md).
- The site repository on a Git host your CI service can read.
- For Cloudflare Workers: a Cloudflare account and an API token, described below.

The pipelines call `bunx docs-kit`, which needs `@farhnkrnapratma/docs-kit` in the site's `devDependencies`. The package is not on npm yet; until it is, replace `bunx docs-kit` with `bun <path>/packages/kit/src/cli.ts` after a step that clones docs-kit and runs `bun install` in it.

## The recipe

Every pipeline runs the same steps:

1. Check out the site repository.
2. Install Bun 1.5 or later, and Git.
3. `bun install --frozen-lockfile`
4. `bunx docs-kit lock` checks that `docs.lock.json` covers every source.
5. `bunx docs-kit build` fetches the locked commits and writes `dist/`. It fails on broken links, missing titles and duplicate addresses.
6. On `main` only: deploy `dist/`.

Step 5 needs network access to the repositories in `docs.config.ts`. It needs no token for public repositories; for private ones, give the CI job read access to them, for example with a deploy key or a Git credential helper, and set `url` on the source.

To publish newer docs, run `bunx docs-kit lock --update` locally or in a scheduled job, and commit the changed `docs.lock.json`. The commit triggers a normal build.

## Deploying to Cloudflare Workers

The sites deploy with the [Cloudflare CLI](https://www.npmjs.com/package/cf). Add `cloudflare.config.ts`:

```ts
import { defineConfig } from 'cf/config';

export default defineConfig({
    accountId: '<your account id>',
    worker: {
        name: 'example-docs',
        compatibilityDate: '2026-11-20',
        domains: ['docs.example.com']
    }
});
```

and deploy with:

```sh
npx -y cf@1.3.0 deploy dist
```

`cf` needs Node.js 22.18 or later and does not run under Bun, hence `npx`. In CI it reads two secrets from the environment:

| Variable | Value |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | A token limited to editing this Worker, with an expiry date |
| `CLOUDFLARE_ACCOUNT_ID` | Your account id |

Store them in the CI service's secret store, never in the repository, and give them only to the deploy job.

Any other static host works the same way: replace the deploy step with its upload command, pointed at `dist/`. A host that serves files as they are needs no extra setup; `dist/404.html` is the not-found page.

## CircleCI

`.circleci/config.yml`, with the secrets in a context named `cloudflare`:

```yaml
version: 2.1

executors:
    node:
        docker:
            - image: cimg/node:24.22

commands:
    setup-bun:
        steps:
            - run:
                  name: Install bun
                  command: |
                      curl -fsSL https://bun.sh/install | bash -s "bun-v1.5.0"
                      echo 'export PATH="$HOME/.bun/bin:$PATH"' >> "$BASH_ENV"

jobs:
    build:
        executor: node
        steps:
            - checkout
            - setup-bun
            - run: bun install --frozen-lockfile
            - run: bunx docs-kit lock
            - run: bunx docs-kit build
            - persist_to_workspace:
                  root: .
                  paths: [dist]
    deploy:
        executor: node
        steps:
            - checkout
            - attach_workspace:
                  at: .
            - run: npx -y cf@1.3.0 deploy dist

workflows:
    site:
        jobs:
            - build
            - deploy:
                  requires: [build]
                  context: cloudflare
                  filters:
                      branches:
                          only: main
```

## GitHub Actions

`.github/workflows/site.yml`, with the secrets under **Settings → Secrets and variables → Actions**:

```yaml
name: site

on:
    push:
        branches: [main]
    pull_request:

permissions:
    contents: read

jobs:
    build:
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v4
            - uses: oven-sh/setup-bun@v2
              with:
                  bun-version: 1.5.0
            - run: bun install --frozen-lockfile
            - run: bunx docs-kit lock
            - run: bunx docs-kit build
            - uses: actions/upload-artifact@v4
              with:
                  name: dist
                  path: dist

    deploy:
        if: github.ref == 'refs/heads/main' && github.event_name == 'push'
        needs: build
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v4
            - uses: actions/download-artifact@v4
              with:
                  name: dist
                  path: dist
            - uses: actions/setup-node@v4
              with:
                  node-version: 24
            - run: npx -y cf@1.3.0 deploy dist
              env:
                  CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
                  CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
```

## GitLab CI

`.gitlab-ci.yml`, with the secrets as masked, protected CI/CD variables:

```yaml
default:
    image: node:24

stages: [build, deploy]

build:
    stage: build
    script:
        - npm install -g bun@1.5.0
        - bun install --frozen-lockfile
        - bunx docs-kit lock
        - bunx docs-kit build
    artifacts:
        paths: [dist]

deploy:
    stage: deploy
    needs: [build]
    rules:
        - if: $CI_COMMIT_BRANCH == "main"
    script:
        - npx -y cf@1.3.0 deploy dist
```

## Woodpecker and Forgejo

`.woodpecker.yml`, with the secrets added to the repository as `cloudflare_api_token` and `cloudflare_account_id`:

```yaml
when:
    - event: [push, pull_request]

steps:
    - name: build
      image: node:24
      commands:
          - npm install -g bun@1.5.0
          - bun install --frozen-lockfile
          - bunx docs-kit lock
          - bunx docs-kit build

    - name: deploy
      image: node:24
      when:
          - event: push
            branch: main
      environment:
          CLOUDFLARE_API_TOKEN:
              from_secret: cloudflare_api_token
          CLOUDFLARE_ACCOUNT_ID:
              from_secret: cloudflare_account_id
      commands:
          - npx -y cf@1.3.0 deploy dist
```

Forgejo Actions reads the GitHub Actions workflow above unchanged, if your runner has an `ubuntu-latest` label.

## Checking pages in CI

Add the [axe check](05-accessibility.md#check-pages-with-axe) as a job after `build`, using the `mcr.microsoft.com/playwright` image that matches your `@playwright/test` version, and make `deploy` require it.

## Troubleshooting

| Message | Fix |
| --- | --- |
| `docs-kit: <name> is not locked: run docs-kit lock --update` | `docs.lock.json` was not committed, or is older than the config. Run `docs-kit lock --update` locally and commit it |
| `git clone ... failed` | The CI job cannot reach a source repository. Check its network access, and for a private repository the credentials and the source's `url` |
| `Authentication error` or `403` from `cf deploy` | The token is missing, expired, or lacks permission to edit the Worker. Check that the deploy job, and only that job, gets `CLOUDFLARE_API_TOKEN` |
| `cf` fails under Bun | `cf` needs Node.js 22.18 or later. Run it with `npx` in a Node image, as in the examples |

## Next steps

- [The command line](../03-reference/05-cli.md) reference.
- [Errors](../03-reference/06-errors.md), for every build message.

---

[Index](../README.md) · Previous: [Keep pages accessible](05-accessibility.md) · Next: [Reference](../03-reference/README.md)

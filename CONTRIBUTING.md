# Contributing

Everyone taking part in this project follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Setup

```sh
bun install          # also installs the git hooks
git flow config sync # activate the git-flow config in .gitflow
```

The repository uses [git-flow](https://git-flow.sh/): `feature/*` and `bugfix/*` branch from `develop`, releases merge into `main` and are tagged `v<version>`, which publishes the packages to npm.

## Checks

| Command | Runs |
| --- | --- |
| `bun run check` | Biome, then `svelte-check` |
| `bun run test` | The test suite, with the files in `tooling/` each in its own process because they mock modules |
| `bun run coverage` | The same, with coverage; it fails below `coverage.json` (99.999% of lines and functions) |
| `bun run format` | Biome's formatter |

CI also runs `reuse lint`, a TruffleHog secret scan, commitlint and the release gate tests (`bun test scripts/`).

## Releasing

Versions are zero-based: major is always 0, and versions are `0.y.z[-alpha|beta|rc.N]` (`0.y.z-alpha.N` → `-beta.N` → `-rc.N` → `0.y.z`). Each release moves exactly one step. A release tag must fall on a later calendar day (Asia/Jakarta) than the previous one, unless it is a hotfix: the tag message starts with `hotfix:` and the commit comes from a `hotfix/*` branch.

1. On a `release/X.Y.Z` branch, set `version` in every `packages/*/package.json` to `X.Y.Z`, run `bun install`, and move the `## [Unreleased]` entries of `CHANGELOG.md` under `## [X.Y.Z] - YYYY-MM-DD`, dated the day you tag. The changelog is written for people who use the packages, not copied from the commits.
2. Merge it into `main` and push the signed tag: `git tag -s vX.Y.Z -m "chore(release): X.Y.Z"`. `run release check vX.Y.Z` runs the same check locally first.
3. The `release-gate` job checks the tag against these rules and its signature against `KEYS`. Then CircleCI runs the checks, verifies that every package version matches the tag, publishes the packages to npm, and creates the GitHub release with that changelog section as its notes. Versions with a `-` are marked as pre-releases.

## Commits

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org) and are checked by commitlint in the `commit-msg` hook. Sign off every commit (`git commit -s`).

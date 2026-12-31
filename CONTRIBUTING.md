# Contributing

This project follows [Engineering Standards](https://github.com/bit-rec98/engineering-standards) v2.2.0 at tier T1, with the `main` + `development` branching model.

## Workflow

1. Branch from `development`: `feature/*`, `fix/*`, `chore/*`, `docs/*` or `refactor/*`. External contributors work from a fork.
2. Make one focused change, with tests, and update the README and changelog where needed.
3. Run `npm test`. There is nothing to install: the project has no dependencies, and should stay that way.
4. Open a pull request against `development`.

Commits and pull request titles use [Conventional Commits](https://www.conventionalcommits.org/), for example `feat(cli): add yaml output`.

## Protected branches

| Branch | Purpose | Merge method |
| --- | --- | --- |
| `development` | Integration | Squash; merge commit only to bring `main` back after a hotfix |
| `main` | Released code; receives `development` or `hotfix/*` | Merge commit |

Both accept changes only through a pull request with a passing `verify` check. Direct pushes, force pushes and deletion are blocked for everyone, including the owner. No approval is required while there is a single maintainer; raise it to one when a second joins.

After a hotfix, bring `main` back into `development` by pull request, using a merge commit.

## Security

Report vulnerabilities privately to the repository owner, not in a public issue.

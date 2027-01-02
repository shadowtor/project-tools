# Coolify deploy notes

Working detail behind the "Hosting and deploy" defaults in `stack.md`. Shopify/Oxygen projects don't use this flow. Server names, URLs, tunnel IDs and app UUIDs don't belong in this repo; look for them in the user's CLAUDE.md or a private local skill.

## Build and deploy flow

GitHub Actions builds and verifies on hosted runners, pushes to `ghcr.io/<owner>/<repo>`, then Coolify pulls the image as a *Docker Image* resource.

- **Never build on the Coolify host:** no repository builds, Nixpacks, Dockerfile builds or self-hosted Actions runner there. Builds have exhausted shared servers and caused outages. Runners belong on a separate machine; don't buy a build server by default.
- **Runners:** every private repo's jobs use `runs-on: ${{ vars.CI_RUNNER || '<default label>' }}`, and pass the same value as `runs-on` to the shared workflow below, which otherwise defaults to `ubuntu-latest`. The default label is the user's hosted runner provider (Ubicloud, for example, is cheaper than GitHub's own). One repo can then move to another runner by setting its `CI_RUNNER` variable, with no code change. Self-hosted runners are the exception: they slow whatever else that machine runs, and a repo needs one registered before its first push, or its jobs queue forever. Public repos stay on GitHub-hosted runners: a pull request from a stranger must never run code on the user's own machine or account.
- **Fast from the start:** no pull request job takes longer than 15 minutes. Set these up with the first workflow, because they are harder to add to a large suite:
  - `timeout-minutes` on every job, about twice its normal time.
  - One database server per job. Each test file gets its own database in it, copied from a migrated template, so files can run side by side.
  - Slow suites split over jobs with a matrix and `--shard`.
  - Two screen sizes, a phone and a desktop, on pull requests. All sizes nightly and before a release.
  - No job that runs twice for one commit, once for the push and once for the pull request.
  - Check it with the `readiness` skill's `scripts/ci-times.mjs`.
- **Permissions:** scoped publishing rights in Actions, a read-only `read:packages` credential on the host for private images, and deploy credentials limited to trusted branch/environment jobs. Untrusted pull requests must not publish images or trigger deploys.
- **Billing:** check current [Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions) and [Packages](https://docs.github.com/en/billing/concepts/product-billing/github-packages) terms at setup. Keep a repo private when it needs to be; don't publish code to get free builds.

## Shared workflow

Use `shadowtor/ci-workflows/.github/workflows/image-deploy.yml` (public). Each repo keeps its own `verify` job plus a small caller that passes:

| Input | Value |
| --- | --- |
| `image`, `dockerfile`, `context` | what to build |
| `build-args` | public values only, per environment, from repo variables (`TEST_*` / `MAIN_*`) |
| `variant` | set when build args differ per environment, so production never reuses a test image |
| `environment` | `test` or `production`, branch-restricted, holding the deploy-only `COOLIFY_DEPLOY_TOKEN` |
| `runs-on` | the same `CI_RUNNER` expression as the other jobs, for private repos |
| `coolify-app-uuid` | from repo variables |
| `sha` | rollback: pass an older commit through `workflow_dispatch` |

- **Build while the tests run** (needs the release that adds `build-only`; check the shared repo's README). Call the workflow twice: a `build` job with `build-only: true` beside `verify`, then the deploying job with `needs: [verify, build]`, which reuses that image. Give both jobs the same build inputs. Use `cache-mode: min` if exporting the cache is slow.
- **Pin to the full 40-character commit SHA of the latest release, tag in a comment** (`@<sha> # vX.Y.Z`); find it with `gh release list -R shadowtor/ci-workflows`. Never `@main` or a bare tag: the workflow gets `packages: write` and, with `secrets: inherit`, every repo secret, so a moving ref would run unreviewed changes with them.
- Add `github-actions` to the caller's `.github/dependabot.yml` and read the shared-repo diff before merging a bump.
- **Dependabot only sees tags.** After merging a workflow change to `ci-workflows`, cut a semver release (`gh release create vX.Y.Z --target <sha>`) or callers stay silently pinned to the old one. Docs-only merges need no release.

## Name what is running

For Docker Image apps Coolify injects `SOURCE_COMMIT=HEAD` and no `COOLIFY_BRANCH`, so deploy notifications that read them print "unknown HEAD". Use build args instead:

- The shared workflow always passes `GIT_SHA`, and passes `GIT_BRANCH` only when `variant` equals the branch name (`variant: ${{ github.ref_name }}`). A commit promoted between branches is retagged, not rebuilt, so a baked-in branch would otherwise go stale.
- Declare `ARG GIT_SHA`, `ARG GIT_BRANCH` and matching `ENV` lines in the **final** Dockerfile stage, after the heavy layers so the cache survives. Treat empty, `unknown` or `HEAD` as absent.

## Coolify gotchas

- A Git/Dockerfile app can't be converted. Create a new *Docker Image* app, copy env vars (runtime-only) and scheduled tasks, move the domain with `force_domain_override`, then stop (don't delete) the old app.
- Never start a stopped Git app again: after a config change Coolify rebuilds on the host even if the image exists.
- Coolify keeps only 2 images per app. Keep rollback images in GHCR (`legacy-*` tag) and roll back through a pre-created Docker Image app, or hold them with a never-started container.

## Networking and host protection

- **Cloudflare Tunnels and Mesh connect services across hosts.** Reuse existing connectors, record source, destination, port and access policy, and test from the workload that will use the link. Don't open a public origin port just to join two services.
- **New hostname for a restricted service, in this order:** Access application, tunnel route (keep the `http_status:404` catch-all last), proxied DNS record. That way it is never public and unlocked. If Coolify manages the host over the same tunnel, re-test SSH after editing it.
- **Docker-published ports can bypass UFW.** Use private networks or loopback bindings, add a provider firewall, and check from outside against the intended port list ([Docker guidance](https://docs.docker.com/engine/network/packet-filtering-firewalls/)). Document exceptions such as SMTP.
- **Fail2Ban:** keep an `sshd` jail where SSH is exposed; add others only for real services with verified log formats. Run it where its bans take effect, and test ban, expiry and unban with a recovery path open. Behind Cloudflare, confirm the real client IP is used first, and never ban a proxy or tunnel-connector address. If using Fail2Ban UI, keep it private and let only one tool own the jail config.
- **Backups:** schedule through Coolify to an S3-compatible bucket (B2). Coolify's database backups don't cover other volumes or databases bundled inside a service, so add a dump job for those that matter.

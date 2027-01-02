# Blood registry, with Rust as the backup

How to choose, build, test and ship something in Blood, what to install, and what to use in Rust when Blood isn't ready. Checked 2027-01-02 against Blood v0.0.30.

**State of Blood:** three weeks old, a new release almost every day, no backward compatibility before 1.0. Its GitHub page lists 44 published security advisories (2 critical, 22 high). Its own security page says the ownership checker still accepts some unsafe programs, and only the latest release gets fixes. Most projects below are days or weeks old with one main author, and their speed claims are their own. Stars say little here.

## Where Blood is allowed

| Use | Blood now? | Otherwise |
| --- | --- | --- |
| Command-line and dev tools only we run | Yes | Rust |
| A test-site twin of a service, fed made-up data | Yes | Rust |
| A pure calculation (parser, scorer, image or text filter) as a WASM module, compared with the code it replaces | Yes, on test sites | Rust + `wasm-bindgen` |
| A Discord bot on a throwaway test server | Yes | Rust |
| Anything in production, public, or handling logins, payments, personal data or secrets | **No**, until Blood reaches 1.0 and has been audited | Rust |
| Astro, Next.js, Expo and Shopify projects | No rewrite of the framework part; only a slow piece behind it can qualify | TypeScript |

## Is a rewrite worth it?

Answer these in order and stop at the first "no".

1. **Is something measurably slow or expensive?** Write down the number: response time, CPU, memory, build time or server cost. No number, no rewrite.
2. **Is our code the cause?** Profile it. If the time goes on the database, the network, images or a third party, fix that instead. A static site has no server code to speed up.
3. **Can the slow part stand alone**, with a clear input and output?
4. **Is there a cheaper fix?** An index, a cache, a smaller bundle or a better query usually wins.
5. **Would Rust do?** If it has to reach production this year, the answer is Rust.
6. **Build the smallest slice** next to the old code. Keep both, run the same inputs through each, and compare results and times for the **whole request**, not only the function.
7. **Keep it only if** the results match on every input and the whole request is at least 20% better on the number from step 1. Otherwise delete it and write down why.

Backlog entry: `Blood/Rust rewrite check: <slow part>, <number today>, <what would count as better>`.

## Building in Blood

1. Work in Linux (a container or WSL). Windows support is experimental.
2. Pin the compiler: `toolchain: "0.0.30"` in `package.blood` or `workspace.blood`. Commit `package.lock`.
3. Set `caps` on every package to the least it needs, `[]` for pure code. Leaving it out allows everything.
4. Keep logic pure and pass file, network and clock access in through `needs`, so tests can swap in fakes.
5. Give the agent Blood's own skill and `blood guide <topic>`. Never write syntax from memory; it changes between releases.
6. Prefer Blood's own packages (`blood pkg search`). Pin anything else to a full commit SHA, and read its code before granting `allow_ffi`: native code gets full privileges.
7. For encryption and TLS use `crypto.awslc` and `tls.awslc`, or let Cloudflare or Traefik handle TLS in front. Never `*.Unaudited`. Never build with `--dev` where real secrets exist.
8. Write at least one seeded property test per package, plus a comparison against the code being replaced.
9. Update weekly while a project is active, because only the newest release gets security fixes: `blood update`, read `UPGRADE.md`, `BLOOD_TOOLCHAIN=local blood pkg update`, commit, `BLOOD_TOOLCHAIN=local blood rewrite --to X.Y.Z` to preview, the same again with `--apply`, then every check below.
10. Keep the old or Rust version until the Blood one has earned its place, so going back is one switch.

`package.blood`:

```text
Package {
    name: "demo"
    version: "0.1.0"
    entry: "demo.main"
    toolchain: "0.0.30"
    caps: [.Stdio]
}
```

A property test:

```text
test "all rows fit" (seed: u64, mut random: std.Tape) {
    let rows = random.pick(1000)
    assert page_count(rows) * 25 >= rows
}
```

## Required installs

| | Blood | Rust backup |
| --- | --- | --- |
| Compiler | Official `install.sh --version 0.0.30` (it checks the download's SHA-256) | `rustup`, version pinned in `rust-toolchain.toml` with `components = ["rustfmt", "clippy"]` |
| System packages (Ubuntu/Debian) | `clang lld`; `musl-dev` for static programs | `musl-tools` for static programs |
| Agent help | Blood's own skill (`skills/blood` in its repo) and `blood guide` | Context7 or docs.rs |
| Tests | Built in, plus the official `verify` package for model checks | `cargo-nextest`, `proptest`; `loom` or `kani` for hard concurrency or proof work |
| Dependency problems | Blood's GitHub security page, read at each update | `cargo-deny`; run `cargo deny init` once, set the allowed licences and commit `deny.toml` |
| Formatter | None exists yet | `cargo fmt` |

Nothing else is required. Everything in the registry is optional.

## CI checks

The Blood commands below were run on Ubuntu 24.04 with v0.0.30. The workflow files themselves have not run on GitHub yet, so check the first run.

- `blood check` and `blood test` are both needed: tests can pass while the main program doesn't compile.
- Always pass `--fuzz 5000`; the default is 8 tries. It exits with an error if the package has no seeded test.
- `--frozen` never downloads, so fetch packages first or the check fails on a clean runner. The `package.lock` test skips that step for projects with no packages.
- A project pinned below the compiler's minimum is refused, so raise the pin in the same change as the compiler.

```yaml
name: blood
on: [pull_request]
permissions:
  contents: read
jobs:
  blood:
    runs-on: ${{ vars.CI_RUNNER || 'ubicloud-standard-2' }}
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: sudo apt-get update && sudo apt-get install -y clang lld
      - uses: anomalyco/blood/.github/actions/setup-blood@c28f09053cb2fdabfd3bd6ee6aa8222ad3614309 # v0.0.30
      - run: test ! -f package.lock || blood pkg fetch
      - run: blood check --frozen
      - run: blood lint --frozen
      - run: blood test
      - run: blood test --fuzz 5000
      - run: blood test --release --seeds 0:200
      - run: blood build --release -o app
```

Optional extra step, **HOL Blood Scanner**: flags risky powers, native code and known compiler problems. Independent of Blood's authors; we have not run it yet. Turn `agent_check` off, because it downloads an alpha tool of about 120 MB.

```yaml
      - uses: hashgraph-online/blood-scanner@157bd46e01f85fc4b200f6770858afaaf4d26784 # action-v0.21.0
        with:
          fail_on_severity: high
          agent_check: 'off'
```

Rust backup: same job, replacing every step after the checkout. Add `cargo test --doc --locked` for libraries, because nextest skips documentation tests.

```yaml
      - uses: Swatinem/rust-cache@d1527c8f67ef9af357290475d4af4b0fab8f12e0 # v2.9.3
      - uses: taiki-e/install-action@81b89d44df846439960c6ad4e5581e1a72ab5ba7 # v2.91.16
        with:
          tool: cargo-nextest,cargo-deny
      - run: cargo fmt --check
      - run: cargo clippy --all-targets --locked -- -D warnings
      - run: cargo nextest run --locked
      - run: cargo deny check
      - run: cargo build --release --locked
```

The usual secret scan still applies to both. Don't rely on Trivy, Semgrep or OSV-Scanner to understand Blood: OSV-Scanner doesn't list it, and we haven't seen the other two support it.

### Container

Built and run on 2027-01-02: a 237 KB image that runs read-only with no privileges. Save Blood's `tools/install/install.sh` from the matching tag in the repo and review it once.

```dockerfile
FROM ubuntu:24.04 AS build
RUN apt-get update && apt-get install -y --no-install-recommends clang lld musl-dev curl ca-certificates git
COPY install.sh /tmp/install.sh
RUN sh /tmp/install.sh --version 0.0.30
ENV PATH="/root/.blood/bin:$PATH"
WORKDIR /src
COPY . .
RUN test ! -f package.lock || blood pkg fetch
RUN blood check --frozen && blood test
RUN BLOOD_CPU=x86-64-v2 blood build --release --target x86_64-unknown-linux-musl -o /app
FROM scratch
COPY --from=build /app /app
USER 65534
ENTRYPOINT ["/app"]
```

This image suits programs without AWS-LC. `crypto.awslc` and `tls.awslc` list no musl build, so a program that uses them needs the normal `linux-x64` target and a glibc base image with CA certificates. That case is untested.

## Registry

Verdicts: **Use** now within the limits above. **Trial** in a container or on a test site, with nothing private. **Example** to read, not install. **Watch**: promising, look again later. **Skip**.

### Language, checks and agent help

| Project | Verdict | Use it for | Watch out | Rust backup |
| --- | --- | --- | --- | --- |
| [anomalyco/blood](https://github.com/anomalyco/blood) (MIT) | **Use** | Compiler, tests, packages, agent skill. Good first reads: `apps/bgrep`, `apps/bjq`, `examples/` | See "State of Blood" | Rust |
| [hashgraph-online/blood-scanner](https://github.com/hashgraph-online/blood-scanner) (Apache-2.0) | **Trial**, CI check | Risky powers, native code, bad pins; also worth running on a third-party package before adding it | A clean result is not an audit | `cargo-deny`, `cargo-vet` |
| [google/osv-scanner](https://github.com/google/osv-scanner) (Apache-2.0, Go) | **Use** on demand | Known problems in Cargo, npm and container images, with upgrade advice | Doesn't list Blood. In CI, Trivy already covers this, so don't run both | Same tool, or `cargo-deny` |
| [build-on-blood/blood-skills](https://github.com/build-on-blood/blood-skills) (MIT) | **Example** | The capability-gate, WASM-build and safe-file-write guides | Written for 0.0.28; Blood's own skill comes first | none |
| [build-on-blood/blood-factory](https://github.com/build-on-blood/blood-factory) (MIT) | **Example** | Two ideas worth copying: a test that must fail if a forbidden power creeps in, and building twice to prove the output is identical | Pinned to 0.0.23; needs Python | `cargo build --locked` twice, compare hashes |
| [nazeeh111/blood-anything](https://github.com/nazeeh111/blood-anything) (MIT, Python) | **Trial** | Finding and translating one slow function. It times the whole program and says when to keep the old code | macOS and Linux only; treat its output as a draft | Hand port, `proptest` comparison |
| [AndreaGriffiths11/blood-mcp](https://github.com/AndreaGriffiths11/blood-mcp) (MIT) | **Example** | How a small MCP server is laid out in Blood | Pinned to 0.0.20; agents can call `blood --json check` directly | `rmcp` |
| [sxnzs/necronomicon](https://github.com/sxnzs/necronomicon) (MIT) | **Use** the website | [Searching for Blood projects](https://sxnzs.github.io/necronomicon/) | Ranks by popularity, not quality | lib.rs |
| [yanstd888/awesome-blood-agents](https://github.com/yanstd888/awesome-blood-agents) (CC0) | **Use** as a list | 84 agent and AI projects; "verified" only means a Blood manifest exists | Its author lists their own projects | none |
| [build-on-blood/blood-agents](https://github.com/build-on-blood/blood-agents) (MIT) | **Skip** | A shorter list, covered by the one above | | none |

### Web, apps and interface

| Project | Verdict | Use it for | Watch out | Rust backup |
| --- | --- | --- | --- | --- |
| [ogentoai/bloodstat](https://github.com/ogentoai/bloodstat) (MIT) | **Trial** on one test site | PostHog-compatible analytics, replays and flags in one small program. The strongest candidate here for lower server load | No outside security check, by its own account. Replays can capture personal data, so made-up visitors only | None as complete; stay on Umami |
| [Maraco91/BloodSocket](https://github.com/Maraco91/BloodSocket) (MIT) | **Trial** | Live updates that speak the Pusher protocol | Two days old, one machine only, Linux x86-64, partly C | [Sockudo](https://github.com/sockudo/sockudo), same protocol |
| [erkamyaman/blood-native](https://github.com/erkamyaman/blood-native) (MIT) | **Trial** in a throwaway app | iPhone and Android screens in Blood through Expo | Early alpha; the npm version trails its own source. No customer app | Expo stays the default; Tauri mobile or Dioxus |
| [PlayzAe/blood-animate](https://github.com/PlayzAe/blood-animate) (MIT) | **Example** | 490 animated parts and shaders for Blood desktop windows; the WGSL shaders could inspire web work | Built for 0.0.28; needs native code allowed | `wgpu` with Tauri or Dioxus |
| [tedin7/vetro](https://github.com/tedin7/vetro) (MIT) | **Example** | Safe HTML output with no powers and no dependencies | Apple look-alike styling, so not for our brands | `maud` or `askama` |
| [anomalyco/bloodshot](https://github.com/anomalyco/bloodshot) (MIT) | **Trial** for promo clips | Videos written as code: 3D, motion graphics, sound | v0.1; best on Apple hardware | None; stay on our current video tools |

### Bots, browsers and devices

| Project | Verdict | Use it for | Watch out | Rust backup |
| --- | --- | --- | --- | --- |
| [infinitytmbots/discord.blood](https://github.com/infinitytmbots/discord.blood) (MIT) | **Trial**, first pick for bots | Discord bots on a test server; can be tried without Discord | Its README says not for production. Built for 0.0.28 | `serenity` or `twilight` |
| [orkuhh/sanguicord](https://github.com/orkuhh/sanguicord) (MIT) | **Example** | Voice, sharding and offline test ideas | Its live connection uses Blood's unaudited encryption, so never give it a real token | `serenity` or `twilight` |
| [anomalyco/blood-discord-bot](https://github.com/anomalyco/blood-discord-bot) (MIT) | **Example** | The best small service to copy: read-only by default, access levels per server, tokens kept off the command line | Pinned to 0.0.22; our `discord-api` skill already does the job | `rmcp` + `twilight-http` |
| [raihankhan-rk/bloodwright](https://github.com/raihankhan-rk/bloodwright) (Apache-2.0) | **Watch** | Quicker browser checks for agents | Passed 512 of 2,440 Playwright page tests, and some gaps give no error. Keep Playwright for release checks. The npm package is `bloodwright-core`; plain `bloodwright` is someone else's | `chromiumoxide` |
| [ferdiunal/vein](https://github.com/ferdiunal/vein) (Apache-2.0) | **Trial** | Reading public pages as text or Markdown without Chrome | Linux x86-64 only. Never give it your browser cookies or profile | `reqwest` + `scraper` |
| [lusor-ai/phone-cli](https://github.com/lusor-ai/phone-cli) (MIT) | **Trial** | Already Rust. Driving real Android phones and iPhones to check our mobile apps | Controls the whole phone, so use a test phone. Its `phone no-thanks` command uninstalls the Claude app. iPhones need iOS 27, or a Mac with Xcode for older ones | It is the Rust one |
| [Dafenxz0/blooddesk](https://github.com/Dafenxz0/blooddesk) (MIT) | **Skip** | Remote desktop | Full control of a PC by weeks-old, unaudited code | RustDesk |
| [Mouhand-Kaddo/bloodclicker](https://github.com/Mouhand-Kaddo/bloodclicker) (MIT; bundled parts have their own licences) | **Example** | A small Windows and Linux desktop app with installers | Unsigned; games may ban it | Tauri |
| [metruzanca/killcam](https://github.com/metruzanca/killcam) (MIT) | **Example** | A real Rust-to-Blood rewrite: background service, desktop window, S3 uploads, file formats kept compatible | Linux only | Its own earlier Rust version |

### AI, speech and code tools

| Project | Verdict | Use it for | Watch out | Rust backup |
| --- | --- | --- | --- | --- |
| [morluto/leantoken](https://github.com/morluto/leantoken) (MIT or Apache-2.0) | **Trial** | Already Rust. Code search for agents; claims 20% fewer input tokens | Overlaps graphify, so measure one against the other; don't run both | It is the Rust one |
| [Heman10x-NGU/whisper.blood](https://github.com/Heman10x-NGU/whisper.blood) (MIT) | **Skip** | Speech to text | Apple Silicon only; we run Windows and Linux | `whisper-rs` |
| [mahimairaja/tinyasr.blood](https://github.com/mahimairaja/tinyasr.blood) (Apache-2.0) | **Skip** | Speech to text | Apple Silicon only | `whisper-rs` |
| [forgoneops/blood-craft-anything](https://github.com/forgoneops/blood-craft-anything) (Apache-2.0) | **Skip** | Takes programs apart and rebuilds them | Only ever for our own software: copying someone else's brings legal risk. Very broad claims from one author | none needed |
| [magimetal/blood-codex](https://github.com/magimetal/blood-codex) (Apache-2.0) | **Skip** | Using a ChatGPT subscription from Blood | Unofficial route that handles account tokens; its README says not for production | The provider's official API |

## Rust backup kit

Versions are the latest stable on crates.io on 2027-01-02. Re-check at setup.

| Job | Crate | Version |
| --- | --- | --- |
| Web API / async | `axum` / `tokio` | 0.8.9 / 1.55.1 |
| PostgreSQL | `sqlx` | 0.9.1 |
| MCP server | `rmcp` | 3.17.1 |
| Discord | `serenity` (simple) or `twilight-http` (modular) | 0.12.5 / 0.18.0 |
| Desktop app | `tauri` | 2.13.1 |
| Terminal app | `ratatui` | 0.30.2 |
| Live updates (Pusher protocol) | `sockudo` | 5.3.0 |
| Browser control | `chromiumoxide` | 0.9.1 |
| Speech to text | `whisper-rs` | 0.16.0 |
| Property tests / fuzzing | `proptest` / `cargo-fuzz` | 1.12.0 / 0.13.2 |
| Test runner | `cargo-nextest` | 0.9.155 |
| Dependency checks | `cargo-deny` | 0.22.3 |

## Good first rewrites

1. One of our own small scripts that is slow or needs a runtime installed.
2. A read-only MCP server, copying the layout of `blood-discord-bot`.
3. One pure function from a project, as a WASM module on its test site.
4. Bloodstat beside Umami on one test site, to compare load.

## Keeping this current

Re-check at each toolbelt review: Blood's version, its security page, each **Trial** row, and every pinned SHA. Move a row only on something we saw ourselves, and write the date next to it. When Blood reaches 1.0 and has an independent audit, review "Where Blood is allowed" first.

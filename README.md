# Proof of Bug — Challenges

Public source for the [Proof of Bug](https://proofofbug.xyz) Solana security challenge catalog.

Each subdirectory under `challenges/` is one self-contained challenge program with:

- a vulnerable Anchor program
- a public test suite that exercises the happy path
- a public README describing scope, setup, and submission rules
- a `challenge.json` with metadata mirrored on the platform
- a Devnet deployment pinned by the repo tag in `challenge.json`

## Repository rules

- `main` is unstable. Only the **tagged refs** referenced from a published engagement on the platform are guaranteed to match the deployed Devnet program.
- Each tag is immutable. If a challenge needs a fix, we publish a new tag and a new engagement — we do not rewrite history.
- `.pob-private/` directories contain private maintainer notes (intended bug, exploit tests, scoring config). They are **not** part of the public repo. The root `.gitignore` enforces this.

## Layout

```
challenges/
  beginner-01-vaultz/
    README.md
    challenge.json
    Anchor.toml
    Cargo.toml
    package.json
    programs/vaultz/
    tests/
    scripts/
    .pob-private/        # private — gitignored
docs/
  SECURITY_MODEL.md
  DEVNET_DEPLOYMENTS.md
```

## Build a single challenge

```bash
cd challenges/beginner-01-vaultz
anchor build
anchor test
```

## Reporting findings

Submit through the engagement page on https://proofofbug.xyz. Do not file findings in this repo's issue tracker — they will be closed.

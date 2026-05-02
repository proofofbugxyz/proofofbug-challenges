# Security Model

## Scope

Programs in this repository are **intentionally vulnerable**. They exist solely to be audited by researchers participating in [Proof of Bug](https://proofofbug.xyz) engagements.

Each challenge declares one **intended vulnerability**. That intended bug is the canonical scoring target for the engagement. Other findings may be accepted at maintainer discretion (see the engagement page on the platform), but the intended bug is what determines tier-one payouts.

## Devnet only

- Every deployment is on Solana **Devnet**.
- We do **not** deploy these programs to mainnet, ever.
- Devnet program IDs are published on each engagement's platform page and pinned in the corresponding `challenge.json`.

If you observe a published challenge program at the same address on mainnet-beta, it is **not** ours. Report it through the platform contact form.

## Researcher safety

Devnet challenge programs:

- Should not require researchers to share private keys.
- Should not require privileged setup beyond what each challenge's README describes.
- Use only Devnet SOL and Devnet tokens. Never fund a challenge from a wallet that holds mainnet value.

If a challenge needs initialized state (config accounts, seeded vaults, etc.), the README will document an isolated-test pattern so researchers can create their own state without touching anyone else's.

## Reporting

All findings must be submitted through the engagement page on https://proofofbug.xyz. GitHub issues opened on this repository describing vulnerabilities will be closed without comment to avoid disclosing intended bugs to other researchers.

## Repo integrity

- Each engagement is pinned to an immutable git tag.
- The deployed Devnet program was built from that tag (see `docs/DEVNET_DEPLOYMENTS.md`).
- If a challenge is patched, we ship a new tag and a new engagement instead of rewriting history.

## Out of scope

- Findings in tooling, build scripts, or test harnesses (unless explicitly listed in scope on the engagement page).
- Findings in dependencies (`anchor-lang`, `solana-program`, etc.). Report those upstream.
- Denial-of-service against Devnet RPC providers.
- Anything that targets infrastructure outside the deployed challenge program.

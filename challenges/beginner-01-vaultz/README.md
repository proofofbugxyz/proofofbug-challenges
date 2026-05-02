# vaultz

A minimal SOL vault on Solana Devnet. Audit the program for vulnerabilities.

## Summary

`vaultz` lets a user create a personal SOL vault, deposit native SOL into it, and withdraw funds back out. Each vault is a PDA seeded by a numeric `vault_id`, stores the creator's pubkey as its `authority`, and tracks the deposited balance in an `amount` field.

The program ships three instructions: `initialize_vault`, `deposit`, and `withdraw`.

## Difficulty / category

- **Difficulty:** beginner
- **Category:** Access Control
- **Points:** 10

## Devnet deployment

- **Cluster:** `devnet`
- **Program ID:** _populated at launch — see `challenge.json` and the engagement page_
- **Explorer:** _populated at launch_

The deployed Devnet program was built from this directory at the pinned tag listed on the engagement page on https://proofofbug.xyz. To verify, see `docs/DEVNET_DEPLOYMENTS.md` at the repository root.

## Local setup

Requires:

- Rust (stable, with `rustup`)
- Solana CLI 1.18+
- Anchor CLI 0.30.1 (`avm install 0.30.1 && avm use 0.30.1`)
- Node 18+ and `pnpm` or `yarn`

Install Node deps:

```bash
pnpm install      # or: yarn install
```

## Build

```bash
anchor build
```

## Run public tests

The public test suite exercises the program's happy path against a Devnet provider:

```bash
solana config set --url devnet
solana airdrop 2                      # if your test wallet is short on SOL
anchor test --provider.cluster devnet --skip-deploy
```

To run against a fresh local validator instead:

```bash
anchor test
```

## Devnet interaction

You can drive the deployed program directly with `@coral-xyz/anchor` or `@solana/web3.js`. The IDL is published in `target/idl/vaultz.json` after `anchor build`.

A typical interaction flow:

1. Pick any `vault_id: u64`.
2. Call `initialize_vault(vault_id)` to create your own vault PDA.
3. Call `deposit(amount)` to fund it.
4. Call `withdraw(amount)` to pull funds back out.

Researchers should create their own vaults rather than touching anyone else's. There is no shared state required to participate.

## In scope

- Logic bugs in any instruction in `programs/vaultz/src/lib.rs`.
- Account validation flaws (constraints, signer requirements, ownership, PDA seed assumptions).
- Anything that lets one user affect funds in another user's vault.
- Anything that lets the program lose tracked funds, double-count balances, or be put into a state that breaks future operations.

## Out of scope

- Bugs in `anchor-lang`, `solana-program`, or other upstream dependencies (report those upstream).
- Devnet RPC reliability, rate limiting, or congestion.
- Anything outside the deployed program at the published Program ID.
- Findings in this README or the public test suite.
- Spamming the program with junk transactions to inflate fees.

## Submitting a finding

Report through the engagement page on https://proofofbug.xyz. A good report includes:

- a short description of the issue
- the affected instruction(s) and accounts
- a step-by-step exploit path
- a runnable PoC (TypeScript using `@coral-xyz/anchor`, or a transaction signature on Devnet demonstrating the issue)
- expected vs. actual behaviour

Do **not** open a GitHub issue describing the vulnerability — it will be closed without comment to avoid disclosing intended bugs to other researchers.

# Devnet Deployments

Authoritative list of deployed Devnet program IDs for published challenges. Each row corresponds to an engagement on https://proofofbug.xyz.

| Challenge | Repo path | Pinned ref | Cluster | Program ID | Deployed slot | Explorer |
| --- | --- | --- | --- | --- | --- | --- |
| vaultz | `challenges/beginner-01-vaultz` | _unpinned (pre-launch)_ | devnet | _TBD_ | _TBD_ | _TBD_ |

## How to verify a deployment

1. Find the engagement on the platform and note its `repoRef` and `programId`.
2. `git checkout <repoRef>` in this repository.
3. `cd challenges/<slug> && anchor build`.
4. Compare the produced `target/deploy/<program>.so` hash with the on-chain program data at `programId`:
   ```bash
   solana program dump <programId> /tmp/onchain.so --url devnet
   sha256sum target/deploy/<program>.so /tmp/onchain.so
   ```
5. Hashes must match. If they don't, the engagement is not in a verified state — report it.

## Deployer keys

Each challenge is deployed by a dedicated Devnet keypair. Public addresses are recorded in the table above (`Deployer` column will be added once first deployment lands). Keypair files are **never** committed to this repo — they live in the maintainer's offline keystore.

## Upgrade authority

Challenge programs are deployed as **upgradeable** by default so we can patch unintended bugs without burning a slug. The upgrade authority is held by the maintainer wallet listed in each challenge's `.pob-private/intended-bug.md` (private). If a challenge needs to become immutable for a contest window, the maintainer sets the upgrade authority to `null` and records the freeze slot here.

/**
 * Devnet deploy helper for vaultz.
 *
 * Run from challenges/beginner-01-vaultz/:
 *   yarn ts-node scripts/deploy-devnet.ts
 *
 * Steps:
 *   1. Ensures a fresh program keypair exists at target/deploy/vaultz-keypair.json
 *      (will NOT overwrite an existing one — delete it manually if you need to rotate).
 *   2. Syncs declare_id! and Anchor.toml to that keypair via `anchor keys sync`.
 *   3. Builds the program for verifiable release.
 *   4. Deploys to Devnet.
 *   5. Prints the metadata that needs to be copied into challenge.json and
 *      docs/DEVNET_DEPLOYMENTS.md.
 *
 * Requires: solana CLI configured for devnet, Anchor 0.30.1, a wallet with
 * enough Devnet SOL to cover deploy + program data rent.
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import * as path from "node:path";

const ROOT = path.resolve(__dirname, "..");
const DEPLOY_DIR = path.join(ROOT, "target", "deploy");
const PROGRAM_KEYPAIR = path.join(DEPLOY_DIR, "vaultz-keypair.json");

function sh(cmd: string, args: string[]): string {
  console.log(`$ ${cmd} ${args.join(" ")}`);
  const out = execFileSync(cmd, args, { cwd: ROOT, stdio: ["inherit", "pipe", "inherit"] });
  const text = out.toString();
  process.stdout.write(text);
  return text.trim();
}

function ensureProgramKeypair(): void {
  if (existsSync(PROGRAM_KEYPAIR)) {
    console.log(`[deploy] reusing existing program keypair at ${PROGRAM_KEYPAIR}`);
    return;
  }
  mkdirSync(DEPLOY_DIR, { recursive: true });
  console.log(`[deploy] generating new program keypair at ${PROGRAM_KEYPAIR}`);
  sh("solana-keygen", ["new", "--no-bip39-passphrase", "--silent", "-o", PROGRAM_KEYPAIR]);
}

function main(): void {
  sh("solana", ["config", "set", "--url", "https://api.devnet.solana.com"]);
  ensureProgramKeypair();

  // Sync declare_id! and Anchor.toml entries to the program keypair.
  sh("anchor", ["keys", "sync"]);

  // Build for release. Anchor will pick up the keypair automatically.
  sh("anchor", ["build"]);

  // Deploy to devnet using the cluster from Anchor.toml.
  sh("anchor", ["deploy", "--provider.cluster", "devnet"]);

  const programId = sh("solana", ["address", "-k", PROGRAM_KEYPAIR]);
  const slot = sh("solana", ["slot", "--url", "devnet"]);
  const deployer = sh("solana", ["address"]);

  console.log("\n=== Deployment metadata ===");
  console.log(`programId      : ${programId}`);
  console.log(`deployerPubkey : ${deployer}`);
  console.log(`deployedSlot   : ${slot}`);
  console.log(
    `explorerUrl    : https://explorer.solana.com/address/${programId}?cluster=devnet`,
  );
  console.log(
    "\nCopy these into challenge.json and docs/DEVNET_DEPLOYMENTS.md, then tag the repo.",
  );
}

main();

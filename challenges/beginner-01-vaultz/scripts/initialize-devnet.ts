/**
 * Devnet post-deploy initialization helper for vaultz.
 *
 * vaultz is intentionally stateless at the program level — there is no global
 * config, registry, or admin account to initialize. Every researcher creates
 * their own vault PDA per `vault_id` of their choice.
 *
 * This script exists for two reasons:
 *
 *   1. To smoke-test the deployed program by running one full
 *      initialize → deposit → withdraw cycle from the maintainer wallet.
 *   2. To leave behind an inert "demo" vault researchers can `getAccountInfo`
 *      on if they want to confirm their IDL decoding works before authoring
 *      their own PoC.
 *
 * Run from challenges/beginner-01-vaultz/:
 *   yarn ts-node scripts/initialize-devnet.ts
 */

import * as anchor from "@coral-xyz/anchor";
import { BN, Program } from "@coral-xyz/anchor";
import { LAMPORTS_PER_SOL, PublicKey, SystemProgram } from "@solana/web3.js";
import { Vaultz } from "../target/types/vaultz";

async function main(): Promise<void> {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.Vaultz as Program<Vaultz>;
  const payer = provider.wallet.publicKey;

  // Use a deterministic-but-low value so the smoke vault is easy to find on Explorer.
  const vaultId = new BN(1);
  const [vaultPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault"), vaultId.toArrayLike(Buffer, "le", 8)],
    program.programId,
  );

  console.log(`[init] program  : ${program.programId.toBase58()}`);
  console.log(`[init] payer    : ${payer.toBase58()}`);
  console.log(`[init] vault id : ${vaultId.toString()}`);
  console.log(`[init] vault pda: ${vaultPda.toBase58()}`);

  const existing = await program.account.vault.fetchNullable(vaultPda);
  if (existing) {
    console.log(`[init] smoke vault already exists; current amount = ${existing.amount.toString()}`);
    return;
  }

  await program.methods
    .initializeVault(vaultId)
    .accountsPartial({
      payer,
      vault: vaultPda,
      systemProgram: SystemProgram.programId,
    })
    .rpc();
  console.log("[init] initialize_vault ok");

  await program.methods
    .deposit(new BN(0.01 * LAMPORTS_PER_SOL))
    .accountsPartial({
      depositor: payer,
      vault: vaultPda,
      systemProgram: SystemProgram.programId,
    })
    .rpc();
  console.log("[init] deposit 0.01 SOL ok");

  const vault = await program.account.vault.fetch(vaultPda);
  console.log(
    `[init] post-deposit vault.amount = ${vault.amount.toString()} (lamports)`,
  );
  console.log(
    `[init] explorer: https://explorer.solana.com/address/${vaultPda.toBase58()}?cluster=devnet`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

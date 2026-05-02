import * as anchor from "@coral-xyz/anchor";
import { Program, BN } from "@coral-xyz/anchor";
import { PublicKey, SystemProgram, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { expect } from "chai";
import { Vaultz } from "../target/types/vaultz";

describe("vaultz", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.Vaultz as Program<Vaultz>;
  const payer = provider.wallet;

  const vaultId = new BN(Date.now());
  const [vaultPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault"), vaultId.toArrayLike(Buffer, "le", 8)],
    program.programId,
  );

  it("initializes a vault", async () => {
    await program.methods
      .initializeVault(vaultId)
      .accountsPartial({
        payer: payer.publicKey,
        vault: vaultPda,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    const vault = await program.account.vault.fetch(vaultPda);
    expect(vault.authority.toBase58()).to.equal(payer.publicKey.toBase58());
    expect(vault.vaultId.toString()).to.equal(vaultId.toString());
    expect(vault.amount.toString()).to.equal("0");
  });

  it("accepts a deposit", async () => {
    const amount = new BN(0.5 * LAMPORTS_PER_SOL);

    await program.methods
      .deposit(amount)
      .accountsPartial({
        depositor: payer.publicKey,
        vault: vaultPda,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    const vault = await program.account.vault.fetch(vaultPda);
    expect(vault.amount.toString()).to.equal(amount.toString());
  });

  it("lets the depositor withdraw their balance", async () => {
    const amount = new BN(0.5 * LAMPORTS_PER_SOL);

    await program.methods
      .withdraw(amount)
      .accountsPartial({
        authority: payer.publicKey,
        vault: vaultPda,
      })
      .rpc();

    const vault = await program.account.vault.fetch(vaultPda);
    expect(vault.amount.toString()).to.equal("0");
  });
});

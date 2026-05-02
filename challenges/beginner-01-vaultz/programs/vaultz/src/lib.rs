use anchor_lang::prelude::*;
use anchor_lang::system_program;

declare_id!("45ypdLgVZk8dHtnHgQEbd54Ubm4bsdMzAnLqXaSmGsqQ");

#[program]
pub mod vaultz {
    use super::*;

    pub fn initialize_vault(ctx: Context<InitializeVault>, vault_id: u64) -> Result<()> {
        let vault = &mut ctx.accounts.vault;
        vault.authority = ctx.accounts.payer.key();
        vault.vault_id = vault_id;
        vault.amount = 0;
        vault.bump = ctx.bumps.vault;
        Ok(())
    }

    pub fn deposit(ctx: Context<Deposit>, amount: u64) -> Result<()> {
        require!(amount > 0, VaultError::ZeroAmount);

        let cpi_ctx = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            system_program::Transfer {
                from: ctx.accounts.depositor.to_account_info(),
                to: ctx.accounts.vault.to_account_info(),
            },
        );
        system_program::transfer(cpi_ctx, amount)?;

        let vault = &mut ctx.accounts.vault;
        vault.amount = vault
            .amount
            .checked_add(amount)
            .ok_or(VaultError::Overflow)?;
        Ok(())
    }

    pub fn withdraw(ctx: Context<Withdraw>, amount: u64) -> Result<()> {
        require!(amount > 0, VaultError::ZeroAmount);

        let vault = &mut ctx.accounts.vault;
        require!(amount <= vault.amount, VaultError::InsufficientFunds);

        let vault_ai = vault.to_account_info();
        let authority_ai = ctx.accounts.authority.to_account_info();

        let new_vault_lamports = vault_ai
            .lamports()
            .checked_sub(amount)
            .ok_or(VaultError::InsufficientFunds)?;
        let new_authority_lamports = authority_ai
            .lamports()
            .checked_add(amount)
            .ok_or(VaultError::Overflow)?;

        **vault_ai.try_borrow_mut_lamports()? = new_vault_lamports;
        **authority_ai.try_borrow_mut_lamports()? = new_authority_lamports;

        vault.amount = vault
            .amount
            .checked_sub(amount)
            .ok_or(VaultError::InsufficientFunds)?;
        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(vault_id: u64)]
pub struct InitializeVault<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,

    #[account(
        init,
        payer = payer,
        space = 8 + Vault::SIZE,
        seeds = [b"vault", vault_id.to_le_bytes().as_ref()],
        bump
    )]
    pub vault: Account<'info, Vault>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Deposit<'info> {
    #[account(mut)]
    pub depositor: Signer<'info>,

    #[account(
        mut,
        seeds = [b"vault", vault.vault_id.to_le_bytes().as_ref()],
        bump = vault.bump,
    )]
    pub vault: Account<'info, Vault>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Withdraw<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(
        mut,
        seeds = [b"vault", vault.vault_id.to_le_bytes().as_ref()],
        bump = vault.bump,
    )]
    pub vault: Account<'info, Vault>,
}

#[account]
pub struct Vault {
    pub authority: Pubkey,
    pub vault_id: u64,
    pub amount: u64,
    pub bump: u8,
}

impl Vault {
    pub const SIZE: usize = 32 + 8 + 8 + 1;
}

#[error_code]
pub enum VaultError {
    #[msg("Amount must be greater than zero.")]
    ZeroAmount,
    #[msg("Vault has insufficient funds for this operation.")]
    InsufficientFunds,
    #[msg("Arithmetic overflow.")]
    Overflow,
}

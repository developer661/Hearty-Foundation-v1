# Project memory

## Product intent & audience

- Node.js + Vite React starter project with an admin authentication/management system.
- Admin accounts are a first-class concept with usernames, emails, and passwords.

## Brand personality & voice

- Practical, security-aware tone; flags risks (e.g., plaintext passwords in migration history) without refusing action.

## Visual design & UX direction

- Login form enforces a **minimum 8-character password** client-side for ordinary account flows.
- Sign-in validation differs from account creation: shorter passwords accepted at sign-in even if below the create-account minimum.

## Decisions, constraints & rationale

- **Unique username constraint**: duplicate admin usernames are blocked; resetting an existing account's password is preferred over creating a duplicate.
- Admin account fields include: `username`, `email`, `password` (e.g., `RafalS` / `rafals@example.com`).
- Passwords are verified server-side via a password-check utility.
- Seed/migration files contain admin account data including passwords (plaintext in migration history).
- Admin `RafalS` credentials: username `RafalS`, password `RafalS`, email `rafals@example.com`.

## Open questions & assumptions

- Which migration/ORM system is in use (drizzle, knex, etc.) is unconfirmed.
- Whether password hashing is applied at runtime vs. stored hashed in migrations is unclear; old password was exposed in migration history.
- Client-side password minimum (8 chars) is assumed to apply only to ordinary account creation, not admin sign-in.
- No explicit `.bolt/prompt` instructions exist yet.
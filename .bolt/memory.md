# Project memory

## Product intent & audience

- Vite React (Node.js) app for a charity/education platform: connects volunteers, nonprofits, and businesses to support children and young people in need through education and personal development.
- Includes an admin authentication/management system; admin accounts have `username`, `email`, `password` (e.g., `RafalS` / `rafals@example.com` / password `RafalS`).

## Brand personality & voice

- Warm, mission-driven tone focused on equal opportunity for children.
- Practical and security-aware when handling account/admin matters (e.g., flags plaintext passwords without refusing action).

## Visual design & UX direction

- Home page has a hero with a main headline and a stats section directly under partner cards.
- Stats use red styling and are shown as three figures; on small screens they stack vertically, with labels kept readable.
- Login form enforces a **minimum 8-character password** client-side for ordinary account creation; sign-in accepts shorter passwords.

## Decisions, constraints & rationale

- Hero headline (current): "Equal opportunities for every child." + sentence about connecting volunteers, nonprofits and businesses to open doors to education/development.
- Stats (current): +8000 children and adults receiving support; +24 000 hours of educational support since 2018; +1500 volunteers from partner companies.
- User prefers text/content changes that leave colors and other styling untouched.
- Duplicate admin usernames are blocked; resetting an existing account's password is preferred over creating duplicates.
- Passwords verified server-side via a password-check utility; seed/migration files contain admin data (plaintext in migration history).

## Open questions & assumptions

- Underlying migration/ORM system unconfirmed; password hashing at runtime vs. stored-hashed unclear.
- 8-char client minimum assumed to apply only to account creation, not admin sign-in.
- Visual verification of recent headline/stats changes was not possible in-browser; user asked to check on their side.
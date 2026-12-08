# Project memory

## Product intent & audience

- Vite React (Node.js) app for a charity/education platform: connects volunteers, nonprofits, and businesses to support children and young people in need through education and personal development.
- Includes an admin authentication/management system; admin accounts have `username`, `email`, `password` (e.g., `RafalS` / `rafals@example.com` / password `RafalS`).
- Main page features an "Urgent Needs" section in the header navigation with five volunteer categories: Teaching & Tutoring, Mentorship Programs, Arts & Music Education, Sports & Physical Activities, Technology & Digital Skills — each with a fixed official description supplied by the user.

## Brand personality & voice

- Warm, mission-driven tone focused on equal opportunity for children ("children in need" is the preferred phrasing over "children's education" in success/encouragement copy).
- Copy emphasizes empowerment and matching volunteers' skills/interests/availability to real needs.
- Practical and security-aware when handling account/admin matters (e.g., flags plaintext passwords without refusing action).

## Visual design & UX direction

- Home page has a hero with a main headline and a stats section directly under partner cards.
- Stats use red styling and are shown as three figures; on small screens they stack vertically, with labels kept readable.
- Post-registration success screen: headline "Registration successful!" with supporting copy beneath.
- Urgent Needs categories are clickable; each opens a panel overlaying the current page (close X top-right, styled like the existing "About us" panel) showing the category description, then up to two real urgent needs from the database, or the empty-state message "Currently there are no needs related to this category."
- Volunteer section uses a two-button CTA pattern: primary (red) + secondary (outlined), each retaining its original action.
- Login form enforces a **minimum 8-character password** client-side for ordinary account creation; sign-in accepts shorter passwords.

## Decisions, constraints & rationale

- Hero headline (current): "Equal opportunities for every child." + sentence about connecting volunteers, nonprofits and businesses to open doors to education/development.
- "Join Our Volunteer Community" section (current): headline "Your Time. Their Opportunities." with supporting copy about sharing knowledge, skills and passions to help children learn, grow and shape their own futures.
- Volunteer section CTAs (current): "Find volunteering opportunities" (primary/red, was "Register as Volunteer") and "Join our community" (outlined, was "Request More Info"); original actions preserved.
- "Urgent Opportunities" heading (current): "Your next opportunity to make a difference." with explanatory text above the need cards about exploring real needs published by nonprofits and institutions.
- Registration success copy (current): under the headline, "We're excited to have you join our mission to support children in need!"; the paragraph below ends "...to support children's in need".
- Stats (current): +8000 children and adults receiving support; +24 000 hours of educational support since 2018; +1500 volunteers from partner companies.
- User prefers text/content changes that leave colors and other styling untouched.
- Duplicate admin usernames are blocked; resetting an existing account's password is preferred over creating duplicates.
- Passwords verified server-side via a password-check utility; seed/migration files contain admin data (plaintext in migration history).
- Urgent Needs categories: panel content is database-driven (two example needs per category), with category descriptions hardcoded to the user's supplied text.
- Category matching bridges the user's five category names to legacy DB category names (e.g., "Teaching & Tutoring" also matches "Education"); needs posted under the five exact names will map directly.

## Open questions & assumptions

- Underlying migration/ORM system unconfirmed; password hashing at runtime vs. stored-hashed unclear.
- 8-char client minimum assumed to apply only to account creation, not admin sign-in.
- Urgent Needs category-to-DB mapping was bridged by name similarity; not yet verified in-browser that the right example needs appear under each category — user asked to click through and confirm.
- Recent volunteer-section copy changes not yet confirmed by user in-browser.
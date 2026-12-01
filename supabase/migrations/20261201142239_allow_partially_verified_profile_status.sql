/*
# Allow the "partially verified" profile status

## Plain-English summary
Approving a volunteer registration whose identity document could not be confirmed
sets the applicant's profile to "partially verified". The profile status column only
allowed four values and rejected that one, so every approval of such a request failed.
This migration adds "partially verified" to the list of allowed statuses.

## 1. Changes
- `user_profiles.verification_status` check constraint now also accepts `partially_verified`.
- No rows are modified.

## 2. Security
- None; a data-integrity constraint change only.
*/

ALTER TABLE public.user_profiles DROP CONSTRAINT user_profiles_verification_status_check;

ALTER TABLE public.user_profiles
  ADD CONSTRAINT user_profiles_verification_status_check
  CHECK (verification_status IN ('not_verified', 'in_verification', 'partially_verified', 'verified', 'rejected'));

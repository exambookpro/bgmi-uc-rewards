# BGMI UC Rewards

A static frontend for the BGMI UC Rewards project. The application is designed to work with the project's Supabase Edge Functions; it does not store or generate redeemable UC codes in the browser.

## Current backend
- Supabase project: `vhvormaiwxycpxooufce` (Mumbai, India)
- Edge Functions:
  - `get-progress`
  - `claim-daily-reward`
  - `admin-manage-codes`
- Daily reward rule: 3 distinct server-verified offer completions on the India calendar date, with one 60 UC claim per user per India date.

## Important release requirements
1. Configure Supabase URL and the public anon/publishable key in the app's Settings panel, or replace the placeholders in `assets/config.js` before deployment.
2. Implement real Supabase Auth before enabling user-specific progress and claims.
3. Integrate an authorized offer partner's server-to-server completion callback. Never trust browser redirects or client-side events as proof of an offer completion.
4. Load only legitimate, unused 60 UC reward codes obtained through authorized channels into the protected inventory.
5. Test the entire flow with test users and test codes before public launch.

**No UC reward is currently guaranteed.** The Supabase tables were empty at project setup, and offer-partner verification and legitimate reward inventory still need to be configured.

## Deploy with GitHub Pages
Repository Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save. The workflow in `.github/workflows/pages.yml` also supports automatic deployment when GitHub Pages is configured to use GitHub Actions.

## Security
- Do not put a Supabase service-role key, admin secret, offer partner secret, or reward codes in this repository.
- The browser must never write directly to `offer_completions`.
- Admin code management must be performed by an authenticated admin through the protected Edge Function.

# BGMI UC Rewards

A static frontend for the BGMI UC Rewards project, connected to Supabase Edge Functions.

## Backend
- Supabase project: `vhvormaiwxycpxooufce` (Mumbai, India)
- Edge Functions: `get-progress`, `claim-daily-reward`, `admin-manage-codes`
- Daily rule: 3 distinct server-verified offer completions on the India calendar date; one 60 UC claim per user per India date.
- Browser authentication: Supabase email magic link. The browser uses only the publishable key.

## Required configuration before testing sign-in
In Supabase Dashboard → Authentication → URL Configuration, add the exact GitHub Pages URL to Redirect URLs:
`https://exambookpro.github.io/bgmi-uc-rewards/`
Also set the Site URL to that URL if this will be the production frontend.

## Required before public launch
1. Configure GitHub Pages: Repository Settings → Pages → Build and deployment → Source → GitHub Actions.
2. Confirm the Supabase redirect URL above is allowlisted.
3. Implement an authorized offer partner's server-to-server completion callback. Never trust browser redirects or client-side events as proof of an offer completion.
4. Load only legitimate, unused 60 UC reward codes obtained through authorized channels into the protected inventory.
5. Test sign-in, progress, duplicate claims, out-of-stock handling and code redemption end-to-end.

**No UC reward is currently guaranteed.** Offer-partner verification and legitimate reward inventory are not yet configured, and the database was empty at project setup.

## Security
- Never commit a Supabase service-role key, secret key, admin secret, offer partner secret, or reward codes to this repository.
- The browser must never write directly to `offer_completions`.
- Admin code management must be performed by an authenticated admin through the protected Edge Function.
- The claim function validates the user's Supabase JWT and performs the claim server-side.

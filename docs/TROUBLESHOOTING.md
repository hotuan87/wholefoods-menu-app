# Troubleshooting — wholefoods-menu-app

## 1. 401 from Menu API
**Cause:** `RAYDIANT_MENU_API_KEY` missing or invalid.
**Fix:** Set the key in `.env.local` from the Raydiant Developer Portal.

## 2. Empty menu boards
**Cause:** Menu groups don't have expected tags for the route.
**Fix:** Verify the menu ID in the Raydiant portal has groups tagged correctly.

## 3. TypeScript build errors
**Cause:** Type mismatch from Menu API response changes.
**Fix:** Check `types/` definitions against the API response structure. Run `npm run build` to surface all type errors.

## 4. Stale data on Raydiant device
**Fix:** Verify `Cache-Control: max-age=1` is set. Force device sync in Raydiant dashboard.

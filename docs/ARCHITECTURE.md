# Architecture — wholefoods-menu-app

## System Overview

```
Raydiant Player → Wholefoods App (Next.js/Vercel) → Raydiant Menu API
                         ↓
                   Cache-Control headers
                   (offline support)
```

## Pages

| Route | Description |
|-------|-------------|
| `/menu-boards/juices` | Juices menu board |
| `/menu-boards/smoothies` | Smoothies menu board |

Both pages use `getServerSideProps` to fetch from the Raydiant Menu API using `?menu=<menuId>&depth=5`.

## Key Modules
- `utils/index.ts` — `getTag(tags, tagName)` extracts value from `key:value` tag strings
- `types/` — TypeScript type definitions for Menu API responses
- `components/` — Reusable display components (Heading, Footnote, etc.)

## Deployment
Vercel — automatic on push to `main`. Environment variables set in Vercel dashboard.

# CLAUDE.md — wholefoods-menu-app

## What This Project Is

A **Next.js 12 TypeScript menu display app** deployed on Vercel that renders Whole Foods Market menu boards (Juices and Smoothies) for the Raydiant digital signage platform. Fetches menu data from the Raydiant On-Brand Menu API via `getServerSideProps`. Styled with Tailwind CSS.

## Ownership & Stakeholders

- **Repo:** `mirainc/wholefoods-menu-app` → forked to `hotuan87/wholefoods-menu-app`
- **Platform context:** Raydiant CX platform — custom branded digital menu
- **API:** Raydiant On-Brand Menu API (`https://menu-api.raydiant.com`)
- **Deployment:** Vercel

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 12.1.6 |
| UI | React 18, TypeScript, Tailwind CSS v3 |
| Data fetching | `getServerSideProps` (SSR) |
| Menu API | Raydiant On-Brand Menu API v1 |
| Lint | ESLint + `eslint-config-next` |
| Test runner | Vitest + TypeScript (added by harness) |

## File Structure

```
pages/
  _app.tsx           # Global styles and layout
  _document.tsx      # Custom HTML document
  menu-boards/
    juices.tsx       # Juices menu board (SSR)
    smoothies.tsx    # Smoothies menu board (SSR)
components/          # Reusable UI components
  ExtraItem.tsx
  Footnote.tsx
  Heading.tsx / Heading2.tsx / Heading3.tsx
  MainLayout.tsx
  MenuItemDescription.tsx
  MenuItemHeading.tsx
  Subheading.tsx
utils/
  index.ts           # getTag() utility
types/               # TypeScript type definitions
styles/              # Global CSS + Tailwind
```

## Display URLs

```
/menu-boards/juices?menu={menuId}&footnote={text}
/menu-boards/smoothies?menu={menuId}&footnote={text}
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `RAYDIANT_MENU_API_KEY` | API key for the Raydiant On-Brand Menu API |

## Conventions & Guardrails

- **TypeScript strict mode** — All new files should be `.tsx`/`.ts`
- **Tailwind CSS** — Utility-first styling; no CSS Modules
- **SSR only** — All menu data fetched server-side via `getServerSideProps`
- **Cache-Control** — `max-age=1` minimum for Raydiant offline support (see `next.config.js`)

## What Comes Next

- Add CI (GitHub Actions)
- Add Vitest TypeScript unit tests
- Add coverage thresholds
- Add pre-commit hooks + commitlint

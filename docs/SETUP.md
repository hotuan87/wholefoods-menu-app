# Setup Guide — wholefoods-menu-app

## Prerequisites
- Node 18+
- npm or Yarn

## Quick Start

```bash
git clone https://github.com/hotuan87/wholefoods-menu-app.git
cd wholefoods-menu-app
npm install
cp .env.example .env.local  # fill in RAYDIANT_MENU_API_KEY
npm run dev
# Juices: http://localhost:3000/menu-boards/juices?menu=<menuId>
# Smoothies: http://localhost:3000/menu-boards/smoothies?menu=<menuId>
```

## Running Tests

```bash
npm run test:unit          # Vitest TypeScript unit tests
npm run test:coverage      # With coverage report
```

# 🧠 BarBrain

BarBrain is a visual bartender reference and training platform.

## Vision

BarBrain helps bartenders quickly identify spirits by bottle, learn cocktails, explore beer, wine, food, desserts, and manage inventories for multiple bars.

## MVP Goals

- Visual bottle library
- Cocktail reference
- Food & dessert reference
- Multiple bar inventories
- Bulk CSV imports
- Image matching
- Fast search
- Notes and custom tags

Built with:

- SvelteKit
- TypeScript
- PocketBase
- Netlify

## Local Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and fill in your PocketBase values.
3. Start the app with `npm run dev`.
4. Run `npm run check` before shipping changes.

Quick multi-bar bootstrap:

- Run `npm run bars:bootstrap` to create/update a basic set of Guild bar records (main, patio, lounge, events).

## Stack Notes

- The app shell uses a dark bartender palette tuned for mobile-first browsing.
- The admin import screen includes a CSV preview flow for bulk spirits and menu imports.
- PocketBase server helpers live under `src/lib/server` so future actions stay server-only.
- Netlify deployment is configured through `netlify.toml` and the SvelteKit adapter.

## Asset Layout

- Keep original source images in `assets/originals`.
- Keep import staging files in `imports/csv` and `imports/images`.
- Keep app-served optimized images in `static/images`.
- Start the MVP with a small representative image set, then expand through the import workflow.

# Grand Line Idle — expanded character catalogue

A browser-based One Piece fan game for GitHub Pages.

## Character catalogue
- Loads the named canon characters appearing in the TV anime, anime-only TV characters, and named characters exclusive to the theatrical One Piece movies.
- Excludes game-, novel-, stage-show- and live-action-only characters.
- Uses a public fan-maintained One Piece API when online. The catalogue is loaded in pages and merged by character name.
- Includes a small built-in starter roster as an offline fallback. The complete catalogue requires an internet connection on first load.
- Character names and catalogue metadata are used; no official character artwork is bundled.

The database is community-maintained and may not be perfectly exhaustive or current. The One Piece anime and franchise continue to add characters, so the catalogue can change as the upstream database is updated.

## Game features
- Roll and collect characters across six rarities.
- Unlimited character storage; choose exactly who earns Berries.
- Upgrade luck, crew slots and income.
- Character discovery index, search, filters and sorting.
- Boss battles, daily rewards, quests and rebirth.
- Browser autosave and up to 8 hours of offline earnings.

## Run locally
Open `index.html` in a modern browser. The character catalogue needs internet access; the built-in starter roster works offline.

## Publish with GitHub Pages
1. Create a GitHub repository.
2. Upload `index.html`, `style.css`, `game.js` and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/(root)`, then save.

## Save data
Progress is stored in the browser's `localStorage`; it does not sync between devices.

## Data source and attribution
Character catalogue source: [One Piece API](https://www.onepieceapi.com/), a fan-maintained, open-source database. This game uses the API's character names and metadata. Availability and completeness depend on that service.

This is a fan-made, non-commercial project and is not affiliated with or endorsed by Eiichiro Oda, Shueisha, Toei Animation, or other rights holders.

# Boba Range Finder

An English-first website for choosing boba tea shops in the San Gabriel Valley / greater east Los Angeles area by preference, distance, rating, and budget.

## Run locally

Because locale files are loaded with `fetch`, use a local static server:

```bash
python3 -m http.server 5173
```

Then open `http://localhost:5173`.

## Intentional localization bugs

This project intentionally includes i18n and localization defects for QA practice:

- Hard-coded English strings: `Open now`, `Details`, `shops found`, sort labels, modal copy, and update chips.
- Date formatting bug: shop dates always use `toLocaleDateString("en-US")`.
- Currency formatting bug: prices are manually formatted with `$${price.toFixed(2)}` and `USD`.
- Unit formatting bug: distances are always shown in miles.
- Text expansion bug: translated buttons, chips, headings, and card titles use fixed widths or truncation.
- Pluralization bug: result counts use English plural grammar for every language.
- Locale coverage bug: only visible labels use the locale files; shop descriptions and many controls remain English.
- Directionality bug: `dir` is never changed for right-to-left locales.

## Files

- `index.html` contains the page structure and deliberate hard-coded QA examples.
- `styles.css` contains the responsive layout and intentional truncation constraints.
- `app.js` contains selector behavior and several deliberate formatting bugs.
- `locales/` contains partial English, French, and Japanese locale files.

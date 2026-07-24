# AC-frontend

A simple, responsive **Coming Soon** landing page built with plain HTML, CSS, and JavaScript — no build step, no dependencies.

## Features

- Clean, modern dark UI with animated gradient background orbs
- Live countdown timer to launch (persisted in `localStorage`)
- Email "notify me" form with client-side validation
- Fully responsive (mobile → desktop)
- Zero dependencies — just open `index.html`

## Usage

Open `index.html` in any browser, or serve the folder:

```bash
# Python
python -m http.server 8000

# Node
npx serve
```

Then visit `http://localhost:8000`.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Page markup |
| `styles.css` | Styling & animations |
| `script.js` | Countdown + form logic |

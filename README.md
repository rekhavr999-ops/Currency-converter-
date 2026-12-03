# Currency Converter

A fast, responsive currency converter built with plain HTML, CSS and JavaScript. No frameworks and no build step.

## Features
- Converts between 150+ currencies using live exchange rates
- Swap button, instant results as you type, and a rate board for popular currencies
- Works offline using cached or sample rates
- Responsive layout, automatic dark mode, keyboard accessible

## Project structure
```
website/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    ├── images/        (empty, no images are needed)
    └── icons/
        └── favicon.svg
```

## Run locally
Open `index.html` in any modern browser. An internet connection is needed for live rates.

## Host on GitHub Pages
1. Create a new repository on GitHub, for example `currency-converter`.
2. Upload `index.html`, `style.css`, `script.js`, `README.md` and the `assets` folder to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to *Deploy from a branch*.
5. Choose the `main` branch and the `/ (root)` folder, then select **Save**.
6. After a minute your site is live at `https://YOUR-USERNAME.github.io/currency-converter/`.

## Data source
Exchange rates come from the free [ExchangeRate-API open endpoint](https://www.exchangerate-api.com/docs/free), which updates once a day and needs no API key. Rates are for information only.

## Customise
- Change colours in the `:root` block of `style.css`.
- Edit the `POPULAR` list at the top of `script.js` to change the rate board.

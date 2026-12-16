# Henry's Barber

A responsive, static website for Henry's Barber Unisex Salon.

## Run locally

No build step or package install is required. From the project directory, run:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Project files

- `index.html` — page content, metadata and salon details
- `styles.css` — responsive layout, themes and visual styles
- `script.js` — navigation, city filters, gallery and appointment interactions
- `assets/` — optimized images and web icons used by the site
- `assets/brand/henrys-barber-logo.ai` — editable logo source file

The site uses WebP for page imagery and keeps PNG favicon and Apple touch icon files for compatibility. Google Fonts are loaded remotely, with local font fallbacks.

The appointment form opens WhatsApp for branches with a published phone number; branches without one link visitors to Instagram. It does not store or submit form data to a backend.

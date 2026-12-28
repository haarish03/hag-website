# HAG website

The public website of HAG Next Solutions and its product, HAG Manufacturing OS. Plain HTML, CSS and JavaScript. Nothing has to be installed or built to show or publish it. Only a change to the 3D factory needs one command, below.

## See it on this computer

```bash
node serve.mjs        # http://localhost:4173, and the logo page at http://localhost:4173/brand/
```

## Before publishing

Put the address that should receive demo requests in `config.js`. The form opens the visitor's own email program or WhatsApp with the message written. The site itself sends and stores nothing.

## Publish

Every path is relative, so the folder works on any static host, at the top of a domain or below it.

## Files

| File | Content |
|---|---|
| `index.html`, `styles.css` | Page and styles |
| `flow.js` | The moving strands in the hero (WebGL, with `images/hero.webp` where it is not available) |
| `src/factory.js` | The 3D factory that the 500 pumps go through. After a change, run `npm ci && npm run build`, which writes `factory.js` with three.js inside |
| `main.js` | Navigation, the steps and counters of the factory, product screens, form |
| `brand/` | The logo as SVG and PNG. `node brand/build.mjs` writes the SVG files |
| `images/` | Screens of the real product with its sample data. Take them again when the product changes |
| `fonts/` | Archivo and Hanken Grotesk, under the SIL Open Font License |

Say only what the product does. The list under "What works, and what is still coming" follows the product's implementation tracker.

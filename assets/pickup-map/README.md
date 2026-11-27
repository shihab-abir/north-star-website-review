# North Star pick-up map (interactive)

One custom element, no dependencies, no build step on the website.

## Add it to a page

Copy this `web/` folder to the site (for example `assets/pickup-map/`), then:

```html
<north-star-pickup-map
  book-url="/book"
  phone="(469) 822-3401"></north-star-pickup-map>
<script src="/assets/pickup-map/north-star-pickup-map.js" defer></script>
```

`map-data.js` (1.4 MB, about 430 KB gzipped) loads by itself from the same folder when the map scrolls near the screen. Turn on gzip or brotli for `.js` on the host.
`index.html` is a demo page. Open it from a web server or by double-click.

## Attributes (all optional)

| Attribute | What it does |
|---|---|
| `book-url` | Shows a "Book a lesson" button in the info card. |
| `phone` | Shows a "Call ..." button in the info card. |
| `address-search="off"` | Turns off address lookup (see privacy). City, school and landmark search still work. |
| `outside-note` | Sentence shown for places beyond 15 miles. Default: "Call us and we will check what we can do." |
| `footnote` | Small text under the school-district chips (for example the "also serve" list). |
| `data-src` | URL of `map-data.js` if you host it elsewhere. |

Style hooks (CSS custom properties on the tag): `--nsm-orange`, `--nsm-ink`, `--nsm-cream`, `--nsm-font-display`, `--nsm-font-body`. Fonts default to the page's `--font-display` and `--font-body`, then Montserrat/Poppins and Cabin.

## What visitors can do

- Zoom and move: `+` `−` buttons, Ctrl or ⌘ + scroll, pinch, double-click, drag, arrow keys, `0` to reset.
- Tap or click any city, high school or landmark for a card with distance and free-pick-up status.
- Tap anywhere on the map to drop a pin and get the straight-line distance to North Star.
- Search a city, school or address, or use "Use my location".
- Pick a school district to highlight its cities and high schools.
- Show or hide high schools, landmarks, highway numbers and smaller towns.
- Full screen button. Layout switches between side panel and stacked by its own width.
- Reduced-motion setting is respected. The place list under "Browse all places" is a keyboard and screen-reader route to everything on the map.

## Privacy and limits

- Address search sends the typed address to OpenStreetMap's Nominatim service (public, no key, light use only). Use `address-search="off"` if you do not want that. "Use my location" runs in the browser and sends nothing.
- Distances are straight-line from the Google listing pin, not driving distance.
- Roads are major roads only (no side streets), so the useful zoom stops at 7x.

## Rebuild the data

From the parent folder: `node build-data.mjs && node build-web.mjs`. Edit the landmark, school and city lists in `build-data.mjs`; ISD links are in `build-web.mjs`.
Map data © OpenStreetMap contributors (ODbL). The credit is shown on the map.

# Font Assets Directory for Beta Redesign

To load the exact bespoke typefaces requested in the Master Redesign:
1. `pillar-regular.woff2` (Usage: Hero headings, large titles, display typography)
2. `akkordeon.woff2` (Usage: Body text, UI labels, descriptions, navigation)
3. `octo-squares.woff2` (Usage: Monospace indices, technical metrics, micro typography)

Place your licensed `.woff2` font files directly into this directory:
- `public/fonts/pillar-regular.woff2`
- `public/fonts/akkordeon.woff2`
- `public/fonts/octo-squares.woff2`

The `@font-face` rules in `src/components/beta/tokens.css` are pre-wired to load these files automatically, with high-quality Swiss typographic fallbacks (`Bodoni Moda` / `Playfair Display`, `Space Grotesk` / `DM Sans`, and `Fira Code`) active when the font files are not present.

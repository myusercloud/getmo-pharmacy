# Brand system

Extracted from the existing Getmo Homecare identity (logo artwork) rather than a generic pharmacy template.

## Colours

| Token | Hex | Usage |
|---|---|---|
| Brand 700 (deep purple) | `#452A7D` | Primary actions, logo mark, links |
| Brand 900 | `#2D1B52` | Dark brand surfaces |
| Accent 400 (teal) | `#64CCD7` | Highlights, secondary CTA, logo cross |
| Ink 900 (navy) | `#0B2738` | Primary text, admin shell |
| Cream 100 | `#F4F7F6` | Page background |
| Success / Warning / Danger | emerald / amber / red | Status only |

Full scales live in `frontend/src/app/globals.css` under `@theme`.

## Typography
- **Body:** system sans stack (fast, offline-safe, no external font fetch).
- **Display:** serif stack (Iowan Old Style / Palatino / Georgia) for editorial headings.
- Headings use tight tracking; eyebrows are uppercase with wide tracking.

## Logo
Recreated lockup in `frontend/src/components/shop/logo.tsx`: purple circular mark with a white "g", overlapping teal cross, plus the `getmo` wordmark and `HOMECARE` sublabel. Replace with the official vector asset when available.

## Design principles
Premium, modern, minimal, trustworthy, spacious. Avoid blue-and-white pharmacy clichés, heavy gradients, glassmorphism and decorative clutter. Consistent product cards, restrained motion, accessible contrast, mobile-first.

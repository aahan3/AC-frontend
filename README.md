# AC-frontend — AADI

Landing page for **AADI (Art, Architecture, Design India)**, built to match the
`Data/Website Work.pdf` design. Plain HTML, CSS and JavaScript — no build step,
no dependencies, no external requests.

## Sections

| Section | Content |
|---------|---------|
| Header | AADI logo, tagline, nav (About us / Workshops / Exhibitions / Publications), social icons |
| Hero | "An initiative dedicated to Indian architecture, craft and design." over the measured-drawing artwork |
| About us | Six-point mission list + staggered image cards (workshops, on-site documentation, research & publications, exhibitions) |
| Research | Publication list (1992–2019), "Browse and Buy Now!" call to action, two book covers |
| Our Speakers | Auto-advancing carousel of all 11 speaker portraits |
| Contact Us | Email, phone, business hours, newsletter sign-up, address, social links |

## Behaviour

- Sticky header with a scroll shadow and a mobile menu
- Hero brick reveal (**currently off** — `BRICK_REVEAL` in `script.js`): the
  cursor lays terracotta bricks over the drawn masonry
  on a canvas — whole bricks, staggered courses, open mortar joints and a
  ragged outline, with the drawing multiplied through so the line work stays
  readable. `hero-brick-mask.png` confines it to the built mass: the region is
  the hand-drawn outline in `Data/outline.png`, intersected with the artwork's
  own silhouette so the edge stays crisp. It is an alpha mask — canvas
  `destination-in` reads alpha, not luminance. The effect is off for coarse
  pointers
- Speakers carousel: advances every 3.5s, pauses on hover, focus, touch, when
  the section scrolls out of view or the tab is hidden, and under
  `prefers-reduced-motion`; arrows and drag/swipe still work
- Newsletter form with client-side validation (no backend yet — see below)
- Reveal-on-scroll animations, disabled under `prefers-reduced-motion`
- Responsive from 320px up; two-column layouts collapse at 900px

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

| Path | Purpose |
|------|---------|
| `index.html` | Page markup |
| `styles.css` | Styling and responsive rules |
| `script.js` | Nav, carousel, newsletter form, reveal animations |
| `assets/img/` | Images extracted from the design PDF and optimised |
| `assets/fonts/` | Poppins (Light / Regular / Medium / Bold), self-hosted |
| `Data/` | Source design files (InDesign, PDF, original-resolution links) |

## Notes

- The newsletter form only validates and shows a confirmation message; wire
  `#subscribeForm` to a mailing-list endpoint when one exists.
- Social links point at generic Instagram/LinkedIn/WhatsApp URLs — swap in the
  real handles.
- All 11 portraits from `Data/Speakers.zip` are in the carousel, but only three
  are named in the source document. The other eight have an empty
  `<figcaption>` with the source filename in a comment beside it — drop the
  names in there.

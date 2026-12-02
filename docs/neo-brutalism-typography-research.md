# Neo-Brutalism Typography — Research Notes

> Collected for later conversion into a reusable skill. Captures the principles,
> recommended fonts, proven pairings, and how they were wired into this project's
> revertible `.neo-brutalism` theme.

## Core principles

Neo-brutalism treats type as a **structural element**, not decoration.

- **Weight pushed to extremes** — Black / ExtraBold / ultra-wide cuts for
  headlines. Headlines act as visual "anchors" that demand attention through
  sheer size and weight.
- **High-contrast pairing** — one loud, chunky display face vs. one plain,
  highly legible body face. Not everything should shout.
- **Raw / quirky over polished** — grotesques and geometric sans with
  personality; condensed, stretched, or stenciled letterforms welcome.
- **Monospace for "metadata"** — labels, nav, tags, numbers, captions. A
  signature neo-brutalist move.
- **Weight recipe** — Bold/Black (700–900) headings · Regular (400) body ·
  SemiBold (600) emphasis · ALL-CAPS + wide letter-spacing on short display lines.

## Recommended fonts (free on Google Fonts unless noted)

### Display / headlines
- **Archivo Black** — repeatedly called "the king of neobrutalist fonts"; thick,
  geometric. Safe default. (Single weight — already black at 400.)
- **Anton** — single ultra-heavy weight; punchy headlines.
- **Bebas Neue** — tall, condensed; best ALL-CAPS with extra tracking.
- **Syne** — gets *wider* as it gets heavier; experimental/loud titles.
- **Space Grotesk** — softer, modern SaaS-flavored neobrutalism.
- **Oswald** — condensed, strong vertical stress; good subheads.
- **Rubik** — rounded but geometric; modern/SaaS neobrutalism.
- Premium heavyweights: **Monument Extended** (~$40+), **Druk** (~$99+) — display sizes only.
- Others cited: **Black Ops One** (stenciled, use sparingly), **Climate Crisis**
  (48px+ statements), **Lexend Mega**, **Public Sans**, **Mabry Pro**, **Bebas Kai**.

### Body / supporting
- **Inter**, **Work Sans**, **IBM Plex Sans**, **Darker Grotesque** (20px+),
  **Roboto**, **Sora**, **Plus Jakarta Sans**, **Bricolage Grotesque**.
- Let the headline do the shouting; body stays plain and readable.

### Monospace / accents (labels, tags, numbers)
- **Space Mono** (pairs natively with Space Grotesk), **JetBrains Mono**,
  **IBM Plex Mono**, **Courier Prime** (typewriter), **Silkscreen** (blocky, retro-screen).

## Proven pairings
- **Archivo Black** (headings) + **Space Grotesk** or **Inter** (body) — the classic.
- **Space Grotesk** (headings) + **Space Mono** (labels/meta) — retro-futurist.
- **Anton / Bebas Neue** (ALL-CAPS heroes) + **Inter** (body) — maximum punch.
- Single-family option: **Work Sans** — ExtraBold headings, Regular body.

## How it was applied in this project (CELS Energy site)

The base site used **Outfit** (headings) + **Figtree** (body) — clean/SaaS, not
brutalist. The neo-brutalism skin overrides, **scoped to the `.neo-brutalism`
class only**:

- **Headings → Archivo Black** (`--font-heading`, weight 400, letter-spacing -0.02em)
- **Body → Inter** (`--font-sans`, falls back to Figtree)
- **Small uppercase labels/badges → Space Mono** (`--font-mono-neo`, via
  `.neo-brutalism [class*="uppercase"]`)

### Files touched (all revertible)
1. `src/styles.css` — inside the clearly-delimited
   `NEO-BRUTALISM THEME — START … END` block (font vars + the two rules above).
   Delete the block to revert.
2. `src/routes/__root.tsx` — two parts:
   - the `neo-brutalism` class on `<html>` (toggle the whole skin on/off), and
   - the Google Fonts `<link>` `href` now also loads Archivo Black, Inter, and
     Space Mono. Restore the original href to drop them:
     `family=Figtree:wght@400;500;600;700&family=Outfit:wght@500;600;700;800`

Nothing outside the `.neo-brutalism` scope uses these, so removing the class
restores the original design instantly; deleting the CSS block + restoring the
font href removes every trace.

## Sources
- [neobrutalism.com — 14 Best Fonts for Neobrutalism Design](https://neobrutalism.com/blog/14-best-fonts-neobrutalism-design)
- [kristi.digital — My Favourite Fonts for Neobrutalist Web Design](https://blog.kristi.digital/p/my-favourite-fonts-for-neobrutalist-web-design)
- [Design Tuts+ — Trend Watch: Neo Brutalism Typography](https://design.tutsplus.com/articles/trend-watch-neo-brutalism-typography--cms-108748)
- [Marc Friedman — Neo Brutalism Web Design: Traits, Colors, Fonts & Examples](https://www.marcfriedmanportfolio.com/blog/neo-brutalism-design-guide/)
- [Made Good Designs — Neobrutalism in Web Design: The Anti-Design Trend Explained](https://madegooddesigns.com/neobrutalism-web-design/)
- [Medium (sepidy) — How can I design in the Neo Brutalism style?](https://medium.com/@sepidy/how-can-i-design-in-the-neo-brutalism-style-d85c458042de)
- [Fluxes — 65 Best Free Brutalist Fonts](https://freebies.fluxes.com/blog/best-free-brutalist-fonts/)
- [Design Pieces — Neobrutalist design resources](https://www.designpieces.com/2026/08/brutalist-design-resources/)

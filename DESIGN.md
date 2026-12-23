# DESIGN.md — Nếp Tre Storefront

## Visual World & Mode
- **Brand:** Nếp Tre — Vietnamese artisanal bamboo & rattan craft storefront (*Giữ nếp Việt trong từng sợi đan*).
- **Mode:** **Persuade** on landing & story sections; **Operate** on catalog filtering, product configuration, cart, and checkout flows.
- **Material & Tone:** Warm natural bamboo ivory, toasted rattan brown, deep bamboo-leaf green, and quiet editorial restraint. No synthetic gradients, no nested card-in-card boxes, no decorative eyebrow kickers above headings.

## Color Tokens

| Role | Token / Hex | Contrast & Usage |
|---|---|---|
| Canvas Ivory | `#FAF8F4` | Primary page background |
| Warm Parchment | `#F2ECE1` | Secondary band / media frame background |
| Card Surface | `#FFFFFF` | Elevated product & filter surfaces |
| Border Hairline | `#E2D7C5` | 1px subtle structural divider |
| Primary Ink | `#2A1D13` | Headings & primary copy (≥ 14:1 on Ivory) |
| Secondary Ink | `#524236` | Body copy & descriptions (≥ 7.5:1 on Ivory) |
| Muted / Placeholder Ink | `#6B5B4E` | Input placeholders & captions (≥ 5.2:1 on White) |
| Deep Bamboo (Primary CTA) | `#2C5E2E` | Primary actions, prices, active states (≥ 7.2:1 with `#FAF8F4`) |
| Deep Bamboo Hover | `#224924` | Primary button hover state |
| Toasted Rattan | `#7A4E2A` | Craft provenance & warm accents |
| Sunlit Straw | `#F5E2AC` | Accent text exclusively on dark espresso/green surfaces (`#244D26`, `#1C120B`, `#2B1A10`) |
| Espresso Footer | `#2B1A10` | Footer surface with `#FAF8F4` / `#E2D7C5` text |

## Typography
- **Display / Headings:** `Playfair Display`, Georgia, serif (`font-serif-heading`). Balanced wrapping (`[text-wrap:balance]`), tracking floor `-0.025em`.
- **Body / UI:** `Be Vietnam Pro`, system-ui, sans-serif. Body measure `65–75ch`, line-height `1.6`.
- **Numbers & Prices:** Always use `tabular-nums` (`font-variant-numeric: tabular-nums`) on prices, quantities, ratings, and fund totals.

## Elevation, Radius & Surfaces
- **Declare elevation once:** Use *either* a `1px` hairline border (`border-[#E2D7C5]`) *or* a soft offset shadow — never stack wide drop shadows under 1px borders.
- **No nested cards:** Inside a bordered section or card, separate sub-groups with hairlines (`divide-y` / `divide-x`) or warm surface tints (`#FAF8F4` / `#F2ECE1`), never inner bordered cards.
- **Radii:** Cards `12px–16px` (`rounded-xl` / `rounded-2xl`); small interactive controls & chips `rounded-full`.
- **Image Overlays:** Any text placed over photography must sit on a guaranteed CSS scrim (`rgba(22, 14, 9, 0.88)` → `0.55` → `0.15`) or a solid/95%-opaque frosted surface with ≥ 4.5:1 contrast.

## Craft Floor Rules (Impeccable)
- No eyebrow / kicker labels above section or hero headings.
- No decorative section numbers (`01`, `02`, `03`) unless sequence carries functional meaning.
- No one-sided accent bars (`border-l-2`) on rounded boxes.
- No CSS dot-grid or stripe textures on backgrounds unless backed by a canvas/blueprint subject.
- Theme browser surfaces: `caret-color`, `selection`, `focus-visible`, `text-underline-offset`, and scrollbars from the Nếp Tre palette.

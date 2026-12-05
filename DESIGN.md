# Country Explorer: design notes

Written by hand from the design plugin's rules (its scripts were not available in this environment).

## Scene and mode
Someone browsing at a desk or on a phone in daylight, looking things up and comparing. Operate/read surface.
Light ground, because flags are the colour on the page and the page should stay quiet around them.

## World
Quiet cartography. Cool sea-grey ground, deep teal ink, one teal accent for actions. The globe is the one dark,
saturated object (ocean teal, land in grey-green, the selected country in amber). Restrained palette: colour only
where it has a job (action, selection, location).

## Tokens
- Ground #eaf1f1, paper #ffffff, ink #0c2a33, secondary ink #364f57, tertiary #4b646b, line rgba(12,42,51,.14)
- Accent teal #0b7a83 (actions, saved, focus); amber #f2a51d only on the globe
- Type: Bricolage Grotesque for country names and headings (600-700), Hanken Grotesk for everything else. Tabular numerals.
  Display max 3.75rem; body measure under 65ch.
- Flags are real images with a hairline outline and a soft offset shadow. No emoji, no decorative flags.

## Structure (what it refuses)
- Countries are a flag wall (imagery, no card chrome) or a table, never a grid of identical icon-heading-text cards.
- No eyebrow labels, no section numbers, no gradient text, no glass, no coloured side borders.
- Sections on the country page are separated by hairlines, not nested boxes.

## Motion (GSAP via useGSAP; reduced motion honoured everywhere)
- Signature: the globe. Hover a country and it turns there (0.9-1.4 s, power3.inOut, shortest way round).
  The next globe starts where the last stopped, so opening a country continues the movement.
- Country page: the flag wipes in (clip-path), the name settles, the population counts up. Nothing else on the page enters.
- Explore: the first 16 flags settle in once; later filter changes only fade quickly (0.22 s).
- Compare: bars grow from the left.
- Controls: press scale .97 in 160 ms; hover only on real pointers.
- Reduced motion: no spin, no counting, no wipes; the globe jumps and stays still.

## Browser surfaces
Selection colour, caret, thin scrollbars, focus ring (teal, 2px), underline offset and tabular figures are all themed.

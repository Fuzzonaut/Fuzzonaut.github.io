---
name: fuzzonaut.me
description: A tiny explorable solar system where the sun is home and each planet is a section.
colors:
  space: "#05060b"
  ink: "#f4f1fb"
  ink-soft: "#c9c6dd"
  ink-faint: "#8f8db0"
  deck: "#12153a"
  deck-line: "#23285a"
  orbit: "rgba(214, 220, 255, .16)"
  sun-yolk: "#ffc93c"
  sun-rim: "#ffb229"
  sun-ink: "#4a2600"
  halo-amber: "#ffb02e"
  halo-orange: "#ff8a2a"
  halo-red: "#ff5a36"
  pill-ink: "#160d2e"
  tidepool-teal: "#1fb5a5"
  tidepool-teal-hi: "#62dccc"
  tidepool-teal-shade: "#5b6fd8"
  nebula-coral: "#ff6b81"
  nebula-coral-hi: "#ff9aaa"
  nebula-coral-shade: "#a86ad8"
  far-violet: "#7c5cff"
  far-violet-hi: "#a993ff"
  far-violet-shade: "#9a84e6"
  ember-orange: "#ff9f43"
  ember-orange-hi: "#ffc078"
  ember-orange-shade: "#c86a9a"
  moon-butter: "#ffd166"
  moon-mint: "#5ee6c8"
  moon-bubblegum: "#ff9ecb"
  moon-ice: "#9fd3ff"
typography:
  display:
    fontFamily: "Gabarito, ui-rounded, Segoe UI, system-ui, sans-serif"
    fontSize: "calc(clamp(120px, 22vmin, 236px) * .155)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Gabarito, ui-rounded, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 4.4vw, 3.4rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Gabarito, ui-rounded, Segoe UI, system-ui, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 700
  body:
    fontFamily: "Gabarito, ui-rounded, Segoe UI, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Gabarito, ui-rounded, Segoe UI, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.3
  small:
    fontFamily: "Gabarito, ui-rounded, Segoe UI, system-ui, sans-serif"
    fontSize: ".95rem"
    fontWeight: 600
rounded:
  chip: ".3em"
  sheet: "26px"
  deck: "28px"
  pill: "99px"
spacing:
  hop-gap: ".35rem"
  pill-gap: ".6rem"
  paragraph: ".9rem"
  deck-top: "1.5rem"
  section: "1.9rem"
components:
  panel:
    backgroundColor: "{colors.deck}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.deck}"
    padding: "1.5rem clamp(1.5rem, 2.6vw, 2.4rem) 1.75rem"
    width: "min(30rem, 42vw)"
  panel-sheet:
    backgroundColor: "{colors.deck}"
    rounded: "{rounded.sheet}"
  pill-projects:
    backgroundColor: "{colors.far-violet-hi}"
    textColor: "{colors.pill-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: ".55rem 1.15rem"
    height: "44px"
  pill-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.pill-ink}"
  planet-tag:
    backgroundColor: "rgba(5, 6, 11, .55)"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: ".15em .7em .2em"
  planet-tag-hover-about:
    backgroundColor: "{colors.tidepool-teal-hi}"
    textColor: "{colors.pill-ink}"
  sun-label:
    backgroundColor: "{colors.sun-yolk}"
    textColor: "{colors.sun-ink}"
    typography: "{typography.display}"
    rounded: "{rounded.chip}"
    padding: ".22em .24em .24em"
  back-link:
    textColor: "{colors.ink-faint}"
    typography: "{typography.small}"
    rounded: "{rounded.pill}"
    padding: ".35rem .75rem .35rem .5rem"
  back-link-hover:
    backgroundColor: "{colors.deck-line}"
    textColor: "{colors.ink}"
---

# Design System: fuzzonaut.me

## Overview

**Creative North Star: "The Pocket Cosmos"**

fuzzonaut.me is a tiny, toy-like universe you can poke. The page is an orrery rather than a document: a warm sun sits at the center as home, four illustrated planets ride thin tilted orbits as the sections, and moving around the site means the camera flying to a planet. Content lives on one flat deck that slides in beside whichever planet you visited. Everything else is sky.

The illustration language is explainer-style flat vector art: solid saturated fills, no outlines, one hard-edged shadow crescent and one soft light rim per sphere, and simple geometric surface detail (bands, craters, continents, clouds, rings, moons). It reads like a science-explainer diagram that got friendly. It is drawn in its own hand, never traced from or styled after any particular studio. Under it all sits the starfield kept from the original site: a twinkling canvas of cool and warm points over near-black, with a faint nebula wash and the occasional shooting star.

Density is low and the type is loud. One heavy, rounded geometric sans (Gabarito) does every job, set in lowercase, so the system reads as casual and handmade rather than corporate.

**Key Characteristics:**
- Flat vector spheres: solid fills, no strokes, hard shading, simple geometric detail.
- Sun-lit: every shadow points away from the sun, live, as planets orbit.
- One color per planet, carried through everything that belongs to it.
- Depth from parallax layers (stars, orbits, sun, planets, deck), with glow only as a secondary accent on the sun.
- Lowercase voice and a single heavy rounded sans.

## Colors

A near-black sky with candy-bright, fully saturated planet hues, one warm sun, and a deep navy deck for reading.

### Primary
- **Sun Yolk Yellow** (`sun-yolk`): the sun disc, the fill behind the "fuzzonaut" label, text selection, and the focus ring inside the deck. It is home, so it is the only color that is never a section.
- **Sun Rim** (`sun-rim`): the slightly deeper edge ring of the sun disc.
- **Sun Ink** (`sun-ink`): dark brown text set on the sun yolk.
- **Halo Amber / Halo Orange / Halo Red** (`halo-amber`, `halo-orange`, `halo-red`): three concentric halo discs around the sun, screen-blended at .34 / .2 / .11 opacity, stepping warmer as they go out.

### Secondary: the planet hues
Each planet owns a trio: a base fill, a lighter `-hi` tint for type and controls on the deck, and a `-shade` hue multiplied in for its night side.
- **Tidepool Teal** (`tidepool-teal`, `-hi`, `-shade`): the about planet, an ocean world with leaf-green continents and white cloud lozenges.
- **Nebula Coral** (`nebula-coral`, `-hi`, `-shade`): the blog planet, banded and ringed with peach rings.
- **Far Violet** (`far-violet`, `-hi`, `-shade`): the projects planet, cratered, with four moons.
- **Ember Orange** (`ember-orange`, `-hi`, `-shade`): the games planet, the largest, banded like a gas giant with a red storm spot.

### Tertiary: moons
- **Butter / Mint / Bubblegum / Ice** (`moon-butter`, `moon-mint`, `moon-bubblegum`, `moon-ice`): one moon per public project. The same hue marks that project's dot in the repo list, so a moon and its list row are visibly the same object.

### Neutral
- **Deep Space** (`space`): page background and the sky the starfield is drawn on.
- **Starlight Ink** (`ink`): primary text on space and on the deck; headings of list rows.
- **Soft Ink** (`ink-soft`): panel body copy.
- **Faint Ink** (`ink-faint`): hints, asides, the back link, inactive hop links.
- **Deck Navy** (`deck`): the flat content panel surface.
- **Deck Line** (`deck-line`): 1px dividers inside the deck and the back link's hover fill.
- **Orbit Haze** (`orbit`): thin orbit ellipses at rest.
- **Pill Ink** (`pill-ink`): near-black violet text set on any planet `-hi` fill.

### Named Rules
**The Planet Owns Its Color Rule.** A planet's hue follows it everywhere it appears: its orbit lights up in the base hue when it is hovered or visited, the deck heading and pill buttons use its `-hi` tint, aside links use the `-hi` tint, and its hop dot uses the base hue. A new section gets a new planet with its own trio, never a borrowed one.

**The Sun Is Home Rule.** Sun yellow is reserved for home and for focus inside the deck. No section planet may be yellow.

**The Saturated Shadow Rule.** A night side is never black or grey. It is the planet's own `-shade` hue with `mix-blend-mode: multiply`, so shadows stay saturated and colored. Moons and the small list dots, which have no hue trio, take a hard crescent of translucent deep navy (rgba(14, 10, 50, .4)) instead.

## Typography

**Display Font:** Gabarito (self-hosted variable woff2, weights 400 to 900), with ui-rounded, Segoe UI, system-ui fallback
**Body Font:** Gabarito, same stack

**Character:** one heavy, rounded geometric sans doing every job. Weight carries the hierarchy (400 body, 600 to 700 controls, 800 headings); size jumps are large and few.

### Hierarchy
- **Display** (800, scaled to the sun at 15.5% of its diameter, line-height 1, -0.02em): the "fuzzonaut" name set inside the sun. Only one instance exists.
- **Headline** (800, clamp(2.4rem, 4.4vw, 3.4rem), line-height .95, -0.035em): the deck heading, one per planet, in the planet's `-hi` tint.
- **Title** (700, 1.1rem): small subheads inside the deck, in Starlight Ink.
- **Body** (400, 17px, 16px under 760px, line-height 1.6): panel copy, max 60ch.
- **Label** (700, 1rem, line-height 1.3): planet tags and pill buttons.
- **Small** (500 to 600, .95rem): the "pick a planet" hint (500, +0.02em), the back link, hop links, asides and repo descriptions.

### Named Rules
**The Lowercase Voice Rule.** Interface text is lowercase: labels, headings, hints, buttons, link text. Proper names keep their real spelling (repo names such as ECG_Classification, acronyms such as IDH and MRI), and longer copy written by Fuzzonaut in its own casing is kept as written.

**The One Family Rule.** Gabarito does everything. Hierarchy comes from weight and size, never a second face.

## Layout

The layout is a scene, not a grid. The sun is centered in the viewport at clamp(120px, 22vmin, 236px). Four orbits are tilted ellipses spread from the sun's edge to fill the viewport; planet size is a fraction of the short viewport side (about 6 to 11 percent, floored at 44px) and grows 1.35x in portrait. Planets nearer the viewer (lower on the ellipse) sit in front of the sun and scale up to 1.0; far planets drop to 0.86 behind it. The body never scrolls.

Visiting a planet moves the whole stage as one layer: the camera translates and scales (1.6x to 3.2x) to put the planet left of center, and the system stops so it lands on a still planet. The deck then slides in on the right at min(30rem, 42vw), vertically centered, inset clamp(16px, 4vw, 64px).

Under 760px the deck becomes a bottom sheet (full width, max 64svh, top corners rounded) and the camera frames the planet in the space above it. The back link is pinned to the top of the sheet.

Inside the deck, rhythm is loose: .9rem between paragraphs, 1.9rem before a subhead, .6rem between pills, and 1px Deck Line rules between list rows and above the hop row.

## Elevation & Depth

Depth is layered space, built from parallax planes rather than shadows: the starfield canvas (stars drift at speeds set by their depth), the orbit lines, the sun, the planets (depth-sorted in front of or behind the sun by orbit position, with a small scale change), and finally the deck. Glow is secondary and belongs to the sun alone: three screen-blended halo discs that breathe slowly (7s, staggered).

Sphere shading is flat and hard-edged: one dark crescent and one light rim (white at 25% opacity), both clipped to the disc.

### Shadow Vocabulary
- **Deck lift** (`box-shadow: 0 24px 60px -12px rgba(0, 0, 0, .55)`): the only box shadow in the system, under the content deck so it separates from the sky. Nothing else casts one.

### Named Rules
**The Light Comes From The Sun Rule.** Every planet's shadow crescent and every moon's dark half faces directly away from the sun, recalculated each frame as the body moves. A sphere drawn anywhere in this world, including small dots and icons, carries a crescent that obeys this direction.

**The Glow Belongs To The Sun Rule.** Planets, decks and controls do not glow. Light sources glow; lit objects are flat.

## Shapes

Circles and capsules. Planets, moons, list dots and hop dots are perfect circles. Controls are capsules (99px radius). The deck has a soft 28px corner (26px on the top corners only when it is a bottom sheet). The sun label is a small rounded chip (.3em).

Surface details are simple geometry clipped to the sphere: wavy horizontal bands, two-tone craters (light rim circle with a darker offset core), blobby continents, cloud lozenges built from a rounded bar plus two circles, and ellipse rings split front and back around the planet.

### Named Rules
**The No-Line Rule.** Illustration has no outlines. Shapes are solid fills that meet edge to edge. Strokes exist only where the object itself is a line: orbit paths and planetary rings, and the 1px Deck Line dividers and 2px focus rings of the interface.

## Components

### Buttons (pills)
Chunky, bright and tactile.
- **Shape:** capsule (99px), min-height 44px, padding .55rem 1.15rem.
- **Fill:** the current planet's `-hi` tint with Pill Ink text, Label type. External links end in a small arrow icon drawn with the same rounded stroke as the back chevron.
- **Hover / Active:** fill turns white and the pill lifts 2px (`transform .3s`, ease-out `cubic-bezier(.16, 1, .3, 1)`); pressing drops it back.
- **Focus:** 2px Sun Yolk outline, 3px offset.

### Planet tags
- **Style:** lowercase label centered below each planet, on a translucent Deep Space capsule (.55 alpha).
- **Hover / Focus:** the capsule fills with the planet's `-hi` tint and text turns Pill Ink; the planet scales to 1.1x; keyboard focus draws a 2px `-hi` ring 8px off the planet.
- **While visiting:** tags and the hint fade out; other planets dim to 45%.

### Cards / Containers (the deck)
- **Corner Style:** 28px, 26px top corners as a bottom sheet.
- **Background:** Deck Navy, flat.
- **Shadow Strategy:** the single Deck lift shadow.
- **Border:** none.
- **Internal Padding:** 1.5rem top, clamp(1.5rem, 2.6vw, 2.4rem) sides, 1.75rem bottom.
- **Motion:** fades in and slides 48px from the right (40px up as a sheet), delayed .55s so it arrives after the camera.

### Navigation
- **Back link ("back to the sun"):** Small type in Faint Ink with a rounded chevron; hover brightens to Starlight Ink on a Deck Line capsule. Escape, clicking the sun and browser back all do the same thing.
- **Hop row:** the other planets listed at the foot of the deck, each led by a 10px dot in that planet's base hue; Faint Ink, Starlight Ink on hover. The current planet is hidden.

### Repo list
Rows divided by 1px Deck Line rules; each row leads with a 14px moon dot in that project's moon color with its own hard crescent, then the repo name (700, Starlight Ink, turning the moon color on hover) over a Small description.

### Planets (signature)
An SVG sphere drawn at radius 46 in a 100-unit box: base disc, clipped surface detail, then the shade group (multiplied `-shade` crescent plus white rim) rotated to face away from the sun. Moons are flat discs with a hard 55% linear crescent. Planets orbit continuously, slow to a stop on visit, and resume on return.

### Sun (signature)
A layered disc (rim, yolk, lighter and darker spots) inside three breathing halo rings, with the "fuzzonaut" name on a yolk chip at its center. When a planet is visited, the name fades and the sun becomes a way home.

## Do's and Don'ts

### Do:
- **Do** draw any new sphere with solid fills, no outline, one multiplied `-shade` crescent facing away from the sun, and a white 25% rim.
- **Do** give every new section its own planet with a base, `-hi` and `-shade` trio, and carry it through orbit, heading, pills and hop dot.
- **Do** keep interface text lowercase and set in Gabarito, with weight carrying hierarchy.
- **Do** keep the starfield canvas, nebula wash and Deep Space background as the ground of every view.
- **Do** honor reduced motion: stop the halo breathing, camera flight, orbit drift and shooting stars, and keep content reachable by keyboard, touch and without JavaScript.

### Don't:
- **Don't** put outlines or strokes on illustrated shapes; strokes are for orbits, rings, dividers and focus only.
- **Don't** use soft gradients or neutral grey/black for sphere shading; shading is hard-edged and hued.
- **Don't** make a planet glow or add box shadows beyond the single Deck lift.
- **Don't** use Sun Yolk Yellow for a section, or borrow another planet's color.
- **Don't** imitate or name a specific animation studio's art as the house style; the world is explainer-style flat illustration in its own hand.

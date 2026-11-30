---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["style.css","main.js"]
---

# Homepage: the solar system

**Mode:** Experience. The visitor is inside a tiny explorable solar system; the interface recedes into it.

**Audience / job:** Fuzzonaut, friends, and blog readers wander in. They should see in one glance that this is Fuzzonaut's little universe, that each planet is a section, and that clicking one flies there.

**Content:** sun = home (fuzzonaut). Planets: about/contact, blog, projects, games. Panels hold the real content: the about intro copy, the four public repos (ECG_Classification, DinoV2_IDH, fuzzonaut-monitoring, ggj2026), itch.io for games, and an honest "no posts yet" for the blog. Nothing invented.

**Constraints:** keep the existing starfield background ("background is good"). Drop the WIP lettering, the pixel astronaut, the black hole and the about card. Static HTML/CSS/JS, GitHub Pages. Respect reduced motion, keyboard, touch, and small screens. Lowercase casual voice.

## Direction contract

THESIS: The homepage is an orrery, not a page. The sun is home and four illustrated planets are the sections; navigation is flying to a planet. It refuses the category default of a nav bar plus hero plus project-card grid.

OWN-WORLD: Flat vector illustration inspired by (not copied from) explainer-animation science art: no outlines, solid saturated fills, each planet shaded by one hard-edged darker crescent plus one light rim, simple geometric surface details (bands, craters, clouds, rings, moons). A warm layered-halo sun, tilted thin orbit ellipses. All this sits over the incumbent dark starfield canvas. A heavy rounded geometric sans, lowercase.

STORY: The visitor sees a living system, reads the planet labels, and clicks one. The camera eases toward it and a panel opens with that section's real content. Back (button, Esc, sun, or browser back) returns to the sun.

FIRST VIEWPORT: The sun sits centered at about 22vmin with "fuzzonaut" set inside it. Four planets travel tilted orbits that fill the viewport, each with a visible lowercase label. A one-line hint sits at the bottom: "pick a planet". The primary action is any planet.

FORM: pinned by the user. seed: none (pinned) — "make the designs like kurzgesagt like but not copy. An inspration. Homepage have the solar system as the guide. Sun is the homepage and the plantes are diffrent pages such as blog, games, personal contact etc."

Signature interaction: the camera flies to a planet with hash routing (#about, #blog, #projects, #games). The projects planet has four moons, one per public repo.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

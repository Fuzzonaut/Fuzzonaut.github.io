# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Fuzzonaut and friends:** the site is first a personal playground, a place to put things and enjoy them. There is no outside audience to optimise for.
- **Blog readers:** people who come to read short posts on math, machine learning, games and side projects, and maybe stay to look around.

Recruiters and players aren't a primary audience. Projects and games are shown because they're Fuzzonaut's work, not to pitch them.

## Product Purpose

fuzzonaut.me is Fuzzonaut's corner of the internet. It's where their games, projects and blog posts live. Right now it's a single "under construction" landing page. The site was abandoned for about a year and is being rebuilt. Success means it stays alive and keeps growing instead of rotting again, and that it's fun for Fuzzonaut to add to and for visitors to wander around.

## Positioning

It's a personal, playful site with a character in it, not a résumé template. The Fuzzonaut persona, a "humble internet traveller" with an astronaut and space identity, is the thing no other portfolio can copy.

## Operating Context

- Hosted on GitHub Pages from the repo `Fuzzonaut/Fuzzonaut.github.io`, with the custom domain `fuzzonaut.me` set in `CNAME`.
- Fuzzonaut maintains it alone. Updates are commits to the repo.
- Games are published on itch.io (`https://fuzzonaut.itch.io`), and the code for projects lives on GitHub (`github.com/Fuzzonaut`).

## Capabilities and Constraints

- **Current state:** one page (`index.html`, `style.css`, `main.js`) with a canvas starfield, the dotted "WIP" lettering, a pixel-art astronaut that follows the cursor, a black-hole button that opens a portal linking to itch.io, and an "incoming transmission" about card.
- **Planned sections:** Projects / portfolio, Games, Blog, and About / contact / CV.
- **Stack:** currently plain static HTML/CSS/JS with no build step. Keeping it that way is *not* a binding commitment. Whether to add a framework or static-site generator (for example, to write blog posts) is still open.
- **Existing behaviour:** the page respects `prefers-reduced-motion`, the black hole works by keyboard and touch, and the hero has screen-reader text.
- **Open:** the blog's format and writing workflow, how the CV is presented, and what goes in the contact section.

## Brand Commitments

- **Name and persona:** "Fuzzonaut" only. The site never shows a real name or a photo of the owner.
- **Voice:** casual, self-deprecating and mostly lowercase ("silly little blogs", "a humble internet traveller", "the rest of the site is still in orbit"). Keep this voice in new copy.
- **Identity:** the astronaut and space-traveller theme belongs to the persona.

## Evidence on Hand

- Public project repos on GitHub: DinoV2_IDH (IDH status from MRI), ECG_Classification (an ERASMUS project, Fuzzonaut's first DL project, with results and weights), fuzzonaut-monitoring (uptime monitoring with AWS EC2, Lambda, CloudWatch and SNS), and ggj2026 (a Global Game Jam 2026 entry). Some other repos are private (for example, YOLOdetection and bubbletggj). Don't list them unless Fuzzonaut makes them public.
- Games on itch.io: `https://fuzzonaut.itch.io`.
- There are no blog posts yet beyond the intro text in `index.html`. Don't invent posts, testimonials, employers, metrics or CV entries.

## Product Principles

1. **A playground first.** Build what's fun to make and visit. Polish for strangers comes second.
2. **The persona never breaks.** Every section speaks as Fuzzonaut, in Fuzzonaut's voice, and never uses the real name.
3. **Easy to keep alive.** Adding a post, project or game must be cheap enough that the site doesn't rot again.
4. **Show, don't sell.** Projects and games appear because they exist and are interesting, not as a sales pitch.

# Portfolio redesign: the scenario spine

Approved by Kenji on 2026-12-15 ("Yes, start Stage 1").

## Why
Kenji wants visitors (recruiters, tech leads, automation clients) to be wowed, and the site must not read as AI-made.
The current site is clean but generic: section titles like "About" and "Timeline", an empty half in Spotlight,
screenshots hidden inside panels, and the same gold specks on every screen.

## Idea
Kenji's Make.com scenarios (round modules joined by dotted lines) become the backbone of the page.
No other portfolio has this, because it comes from his own work.

## Goals
- A first screen with the name as the image, at full width.
- One signature thing that belongs to Kenji: the scenario spine and the rebuilt demo.
- Real screenshots seen without opening a project.
- Motion that follows the 20 principles Kenji listed (squash and stretch, anticipation, arcs, follow-through,
  Fitts, Hick, Doherty and the rest), applied where they fit.

## Non-goals and anti-goals
- No 3D world, no "click to enter" screen, no loader that makes people wait.
- No new facts about Kenji or his projects.
- No new colours: black `#000`, gold `#ffc53d`, off-white text stay.
- Failure even if it works: slow on a phone, unreadable without effects, or a page that only looks good in motion.

## Constraints (from CLAUDE.md)
- Every effect is its own component in `src/effects/`, switched in `settings.js`, off under reduced motion.
- Content stays in `src/data/`.
- Small stages; Kenji approves each before the next, and before any commit.

## Approaches considered
1. **Evolve the current page around a scenario spine** (picked): keep the sections, add the spine, rebuild the demo,
   add hover previews and colour chapters. Works on phones, keeps what recruiters expect (Jakob's law).
2. **The whole page as one horizontal Make canvas**: most striking, but sideways scrolling fights habit and phones.
3. **A three.js world (Bruno Simon style)**: weeks of work, heavy on phones, and recruiters skim in seconds.

## Stages
1. **Hero and spine.** "Kenji" set at full width across the bottom of the first screen, in front of the photo;
   the photo and name shift slightly with the mouse (depth). Headline and buttons move to the top.
   A gold dotted line runs down the left margin of the whole page, with a round module at each section.
   A gold dot follows the scroll along it, stretches with speed, and each module squashes and lights when the dot arrives.
   The first module carries a lightning-bolt badge, like a Make trigger.
2. **Signature demo** as a Make-style canvas: round modules, dotted links, the booking router branch;
   press shows a wind-up, the dot travels in arcs and bounces into each module.
3. **Project list with hover previews** and a soft gold light following the cursor; thumbnails on phones.
4. **Colour chapters and a full-screen statement** ("Bookings. Tickets. Stock counts. Alarms."), each word links to its project.
   Generic section titles become statements; specks stay only in the hero and gold sections.
5. **Timeline as run history, contact as a trigger** (a dot flies into the inbox when a message is sent).

## Left to the builder
Exact sizes, timings and easing, as long as the page reacts within 0.4 seconds and works with every effect off.

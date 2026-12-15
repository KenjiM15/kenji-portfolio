# Stage 1: Hero and Scenario Spine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Full-width name hero with mouse depth, and a gold dotted "scenario spine" down the page with a scroll-driven dot.

**Architecture:** Hero layout changes live in `Hero.jsx` and `index.css`. Two new switchable effects in `src/effects/`:
`HeroDepth.jsx` (mouse parallax) and `Spine.jsx` (SVG overlay in a portal on `document.body`, positions measured from the page).

**Tech Stack:** React 19, GSAP 3 (`gsap.quickTo`, `gsap.matchMedia`), SVG, CSS.

**Spec:** `docs/superpowers/specs/2026-12-15-portfolio-redesign-design.md`

## Global Constraints
- Colours only from `src/styles/tokens.css`: `--black #000`, `--gold #ffc53d`, `--text #f4f1e8`.
- Each effect is switched in `src/effects/settings.js` and does nothing under `prefers-reduced-motion: reduce` except draw its static state.
- The site works and reads fully with every effect set to `false`.
- No test runner exists; verification is `npm run lint`, `npm run build`, and browser checks at 1280×800 and 375×812.
- No commit until Kenji approves the stage.

## Review Focus
- The project filter changes the page height: the spine must re-measure (ResizeObserver on `document.body`).
- The gold Spotlight section: a gold line on gold is invisible; the spine must turn black over `.spotlight`.
- Phones (375 px): the spine sits in a 20 px margin and must not cover text or cause sideways scroll.
- A long name in `profile.name`: the hero name must shrink to fit the width, never overflow.
- Opening a project panel (top-layer `<dialog>`): the spine must stay behind it and take no clicks.

---

### Task 1: Full-width name hero with mouse depth

**Files:**
- Modify: `index.html` (load Bricolage width axis `wdth 75..100`)
- Modify: `src/components/Hero.jsx`, `src/index.css`, `src/effects/ScrollReveal.jsx`, `src/effects/settings.js`, `src/App.jsx`
- Create: `src/effects/HeroDepth.jsx`

**Interfaces:**
- Produces: `.hero-name` (the `h1`, `aria-label` = name) containing `span.letter` per character (`aria-hidden`); `.hero-top` holding headline, location and buttons; `effects.heroDepth`.

- [ ] Step 1: Hero markup: `.hero-top` row (headline + location left, buttons right) above; `h1.hero-name` at the bottom, letters split into spans.
- [ ] Step 2: CSS: name in `--text`, condensed (`font-stretch: 75%`), z-index above the photo, sized to fill the content width; fit by measuring `scrollWidth` in a `useLayoutEffect` + `ResizeObserver` inside `Hero.jsx` (layout, not an effect).
- [ ] Step 3: ScrollReveal: letters rise from the mask with stagger 0.06 s, arriving stretched (`scaleY 1.25 → 1`, `elastic.out`) for squash and follow-through.
- [ ] Step 4: `HeroDepth.jsx`: on fine pointers only, photo moves up to 14 px against the mouse, name up to 8 px with it (`gsap.quickTo`, 0.6 s).
- [ ] Step 5: Verify: `npm run lint` and `npm run build` pass; at 1280 and 375 the name spans the width with no sideways scroll; with `heroDepth: false` and reduced motion the hero is static and complete.

### Task 2: Scenario spine

**Files:**
- Create: `src/effects/Spine.jsx`
- Modify: `src/effects/settings.js` (`spine: true`), `src/App.jsx`, `src/index.css`

**Interfaces:**
- Consumes: section headings `main h2, .contact h2`; gold sections `.spotlight`.
- Produces: `.spine` SVG (portal on `document.body`, `aria-hidden`, `pointer-events: none`).

- [ ] Step 1: Measure: x = centre of the left margin (`--edge / 2`); one module per heading at its vertical centre (offsetTop chain, so transforms do not shift it); re-measure on resize and body resize.
- [ ] Step 2: Draw: dotted path through the modules, curving ±14 px between them so the dot moves in arcs; modules are rings (r 9 desktop, 6 phone); the first gets a lightning-bolt badge; a black copy of everything is clipped to `.spotlight` rectangles.
- [ ] Step 3: Dot: target y = scroll position + 55 % of the viewport, clamped to the path; eased towards the target each frame; stretched along the path by speed (up to 1.6×), squashed when stopping; the line above the dot is drawn solid.
- [ ] Step 4: Arrival: when the dot passes a module going down, the module squashes (`scaleX 1.4, scaleY 0.6 → 1`, `elastic.out(1, 0.35)`) and fills; going back up it empties.
- [ ] Step 5: Reduced motion: static dotted line with empty modules, no dot.
- [ ] Step 6: Verify: lint and build pass; scroll the whole page at 1280 and 375; the dot visibly follows, modules light, the line is black on the Spotlight, project filters still re-measure, a panel opens above the spine, no console errors.

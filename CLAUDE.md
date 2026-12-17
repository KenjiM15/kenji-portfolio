# CLAUDE.md: Kenji's Portfolio

Full background and decisions: `handoff.md`. Read it when you need detail.

## Who and why
Portfolio for Kenji: CS graduate, Silay City, Philippines (online location; he uses Tondo, Manila only when applying there). Builds AI automation (mainly Make.com).
For job applications and freelance clients. Audience: recruiters, tech leads, automation clients.
Theme: black and gold with "AI-style flair". It must NOT look AI-generated: use his real story,
real screenshots, distinctive design. Avoid generic gradients, stock card grids, boilerplate copy.

## Working style (required)
- Kenji is learning React. Before each change, explain in plain language what and why.
- Small stages. End each with a suggested commit message, and tell Kenji it's ready to commit.
- Give one small hands-on exercise per stage.
- Don't move to the next stage until Kenji says so.

## No invented facts
- Never make up facts about Kenji, his history, or his projects (results, metrics, clients, dates, links).
- Where info is missing, use an obvious placeholder like `"TODO: Kenji to supply"`.
- Known project facts are in handoff.md section 4. Confirm wording with Kenji before publishing. In particular:
  - WTG v3 is planned, not done. Don't claim React/Tailwind for it.
  - Gardenia: proposal pending. Say built/prototyped, not "deployed at client".
  - Prom e-ticket pieces: status unconfirmed. Ask.

## Stack
React + Vite · GSAP + ScrollTrigger · 2D canvas gold specks (lazy, off for
fewer on phones, off for `prefers-reduced-motion` and very weak devices) · Formspree (contact) · Git + GitHub · Netlify.

## Structure
- `src/data/`: `projects.js`, `timeline.js`, `profile.js` (all content lives here)
- `src/components/`: Hero, About, Timeline, Projects, ProjectCard, FlowDiagram, MiniDemo, Contact, Cursor
- `src/styles/tokens.css`: theme CSS variables
- `public/projects/`: screenshots (blur private data) · `public/photo.jpg` · `public/resume.pdf` (optional)

## Data-driven design
- Adding a project = one object in `projects.js` + images. No layout edits.
- Project fields: id, title, tagline, year, category, tools[], problem, result, images[], flow[], demo, featured.
  Added in the redesign (all optional): `cover` (list screenshot), `word` (the gold line),
  `branch` (`{ from, when, step }`: a router route in the Spotlight canvas).
  Added 2026-12-16: `client` (who it was for, shown only inside the opened panel: Kenji wants
  generic titles in the list so viewers get curious) and `labels` (shown instead of the category;
  labels also become filter buttons, and a project shows under any filter matching a label),
  and `sample` (`{ title, steps: [{ note, set }] }`, one entry per `flow` step: a made-up record
  that `SampleRun.jsx` runs through the flow in the panel. Sample values only, nothing private; approved by Kenji 2026-12-16).
- Section titles are statements, kept in `profile.titles`. Kenji approved the current wording.
- `featured` → spotlight; all projects → filterable list. Filter tags come from `category`, plus any
  `labels` value that isn't a category (Kenji asked for a "Thesis" filter, 2026-12-16).
- `FlowDiagram` renders any project's `flow` list of steps.

## Decided with Kenji in Claude Code
- Project detail: expands in place (full-screen panel on the same page, no router). Every project
  must still show its flow diagram, screenshots, and mini-demo clearly.
- Creativity: full showpiece, built in layers. Each effect (3D hero, scroll storytelling, magnetic
  buttons, cursor) is its own component that can be switched off. Site must work fully without them.
  Trim anything too heavy after the phone/Lighthouse check in Stage 7.
- Content: obvious TODO placeholders until Stage 6, then swap in Kenji's real content.
- GitHub repo already exists and is linked as `origin` (KenjiM15/kenji-portfolio).

## Not decided yet (ask, don't assume)
Exact colors (idea: `#0a0a0a` bg, `#d4af37`-range gold, off-white text), fonts, layout details,
the uijonah "Slick" reference link.

## Build stages (one commit each)
1. Setup
2. Layout skeleton + placeholder data
3. Black/gold styling, responsive
4. GSAP: reveals, timeline, magnetic buttons, cursor
5. three.js hero
6. Project showcases (FlowDiagram, MiniDemo, galleries)
7. Contact (Formspree) + Netlify deploy

## Visual design (decided in Stage 3)
Kenji left the final call to Claude: pure black `#000`, gold `#ffc53d`, off-white text,
Bricolage Grotesque (headings) + Instrument Sans (body), pill-shaped buttons and flow nodes,
Spotlight on a solid gold block. Values live in `src/styles/tokens.css`. No gradients, glows
or identical card grids.

Title screen (Stage 4, Kenji's reference): Kenji's cut-out photo (`public/photo.webp`, background
removed, gold tint baked in) on a gold backdrop fading to black (the one allowed gradient); gold
specks pass behind him. Since the redesign: "Kenji" runs the full width across the bottom, in front
of the photo (sized by `Hero.jsx`, at most half the screen tall); headline and buttons sit at the top.
The photo lives here, not in About. The untouched original is in `private/`.

## Content source
Kenji's resumes (not in the repo) are the source for facts; newer than handoff.md where they differ.
Contact email on the site: the one in `profile.js`. Never publish phone, address, birth date or other
personal data. Personal files go in `private/` (gitignored). `problem`/`result` stay TODO until Kenji
supplies them.

Public resume: `public/resume.pdf` is the ATS resume without phone number or street address.
Check any replacement for personal data before committing it.

## Effects
Each is a component in `src/effects/`, switched on or off in `src/effects/settings.js`.
All are off under `prefers-reduced-motion`.
Immersion plan (2026-12-16, one stage at a time): 1 smooth scrolling (`SmoothScroll.jsx`, Lenis,
switch `smoothScroll`; `scrollControl.js` pauses it, used by the project panel) · 2 intro (`Intro.jsx` runs the clock, `introScene.js` draws on one canvas, `introState.js`; ~4 s on every load and reload, Kenji approved 2026-12-16 after three previews: a Make-style gold dot grid tilts up from a floor, three modules "Visitor arrives → Load Kenji's work → Show portfolio" (labels approved by Kenji 2026-12-16) drop and snap on, a "Run once" button is pressed, a dot with a "you" tag runs the links, each module shows a "1" bubble, the last one sends a shockwave and bursts to gold, which fades into the title screen as the real name rises; grid reacts to the mouse on computers; no copy of the name; Skip stays; skipped for fresh `#section` links; `ScrollReveal` waits) · 3 scroll-driven Spotlight run (`HoldToRun.jsx`, switch `scrollRun`: computers pin `.run` and play it by scroll, phones light the steps as they pass without pinning; the button takes over and hands back; the Spotlight card's reveal only fades and never sets a transform, or the pin slides and jumps) · 4 scroll stretch (`ScrollStretch.jsx`, switch `scrollStretch`: project titles and chapter words lean up to 4° with scroll speed) and local time (`components/LocalTime.jsx`, switch `localTime`, zone from `profile.timeZone`).
Gold field (Stage A of the motion upgrade): one fixed canvas behind the whole page
(`GoldField.jsx` decides, `GoldParticles.jsx` draws). Layers: backdrop -1, field 0, photo and content 1.
Phones get fewer specks; under 40 fps it halves the specks and resolution.

Entrances (Stage B): mask reveal on name and headings (`ScrollReveal.jsx`), word-by-word About
text (`WordLight.jsx`), page slides over the title screen (`PageSlide.jsx`).

Signature demo (Stage C): `components/HoldToRun.jsx` in the Spotlight, using the featured
project's `flow`. A simulation, and the page must keep saying so.

Polish (Stage D): panel grows from and shrinks into its card (`ProjectPanel.jsx`), dimmed
backdrop, rubber-band screenshot strip (`Gallery.jsx`). (The ripple on send was replaced in redesign stage 5.)

Ease of use (Stage E): few filter chips, targets at least 44px, `MiniNav.jsx` (top on
desktop, bottom on phones), press feedback on buttons.

## Redesign: the scenario spine (2026-12-15, all five stages shipped)
Idea: Kenji's Make.com scenarios (round modules, dotted links) are the backbone of the page.
Design doc: `docs/superpowers/specs/2026-12-15-portfolio-redesign-design.md`.
1. Full-width name hero; `HeroDepth.jsx` (photo and name drift apart with the mouse);
   `Spine.jsx` (dotted line down the left margin, a module per section heading, a scroll-following
   dot that squashes into each module; black copy over gold sections).
2. Spotlight demo drawn as a Make canvas (`components/ScenarioCanvas.jsx`, used by `HoldToRun.jsx`):
   modules, arched dotted links, the booking router route "If dates clash: flagged by email"
   (confirmed by Kenji). Dot: anticipation, arcs, stretch, follow-through.
3. Big project rows; the whole row opens independent projects (row buttons don't shrink on press,
   or the row-wide target collapses); `RowPreview.jsx` (cover follows the mouse); thumbnails in the
   row on phones, touch screens and reduced motion. No gold light: it would be a glow.
4. `Chapters.jsx`: gold chapter grows from a pill and lights "Bookings. Alarms. Tickets. Stock
   counts." word by word (each word opens its project); gold specks rest (and stop drawing) over the
   black middle of the page, shown on the title screen and at Contact.
5. Timeline newest first, year and text only (Kenji had the status pills and check marks removed,
   along with their `TimelineLine.jsx` animation); `sendDot.js` flies a gold dot from Send into an envelope.
Switches for these: `heroDepth`, `spine`, `rowPreview`, `chapters`, `sendDot` (plus the existing
`holdDemo`). Final checks (phone, Lighthouse, real Formspree test) wait for Kenji.

## Motion upgrade plan (after uijonah research)
A gold field everywhere · B entrances (mask reveal, word-by-word text, sections slide over hero) ·
C signature "Hold to run" automation demo · D project polish (card expands into panel, staged
focus, rubber band, pulse on send) · E UX laws (fewer chips, bigger targets, sticky mini nav).
Take uijonah's techniques, not his look (no red, cream or mono labels). No invented 3D object:
Kenji's "object" is his automation flow.

## Project list rule
Only `independent: true` projects get "View project" (panel). Academic and internship projects
show their highlights and tools inline in the list.

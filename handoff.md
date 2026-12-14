# Handoff: Kenji's Black & Gold Interactive Portfolio

Context: planning was done in a Claude.ai chat. **No code has been written and nothing has been installed yet.** This file carries over every decision so Claude Code can start building without re-asking.

---

## 1. Primary goal

Build a personal portfolio website for **Kenji**, a recent Computer Science graduate based in Bacolod, Philippines, who builds AI automation projects (mainly Make.com) and is pursuing both employment and freelance/service income.

- **Purpose:** link/attach in job applications to improve hiring odds.
- **Audience (all equally):** recruiters skimming fast, hiring managers / tech leads, freelance clients buying automation.
- **Qualities:** responsive, eye-appealing, interactive, very creative, and **not obviously AI-generated**. Showcase all projects and "who I am and who I was".
- **Theme:** black and gold, with "AI-style flair" (chosen over "minimal and elegant" and "playful easter eggs").
- **Creativity level:** leaning toward a full showpiece (3D hero, scroll storytelling), but open to exploring and dialing back.
- **Reference:** Kenji pointed to the "Slick" agency site built by uijonah. **A web search did not find it** (only unrelated agencies with similar names came back), so it was NOT studied. Ask Kenji for the link. Until then, rely on common award-style patterns: cursor-reactive particle hero, scroll-driven storytelling, magnetic buttons, animated project cards.

### Teaching requirement (important, shapes how you work)
Kenji wants to **learn while building** and to understand every line, so he can explain the work in interviews. Therefore:
- Explain each step and why, in plain language, before or while writing code.
- Build in small stages; end each stage with a clear commit message.
- Give him a small exercise per stage (e.g. "change the gold accent and see what moves") rather than doing everything silently.
- He asked that the site not look AI-made. Achieve this through his real story, real screenshots, and distinctive design choices rather than generic gradients, stock card grids, or boilerplate copy. (He should still be able to say honestly that he used AI as a tool.)

---

## 2. Key decisions and why

| Decision | Choice | Why |
|---|---|---|
| Framework | **React + Vite** | Kenji chose it; it's common in job listings, so the portfolio itself signals the skill. Fast dev server. |
| Animation | **GSAP** (+ ScrollTrigger) | Industry standard for award-style scroll and reveal animation. |
| 3D | **three.js** gold particle field in the hero, cursor-reactive | Gives the "showpiece" feel. Keep it optional/lazy so performance and mobile fallback stay solid. |
| Content architecture | **Data-driven** (`projects.js`, `timeline.js`) | Kenji will add new projects later. Adding one = one object + images, no layout edits. |
| Source control | **Git + GitHub**, commit per stage | Kenji asked for Git. The GitHub repo is also visible to recruiters. |
| Hosting | **Netlify**, auto-deploy from GitHub | Free, redeploys on every push. |
| Contact | **Email button + contact form via Formspree** | Kenji chose "email button + contact form". Formspree makes the form actually deliver mail. |
| Story section | **Interactive scroll-driven timeline + short personal story** | Kenji chose "both". |
| Photo | **Real photo with a gold treatment** (duotone/gold border/glow) | Kenji's choice. |
| Project presentation | **Flow diagram + real screenshots + interactive mini-demo**, for every project | Kenji chose "mix of all three". |

Flexibility features planned: a `featured` flag (spotlight vs "All projects" grid), auto-generated filter tags from each project's `category`/`tools`, and a reusable `FlowDiagram` component driven by a list of step nodes.

---

## 3. Approaches considered and rejected

- **Single self-contained HTML file** (vanilla JS + GSAP + three.js from CDN): was my original recommendation for simplicity and easy hosting. Replaced once Kenji wanted to learn React and use Git.
- **Plain HTML/CSS/JS first**, and **plain first then convert to React**: offered, not chosen. Kenji picked React + Vite + GSAP directly.
- **Studying the uijonah "Slick" site as the reference**: attempted via search, not found; not a decision against it. Ask for the link.
- **Unmarked/unprompted choices still open** (not decided, don't assume): exact color hex values, fonts, and layout details. See "Proposed, not decided" below.

---

## 4. Files, schemas, snippets

### Setup commands (not yet run)
```bash
node -v && git -v                      # verify installs (Node LTS, Git)
git config --global user.name "Kenji"  # use his real name/email
git config --global user.email "..."
npm create vite@latest kenji-portfolio -- --template react
cd kenji-portfolio
npm install
npm install gsap three
git init && git add . && git commit -m "Initial Vite + React setup"
# create empty GitHub repo, then:
git remote add origin <repo-url>
git branch -M main
git push -u origin main
npm run dev
```
Accounts needed: GitHub, Netlify, Formspree (all free). Vite already generates a `.gitignore` covering `node_modules`.

### Proposed folder structure
```
kenji-portfolio/
  public/
    projects/            # screenshots per project (blur private data first)
    photo.jpg            # Kenji's photo
    resume.pdf           # optional download button
  src/
    data/
      projects.js
      timeline.js
      profile.js         # name, headline, story paragraphs, links
    components/
      Hero.jsx           # three.js gold particles + headline
      About.jsx          # story + gold-treated photo
      Timeline.jsx       # GSAP ScrollTrigger-driven
      Projects.jsx       # spotlight + filterable grid
      ProjectCard.jsx
      FlowDiagram.jsx    # animates a list of nodes
      MiniDemo.jsx       # click-through demo of a flow
      Contact.jsx        # email button + Formspree form
      Cursor.jsx         # custom cursor
    styles/
      tokens.css         # CSS variables for the theme
    App.jsx
    main.jsx
```

### Project schema (`src/data/projects.js`)
```js
export const projects = [
  {
    id: "wtg-booking",
    title: "WTG Bacolod Booking Automation",
    tagline: "Webhook to PDF confirmation, hands-free",
    year: 2026,
    category: "Automation",
    tools: ["Make.com", "Google Sheets", "Gmail", "Webhooks", "PDF generation"],
    problem: "...",          // Kenji to supply
    result: "...",           // Kenji to supply, ideally measurable
    images: ["/projects/wtg-1.png"],
    flow: ["Booking form", "Webhook", "Google Sheets", "Generate PDF", "Gmail confirmation"],
    demo: true,              // renders MiniDemo
    featured: true
  }
];
```

### Timeline schema (`src/data/timeline.js`)
```js
export const timeline = [
  { year: "...", title: "...", detail: "...", type: "school|project|work|turning-point" }
];
```

### Sketch: data-driven rendering
```jsx
// Projects.jsx
import { projects } from "../data/projects";
const featured = projects.filter(p => p.featured);
const all = projects;
// map over `featured` for the spotlight, `all` for the filterable grid,
// each rendered by <ProjectCard project={p} />
```

### Workflow for adding a project later
1. Put screenshots in `public/projects/`.
2. Add/copy an entry in `projects.js`.
3. `git add . && git commit -m "Add <project>" && git push` (Netlify redeploys).

### Known project facts (from Kenji, verify wording with him before publishing)
1. **WTG Bacolod Staycations booking automation** (Make.com): webhooks, Google Sheets, Gmail, PDF generation. A "v3" upgrade (Tally forms, better UX) is planned but **not done**. Do not claim React/Tailwind for WTG v3 on the site (Kenji explicitly excluded this on his resume).
2. **AI-Powered Lead Research & Automated Scheduling System** (2025; resume title): Tally, Browse AI, Google Sheets, an AI local agent, Google Calendar, Gmail. Built as two Make.com scenarios.
3. **Automated Gmail-to-Telegram Alert System** (2026, independent): Google Apps Script polls Gmail every minute for alarm emails, sends via webhook to Make, which posts to a Telegram group through a bot.
4. **Prom QR photo/video upload page + e-ticket/QR check-in** (for next year's prom, about 300 students): free stack, theme kept private until the event, students can review and remove their own uploads; separate e-ticket systems for live-viewing attendees and for students/promdates. Photo upload is feature complete; check status of the e-ticket pieces with Kenji.
5. **Gardenia daily store-inventory reporting** (mobile form to Google Sheets) for a Gardenia products delivery company in Manila. A proposal to the company is **pending**, so present it honestly (built/prototyped, not "deployed at client" unless Kenji confirms).

### Proposed, not decided (confirm with Kenji)
- Palette idea: near-black background (`#0a0a0a`), gold accent (`#d4af37` range), off-white text. Pick a display font with character plus a clean body font.
- Respect `prefers-reduced-motion`, and give the three.js hero a static fallback on low-power/mobile devices.

---

## 5. Exact next steps

**Still needed from Kenji (placeholders are fine until then):**
- Full name and the headline visitors read first (e.g. "AI automation builder")
- Timeline milestones (school, graduation year, first projects, jobs, turning points)
- A few lines about who he is, in his own words
- Email, LinkedIn, GitHub URLs; resume PDF if a download button is wanted
- Photo
- Per project: problem, tools, measurable result, real screenshots (blur private data), and the ordered steps of the automation
- The uijonah "Slick" link for reference

**Build order (one commit per stage, teach as you go):**
1. **Setup:** confirm the commands above worked, repo pushed to GitHub, `npm run dev` runs. Walk Kenji through what each command did.
2. **Layout skeleton:** components above with placeholder data files; teach props, `map`, and component structure. Commit.
3. **Black and gold styling:** tokens in `tokens.css`, typography, fully responsive. Commit.
4. **GSAP:** scroll reveals, ScrollTrigger timeline, magnetic buttons, custom cursor. Commit.
5. **three.js hero:** cursor-reactive gold particles with a reduced-motion and mobile fallback. Commit.
6. **Project showcases:** `FlowDiagram` + `MiniDemo` + screenshot galleries for all five projects, using real content. Commit.
7. **Contact + deploy:** Formspree form, connect repo to Netlify, test on real phone widths, check Lighthouse, then link the live URL in applications. Commit.

**First action in Claude Code:** read this file, confirm which of the setup commands Kenji has already run, then begin Stage 1 with him, explaining each step.

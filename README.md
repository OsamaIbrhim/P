# Osama Ibrahim — Cinematic Portfolio

A dependency-free, systems-driven portfolio designed for direct deployment to GitHub Pages.

## Run locally

```bash
npm run dev
```

Open `http://localhost:4173`.

## Deploy to GitHub Pages

Copy the project contents to the repository root, push to `main` or `master`, then enable GitHub Pages with **GitHub Actions** as the source. The included workflow deploys the static site automatically.

## Edit projects

All case-study content lives in `data/projects.js`:

- project metadata
- overview and challenge
- system nodes
- capabilities and stack
- three interface-sequence chapters
- engineering decisions
- next-project routing

The home-page project compositions live in `index.html`.

## Version 4 release candidate

- Animated OI node-logo intro on every load and refresh
- Interactive full-screen index with selected-project navigation
- Canvas network background and systems-driven hero
- No cards, glassmorphism, skill bars, or colorful technology icons
- Four full-screen project chapters
- Completed engineering profile, experience, about, contact, and footer chapters
- Dynamic case-study pages with:
  - product facts
  - system map
  - sticky interface sequence
  - capabilities
  - engineering decisions
  - technology stack
  - animated next-project transition
- Desktop and mobile layouts
- Custom cursor on precise-pointer devices
- Reduced-motion support
- Downloadable CV
- GitHub Pages workflow

No build command, external font dependency, CMS, environment variable, or paid service is required.

## Release-candidate hardening

- Keyboard-accessible fullscreen menu with focus containment
- Skip links, visible focus states, reduced-data handling, and no-script messaging
- Canvas frame caps and background animation pausing away from the hero
- Safe page-transition reset when navigating back/forward
- Dynamic case-study metadata and canonical URLs
- Open Graph cover, web manifest, app icons, sitemap, robots.txt, and GitHub Pages 404 fallback
- Repeatable static QA through `npm run check`

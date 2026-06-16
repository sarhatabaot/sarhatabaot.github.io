# sarhatabaot.net

Personal website for Omer Oreg — built with [Astro](https://astro.build) + [Starlight](https://starlight.astro.build), deployed to GitHub Pages at [sarhatabaot.net](https://sarhatabaot.net).

## Getting started

```bash
npm install
npm run dev        # dev server at http://localhost:4321
npm run build      # production build → dist/
npm run preview    # preview the production build locally
```

## Project structure

```
src/
├── content/
│   ├── config.ts          # Content collection schema (works)
│   ├── works/             # One .mdx file per work entry
│   │   ├── even-more-fish.mdx
│   │   ├── farm-assist-reboot.mdx
│   │   ├── chunk-spawner-limiter.mdx
│   │   ├── enchant-gui.mdx
│   │   ├── last-ultrasat.mdx
│   │   ├── consumer-tracker.mdx
│   │   ├── treasureisland-mc.mdx
│   │   ├── electronics-technician.mdx  ← needs your details
│   │   └── bookstore.mdx               ← needs your details
│   └── docs/
│       ├── works.mdx                   # Works overview
│       ├── works/software.mdx
│       ├── works/leadership.mdx
│       ├── works/hardware.mdx
│       ├── works/retail.mdx
│       ├── about.md
│       └── blog/
│           └── hello-world.md          # Replace with your first post
├── components/
│   └── WorkCard.astro
├── pages/
│   └── index.astro                     # Custom landing page
└── styles/
    └── custom.css
public/
└── CNAME                               # → sarhatabaot.net
.github/workflows/
└── deploy.yml                          # GitHub Actions deploy
```

## Adding a new work entry

Create a new `.mdx` file in `src/content/works/`:

```mdx
---
title: "Your Project"
category: software   # software | leadership | hardware | retail
tags: [tag1, tag2]
dateStart: "2024"
dateEnd: "present"
featured: false
summary: "One or two sentence summary shown on the card."
links:
  github: "https://github.com/..."
---

Longer description goes here. Supports MDX (Markdown + components).
```

## TODO before going live

- [ ] Fill in `src/content/works/electronics-technician.mdx` (employer, dates, what you did)
- [ ] Fill in `src/content/works/bookstore.mdx` (employer name(s), dates)
- [ ] Update dates in `treasureisland-mc.mdx` if needed
- [ ] Add your avatar as `public/avatar.png` (used in the Starlight logo slot)
- [ ] Write your actual first blog post (replace `blog/hello-world.md`)
- [ ] In GitHub repo settings → Pages → set source to **GitHub Actions**
- [ ] Point your DNS at GitHub Pages (add a CNAME record: `sarhatabaot.net` → `sarhatabaot.github.io`)

## Deployment

Push to `main`. The GitHub Actions workflow builds and deploys automatically.

Make sure GitHub Pages is configured to deploy via **GitHub Actions** (not from a branch) in your repo settings under Settings → Pages → Source.

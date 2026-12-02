# CLAUDE.md — UHLA Lab website operating rules

Read this file first in every session that edits this repository.

## What this is
- Website of the Urban Health & Landscape Analytics (UHLA) Laboratory, Hanyang University.
- Plain static site (HTML + CSS + vanilla JS) served by GitHub Pages from `main` / root.
- Live URL: https://uhla-lab.github.io
- Owner: Prof. Dong-ah Choi (dachoi@hanyang.ac.kr). Owner communicates in Korean.

## Where content lives (edit data, not code)
| Content | File |
|---|---|
| Lab name, address, email, links (Scholar, Instagram, Lab-diary) | `data/site.json` |
| Members, affiliates, alumni | `data/people.json` |
| Research projects | `data/projects.json` |
| About page text + research areas | `index.html` |
| Header/footer/navigation | `js/main.js` (`NAV` array) |
| Design (colors, fonts, spacing) | `css/style.css` |

## Rules
1. Content changes go into `data/*.json` whenever possible. Do not hard-code people or projects in HTML.
2. Keep the site dependency-free: no build step, no frameworks, no npm. Must work on GitHub Pages as-is.
3. Design: neutral palette + one accent color (`--accent` green). Body text max ~820px wide. Generous whitespace.
4. Images: compress before adding (max 1600px wide; people photos ~600px, JPG/WebP, < 300 KB). Store under `images/`. People photos: `images/people/<family>-<given>.jpg`.
5. Do NOT commit PDFs, raw data, videos, or large files. Link to DOI / Google Drive / Zenodo / YouTube instead.
6. Repository is PUBLIC. Never add private info: unpublished manuscripts, grant documents, passwords/keys, personal phone numbers.
7. Paper figures: only use images the lab owns or that are openly licensed (e.g., CC-BY), with a source caption.
8. Moving a student to alumni: move the entry from `members` to `alumni` in `data/people.json` and update `role` to the degree earned.
9. Every change: work on a branch, open a PR with a short Korean summary of what changed, and add a line to `CHANGELOG.md`.
10. Test before PR: all JSON must parse (`python3 -m json.tool data/*.json`), and pages must render without console errors.

## Planned next steps (owner's roadmap)
- Phase 2: Redesign Research page by theme (An Lab style: theme → description EN/KO → Key papers → figure + caption).
- Add Publications page driven by `data/publications.json`.
- Possibly add News page.

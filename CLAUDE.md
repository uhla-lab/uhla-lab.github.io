# CLAUDE.md — UHLA Lab website operating rules

Read this file first in every session that edits this repository.

## What this is
- Website of the Urban Health & Landscape Analytics (UHLA) Laboratory, Hanyang University.
- Plain static site (HTML + CSS + vanilla JS) served by GitHub Pages from `main` / root.
- Live URL: https://uhla-lab.github.io
- Owner: Prof. Dong-ah Choi (dachoi@hanyang.ac.kr). Owner communicates in Korean.
- Language: the root site is **Korean** (`<html lang="ko">`). An English site will be added later under `/en/` (pages with `lang="en"` and `data-base="../"`, reusing the same `data/*.json`).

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
10. Bilingual data: every text field has `_ko` and `_en` versions (e.g. `name_ko`/`name_en`, `title_ko`/`title_en`, `interests_ko`/`interests_en`). Always fill both when known; `js/main.js` falls back to the other language if one is empty.
11. Member updates come from the lab's Excel file (UHLA_구성원정보_웹사이트용.xlsx, kept off-repo because it contains photos). Its columns map to `data/people.json` fields; only rows with 웹사이트 공개 = Y are published. Group mapping: 교수→faculty, 재학생→members, 파트타임→parttime, 연구협력→affiliates, 졸업생→alumni.
12. Test before PR: all JSON must parse (`python3 -m json.tool data/*.json`), and pages must render without console errors.

## Planned next steps (owner's roadmap)
- Phase 2: Redesign Research page by theme (An Lab style: theme → description EN/KO → Key papers → figure + caption).
- Add Publications page driven by `data/publications.json`.
- Possibly add News page.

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
| Lab name, contact, logo, language setting, footer links (shortcuts, related sites) | `data/site.json` |
| Home + 연구실 소개 page: intro, about text, research areas (with descriptions). Related work per area: `areas` (area numbers 1, 2, 3 …) on publications, `thesis_areas` on alumni | `data/home.json` |
| 지도교수 약력 (education, career, service, awards, talks); photo/email/links come from the PI entry in `people.json` | `data/professor.json` |
| Members, students, alumni (both graduate schools) | `data/people.json` |
| School names / program names (KO→EN) used on the People page | `data/labels.json` |
| Projects: official project title, period, funding as `사업 공식명칭 [과제번호]` (no amounts); `partners` = 공동연구 (PI marked `(연구책임자, …)`); `team_ko/en` = 연구팀 institutions for consortium grants (Korean names, `(주관)`); descriptions are kept but not shown | `data/projects.json` |
| Publications: 학술지 (`type: journal`, `book`) and 학술대회 (`type: conference`) | `data/publications.json` |
| 학위논문: thesis title, `thesis_keywords` (tags), `thesis_url` (Hanyang library page `https://library.hanyang.ac.kr/search/biblio-details/<id>`) on alumni entries | `data/people.json` |
| News | `data/news.json` |
| Recruiting page (모집안내) | `data/join.json` |
| Pages CMS form definitions | `.pages.yml` |
| Member spreadsheet → `people.json` converter | `tools/xlsx_to_people.py` |
| Header/footer/navigation, UI strings (KO/EN) | `js/main.js` (`NAV`, `UI`) |
| Design (colors, fonts, spacing) | `css/style.css` |

Menu (logo = 홈):
- 소개 ▾ 연구실 소개 `about.html` (research areas, each with a '관련 연구' list) · 오시는 길 `contact.html`
- 구성원 ▾ 지도교수 `professor.html` (약력 incl. 강의, CV PDF download) · 재학생 `people.html` · 졸업생 `alumni.html` (each with 도시대학원 / 공학대학원 tabs, `#gsus` / `#gsen`; alumni without photos)
- Official names (keep the middle dot ·): 도시대학원 도시·지역개발경영학과 (전공: 랜드스케이프어바니즘전공, 도시재생설계전공), 공학대학원 조경·생태복원전공. Tab names/department lines and major translations live in `data/labels.json`; each person's `major` in `people.json` (empty = 랜드스케이프어바니즘전공 for 도시대학원; not shown for 공학대학원).
- 프로젝트 `projects.html`
- 논문 및 저서 (EN: Publications) ▾ 학술지 `publications.html#journal` · 학술대회 `publications.html#conference` · 저서 및 북챕터 `publications.html#book` · 학생 학위논문 `theses.html` (search + keyword tags, `#tag=…`). One list per tab, newest first (no year groups); Google Scholar button on 학술지 only.
- Author lists: full lists exactly as in the original source (no "외"/et al.). In `authors`: PI in `**…**`, corresponding author `*` after the name, lab student advisee `†` after the name (e.g. `이찬솔†, **최동아***`). Korean venues use Korean names.
- 소식 `news.html` (grouped by year, year buttons `#2025`) · 모집안내 `join.html`
- `research.html` redirects to `about.html`. Menu structure lives in `NAV` in `js/main.js`.
- People without a photo get the same neutral silhouette; collect photos for everyone (students and current members).

## Language (KO first, EN later)
- Every text field is a pair: `xxx_ko` / `xxx_en`. Korean is required; English may be empty (Korean is shown instead).
- The language button (header, right) shows the other language's name (Korean page → 'English', English page → '한국어'); it is shown because `"en"` is in `languages` in `data/site.json`. Korean is the default; English only when the visitor picks it. Empty `_en` fields fall back to Korean.
- To build the English version: fill every empty `_en` field by translating the `_ko` field (keep names, paper titles, grant numbers as-is), open a PR for review.
- When editing a `_ko` field, update the matching `_en` field if it is already filled.

## How content gets updated
- **Pages CMS** (app.pagescms.org): the owner/lab admin edit content through forms; each save commits directly to `main`. This is allowed for content in `data/*.json` and `images/`.
- **Every field in a data file must be declared in `.pages.yml`**, otherwise Pages CMS may drop it on save. When adding a JSON key, add the field to `.pages.yml` in the same change.
- **Member spreadsheet**: `python3 tools/xlsx_to_people.py <file.xlsx>` rebuilds `data/people.json` (keeps links/bio/photo already in the JSON). Rules are in the spreadsheet's '관리자용 규칙' tab. 현 소속·직함 is written as `소속, 직함` (comma; `(주)` not `㈜`); 풀타임/파트타임 is used only for sorting and is not shown on the site. Thesis links (`thesis_url`) are kept in `people.json` / Pages CMS, not in the sheet (a '논문 링크' column, if present, is read). The spreadsheet is internal only (never commit it): its '연락처(휴대폰)' column is private and never read. Sheet rows: PI → students (latest admission first) → alumni (latest graduation first); the site sorts on its own. An existing photo file name is reused when a photo is pasted in the sheet. The site hides students whose `admitted` month is still ahead and shows students as alumni from their `graduated` (expected) month (`applyDates` in `js/main.js`).

## Rules
1. Content changes go into `data/*.json` whenever possible. Do not hard-code people or projects in HTML.
2. Keep the site dependency-free: no build step, no frameworks, no npm. Must work on GitHub Pages as-is.
3. Design (chosen 2026-12, colors from the lab logo 2026-12-29): graphite (`--dark`) header/hero/footer with logo teal `#00A79E` (`--mint`) on dark, white content with darker teal `#00837C` (`--accent`, readable as text) on light; logo gray `#A7A9AC`. Logo files in `images/logo/` (SVG made from the owner's Illustrator file, outlined text): `uhla-logo-white.svg` header, `uhla-logo-stacked-white.svg` footer, `uhla-symbol.svg` favicon, `og-image.png` link preview (1200×630). Home hero = lab name (large) + intro + text links, research areas in a row underneath; no background pattern. Avoid template clichés: no rounded cards/pill buttons, no decorative bullets/slashes before headings, no grid overlays, no lab-size statistics. Pretendard for text, JetBrains Mono only for numbers/dates. Body text max ~820px wide. Mobile: body 15px, h1 28–30px.
4. Images: compress before adding (max 1600px wide; people photos ~600px, JPG/WebP, < 300 KB). Store under `images/`. People photos: `images/people/<family>-<given>.jpg`.
5. Do NOT commit PDFs, raw data, videos, or large files. Link to DOI / Google Drive / Zenodo / YouTube instead. Only exception: the PI's public CV `files/cv-dong-ah-choi.pdf` (no personal phone, no grant amounts; linked from `cv_pdf` in `data/professor.json`).
6. Repository is PUBLIC. Never add private info: unpublished manuscripts, grant documents, passwords/keys, personal phone numbers.
7. Paper figures: only use images the lab owns or that are openly licensed (e.g., CC-BY), with a source caption.
8. Moving a student to alumni: move the entry from `members` to `alumni` in `data/people.json` and update `role` to the degree earned.
9. Code/design changes (and Claude's changes): work on a branch, open a PR with a short Korean summary of what changed, and add a line to `CHANGELOG.md`. Routine content edits made in Pages CMS may go straight to `main`.
10. Cache busting: every HTML page loads `css/style.css?v=YYYYMMDD` and `js/main.js?v=YYYYMMDD`. Whenever `css/style.css` or `js/main.js` changes, bump `v` to the change date in **all** `*.html` files in the same PR (second change on the same day: add a letter, e.g. `20261228b`) (otherwise browsers keep the old file and pages break or show the old design).
11. Test before PR: all JSON must parse (`for f in data/*.json; do python3 -m json.tool "$f" >/dev/null || echo "$f"; done`), and pages must render without console errors.
12. Check the external links in `data/site.json` once per semester (department pages change their URLs).

## Planned next steps (owner's roadmap)
- Phase 1 (done 2026-12): Korean site, new menu, Pages CMS, member converter.
- Phase 2: English version (translate `_en` fields, enable toggle); 강의 (Courses) page; more shortcuts (Instagram, LinkedIn); Research/Projects by theme with figures (An Lab style: theme → description → key papers → figure + caption).

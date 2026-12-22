/* UHLA Lab site — shared header/footer, language handling, and page rendering.
   Content lives in /data/*.json (edit those, or use Pages CMS). This file rarely needs changes.

   Language: every text field comes in pairs, e.g. title_ko / title_en.
   The site shows the language chosen by the visitor (saved in localStorage), falling back to Korean
   when the English field is empty. The KO/EN toggle appears once "en" is added to site.json "languages". */

const NAV = [
  { key: "people", href: "people.html" },
  { key: "projects", href: "projects.html" },
  { key: "publications", href: "publications.html" },
  { key: "news", href: "news.html" },
  { key: "join", href: "join.html" }
];

const UI = {
  ko: {
    home: "홈", people: "구성원", projects: "프로젝트", publications: "논문", news: "소식", join: "모집안내",
    menu: "메뉴",
    research_areas: "연구 분야", recent_news: "최근 소식", all_news: "소식 전체",
    featured_pubs: "대표 논문", all_pubs: "논문 전체", see_projects: "프로젝트 보기",
    join_cta_title: "함께 연구할 대학원생을 찾습니다", join_cta_body: "도시 환경과 건강에 관심 있는 분이라면 언제든 연락 주세요.", join_cta_btn: "모집안내 보기",
    pi: "지도교수", postdoc: "박사후연구원", students: "재학생", alumni: "졸업생",
    interests: "연구 관심", thesis: "학위논문", now: "현 소속",
    alumni_name: "이름", alumni_degree: "학위", alumni_grad: "졸업", alumni_major: "전공", alumni_now: "현 소속",
    ongoing: "진행 중인 프로젝트", completed: "완료된 프로젝트", partners: "공동연구", funding: "지원",
    pub_all: "전체", pub_journal: "학술지", pub_conference: "학술대회", pub_book: "저서·보고서",
    pubs_empty: "논문 목록을 준비하고 있습니다. 전체 목록은 Google Scholar에서 확인할 수 있습니다.",
    pubs_scholar: "Google Scholar에서 전체 목록 보기",
    news_empty: "아직 등록된 소식이 없습니다.",
    contact: "연락처 · 오시는 길", address: "주소", email: "이메일", phone: "전화", map: "지도",
    admission_links: "입학 안내",
    footer_lab: "연구실", shortcuts: "바로가기", related: "관련 사이트",
    more: "자세히", link: "링크"
  },
  en: {
    home: "Home", people: "People", projects: "Projects", publications: "Publications", news: "News", join: "Join us",
    menu: "Menu",
    research_areas: "Research Areas", recent_news: "Recent News", all_news: "All news",
    featured_pubs: "Selected Publications", all_pubs: "All publications", see_projects: "Our projects",
    join_cta_title: "We are looking for graduate students", join_cta_body: "If you are interested in urban environments and health, please get in touch.", join_cta_btn: "Join us",
    pi: "Principal Investigator", postdoc: "Postdoctoral Researchers", students: "Students", alumni: "Alumni",
    interests: "Research interests", thesis: "Thesis", now: "Currently",
    alumni_name: "Name", alumni_degree: "Degree", alumni_grad: "Graduated", alumni_major: "Program", alumni_now: "Current position",
    ongoing: "Ongoing Projects", completed: "Completed Projects", partners: "Collaborators", funding: "Funding",
    pub_all: "All", pub_journal: "Journal", pub_conference: "Conference", pub_book: "Book · Report",
    pubs_empty: "The publication list is being prepared. See Google Scholar for the full list.",
    pubs_scholar: "Full list on Google Scholar",
    news_empty: "No news yet.",
    contact: "Contact & Location", address: "Address", email: "Email", phone: "Phone", map: "Map",
    admission_links: "Admissions",
    footer_lab: "Lab", shortcuts: "Links", related: "Related sites",
    more: "More", link: "Link"
  }
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* ---------- helpers ---------- */
let LANG = "ko";
const u = (key) => UI[LANG][key] ?? UI.ko[key] ?? key;

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** Pick obj[key_LANG], falling back to Korean, then to obj[key]. Works for strings and lists. */
function t(obj, key) {
  const empty = (v) => v == null || v === "" || (Array.isArray(v) && v.length === 0);
  for (const k of [`${key}_${LANG}`, `${key}_ko`, key]) if (!empty(obj?.[k])) return obj[k];
  return "";
}

/** Only allow http(s), mailto and site-relative URLs. */
function safeUrl(url) {
  const s = String(url ?? "").trim();
  return /^(https?:|mailto:|\/|[\w./#-]+$)/i.test(s) && !/^javascript:/i.test(s) ? s : "#";
}

const isExternal = (url) => /^https?:/i.test(url);
const linkAttrs = (url) => (isExternal(url) ? ' target="_blank" rel="noopener"' : "");

/** "2026-08" → "2026. 8." / "Aug 2026"; "2026-08-15" → "2026. 8. 15." / "Aug 15, 2026" */
function fmtDate(d) {
  const [y, m, day] = String(d ?? "").split("-").map((x) => parseInt(x, 10));
  if (!y) return esc(d);
  if (LANG === "en") return m ? `${day ? `${MONTHS[m - 1]} ${day},` : MONTHS[m - 1]} ${y}` : `${y}`;
  return [y, m, day].filter(Boolean).join(". ") + ".";
}

/** Tiny text formatter for CMS text fields: blank line = paragraph, "- " = list item,
    [text](url) = link, **bold**. Everything else is escaped. */
function md(text) {
  const plain = (s) =>
    esc(s)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, (mail) => `<a href="mailto:${mail}">${mail}</a>`);
  const inline = (s) => {
    let out = "";
    let last = 0;
    for (const m of s.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
      out += plain(s.slice(last, m.index)) + `<a href="${esc(safeUrl(m[2]))}"${linkAttrs(m[2])}>${esc(m[1])}</a>`;
      last = m.index + m[0].length;
    }
    return out + plain(s.slice(last));
  };
  return String(text ?? "")
    .trim()
    .split(/\n\s*\n/)
    .map((block) => {
      const lines = block.split("\n");
      if (lines.every((l) => /^\s*-\s+/.test(l))) return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*-\s+/, ""))}</li>`).join("")}</ul>`;
      return `<p>${lines.map(inline).join("<br>")}</p>`;
    })
    .join("");
}

async function loadJSON(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.json();
}

const $ = (id) => document.getElementById(id);
const section = (title, inner, id = "") => `<section class="block"${id ? ` id="${id}"` : ""}><h2>${esc(title)}</h2>${inner}</section>`;

/* ---------- language ---------- */
function pickLanguage(site) {
  const langs = site.languages?.length ? site.languages : ["ko"];
  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) { /* private mode */ }
  if (langs.includes(saved)) return saved;
  const browser = (navigator.language || "").toLowerCase().startsWith("ko") ? "ko" : "en";
  if (langs.length > 1 && langs.includes(browser)) return browser;
  return site.default_language || langs[0];
}

function setLanguage(lang) {
  try { localStorage.setItem("lang", lang); } catch (e) { /* ignore */ }
  location.reload();
}

/* ---------- header / footer ---------- */
function renderHeader(site, current) {
  const links = NAV.map(
    (n) => `<a href="${n.href}"${n.key === current ? ' aria-current="page"' : ""}>${esc(u(n.key))}</a>`
  ).join("");
  const langs = site.languages || ["ko"];
  const toggle =
    langs.length > 1
      ? `<div class="lang-toggle" role="group" aria-label="Language">${langs
          .map((l) => `<button type="button" data-lang="${l}"${l === LANG ? ' aria-pressed="true"' : ""}>${l === "ko" ? "한국어" : "English"}</button>`)
          .join("")}</div>`
      : "";

  $("site-header").innerHTML = `
    <div class="wrap header-inner">
      <a class="brand" href="index.html" aria-label="${esc(site.lab_short)} ${esc(u("home"))}">
        ${site.logo ? `<img src="${esc(safeUrl(site.logo))}" alt="">` : ""}
        <span class="brand-text">${esc(site.lab_short)}</span>
      </a>
      <button class="nav-toggle" aria-label="${esc(u("menu"))}" aria-expanded="false">☰</button>
      <nav class="nav">${links}${toggle}</nav>
    </div>`;

  const btn = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  btn.addEventListener("click", () => btn.setAttribute("aria-expanded", nav.classList.toggle("open")));
  document.querySelectorAll(".lang-toggle button").forEach((b) => b.addEventListener("click", () => setLanguage(b.dataset.lang)));
}

function linkList(items) {
  return (items || [])
    .map((l) => `<a href="${esc(safeUrl(l.url))}"${linkAttrs(l.url)}>${esc(t(l, "label"))}</a>`)
    .join("");
}

function renderFooter(site) {
  const year = new Date().getFullYear();
  $("site-footer").innerHTML = `
    <div class="wrap footer-grid">
      <div class="footer-col">
        <div class="footer-title">${esc(site.lab_short)}</div>
        <div>${esc(site.lab_name)}</div>
        <div>${esc(t(site, "affiliation"))}</div>
        <div class="muted">${esc(t(site, "address"))}</div>
        <div><a href="mailto:${esc(site.email)}">${esc(site.email)}</a> · ${esc(LANG === "en" ? site.phone_intl || site.phone : site.phone)}</div>
      </div>
      <div class="footer-col">
        <div class="footer-title">${esc(u("shortcuts"))}</div>
        ${linkList(site.shortcuts)}
      </div>
      <div class="footer-col">
        <div class="footer-title">${esc(u("related"))}</div>
        ${linkList(site.related)}
      </div>
    </div>
    <div class="wrap copyright">© ${year} ${esc(site.lab_short)}, Hanyang University</div>`;
}

/* ---------- Home ---------- */
function areaCards(areas) {
  return `<ol class="areas">${(areas || [])
    .map((a, i) => {
      const desc = t(a, "description");
      return `<li><span class="num">${String(i + 1).padStart(2, "0")}</span><strong>${esc(t(a, "title"))}</strong>${desc ? `<p>${esc(desc)}</p>` : ""}</li>`;
    })
    .join("")}</ol>`;
}

function newsItem(n) {
  const link = n.link ? ` <a href="${esc(safeUrl(n.link))}"${linkAttrs(n.link)}>${esc(u("link"))} →</a>` : "";
  return `
    <article class="news-item">
      <time>${fmtDate(n.date)}</time>
      <div>
        <h3>${esc(t(n, "title"))}</h3>
        ${md(t(n, "body"))}${link ? `<p>${link}</p>` : ""}
      </div>
    </article>`;
}

const byDateDesc = (a, b) => String(b.date || b.year || "").localeCompare(String(a.date || a.year || ""));

async function renderHome(site) {
  const [home, news, pubs] = await Promise.all([
    loadJSON("data/home.json"),
    loadJSON("data/news.json"),
    loadJSON("data/publications.json")
  ]);
  const latest = [...(news.news || [])].sort(byDateDesc).slice(0, 3);
  const featured = (pubs.publications || []).filter((p) => p.featured).sort((a, b) => (b.year || 0) - (a.year || 0)).slice(0, 3);

  const index = (home.research_areas || [])
    .map((a, i) => `<li><span class="num">${String(i + 1).padStart(2, "0")}</span><a href="projects.html#areas">${esc(t(a, "title"))}</a></li>`)
    .join("");

  $("content").innerHTML = `
    <section class="hero">
      <div class="hero-main">
        <p class="eyebrow">${esc(t(site, "affiliation"))}</p>
        <h1>${esc(site.lab_name)} <span class="accent">(UHLA)</span></h1>
        <p class="lead">${esc(t(home, "intro"))}</p>
        <div class="actions">
          <a class="btn solid" href="projects.html">${esc(u("see_projects"))}</a>
          <a class="btn" href="join.html">${esc(u("join"))}</a>
        </div>
      </div>
      <div class="hero-side">
        <p class="hero-side-title">${esc(u("research_areas"))}</p>
        <ol class="hero-index">${index}</ol>
      </div>
    </section>
    ${latest.length ? section(u("recent_news"), `<div class="news-list">${latest.map(newsItem).join("")}</div><p class="more"><a href="news.html">${esc(u("all_news"))} →</a></p>`) : ""}
    ${featured.length ? section(u("featured_pubs"), `<ol class="pubs">${featured.map(pubItem).join("")}</ol><p class="more"><a href="publications.html">${esc(u("all_pubs"))} →</a></p>`) : ""}
    <section class="cta">
      <div>
        <h2>${esc(u("join_cta_title"))}</h2>
        <p>${esc(u("join_cta_body"))}</p>
      </div>
      <a class="btn solid" href="join.html">${esc(u("join_cta_btn"))}</a>
    </section>`;
}

/* ---------- People ---------- */
function displayName(p) {
  // Korean page: 한글 이름 + 영문 이름 / English page: English name + 한글 이름
  const ko = p.name_ko || "";
  const en = p.name_en || "";
  if (LANG === "en" && en) return { main: en, sub: ko };
  return { main: ko || en, sub: en };
}

function positionLabel(data, p) {
  return LANG === "en" ? data.positions?.[p.position] || p.position : p.position;
}

function avatar(p) {
  const name = displayName(p).main;
  const letter = esc((name || "?").trim()[0]);
  if (!p.photo) return `<div class="avatar" aria-hidden="true">${letter}</div>`;
  return `<img src="${esc(safeUrl(p.photo))}" alt="${esc(name)}" loading="lazy">`;
}

function personCard(data, p, { showSchool = false } = {}) {
  const n = displayName(p);
  const bits = [positionLabel(data, p)];
  if (p.employment) bits.push(LANG === "en" ? data.employment?.[p.employment] || p.employment : p.employment);
  if (showSchool && data.schools?.[p.school]) bits.push(data.schools[p.school][LANG] || data.schools[p.school].ko);
  if (p.group === "pi") bits.unshift(u("pi"));
  const interests = t(p, "interests");
  const aff = t(p, "affiliation");
  const bio = t(p, "bio");
  const links = (p.links || []).map((l) => `<a href="${esc(safeUrl(l.url))}"${linkAttrs(l.url)}>${esc(l.label)}</a>`).join("");
  const email = p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : "";
  return `
    <article class="person${p.group === "pi" ? " pi" : ""}">
      <div class="photo">${avatar(p)}</div>
      <div class="person-body">
        <h3>${esc(n.main)}${n.sub ? ` <span class="sub">${esc(n.sub)}</span>` : ""}</h3>
        <p class="role">${bits.filter(Boolean).map(esc).join(" · ")}</p>
        ${aff ? `<p class="aff">${esc(aff)}</p>` : ""}
        ${bio ? `<div class="bio">${md(bio)}</div>` : ""}
        ${interests.length ? `<p class="interests"><span class="label">${esc(u("interests"))}</span>${interests.map(esc).join(", ")}</p>` : ""}
        ${email || links ? `<div class="person-links">${email}${links}</div>` : ""}
      </div>
    </article>`;
}

const koCompare = (a, b) => (a.name_ko || a.name_en || "").localeCompare(b.name_ko || b.name_en || "", "ko");

/** 지도학생: 박사 → 석사, 그 안에서 풀타임 → 파트타임 → 입학 빠른 순 → 가나다 */
function sortStudents(list) {
  const level = (p) => (/박사|석박/.test(p.position || "") ? 0 : 1);
  const emp = (p) => (p.employment === "풀타임" ? 0 : p.employment === "파트타임" ? 1 : 2);
  return [...list].sort(
    (a, b) => level(a) - level(b) || emp(a) - emp(b) || (a.admitted || "9999").localeCompare(b.admitted || "9999") || koCompare(a, b)
  );
}

/** 졸업생: 졸업 최근 순 → 가나다 */
function sortAlumni(list) {
  return [...list].sort((a, b) => (b.graduated || "").localeCompare(a.graduated || "") || koCompare(a, b));
}

function alumniTable(data, list) {
  const rows = list
    .map((p) => {
      const n = displayName(p);
      const school = data.schools?.[p.school];
      const thesis = t(p, "thesis");
      return `<tr>
        <td><strong>${esc(n.main)}</strong>${n.sub ? `<span class="sub">${esc(n.sub)}</span>` : ""}</td>
        <td>${esc(positionLabel(data, p))}</td>
        <td>${p.graduated ? fmtDate(p.graduated) : ""}</td>
        <td>${esc(school ? school[LANG] || school.ko : "")}${thesis ? `<div class="thesis">${esc(thesis)}</div>` : ""}</td>
        <td>${esc(t(p, "affiliation"))}</td>
      </tr>`;
    })
    .join("");
  return `<div class="table-wrap"><table class="alumni">
    <thead><tr><th>${esc(u("alumni_name"))}</th><th>${esc(u("alumni_degree"))}</th><th>${esc(u("alumni_grad"))}</th><th>${esc(u("alumni_major"))}</th><th>${esc(u("alumni_now"))}</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

async function renderPeople() {
  const [labels, peopleData] = await Promise.all([loadJSON("data/labels.json"), loadJSON("data/people.json")]);
  const data = { ...labels, ...peopleData };
  const all = data.people || [];
  const of = (g) => all.filter((p) => p.group === g);
  const students = sortStudents(of("student"));
  const gsus = students.filter((p) => p.school !== "gsen");
  const gsen = students.filter((p) => p.school === "gsen");
  const schoolName = (k) => (data.schools?.[k] ? data.schools[k][LANG] || data.schools[k].ko : "");

  let html = `<h1>${esc(u("people"))}</h1>`;
  html += section(u("pi"), `<div class="people-grid single">${of("pi").map((p) => personCard(data, p)).join("")}</div>`);
  if (of("postdoc").length) html += section(u("postdoc"), `<div class="people-grid">${of("postdoc").map((p) => personCard(data, p)).join("")}</div>`);
  if (students.length) {
    let inner = "";
    if (gsus.length) inner += `<h3 class="subhead">${esc(schoolName("gsus"))}</h3><div class="people-grid">${gsus.map((p) => personCard(data, p)).join("")}</div>`;
    if (gsen.length)
      inner += `<h3 class="subhead">${esc(schoolName("gsen"))}</h3><ul class="name-list">${gsen
        .map((p) => `<li><strong>${esc(displayName(p).main)}</strong> <span class="muted">${esc(positionLabel(data, p))}</span></li>`)
        .join("")}</ul>`;
    html += section(u("students"), inner, "students");
  }
  const alumni = sortAlumni(of("alumni"));
  if (alumni.length) html += section(u("alumni"), alumniTable(data, alumni), "alumni");
  $("content").innerHTML = html;
}

/* ---------- Projects ---------- */
function projectItem(p) {
  const partners = p.partners || [];
  const funding = t(p, "funding") || [];
  const cap = t(p, "image_caption");
  return `
    <article class="project">
      <h3>${esc(t(p, "title"))} <span class="years">${esc(p.years)}</span></h3>
      ${p.image ? `<figure><img src="${esc(safeUrl(p.image))}" alt="${esc(cap || t(p, "title"))}" loading="lazy">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ""}</figure>` : ""}
      ${md(t(p, "description"))}
      <dl class="meta">
        ${partners.length ? `<dt>${esc(u("partners"))}</dt><dd>${partners.map(esc).join("<br>")}</dd>` : ""}
        ${funding.length ? `<dt>${esc(u("funding"))}</dt><dd>${funding.map(esc).join("<br>")}</dd>` : ""}
      </dl>
    </article>`;
}

async function renderProjects() {
  const [home, data] = await Promise.all([loadJSON("data/home.json"), loadJSON("data/projects.json")]);
  const list = data.projects || [];
  const sorted = (s) => list.filter((p) => (p.status || "completed") === s).sort((a, b) => String(b.years).localeCompare(String(a.years)));
  const ongoing = sorted("ongoing");
  const completed = sorted("completed");
  $("content").innerHTML = `
    <h1>${esc(u("projects"))}</h1>
    ${section(u("research_areas"), areaCards(home.research_areas), "areas")}
    ${ongoing.length ? section(u("ongoing"), ongoing.map(projectItem).join(""), "ongoing") : ""}
    ${completed.length ? section(u("completed"), completed.map(projectItem).join(""), "completed") : ""}`;
}

/* ---------- Publications ---------- */
const PUB_TYPES = ["journal", "conference", "book"];

function pubItem(p) {
  const authors = esc(p.authors).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  const venue = [p.venue, p.volume, p.pages].filter(Boolean).map(esc).join(", ");
  const doi = p.doi ? `<a href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">DOI</a>` : "";
  const url = p.url ? `<a href="${esc(safeUrl(p.url))}"${linkAttrs(p.url)}>${esc(u("link"))}</a>` : "";
  return `
    <li class="pub" data-type="${esc(p.type || "journal")}">
      <div class="pub-title">${esc(p.title)}</div>
      <div class="pub-authors">${authors}</div>
      <div class="pub-venue"><em>${venue}</em>${p.year ? ` (${esc(p.year)})` : ""} ${doi} ${url}</div>
    </li>`;
}

async function renderPublications(site) {
  const data = await loadJSON("data/publications.json");
  const list = [...(data.publications || [])].sort((a, b) => (b.year || 0) - (a.year || 0) || String(a.title).localeCompare(String(b.title)));
  const scholar = (site.shortcuts || []).find((s) => /scholar\.google/.test(s.url));
  const scholarLink = scholar ? `<a class="btn" href="${esc(scholar.url)}" target="_blank" rel="noopener">${esc(u("pubs_scholar"))} ↗</a>` : "";

  if (!list.length) {
    $("content").innerHTML = `<h1>${esc(u("publications"))}</h1><p class="lead">${esc(u("pubs_empty"))}</p><p>${scholarLink}</p>`;
    return;
  }
  const years = [...new Set(list.map((p) => p.year || "—"))];
  const present = PUB_TYPES.filter((ty) => list.some((p) => (p.type || "journal") === ty));
  const filters =
    present.length > 1
      ? `<div class="filters" role="group">${["all", ...present]
          .map((ty) => `<button type="button" data-type="${ty}"${ty === "all" ? ' aria-pressed="true"' : ""}>${esc(u(`pub_${ty}`))}</button>`)
          .join("")}</div>`
      : "";
  $("content").innerHTML = `
    <div class="page-head"><h1>${esc(u("publications"))}</h1>${scholarLink}</div>
    ${filters}
    ${years
      .map((y) => `<section class="year-group"><h2>${esc(y)}</h2><ol class="pubs">${list.filter((p) => (p.year || "—") === y).map(pubItem).join("")}</ol></section>`)
      .join("")}`;

  document.querySelectorAll(".filters button").forEach((b) =>
    b.addEventListener("click", () => {
      document.querySelectorAll(".filters button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      document.querySelectorAll(".pub").forEach((li) => (li.hidden = b.dataset.type !== "all" && li.dataset.type !== b.dataset.type));
      document.querySelectorAll(".year-group").forEach((g) => (g.hidden = !g.querySelector(".pub:not([hidden])")));
    })
  );
}

/* ---------- News ---------- */
async function renderNews() {
  const data = await loadJSON("data/news.json");
  const list = [...(data.news || [])].sort(byDateDesc);
  $("content").innerHTML = `
    <h1>${esc(u("news"))}</h1>
    ${list.length ? `<div class="news-list">${list.map(newsItem).join("")}</div>` : `<p class="muted">${esc(u("news_empty"))}</p>`}`;
}

/* ---------- Join (모집안내) ---------- */
async function renderJoin(site) {
  const data = await loadJSON("data/join.json");
  const sections = (data.sections || []).map((s) => section(t(s, "heading"), `<div class="prose">${md(t(s, "body"))}</div>`)).join("");
  const admissions = (site.related || []).filter((r) => /hanyang\.ac\.kr/.test(r.url));
  $("content").innerHTML = `
    <h1>${esc(u("join"))}</h1>
    <p class="lead">${esc(t(data, "intro"))}</p>
    ${sections}
    ${admissions.length ? section(u("admission_links"), `<div class="link-row">${linkList(admissions)}</div>`) : ""}
    ${section(
      u("contact"),
      `<dl class="contact-list">
        <dt>${esc(u("email"))}</dt><dd><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></dd>
        <dt>${esc(u("phone"))}</dt><dd>${esc(LANG === "en" ? site.phone_intl || site.phone : site.phone)}</dd>
        <dt>${esc(u("address"))}</dt><dd>${esc(t(site, "address"))}</dd>
        <dt>${esc(u("map"))}</dt><dd class="link-row">${linkList(site.map_links)}</dd>
      </dl>`,
      "contact"
    )}`;
}

/* ---------- Boot ---------- */
(async function () {
  const page = document.body.dataset.page;
  try {
    const site = await loadJSON("data/site.json");
    LANG = pickLanguage(site);
    document.documentElement.lang = LANG;
    renderHeader(site, page);
    renderFooter(site);
    const render = {
      home: renderHome,
      people: renderPeople,
      projects: renderProjects,
      publications: renderPublications,
      news: renderNews,
      join: renderJoin
    }[page];
    if (render) await render(site);
    const title = page === "home" ? `${site.lab_short} — ${site.lab_name}` : `${u(page)} — ${site.lab_short}`;
    document.title = title;
  } catch (e) {
    console.error(e);
    const c = $("content");
    if (c && !c.innerHTML.trim()) c.innerHTML = `<p class="muted">페이지를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>`;
  }
})();

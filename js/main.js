/* UHLA Lab site — shared header/footer, language handling, and page rendering.
   Content lives in /data/*.json (edit those, or use Pages CMS). This file rarely needs changes.

   Language: every text field comes in pairs, e.g. title_ko / title_en.
   The site shows the language chosen by the visitor (saved in localStorage), falling back to Korean
   when the English field is empty. The KO/EN toggle appears once "en" is added to site.json "languages". */

const NAV = [
  { key: "about", href: "about.html", children: [
    { key: "about_lab", href: "about.html", page: "about" },
    { key: "location", href: "contact.html", page: "contact" }
  ] },
  { key: "people", href: "people.html", children: [
    { key: "professor", href: "professor.html", page: "professor" },
    { key: "researchers", href: "people.html", page: "people" },
    { key: "alumni", href: "alumni.html", page: "alumni" }
  ] },
  { key: "projects", href: "projects.html" },
  { key: "publications", href: "publications.html#journal", children: [
    { key: "pub_journal", href: "publications.html#journal", page: "publications", tab: "journal" },
    { key: "pub_conference", href: "publications.html#conference", page: "publications", tab: "conference" },
    { key: "pub_book", href: "publications.html#book", page: "publications", tab: "book" },
    { key: "theses", href: "theses.html", page: "theses" }
  ] },
  { key: "news", href: "news.html" },
  { key: "join", href: "join.html" }
];

/** 각 페이지가 속한 상단 메뉴 */
const SECTION_OF = { about: "about", professor: "people", contact: "about", people: "people", alumni: "people", publications: "publications", theses: "publications" };

const UI = {
  ko: {
    home: "홈", about: "소개", about_lab: "연구실 소개", professor: "지도교수", location: "오시는 길", researchers: "재학생", team: "연구팀", pub_legend: "* 교신저자 · † 지도학생", theses: "학생 학위논문", people: "구성원", projects: "프로젝트", publications: "논문 및 저서", news: "소식", join: "모집안내",
    menu: "메뉴",
    research_areas: "연구 분야", related_work: "관련 연구", thesis_label: "학위논문", cv_download: "CV 다운로드 (PDF)", recent_news: "최근 소식", all_news: "소식 전체",
    featured_pubs: "대표 논문", all_pubs: "논문 전체", see_projects: "프로젝트 보기",
    join_cta_title: "함께 연구할 대학원생을 찾습니다", join_cta_body: "도시 환경과 건강에 관심 있는 분이라면 언제든 연락 주세요.", join_cta_btn: "모집안내 보기",
    pi: "지도교수", postdoc: "박사후연구원", students: "재학생", alumni: "졸업생",
    thesis: "학위논문", now: "현 소속",
    alumni_name: "이름", alumni_degree: "학위", alumni_grad: "졸업", alumni_major: "전공", alumni_now: "현 소속",
    thesis_search: "제목 · 이름 · 키워드 검색", tag_clear: "키워드 해제", no_results: "조건에 맞는 학위논문이 없습니다.", thesis_count: "편", field: "전공", lab_programs: "소속",
    ongoing: "진행 중", completed: "완료", partners: "공동연구", funding: "지원",
    pub_all: "전체", pub_journal: "학술지", pub_conference: "학술대회", pub_book: "저서 및 북챕터",
    pubs_empty: "논문 목록을 준비하고 있습니다. 전체 목록은 Google Scholar에서 확인할 수 있습니다.",
    pubs_scholar: "Google Scholar에서 전체 목록 보기",
    news_empty: "아직 등록된 소식이 없습니다.", all: "전체",
    contact: "연락처 · 오시는 길", address: "주소", email: "이메일", phone: "전화", map: "지도",
    admission_links: "입학 안내",
    footer_lab: "연구실", shortcuts: "바로가기", related: "관련 사이트",
    more: "자세히", link: "링크"
  },
  en: {
    home: "Home", about: "About", about_lab: "About the Lab", professor: "Principal Investigator", location: "Location", researchers: "Current Students", team: "Research team", pub_legend: "* Corresponding author · † Student advisee", theses: "Student Theses", people: "People", projects: "Projects", publications: "Publications", news: "News", join: "Join us",
    menu: "Menu",
    research_areas: "Research Areas", related_work: "Related work", thesis_label: "Thesis", cv_download: "Download CV (PDF)", recent_news: "Recent News", all_news: "All news",
    featured_pubs: "Selected Publications", all_pubs: "All publications", see_projects: "Our projects",
    join_cta_title: "We are looking for graduate students", join_cta_body: "If you are interested in urban environments and health, please get in touch.", join_cta_btn: "Join us",
    pi: "Principal Investigator", postdoc: "Postdoctoral Researchers", students: "Students", alumni: "Alumni",
    thesis: "Thesis", now: "Currently",
    alumni_name: "Name", alumni_degree: "Degree", alumni_grad: "Graduated", alumni_major: "Program", alumni_now: "Current position",
    thesis_search: "Search title, name, keyword", tag_clear: "Clear keyword", no_results: "No theses match.", thesis_count: "theses", field: "Field", lab_programs: "Programs",
    ongoing: "Ongoing", completed: "Completed", partners: "Collaborators", funding: "Funding",
    pub_all: "All", pub_journal: "Journal", pub_conference: "Conference", pub_book: "Books & Chapters",
    pubs_empty: "The publication list is being prepared. See Google Scholar for the full list.",
    pubs_scholar: "Full list on Google Scholar",
    news_empty: "No news yet.", all: "All",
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
      .replace(/(^|[^*\w])\*([^*\n]+)\*(?![*\w])/g, "$1<em>$2</em>")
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
  return site.default_language || langs[0];
}

function setLanguage(lang) {
  try { localStorage.setItem("lang", lang); } catch (e) { /* ignore */ }
  location.reload();
}

/* ---------- header / footer ---------- */
function renderHeader(site, current) {
  const section = SECTION_OF[current] || current;
  const links = NAV.map((n) => {
    const cur = n.key === section ? ' aria-current="page"' : "";
    if (!n.children) return `<a href="${n.href}"${cur}>${esc(u(n.key))}</a>`;
    const sub = n.children.map((c) => `<a href="${c.href}">${esc(u(c.key))}</a>`).join("");
    return `<div class="nav-item"><a href="${n.href}"${cur}>${esc(u(n.key))}</a><div class="sub">${sub}</div></div>`;
  }).join("");
  const langs = site.languages || ["ko"];
  const toggle =
    langs.length > 1
      ? (() => {
          // 지금 보이는 언어가 아니라, 바꿀 언어 이름을 그 언어로 표시 (한국어 화면 → English, 영문 화면 → 한국어)
          const other = langs.find((l) => l !== LANG) || langs[0];
          const name = { ko: "한국어", en: "English" }[other] || other.toUpperCase();
          return `<div class="lang-toggle"><button type="button" data-lang="${other}" lang="${other}">${name}</button></div>`;
        })()
      : "";

  $("site-header").innerHTML = `
    <div class="wrap header-inner">
      <a class="brand" href="index.html" aria-label="${esc(site.lab_short)} ${esc(u("home"))}">
        ${site.logo ? `<img src="${esc(safeUrl(site.logo))}" alt="">` : ""}
        <span class="brand-text">${esc(site.lab_short)}</span>
      </a>
      <nav class="nav">${links}</nav>
      <div class="header-tools">${toggle}<button class="nav-toggle" aria-label="${esc(u("menu"))}" aria-expanded="false">☰</button></div>
    </div>`;

  const btn = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
    document.body.classList.toggle("nav-open", open); // 메뉴가 열려 있을 때 뒤 페이지는 스크롤되지 않게
  });
  document.querySelectorAll(".lang-toggle button").forEach((b) => b.addEventListener("click", () => setLanguage(b.dataset.lang)));
}

/** 페이지 제목 아래 같은 메뉴의 하위 페이지 탭 (예: 연구원 | 졸업생) */
function pageHead(page, tab = "", extra = "") {
  const parent = NAV.find((n) => n.key === (SECTION_OF[page] || page));
  const kids = parent?.children || [];
  const isCur = (c) => c.page === page && (!c.tab || c.tab === tab);
  const title = kids.find(isCur)?.key || page;
  const tabs = kids.length
    ? `<nav class="subnav" aria-label="${esc(u(parent.key))}">${kids
        .map((c) => `<a href="${c.href}"${isCur(c) ? ' aria-current="page"' : ""}${c.tab ? ` data-tab="${c.tab}"` : ""}>${esc(u(c.key))}</a>`)
        .join("")}</nav>`
    : "";
  return `<div class="page-head"><h1>${esc(u(title))}</h1>${extra}</div>${tabs}`;
}

/** 도시대학원 / 공학대학원 탭. panels: { gsus: html, gsen: html } */
function schoolName(data, k) {
  return data.schools?.[k] ? data.schools[k][LANG] || data.schools[k].ko : k;
}

function schoolDept(data, k) {
  const sc = data.schools?.[k];
  return sc ? (LANG === "en" && sc.dept_en) || sc.dept_ko || "" : "";
}

/** 학생별 전공. 비어 있으면 학교 기본 전공(도시대학원 = 랜드스케이프어바니즘전공), 공학대학원은 표시 안 함 */
function majorLabel(data, p) {
  const m = p.major || data.default_major?.[p.school || "gsus"] || "";
  return LANG === "en" ? data.majors?.[m] || m : m;
}

const deptLine = (data, k) => (schoolDept(data, k) ? `<p class="tab-dept">${esc(schoolDept(data, k))}</p>` : "");

function schoolTabs(data, panels) {
  const keys = Object.keys(panels).filter((k) => panels[k]);
  const name = (k) => schoolName(data, k);
  const want = location.hash.slice(1);
  const active = keys.includes(want) ? want : keys[0];
  return `<div class="tabs" role="tablist">${keys
      .map((k) => `<button type="button" role="tab" data-school="${k}" aria-selected="${k === active}">${esc(name(k))}</button>`)
      .join("")}</div>${keys
      .map((k) => `<div class="tab-panel" role="tabpanel" data-school="${k}"${k === active ? "" : " hidden"}>${deptLine(data, k)}${panels[k]}</div>`)
      .join("")}`;
}

function bindSchoolTabs() {
  document.querySelectorAll(".tabs button[data-school]").forEach((b) =>
    b.addEventListener("click", () => {
      const k = b.dataset.school;
      document.querySelectorAll(".tabs button[data-school]").forEach((x) => x.setAttribute("aria-selected", x === b));
      document.querySelectorAll(".tab-panel[data-school]").forEach((p) => (p.hidden = p.dataset.school !== k));
      history.replaceState(null, "", `#${k}`);
    })
  );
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
        ${site.logo_footer ? `<img class="footer-logo" src="${esc(safeUrl(site.logo_footer))}" alt="${esc(site.lab_short)}">` : `<div class="footer-title">${esc(site.lab_short)}</div>`}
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
    .map((a, i) => `<li><span class="num">${String(i + 1).padStart(2, "0")}</span><a href="about.html#area-${i + 1}">${esc(t(a, "title"))}</a></li>`)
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
    ${featured.length ? section(u("featured_pubs"), `<ol class="pubs">${featured.map(pubItem).join("")}</ol><p class="more"><a href="publications.html#journal">${esc(u("all_pubs"))} →</a></p>`) : ""}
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
  if (!p.photo)
    return `<div class="avatar" aria-hidden="true"><svg viewBox="0 0 112 136" width="100%" height="100%"><circle cx="56" cy="50" r="22"/><path d="M14 136c0-28 19-46 42-46s42 18 42 46z"/></svg></div>`;
  return `<img src="${esc(safeUrl(p.photo))}" alt="${esc(name)}" loading="lazy">`;
}

function personCard(data, p, { showSchool = false } = {}) {
  const n = displayName(p);
  const bits = [positionLabel(data, p), p.group === "pi" ? "" : majorLabel(data, p)];
  // 풀타임·파트타임(employment)은 정렬에만 쓰고 화면에는 표시하지 않음
  if (showSchool && data.schools?.[p.school]) bits.push(schoolName(data, p.school));
  if (p.group === "pi") bits.unshift(u("pi"));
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

/** 졸업생 표: 학위논문 제목은 이름 줄 아래 작은 한 줄 (학술정보관 링크) */
function thesisRow(p) {
  const title = t(p, "thesis");
  if (!title) return "";
  const inner = p.thesis_url ? `<a href="${esc(safeUrl(p.thesis_url))}"${linkAttrs(p.thesis_url)}>${esc(title)} <span aria-hidden="true">↗</span></a>` : esc(title);
  return `<tr class="thesis-row"><td colspan="4"><span class="label">${esc(u("thesis"))}</span>${inner}</td></tr>`;
}

function alumniTable(data, list) {
  const rows = list
    .map((p) => {
      const n = displayName(p);
      return `<tr${t(p, "thesis") ? ' class="has-thesis"' : ""}>
        <td><strong>${esc(n.main)}</strong>${n.sub ? `<span class="sub">${esc(n.sub)}</span>` : ""}</td>
        <td>${[positionLabel(data, p), majorLabel(data, p)].filter(Boolean).map(esc).join(" · ")}</td>
        <td>${p.graduated ? fmtDate(p.graduated) : ""}</td>
        <td>${esc(t(p, "affiliation"))}</td>
      </tr>${thesisRow(p)}`;
    })
    .join("");
  return `<div class="table-wrap"><table class="alumni">
    <thead><tr><th>${esc(u("alumni_name"))}</th><th>${esc(u("alumni_degree"))}</th><th>${esc(u("alumni_grad"))}</th><th>${esc(u("alumni_now"))}</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

/** 오늘 날짜 기준 상태 반영:
 *  - 입학 월(admitted)이 아직 오지 않은 재학생은 숨김
 *  - 졸업 예정 월(graduated)이 된 재학생은 졸업생으로 표시 (석사과정·석사수료 → 석사졸업, 박사과정·박사수료 → 박사졸업) */
function applyDates(people, now = new Date()) {
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const ymOf = (v) => String(v || "").replace(/\./g, "-").replace(/-(\d)$/, "-0$1").slice(0, 7);
  return people
    .filter((p) => !(p.group === "student" && p.admitted && ymOf(p.admitted) > ym))
    .map((p) => {
      if (p.group !== "student" || !p.graduated || ymOf(p.graduated) > ym) return p;
      const position = /박사|석박/.test(p.position || "") ? "박사졸업" : "석사졸업";
      return { ...p, group: "alumni", position };
    });
}

async function loadPeople() {
  const [labels, peopleData] = await Promise.all([loadJSON("data/labels.json"), loadJSON("data/people.json")]);
  return { ...labels, ...peopleData, people: applyDates(peopleData.people || []) };
}

/** 구성원 › 연구원: 학교별 탭, 도시대학원은 박사 → 석사 */
async function renderPeople() {
  const data = await loadPeople();
  const all = data.people || [];
  const panel = (school) => {
    const list = sortStudents(all.filter((p) => (p.group === "student" || p.group === "postdoc") && (p.school || "gsus") === school));
    return list.length ? `<div class="people-grid">${list.map((p) => personCard(data, p)).join("")}</div>` : "";
  };
  $("content").innerHTML = pageHead("people") + schoolTabs(data, { gsus: panel("gsus"), gsen: panel("gsen") });
  bindSchoolTabs();
}

/** 구성원 › 졸업생: 학교별 탭, 사진 없음 */
async function renderAlumni() {
  const data = await loadPeople();
  const alumni = sortAlumni((data.people || []).filter((p) => p.group === "alumni"));
  const panel = (school) => {
    const list = alumni.filter((p) => (p.school || "gsus") === school);
    return list.length ? alumniTable(data, list) : "";
  };
  $("content").innerHTML = pageHead("alumni") + schoolTabs(data, { gsus: panel("gsus"), gsen: panel("gsen") });
  bindSchoolTabs();
}

/* ---------- About ---------- */
async function renderAbout(site) {
  const [home, pubs, data] = await Promise.all([loadJSON("data/home.json"), loadJSON("data/publications.json"), loadPeople()]);
  const about = t(home, "about");
  const papers = [...(pubs.publications || [])].filter((p) => p.type !== "conference").sort((a, b) => (b.year || 0) - (a.year || 0));
  const theses = (data.people || [])
    .filter((p) => p.group === "alumni" && t(p, "thesis"))
    .sort((a, b) => String(b.graduated || "").localeCompare(String(a.graduated || "")));
  const has = (list, n) => (list || []).map(Number).includes(n);
  const thesisItem = (p) => {
    const title = t(p, "thesis");
    const link = p.thesis_url ? `<a href="${esc(safeUrl(p.thesis_url))}"${linkAttrs(p.thesis_url)}>${esc(title)} <span aria-hidden="true">↗</span></a>` : esc(title);
    const year = String(p.graduated || "").slice(0, 4);
    const deg = positionLabel(data, p).replace(/졸업$/, "");
    return `<li class="pub"><div class="pub-title">${link}</div><div class="pub-venue">${esc(u("thesis_label"))} · ${esc(displayName(p).main)} (${[deg, year].filter(Boolean).map(esc).join(", ")})</div></li>`;
  };
  const areas = (home.research_areas || [])
    .map((a, i) => {
      const n = i + 1;
      const desc = t(a, "description");
      const rel = [...papers.filter((p) => has(p.areas, n)).map(pubItem), ...theses.filter((p) => has(p.thesis_areas, n)).map(thesisItem)];
      return `<li class="area" id="area-${n}">
        <span class="num">${String(n).padStart(2, "0")}</span>
        <div><strong>${esc(t(a, "title"))}</strong>${desc ? `<p>${esc(desc)}</p>` : ""}
        ${rel.length ? `<details class="related"><summary>${esc(u("related_work"))} (${rel.length})</summary><ol class="pubs">${rel.join("")}</ol></details>` : ""}</div>
      </li>`;
    })
    .join("");
  $("content").innerHTML = `
    ${pageHead("about")}
    <div class="about-intro">
      <p class="about-name">${esc(site.lab_name)} <span>(UHLA)</span></p>
      <p class="lead">${esc(t(home, "intro"))}</p>
      ${about ? `<div class="prose">${md(about)}</div>` : ""}
    </div>
    ${section(u("research_areas"), `<ol class="area-list">${areas}</ol>`, "areas")}`;
  const m = location.hash.match(/^#area-\d+$/);
  const target = m && document.querySelector(m[0]);
  if (target) {
    target.querySelector("details")?.setAttribute("open", "");
    target.scrollIntoView();
  }
}

async function renderProfessor() {
  const [data, prof] = await Promise.all([loadPeople(), loadJSON("data/professor.json")]);
  const pi = (data.people || []).find((p) => p.group === "pi") || {};
  const n = displayName(pi);
  const links = (pi.links || []).map((l) => `<a href="${esc(safeUrl(l.url))}"${linkAttrs(l.url)}>${esc(l.label)}</a>`).join("");
  const email = pi.email ? `<a href="mailto:${esc(pi.email)}">${esc(pi.email)}</a>` : "";
  const field = t(prof, "field");
  const cv = prof.cv_pdf ? `<a href="${esc(safeUrl(prof.cv_pdf))}" download>${esc(u("cv_download"))}</a>` : "";
  const sections = (prof.sections || [])
    .map((sec) => {
      const items = (sec.items || [])
        .map((it) => {
          const text = t(it, "text");
          return `<div class="cv-row${it.period ? "" : " no-period"}">${it.period ? `<span class="period">${esc(it.period)}</span>` : ""}<div>${md(text)}</div></div>`;
        })
        .join("");
      return section(t(sec, "heading"), `<div class="cv">${items}</div>`);
    })
    .join("");
  $("content").innerHTML = `
    ${pageHead("professor")}
    <div class="profile">
      <div class="photo">${avatar(pi)}</div>
      <div>
        <h2 class="profile-name">${esc(n.main)}${n.sub ? ` <span class="sub">${esc(n.sub)}</span>` : ""}</h2>
        <p class="profile-title">${esc(t(prof, "title"))}</p>
        ${field ? `<p class="muted">${esc(u("field"))} · ${esc(field)}</p>` : ""}
        <div class="person-links">${email}${links}${cv}</div>
      </div>
    </div>
    ${sections}`;
}

async function renderContact(site) {
  $("content").innerHTML = `
    ${pageHead("contact")}
    <dl class="contact-list">
      <dt>${esc(u("address"))}</dt><dd>${esc(t(site, "address"))}</dd>
      <dt>${esc(u("map"))}</dt><dd class="link-row">${linkList(site.map_links)}</dd>
      <dt>${esc(u("email"))}</dt><dd><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></dd>
      <dt>${esc(u("phone"))}</dt><dd>${esc(LANG === "en" ? site.phone_intl || site.phone : site.phone)}</dd>
    </dl>`;
}

/* ---------- Projects ---------- */
function projectItem(p) {
  const partners = p.partners || [];
  const funding = t(p, "funding") || [];
  const team = t(p, "team") || [];
  const cap = t(p, "image_caption");
  return `
    <article class="project">
      <h3>${esc(t(p, "title"))} <span class="status${(p.status || "completed") === "ongoing" ? " is-ongoing" : ""}">${esc(u(p.status === "ongoing" ? "ongoing" : "completed"))}</span> <span class="years">${esc(p.years)}</span></h3>
      ${p.image ? `<figure><img src="${esc(safeUrl(p.image))}" alt="${esc(cap || t(p, "title"))}" loading="lazy">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ""}</figure>` : ""}
      <dl class="meta">
        ${partners.length ? `<dt>${esc(u("partners"))}</dt><dd>${partners.map(esc).join("<br>")}</dd>` : ""}
        ${team.length ? `<dt>${esc(u("team"))}</dt><dd>${team.map(esc).join(" · ")}</dd>` : ""}
        ${funding.length ? `<dt>${esc(u("funding"))}</dt><dd>${funding.map(esc).join("<br>")}</dd>` : ""}
      </dl>
    </article>`;
}

async function renderProjects() {
  const data = await loadJSON("data/projects.json");
  const list = data.projects || [];
  const sorted = [...list].sort((a, b) => String(b.years).localeCompare(String(a.years)));
  $("content").innerHTML = `
    <h1>${esc(u("projects"))}</h1>
    <div class="project-list">${sorted.map(projectItem).join("")}</div>`;
}

/* ---------- Publications ---------- */
const PUB_TYPES = ["journal", "conference", "book"];

function pubItem(p) {
  const authors = esc(p.authors)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*/g, '<sup class="mark" title="corresponding">*</sup>')
    .replace(/†/g, '<sup class="mark" title="student">†</sup>');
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
  const list = [...(data.publications || [])].sort((a, b) => (b.year || 0) - (a.year || 0));
  const scholar = (site.shortcuts || []).find((s) => /scholar\.google/.test(s.url));
  const draw = () => {
    const want = location.hash.slice(1);
    const tab = PUB_TYPES.includes(want) ? want : "journal";
    const items = list.filter((p) => (p.type || "journal") === tab);
    const scholarLink = tab === "journal" && scholar ? `<a class="btn" href="${esc(scholar.url)}" target="_blank" rel="noopener">${esc(u("pubs_scholar"))} ↗</a>` : "";
    const marks = items.some((p) => /[*†]/.test((p.authors || "").replace(/\*\*[^*]+\*\*/g, "")));
    $("content").innerHTML = `
      ${pageHead("publications", tab, scholarLink)}
      ${marks ? `<p class="muted pub-legend">${esc(u("pub_legend"))}</p>` : ""}
      ${items.length ? `<ol class="pubs pub-list">${items.map(pubItem).join("")}</ol>` : `<p class="muted">${esc(u("pubs_empty"))}</p>`}`;
    window.scrollTo(0, 0);
  };
  window.addEventListener("hashchange", draw);
  draw();
}

/* ---------- 학위논문 (대학원 탭 + 검색, 키워드는 논문 아래 태그) ---------- */
async function renderTheses() {
  const data = await loadPeople();
  const theses = sortAlumni((data.people || []).filter((p) => p.group === "alumni" && t(p, "thesis")));
  const schools = ["gsus", "gsen"].filter((k) => theses.some((p) => (p.school || "gsus") === k));
  const state = { q: "", school: schools[0], tag: "" };
  const fromHash = () => {
    for (const part of decodeURIComponent(location.hash.slice(1)).split("&")) {
      if (schools.includes(part)) state.school = part;
      else if (part.startsWith("tag=")) state.tag = part.slice(4);
    }
  };
  fromHash();
  const degree = (p) => positionLabel(data, p).replace(/졸업$/, "");
  const item = (p) => {
    const n = displayName(p);
    const title = esc(t(p, "thesis"));
    const kws = (p.thesis_keywords || []).map((k) => `<button type="button" class="tag" data-tag="${esc(k)}">#${esc(k)}</button>`).join("");
    const major = majorLabel(data, p);
    return `<li class="thesis-item" data-school="${esc(p.school || "gsus")}">
      <div class="thesis-meta"><time>${fmtDate(p.graduated)}</time> · ${esc(degree(p))}${major ? ` · ${esc(major)}` : ""}</div>
      <div class="pub-title">${p.thesis_url ? `<a href="${esc(safeUrl(p.thesis_url))}"${linkAttrs(p.thesis_url)}>${title} <span aria-hidden="true">↗</span></a>` : title}</div>
      <div class="thesis-author">${esc(n.main)}${kws ? `<span class="tags">${kws}</span>` : ""}</div>
    </li>`;
  };

  $("content").innerHTML = `
    ${pageHead("theses")}
    <div class="tabs" role="tablist">${schools
      .map((k) => `<button type="button" role="tab" data-school="${k}">${esc(schoolName(data, k))}</button>`)
      .join("")}</div>
    <div class="tab-dept-slot"></div>
    <div class="thesis-tools">
      <input type="search" class="search" placeholder="${esc(u("thesis_search"))}" aria-label="${esc(u("thesis_search"))}">
    </div>
    <p class="muted thesis-count"><span class="count"></span><button type="button" class="tag-active" hidden></button></p>
    <ol class="theses">${theses.map(item).join("")}</ol>
    <p class="muted no-results" hidden>${esc(u("no_results"))}</p>`;

  const items = [...document.querySelectorAll(".thesis-item")];
  const active = document.querySelector(".tag-active");
  const apply = () => {
    const q = state.q.trim().toLowerCase();
    let shown = 0;
    theses.forEach((p, i) => {
      const hay = [t(p, "thesis"), p.name_ko, p.name_en, ...(p.thesis_keywords || [])].join(" ").toLowerCase();
      const ok =
        (p.school || "gsus") === state.school && (!q || hay.includes(q)) && (!state.tag || (p.thesis_keywords || []).includes(state.tag));
      items[i].hidden = !ok;
      if (ok) shown++;
    });
    document.querySelectorAll(".tabs button[data-school]").forEach((b) => b.setAttribute("aria-selected", b.dataset.school === state.school));
    document.querySelector(".tab-dept-slot").innerHTML = deptLine(data, state.school);
    document.querySelectorAll(".thesis-item .tag").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tag === state.tag));
    document.querySelector(".thesis-count .count").textContent = `${shown} ${u("thesis_count")}`;
    active.hidden = !state.tag;
    active.innerHTML = state.tag ? `#${esc(state.tag)} <span aria-hidden="true">×</span>` : "";
    active.setAttribute("aria-label", `${u("tag_clear")}: ${state.tag}`);
    document.querySelector(".no-results").hidden = shown > 0;
    const hash = [state.school !== schools[0] ? state.school : "", state.tag ? `tag=${encodeURIComponent(state.tag)}` : ""].filter(Boolean).join("&");
    history.replaceState(null, "", hash ? `#${hash}` : location.pathname);
  };
  document.querySelector(".search").addEventListener("input", (e) => ((state.q = e.target.value), apply()));
  document.querySelectorAll(".tabs button[data-school]").forEach((b) => b.addEventListener("click", () => ((state.school = b.dataset.school), (state.tag = ""), apply())));
  document.querySelectorAll(".thesis-item .tag").forEach((b) => b.addEventListener("click", () => ((state.tag = state.tag === b.dataset.tag ? "" : b.dataset.tag), apply())));
  active.addEventListener("click", () => ((state.tag = ""), apply()));
  apply();
}

/* ---------- News ---------- */
async function renderNews() {
  const data = await loadJSON("data/news.json");
  const list = [...(data.news || [])].sort(byDateDesc);
  if (!list.length) {
    $("content").innerHTML = `<h1>${esc(u("news"))}</h1><p class="muted">${esc(u("news_empty"))}</p>`;
    return;
  }
  // 연도별로 묶고, 위쪽 연도 버튼으로 한 해만 볼 수 있게 (#2025)
  const yearOf = (n) => String(n.date || "").slice(0, 4);
  const years = [...new Set(list.map(yearOf))].filter(Boolean);
  const draw = () => {
    const pick = years.includes(location.hash.slice(1)) ? location.hash.slice(1) : "";
    const btn = (y, label) => `<a href="#${y}"${y === pick ? ' aria-current="page"' : ""}>${esc(label)}</a>`;
    const groups = years
      .filter((y) => !pick || y === pick)
      .map((y) => `<section class="news-year" id="y${y}"><h2 class="year">${y}</h2><div class="news-list">${list.filter((n) => yearOf(n) === y).map(newsItem).join("")}</div></section>`)
      .join("");
    $("content").innerHTML = `
      <h1>${esc(u("news"))}</h1>
      <nav class="subnav year-nav">${btn("", u("all"))}${years.map((y) => btn(y, y)).join("")}</nav>
      ${groups}`;
  };
  draw();
  window.addEventListener("hashchange", draw);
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
    <p class="more"><a href="contact.html">${esc(u("contact"))} →</a></p>`;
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
      about: renderAbout,
      professor: renderProfessor,
      contact: renderContact,
      people: renderPeople,
      alumni: renderAlumni,
      theses: renderTheses,
      projects: renderProjects,
      publications: renderPublications,
      news: renderNews,
      join: renderJoin
    }[page];
    if (render) await render(site);
    const titleKey = { about: "about_lab", people: "researchers", contact: "location" }[page] || page;
    const title = page === "home" ? `${site.lab_short} — ${site.lab_name}` : `${u(titleKey)} — ${site.lab_short}`;
    document.title = title;
  } catch (e) {
    console.error(e);
    const c = $("content");
    if (c && !c.innerHTML.trim()) c.innerHTML = `<p class="muted">페이지를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>`;
  }
})();

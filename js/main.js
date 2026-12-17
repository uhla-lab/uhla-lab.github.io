/* UHLA Lab site — shared header/footer + data rendering.
   Content lives in /data/*.json (fields ending in _ko / _en). Edit those files, not this one.
   Language comes from <html lang="ko|en">. English pages (later) will live in /en/ with data-base="../". */

const LANG = (document.documentElement.lang || "ko").startsWith("en") ? "en" : "ko";
const BASE = document.documentElement.dataset.base || "";

const UI = {
  ko: {
    nav: { about: "소개", people: "구성원", research: "연구", diary: "연구일지", contact: "연락처" },
    interests: "연구관심", partners: "공동연구", funding: "연구비 지원",
    phone: "전화", address: "주소", email: "이메일", instagram: "인스타그램",
    copyright: "한양대학교"
  },
  en: {
    nav: { about: "About", people: "People", research: "Research", diary: "Lab-diary", contact: "Contact" },
    interests: "Research Interests", partners: "Research Partners", funding: "Funding",
    phone: "Phone", address: "Address", email: "Email", instagram: "Instagram",
    copyright: "Hanyang University"
  }
}[LANG];

const NAV = [
  { key: "about", href: "index.html" },
  { key: "people", href: "people.html" },
  { key: "research", href: "research.html" },
  { key: "diary", href: "LAB_DIARY", external: true },
  { key: "contact", href: "contact.html" }
];

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Pick the current-language field, falling back to the other language. */
const L = (obj, field) => {
  const other = LANG === "ko" ? "en" : "ko";
  const v = obj[`${field}_${LANG}`];
  const empty = v == null || v === "" || (Array.isArray(v) && v.length === 0);
  return empty ? obj[`${field}_${other}`] ?? obj[field] ?? "" : v;
};

async function loadJSON(path) {
  const res = await fetch(BASE + path, { cache: "no-cache" });
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.json();
}

function renderHeader(site, current) {
  const links = NAV.map((n) => {
    const href = n.href === "LAB_DIARY" ? site.lab_diary : n.href;
    const ext = n.external ? ' target="_blank" rel="noopener"' : "";
    const cur = n.key === current ? ' aria-current="page"' : "";
    return `<a href="${esc(href)}"${ext}${cur}>${esc(UI.nav[n.key])}${n.external ? ' <span class="ext">↗</span>' : ""}</a>`;
  }).join("");

  document.getElementById("site-header").innerHTML = `
    <div class="wrap header-inner">
      <a class="brand" href="index.html" aria-label="${esc(site.lab_short)}">
        <img src="${BASE}images/logo.png" alt="${esc(site.lab_short)} logo" onerror="this.remove()">
        <span class="brand-text">${esc(site.lab_short)}</span>
      </a>
      <button class="nav-toggle" aria-label="Menu" aria-expanded="false">☰</button>
      <nav class="nav">${links}</nav>
    </div>`;

  const btn = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
  });
}

function renderFooter(site) {
  const year = new Date().getFullYear();
  document.getElementById("site-footer").innerHTML = `
    <div class="wrap footer-inner">
      <div>
        <div class="footer-title">${esc(L(site, "lab_name"))} (${esc(site.lab_short)})</div>
        <div>${esc(L(site, "affiliation"))}</div>
        <div class="muted">${esc(L(site, "address"))}</div>
      </div>
      <div class="footer-links">
        <a href="mailto:${esc(site.email)}">${esc(site.email)}</a>
        <a href="https://www.instagram.com/${esc(site.instagram)}/" target="_blank" rel="noopener">Instagram @${esc(site.instagram)}</a>
        <a href="${esc(site.scholar)}" target="_blank" rel="noopener">Google Scholar</a>
      </div>
    </div>
    <div class="wrap copyright">© ${year} ${esc(site.lab_short)}, ${esc(UI.copyright)}</div>`;
}

/* ---------- People ---------- */
/* Missing photo -> initials box */
window.uhlaAvatar = (img) => {
  const d = document.createElement("div");
  d.className = "avatar";
  d.textContent = img.dataset.initial || "";
  img.replaceWith(d);
};

function initials(p) {
  if (LANG === "ko" && p.name_ko) return p.name_ko.slice(0, 1);
  const parts = (p.name_en || "").split(",").map((s) => s.trim());
  const first = parts[1] || parts[0] || "";
  return ((first[0] || "") + (parts[0][0] || "")).toUpperCase();
}

function personCard(p) {
  const name = LANG === "ko" ? p.name_ko || p.name_en : p.name_en || p.name_ko;
  const sub = LANG === "ko" ? p.name_en : p.name_ko;
  const avatar = `<div class="avatar">${esc(initials(p))}</div>`;
  const photo = p.photo
    ? `<img src="${BASE}${esc(p.photo)}" alt="${esc(name)}" loading="lazy" data-initial="${esc(initials(p))}" onerror="uhlaAvatar(this)">`
    : avatar;
  const roleLine = [L(p, "title"), L(p, "degree"), L(p, "major")].filter(Boolean).map(esc).join(" · ");
  const ints = L(p, "interests");
  const interests = ints && ints.length
    ? `<p class="interests"><span class="label">${esc(UI.interests)}</span>${ints.map(esc).join(", ")}</p>`
    : "";
  const email = p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : "";
  const links = (p.links || [])
    .map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(L(l, "label"))}</a>`)
    .join("");
  return `
    <article class="person">
      <div class="photo">${photo}</div>
      <div class="person-body">
        <h3>${esc(name)} <span class="ko">${esc(sub || "")}</span></h3>
        <p class="role">${roleLine}</p>
        ${interests}
        <div class="person-links">${email}${links}</div>
      </div>
    </article>`;
}

async function renderPeople() {
  const data = await loadJSON("data/people.json");
  document.getElementById("people").innerHTML = data.groups
    .filter((g) => g.people.length)
    .map(
      (g) => `
      <section class="group" id="${esc(g.id)}">
        <h2>${esc(L(g, "title"))}</h2>
        <div class="people-grid">${g.people.map(personCard).join("")}</div>
      </section>`
    )
    .join("");
}

/* ---------- Research ---------- */
async function renderResearch() {
  const data = await loadJSON("data/projects.json");
  document.getElementById("projects").innerHTML = data.projects
    .map(
      (p) => `
      <article class="project">
        <h3>${esc(L(p, "title"))} <span class="years">${esc(p.years)}</span></h3>
        ${LANG === "ko" ? `<p class="en-title">${esc(p.title_en)}</p>` : ""}
        <p>${esc(L(p, "description"))}</p>
        <dl class="meta">
          <dt>${esc(UI.partners)}</dt><dd>${p.partners.map(esc).join("<br>")}</dd>
          <dt>${esc(UI.funding)}</dt><dd>${L(p, "funding").map(esc).join("<br>")}</dd>
        </dl>
      </article>`
    )
    .join("");
}

/* ---------- Contact ---------- */
function renderContact(site) {
  const other = LANG === "ko" ? site.address_en : site.address_ko;
  document.getElementById("contact").innerHTML = `
    <dl class="contact-list">
      <dt>${esc(UI.phone)}</dt><dd>${esc(LANG === "ko" ? site.phone : site.phone_en)}</dd>
      <dt>${esc(UI.address)}</dt><dd>${esc(L(site, "address"))}<br><span class="muted">${esc(other)}</span></dd>
      <dt>${esc(UI.email)}</dt><dd><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></dd>
      <dt>${esc(UI.instagram)}</dt><dd><a href="https://www.instagram.com/${esc(site.instagram)}/" target="_blank" rel="noopener">@${esc(site.instagram)}</a></dd>
    </dl>`;
}

/* ---------- Boot ---------- */
(async function () {
  const page = document.body.dataset.page;
  try {
    const site = await loadJSON("data/site.json");
    renderHeader(site, page);
    renderFooter(site);
    const scholar = document.getElementById("scholar-link");
    if (scholar) scholar.href = site.scholar;
    if (page === "people") await renderPeople();
    if (page === "research") await renderResearch();
    if (page === "contact") renderContact(site);
  } catch (e) {
    console.error(e);
  }
})();

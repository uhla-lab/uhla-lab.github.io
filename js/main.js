/* UHLA Lab site — shared header/footer + data rendering.
   Content lives in /data/*.json. Edit those files, not this one. */

const NAV = [
  { label: "About", href: "index.html", key: "about" },
  { label: "People", href: "people.html", key: "people" },
  { label: "Research", href: "research.html", key: "research" },
  { label: "Lab-diary", href: "LAB_DIARY", key: "diary", external: true },
  { label: "Contact", href: "contact.html", key: "contact" }
];

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function loadJSON(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.json();
}

function renderHeader(site, current) {
  const links = NAV.map((n) => {
    const href = n.href === "LAB_DIARY" ? site.lab_diary : n.href;
    const ext = n.external ? ' target="_blank" rel="noopener"' : "";
    const cur = n.key === current ? ' aria-current="page"' : "";
    return `<a href="${esc(href)}"${ext}${cur}>${esc(n.label)}${n.external ? ' <span class="ext">↗</span>' : ""}</a>`;
  }).join("");

  document.getElementById("site-header").innerHTML = `
    <div class="wrap header-inner">
      <a class="brand" href="index.html" aria-label="${esc(site.lab_short)} home">
        <img src="images/logo.png" alt="${esc(site.lab_short)} logo" onerror="this.remove()">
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
        <div class="footer-title">${esc(site.lab_name)}</div>
        <div>${esc(site.affiliation)}</div>
        <div class="muted">${esc(site.address_en)}</div>
      </div>
      <div class="footer-links">
        <a href="mailto:${esc(site.email)}">${esc(site.email)}</a>
        <a href="https://www.instagram.com/${esc(site.instagram)}/" target="_blank" rel="noopener">Instagram @${esc(site.instagram)}</a>
        <a href="${esc(site.scholar)}" target="_blank" rel="noopener">Google Scholar</a>
      </div>
    </div>
    <div class="wrap copyright">© ${year} ${esc(site.lab_short)}, Hanyang University</div>`;
}

/* ---------- People ---------- */
function initials(name) {
  const parts = name.split(",").map((s) => s.trim());
  const first = parts[1] || parts[0] || "";
  return ((first[0] || "") + (parts[0][0] || "")).toUpperCase();
}

function personCard(p) {
  const photo = p.photo
    ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'avatar',textContent:'${esc(initials(p.name))}'}))">`
    : `<div class="avatar">${esc(initials(p.name))}</div>`;
  const interests = p.interests?.length
    ? `<p class="interests"><span class="label">Research Interests</span>${p.interests.map(esc).join(", ")}</p>`
    : "";
  const email = p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : "";
  const links = (p.links || [])
    .map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`)
    .join("");
  return `
    <article class="person">
      <div class="photo">${photo}</div>
      <div class="person-body">
        <h3>${esc(p.name)} <span class="ko">${esc(p.name_ko || "")}</span></h3>
        <p class="role">${esc(p.role)}</p>
        ${interests}
        <div class="person-links">${email}${links}</div>
      </div>
    </article>`;
}

async function renderPeople() {
  const data = await loadJSON("data/people.json");
  document.getElementById("people").innerHTML = data.groups
    .map(
      (g) => `
      <section class="group" id="${esc(g.id)}">
        <h2>${esc(g.title)}</h2>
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
        <h3>${esc(p.title)} <span class="years">${esc(p.years)}</span></h3>
        <p>${esc(p.description)}</p>
        <dl class="meta">
          <dt>Research Partners</dt><dd>${p.partners.map(esc).join("<br>")}</dd>
          <dt>Funding</dt><dd>${p.funding.map(esc).join("<br>")}</dd>
        </dl>
      </article>`
    )
    .join("");
}

/* ---------- Contact ---------- */
function renderContact(site) {
  document.getElementById("contact").innerHTML = `
    <dl class="contact-list">
      <dt>Phone</dt><dd>${esc(site.phone)}</dd>
      <dt>Address</dt><dd>${esc(site.address_en)}<br><span class="muted">${esc(site.address_ko)}</span></dd>
      <dt>Email</dt><dd><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></dd>
      <dt>Instagram</dt><dd><a href="https://www.instagram.com/${esc(site.instagram)}/" target="_blank" rel="noopener">@${esc(site.instagram)}</a></dd>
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

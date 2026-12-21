/* ===== SeaFinder – shared script (Person 1) =====
   1. Builds the navbar and footer on every page
   2. Mobile menu
   3. Wave transition between pages
   4. Home page search box -> dashboard.html?search=NAME            */

// ---- 1. Pages of the site (add a new page here and it appears in the navbar and footer) ----
const PAGES = [
  { href: "index.html",     label: "Home" },
  { href: "map.html",       label: "Map" },
  { href: "fishing.html",   label: "Fish" },
];

const current = location.pathname.split("/").pop() || "index.html";

// ---- Navbar ----
const header = document.getElementById("site-header");
if (header) {
  const links = PAGES.map(p =>
    `<a href="${p.href}"${p.href === current ? ' class="active" aria-current="page"' : ""}>${p.label}</a>`
  ).join("");

  header.innerHTML = `
    <nav class="navbar container" aria-label="Main">
      <a href="index.html" class="logo">SeaFinder</a>
      <button class="menu-btn" aria-label="Open menu" aria-expanded="false">☰</button>
      <div class="nav-links">${links}</div>
    </nav>`;

  // ---- 2. Mobile menu ----
  const menuBtn = header.querySelector(".menu-btn");
  const navLinks = header.querySelector(".nav-links");
  menuBtn.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  navLinks.addEventListener("click", e => {
    if (e.target.tagName === "A") navLinks.classList.remove("open");
  });
}

// ---- Footer ----
const footer = document.getElementById("site-footer");
if (footer) {
  const footLinks = PAGES.map(p => `<a href="${p.href}">${p.label}</a>`).join("");
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="footer-brand">SeaFinder</div>
          <p>Find out if the sea is good for fishing on the Algerian coast.</p>
        </div>
        <nav class="footer-links" aria-label="Footer">${footLinks}</nav>
      </div>
      <p class="footer-note">© ${new Date().getFullYear()} SeaFinder. Web development group project.</p>
    </div>`;
}

// ---- 3. Wave transition ----
const tide = document.createElement("div");
tide.id = "tide";
tide.innerHTML = '<div class="tide-body"></div><div class="tide-foam"></div><div class="tide-crest"></div>';
document.body.appendChild(tide);

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const TIDE_MS = reduceMotion ? 350 : 900;

// The new page starts covered by the sea, then the sea goes back down
if (sessionStorage.getItem("tide") === "1") {
  sessionStorage.removeItem("tide");
  tide.className = "cover";
  void tide.offsetWidth; // let the browser apply "cover" first
  requestAnimationFrame(() => requestAnimationFrame(() => { tide.className = "out"; }));
}

// Use goTo("page.html") anywhere to change page with the wave
function goTo(url) {
  sessionStorage.setItem("tide", "1");
  tide.className = "up";
  setTimeout(() => { window.location.href = url; }, TIDE_MS);
}

// Every normal link of the site uses the wave
document.addEventListener("click", e => {
  const a = e.target.closest("a[href]");
  if (!a || e.defaultPrevented || e.button !== 0) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.target === "_blank" || a.hasAttribute("download")) return;
  if (a.protocol !== location.protocol || a.host !== location.host) return;
  if (a.pathname === location.pathname && a.search === location.search) return;
  e.preventDefault();
  goTo(a.href);
});

// Back button of the browser: hide the sea again
window.addEventListener("pageshow", e => {
  if (e.persisted) tide.className = "out";
});

// ---- 4. Home page search box ----
const heroForm = document.getElementById("hero-search");
if (heroForm) {
  const input = document.getElementById("beach-input");
  heroForm.addEventListener("submit", e => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) { input.focus(); return; }
    goTo("dashboard.html?search=" + encodeURIComponent(name));
  });

  // "Choose a beach" button at the bottom of the home page
  const backTop = document.getElementById("back-top");
  if (backTop) {
    backTop.addEventListener("click", e => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      input.focus({ preventScroll: true });
    });
  }
}
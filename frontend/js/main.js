const PAGES = [
    { href: "index.html",   label: "Home" },
    { href: "map.html",     label: "Map" },
    { href: "weather.html", label: "Weather" },
    { href: "fishing.html", label: "Fish" },
    { href: "dashboard.html", label: "Dashboard" },
  ];
  
  const current = location.pathname.split("/").pop() || "index.html";
  
  const links = PAGES.map(p =>
    `<a href="${p.href}" class="${p.href === current ? "active" : ""}">${p.label}</a>`
  ).join("");
  
  document.getElementById("site-header").innerHTML = `
    <nav class="navbar container">
      <a href="index.html" class="logo">SeaFinder</a>
      <button class="menu-btn" aria-label="Menu">☰</button>
      <div class="nav-links">${links}</div>
    </nav>`;
  
  document.getElementById("site-footer").innerHTML = `
    <div class="container">
      <p>© ${new Date().getFullYear()} SeaFinder. Web development group project.</p>
    </div>`;
  
  document.querySelector(".menu-btn").addEventListener("click", () => {
    document.querySelector(".nav-links").classList.toggle("open");
  });
  const heroForm = document.getElementById("hero-search");
  if (heroForm) {
    heroForm.addEventListener("submit", e => {
      e.preventDefault();
      const name = document.getElementById("beach-input").value.trim();
      window.location.href = "dashboard.html?search=" + encodeURIComponent(name);
    });
  }
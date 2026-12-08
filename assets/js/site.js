/* =========================================================
   Mr. Giese's Classroom — shared header & footer
   ---------------------------------------------------------
   EDIT HERE to change the menu, classes, or contact info
   on every page at once.

   Each page's <body> sets:
     data-root="./"  (or "../" for pages inside a folder)
     data-page="home" | "classes" | "tools" | "portfolio" | "contact"
   ========================================================= */

const SITE = {
  teacher: "Mr. Giese",
  title: "Mr. Giese's Classroom",
  subtitle: "Mathematics · West High School",
  email: "gary_giese@kernhigh.org",
  school: {
    name: "West High School",
    district: "Kern High School District",
    url: "https://west.kernhigh.org",
    districtUrl: "https://www.kernhigh.org",
    address: "1200 New Stine Road",
    city: "Bakersfield, CA 93309",
    phone: "(661) 832-2822",
  },
  // Classes shown in the "Classes" menu and the footer.
  classes: [
    { name: "Advanced Algebra (Algebra 2)", href: "classes/algebra-2.html" },
    { name: "Calculus", href: "classes/calculus.html" },
    { name: "Applied Algebra", href: "classes/applied-algebra.html" },
  ],
  // Study tools shown in the "Study Tools" menu.
  tools: [
    { name: "All study tools", href: "tools/index.html" },
    { name: "Flashcards & Quizzes", href: "tools/flashcards.html" },
    { name: "Practice Problem Generator", href: "tools/practice.html" },
    { name: "Function Transformation Explorer", href: "tools/transformations.html" },
    { name: "Graphing Practice", href: "tools/graphing-practice.html" },
    { name: "Derivative Explorer", href: "tools/derivative-explorer.html" },
  ],
  links: [
    // { name: "Google Classroom", href: "https://classroom.google.com" },  // ← add your own links like this
    { name: "Desmos Graphing Calculator", href: "https://www.desmos.com/calculator" },
    { name: "Khan Academy", href: "https://www.khanacademy.org" },
  ],
};

(function () {
  const body = document.body;
  const root = body.dataset.root || "./";
  const page = body.dataset.page || "";
  const u = (p) => (/^(https?:|mailto:|#)/.test(p) ? p : root + p);
  const ext = (p) => (/^https?:/.test(p) ? ' target="_blank" rel="noopener"' : "");
  const cur = (k) => (page === k ? ' aria-current="page"' : "");
  const S = SITE.school;

  const shield = `
    <svg class="brand-mark" viewBox="0 0 64 72" aria-hidden="true">
      <path d="M32 2 L60 10 V34 C60 52 47 64 32 70 C17 64 4 52 4 34 V10 Z" fill="#0f5a34" stroke="#f0b323" stroke-width="3"/>
      <path d="M32 9 L53 15 V34 C53 48 43 57 32 62 C21 57 11 48 11 34 V15 Z" fill="none" stroke="#f0b323" stroke-width="1" opacity=".55"/>
      <text x="32" y="44" text-anchor="middle" font-family="Merriweather, Georgia, serif" font-size="30" font-weight="700" fill="#f0b323">G</text>
    </svg>`;

  const header = `
  <a class="skip-link" href="#main">Skip to main content</a>
  <div class="utility-bar">
    <div class="container">
      <div><a href="${S.url}" target="_blank" rel="noopener">${S.name}</a><a href="${S.districtUrl}" target="_blank" rel="noopener">${S.district}</a></div>
      <div class="right"><a href="${u("index.html#schedule")}">Bell &amp; Class Schedule</a><a href="mailto:${SITE.email}">Email ${SITE.teacher}</a></div>
    </div>
  </div>
  <header class="brand">
    <div class="container">
      <a href="${u("index.html")}" aria-label="Home">${shield}</a>
      <div class="brand-text">
        <span class="school">${S.name} · ${S.district}</span>
        <a class="title" href="${u("index.html")}">${SITE.title}</a>
        <span class="subtitle">${SITE.subtitle}</span>
      </div>
      <div class="brand-cta">
        <a class="btn btn-gold" href="${u("tools/index.html")}">Study Tools</a>
        <a class="btn btn-outline" href="mailto:${SITE.email}">Contact</a>
      </div>
    </div>
  </header>
  <nav class="main-nav" aria-label="Main">
    <div class="container">
      <button class="nav-toggle" aria-expanded="false">☰ Menu</button>
      <ul>
        <li><a href="${u("index.html")}"${cur("home")}>Home</a></li>
        <li>
          <a class="nav-top${page === "classes" ? " active" : ""}" href="${u("index.html#classes")}">Classes ▾</a>
          <div class="dropdown">${SITE.classes.map((c) => `<a href="${u(c.href)}">${c.name}</a>`).join("")}</div>
        </li>
        <li>
          <a class="nav-top${page === "tools" ? " active" : ""}" href="${u("tools/index.html")}">Study Tools ▾</a>
          <div class="dropdown">${SITE.tools.map((c) => `<a href="${u(c.href)}">${c.name}</a>`).join("")}</div>
        </li>
        <li><a href="${u("portfolio.html")}"${cur("portfolio")}>Student Portfolio</a></li>
        <li><a href="${u("index.html#contact")}"${cur("contact")}>Contact</a></li>
      </ul>
    </div>
  </nav>`;

  const footer = `
  <footer class="site-footer">
    <div class="container">
      <div class="cols">
        <div>
          <h4>${SITE.title}</h4>
          <p>${S.name}<br>${S.address}<br>${S.city}<br>Phone: ${S.phone}<br>
          Email: <a href="mailto:${SITE.email}">${SITE.email}</a></p>
        </div>
        <div>
          <h4>Classes</h4>
          <ul>${SITE.classes.map((c) => `<li><a href="${u(c.href)}">${c.name}</a></li>`).join("")}</ul>
        </div>
        <div>
          <h4>Quick Links</h4>
          <ul>
            ${SITE.tools.slice(1).map((c) => `<li><a href="${u(c.href)}">${c.name}</a></li>`).join("")}
            ${SITE.links.map((c) => `<li><a href="${u(c.href)}"${ext(c.href)}>${c.name}</a></li>`).join("")}
          </ul>
        </div>
      </div>
      <div class="fine">
        <span>This is a teacher's classroom website. For official school information, visit <a href="${S.url}" target="_blank" rel="noopener">${S.url.replace("https://", "")}</a>.</span>
        <span>© ${new Date().getFullYear()} ${SITE.teacher}</span>
      </div>
    </div>
  </footer>`;

  const h = document.getElementById("site-header");
  const f = document.getElementById("site-footer");
  if (h) h.outerHTML = header;
  if (f) f.outerHTML = footer;

  const nav = document.querySelector(".main-nav");
  const toggle = document.querySelector(".nav-toggle");
  if (toggle) toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
})();

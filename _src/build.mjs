// Static site generator. Run from the portfolio folder:  node _src/build.mjs
// Writes plain HTML files so every page is fully readable without JavaScript.
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SITE, ACTIVITY, DOMAINS, PROJECTS, EXPERIENCE, EDUCATION, SKILLS, PRINCIPLES, COMPETENCIES } from "./data.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const V = Date.now().toString(36); // cache-busting for CSS/JS
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (p) => SITE.url + p;
const CASES = PROJECTS.filter((p) => p.did);
const ICON = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v12M6 11l6 6 6-6M5 20h14"/></svg>',
};

/* ---------------- structured data ---------------- */
const personId = SITE.url + "/#person";
const sameAs = [SITE.github, SITE.linkedin].filter(Boolean);
const person = {
  "@type": "Person", "@id": personId,
  name: SITE.fullName, alternateName: SITE.altNames, givenName: "Kenneth", familyName: "Anomihe", additionalName: "Nmesoma",
  url: SITE.url + "/", email: "mailto:" + SITE.email, telephone: "+" + SITE.whatsapp, jobTitle: SITE.jobTitle,
  description: SITE.bio,
  address: { "@type": "PostalAddress", addressCountry: "NG" },
  homeLocation: { "@type": "Country", name: "Nigeria" },
  nationality: { "@type": "Country", name: "Nigeria" },
  worksFor: [{ "@type": "Organization", name: "Rick Development", url: "https://rickdevelopment.com" }, { "@id": SITE.url + "/#uzoya" }],
  alumniOf: [{ "@type": "CollegeOrUniversity", name: "Federal Polytechnic Nekede" }, { "@type": "EducationalOrganization", name: "ALX Software Engineering" }],
  hasOccupation: { "@type": "Occupation", name: "Flutter Mobile Developer", occupationLocation: { "@type": "Country", name: "Nigeria" }, skills: "Flutter, Dart, mobile app development, API integration, REST, GraphQL, Firebase, Supabase" },
  knowsAbout: ["Full-stack development", "AI code evaluation", "Code review", "Debugging", "TypeScript", "JavaScript", "PHP", "Laravel", "Next.js", "Flutter", "Dart", "Mobile application development", "Cross-platform app development", "API integration", "REST APIs", "GraphQL", "Firebase", "Supabase", "Serverpod", "React Native", "Riverpod", "Provider", "GetX", "App Store and Google Play publishing", "Fintech apps", "Web3 wallets"],
  subjectOf: { "@type": "DigitalDocument", name: "CV of Anomihe Nmesoma Kenneth", url: abs(SITE.cv), encodingFormat: "application/pdf" },
  sameAs,
};
const uzoya = {
  "@type": "Organization", "@id": SITE.url + "/#uzoya", name: "UZOYA Space", legalName: "UZOYA SPACE LIMITED", alternateName: ["UZOYA", "Uzoya Space", "UZOYA Logistics", "UZOYA Marketplace"],
  url: "https://www.uzoyaspace.com", logo: SITE.url + "/images/uzoya.png", sameAs: ["https://www.uzoyaspace.com", "https://logistics.uzoyaspace.com"],
  description: "UZOYA Space runs the UZOYA marketplace app and UZOYA Logistics, a delivery service with company, rider and customer apps.",
  founder: { "@id": SITE.url + "/#person" }, address: { "@type": "PostalAddress", addressCountry: "NG" },
};
const website = { "@type": "WebSite", "@id": SITE.url + "/#website", url: SITE.url + "/", name: "Kenneth Anomihe", alternateName: SITE.fullName, inLanguage: "en", publisher: { "@id": personId } };
const crumbs = (items) => ({ "@type": "BreadcrumbList", itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })) });
const ld = (graph) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>`;

/* ---------------- layout ---------------- */
const NAV = [["Home", "/"], ["About", "/about/"], ["Projects", "/projects/"], ["Experience", "/#experience"], ["Skills", "/#skills"], ["Contact", "/#contact"]];

function page({ path, title, description, body, graph = [], current, noindex = false, ogType = "website" }) {
  const url = abs(path);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${esc(SITE.fullName)}">
<meta name="robots" content="${noindex ? "noindex, follow" : "index, follow, max-image-preview:large"}">
${noindex ? "" : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#F4F6F9" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#090D15" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/images/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="Kenneth Anomihe">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${abs("/images/og-image.jpg")}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Kenneth Anomihe, Flutter Mobile Developer and Software Engineer">
<meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${abs("/images/og-image.jpg")}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wdth,wght@75..100,400..700&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="/assets/site.css?v=${V}">
<script>try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
${graph.length ? ld(graph) : ""}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-head">
  <div class="wrap head-row">
    <a class="brand" href="/" aria-label="Kenneth Anomihe, home"><span class="mark" aria-hidden="true">K<i>A</i></span>Kenneth Anomihe</a>
    <nav class="nav" id="site-nav" aria-label="Main">
      ${NAV.map(([l, h]) => `<a href="${h}"${current === h ? ' aria-current="page"' : ""}>${l}</a>`).join("\n      ")}
    </nav>
    <div class="head-actions">
      <a class="btn primary sm" href="/#contact">Let's Work Together</a>
      <button class="icon-btn" type="button" data-theme-toggle aria-label="Switch colour theme">
        <svg class="theme-light" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
        <svg class="theme-dark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
      </button>
      <button class="icon-btn menu-btn" type="button" data-menu aria-controls="site-nav" aria-expanded="false" aria-label="Open menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
${footer()}
<script src="/assets/site.js?v=${V}" defer></script>
</body>
</html>
`;
}

function footer() {
  return `<footer class="site-foot">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a class="brand" href="/"><span class="mark" aria-hidden="true">K<i>A</i></span>Kenneth Anomihe</a>
        <p>Anomihe Nmesoma Kenneth, also known as Kenneth Anomihe and Nmesoma Kenneth. Full-stack and mobile software engineer based in Nigeria, open to remote roles and AI code evaluation work.</p>
      </div>
      <div>
        <h2>Site</h2>
        <ul><li><a href="/about/">About</a></li><li><a href="/projects/">Projects</a></li><li><a href="/#experience">Experience</a></li><li><a href="/about/#cv">CV</a></li></ul>
      </div>
      <div>
        <h2>Contact</h2>
        <ul><li><a href="mailto:${SITE.email}">Email</a></li><li><a href="https://wa.me/${SITE.whatsapp}" rel="noopener">WhatsApp</a></li><li><a href="${SITE.github}" rel="me">GitHub</a></li>${SITE.linkedin ? `<li><a href="${SITE.linkedin}" rel="me">LinkedIn</a></li>` : ""}<li><a href="${SITE.cv}" download>Download CV (PDF)</a></li></ul>
      </div>
    </div>
    <div class="foot-base"><span>© 2026 Anomihe Nmesoma Kenneth</span><span>Built as static HTML, hosted on Vercel</span></div>
  </div>
</footer>`;
}

/* ---------------- components ---------------- */
const chip = (s) => `<span class="chip${s === "React Native" ? " rn" : ""}">${esc(s)}</span>`;
const imgTag = (i, { lazy = true, cls = "" } = {}) =>
  `<img src="/images/${i.src}" width="${i.w}" height="${i.h}" alt="${esc(i.alt)}"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}${cls ? ` class="${cls}"` : ""}>`;

function visual(p, { lazy = true, status = false } = {}) {
  const v = p.visual;
  const st = status && p.status ? `<span class="status">${esc(p.status)}</span>` : "";
  if (!v) return `<div class="visual blank"><span>${esc(p.name)}</span></div>`;
  if (v.type === "phones") return `<div class="visual phones" style="background:${v.bg}">${v.imgs.map((i) => imgTag(i, { lazy })).join("")}${st}</div>`;
  if (v.type === "photo") return `<div class="visual photo">${imgTag(v.img, { lazy })}${st}</div>`;
  const wide = v.img.w / v.img.h > 2 ? " wide" : "";
  return `<div class="visual logo${wide}${v.full ? " full" : ""}">${imgTag(v.img, { lazy })}${st}</div>`;
}

function chart() {
  const W = 720, H = 220, pad = 28, base = H - 34, max = Math.max(...ACTIVITY.map((a) => a[2]));
  const bw = (W - pad * 2) / ACTIVITY.length;
  const bars = ACTIVITY.map(([m, y, n], i) => {
    const h = Math.max(n ? 3 : 0, (n / max) * (base - 30)), x = pad + i * bw + bw * 0.18, w = bw * 0.64;
    const label = i % 3 === 0 || i === ACTIVITY.length - 1 ? `<text x="${x + w / 2}" y="${H - 12}" text-anchor="middle">${m} ${y.slice(2)}</text>` : "";
    const val = n >= 50 ? `<text class="v" x="${x + w / 2}" y="${base - h - 6}" text-anchor="middle">${n}</text>` : "";
    return `<rect class="bar${n === max ? " hi" : ""}" x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="3"><title>${m} ${y}: ${n} commits</title></rect>${val}${label}`;
  }).join("");
  const total = ACTIVITY.reduce((s, a) => s + a[2], 0);
  return `<figure class="activity" style="margin:0">
  <div class="activity-head"><h3>Commits I authored, by month</h3><p class="mono">${total.toLocaleString("en-GB")} commits · Jun 2025 to Nov 2026 · from git history</p></div>
  <div class="chart-scroll"><svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart of monthly commits from June 2025 to November 2026, peaking at ${max} in October 2026">
    <line class="grid" x1="${pad}" x2="${W - pad}" y1="${base}" y2="${base}"/>${bars}
  </svg></div>
  <figcaption class="muted" style="font-size:14.5px;margin-top:10px">Counted from the repositories on my machine with <span class="mono">git log --author</span>. Client work in repos I can't access, such as most of my Cloudnotte years, isn't included.</figcaption>
</figure>`;
}

function contactBlock(id = "contact") {
  return `<section class="section" id="${id}" aria-labelledby="${id}-h">
  <div class="wrap">
    <div class="contact">
      <div>
        <p class="eyebrow">Contact</p>
        <h2 id="${id}-h">Let's build something people rely on.</h2>
        <p>I'm open to remote roles in full-stack and mobile development, AI training work in code review, model response evaluation and debugging, and freelance projects. The quickest way to reach me is email or WhatsApp. I read every message.</p>
      </div>
      <div class="c-links">
        <a class="c-link" href="mailto:${SITE.email}"><span>Email me<small>${SITE.email}</small></span><span class="go">Write ↗</span></a>
        <a class="c-link" href="https://wa.me/${SITE.whatsapp}" rel="noopener"><span>WhatsApp<small>${SITE.whatsappLabel}</small></span><span class="go">Chat ↗</span></a>
        <a class="c-link" href="${SITE.github}" rel="me"><span>GitHub<small>github.com/anomihe</small></span><span class="go">Open ↗</span></a>
        ${SITE.linkedin ? `<a class="c-link" href="${SITE.linkedin}" rel="me"><span>LinkedIn<small>${esc(SITE.linkedin.replace(/^https?:\/\/(www\.)?/, ""))}</small></span><span class="go">Open ↗</span></a>` : ""}
        <a class="c-link" href="/about/#cv"><span>Read my CV<small>View it here, then download the PDF</small></span><span class="go">View →</span></a>
      </div>
    </div>
  </div>
</section>`;
}

function projectCard(p, h = "h2") {
  const hasCase = !!p.did;
  const site = (p.links || []).find((l) => !/github/i.test(l.href));
  return `<article class="p-card" data-domain="${p.domain}">
  ${visual(p)}
  <div class="body">
    <span class="domain">${esc(DOMAINS[p.domain])}</span>
    <${h}>${hasCase ? `<a href="/projects/${p.slug}/">${esc(p.name)}</a>` : esc(p.name)}</${h}>
    <p>${esc(p.summary)}</p>
    <div class="chips">${p.stack.slice(0, 4).map(chip).join("")}</div>
    <div class="foot"><span>${esc(p.role)} · ${esc(p.period)}</span>${hasCase ? `<span>Case study →</span>` : site ? `<a href="${site.href}" rel="noopener">${esc(site.label)} ↗</a>` : ""}</div>
  </div>
</article>`;
}

/* ---------------- pages ---------------- */
function home() {
  const featured = PROJECTS.filter((p) => p.featured);
  const totalCommits = ACTIVITY.reduce((s, a) => s + a[2], 0);
  const ws = PROJECTS.find((p) => p.slug === "wellspring");
  const body = `
<section class="hero" aria-labelledby="hero-h">
  <div class="wrap hero-grid">
    <div>
      <p class="eyebrow"><b>Software Engineer</b> | Full-Stack &amp; Mobile | AI Code Evaluation</p>
      <h1 id="hero-h">Hi, I'm <span class="name">Kenneth Anomihe.</span></h1>
      <p class="sub">I build reliable, scalable and intuitive mobile applications that solve real-world problems.</p>
      <p class="lede">I'm a full-stack and mobile software engineer based in Nigeria. I build fintech, payments, Web3 and edtech products in Dart, TypeScript, JavaScript and PHP, from the interface to the backend, deployment and store release.</p>
      <div class="cta-row">
        <a class="btn primary" href="/projects/">Explore My Projects ${ICON.arrow}</a>
        <a class="btn" href="#contact">Let's Connect</a>
      </div>
      <div class="ships" aria-label="Where my apps are published"><span>Shipped to the App Store</span><span>Google Play</span><span>Microsoft Store</span></div>
    </div>
    <figure class="devices" style="margin:0">
      ${ws.visual.imgs.map((i, n) => `<div class="phone p${[1, 2, 3][n]}">${imgTag(i, { lazy: false })}</div>`).join("\n      ")}
      <span class="tag-float t1"><b>●</b> Live on the Microsoft Store</span>
      <span class="tag-float t2">Flutter · Supabase</span>
      <figcaption>Wellspring, a Bible app I designed and built on my own</figcaption>
    </figure>
  </div>
</section>

<section class="section alt" id="about" aria-labelledby="about-h">
  <div class="wrap">
    <div class="intro">
      <div>
        <p class="eyebrow">About me</p>
        <h2 id="about-h" class="sr-only">Introduction</h2>
        <p class="big" style="margin-top:16px">I'm <em>Anomihe Nmesoma Kenneth</em>. Most people call me Kenneth. For about four and a half years I've built mobile apps, mostly in Flutter, for payments, crypto, schools and marketplaces, and I've taken them through to the App Store, Google Play and the Microsoft Store.</p>
        <p class="muted" style="margin-top:18px">I work across the whole app: screens built from Figma, state management, API integration, real-time features, and the signing and store work that gets a build into people's hands. When a product needs it, I also work on the backend in Supabase, Serverpod or Laravel, or in React Native.</p>
        <p style="margin-top:22px"><a class="link-arrow" href="/about/">More about me and my CV ${ICON.arrow}</a></p>
      </div>
      <dl class="facts">
        <div><dt>Full name</dt><dd>Anomihe Nmesoma Kenneth</dd></div>
        <div><dt>Also known as</dt><dd>Nmesoma Kenneth, Nmesoma Anomihe</dd></div>
        <div><dt>Role</dt><dd>Full-Stack &amp; Mobile Software Engineer</dd></div>
        <div><dt>Co-founder</dt><dd><a href="/projects/uzoya-space/">UZOYA Space</a></dd></div>
        <div><dt>Level</dt><dd>Intermediate / mid-level</dd></div>
        <div><dt>Experience</dt><dd>About 4.5 years</dd></div>
        <div><dt>Based in</dt><dd>Nigeria</dd></div>
        <div><dt>Open to</dt><dd>Remote roles, incl. AI code evaluation</dd></div>
        <div><dt>Commits since mid-2025</dt><dd class="tnum">${totalCommits.toLocaleString("en-GB")}</dd></div>
      </dl>
    </div>
    <div class="intro-cols">
      <div><h3>Flutter, end to end</h3><p>Android, iOS, web and Windows from one codebase, with Provider, Riverpod or GetX.</p></div>
      <div><h3>APIs that hold up</h3><p>REST, GraphQL, WebSockets and generated clients, with real error states and caching.</p></div>
      <div><h3>Shipped, not just built</h3><p>Certificates, provisioning, store review, privacy declarations and CI pipelines.</p></div>
    </div>
  </div>
</section>

<section class="section" id="projects" aria-labelledby="projects-h">
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow">Featured projects</p><h2 id="projects-h">Apps I've built and shipped</h2></div>
      <p>A selection of products, with what each one solves and exactly what I did on it. Team projects are marked, and so are the ones built in React Native.</p>
    </div>
    <div class="feature-list">
      ${featured.map((p) => `<article class="feature">
        <a class="visual-link" href="/projects/${p.slug}/" tabindex="-1" aria-hidden="true">${visual(p, { status: true })}</a>
        <div>
          <p class="eyebrow">${esc(DOMAINS[p.domain])}</p>
          <h3><a href="/projects/${p.slug}/">${esc(p.name)}</a></h3>
          <p class="tagline">${esc(p.tagline)}</p>
          <p class="problem">${esc(p.problem)}</p>
          <div class="meta-line"><span>Role <b>${esc(p.role)}</b></span><span>${esc(p.period)}</span>${p.commits ? `<span><b>${p.commits}</b> commits</span>` : ""}</div>
          <div class="chips">${p.stack.slice(0, 6).map(chip).join("")}</div>
          <div class="actions"><a class="btn sm" href="/projects/${p.slug}/">Read the case study ${ICON.arrow}</a>${(p.links || []).map((l) => `<a class="link-arrow" href="${l.href}" rel="noopener">${esc(l.label)} ↗</a>`).join("")}</div>
        </div>
      </article>`).join("\n      ")}
    </div>
    <p style="margin-top:56px;text-align:center"><a class="btn" href="/projects/">See all ${PROJECTS.length} projects ${ICON.arrow}</a></p>
  </div>
</section>

<section class="section tight" aria-label="Commit activity">
  <div class="wrap">${chart()}</div>
</section>

<section class="section" id="skills" aria-labelledby="skills-h">
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow">Skills</p><h2 id="skills-h">What I work with</h2></div>
      <p>Grouped by what they're for. Every item here is something I've used in a shipped or in-progress product listed on this site.</p>
    </div>
    <div class="skills">
      <div class="skill-row"><h3>Core competencies</h3><div class="chips">${COMPETENCIES.map(chip).join("")}</div></div>
      ${SKILLS.map((g) => `<div class="skill-row"><h3>${esc(g.group)}</h3><div class="chips">${g.items.map(chip).join("")}</div></div>`).join("\n      ")}
    </div>
  </div>
</section>

<section class="section alt" id="experience" aria-labelledby="experience-h">
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow">Experience</p><h2 id="experience-h">Where I've worked</h2></div>
      <p>From teaching Flutter in Owerri to shipping fintech apps for clients. The full detail is in my <a href="/about/#cv">CV</a>.</p>
    </div>
    <ol class="timeline">
      ${EXPERIENCE.map((e) => `<li class="t-item">
        <p class="t-when"><span>${esc(e.when)}</span><span>${esc(e.where)}</span></p>
        <div>
          <h3>${e.link ? `<a href="${e.link}" style="color:inherit">${esc(e.org)}</a>` : esc(e.org)}<small>${esc(e.title)}</small></h3>
          <p>${esc(e.text)}</p>
          ${e.points.length ? `<ul>${e.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
          <div class="chips">${e.tech.map(chip).join("")}</div>
        </div>
      </li>`).join("\n      ")}
    </ol>
  </div>
</section>

<section class="section" id="approach" aria-labelledby="approach-h">
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow">How I work</p><h2 id="approach-h">My development philosophy</h2></div>
    </div>
    <div class="principles">
      ${PRINCIPLES.map((x) => `<div class="principle"><h3>${esc(x.t)}</h3><p>${esc(x.d)}</p></div>`).join("\n      ")}
    </div>
  </div>
</section>

${contactBlock()}`;
  return page({
    path: "/", current: "/",
    title: "Kenneth Anomihe | Full-Stack & Mobile Software Engineer (Flutter, React Native)",
    description: "Kenneth Anomihe (Anomihe Nmesoma Kenneth) is a full-stack and mobile software engineer in Nigeria building fintech, payments, Web3 and edtech apps with Flutter, React Native, Laravel and Next.js. Open to remote roles and AI code evaluation work.",
    graph: [website, person, uzoya, { "@type": "ProfilePage", "@id": SITE.url + "/#profile", url: SITE.url + "/", name: "Kenneth Anomihe, Flutter Developer and Software Engineer", isPartOf: { "@id": website["@id"] }, mainEntity: { "@id": personId }, dateModified: SITE.updated, inLanguage: "en" }],
    body,
  });
}

function about() {
  const body = `
<section class="page-head">
  <div class="wrap">
    <ol class="crumbs"><li><a href="/">Home</a></li><li aria-current="page">About</li></ol>
    <p class="eyebrow">About</p>
    <h1 style="margin-top:12px">About Kenneth Anomihe</h1>
    <p class="lede">Anomihe Nmesoma Kenneth, also known as Kenneth Anomihe, Nmesoma Kenneth or Nmesoma Anomihe. A full-stack and mobile software engineer in Nigeria, and co-founder of UZOYA Space.</p>
  </div>
</section>
<section class="section" style="padding-top:0">
  <div class="wrap about-grid">
    <div class="prose">
      <p>I'm a software engineer with about four and a half years of experience building mobile apps. Flutter and Dart are my main tools, and I've also worked in React Native. I care about apps that feel fast, look right on every screen and keep working when the network doesn't.</p>
      <p>I started out teaching. At Owerri TechHub I designed Flutter and Dart courses and built Windows desktop apps with my students. After internships at Alarrt and Maringo, I joined Meghee, where I spent 19 months on Cloudnotte, a school management app used by admins, teachers, students and parents. From January 2026 I also led Meghee Academy, the company's training arm.</p>
      <p>Since June 2025 I've worked with Rick Development on client apps in fintech and Web3, including Billway, KnoxxPay, Bitmonie, Safevano and Sendiro. A lot of that work is the part users never see: KYC, payments, wallet flows, iOS signing, and getting builds through App Store review.</p>
      <p>I'm also the co-founder of <a href="/projects/uzoya-space/">UZOYA Space</a> (UZOYA SPACE LIMITED), which runs the UZOYA marketplace and UZOYA Logistics. I lead its engineering: the marketplace app, the logistics app for companies, riders and customers, the web portals and the shared backend.</p>
      <p>Outside client work I build my own products. Wellspring, a community Bible app, is live on the Microsoft Store. Houseplore, Stitches and MARA are full products I designed and built on my own, from the database up.</p>

      <h2>What I'm good at</h2>
      <ul>
        <li><strong>Flutter mobile development:</strong> production apps for Android and iOS, plus Flutter web and Windows.</li>
        <li><strong>API integration:</strong> REST, GraphQL, WebSockets and Socket.IO, and generated Serverpod clients.</li>
        <li><strong>Real-time features:</strong> chat, live quizzes, live classes and calls with LiveKit and Supabase Realtime.</li>
        <li><strong>Fintech and Web3 flows:</strong> transfers, virtual cards, KYC/BVN, wallets, swaps and WalletConnect.</li>
        <li><strong>Release engineering:</strong> certificates and provisioning, App Store Connect, Google Play Console, Microsoft Partner Center and Codemagic.</li>
        <li><strong>Full-stack work:</strong> Laravel, Next.js, Serverpod, Supabase and Firebase backends, with PostgreSQL, MySQL and Redis, deployed with Docker on AWS or DigitalOcean.</li>
        <li><strong>Debugging and code review:</strong> stabilising broken builds, signing pipelines and production bugs, and explaining the fix clearly.</li>
        <li><strong>Teaching and communication:</strong> I've taught programming, led a developer training programme and presented apps to clients and teams.</li>
      </ul>

      <h2>What I'm looking for</h2>
      <p>I'm open to remote full-stack and mobile roles, and to AI training work in code generation review, model response evaluation and debugging. My mix of shipping production code across several languages and teaching it suits work where technical decisions need to be judged and explained clearly. I'm also open to freelance projects.</p>

      <h2>Education</h2>
      <div class="edu">
        ${EDUCATION.map((e) => `<div><h3>${esc(e.org)}</h3><p><strong>${esc(e.title)}</strong></p>${e.note ? `<p>${esc(e.note)}</p>` : ""}</div>`).join("")}
      </div>

      <h2 id="cv">My CV</h2>
      <p>You can read my CV here, then download the PDF if you'd like a copy.</p>
      <p style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><a class="btn primary" href="${SITE.cv}" download>${ICON.down} Download CV (PDF)</a><a class="btn" href="${SITE.cv}" target="_blank" rel="noopener">Open in a new tab ${ICON.ext}</a></p>
      <div class="cv-frame" data-cv-viewer="${SITE.cv}"><p class="cv-status">Loading the CV preview…</p></div>
    </div>
    <aside class="id-card" aria-label="Quick facts">
      <span class="mark" aria-hidden="true">K<i>A</i></span>
      <dl>
        <div><dt>Full name</dt><dd>Anomihe Nmesoma Kenneth</dd></div>
        <div><dt>Also known as</dt><dd>Kenneth Anomihe, Nmesoma Kenneth, Nmesoma Anomihe, Anomihe Nmesoma</dd></div>
        <div><dt>Role</dt><dd>Full-Stack &amp; Mobile Software Engineer</dd></div>
        <div><dt>Based in</dt><dd>Nigeria</dd></div>
        <div><dt>Co-founder</dt><dd>UZOYA Space</dd></div>
        <div><dt>Currently</dt><dd>Rick Development (remote)</dd></div>
      </dl>
      <a class="btn primary" href="mailto:${SITE.email}">Email me</a>
      <a class="btn" href="${SITE.github}" rel="me">GitHub ${ICON.ext}</a>
    </aside>
  </div>
</section>
${contactBlock("about-contact")}`;
  return page({
    path: "/about/", current: "/about/",
    title: "About Kenneth Anomihe (Anomihe Nmesoma Kenneth) | Flutter Developer",
    description: "About Anomihe Nmesoma Kenneth (Kenneth Anomihe), a Flutter mobile developer and software engineer in Nigeria: background, skills, education and CV.",
    graph: [website, person, uzoya, { "@type": "ProfilePage", url: abs("/about/"), name: "About Kenneth Anomihe", mainEntity: { "@id": personId }, isPartOf: { "@id": website["@id"] }, dateModified: SITE.updated }, crumbs([["Home", "/"], ["About", "/about/"]])],
    body,
  });
}

function projectsIndex() {
  const used = [...new Set(PROJECTS.map((p) => p.domain))];
  const body = `
<section class="page-head">
  <div class="wrap">
    <ol class="crumbs"><li><a href="/">Home</a></li><li aria-current="page">Projects</li></ol>
    <p class="eyebrow">Projects</p>
    <h1 style="margin-top:12px">Projects by Kenneth Anomihe</h1>
    <p class="lede">${PROJECTS.length} apps and platforms across fintech, Web3, education and marketplaces. ${CASES.length} have a full case study. Each card says whether it was solo or team work.</p>
  </div>
</section>
<section class="section" style="padding-top:0">
  <div class="wrap">
    <div class="filters" role="group" aria-label="Filter projects by area">
      <button class="filter" type="button" data-filter="all" aria-pressed="true">All</button>
      ${used.map((d) => `<button class="filter" type="button" data-filter="${d}" aria-pressed="false">${esc(DOMAINS[d])}</button>`).join("\n      ")}
    </div>
    <div class="p-grid">
      ${PROJECTS.map((p) => projectCard(p)).join("\n      ")}
    </div>
  </div>
</section>
${contactBlock("projects-contact")}`;
  return page({
    path: "/projects/", current: "/projects/",
    title: "Projects by Kenneth Anomihe | Flutter & Mobile App Portfolio",
    description: "Flutter and mobile app projects by Kenneth Anomihe (Anomihe Nmesoma Kenneth): fintech, Web3 wallets, school management and marketplace apps, with case studies.",
    graph: [website, person, {
      "@type": "CollectionPage", url: abs("/projects/"), name: "Projects by Kenneth Anomihe", isPartOf: { "@id": website["@id"] }, about: { "@id": personId },
      mainEntity: { "@type": "ItemList", itemListElement: CASES.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/projects/${p.slug}/`), name: p.name })) },
    }, crumbs([["Home", "/"], ["Projects", "/projects/"]])],
    body,
  });
}

function caseStudy(p, i) {
  const prev = CASES[(i - 1 + CASES.length) % CASES.length], next = CASES[(i + 1) % CASES.length];
  const path = `/projects/${p.slug}/`;
  const body = `
<article>
<section class="page-head">
  <div class="wrap">
    <ol class="crumbs"><li><a href="/">Home</a></li><li><a href="/projects/">Projects</a></li><li aria-current="page">${esc(p.name)}</li></ol>
    <p class="eyebrow">${esc(DOMAINS[p.domain])} · Case study</p>
    <h1 style="margin-top:12px">${esc(p.name)}</h1>
    <p class="lede">${esc(p.tagline)}</p>
    <dl class="cs-meta">
      <div><dt>My role</dt><dd>${esc(p.role)}</dd></div>
      <div><dt>Period</dt><dd>${esc(p.period)}</dd></div>
      <div><dt>Platforms</dt><dd>${esc(p.platforms)}</dd></div>
      <div><dt>${p.commits ? "My commits" : "Status"}</dt><dd>${p.commits ? `<span class="tnum">${p.commits}</span>` : esc(p.status)}</dd></div>
    </dl>
    <div class="cs-hero">${visual(p, { lazy: false, status: true })}</div>
  </div>
</section>
<section class="section" style="padding-top:8px">
  <div class="wrap cs-body">
    <div class="prose">
      <h2 style="margin-top:0">The problem</h2>
      <p>${esc(p.problem)}</p>
      <h2>What I did</h2>
      <ul>${p.did.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>
      ${p.scope ? `<h2>The wider product</h2><p>${esc(p.scope)}</p><p class="note">This was a team project. The list under "What I did" is my own part; the wider product was built with the rest of the team.</p>` : ""}
      <h2>Technical notes</h2>
      <p>${esc(p.notes)}</p>
      ${p.gallery ? `<h2>Screens</h2><div class="gallery">${p.gallery.map((g) => imgTag(g)).join("")}</div>` : ""}
    </div>
    <aside class="cs-aside">
      <div><h2>Tech stack</h2><div class="chips">${p.stack.map(chip).join("")}</div></div>
      <div><h2>Status</h2><p>${esc(p.status)}</p></div>
      ${p.links.length ? `<div><h2>Links</h2>${p.links.map((l) => `<a href="${l.href}" rel="noopener">${esc(l.label)} ↗</a>`).join("")}</div>` : ""}
      <div><h2>Work with me</h2><p class="muted" style="font-size:15.5px">Need something like this built? <a href="/#contact" style="display:inline;margin:0">Get in touch</a>.</p></div>
    </aside>
  </div>
  <div class="wrap">
    <nav class="pager" aria-label="More case studies">
      <a href="/projects/${prev.slug}/"><small>← Previous</small><strong>${esc(prev.name)}</strong></a>
      <a class="next" href="/projects/${next.slug}/"><small>Next →</small><strong>${esc(next.name)}</strong></a>
    </nav>
  </div>
</section>
</article>`;
  const img = p.visual?.img || p.visual?.imgs?.[0];
  return page({
    path, current: "/projects/", ogType: "article",
    title: p.slug === "uzoya-space" ? "UZOYA Space: Marketplace & Logistics Apps | Co-founder Kenneth Anomihe" : `${p.name} case study | Kenneth Anomihe, ${p.stack[0] === "React Native" ? "Mobile" : p.stack[0] === "Laravel" ? "Software" : "Flutter"} Developer`,
    description: p.slug === "uzoya-space" ? "Kenneth Anomihe (Anomihe Nmesoma Kenneth) is the co-founder of UZOYA Space and built the UZOYA marketplace app, the UZOYA Logistics app and the platform behind them in Flutter and Serverpod." : `${p.tagline} ${p.role === "Sole developer" ? "Designed and built" : "Case study of my work"} by Kenneth Anomihe: ${p.stack.slice(0, 3).join(", ")}.`.slice(0, 300),
    graph: [website, person, ...(p.slug === "uzoya-space" ? [uzoya] : []), {
      "@type": "CreativeWork", "@id": abs(path) + "#work", url: abs(path), name: `${p.name} case study`, headline: `${p.name}: ${p.tagline}`,
      description: p.summary, author: { "@id": personId }, creator: { "@id": personId }, inLanguage: "en", dateModified: SITE.updated,
      keywords: p.stack.join(", "), ...(img ? { image: abs("/images/" + img.src) } : {}),
      about: { "@type": "SoftwareApplication", name: p.name, applicationCategory: p.domain === "edtech" ? "EducationalApplication" : p.domain === "fintech" || p.domain === "web3" ? "FinanceApplication" : "LifestyleApplication", operatingSystem: p.platforms, ...(p.links.find((l) => !/github/i.test(l.href)) ? { url: p.links.find((l) => !/github/i.test(l.href)).href } : {}) },
      isPartOf: { "@id": website["@id"] },
    }, crumbs([["Home", "/"], ["Projects", "/projects/"], [p.name, path]])],
    body,
  });
}

function notFound() {
  return page({
    path: "/404.html", noindex: true,
    title: "Page not found | Kenneth Anomihe",
    description: "This page doesn't exist. Go to the home page or the projects of Kenneth Anomihe.",
    body: `<section class="section nf"><div class="wrap"><p class="eyebrow">Error 404</p><h1>404</h1><p class="lede" style="margin:12px auto 28px;max-width:44ch;color:var(--muted)">That page doesn't exist, or it has moved.</p><p class="cta-row" style="justify-content:center"><a class="btn primary" href="/">Go to the home page</a><a class="btn" href="/projects/">See my projects</a></p></div></section>`,
  });
}

/* ---------------- write ---------------- */
const out = (p, html) => { const f = join(ROOT, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); };
out("index.html", home());
out("about/index.html", about());
out("projects/index.html", projectsIndex());
CASES.forEach((p, i) => out(`projects/${p.slug}/index.html`, caseStudy(p, i)));
out("404.html", notFound());

const urls = [["/", "1.0"], ["/about/", "0.8"], ["/projects/", "0.9"], ...CASES.map((p) => [`/projects/${p.slug}/`, "0.7"])];
out("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, pr]) => `  <url><loc>${abs(u)}</loc><lastmod>${SITE.updated}</lastmod><priority>${pr}</priority></url>`).join("\n")}
</urlset>
`);
out("robots.txt", `User-agent: *\nAllow: /\nDisallow: /_src/\n\nSitemap: ${abs("/sitemap.xml")}\n`);
// Image check: every referenced image must exist
const missing = [];
PROJECTS.forEach((p) => [p.visual?.img, ...(p.visual?.imgs || []), ...(p.gallery || [])].filter(Boolean).forEach((i) => { if (!existsSync(join(ROOT, "images", i.src))) missing.push(i.src); }));
console.log(`Built ${urls.length} pages + 404.${missing.length ? " MISSING IMAGES: " + missing.join(", ") : " All images present."}`);

/* Paloma Lending static build. Node, no dependencies.
   Writes plain .html files to the site root. Run: node src/build.js */
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..");
const ph = (s) => `<span class="ph">${s.replace(/"/g, "&quot;").replace(/'/g, "&#39;")}</span>`;
const PHONE = '<a class="tel" href="tel:+18063929912,103">806-392-9912 x 103</a>', EMAIL = '<a href="mailto:mariah@palomalending.com">mariah@palomalending.com</a>';
/* Company NMLS (Dec 16, 2026, per Elliot). Consumer Access deep link (the site shows a human check first, then the record). */
const NMLS_CO = "2924163", NMLS_URL = "https://www.nmlsconsumeraccess.org/EntityDetails.aspx/COMPANY/2924163";
const NMLS_LINK = `<a href="${NMLS_URL}" target="_blank" rel="noopener noreferrer">NMLS Consumer Access<span class="vh"> (opens in a new tab)</span></a>`;
/* EQUAL HOUSING OPPORTUNITY LOGO (file from Elliot, Dec 16, 2026): assets/img/equal-housing-opportunity.png (Paloma Green, light pages) and -light.png (cream, dark footer), both transparent. Source: ../paloma-assets/equal-housing-opportunity-original.png. Placeholder shows only if the file is missing. */
const EHO_FILE = ["svg", "png"].map((e) => "assets/img/equal-housing-opportunity." + e).find((f) => fs.existsSync(path.join(OUT, f)));
const EHO_LIGHT = "assets/img/equal-housing-opportunity-light.png", EHO_HAS_LIGHT = fs.existsSync(path.join(OUT, EHO_LIGHT));
const EHO_LOGO = (cls, light) => EHO_FILE ? `<img class="${cls}" src="${light && EHO_HAS_LIGHT ? EHO_LIGHT : EHO_FILE}" alt="Equal Housing Opportunity" width="48" height="48">` : ph("[[EQUAL HOUSING OPPORTUNITY LOGO – file pending]]");
const LEGAL = "Paloma Lending LLC";
/* LOGO: Dove Keyhole v4, primary horizontal lockup (source: /workspace/marketing/logos/v4-dove-keyhole/svg/).
   assets/img/logo-horizontal.svg = color on light; logo-horizontal-reversed.svg = reversed lockup (no background rect) for the deep-forest footer.
   Both use a tight viewBox (140 204 1009 288, aspect 3.503:1). */
const LOGO_MARK = (v = "color") => `<img class="logo-mark" src="assets/img/${v === "reversed" ? "logo-horizontal-reversed" : "logo-horizontal"}.svg" alt="Paloma Lending" width="1009" height="288">`;
const WORDMARK = (v) => `<a class="wordmark" href="index.html" title="Paloma Lending home">${LOGO_MARK(v)}</a>`;
const ADDR = "402 SE 6th Avenue, Suite 700, Amarillo, TX 79101";
const AR = '<span class="ar" aria-hidden="true">→</span>';
/* APPLY: Arive POS (loan application). Arive rule: link only, never embed (no iframe), and open in a new tab/window. */
const APPLY_URL = "https://paloma.my1003app.com/register";
const EXT = '<svg class="ico-ext" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false"><path d="M9.5 2.5h4v4M13.5 2.5 7 9M12 9.5v3a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const applyLink = (cls, label = "Apply now") => `<a class="${cls}" href="${APPLY_URL}" target="_blank" rel="noopener noreferrer"><span class="al">${label.replace(/ now$/i, '<span class="an-now"> now</span>')}</span><span class="vh"> (opens in a new tab)</span>${EXT}</a>`;

/* ---------- SPECIALS: single data file, src/specials.json (see its _readme for how to add one) ---------- */
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, "specials.json"), "utf8")).specials;
const SPEC_CATS = { buy: "Buy", build: "Build", refinance: "Refinance", realtors: "Realtors" };
/* Safety net: stops the build if a special contains Reg Z trigger-style words, dollar/percent figures, or banned brand words. Not a substitute for counsel review. */
const SPEC_BANNED = /(\$|%|\bapr\b|\brates?\b|\bpayments?\b|as low as|\bfees?\b|\bcredits?\b|closing costs?|\bpoints?\b|\blicensed\b|\bindependent\b|llano|new mexico|cocktail)/i;
SPEC.forEach((x) => {
  if (!SPEC_CATS[x.category]) throw new Error("specials.json: bad category in " + x.id);
  const bad = SPEC_BANNED.exec([x.title, x.desc, x.cta, x.chip].join(" "));
  if (bad) throw new Error("specials.json: banned term \"" + bad[0] + "\" in " + x.id + " (counsel rules: no rates, fees, payments, credits, % or $)");
  if (x.expires && !/^\d{4}-\d{2}-\d{2}$/.test(x.expires)) throw new Error("specials.json: expires must be YYYY-MM-DD in " + x.id);
});
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const fmtDate = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
/* "never expires" if any special has no end date; otherwise the latest end date. Used to retire the site-wide announcement bar. */
const SPEC_LAST = SPEC.some((x) => !x.expires) ? "" : SPEC.map((x) => x.expires).sort().pop();
/* Tag icon (price tag). currentColor body, the hole takes the surface color via CSS var --hole. */
const TAG = '<svg class="ico-tag" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" d="M2.6 12.1V4.6c0-1.1.9-2 2-2h7.5c.5 0 1 .2 1.4.6l8 8c.8.8.8 2 0 2.8l-7.4 7.4c-.8.8-2 .8-2.8 0l-8-8c-.4-.4-.7-.9-.7-1.3Z"/><circle cx="7.6" cy="7.6" r="1.75" fill="var(--hole,#FBF9F4)"/></svg>';

/* Site-wide announcement bar (every page except specials.html). Dismissal is remembered in sessionStorage ("pl-annc"). */
const announce = () => `<div class="annc" role="region" aria-label="Announcement" data-last="${SPEC_LAST}">
  <a class="annc-link" href="specials.html"><span class="chip chip-brass">New</span><span class="annc-t">Specials are here<span class="annc-d"> — see current offers</span></span><span class="annc-go"><span class="annc-go-t">See offers</span> <span class="ar" aria-hidden="true">→</span></span></a>
  <button class="annc-x" type="button" aria-label="Dismiss announcement"><span aria-hidden="true">×</span></button>
</div>`;

/* Big home-page Specials button (hero) */
const specialsHero = () => `<p class="specials-wrap rv-h" style="--i:0"><a class="sp-big sp-live" href="specials.html"><span class="sp-disc">${TAG}</span><span class="sp-txt"><span class="sp-t">Specials</span><span class="sp-s">Coming soon</span></span><span class="sp-go" aria-hidden="true">→</span></a></p>`;

/* Featured special: bold strip right under the home hero. JS keeps the first non-expired featured one. */
const featuredStrip = () => {
  const f = SPEC.filter((x) => x.featured);
  if (!f.length) return "";
  return `
<section class="feat-sec" aria-label="Featured special">
  <div class="wrap">
    ${f.map((x) => `<div class="feat rv" data-expires="${x.expires || ""}" data-feat>
      <div class="feat-ic" aria-hidden="true">${TAG}</div>
      <div class="feat-body">
        <p class="feat-k"><span class="chip chip-brass">${esc(x.chip || "Featured")}</span> <span>Featured special · ${SPEC_CATS[x.category]}</span></p>
        <h2 class="feat-h">${esc(x.title)}</h2>
        <p class="feat-p">${esc(x.desc)}${x.sample ? ` <span class="feat-s">Sample offer — pending compliance review.</span>` : ""}</p>
      </div>
      <a class="btn btn-gold sp-live" href="specials.html">See all specials ${AR}</a>
    </div>`).join("")}
  </div>
</section>`;
};

const NAV = [
  ["buy.html", "Buy"], ["build.html", "Build"], ["refinance.html", "Refinance"],
  ["loan-programs.html", "Loan programs"], ["calculator.html", "Tools"], ["realtors.html", "For Realtors"], ["about.html", "About"],
];

const TOOL_PAGES = ["calculator.html", "home-value.html"];
const isCur = (h, cur) => h === cur || (h === "calculator.html" && TOOL_PAGES.includes(cur));
function header(cur) {
  const links = NAV.map(([h, t]) => `<li><a class="nl" href="${h}"${isCur(h, cur) ? ' aria-current="page"' : ""}>${t}</a></li>`).join("");
  const spCur = cur === "specials.html" ? ' aria-current="page"' : "";
  const mfeat = `<li class="m-feat" style="--i:0"><a class="m-specials" href="specials.html"${spCur}><span class="sp-disc">${TAG}</span><span class="sp-txt"><span class="sp-t">Specials</span><span class="sp-s">Coming soon</span></span><span class="sp-go" aria-hidden="true">→</span></a></li>`;
  const mlinks = mfeat + NAV.map(([h, t], i) => `<li style="--i:${i + 1}"><a href="${h}"${isCur(h, cur) ? ' aria-current="page"' : ""}>${t}<span>${String(i + 1).padStart(2, "0")}</span></a></li>`).join("")
    + `<li class="sub" style="--i:8"><a href="home-value.html">What's my home worth?</a></li><li class="sub" style="--i:9"><a href="learn.html">Learn</a></li><li class="sub" style="--i:10"><a href="licensing.html">Licensing &amp; disclosures</a></li>`;
  return `<a class="skip" href="#main">Skip to content</a>
<header class="hdr">
  <div class="wrap">
    ${WORDMARK()}
    <nav class="nav" aria-label="Main">
      <ul>${links}</ul>
      <a class="sp-pill" href="specials.html"${spCur}>${TAG}<span class="sp-pill-t">Specials</span></a>
      <a class="btn btn-sm hdr-talk" href="contact.html">Talk with us</a>
      ${applyLink("btn btn-sm btn-ol hdr-apply")}
      <button class="burger menu-btn" type="button" aria-controls="mnav" aria-expanded="false" aria-label="Open menu"><i></i></button>
    </nav>
  </div>
</header>
<div class="mnav" id="mnav" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Menu" tabindex="-1">
  <div class="mtop">
    ${WORDMARK()}
    <button class="burger mclose" type="button" aria-label="Close menu"><i></i></button>
  </div>
  <ul>${mlinks}</ul>
  <div class="mfoot"><a class="btn" href="contact.html">Talk with us ${AR}</a>${applyLink("btn btn-ol m-apply")}<p>A question is just a question. It doesn’t start an application or a credit check.</p></div>
</div>`;
}

function footer() {
  return `<footer class="footer on-ink">
  <div class="wrap">
    <div class="fgrid">
      <div>
        ${WORDMARK("reversed")}
        <p class="motto">Home is our instinct.</p>
        <address>${LEGAL}<br>402 SE 6th Avenue, Suite 700, Amarillo, TX 79101<br>
          <span class="k">Phone</span> ${PHONE}<br>
          <span class="k">Email</span> ${EMAIL}</address>
      </div>
      <nav aria-label="Explore">
        <h2>Explore</h2>
        <ul>
          <li><a href="buy.html">Buy a home</a></li><li><a href="build.html">Building a new home</a></li><li><a href="refinance.html">Refinance</a></li>
          <li><a href="loan-programs.html">Loan programs</a></li><li><a href="calculator.html">Payment calculator</a></li><li><a href="home-value.html">What's my home worth?</a></li><li><a href="specials.html">Specials</a></li><li><a href="realtors.html">For Realtors</a></li><li><a href="about.html">About</a></li>
          <li><a href="learn.html">Learn</a></li><li><a href="contact.html">Talk with us</a></li>
        </ul>
      </nav>
      <nav aria-label="Legal">
        <h2>Company</h2>
        <ul>
          <li><a href="licensing.html">Licensing &amp; disclosures</a></li>
          <li><a href="licensing.html#texas-notice">Texas consumer complaint notice</a></li>
          <li><a href="privacy.html">Privacy</a></li><li><a href="terms.html">Terms of use</a></li><li><a href="accessibility.html">Accessibility</a></li>
        </ul>
      </nav>
    </div>
    <div class="fbot">
      <div><span class="eho-wrap">${EHO_LOGO("eho-logo", true)} Equal Housing Opportunity.</span><br>
        ${LEGAL} · NMLS #${NMLS_CO} · Texas · ${NMLS_LINK}</div>
      <div class="r">© 2026 Paloma Lending LLC. All rights reserved.<br>Amarillo, Texas.</div>
    </div>
    <div class="giant brand-word" aria-hidden="true">Paloma</div>
  </div>
</footer>`;
}

/* ---------- AI search / SEO: social tags, structured data, llms.txt, 404 (Dec 29, 2026) ---------- */
const SITE = "https://palomalending.com";
const ORG_ID = SITE + "/#organization";
const OG_IMAGE = SITE + "/assets/img/og-paloma-lending.jpg";
const OG_ALT = "Paloma Lending logo beside a brick home at dusk.";
const pageUrl = (file) => SITE + "/" + (file === "index.html" ? "" : file);
const PAGE_NAMES = {
  "index.html": "Home", "buy.html": "Buying a home", "build.html": "Building a new home", "refinance.html": "Refinancing",
  "loan-programs.html": "Loan programs", "realtors.html": "For Realtors", "about.html": "About", "contact.html": "Contact",
  "learn.html": "Learn", "licensing.html": "Licensing & disclosures", "privacy.html": "Privacy", "terms.html": "Terms of use",
  "accessibility.html": "Accessibility", "calculator.html": "Payment calculator", "home-value.html": "What's my home worth?",
  "specials.html": "Specials",
};
const decodeEnt = (s) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const jsonLd = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

const ORG = {
  "@type": ["FinancialService", "Organization"],
  "@id": ORG_ID,
  name: "Paloma Lending",
  legalName: "Paloma Lending LLC",
  url: SITE + "/",
  logo: { "@type": "ImageObject", url: SITE + "/assets/img/logo-horizontal.svg", caption: "Paloma Lending" },
  image: OG_IMAGE,
  slogan: "Home is our instinct.",
  description: "Paloma Lending is a mortgage company based in downtown Amarillo, Texas, for buying, building, and refinancing a home. Texas only.",
  address: { "@type": "PostalAddress", streetAddress: "402 SE 6th Avenue, Suite 700", addressLocality: "Amarillo", addressRegion: "TX", postalCode: "79101", addressCountry: "US" },
  telephone: "+1-806-392-9912,103",
  email: "mariah@palomalending.com",
  areaServed: { "@type": "State", name: "Texas" },
  identifier: { "@type": "PropertyValue", propertyID: "NMLS", value: "2924163" },
  contactPoint: { "@type": "ContactPoint", contactType: "customer service", telephone: "+1-806-392-9912,103", email: "mariah@palomalending.com", areaServed: "US-TX", availableLanguage: "English" },
};
const MARIAH = {
  "@type": "Person",
  "@id": SITE + "/about.html#mariah-ward",
  name: "Mariah Ward",
  jobTitle: "Head of Mortgage Operations & Mortgage Loan Originator",
  worksFor: { "@id": ORG_ID },
  identifier: { "@type": "PropertyValue", propertyID: "NMLS", value: "2770616" },
  image: SITE + "/assets/img/mariah-ward.jpg",
  url: SITE + "/about.html#team",
};
const catalog = () => ({
  "@type": "OfferCatalog",
  "@id": SITE + "/loan-programs.html#programs",
  name: "Loan programs",
  itemListElement: programs.map(([t, p], i) => ({
    "@type": "Offer",
    itemOffered: Object.assign({ "@type": "Service", "@id": SITE + "/loan-programs.html#p" + (i + 1), name: t, serviceType: t, provider: { "@id": ORG_ID }, areaServed: { "@type": "State", name: "Texas" }, url: SITE + "/loan-programs.html#p" + (i + 1) }, p ? { description: decodeEnt(p) } : {}),
  })),
});

function structuredData(p, html) {
  const url = pageUrl(p.file);
  let graph = [ORG];
  const webpage = {
    "@type": p.file === "about.html" ? "AboutPage" : p.file === "contact.html" ? "ContactPage" : "WebPage",
    "@id": url + "#webpage", url, name: decodeEnt(p.title), description: decodeEnt(p.desc), inLanguage: "en-US",
    isPartOf: { "@id": SITE + "/#website" }, about: { "@id": ORG_ID },
    primaryImageOfPage: { "@type": "ImageObject", url: OG_IMAGE },
  };
  graph.push({ "@type": "WebSite", "@id": SITE + "/#website", url: SITE + "/", name: "Paloma Lending", inLanguage: "en-US", publisher: { "@id": ORG_ID } });
  if (p.file !== "index.html") {
    webpage.breadcrumb = { "@id": url + "#breadcrumb" };
    graph.push({ "@type": "BreadcrumbList", "@id": url + "#breadcrumb", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
      { "@type": "ListItem", position: 2, name: decodeEnt(PAGE_NAMES[p.file]), item: url },
    ] });
  }
  if (p.file === "about.html") { graph.push(MARIAH); webpage.mainEntity = { "@id": MARIAH["@id"] }; }
  if (p.file === "loan-programs.html") { const c = catalog(); graph = [Object.assign({}, ORG, { hasOfferCatalog: { "@id": c["@id"] } }), c].concat(graph.slice(1)); }
  const faqs = [...html.matchAll(/<details><summary><span>([\s\S]*?)<\/span><span class="pm"[^>]*><\/span><\/summary><div class="ans"><p>([\s\S]*?)<\/p><\/div><\/details>/g)]
    .map((m) => ({ "@type": "Question", name: decodeEnt(m[1]), acceptedAnswer: { "@type": "Answer", text: decodeEnt(m[2]) } }));
  if (faqs.length) graph.push({ "@type": "FAQPage", "@id": url + "#faq", isPartOf: { "@id": url + "#webpage" }, mainEntity: faqs });
  graph.push(webpage);
  return jsonLd({ "@context": "https://schema.org", "@graph": graph });
}

function seoHead(p) {
  const url = pageUrl(p.file);
  const t = p.title, d = p.desc;
  return `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Paloma Lending">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${OG_ALT}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${t}">
<meta name="twitter:description" content="${d}">
<meta name="twitter:image" content="${OG_IMAGE}">
<meta name="twitter:image:alt" content="${OG_ALT}">
<link rel="preload" href="assets/fonts/oranienbaum.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/outfit.woff2" as="font" type="font/woff2" crossorigin>`;
}

function page({ file, title, desc, body, tools = false }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-8KL693Y4NL"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-8KL693Y4NL');
</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="https://palomalending.com/${file === "index.html" ? "" : file}">
${seoHead({ file, title, desc })}
<meta name="theme-color" content="#1F4A33">
<link rel="icon" href="favicon.ico" sizes="48x48">
<link rel="icon" type="image/svg+xml" href="assets/img/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="assets/img/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="assets/img/favicon-16.png">
<link rel="apple-touch-icon" sizes="180x180" href="assets/img/apple-touch-icon.png">
<link rel="stylesheet" href="assets/css/site.css">
<script>document.documentElement.classList.add("js");try{var d=document.documentElement,w=window.sessionStorage;if(w.getItem("pl-annc")==="1")d.classList.add("annc-off");if(w.getItem("pl-video")==="paused")d.classList.add("video-paused")}catch(e){}</script>
</head>
<body>
${header(file)}
<main id="main">
${body}
</main>
${footer()}
<script src="assets/js/site.js" defer></script>${tools ? `
<script src="assets/js/tools-data.js" defer></script>
<script src="assets/js/tools.js" defer></script>` : ""}
</body>
</html>
`;
}

/* ---------- shared blocks ---------- */
const closing = (h = "Have a question about a home loan?", p = "Ask us anything. A question is just a question. It doesn't start an application or a credit check.") => `
<section class="closing" aria-labelledby="close-h">
  <div class="wrap">
    <div class="mark rv" aria-hidden="true"></div>
    <h2 class="h2 rv" id="close-h">${h}</h2>
    <p class="rv" style="--i:1">${p}</p>
    <div class="rv" style="--i:2"><a class="btn" href="contact.html">Talk with us ${AR}</a></div>
  </div>
</section>`;

/* ---------- imagery (stock, free-license; see paloma-site-notes/stock-2026-12-07/credits.md) ---------- */
const IMG = {
  "homes-dusk": ["Brick homes with landscaped lawns and warm light along a quiet residential street at dusk.", "center 62%", 1800, 1202],
  "stone-porch": ["A welcoming front porch with warm lights on at dusk.", "center 55%", 1800, 1201],
  "porch": ["A shaded front porch with rocking chairs and a porch swing.", "center 55%", 1800, 1200],
  "keys": ["Two people holding a set of house keys.", "center 40%", 1800, 1200],
  "unboxing": ["Two people smiling as they open a moving box in a bright living room.", "center 40%", 1800, 1200],
  "family": ["A family celebrating among moving boxes in their new living room.", "center 45%", 1800, 1200],
  "paperwork": ["Two people reviewing paperwork together at a kitchen table.", "center 40%", 1800, 1200],
  "framing": ["A new home framed in wood against a clear blue sky.", "center 55%", 1800, 1011],
  "construction": ["Wood framing on a new single-story home under construction.", "center 55%", 1800, 1011],
  "wheat-sunset": ["A wide golden field under a sunset sky.", "center 60%", 1800, 1200],
  "windmill": ["A classic windmill standing in an open field.", "center 42%", 1800, 1440],
  "prairie-road": ["A straight road running through open prairie under a wide sky.", "center 62%", 1800, 1202],
};
const pic = (k, cls = "", sizes = "(max-width: 900px) 100vw, 1200px", lazy = true) => {
  const [alt, , w, h] = IMG[k];
  return `<img class="${cls}" src="assets/img/${k}-1800.webp" srcset="assets/img/${k}-900.webp 900w, assets/img/${k}-1800.webp 1800w" sizes="${sizes}" width="${w}" height="${h}" alt="${alt}"${lazy ? ' loading="lazy"' : ""} decoding="async">`;
};
const photoBand = (k) => `
  <div class="wrap"><figure class="photo-band rv" style="--pos:${IMG[k][1]}">${pic(k)}</figure></div>`;
const figInline = (k, sizes = "(max-width: 900px) 100vw, 420px") => `<figure class="photo-inline rv" style="--pos:${IMG[k][1]}">${pic(k, "", sizes)}</figure>`;

function phero({ h1, lead, cta = true, under = "", toc = [], img = null }) {
  const tocHtml = toc.length ? `<nav class="toc rv" style="--i:3" aria-label="On this page"><h2>On this page</h2>${toc.map(([id, t], i) => `<a href="#${id}"><span>${String(i + 1).padStart(2, "0")}</span>${t}</a>`).join("")}</nav>` : "<div></div>";
  return `
<section class="phero${img ? "" : " no-sky"}">
  <div class="wrap top">
    <div>
      <h1 class="h1 rv">${h1}</h1>
      ${lead ? `<p class="lead rv" style="--i:1">${lead}</p>` : ""}
      ${cta ? `<div class="actions rv" style="--i:2"><a class="btn" href="contact.html">Talk with us ${AR}</a></div>` : ""}
      ${under ? `<p class="under small rv" style="--i:2">${under}</p>` : ""}
    </div>
    ${tocHtml}
  </div>
  ${img ? photoBand(img) : ""}
</section>`;
}

const faq = (items, extra = "") => `<div class="faq">${items.map(([q, a]) => `
  <details><summary><span>${q}</span><span class="pm" aria-hidden="true"></span></summary><div class="ans"><p>${a}</p></div></details>`).join("")}
</div>${extra}`;

const rows = (items) => `<ol class="rows">${items.map(([h, p], i) => `
  <li class="row rv" style="--i:${i % 3}"><span class="n" aria-hidden="true">${i + 1}</span><div><h3 class="h3">${h}</h3><p>${p}</p></div></li>`).join("")}
</ol>`;

const need = (items, cls = "") => `<ul class="need ${cls}">${items.map((t) => `<li>${t}</li>`).join("")}</ul>`;

const split = (id, h2, inner, { intro = "", cls = "", kicker = "", fig = "" } = {}) => `
<section class="sec ${cls}" id="${id}" aria-labelledby="${id}-h">
  <div class="wrap split">
    <div class="aside rv">${kicker ? `<p class="kicker">${kicker}</p>` : ""}<h2 class="h2" id="${id}-h">${h2}</h2>${intro}${fig}</div>
    <div class="rv" style="--i:1">${inner}</div>
  </div>
</section>`;

/* ---------- pages ---------- */
const pages = [];

/* HOME */
pages.push({ file: "index.html", title: "Paloma Lending | Amarillo Home Loans",
  desc: "Paloma Lending is a mortgage company in downtown Amarillo, Texas, for buying, building, and refinancing a home in the Texas Panhandle.",
  body: `
<section class="hero">
  <div class="wrap">
    <div>
      <p class="eyebrow rv-h" style="--i:0">Home is our instinct.</p>
      <h1 class="h1 rv-h" style="--i:1">Home loans from Amarillo, for the Texas Panhandle.</h1>
      <p class="lead rv-h" style="--i:2">Your first home, a home you build from the ground up, or a better fit for the mortgage you already have. Paloma Lending is based in downtown Amarillo. We walk you through every step in plain English, from the first question to the closing table.</p>
      <div class="actions rv-h" style="--i:3">
        <a class="btn" href="contact.html">Talk with us ${AR}</a>
        <a class="tlink down" href="#how-it-works">See how it works <span class="ar" aria-hidden="true">↓</span></a>
      </div>
      <p class="reassure rv-h" style="--i:4">A question is just a question. It doesn't start an application or a credit check.</p>
    </div>
    <figure class="heroframe rv-h" style="--i:2">
      <div class="hero-mwrap">
      <div class="hero-media" role="img" aria-label="A residential neighborhood at sunset, with the sun low over the rooftops.">
          <img class="hero-poster" src="assets/media/paloma-hero-poster.jpg" width="960" height="1200" alt="" fetchpriority="high" decoding="async">
          <video class="hero-video" autoplay muted loop playsinline preload="metadata" poster="assets/media/paloma-hero-poster.jpg" aria-hidden="true" tabindex="-1" disablepictureinpicture>
            <source src="assets/media/paloma-hero-neighborhood-sunset.mp4" type="video/mp4">
          </video>
        </div>
        <button class="vid-toggle" type="button" aria-pressed="false" aria-label="Pause background video" hidden><span class="vt-ico" aria-hidden="true"></span><span class="vt-t">Pause</span></button>
      </div>
      <figcaption><span>Home <i>·</i> Golden hour</span></figcaption>
    </figure>
  </div>
</section>
<section class="sec rule-top" aria-labelledby="start-h">
  <div class="wrap">
    <p class="kicker rv">Start here</p>
    <h2 class="h2 rv" id="start-h">Where are you starting?</h2>
    <div class="tiles">
      <a class="tile rv" style="--i:0" href="buy.html"><span class="num">01</span><h3 class="h3">Buying a home</h3><p>First home or next one. Know your budget, your paperwork, and your pre-approval before you fall for a house.</p><span class="go">Buying a home <span class="ln"></span><span class="ar" aria-hidden="true">→</span></span></a>
      <a class="tile rv" style="--i:1" href="build.html"><span class="num">02</span><h3 class="h3">Building a new home</h3><p>Construction financing for a home built from the ground up, explained step by step, with any builder you choose.</p><span class="go">Building a home <span class="ln"></span><span class="ar" aria-hidden="true">→</span></span></a>
      <a class="tile rv" style="--i:2" href="refinance.html"><span class="num">03</span><h3 class="h3">Refinancing</h3><p>Thinking about changing the mortgage you have? We'll tell you whether it makes sense, and we'll tell you when it doesn't.</p><span class="go">Refinancing <span class="ln"></span><span class="ar" aria-hidden="true">→</span></span></a>
      <a class="tile rv" style="--i:3" href="contact.html"><span class="num">04</span><h3 class="h3">Not sure yet</h3><p>That's a fine place to start. Tell us what you're thinking and we'll help you sort it out.</p><span class="go">Ask a question <span class="ln"></span><span class="ar" aria-hidden="true">→</span></span></a>
    </div>
  </div>
</section>

<div class="home-band">${photoBand("wheat-sunset")}</div>

<section class="sec alt" id="how-it-works" aria-labelledby="how-h">
  <div class="wrap">
    <p class="kicker rv">The process</p>
    <h2 class="h2 rv" id="how-h">How it works</h2>
    <p class="lead rv" style="--i:1;margin-top:18px">No pressure and no surprises. Here's what working with us looks like.</p>
    <div class="steps3">
      <article class="rv" style="--i:0"><span class="n" aria-hidden="true">1</span><h3 class="h3">A real conversation.</h3><p>You tell us what you're trying to do. We listen, answer your questions, and explain your options. No documents needed for this part.</p></article>
      <article class="rv" style="--i:1"><span class="n" aria-hidden="true">2</span><h3 class="h3">A clear plan.</h3><p>If moving forward makes sense, we tell you exactly what we'll need and why, and what happens next.</p></article>
      <article class="rv" style="--i:2"><span class="n" aria-hidden="true">3</span><h3 class="h3">Steady guidance to the closing table.</h3><p>We keep you, and your Realtor or builder if you want us to, updated at every step.</p></article>
    </div>
  </div>
</section>

<section class="sec tools-band" aria-labelledby="tools-h">
  <div class="wrap">
    <p class="kicker rv">Tools</p>
    <h2 class="h2 rv" id="tools-h">Run the numbers</h2>
    <p class="lead rv" style="--i:1;margin-top:18px">Two quick estimates to help you plan. They run in your browser, and nothing you type is sent to us.</p>
    <div class="tool-cards">
      <a class="tool-card rv" style="--i:0" href="calculator.html"><span class="num">Payment calculator</span><h3 class="h3">What might a monthly payment look like?</h3><p>Enter a home price, your own rate, and your taxes and costs. Don't know the taxes? We can estimate them from an address in Potter or Randall County.</p><span class="go">Estimate a payment ${AR}</span></a>
      <a class="tool-card rv" style="--i:1" href="home-value.html"><span class="num">Home value</span><h3 class="h3">What's my home worth?</h3><p>A rough range from public listing data for your ZIP code. It's a starting point for a conversation, not an appraisal.</p><span class="go">Get a rough range ${AR}</span></a>
    </div>
  </div>
</section>

<section class="sec band-ink on-ink" aria-labelledby="why-h">
  <div class="wrap">
    <p class="kicker rv">Why Paloma</p>
    <h2 class="h2 rv" id="why-h">Why Paloma Lending</h2>
    <div class="cols4">
      <article class="rv" style="--i:0"><span class="ix">01</span><h3 class="h3">Here in Amarillo.</h3><p>Our office is downtown, and we know the Panhandle: its neighborhoods, its new-build communities, and the small towns in between.</p></article>
      <article class="rv" style="--i:1"><span class="ix">02</span><h3 class="h3">Your choice.</h3><p>Work with any Realtor and any builder you like, and compare us with other lenders. The choice is always yours.</p></article>
      <article class="rv" style="--i:2"><span class="ix">03</span><h3 class="h3">Straight answers.</h3><p>We'd rather tell you "not yet, and here's how to get there" than tell you what you want to hear.</p></article>
      <article class="rv" style="--i:3"><span class="ix">04</span><h3 class="h3">Comfort over maximum.</h3><p>The right loan is one you're comfortable living with, not just the most you can borrow.</p></article>
    </div>
  </div>
</section>

<section class="sec name" aria-labelledby="name-h">
  <div class="wrap">
    <div class="rv">
      <p class="kicker">Our name</p>
      <h2 class="h2" id="name-h">Why "Paloma"?</h2>
      <a class="tlink" href="about.html">Meet the team ${AR}</a>
    </div>
    <p class="quote rv" style="--i:1">Paloma is Spanish for dove. Doves are known for finding their way home and for building their nests with care. That's the spirit we bring to every loan: steady, patient, and always focused on getting you home.</p>
  </div>
</section>

<section class="sec rule-top" aria-labelledby="faq-h">
  <div class="wrap split">
    <div class="aside rv"><p class="kicker">Questions</p><h2 class="h2" id="faq-h">Questions people ask first</h2></div>
    <div class="rv" style="--i:1">${faq([
      ["How do I get started?", "Start with a conversation. Tell us what you're planning, whether that's buying, building, or refinancing. We'll answer your questions, explain your options, and when you're ready, walk you through what an application involves and what we'll need."],
      ["Do I have to use a certain Realtor or builder to work with you?", "No. Work with any Realtor and any builder you choose, and you're always free to compare us with other lenders."],
      ["Will asking a question affect my credit?", "No. Talking with us is just a conversation. A credit check only happens if you choose to apply and give us permission."],
      ["Which loan programs should I compare?", "It depends on you, the property, and your plans. Our <a href=\"loan-programs.html\">loan programs</a> page explains Conventional, FHA, VA, USDA, jumbo, construction-to-permanent, and Home Equity Line Of Credit (HELOC) loans in plain language, and we'll help you compare the ones that fit."],
      ["Where do you work?", "We're based in downtown Amarillo and lend across Texas, with a focus on Amarillo, Canyon, and the Texas Panhandle."],
    ])}</div>
  </div>
</section>
${closing()}` });

/* BUY */
pages.push({ file: "buy.html", title: "Buying a Home in Amarillo | Paloma Lending",
  desc: "What to expect when you finance a home purchase in Texas, from first conversation to closing.",
  body: phero({ h1: "Buying a home in the Texas Panhandle",
    lead: "First home or next one, knowing the steps ahead of time makes everything calmer. Here's the path, what you'll need, and where we come in.",
    toc: [["path", "The path to the keys"], ["need", "What you'll usually need"], ["first", "Buying your first home"], ["questions", "Questions"]],
    img: "homes-dusk" })
  + split("path", "The path to the keys", rows([
      ["Get clear on your budget.", "Start with the monthly payment you're comfortable with, plus cash for closing costs and a cushion for life after you move in."],
      ["Get your paperwork together.", "Lenders review income, assets, debts, and credit. Having documents ready keeps things moving."],
      ["Get a pre-approval before you shop.", "A pre-approval tells you and sellers that a lender has reviewed your information. It helps your offer stand out."],
      ["Make an offer and go under contract.", "Your Realtor handles the offer. Your lender orders the appraisal and moves your file into underwriting."],
      ["Underwriting and conditions.", "The underwriter verifies everything and may ask for a few more items. Quick responses help keep you on schedule."],
      ["Closing.", "You review and sign your final documents, and the home is yours."],
    ]), { kicker: "Six steps", fig: figInline("keys") })
  + split("need", "What you'll usually need", need([
      "Photo ID", "Recent pay stubs, W-2s, and Tax Returns", "Recent bank and retirement account statements",
      "A list of your monthly debts", "Contact information for your Realtor, once you have one",
    ], "need-1") + `<p class="small after-list">Every situation is different. This list is general and isn't a complete list of requirements.</p>`,
    { cls: "alt", kicker: "Paperwork", intro: `<p class="body">Your loan officer will tell you exactly what applies to you.</p>`, fig: figInline("paperwork") })
  + `
<section class="sec" id="first" aria-labelledby="first-h">
  <div class="wrap">
    <div class="split">
      <div class="aside rv"><p class="kicker">First-time buyers</p><h2 class="h2" id="first-h">Buying your first home</h2>${figInline("unboxing")}</div>
      <div class="rv" style="--i:1"><p class="story-first" style="max-width:none">First-time buyers often have the most questions, and that's exactly right. We'll explain the vocabulary, what costs to expect at closing, how mortgage insurance works, and which loan types are worth comparing.</p>
        <div class="pair">
          <article class="rv" style="--i:0"><h3 class="h3">Help with a down payment.</h3><p>Texas has down payment and closing cost assistance programs offered through state and local agencies. Eligibility, amounts, and rules vary by program. We'll help you understand which ones may be worth looking into.</p></article>
          <article class="rv" style="--i:1"><h3 class="h3">Compare more than one thing.</h3><p>When you compare loan offers, look at the total cost of the loan, not just one number. We'll show you what to compare and why.</p></article>
        </div>
      </div>
    </div>
  </div>
</section>`
  + `
<section class="sec alt tools-cta" aria-labelledby="buycalc-h">
  <div class="wrap tools-cta-in">
    <div class="rv"><p class="kicker">Payment calculator</p><h2 class="h2" id="buycalc-h">Estimate a monthly payment</h2></div>
    <div class="rv" style="--i:1"><p class="body">Enter a home price, your down payment, and a rate you'd like to test, then add property taxes, insurance, HOA dues, and mortgage insurance for a fuller monthly picture. Don't know the taxes? The calculator can estimate them from the address.</p>
      <div class="actions"><a class="btn" href="calculator.html">Open the calculator ${AR}</a><a class="tlink" href="home-value.html">Selling too? What's my home worth? ${AR}</a></div></div>
  </div>
</section>`
  + split("questions", "Questions", faq([
      ["What's the difference between pre-qualification and pre-approval?", "A pre-qualification is usually a quick estimate based on what you tell a lender. A pre-approval goes further: the lender reviews your documents and credit. Sellers generally take pre-approvals more seriously."],
      ["How much should I save for closing?", "It depends on the home, the loan type, and the county. When you apply, you'll receive a Loan Estimate that lays out your estimated closing costs line by line, so you know what to plan for and can compare offers."],
      ["Can I buy a home with less-than-perfect credit?", "Sometimes, depending on the loan program and your overall picture. If the answer is \"not yet,\" we'll tell you what to work on."],
    ]), { cls: "rule-top", kicker: "Buying" })
  + closing() });

/* BUILD */
const diagram = (two) => `<figure class="diagram" aria-hidden="true">
<svg viewBox="0 0 520 96" role="presentation">
  <line class="track" x1="10" y1="40" x2="510" y2="40"/>
  <path class="draw" d="M10 40 H330"/>
  <path class="perm" d="M330 40 H510"/>
  <circle class="dot" style="--d:.3s" cx="10" cy="40" r="6"/>
  ${two ? '<circle class="dot b" style="--d:2.1s" cx="330" cy="40" r="6"/>' : '<circle class="dot b" style="--d:2.1s" cx="330" cy="40" r="3.5"/>'}
  <text x="10" y="80" style="--d:.4s">Closing</text>
  <text x="170" y="26" text-anchor="middle" style="--d:1.2s">Build</text>
  ${two ? '<text x="330" y="80" text-anchor="middle" style="--d:2.2s">Closing</text>' : ""}
  <text x="510" y="26" text-anchor="end" style="--d:2.6s">Permanent mortgage</text>
</svg></figure>`;
pages.push({ file: "build.html", title: "Building a New Home in Texas | Paloma Lending",
  desc: "How construction-to-permanent financing works in Texas, with any builder you choose.",
  body: phero({ h1: "Building a new home in the Texas Panhandle",
    lead: "Building from the ground up has more moving parts than buying an existing home. We explain how construction financing works, step by step, and we work with whichever builder you choose.",
    toc: [["two-ways", "Two ways to finance a build"], ["first", "What do I do first?"], ["need", "What you'll usually need"], ["builder", "Any builder. Your choice."], ["questions", "Questions"]],
    img: "framing" })
  + `
<section class="sec" id="two-ways" aria-labelledby="two-ways-h">
  <div class="wrap">
    <p class="kicker rv">Construction financing</p>
    <h2 class="h2 rv" id="two-ways-h">Two ways to finance a build</h2>
    <div class="pair">
      <article class="rv" style="--i:0">${diagram(false)}<h3 class="h3">One-time close (construction-to-permanent).</h3><p>One loan and one closing cover the construction period and your long-term mortgage. When the home is finished, the loan converts to your permanent mortgage without a second closing.</p></article>
      <article class="rv" style="--i:1">${diagram(true)}<h3 class="h3">Two-time close.</h3><p>A construction loan comes first. When the home is finished, you close again on a separate permanent mortgage. That means two closings, each with its own costs.</p></article>
    </div>
    <p class="fine rv">Not every program, builder, or property qualifies for every option. We'll help you understand which fits your project.</p>
  </div>
</section>`
  + split("first", "What do I do first?", rows([
      ["Talk with a lender.", "Understand your budget and what the lender will need."],
      ["Choose your builder.", "The builder must be reviewed and approved by the lender before closing."],
      ["Finalize plans, specs, and budget.", "The appraisal is based on the plans and specs for the finished home."],
      ["Close.", "The construction loan closes before work begins."],
      ["Build in stages (draws).", "Your builder is paid in stages, called draws, as work is completed and inspected."],
      ["Move in.", "At completion and final inspection, your loan becomes your permanent mortgage (one-time close) or you close on it (two-time close)."],
    ]), { cls: "rule-top", kicker: "Order of operations", intro: `<p class="body">In most cases, talk with a lender first. Knowing your budget before you pick plans and finishes keeps every decision grounded. Then choose your builder, and settle on your lot with their help.</p>`, fig: figInline("construction") })
  + split("need", "What you'll usually need", need([
      "A lot you own or are buying", "A builder the lender approves", "Plans, specifications, and a construction budget", "Your builder's contract", "The usual income, asset, and credit documents",
    ], "need-1"), { cls: "alt", kicker: "Paperwork" })
  + `
<section class="sec band-ink on-ink" id="builder" aria-labelledby="builder-h">
  <div class="wrap split">
    <div class="aside rv"><p class="kicker">Your choice</p><h2 class="h2" id="builder-h">Any builder. Your choice.</h2></div>
    <div class="rv" style="--i:1"><p class="story-first" style="color:#FBF9F4;max-width:none">You're free to work with any builder, and you're never required to use Paloma Lending to buy or build any home. If a builder you're considering offers incentives tied to a particular lender, ask for the details in writing and compare. We're happy to help you understand the options.</p>
      <p class="body" style="margin-top:24px;color:#FBF9F4">You choose the builder that fits your plans. Paloma Lending works with borrowers building across Amarillo and the Texas Panhandle.</p></div>
  </div>
</section>
<section class="sec-tight rule-top" aria-labelledby="builders-h">
  <div class="wrap split">
    <div class="aside rv"><p class="kicker">For builders</p><h2 class="h2" id="builders-h">Working with your builder</h2></div>
    <div class="rv" style="--i:1"><p class="lead">Builders: we want your buyers' builds to close on time. We share our builder review requirements up front and keep communication clear through every draw.</p>
      <p style="margin-top:22px"><a class="tlink" href="contact.html">Builders, get in touch ${AR}</a></p></div>
  </div>
</section>`
  + split("questions", "Questions", faq([
      ["Do I make payments while the house is being built?", "Construction loans often have different payment arrangements during the build than after. We'll explain exactly how it works for your loan before you commit."],
      ["What if construction runs over budget or schedule?", "Plan for it. Ask your builder about contingencies, and ask your lender how changes, overruns, and delays are handled."],
      ["Can I be my own builder?", "Most lenders require a licensed, insured, approved builder. Ask us about your situation."],
    ]), { cls: "rule-top", kicker: "Building" })
  + closing() });

/* REFINANCE */
pages.push({ file: "refinance.html", title: "Refinancing in Texas | Paloma Lending",
  desc: "When a refinance may make sense, Texas home equity basics, and what to ask before you decide.",
  body: phero({ h1: "Thinking about <em>refinancing?</em>",
    lead: "A refinance replaces your current mortgage with a new one. Sometimes it's a smart move. Sometimes it isn't. We'll help you see which, with the numbers in front of you.",
    toc: [["reasons", "Common reasons people refinance"], ["ask", "Questions to ask before you refinance"], ["approach", "Our approach"]],
    img: "porch" })
  + split("reasons", "Common reasons people refinance", rows([
      ["Change your monthly payment.", "Some homeowners refinance to adjust their payment."],
      ["Change your loan term.", "Shorten it to pay off sooner, or lengthen it for more breathing room each month."],
      ["Change your loan type.", "For example, from an adjustable rate to a fixed rate."],
      ["Remove mortgage insurance.", "Depending on your loan and equity, a refinance may be one route."],
      ["Use home equity (cash-out).", "Some homeowners borrow against their equity for things like renovations or consolidating debt. In Texas, cash-out and home equity loans have their own special rules. We'll walk you through them."],
    ]), { kicker: "Reasons" })
  + split("ask", "Questions to ask before you refinance", `<ol class="asks">
      <li class="rv" style="--i:0">How long do I plan to stay in the home?</li>
      <li class="rv" style="--i:1">What will it cost to refinance, and how long until it pays for itself?</li>
      <li class="rv" style="--i:2">Will I be extending the time it takes to pay off my home?</li>
      <li class="rv" style="--i:3">Am I turning short-term debt into long-term debt secured by my home?</li>
    </ol><p class="small after-list">Refinancing may increase your total finance charges over the life of the loan.</p>`, { cls: "alt", kicker: "Before you decide" })
  + `
<section class="sec" id="approach" aria-labelledby="approach-h">
  <div class="wrap">
    <p class="kicker rv">Our approach</p>
    <h2 class="h2 rv" id="approach-h" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Our approach</h2>
    <p class="statement rv" style="--i:1">If a refinance doesn't make sense for you right now, <em>we'll say so.</em></p>
  </div>
</section>`
  + closing() });

/* LOAN PROGRAMS */
const programs = [
  ["Conventional loans", "Not insured by a government agency. Often a fit for borrowers with steady income and solid credit. Mortgage insurance may apply depending on your down payment."],
  ["FHA loans", "Insured by the Federal Housing Administration. FHA guidelines can be more flexible on credit and down payment, and these loans include mortgage insurance."],
  ["VA loans", "Guaranteed by the U.S. Department of Veterans Affairs for eligible veterans, service members, and some surviving spouses. VA loans have their own benefits and eligibility rules."],
  ["USDA loans", "Backed by the U.S. Department of Agriculture for eligible properties in qualifying rural and some suburban areas, with income limits."],
  ["Jumbo loans", "For loan amounts above the limits for conventional conforming loans. Requirements are usually stricter."],
  ["Construction-to-permanent loans", "For building a new home. Finances the build and becomes your long-term mortgage.", `<a class="tlink" href="build.html">How building works ${AR}</a>`],
  /* Added Dec 29, 2026 at Mariah Ward's request ("Can you please add Home Equity Line Of Credit (HELOC) to the Loan Programs"). Name only: no description was provided, so none is invented. */
  ["Home Equity Line Of Credit (HELOC)", ""],
];
pages.push({ file: "loan-programs.html", title: "Mortgage Loan Programs Explained | Paloma Lending",
  desc: "Plain-language overview of Conventional, FHA, VA, USDA, jumbo, and construction-to-permanent loans, plus home equity lines of credit (HELOC).",
  body: `
<section class="phero">
  <div class="wrap top">
    <div>
      <h1 class="h1 rv">Loan programs, explained simply</h1>
      <p class="lead rv" style="--i:1">Here's a plain-language overview of common home loan types. The right one depends on you, the property, and your plans.</p>
      <p class="disclaim rv" style="--i:2">This page is general education only. It is not an offer to lend, and program availability, requirements, and terms vary and are subject to qualification.</p>
    </div>
    <nav class="toc rv" style="--i:3" aria-label="On this page"><h2>On this page</h2>${programs.map(([t], i) => `<a href="#p${i + 1}"><span>${String(i + 1).padStart(2, "0")}</span>${t}</a>`).join("")}</nav>
  </div>
  ${photoBand("prairie-road")}
</section>
<section class="sec" aria-label="Loan programs">
  <div class="wrap">
    <div class="programs">${programs.map(([t, p, x], i) => `
      <article class="program rv" id="p${i + 1}" style="--i:${i % 2}"><h2 class="h2"><small>${String(i + 1).padStart(2, "0")}</small>${t}</h2><div>${p ? `<p>${p}</p>` : ""}${x ? `<p>${x}</p>` : ""}</div></article>`).join("")}
    </div>
  </div>
</section>
${closing("Not sure which fits?", "You don't need to pick a program before talking with us. That's our job.")}` });

/* REALTORS */
pages.push({ file: "realtors.html", title: "For Realtors | Paloma Lending, Amarillo",
  desc: "A downtown Amarillo lender for local agents: clear communication, scenario help, and no referral fees.",
  body: phero({ h1: "For Realtors: a lender your buyers can count on",
    lead: "Your client's loan experience becomes part of their experience with you. We work to protect it, from pre-approval to the closing table.",
    under: "Based in downtown Amarillo. Your clients always choose their own lender.",
    toc: [["count", "What you can count on from us"], ["scenario", "Send us a scenario"], ["education", "Education for agents"], ["how", "How we work with agents"]],
    img: "stone-porch" })
  + `
<section class="sec" id="count" aria-labelledby="count-h">
  <div class="wrap">
    <p class="kicker rv">Commitments</p>
    <h2 class="h2 rv" id="count-h">What you can count on from us</h2>
    <div class="grid2" style="margin-top:clamp(40px,5vw,64px)">
      <article class="rv" style="--i:0"><span class="num">01</span><h3 class="h3">Answers when offers happen.</h3><p>Tell us your deadline and we'll prioritize your scenario.</p></article>
      <article class="rv" style="--i:1"><span class="num">02</span><h3 class="h3">A call to the listing agent.</h3><p>With your buyer's permission, we'll confirm what we've reviewed so the offer is taken seriously.</p></article>
      <article class="rv" style="--i:2"><span class="num">03</span><h3 class="h3">Updates at every milestone.</h3><p>Appraisal, underwriting, conditional approval, and clear to close, without you chasing us. Your client's private financial details stay private.</p></article>
      <article class="rv" style="--i:3"><span class="num">04</span><h3 class="h3">Problems raised early.</h3><p>If something is at risk, you'll hear it from us directly, with a plan.</p></article>
    </div>
  </div>
</section>`
  + split("scenario", "Send us a scenario", `<div class="brief"><ol>
      <li>Property address and list price</li><li>Planned offer price and any seller concessions</li><li>Buyer's loan type, if known</li>
      <li>Offer deadline and target closing date</li><li>Anything unusual: new construction, acreage, a self-employed buyer</li></ol></div>
      <p class="callout">Please don't email a client's Social Security number, account numbers, or other sensitive documents. We'll provide a secure way to share them.</p>`,
    { cls: "alt", kicker: "Scenarios", intro: `<p class="body">Have a buyer and a property in mind? Send us:</p>` })
  + `
<section class="sec-tight" id="education" aria-labelledby="education-h">
  <div class="wrap split">
    <div class="aside rv"><p class="kicker">For agents</p><h2 class="h2" id="education-h">Education for agents</h2></div>
    <div class="rv" style="--i:1"><p class="lead">Education sessions for local agents on the financing topics that come up in real deals: construction draws, appraisal gaps, program basics, and what to ask a lender before you write the offer.</p></div>
  </div>
</section>`
  + split("how", "How we work with agents", faq([
      ["Do you pay referral fees?", "No. Paying or receiving anything of value for referrals of settlement service business is prohibited under the federal Real Estate Settlement Procedures Act (RESPA). We compete on service."],
      ["Do you co-market with agents?", "Any joint marketing is reviewed for compliance first, and each party pays its fair share of the actual cost based on its use. We don't co-brand with any brokerage."],
      ["Do my buyers have to use you?", "No. Buyers always choose their own mortgage company."],
      ["Which Realtors do you work with?", "Any of them. We work with agents from any brokerage, and we don't co-brand with any brokerage."],
    ]), { cls: "rule-top", kicker: "Working together" })
  + closing("Let's work together", "Tell us about your business and how you like to work with lenders.") });

/* ABOUT */
/* person(name, initials, titleHtml, bioHtml, nmlsHtml, photo): pass ph("[[...]]") for anything unconfirmed; bioHtml "" = no bio line; photo = path without extension (.webp + .jpg) */
const person = (name, ini, title, bio, nmls, photo) => `<article class="person rv">
  <div class="portrait${photo ? " has-photo" : ""}">${photo ? `<picture><source type="image/webp" srcset="${photo}.webp"><img src="${photo}.jpg" alt="${name}" width="800" height="1000" loading="lazy" decoding="async"></picture>` : `<span class="mono" aria-hidden="true">${ini}</span>${ph("[[HEADSHOT – TO BE ADDED]]")}`}</div>
  <div class="pinfo">
    <h3 class="h3">${name}</h3>
    <div class="meta">${title}<span>${nmls}</span></div>
    ${bio ? `<div class="pbio">${bio}</div>` : ""}
  </div>
</article>`;
/* MARIAH BIO HOOK: Mariah is writing her bio. Paste the approved text here as HTML paragraphs, e.g. "<p>First paragraph.</p><p>Second.</p>", then run node src/build.js. Empty string = nothing shows. */
const MARIAH_BIO_PARAGRAPHS = [
  "Hi, I'm Mariah! For me, mortgage lending is about more than helping someone secure a loan. It's about being part of an exciting milestone in someone's life, whether that's buying their first home, finding a place that better fits their family, or taking the next step toward their financial goals through real estate investment.",
  "My professional background brings together years of experience in lending, accounting, residential construction, and real estate. I began my career in consumer lending, spending two years at a credit union working with auto and personal loans. In 2016, I moved into the residential construction and real estate industry, where I gained hands-on experience in accounting, financial management, reviewing contracts, and working with title companies and real estate professionals across multiple states.",
  "While continuing my work in accounting and financial operations, I expanded into residential mortgage lending in 2025. Having worked on different sides of the real estate industry, I've developed a practical understanding of the financial decisions, details, and moving parts that come with purchasing or investing in property.",
  "I earned both my Bachelor of Business Administration in Accounting and Master of Business Administration from Eastern New Mexico University. My education and professional experience have given me a strong financial background, but I've also learned that buying a home is about so much more than numbers.",
  "I'm originally from Eastern New Mexico and spent nine years living and working in Colorado Springs before returning to the region in 2022. Since then, my family and I have really come to enjoy the Amarillo and Canyon communities and everything the Texas Panhandle has to offer.",
  "What I enjoy most about mortgage lending is helping people see what's possible. Buying a home or investment property can be one of the biggest financial decisions someone makes, and I understand that the process can sometimes feel overwhelming. I believe in taking the time to answer questions, explain options in a way that makes sense, and help borrowers feel comfortable and confident in their decisions.",
  "At Paloma Lending, my approach is simple: treat people with honesty and respect, understand what they're working toward, and help them find a mortgage solution that fits their needs. I know every borrower has a different story, and I genuinely enjoy helping people find the right path forward.",
  "Outside of work, I enjoy spending time with my husband, our two boys, and our two dogs and cat. I have a passion for traveling, exploring new destinations, and experiencing new adventures, whether it's traveling in our RV, enjoying a cruise, or discovering somewhere new. For me, some of the best memories come from exploring new places and sharing those experiences with my family.",
  "For me, helping clients move forward isn't just about financing a property. It's about helping them discover what comes next."
];
/* Preserve Mariah's original wording and punctuation exactly. */
const MARIAH_BIO = MARIAH_BIO_PARAGRAPHS.map((t) => "<p>" + t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;") + "</p>").join("");
MARIAH.description = "Hi, I'm Mariah! For me, mortgage lending is about more than helping someone secure a loan.";
pages.push({ file: "about.html", title: "About Paloma Lending | Amarillo, Texas",
  desc: "Paloma Lending is a mortgage company based in downtown Amarillo, Texas.",
  body: phero({ h1: "Home is <em>our instinct.</em>", cta: false,
    lead: "Paloma Lending is a mortgage company based in downtown Amarillo, Texas.",
    toc: [["story", "Our story"], ["believe", "What we believe"], ["team", "Meet the team"], ["visit", "Visit us"]],
    img: "windmill" })
  + split("story", "Our story", `<p class="story-first">Paloma is Spanish for dove. Doves are known for always finding their way home, and for building their nests with patience and care. We started Paloma Lending to bring that same instinct to home financing: steady guidance, honest answers, and a focus on getting people home.</p>
      <p class="body" style="margin-top:28px;font-size:19px">We're based right here in downtown Amarillo, and the choice of Realtor, builder, and lender is always yours. Our only job is helping you find the right loan for you.</p>`, { kicker: "Paloma" })
  + `
<section class="sec band-ink on-ink" id="believe" aria-labelledby="believe-h">
  <div class="wrap">
    <p class="kicker rv">Principles</p>
    <h2 class="h2 rv" id="believe-h">What we believe</h2>
    <div class="cols4">
      <article class="rv" style="--i:0"><span class="ix">01</span><h3 class="h3">Plain English.</h3><p>If we use a mortgage term, we explain it.</p></article>
      <article class="rv" style="--i:1"><span class="ix">02</span><h3 class="h3">Honesty first.</h3><p>Including when the answer is "not yet."</p></article>
      <article class="rv" style="--i:2"><span class="ix">03</span><h3 class="h3">Your comfort, not your maximum.</h3><p>We care about a payment you can live with.</p></article>
      <article class="rv" style="--i:3"><span class="ix">04</span><h3 class="h3">Respect for your time.</h3><p>Clear lists, clear timelines, quick replies.</p></article>
    </div>
  </div>
</section>
<section class="sec" id="team" aria-labelledby="team-h">
  <div class="wrap">
    <p class="kicker rv">People</p>
    <h2 class="h2 rv" id="team-h">Meet the team</h2>
    <div class="team team-solo">
      ${person("Mariah Ward", "MW", '<span class="ttl">Head of Mortgage Operations &amp; Mortgage Loan Originator</span>', MARIAH_BIO, "NMLS #2770616", "assets/img/mariah-ward")}
    </div>
  </div>
</section>
<section class="sec alt" id="visit" aria-labelledby="visit-h">
  <div class="wrap visit">
    <div class="rv"><p class="kicker">Downtown Amarillo</p><h2 class="h2" id="visit-h">Visit us</h2></div>
    <div class="rv" style="--i:1"><p class="addr">Paloma Lending LLC<br>402 SE 6th Avenue, Suite 700<br>Amarillo, TX 79101</p>
      <p class="contacts"><span><b>Phone</b> ${PHONE}</span><span><b>Email</b> ${EMAIL}</span></p></div>
  </div>
</section>`
  + closing() });

/* CONTACT */
pages.push({ file: "contact.html", title: "Contact Paloma Lending | Amarillo, TX",
  desc: "Questions about buying, building, or refinancing? Call or email Mariah Ward at Paloma Lending, or start an application online.",
  body: `
<section class="phero no-sky">
  <div class="wrap">
    <h1 class="h1 rv">Talk with us</h1>
    <p class="lead rv" style="--i:1">Ask a question, tell us what you're planning, or just say hello. A question doesn't start an application or a credit check.</p>
  </div>
</section>
<section class="sec">
  <div class="wrap contact-grid">
    <div class="reach-actions rv">
      <p class="kicker">Get in touch</p>
      <h2 class="h2">Call, email, or apply online.</h2>
      <p class="body">Mariah Ward, Head of Mortgage Operations &amp; Mortgage Loan Originator (NMLS #2770616), is glad to help with questions about buying, building, or refinancing.</p>
      <ul class="cacts">
        <li class="cact"><span class="cact-k">Call Mariah</span><a class="cact-v tel" href="tel:+18063929912,103">806-392-9912 x 103</a></li>
        <li class="cact"><span class="cact-k">Email Mariah</span><a class="cact-v" href="mailto:mariah@palomalending.com">mariah@palomalending.com</a></li>
        <li class="cact"><span class="cact-k">Apply online</span><span class="cact-v">Start a secure online application whenever you're ready.</span></li>
      </ul>
      <div class="actions"><a class="btn" href="tel:+18063929912,103">Call Mariah ${AR}</a><a class="btn btn-outline" href="mailto:mariah@palomalending.com">Email Mariah ${AR}</a>${applyLink("btn btn-gold", "Start an application")}</div>
      <div class="handy">
        <h3 class="h3">Calling with a scenario?</h3>
        <p>It helps to have a few basics handy:</p>
        <ul class="need need-1"><li>Whether you're buying, building, or refinancing</li><li>The property address or area, if you have one</li><li>Your rough price range and down payment</li><li>Your timeline, and any offer or closing deadline</li><li>If you're a Realtor, your buyer's loan type and offer details</li></ul>
        <p class="small">Please don't email Social Security numbers, account numbers, or other sensitive documents. If we need documents, we'll give you a secure way to share them.</p>
      </div>
    </div>
    <aside class="reach rv" style="--i:1" aria-labelledby="reach-h">
      <figure class="photo-aside">${pic("family", "", "(max-width: 900px) 100vw, 520px")}</figure>
      <h2 class="h2" id="reach-h">Visit our office</h2>
      <p class="addr" style="font-size:24px">Paloma Lending LLC<br>402 SE 6th Avenue, Suite 700<br>Amarillo, TX 79101</p>
      <p class="contacts"><span><b>Phone</b> ${PHONE}</span><span><b>Email</b> ${EMAIL}</span></p>
    </aside>
  </div>
</section>` + closing() });

/* LEARN */
pages.push({ file: "learn.html", title: "Learn | Home Loan Guides | Paloma Lending",
  desc: "Plain-language guides to buying, building, and refinancing a home in Texas.",
  body: phero({ h1: "Learn", cta: false, lead: "Plain-language guides to buying, building, and refinancing a home in Texas." })
  + `
<section class="sec">
  <div class="wrap split">
    <div class="aside rv"><p class="kicker">Guides</p><h2 class="h2">Straight answers, written down.</h2></div>
    <div class="posts rv" style="--i:1">
      <article class="post"><span class="tag">Guide</span><div><h3 class="h3">Pre-qualified vs. pre-approved: what's the difference?</h3>
        <p>The two terms sound alike, but they mean different things, and sellers usually treat them differently.</p>
        <p><b>Pre-qualified</b> is usually an early estimate. It's based on what you tell a lender about your income, debts, and savings, often without the lender checking your documents or credit. It gives you a rough idea of what you might be able to borrow, and it's a good way to start a conversation.</p>
        <p><b>Pre-approved</b> goes further. The lender reviews your documents, such as pay stubs, W-2s or tax returns, and bank statements, and checks your credit. If everything lines up, you receive a pre-approval letter you can share with your Realtor and include with an offer. Sellers and their agents generally take a pre-approval more seriously because a lender has reviewed your information.</p>
        <p>A pre-approval isn't a final loan approval. The loan still depends on the property, the appraisal, and underwriting. If you're not sure which step you're on, ask us. We're happy to explain.</p></div></article>
      <article class="post"><span class="tag">Guide</span><div><h3 class="h3">Building a home? How construction draws work</h3>
        <p>When you build a home, the builder usually isn't paid all at once. Instead, the construction loan pays the builder in stages, called draws, as the work is completed.</p>
        <p>A typical draw works like this:</p>
        <ol class="post-list"><li>Your builder finishes a stage of the build, such as the foundation, framing, or roof.</li><li>The builder requests a draw for that stage.</li><li>The completed work is inspected to confirm it matches the plans and the stage being billed.</li><li>Once the inspection is approved, funds are released to pay for that stage.</li></ol>
        <p>This repeats through the build until the home is finished and passes its final inspection. Draws help make sure money is paid for work that has actually been done.</p>
        <p>Every loan and builder is a little different, including how many draws there are and how inspections are scheduled. We'll walk you and your builder through how draws will work for your project before construction begins. <a href="build.html">Learn more about building a new home</a>.</p></div></article>
    </div>
  </div>
</section>` + closing() });

/* LICENSING */
pages.push({ file: "licensing.html", title: "Licensing & Disclosures | Paloma Lending",
  desc: "Company information, licensing, and required disclosures for Paloma Lending.",
  body: phero({ h1: "Licensing &amp; disclosures", cta: false,
    lead: "Company information, licensing, and the disclosures Texas and federal rules require us to share with you.",
    toc: [["company", "Company information"], ["texas-notice", "Texas consumer complaint notice"], ["eho", "Equal Housing Opportunity"], ["other", "Other disclosures"]] })
  + `
<section class="sec">
  <div class="wrap"><div class="legal">
    <h2 class="h2 rv" id="company">Company information</h2>
    <dl class="dl rv">
      <div><dt>Legal name</dt><dd>${LEGAL}</dd></div>
      <div><dt>Office</dt><dd>${ADDR}</dd></div>
      <div><dt>Registry</dt><dd>NMLS #${NMLS_CO}</dd></div>
      <div><dt>Texas</dt><dd>Regulated by the Texas Department of Savings and Mortgage Lending (SML)</dd></div>
      <div><dt>Texas SML license</dt><dd>Licensed (Texas – SML 2924163)</dd></div>
      <div><dt>Consumer Access</dt><dd>${NMLS_LINK}</dd></div>
      <div><dt>Sponsored loan originators</dt><dd>Mariah Ward · NMLS #2770616</dd></div>
      <div><dt>Where we lend</dt><dd>Texas only.</dd></div>
    </dl>
    <h2 class="h2 rv" id="texas-notice">Texas consumer complaint notice</h2>
    <div class="notice rv"><p class="sml-notice">TEXAS RESIDENTS: CONSUMERS WISHING TO FILE A COMPLAINT AGAINST A MORTGAGE COMPANY OR RESIDENTIAL MORTGAGE LOAN ORIGINATOR LICENSED IN TEXAS SHOULD SEND A COMPLETED COMPLAINT FORM TO THE DEPARTMENT OF SAVINGS AND MORTGAGE LENDING (SML): 2601 N. LAMAR BLVD., SUITE 201, AUSTIN, TEXAS 78705; TEL: 1-877-276-5550. INFORMATION AND FORMS ARE AVAILABLE ON SML'S WEBSITE: SML.TEXAS.GOV.</p></div>
    <h2 class="h2 rv" id="eho">Equal Housing Opportunity</h2>
    <p class="rv">${EHO_LOGO("eho-logo eho-lg")}</p>
    <blockquote class="verified rv">Equal Housing Opportunity. We do business in accordance with the Federal Fair Housing Law (the Fair Housing Amendments Act of 1988).</blockquote>
    <p class="rv" style="margin-top:16px">Paloma Lending LLC is an Equal Housing Opportunity company. The federal Fair Housing Act prohibits discrimination in housing-related transactions because of race, color, religion, sex, national origin, familial status, or disability. The Equal Credit Opportunity Act prohibits creditors from discriminating against a credit applicant on the basis of race, color, religion, national origin, sex, marital status, or age; because all or part of the applicant's income comes from a public assistance program; or because the applicant has in good faith exercised any right under the Consumer Credit Protection Act.</p>
    <h2 class="h2 rv" id="other">Other disclosures</h2>
    <p class="rv">You can look up Paloma Lending LLC (NMLS #${NMLS_CO}) and our sponsored loan originator on ${NMLS_LINK}.</p>
    <p class="rv">Information on this website is general and educational. It is not an offer to lend, a commitment to lend, or a Loan Estimate. Loan approval is subject to credit approval, underwriting, and property eligibility. We lend on residential properties in Texas.</p>
    <p class="rv">You're free to work with any Realtor and any builder you choose, and you're never required to use Paloma Lending to buy or build a home.</p>
    <p class="rv">See also our <a href="privacy.html">Privacy</a>, <a href="terms.html">Terms of use</a>, and <a href="accessibility.html">Accessibility</a> pages.</p>
  </div></div>
</section>` + closing() });

/* PRIVACY / TERMS / ACCESSIBILITY */
const legalPage = (file, title, h1, inner) => ({ file, title, desc: `${h1} | Paloma Lending, Amarillo, Texas.`,
  body: phero({ h1, cta: false, lead: "" }).replace('<div class="wrap top">\n    <div>', `<div class="wrap top">\n    <div>`)
  + `<section class="sec"><div class="wrap"><div class="legal rv">${inner}</div></div></section>` + closing() });
pages.push(legalPage("privacy.html", "Privacy | Paloma Lending", "Privacy", `
  <p class="small">Effective December 28, 2026</p>
  <p class="lead" style="max-width:none;margin-top:16px">Your financial information is personal, and we treat it that way. This page explains how Paloma Lending LLC handles information when you visit this website, contact us, or apply for a loan.</p>
  <h2 class="h2">Information you give us</h2>
  <p>This website has no contact form and no online account. If you call ${PHONE} or email ${EMAIL}, we receive the information you choose to share, such as your name, phone number, email address, and what you're planning. We use it to respond to you and to help with your mortgage questions.</p>
  <p>Please don't send Social Security numbers, dates of birth, income details, or account numbers by regular email. If we need documents from you, we'll give you a secure way to share them.</p>
  <h2 class="h2">Online applications</h2>
  <p>The Apply now buttons on this site link to our online loan application, which is hosted by a third-party application provider and opens in a new tab. Information you enter there is handled under that provider's terms and our privacy practices for loan applicants.</p>
  <h2 class="h2">Tools on this site</h2>
  <p>The payment calculator and home value estimator run in your browser. If you use the address lookup on those tools, the address you type is sent to the U.S. Census Bureau's public geocoding service to find the matching ZIP code, county, and school district. We don't receive or store what you enter in these tools.</p>
  <h2 class="h2">Cookies and tracking</h2>
  <p>This website doesn't use advertising or analytics cookies, and we don't sell or rent personal information. The site may store a small preference in your browser for the current visit, such as whether you paused the home page video. That preference stays on your device.</p>
  <p>Our website host may keep standard technical server logs, such as IP address, browser type, and pages requested, to operate and secure the site.</p>
  <h2 class="h2">Links to other websites</h2>
  <p>This site links to other websites, such as our online application and NMLS Consumer Access. Those sites have their own privacy practices.</p>
  <h2 class="h2">Loan applicants and customers</h2>
  <p>When you apply for a loan and become a customer, federal law, including the Gramm-Leach-Bliley Act and its Privacy Rule, governs how we handle your nonpublic personal information. We provide our formal privacy notice to loan applicants and customers as required by law.</p>
  <h2 class="h2">How we protect information</h2>
  <p>We use reasonable administrative, technical, and physical safeguards to protect the personal information we hold.</p>
  <h2 class="h2">Questions</h2>
  <p>If you have questions about this policy or want to ask about information you've shared with us, contact us:</p>
  <p class="contacts"><span><b>Email</b> ${EMAIL}</span><span><b>Phone</b> ${PHONE}</span><span><b>Mail</b> ${LEGAL}, ${ADDR}</span></p>`));
pages.push(legalPage("terms.html", "Terms of Use | Paloma Lending", "Terms of use", `
  <p class="small">Effective December 28, 2026</p>
  <p class="lead" style="max-width:none;margin-top:16px">This website is operated by Paloma Lending LLC, ${ADDR}. By using this website, you agree to these terms.</p>
  <h2 class="h2">Informational website only</h2>
  <p>The information on this website is general and educational. It is not an offer to lend, a loan approval, a commitment to lend, a rate lock, or a Loan Estimate. Nothing on this site creates a lending relationship between you and Paloma Lending LLC.</p>
  <h2 class="h2">Loan approval</h2>
  <p>Any loan is subject to credit approval, underwriting, property eligibility, and applicable program guidelines. Program availability and requirements can change.</p>
  <h2 class="h2">Where we lend</h2>
  <p>Paloma Lending LLC offers residential mortgage loans on properties in Texas.</p>
  <h2 class="h2">Calculators and estimates</h2>
  <p>The payment calculator and home value estimator are for general planning only. Their results are estimates, not a Loan Estimate, appraisal, commitment to lend, or guarantee of any rate, tax, insurance cost, or value.</p>
  <h2 class="h2">Third-party links</h2>
  <p>This website links to third-party websites, including our online loan application and NMLS Consumer Access. We don't control those sites and aren't responsible for their content or practices. Links to third-party sites open in a new tab.</p>
  <h2 class="h2">Intellectual property</h2>
  <p>The Paloma Lending name, logo, text, graphics, and other content on this website belong to Paloma Lending LLC or are used with permission. You may view and print pages for your personal, non-commercial use. Any other use requires our written permission.</p>
  <h2 class="h2">Your choices</h2>
  <p>You're free to work with any Realtor and any builder you choose, and you're never required to use Paloma Lending to buy or build a home.</p>
  <h2 class="h2">Governing law</h2>
  <p>These terms are governed by the laws of the State of Texas.</p>
  <h2 class="h2">Changes</h2>
  <p>We may update these terms from time to time. The effective date above shows when they were last updated.</p>
  <h2 class="h2">Contact</h2>
  <p class="contacts"><span><b>Email</b> ${EMAIL}</span><span><b>Phone</b> ${PHONE}</span><span><b>Mail</b> ${LEGAL}, ${ADDR}</span></p>`));
pages.push(legalPage("accessibility.html", "Accessibility | Paloma Lending", "Accessibility", `
  <p class="lead" style="max-width:none">Paloma Lending LLC wants everyone to be able to use this website. We design and review it with the goal of meeting the Web Content Accessibility Guidelines (WCAG) 2.1, Level AA.</p>
  <p class="body" style="margin-top:20px">If you have trouble using any part of this site, or need information in another format, please call or email us and we'll help.</p>
  <p class="contacts"><span><b>Phone</b> ${PHONE}</span><span><b>Email</b> ${EMAIL}</span><span><b>Mail</b> ${LEGAL}, ${ADDR}</span></p>
  <p class="small" style="margin-top:28px">Last reviewed December 28, 2026.</p>`));


/* ---------- TOOLS (see paloma-site-notes/tools-2026-12-07/sources.md) ---------- */
const toolTabs = (cur) => `<nav class="tool-tabs rv" style="--i:2" aria-label="Tools">
  <a href="calculator.html"${cur === "calc" ? ' aria-current="page"' : ""}>Payment calculator</a>
  <a href="home-value.html"${cur === "hv" ? ' aria-current="page"' : ""}>What's my home worth?</a>
</nav>`;
const opt = (o, sel) => o.map(([v, t]) => `<option value="${v}"${v === sel ? " selected" : ""}>${t}</option>`).join("");

pages.push({ file: "calculator.html", title: "Payment Calculator | Paloma Lending, Amarillo", tools: true,
  desc: "Estimate a monthly home payment with your own rate, property taxes, insurance, HOA, and mortgage insurance. For illustration only.",
  body: `
<section class="phero no-sky tool-hero">
  <div class="wrap">
    <h1 class="h1 rv">Payment calculator</h1>
    <p class="lead rv" style="--i:1">Plug in your own numbers to see what a monthly payment might look like. Everything runs in your browser, and nothing you type is sent to us.</p>
    ${toolTabs("calc")}
  </div>
</section>
<section class="sec tool-sec" aria-label="Calculator">
  <div class="wrap tool-grid" id="calc">
    <form class="tool-form" onsubmit="return false" novalidate>
      <fieldset>
        <legend>The loan</legend>
        <div class="fld"><label for="price">Home price</label><div class="inp inp-pre"><span aria-hidden="true">$</span><input id="price" inputmode="decimal" autocomplete="off" placeholder="e.g. 250,000"></div></div>
        <div class="fld"><label for="down">Down payment</label>
          <div class="in-row"><div class="inp inp-pre"><span id="down-unit" aria-hidden="true">%</span><input id="down" inputmode="decimal" autocomplete="off" placeholder="Amount" aria-label="Down payment in percent"></div>
          <div class="seg" role="group" aria-label="Down payment as"><button type="button" data-down="pct" aria-pressed="true">%</button><button type="button" data-down="usd" aria-pressed="false">$</button></div></div></div>
        <div class="fld"><label for="rate">Interest rate</label><div class="inp inp-post"><input id="rate" inputmode="decimal" autocomplete="off" placeholder="Enter a rate" aria-describedby="rate-h"><span aria-hidden="true">%</span></div>
          <p class="hint" id="rate-h">There's no rate filled in on purpose. Use a rate you want to test or one from a Loan Estimate you've received.</p></div>
        <div class="fld" role="radiogroup" aria-labelledby="term-l"><span class="lbl" id="term-l">Loan term</span>
          <div class="seg seg-r">${[30, 20, 15].map((t) => `<label><input type="radio" name="term" value="${t}"${t === 30 ? " checked" : ""}><span>${t} years</span></label>`).join("")}</div></div>
      </fieldset>
      <fieldset>
        <legend>Property taxes</legend>
        <div class="fld"><label for="tax">Annual property taxes</label>
          <div class="in-row"><div class="inp inp-pre"><span id="tax-unit" aria-hidden="true">$</span><input id="tax" inputmode="decimal" autocomplete="off" placeholder="Enter your taxes" aria-describedby="tax-h" aria-label="Annual property taxes in dollars per year"></div>
          <div class="seg" role="group" aria-label="Enter taxes as"><button type="button" data-tax="usd" aria-pressed="true">$/yr</button><button type="button" data-tax="pct" aria-pressed="false">% of price</button></div></div>
          <p class="hint" id="tax-h">From a tax statement, the listing, or your county appraisal district. Enter dollars per year, or a total tax rate as a percent of the price.</p><p class="hint tax-src" id="tax-src" aria-live="polite"></p></div>
        <details class="helper" id="helper">
          <summary>Don't know it? Estimate from the address</summary>
          <div class="helper-in">
            <p class="hint">For homes in Potter and Randall counties. We use the free U.S. Census Bureau address lookup to find the county, city, and school district, then apply the 2026 tax rates adopted by each one.</p>
            <div class="fld"><label for="addr">Property address</label><div class="in-row"><div class="inp"><input id="addr" autocomplete="street-address" placeholder="Street, city, ZIP"></div><button type="button" class="btn btn-sm" id="lookup">Look up</button></div>
              <p class="geo-status" id="geo-status" role="status" aria-live="polite"></p></div>
            <div class="fld-3">
              <div class="fld"><label for="county">County</label><select id="county">${opt([["P", "Potter County"], ["R", "Randall County"]], "P")}</select></div>
              <div class="fld"><label for="city">City</label><select id="city">${opt([["F", "City of Amarillo"], ["G", "City of Canyon"], ["X", "City of Happy"], ["V", "Village of Palisades"], ["Z", "Village of Timbercreek Canyon"], ["Q", "Village of Bishop Hills"], ["none", "Outside city limits"]], "F")}</select></div>
              <div class="fld"><label for="isd">School district</label><select id="isd">${opt([["B", "Amarillo ISD"], ["E", "Canyon ISD"], ["D", "Bushland ISD"], ["I", "Highland Park ISD"], ["L", "River Road ISD"], ["T", "Wildorado ISD"], ["W", "Happy ISD"]], "B")}</select></div>
            </div>
            <div class="checks">
              <label><input type="checkbox" id="hs" checked> <span>This will be my primary home (school homestead exemption, $140,000)</span></label>
              <label><input type="checkbox" id="ac" checked> <span>Amarillo College district (follows Amarillo city limits)</span></label>
              <label><input type="checkbox" id="hpw"> <span id="hpw-label">High Plains Water District</span></label>
              <label id="pgcd-row"><input type="checkbox" id="pgcd"> <span>Panhandle Groundwater District #3</span></label>
              <label id="srh-row" hidden><input type="checkbox" id="srh"> <span>South Randall County Hospital District</span></label>
            </div>
            <p class="hint">Water and hospital district lines don't follow the Census map, so check your tax statement and tick any that apply. Public improvement district (PID) assessments and over-65, disability, and veteran exemptions aren't included.</p>
            <div class="tax-table-wrap" id="tax-est" data-ready="0">
              <table class="tax-table">
                <caption>2026 tax estimate on an assumed value of <span id="tax-assumed">–</span> (the home price)</caption>
                <thead><tr><th scope="col">Taxing unit</th><th scope="col">2026 rate per $100</th><th scope="col">Exemption</th><th scope="col">Taxable value</th><th scope="col">Yearly tax</th></tr></thead>
                <tbody id="tax-rows"></tbody>
                <tfoot><tr><th scope="row">Total</th><td id="tax-total-rate" data-l="Combined rate">–</td><td class="e"></td><td class="e"></td><td id="tax-total" data-l="Yearly tax">–</td></tr></tfoot>
              </table>
              <div class="helper-use"><button type="button" class="btn btn-sm" id="use-est">Use this estimate</button><p class="hint">Tax year 2026. Rates: <a href="https://www.prad.org/potter-and-randall-tax-codes-tax-rates" rel="noopener">Potter-Randall Appraisal District</a>. Exemptions: <a href="https://www.prad.org/types-of-exemptions" rel="noopener">PRAD</a> and the <a href="https://comptroller.texas.gov/taxes/property-tax/exemptions/" rel="noopener">Texas Comptroller</a>. The appraisal district sets the actual taxable value, which can differ from the price.</p></div>
            </div>
          </div>
        </details>
      </fieldset>
      <fieldset>
        <legend>Insurance and other costs</legend>
        <div class="fld-3">
          <div class="fld"><label for="ins">Homeowners insurance (per year)</label><div class="inp inp-pre"><span aria-hidden="true">$</span><input id="ins" inputmode="decimal" autocomplete="off" placeholder="Your quote"></div></div>
          <div class="fld"><label for="hoa">HOA dues (per month)</label><div class="inp inp-pre"><span aria-hidden="true">$</span><input id="hoa" inputmode="decimal" autocomplete="off" placeholder="If any"></div></div>
          <div class="fld"><label for="mi">Mortgage insurance (per month)</label><div class="inp inp-pre"><span aria-hidden="true">$</span><input id="mi" inputmode="decimal" autocomplete="off" placeholder="If any"></div></div>
        </div>
        <p class="hint">Mortgage insurance depends on the loan program, down payment, and credit. Ask us or use the figure on your Loan Estimate.</p>
      </fieldset>
    </form>
    <aside class="tool-out" id="calc-out" data-ready="0" aria-labelledby="out-h">
      <div class="out-card" aria-live="polite">
        <p class="tag">Estimate for illustration only</p>
        <h2 class="h3" id="out-h">Estimated monthly payment</h2>
        <p class="big" id="res-total">–</p>
        <p class="small" id="res-total-note">Enter a home price to start.</p>
        <dl class="out-list">
          <div><dt>Principal and interest</dt><dd id="res-pi">–</dd></div>
          <div><dt>Property taxes</dt><dd id="res-tax">–</dd></div>
          <div><dt>Homeowners insurance</dt><dd id="res-ins">–</dd></div>
          <div><dt>HOA dues</dt><dd id="res-hoa">–</dd></div>
          <div><dt>Mortgage insurance</dt><dd id="res-mi">–</dd></div>
        </dl>
        <p class="small" id="res-loan"></p>
        <p class="out-disc">This is an estimate for illustration only. It isn't an offer, a loan approval, or a commitment to lend, and it isn't based on your credit. Your actual payment depends on your rate, loan program, taxes, insurance, and other factors.</p>
        <a class="btn" href="contact.html">Talk with us ${AR}</a>
      </div>
    </aside>
  </div>
  <div class="wrap"><div class="disc-block">
    <h2 class="h3">About this calculator</h2>
    <p>This calculator uses the numbers you enter. It doesn't advertise or quote a rate, and its results aren't a Loan Estimate. Taxes and insurance can change from year to year. Some loans also require an escrow cushion, and your closing costs aren't included here.</p>
    <p>Estimates are for planning purposes only and are not a Loan Estimate, commitment to lend, or guarantee of rates, taxes, or insurance. Actual terms depend on your credit profile, property, and underwriting.</p>
  </div></div>
</section>${closing("Want a real number?", "Talk with us. We can walk through a Loan Estimate with you, and a question doesn't start an application or a credit check.")}` });

pages.push({ file: "home-value.html", title: "What's My Home Worth? | Paloma Lending, Amarillo", tools: true,
  desc: "A rough home value range for the Amarillo area from public listing data. Not an appraisal or broker price opinion.",
  body: `
<section class="phero no-sky tool-hero">
  <div class="wrap">
    <h1 class="h1 rv">What's my home worth?</h1>
    <p class="lead rv" style="--i:1">A quick, rough range from public listing data for your ZIP code. Think of it as a starting point for a conversation.</p>
    ${toolTabs("hv")}
  </div>
</section>
<section class="sec tool-sec" aria-label="Home value estimator">
  <div class="wrap tool-grid" id="hv">
    <form class="tool-form" onsubmit="return false" novalidate>
      <fieldset>
        <legend>Your home</legend>
        <div class="fld"><label for="hv-addr">Address <span class="opt">(optional)</span></label><div class="in-row"><div class="inp"><input id="hv-addr" autocomplete="street-address" placeholder="Street, city, ZIP"></div><button type="button" class="btn btn-sm" id="hv-lookup">Find ZIP</button></div>
          <p class="geo-status" id="hv-status" role="status" aria-live="polite"></p></div>
        <div class="fld-3">
          <div class="fld"><label for="hv-zip">ZIP code</label><div class="inp"><input id="hv-zip" inputmode="numeric" maxlength="5" autocomplete="postal-code" placeholder="e.g. 79109"></div></div>
          <div class="fld"><label for="hv-sqft">Living area (sq ft)</label><div class="inp"><input id="hv-sqft" inputmode="numeric" autocomplete="off" placeholder="e.g. 1,800"></div></div>
          <div class="fld"><label for="hv-year">Year built</label><div class="inp"><input id="hv-year" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="e.g. 1998"></div></div>
        </div>
        <div class="fld-3">
          <div class="fld"><label for="hv-beds">Bedrooms</label><select id="hv-beds">${opt([["", "Choose"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5 or more"]], "")}</select></div>
          <div class="fld"><label for="hv-baths">Bathrooms</label><select id="hv-baths">${opt([["", "Choose"], ["1", "1"], ["1.5", "1.5"], ["2", "2"], ["2.5", "2.5"], ["3", "3 or more"]], "")}</select></div>
          <div class="fld"><label for="hv-cond">Condition</label><select id="hv-cond">${opt([["work", "Needs significant work"], ["fair", "Some updates needed"], ["avg", "Average, well kept"], ["updated", "Updated"], ["new", "Like new"]], "avg")}</select></div>
        </div>
        <p class="hint">Bedrooms and bathrooms help us talk through your home, but this simple method is based on size, so it doesn't adjust for them.</p>
      </fieldset>
    </form>
    <aside class="tool-out" id="hv-out" data-ready="0" aria-labelledby="hv-h">
      <div class="out-card" aria-live="polite">
        <p class="tag">Rough estimate</p>
        <h2 class="h3" id="hv-h">Rough value range</h2>
        <p class="big" id="hv-range">–</p>
        <p class="small hv-wait">Enter your ZIP code and living area to see a range.</p>
        <p class="small" id="hv-basis"></p>
        <p class="small" id="hv-math"></p>
        <p class="small" id="hv-note-zip" hidden>There aren't enough current listings in that ZIP code for a reliable figure, so we used a wider county or metro figure.</p>
        <p class="out-disc">This is a rough estimate, not an appraisal or a broker price opinion. It's based on asking prices, not sales, and it can't see your home's features, lot, or upkeep. A lender's appraisal or a local Realtor can give you a real number.</p>
        <a class="btn" href="contact.html">Talk with us ${AR}</a>
      </div>
    </aside>
  </div>
  <div class="wrap"><div class="disc-block">
    <h2 class="h3">Where the numbers come from</h2>
    <p>Price per square foot: median listing price per square foot for active listings, November 2026, from <a href="https://www.realtor.com/research/data/" rel="noopener">Realtor.com® Economic Research</a>. We use the ZIP code figure when it has at least 20 active listings and no data quality flag. Otherwise we use the county (from the address) or the Amarillo metro figure, and the range is wider.</p>
    <p>For context, the median sale price in the Amarillo area was $254,000 in October 2026 (162 sales). Source: Texas Real Estate Research Center at Texas A&amp;M University, with data from the Data Relevance Project and Texas REALTORS®, <a href="https://trerc.tamu.edu/housing-activity-data/lma/amarillo/" rel="noopener">Amarillo housing activity</a>.</p>
    <p>The condition and age adjustments are our own simple assumptions, not market data: needs significant work ×0.80, some updates ×0.92, average ×1.00, updated ×1.07, like new ×1.12; built in the last five years ×1.05, 60 or more years old ×0.95.</p>
    <p>This tool provides a rough, automated range for general planning only. It is not a licensed appraisal, broker price opinion (BPO), or valuation for lending purposes.</p>
  </div></div>
</section>${closing("Thinking about selling or refinancing?", "Talk with us about what your home's value could mean for your next move. A question doesn't start an application or a credit check.")}` });

/* SPECIALS: on hold Dec 16, 2026 (Elliot: more legal research first). specials.html is a "Coming soon" page; dealCard is unused. Cards came from src/specials.json. Filtering and auto-hiding of expired cards happen in assets/js/site.js. */
const dealCard = (x, i) => `<article class="deal${x.featured ? " deal-feat" : ""} rv" style="--i:${i % 3}" data-cat="${x.category}" data-expires="${x.expires || ""}" data-id="${esc(x.id)}">
        <div class="deal-top"><span class="deal-tag"><span class="dt-k">For</span> ${SPEC_CATS[x.category]}</span>${x.chip ? `<span class="chip chip-brass">${esc(x.chip)}</span>` : ""}</div>
        <h2 class="deal-h">${esc(x.title)}</h2>
        <p class="deal-p">${esc(x.desc)}</p>
        <p class="deal-meta">${x.expires ? `<span class="deal-exp">Ends ${fmtDate(x.expires)}</span> <span class="deal-sm">(sample date)</span>` : `<span class="deal-exp">No end date</span>`}</p>
        ${x.sample ? `<p class="deal-ph">${ph("Sample offer — pending compliance review")}</p>` : ""}
        <a class="btn deal-cta${x.featured ? " btn-gold sp-live" : ""}" href="contact.html">${esc(x.cta || "Talk with us about this")} ${AR}</a>
      </article>`;

pages.push({ file: "specials.html", title: "Specials | Paloma Lending, Amarillo",
  desc: "Specials from Paloma Lending are coming soon.",
  body: `
<section class="phero sp-hero no-sky sp-soon">
  <div class="wrap">
    <p class="kicker rv">Specials</p>
    <h1 class="h1 rv" style="--i:1">Coming soon.</h1>
    <p class="lead rv" style="--i:2">We're still putting this page together. In the meantime, we're happy to answer your questions.</p>
  </div>
</section>${closing()}` });

/* ---------- typography: smart quotes in text nodes only ---------- */
function smart(html) {
  return html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/g).map((seg) => {
    if (!seg || seg[0] === "<") return seg;
    return seg
      .replace(/(^|[\s(\[—–])"/g, "$1\u201C").replace(/"/g, "\u201D")
      .replace(/(\w)'(\w)/g, "$1\u2019$2").replace(/(^|[\s(\[—–])'/g, "$1\u2018").replace(/'/g, "\u2019");
  }).join("");
}

/* "Paloma" in display type uses the logo face (Oranienbaum) via .brand-word */
function brandWord(html) {
  return html.replace(/(<(h1|h2|p|div)\b[^>]*class="[^"]*\b(h1|h2|quote|story-first|statement)\b[^"]*"[^>]*>)([\s\S]*?)(<\/\2>)/g, (m, open, tag, cls, inner, close) =>
    open + inner.split(/(<[^>]+>)/g).map((seg) => seg[0] === "<" ? seg : seg.replace(/\bPaloma\b/g, '<span class="brand-word">Paloma</span>')).join("") + close);
}

for (const p of pages) {
  { let html = brandWord(smart(page(p)));
    /* Keep the official Texas SML website notice (7 TAC §56.200(c)) character-for-character, including its straight apostrophe in "SML'S". */
    html = html.replace(/(<p class="sml-notice">[\s\S]*?<\/p>)/g, (m) => m.replace(/\u2019/g, "'"));
    html = html.replace("</head>", structuredData(p, html) + "\n</head>");
    fs.writeFileSync(path.join(OUT, p.file), html); }
  console.log("wrote", p.file);
}

/* ---------- production: robots.txt + sitemap.xml (live on palomalending.com) ---------- */
const SITE_URL = "https://palomalending.com";
const LASTMOD = "2026-12-29";
const AI_CRAWLERS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot", "Googlebot"];
fs.writeFileSync(path.join(OUT, "robots.txt"),
  `# palomalending.com - all crawlers, including AI search and assistant crawlers, are welcome.\n` +
  `User-agent: *\nAllow: /\n\n` +
  AI_CRAWLERS.map((ua) => `User-agent: ${ua}\nAllow: /\n`).join("\n") +
  `\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log("wrote", "robots.txt");
fs.writeFileSync(path.join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages.map((p) => `  <url><loc>${SITE_URL}/${p.file === "index.html" ? "" : p.file}</loc><lastmod>${LASTMOD}</lastmod></url>`).join("\n") +
  `\n</urlset>\n`);
console.log("wrote", "sitemap.xml");

/* ---------- llms.txt / llms-full.txt (llmstxt.org format), built from the generated pages ---------- */
const htmlToText = (h) => h
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<noscript[\s\S]*?<\/noscript>/g, "")
  .replace(/<span class="vh">[\s\S]*?<\/span>/g, "")
  .replace(/<\/(h[1-6]|p|li|div|section|article|dt|dd|summary|figcaption|blockquote|tr|address)>/g, "\n")
  .replace(/<br\s*\/?>/g, "\n")
  .replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
  .split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
const mainText = (file) => {
  const t = fs.readFileSync(path.join(OUT, file), "utf8");
  const m = t.match(/<main id="main">([\s\S]*?)<\/main>/);
  return htmlToText(m ? m[1] : t);
};
const byFile = Object.fromEntries(pages.map((p) => [p.file, p]));
const llmsLink = (file, label) => `- [${label || PAGE_NAMES[file]}](${pageUrl(file)}): ${decodeEnt(byFile[file].desc)}`;
const LLMS_SUMMARY = "Paloma Lending LLC (NMLS #2924163) is a mortgage company based in downtown Amarillo, Texas, helping people buy, build, and refinance homes. It lends in Texas only. Tagline: \"Home is our instinct.\"";
const LLMS_FACTS = `## Key facts

- Company: Paloma Lending LLC, NMLS #2924163
- Texas: Regulated by the Texas Department of Savings and Mortgage Lending (SML). Licensed (Texas – SML 2924163)
- Where we lend: Texas only
- Office: 402 SE 6th Avenue, Suite 700, Amarillo, TX 79101
- Phone: 806-392-9912 x 103
- Email: mariah@palomalending.com
- Mortgage Loan Originator: Mariah Ward, Head of Mortgage Operations & Mortgage Loan Originator, NMLS #2770616
- Apply online: ${APPLY_URL}
- NMLS Consumer Access: ${NMLS_URL}
- Equal Housing Opportunity
`;
fs.writeFileSync(path.join(OUT, "llms.txt"), `# Paloma Lending

> ${LLMS_SUMMARY}

${LLMS_FACTS}
## Pages

${["index.html", "buy.html", "build.html", "refinance.html", "loan-programs.html", "calculator.html", "home-value.html", "realtors.html", "about.html", "contact.html", "learn.html"].map((f) => llmsLink(f)).join("\n")}

## Licensing and policies

${["licensing.html", "privacy.html", "terms.html", "accessibility.html", "specials.html"].map((f) => llmsLink(f)).join("\n")}

## Optional

- [Full text of the main pages](${SITE_URL}/llms-full.txt): Plain-text content of the Paloma Lending website pages.
- [Sitemap](${SITE_URL}/sitemap.xml): XML sitemap of all pages.
`);
console.log("wrote", "llms.txt");
fs.writeFileSync(path.join(OUT, "llms-full.txt"), `# Paloma Lending

> ${LLMS_SUMMARY}

${LLMS_FACTS}
` +
  pages.map((p) => `\n## ${PAGE_NAMES[p.file]}\n\nURL: ${pageUrl(p.file)}\n\n${mainText(p.file)}\n`).join("") +
  `\n## Contact\n\nPaloma Lending LLC\n402 SE 6th Avenue, Suite 700\nAmarillo, TX 79101\nPhone: 806-392-9912 x 103\nEmail: mariah@palomalending.com\nNMLS #2924163\n`);
console.log("wrote", "llms-full.txt");

/* ---------- 404 page (Render static sites serve /404.html for unknown paths; root-absolute asset paths) ---------- */
{
  let html = brandWord(smart(page({ file: "404.html", title: "Page not found | Paloma Lending", desc: "The page you were looking for could not be found on palomalending.com.",
    body: `
<section class="phero no-sky">
  <div class="wrap top">
    <div>
      <h1 class="h1 rv">Page not found</h1>
      <p class="lead rv" style="--i:1">Sorry, we couldn't find that page. It may have moved, or the link may be mistyped.</p>
      <div class="actions rv" style="--i:2"><a class="btn" href="/index.html">Go to the home page ${AR}</a><a class="tlink" href="/contact.html">Talk with us ${AR}</a></div>
    </div>
  </div>
</section>` })));
  html = html.replace(/(href|src|srcset)="(assets\/|favicon\.ico)/g, '$1="/$2');
  html = html.replace(/(\d+w), (assets\/)/g, "$1, /$2");
  html = html.replace(/href="(?!https?:|mailto:|tel:|\/|#)([a-z0-9-]+\.html)/g, 'href="/$1');
  fs.writeFileSync(path.join(OUT, "404.html"), html);
  console.log("wrote", "404.html");
}

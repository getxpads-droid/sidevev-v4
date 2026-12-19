/* =====================================================================
   COMPANY DETAILS — edit ONLY here. Every [placeholder] on the footer and
   on the legal pages (personvern.html, vilkar.html, cookies.html) is filled
   from this file automatically.
   Leave a value starting with "[" to keep showing the placeholder.
   ===================================================================== */
window.COMPANY = {
  name:    "BABOI SIKTNORGE ENK",   // legal company name, e.g. the ENK registered in Brønnøysund
  orgnr:   "938 774 188",     // organisation number
  address: "Ekornrudvegen 30, 2052 Jessheim",     // street address, postcode and city
  phone:   "+47 409 66 449",
  email:   "vabon.ecom.srl@gmail.com",
  brand:   "Sidevev"        // service / brand name
};

(function () {
  var c = window.COMPANY || {};
  document.querySelectorAll("[data-company]").forEach(function (el) {
    var v = c[el.getAttribute("data-company")];
    if (v) el.textContent = v;
  });
  // email / phone links only become clickable once a real value is filled in
  document.querySelectorAll("[data-company-link]").forEach(function (el) {
    var k = el.getAttribute("data-company-link"), v = c[k] || "";
    if (v && v.charAt(0) !== "[") el.setAttribute("href", (k === "email" ? "mailto:" : "tel:") + v.replace(/\s+/g, ""));
  });
})();

/* schema.org JSON-LD (ProfessionalService) built from the values above; placeholders "[...]" are left out */
(function () {
  var c = window.COMPANY || {}, ok = function (v) { return v && String(v).charAt(0) !== '['; };
  var ld = { '@context': 'https://schema.org', '@type': 'ProfessionalService', name: ok(c.name) ? c.name : (c.brand || 'Sidevev'), alternateName: c.brand || 'Sidevev',
    description: 'Norsk webstudio som designer, bygger og følger opp nettsider for norske bedrifter.', url: location.origin + location.pathname.replace(/[^/]*$/, ''),
    areaServed: { '@type': 'Country', name: 'Norge' }, knowsLanguage: ['nb', 'en'], priceRange: '20000-90000+ NOK' };
  if (ok(c.phone)) ld.telephone = c.phone;
  if (ok(c.email)) ld.email = c.email;
  if (ok(c.address)) ld.address = { '@type': 'PostalAddress', streetAddress: c.address, addressCountry: 'NO' };
  if (ok(c.orgnr)) ld.identifier = { '@type': 'PropertyValue', propertyID: 'Organisasjonsnummer', value: c.orgnr };
  var s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); document.head.appendChild(s);
})();

/* =====================================================================
   SPECIAL OFFER + CARE-PLAN DISCOUNTS — edit ONLY the numbers here.
   Amounts in kr (NOK). Savings and badge texts are calculated from these.
   ===================================================================== */
window.SIDEV_PRICES = {
  special: {
    setupNormal: 81999,   // ordinary setup price (struck through)
    setupOffer:  80000,   // SPECIAL setup price
    monthNormal: 1689,    // ordinary monthly price (struck through)
    monthOffer:  1290     // SPECIAL monthly price
  },
  careDiscount: {         // discount on the package when the care plan runs >= 12 months
    Launch: 2000,
    Automation: 5000,
    Enterprise: 10000
  }
};

(function () {
  var P = window.SIDEV_PRICES; if (!P) return;
  var CARE = { Launch: 'Launch Care', Automation: 'Growth Care', Enterprise: 'Enterprise Care' };
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); }
  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'nb'; }
  function kr(n) { return fmt(n) + ' kr'; }
  function fill() {
    var en = lang() === 'en', S = P.special;
    var saveSetup = S.setupNormal - S.setupOffer, saveMonth = S.monthNormal - S.monthOffer;
    var vals = {
      setupNormal: kr(S.setupNormal), setupOffer: kr(S.setupOffer),
      monthNormal: kr(S.monthNormal), monthOffer: kr(S.monthOffer),
      saveSetup: (en ? 'You save ' : 'Du sparer ') + kr(saveSetup),
      saveMonth: (en ? 'You save ' : 'Du sparer ') + fmt(saveMonth) + (en ? ' kr/month' : ' kr/mnd'),
      specialFull: kr(S.setupOffer) + (en ? ' setup + ' : ' oppstart + ') + fmt(S.monthOffer) + (en ? ' kr/month' : ' kr/mnd.')
    };
    document.querySelectorAll('[data-price]').forEach(function (el) { var v = vals[el.getAttribute('data-price')]; if (v != null) el.textContent = v; });
    document.querySelectorAll('[data-care-discount]').forEach(function (el) {
      var k = el.getAttribute('data-care-discount'), n = P.careDiscount[k]; if (n == null) return;
      el.textContent = (en ? 'Save ' : 'Spar ') + kr(n) + (en ? ' with ' : ' med ') + CARE[k];
    });
  }
  fill();
  document.addEventListener('sidevev:lang', fill);
})();

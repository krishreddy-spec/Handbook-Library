// Big 4 Handbook Library — rendering, firm filter, search, video slots.
(function () {
  "use strict";

  var CSV_URL = "data/big4-handbooks.csv";
  var data = [];
  var grid = document.getElementById("grid");
  var searchInput = document.getElementById("searchInput");
  var filtersEl = document.getElementById("firmFilters");
  var countEl = document.getElementById("resultCount");
  var emptyEl = document.getElementById("emptyState");
  var yearEl = document.getElementById("year");

  var FIRM_ORDER = ["KPMG", "Deloitte", "PwC", "EY"];
  var state = { query: "", firm: "All" };
  var featuredItem = null;

  function isFeatured(h) {
    var v = String(h.featured || "").trim().toLowerCase();
    return v === "yes" || v === "true" || v === "1" || v === "y";
  }

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function firmClass(firm) {
    return FIRM_ORDER.indexOf(firm) !== -1 ? "firm-" + firm : "firm-Other";
  }

  // Accent colour used on the flipbook's inner pages, per firm.
  var FIRM_ACCENT = {
    KPMG: "#00338d",
    Deloitte: "#26890d",
    PwC: "#d04a02",
    EY: "#2e2e38",
  };
  var KICKER_WORD = {
    KPMG: "HANDBOOK",
    Deloitte: "ROADMAP",
    PwC: "GUIDE",
    EY: "FRD",
  };

  function firmAccent(firm) {
    return FIRM_ACCENT[firm] || "#00338d";
  }

  // Vivid brand hues (match the filter chips) used for the overview accent.
  var FIRM_HUE = {
    KPMG: "#4a8cff",
    Deloitte: "#9ccc3b",
    PwC: "#ff8a3d",
    EY: "#ffe600",
  };
  var FIRM_INFO = {
    KPMG: {
      site: "https://kpmg.com/us/en/home.html",
      text:
        "One of the Big Four professional services firms, KPMG provides audit, tax, and advisory services to public companies. Its Financial Reporting View publishes Handbooks and Hot Topics that are go-to references for US GAAP and SEC reporting.",
    },
    Deloitte: {
      site: "https://www.deloitte.com/us/en.html",
      text:
        "The largest of the Big Four by revenue, Deloitte offers audit, consulting, tax, and advisory services. Its Roadmap series distills complex accounting standards into practical, example-rich implementation guidance.",
    },
    PwC: {
      site: "https://www.pwc.com/us/en.html",
      text:
        "A Big Four leader in assurance, tax, and advisory services, PwC serves a large share of the world's public companies. Its Viewpoint platform hosts detailed accounting and reporting guides across US GAAP and SEC topics.",
    },
    EY: {
      site: "https://www.ey.com/en_us",
      text:
        "One of the Big Four, EY (Ernst & Young) delivers assurance, tax, consulting, and strategy services. Its AccountingLink publishes Financial Reporting Developments, To the Point, and Week in Review updates on emerging accounting and SEC matters.",
    },
  };

  function renderFirmOverview() {
    var el = document.getElementById("firmOverview");
    if (!el) return;
    var info = state.firm !== "All" ? FIRM_INFO[state.firm] : null;
    if (!info) {
      el.hidden = true;
      el.innerHTML = "";
      return;
    }
    var host = info.site.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    el.innerHTML =
      '<div class="fo-inner" style="--firm:' +
      (FIRM_HUE[state.firm] || "#29ab87") +
      '">' +
      '<span class="fo-firm firm-tag ' +
      firmClass(state.firm) +
      '">' +
      esc(state.firm) +
      "</span>" +
      '<div class="fo-body">' +
      '<p class="fo-text">' +
      esc(info.text) +
      "</p>" +
      '<a class="fo-link" href="' +
      esc(info.site) +
      '" target="_blank" rel="noopener">Visit ' +
      esc(host) +
      ' <span aria-hidden="true">↗</span></a>' +
      "</div>" +
      "</div>";
    el.hidden = false;
  }

  function coreTitle(t) {
    var s = String(t || "").trim();
    var pre = ["Handbook:", "Roadmap:", "FRD:", "Financial Reporting Developments:"];
    for (var i = 0; i < pre.length; i++) {
      if (s.toLowerCase().indexOf(pre[i].toLowerCase()) === 0) {
        s = s.slice(pre[i].length).trim();
        break;
      }
    }
    return s.replace(/\s+Guide$/i, "");
  }

  function innerContents(h) {
    return (
      '<div class="inner-page">' +
      '<div class="ip-kicker">' +
      esc(h.firm) +
      " · " +
      esc(KICKER_WORD[h.firm] || "HANDBOOK") +
      "</div>" +
      '<div class="ip-h">Contents</div>' +
      '<div class="ip-accent"></div>' +
      '<div class="ip-toc"><span>1&nbsp;&nbsp;Overview &amp; scope</span><em>04</em></div>' +
      '<div class="ip-toc"><span>2&nbsp;&nbsp;Recognition</span><em>12</em></div>' +
      '<div class="ip-toc"><span>3&nbsp;&nbsp;Measurement</span><em>28</em></div>' +
      '<div class="ip-toc"><span>4&nbsp;&nbsp;Presentation &amp; disclosure</span><em>52</em></div>' +
      "</div>"
    );
  }

  function innerSection(h) {
    return (
      '<div class="inner-page">' +
      '<div class="ip-kicker">' +
      esc(h.topic) +
      "</div>" +
      '<div class="ip-h">' +
      esc(coreTitle(h.title)) +
      "</div>" +
      '<div class="ip-accent"></div>' +
      '<div class="ip-line"></div><div class="ip-line"></div>' +
      '<div class="ip-line short"></div><div class="ip-line"></div>' +
      '<div class="ip-line short"></div>' +
      "</div>"
    );
  }

  // A page-turning book: cover (top) -> contents -> section (deepest).
  function flipbookHtml(h) {
    var anim = /^anim-[1-6]$/.test(h.anim) ? h.anim : "anim-1";
    var cover = h.cover_image
      ? '<img src="' + encodeURI(h.cover_image) + '" alt="' + esc(h.title) + ' cover" />'
      : '<div class="cover-anim ' + anim + '"></div>';
    return (
      '<div class="flipbook" style="--firm:' + firmAccent(h.firm) + '">' +
      '<div class="leaf leaf3">' + innerSection(h) + "</div>" +
      '<div class="leaf leaf2">' + innerContents(h) + "</div>" +
      '<div class="leaf leaf1">' + cover + "</div>" +
      "</div>"
    );
  }

  function coverHtml(h) {
    if (h.video) {
      return (
        '<div class="cover"><video autoplay muted loop playsinline src="' +
        encodeURI(h.video) +
        '"></video></div>'
      );
    }
    return '<div class="cover">' + flipbookHtml(h) + "</div>";
  }

  function cardHtml(h) {
    var viewHref = h.file ? encodeURI(h.file) : "#library";
    return (
      '<article class="card">' +
      coverHtml(h) +
      '<div class="card-body">' +
      '<h3 class="card-title">' +
      esc(h.title) +
      "</h3>" +
      '<p class="card-meta">' +
      esc(h.firm) +
      " · " +
      esc(h.topic) +
      " · " +
      esc(String(h.year)) +
      "</p>" +
      '<p class="card-desc">' +
      esc(h.description) +
      "</p>" +
      "</div>" +
      '<div class="card-foot">' +
      '<a class="btn-view" href="' +
      viewHref +
      '"' +
      (h.file ? ' target="_blank" rel="noopener"' : "") +
      ">View handbook</a>" +
      '<a class="btn-download" href="' +
      (h.file ? encodeURI(h.file) : "#library") +
      '"' +
      (h.file ? " download" : "") +
      '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Download</a>' +
      "</div>" +
      "</article>"
    );
  }

  function matches(h) {
    if (state.firm !== "All" && h.firm !== state.firm) return false;
    var q = state.query.trim().toLowerCase();
    if (!q) return true;
    var hay = [h.title, h.firm, h.topic, h.description].join(" ").toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  function spotlightHtml(h) {
    var viewHref = h.file ? encodeURI(h.file) : "#library";
    var external = /^https?:/i.test(h.file || "");
    var cover = h.video
      ? '<video autoplay muted loop playsinline src="' + encodeURI(h.video) + '"></video>'
      : flipbookHtml(h);
    return (
      '<div class="spotlight">' +
      '<div class="spot-cover">' +
      cover +
      "</div>" +
      '<div class="spot-body">' +
      '<span class="spot-badge">★ Featured handbook</span>' +
      '<h2 class="spot-title">' +
      esc(h.title) +
      "</h2>" +
      '<p class="spot-meta">' +
      esc(h.firm) +
      " · " +
      esc(h.topic) +
      " · " +
      esc(String(h.year)) +
      "</p>" +
      '<p class="spot-desc">' +
      esc(h.description) +
      "</p>" +
      '<div class="spot-actions">' +
      '<a class="btn btn-primary" href="' +
      viewHref +
      '"' +
      (external ? ' target="_blank" rel="noopener"' : "") +
      ">View handbook</a>" +
      '<a class="btn-download" href="' +
      viewHref +
      '"' +
      (h.file && !external ? " download" : "") +
      (external ? ' target="_blank" rel="noopener"' : "") +
      '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Download</a>' +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function renderFeatured() {
    var el = document.getElementById("featured");
    if (!el) return;
    if (featuredItem) {
      el.innerHTML =
        '<div class="container">' + spotlightHtml(featuredItem) + "</div>";
      el.hidden = false;
    } else {
      el.innerHTML = "";
      el.hidden = true;
    }
  }

  function render() {
    renderFirmOverview();
    var visible = data.filter(matches).filter(function (h) {
      return !featuredItem || h.id !== featuredItem.id;
    });
    grid.innerHTML = visible.map(cardHtml).join("");
    emptyEl.hidden = visible.length !== 0;
    countEl.textContent =
      visible.length +
      (visible.length === 1 ? " handbook" : " handbooks") +
      (state.firm !== "All" ? " from " + state.firm : " across KPMG, Deloitte, PwC & EY");
  }

  function firmsPresent() {
    var set = {};
    data.forEach(function (h) {
      if (h.firm) set[h.firm] = true;
    });
    // Known firms first (in canonical order), then any others present.
    var firms = FIRM_ORDER.filter(function (f) {
      return set[f];
    });
    Object.keys(set).forEach(function (f) {
      if (FIRM_ORDER.indexOf(f) === -1) firms.push(f);
    });
    return ["All"].concat(firms);
  }

  function buildFilters() {
    filtersEl.innerHTML = firmsPresent()
      .map(function (f) {
        return (
          '<button type="button" class="chip' +
          (f === state.firm ? " active" : "") +
          '" data-firm="' +
          esc(f) +
          '">' +
          esc(f) +
          "</button>"
        );
      })
      .join("");
  }

  filtersEl.addEventListener("click", function (e) {
    var btn = e.target.closest(".chip");
    if (!btn) return;
    state.firm = btn.getAttribute("data-firm");
    Array.prototype.forEach.call(filtersEl.children, function (c) {
      c.classList.toggle("active", c === btn);
    });
    render();
  });

  searchInput.addEventListener("input", function (e) {
    state.query = e.target.value;
    render();
  });

  var SEC_BADGE =
    '<span class="sec-badge" title="SEC reporting">' +
    '<svg viewBox="0 0 44 44" aria-hidden="true">' +
    '<circle cx="22" cy="22" r="20" fill="#0e2a4d" stroke="#c9a227" stroke-width="2"/>' +
    '<circle cx="22" cy="22" r="15.5" fill="none" stroke="#c9a227" stroke-width="0.8" opacity="0.65"/>' +
    '<text x="22" y="17.5" text-anchor="middle" font-size="6" fill="#e9c65a" letter-spacing="1">★★★</text>' +
    '<text x="22" y="30" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="12.5" fill="#e9c65a">SEC</text>' +
    "</svg></span>";

  function tileHtml(h) {
    var anim = /^anim-[1-6]$/.test(h.anim) ? h.anim : "anim-1";
    return (
      '<div class="reel-tile">' +
      '<div class="cover-anim ' +
      anim +
      '"></div>' +
      SEC_BADGE +
      '<div class="tile-body">' +
      '<span class="tile-firm firm-tag ' +
      firmClass(h.firm) +
      '">' +
      esc(h.firm) +
      "</span>" +
      '<div class="tile-title">' +
      esc(h.title) +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function buildReel() {
    var reel = document.getElementById("reel");
    if (!reel) return;
    var mid = Math.ceil(data.length / 2);
    var rowA = data.slice(0, mid);
    var rowB = data.slice(mid);
    function trackHtml(items) {
      var tiles = items.map(tileHtml).join("");
      // duplicate the set so the -50% translate loops seamlessly
      return '<div class="reel-track">' + tiles + tiles + "</div>";
    }
    reel.innerHTML =
      '<div class="reel-row">' +
      trackHtml(rowA) +
      "</div>" +
      '<div class="reel-row rev">' +
      trackHtml(rowB) +
      "</div>";
  }

  function buildHeroStandards() {
    var el = document.getElementById("heroStandards");
    if (!el) return;
    var cols = [
      ["ASC 606", "ASC 842", "ASC 260", "ASC 740", "ASC 350-40", "ASC 480", "ASC 718", "ASC 815"],
      ["ASC 326", "ASC 805", "SEC Reg G", "Non-GAAP", "ASC 280", "IFRS 15", "ASC 810", "ASC 450"],
    ];
    var dirs = ["std-up", "std-down"];
    var accents = ["#4a8cff", "#9ccc3b", "#ff8a3d", "#ffe600", "#34c79c", "#a06bff"];
    var html = "";
    cols.forEach(function (items, ci) {
      var chips = "";
      items.forEach(function (t, i) {
        chips +=
          '<span class="std-chip"><i style="background:' +
          accents[(i + ci) % accents.length] +
          '"></i>' +
          esc(t) +
          "</span>";
      });
      html +=
        '<div class="std-col ' +
        dirs[ci] +
        '"><div class="std-track">' +
        chips +
        chips +
        "</div></div>";
    });
    el.innerHTML = html;
  }

  function boot(rows) {
    // CSV is the source of truth; fall back to the baked-in JS array
    // (used when opened via file:// where fetch is blocked).
    data = rows && rows.length ? rows : window.BIG4_HANDBOOKS || [];
    featuredItem = null;
    for (var i = 0; i < data.length; i++) {
      if (isFeatured(data[i])) {
        featuredItem = data[i];
        break;
      }
    }
    renderFeatured();
    buildHeroStandards();
    buildFilters();
    buildReel();
    render();
  }

  if (window.loadHandbookCSV) {
    window
      .loadHandbookCSV(CSV_URL)
      .then(boot)
      .catch(function () {
        boot(window.BIG4_HANDBOOKS || []);
      });
  } else {
    boot(window.BIG4_HANDBOOKS || []);
  }
})();

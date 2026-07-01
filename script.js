// Handbooks Store — catalog rendering, search, and category filtering.
(function () {
  "use strict";

  var data = window.HANDBOOKS || [];
  var grid = document.getElementById("handbookGrid");
  var searchInput = document.getElementById("searchInput");
  var filtersEl = document.getElementById("categoryFilters");
  var countEl = document.getElementById("resultCount");
  var emptyEl = document.getElementById("emptyState");
  var yearEl = document.getElementById("year");

  var state = { query: "", category: "All" };

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function uniqueCategories() {
    var seen = {};
    var cats = [];
    data.forEach(function (h) {
      if (h.category && !seen[h.category]) {
        seen[h.category] = true;
        cats.push(h.category);
      }
    });
    cats.sort();
    return ["All"].concat(cats);
  }

  function matches(h) {
    if (state.category !== "All" && h.category !== state.category) return false;
    var q = state.query.trim().toLowerCase();
    if (!q) return true;
    var hay = [h.title, h.author, h.category, h.description]
      .join(" ")
      .toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  function cardHtml(h) {
    var cover = /^cover-[1-8]$/.test(h.cover) ? h.cover : "cover-1";
    return (
      '<article class="card">' +
      '<div class="cover ' +
      cover +
      '">' +
      '<span class="cover-badge">' +
      escapeHtml(h.category) +
      "</span>" +
      '<span class="cover-title">' +
      escapeHtml(h.title) +
      "</span>" +
      "</div>" +
      '<div class="card-body">' +
      '<p class="card-meta">' +
      escapeHtml(h.author) +
      " · " +
      escapeHtml(String(h.pages)) +
      " pages · " +
      escapeHtml(String(h.year)) +
      "</p>" +
      '<p class="card-desc">' +
      escapeHtml(h.description) +
      "</p>" +
      "</div>" +
      '<div class="card-foot">' +
      '<a class="btn-download" href="' +
      encodeURI(h.file) +
      '" download>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      "Download</a>" +
      '<a class="btn-read" href="' +
      encodeURI(h.file) +
      '" target="_blank" rel="noopener">Read</a>' +
      "</div>" +
      "</article>"
    );
  }

  function render() {
    var visible = data.filter(matches);
    grid.innerHTML = visible.map(cardHtml).join("");
    emptyEl.hidden = visible.length !== 0;
    countEl.textContent =
      visible.length +
      (visible.length === 1 ? " handbook" : " handbooks") +
      (state.category !== "All" ? " in " + state.category : "");
  }

  function buildFilters() {
    var cats = uniqueCategories();
    filtersEl.innerHTML = cats
      .map(function (c) {
        return (
          '<button type="button" class="chip' +
          (c === state.category ? " active" : "") +
          '" data-cat="' +
          escapeHtml(c) +
          '">' +
          escapeHtml(c) +
          "</button>"
        );
      })
      .join("");
  }

  filtersEl.addEventListener("click", function (e) {
    var btn = e.target.closest(".chip");
    if (!btn) return;
    state.category = btn.getAttribute("data-cat");
    Array.prototype.forEach.call(filtersEl.children, function (c) {
      c.classList.toggle("active", c === btn);
    });
    render();
  });

  searchInput.addEventListener("input", function (e) {
    state.query = e.target.value;
    render();
  });

  buildFilters();
  render();
})();

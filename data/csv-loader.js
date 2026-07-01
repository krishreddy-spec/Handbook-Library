// Lightweight CSV loader for the Handbooks site.
// Lets the site read a CSV directly at load time (instant "edit CSV -> refresh").
// Exposes window.loadHandbookCSV(url) -> Promise<Array<object>>.
// Handles quoted fields, embedded commas, escaped quotes (""), and CRLF.
(function () {
  "use strict";

  function parseRows(text) {
    // Strip a UTF-8 BOM if present.
    if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
    var rows = [];
    var row = [];
    var field = "";
    var inQuotes = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (inQuotes) {
        if (c === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += c;
        }
      } else if (c === '"') {
        inQuotes = true;
      } else if (c === ",") {
        row.push(field);
        field = "";
      } else if (c === "\n" || c === "\r") {
        // Handle CRLF as one break; push the field/row on a line end.
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field);
        field = "";
        rows.push(row);
        row = [];
      } else {
        field += c;
      }
    }
    // flush the last field/row if the file doesn't end in a newline
    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }
    return rows;
  }

  function parseCSV(text) {
    var rows = parseRows(text);
    if (!rows.length) return [];
    var header = rows[0].map(function (h) {
      return h.trim();
    });
    var out = [];
    for (var r = 1; r < rows.length; r++) {
      var cells = rows[r];
      // skip fully blank lines
      var blank = cells.every(function (c) {
        return c.trim() === "";
      });
      if (blank) continue;
      var obj = {};
      for (var k = 0; k < header.length; k++) {
        obj[header[k]] = cells[k] !== undefined ? cells[k].trim() : "";
      }
      out.push(obj);
    }
    return out;
  }

  window.parseHandbookCSV = parseCSV;

  window.loadHandbookCSV = function (url) {
    return fetch(url, { cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error("CSV fetch failed: " + res.status);
      return res.text();
    }).then(parseCSV);
  };
})();

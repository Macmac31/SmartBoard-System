// EXPORT CSV: adds an "Export CSV" button above every data table in the portal.
// It copies what is on screen (rows hidden by the search box are skipped) into a file that opens in Excel.
(function () {
  function clean(t) { return t.replace(/\s+/g, ' ').trim(); }

  // "₱1,250.50" -> 1250.50 so Excel treats money as numbers
  function cell(t) {
    t = clean(t);
    var m = t.match(/^(-?)₱\s?(-?[\d,]+(?:\.\d+)?)$/);
    if (m) return (m[1] + m[2]).replace(/,/g, '');
    return t;
  }

  function esc(v) { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }

  function toCSV(table) {
    var rows = Array.prototype.slice.call(table.rows).filter(function (r) { return !r.hidden; });
    if (!rows.length) return '';
    var head = rows.filter(function (r) { return r.querySelector('th'); })[0];
    // drop columns with no heading (the action-button columns)
    var keep = [];
    if (head) Array.prototype.forEach.call(head.cells, function (c, i) { if (clean(c.textContent)) keep.push(i); });
    return rows.map(function (r) {
      var cells = Array.prototype.slice.call(r.cells);
      if (keep.length && cells.length >= keep.length) cells = keep.map(function (i) { return cells[i]; }).filter(Boolean);
      return cells.map(function (c) { return esc(cell(c.textContent)); }).join(',');
    }).join('\r\n');
  }

  function download(csv, name) {
    var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });   // BOM keeps the peso sign / accents correct in Excel
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  function add() {
    var app = document.getElementById('app');
    if (!app || typeof U === 'undefined' || !U) return;
    var wraps = app.querySelectorAll('.card .tw');
    Array.prototype.forEach.call(wraps, function (w, idx) {
      var t = w.querySelector('table');
      if (!t || t.rows.length < 3 || w.previousElementSibling && w.previousElementSibling.classList.contains('csvbar')) return;
      if (w.closest('#stmt, #m')) return;   // printable statements and pop-ups are not exported
      var bar = document.createElement('div');
      bar.className = 'csvbar nop';
      bar.style.cssText = 'display:flex;justify-content:flex-end;margin:0 0 8px';
      var b = document.createElement('button');
      b.type = 'button'; b.className = 's sm'; b.textContent = 'Export CSV';
      b.onclick = function () {
        var csv = toCSV(t);
        if (!csv) return;
        var pg = (typeof page !== 'undefined' && page) || 'table';
        download(csv, 'smartboard-' + pg + (wraps.length > 1 ? '-' + (idx + 1) : '') + '-' + today() + '.csv');
        if (typeof toast === 'function') toast('CSV downloaded');
      };
      bar.appendChild(b);
      w.before(bar);
    });
  }

  var app = document.getElementById('app');
  if (app) { new MutationObserver(add).observe(app, { childList: true, subtree: true }); add(); }
})();

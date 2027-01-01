/* The Small Works example: a made-up renovation, figures inc GST, drawn like the
   Project Cost Control screen. It runs as one continuous movement from 0 to 100.
   The budget and the final cost match the 3D house (house.js). */
(function () {
  'use strict';
  var root = document.querySelector('[data-pc]');
  if (!root) { return; }
  /* Each row is a trade, then points along the job:
     [when, adjusted budget, paid, committed but not paid, forecast, uncommitted].
     Everything between two points is filled in smoothly. Contingency is always a forecast. */
  var ROWS = [
    ['Design', [2, 14500, 0, 0, 0, 14500], [8, 14500, 0, 14300, 0, 0], [24, 14500, 14300, 0, 0, 0]],
    ['Demolition', [6, 12800, 0, 0, 0, 12800], [12, 12800, 0, 12000, 0, 0], [15, 12800, 0, 12000, 0, 0], [26, 12800, 12000, 0, 0, 0]],
    ['Structural Frame', [10, 38600, 0, 0, 0, 38600], [18, 38600, 0, 37900, 0, 0], [22, 38600, 0, 37900, 0, 0], [34, 38600, 21000, 16900, 0, 0], [39, 43450, 28000, 14750, 0, 0], [49, 43450, 42750, 0, 0, 0]],
    ['Glazing', [16, 18400, 0, 0, 0, 18400], [23, 18400, 0, 0, 18150, 0], [29, 18400, 0, 0, 18150, 0], [36, 18400, 0, 18150, 0, 0], [42, 18400, 0, 18150, 0, 0], [56, 18400, 18150, 0, 0, 0]],
    ['Roofing', [20, 17200, 0, 0, 0, 17200], [28, 17200, 0, 0, 17650, 0], [35, 17200, 0, 0, 17650, 0], [42, 17200, 0, 17650, 0, 0], [46, 17200, 0, 17650, 0, 0], [60, 17200, 17650, 0, 0, 0]],
    ['Internal Fitout', [27, 85900, 0, 0, 0, 85900], [36, 85900, 0, 39000, 0, 46300], [45, 85900, 0, 39000, 0, 46300], [57, 85900, 17000, 22000, 19400, 25000], [64, 85900, 28000, 30400, 25000, 0], [71, 85900, 43000, 40400, 0, 0], [89, 85900, 83400, 0, 0, 0]],
    ['Joinery & appliances', [34, 56300, 0, 0, 0, 56300], [44, 56300, 0, 0, 56000, 0], [55, 56300, 0, 0, 56000, 0], [60, 62500, 0, 0, 62200, 0], [68, 62500, 0, 62200, 0, 0], [71, 62500, 0, 62200, 0, 0], [91, 62500, 62200, 0, 0, 0]],
    ['Landscaping', [60, 24300, 0, 0, 0, 24300], [69, 24300, 0, 0, 24300, 0], [73, 24300, 0, 0, 24300, 0], [80, 24300, 0, 24300, 0, 0], [83, 24300, 0, 24300, 0, 0], [96, 24300, 24300, 0, 0, 0]],
    ['Contingency', [34, 22000, 0, 0, 22000, 0], [39, 17150, 0, 0, 17150, 0], [55, 17150, 0, 0, 17150, 0], [60, 10950, 0, 0, 10950, 0], [93, 10950, 0, 0, 10950, 0], [98, 10950, 0, 0, 0, 0]]
  ];
  var SECONDS = 20, FULL = 96; /* FULL is how far across the column a bar equal to its budget reaches, in % */
  var q = function (s) { return root.querySelector(s); };
  var line = function (r, t, j) {
    if (t <= r[1][0]) { return r[1][j]; }
    for (var i = 2; i < r.length; i++) {
      if (t <= r[i][0]) { return r[i - 1][j] + (r[i][j] - r[i - 1][j]) * (t - r[i - 1][0]) / (r[i][0] - r[i - 1][0]); }
    }
    return r[r.length - 1][j];
  };
  /* Averaging a few nearby moments rounds off the corners, so nothing starts or stops with a jolt. */
  var soft = function (r, t, j) { var s = 0; for (var k = -3; k <= 3; k++) { s += line(r, t + k * 0.6, j); } return s / 7; };
  var near = function (n) { return Math.round(n / 50) * 50; };
  var money = function (n) { return (n < 0 ? '-$' : '$') + Math.abs(n).toString().replace(/\B(?=(\d{3})+$)/g, ','); };
  q('[data-pc-rows]').innerHTML = [['Project totals']].concat(ROWS).map(function (r, i) {
    return '<tr' + (i ? '' : ' class="is-total"') + '><th scope="row">' + r[0].replace('&', '&amp;') + '</th><td data-l="Budget"></td><td><div class="pc__bar"><i class="is-p"></i><i class="is-c"></i><i class="is-f"></i><i class="is-u"></i></div></td><td data-l="Forecast"></td><td></td></tr>';
  }).join('');
  var rows = Array.prototype.map.call(q('[data-pc-rows]').children, function (tr) {
    var c = tr.children; return { b: c[1], bars: c[2].firstChild.children, f: c[3], v: c[4] };
  });
  var fill = q('[data-pc-fill]'), drag = q('[data-pc-drag]'), play = q('[data-pc-play]'), icon = q('[data-pc-icon]');
  var kpi = { b: q('[data-k="b"]'), f: q('[data-k="f"]'), v: q('[data-k="v"]'), p: q('[data-k="p"]') };
  var put = function (el, text) { if (el.textContent !== text) { el.textContent = text; } };
  var show = function (row, v, b, f) {
    var d = b - f;
    for (var j = 0; j < 4; j++) { row.bars[j].style.width = (v[j + 1] / v[0] * FULL) + '%'; }
    put(row.b, money(b)); put(row.f, money(f)); put(row.v, money(d));
    row.v.className = d < 0 ? 'is-over' : d > 0 ? 'is-under' : '';
  };
  var now = 0, last = 0, frame = 0;
  var draw = function (t) {
    now = t;
    var sum = [0, 0, 0, 0, 0], B = 0, F = 0, paid = 0;
    ROWS.forEach(function (r, i) {
      var v = [1, 2, 3, 4, 5].map(function (j) { return soft(r, t, j); });
      var b = near(v[0]), f = near(v[1] + v[2] + v[3] + v[4]);
      v.forEach(function (n, j) { sum[j] += n; });
      B += b; F += f; paid += near(v[1]);
      show(rows[i + 1], v, b, f);
    });
    show(rows[0], sum, B, F);
    put(kpi.b, money(B)); put(kpi.f, money(F)); put(kpi.v, money(B - F)); put(kpi.p, money(paid));
    fill.style.width = t + '%';
    drag.value = Math.round(t * 10);
    drag.setAttribute('aria-valuetext', Math.round(t) + '% complete');
  };
  var ICONS = { Play: 'M8 5v14l11-7z', Pause: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z', 'Play again': 'M12 5V1.5L7 6.5l5 5V8a5 5 0 1 1-5 5H4a8 8 0 1 0 8-8z' };
  var label = function (name) { play.setAttribute('aria-label', name); icon.setAttribute('d', ICONS[name]); };
  var stop = function () { window.cancelAnimationFrame(frame); frame = 0; label(now >= 100 ? 'Play again' : 'Play'); };
  var tick = function (ms) {
    var step = last ? Math.min(ms - last, 60) : 0; last = ms;
    draw(Math.min(100, now + step / 1000 / SECONDS * 100));
    if (now >= 100) { stop(); } else { frame = window.requestAnimationFrame(tick); }
  };
  var start = function () { if (now >= 100) { draw(0); } last = 0; label('Pause'); frame = window.requestAnimationFrame(tick); };
  play.addEventListener('click', function () { if (frame) { stop(); } else { start(); } });
  drag.addEventListener('input', function () { var t = drag.value / 10; if (frame) { stop(); } draw(t); stop(); });
  root.exampleAt = function (t) { draw(t); stop(); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  draw(still ? 55 : 0); label('Play');
  /* It plays once when it comes into view, unless the visitor has asked for less movement. */
  if (window.IntersectionObserver && !still) {
    var eye = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { eye.disconnect(); if (!frame && now === 0) { start(); } }
    }, { threshold: 0.35 });
    eye.observe(root);
  }
})();

/* The Small Works example: the made-up Banksia Street project, figures inc GST,
   drawn like the Project Cost Control screen. The stages and the amount paid at
   each one match the 3D house (house.js), so change both together. */
(function () {
  'use strict';
  var root = document.querySelector('[data-pc]');
  if (!root) { return; }
  var STAGES = [
    ['Before you start', 'Your budget is split by trade. Nothing is signed yet, so every forecast matches its budget.'],
    ['Strip out', 'The demolition is finished and paid. You have signed the carpenter, $700 under budget.'],
    ['Slab and frame', 'The floor frame was rotten. You moved $4,850 from contingency to fix it, so the final cost held. The plasterer’s price looks $450 high, and you know before you sign.'],
    ['Roof, walls and windows', 'You chose a better benchtop, $6,200 more, and contingency covered it. The tiler’s quote came in $1,900 under.'],
    ['Kitchen and bathroom', 'Most of the job is paid. The deck is the only work left to sign.'],
    ['Floors and paint', 'The deck is signed at the price you forecast. No surprises left.'],
    ['Deck and garden', 'Finished and paid. You didn’t need the last $10,950 of contingency, so the job ends $15,250 under budget.']
  ];
  /* Each row is a trade, then one entry per stage:
     [adjusted budget, paid, committed but not paid, forecast, uncommitted] */
  var P = function (b, n) { return [b, n, 0, 0, 0]; }, C = function (b, n) { return [b, 0, n, 0, 0]; };
  var F = function (b, n) { return [b, 0, 0, n, 0]; }, U = function (b) { return [b, 0, 0, 0, b]; };
  var ROWS = [
    ['Design and demolition', U(27300), P(27300, 26300)],
    ['Carpentry and steel', U(38600), C(38600, 37900), P(43450, 42750)],
    ['Windows and doors', U(18400), U(18400), C(18400, 18150), P(18400, 18150)],
    ['Plumbing and electrical', U(39600), U(39600), C(39600, 39000), [39600, 16600, 22400, 0, 0], P(39600, 39000)],
    ['Insulation and plaster', U(17200), U(17200), F(17200, 17650), P(17200, 17650)],
    ['Waterproofing and tiling', U(21300), U(21300), U(21300), C(21300, 19400), P(21300, 19400)],
    ['Kitchen and appliances', U(56300), U(56300), U(56300), [62500, 0, 53700, 8500, 0], P(62500, 62200)],
    ['Flooring and painting', U(25000), U(25000), U(25000), U(25000), C(25000, 25000), P(25000, 25000)],
    ['Deck and landscaping', U(24300), U(24300), U(24300), U(24300), F(24300, 24300), C(24300, 24300), P(24300, 24300)],
    ['Contingency', U(22000), U(22000), U(17150), U(10950), U(10950), U(10950), [10950, 0, 0, 0, 0]]
  ];
  var at = function (r, s) { return r[Math.min(s + 1, r.length - 1)]; };
  var money = function (n) { return (n < 0 ? '-$' : '$') + Math.abs(n).toString().replace(/\B(?=(\d{3})+$)/g, ','); };
  var LINE = 84; /* where the budget line sits across the bar column, in % */
  var q = function (s) { return root.querySelector(s); };
  var steps = q('[data-pc-steps]'), play = q('[data-pc-play]'), body = q('[data-pc-rows]');
  steps.innerHTML = STAGES.map(function (s, i) { return '<button type="button" data-i="' + i + '"><i></i><span>' + s[0] + '</span></button>'; }).join('');
  body.innerHTML = [['Project totals']].concat(ROWS).map(function (r, i) {
    return '<tr' + (i ? '' : ' class="is-total"') + '><th scope="row">' + r[0] + '</th><td data-l="Budget"></td><td><div class="pc__bar"><i class="is-p"></i><i class="is-c"></i><i class="is-f"></i><i class="is-u"></i></div></td><td data-l="Forecast"></td><td></td></tr>';
  }).join('');
  var trs = Array.prototype.slice.call(body.children), now = -1, timer = 0;
  var put = function (td, text) {
    if (td.textContent === text) { return; }
    var was = td.textContent; td.textContent = text;
    if (was) { td.classList.remove('is-new'); void td.offsetWidth; td.classList.add('is-new'); }
  };
  var draw = function (s) {
    now = s;
    var sum = [0, 0, 0, 0, 0];
    ROWS.forEach(function (r) { at(r, s).forEach(function (n, j) { sum[j] += n; }); });
    [sum].concat(ROWS.map(function (r) { return at(r, s); })).forEach(function (v, i) {
      var c = trs[i].children, ffc = v[1] + v[2] + v[3] + v[4], d = v[0] - ffc;
      put(c[1], money(v[0])); put(c[3], money(ffc)); put(c[4], money(d));
      c[4].classList.toggle('is-over', d < 0); c[4].classList.toggle('is-under', d > 0);
      Array.prototype.forEach.call(c[2].firstChild.children, function (b, j) { b.style.width = (v[j + 1] / v[0] * LINE) + '%'; });
    });
    var f = sum[1] + sum[2] + sum[3] + sum[4];
    q('[data-k="b"]').textContent = money(sum[0]); q('[data-k="f"]').textContent = money(f);
    q('[data-k="v"]').textContent = money(sum[0] - f); q('[data-k="p"]').textContent = money(sum[1]);
    q('[data-pc-say]').innerHTML = '<b>' + STAGES[s][0] + '.</b> ' + STAGES[s][1];
    Array.prototype.forEach.call(steps.children, function (b, i) {
      b.classList.toggle('is-done', i < s);
      if (i === s) { b.setAttribute('aria-current', 'step'); } else { b.removeAttribute('aria-current'); }
    });
  };
  var stop = function () { window.clearInterval(timer); timer = 0; play.textContent = now === STAGES.length - 1 ? 'Play again' : 'Play'; };
  var start = function () {
    if (now === STAGES.length - 1) { draw(0); }
    play.textContent = 'Pause';
    timer = window.setInterval(function () { draw(now + 1); if (now === STAGES.length - 1) { stop(); } }, 4200);
  };
  play.addEventListener('click', function () { if (timer) { stop(); } else { start(); } });
  steps.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { draw(+b.dataset.i); stop(); } });
  draw(0);
  /* It plays once when it comes into view, unless the visitor has asked for less movement. */
  if (window.IntersectionObserver && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var eye = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { eye.disconnect(); if (!timer && now === 0) { start(); } }
    }, { threshold: 0.35 });
    eye.observe(root);
  }
})();

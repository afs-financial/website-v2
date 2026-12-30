/* The Small Works example: the Banksia Street sample project. Figures ex GST. */
(function () {
  'use strict';
  var root = document.querySelector('[data-demo]');
  if (!root) { return; }
  /* trade, forecast before any event */
  var TRADES = [
    ['Kitchen joinery and stone', 36200], ['Carpentry and steel', 37900], ['Deck and landscaping', 24300], ['Plumbing', 22400],
    ['Waterproofing and tiling', 21300], ['Appliances and fixtures', 19800], ['Windows and doors', 18150], ['Insulation and plaster', 17650],
    ['Electrical', 16600], ['Design and approvals', 14300], ['Flooring', 13600], ['Site setup and demolition', 12000], ['Painting', 11400], ['Contingency', 22000]
  ];
  var CON = 13, BUDGET = 290000;
  var EVENTS = {
    rot: { t: 1, d: 4850, con: true, say: 'The rot costs $4,850. Your contingency covers it, so the final cost holds.' },
    stone: { t: 0, d: 6200, con: true, say: 'The better stone costs $6,200. You can see what it uses up before you say yes.' },
    tiler: { t: 4, d: -1900, con: false, say: 'The tiler came in $1,900 under budget. That saving shows straight away.' }
  };
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-AU'); };
  var on = {};
  var q = function (s) { return root.querySelector(s); };
  var list = q('[data-bars]');
  list.innerHTML = TRADES.map(function (t, i) { return '<li' + (i === CON ? ' class="is-con"' : '') + '><span>' + t[0] + '</span><i></i><em></em></li>'; }).join('');
  var rows = Array.prototype.slice.call(list.children);
  var draw = function (last) {
    var v = TRADES.map(function (t) { return t[1]; });
    var hot = {};
    Object.keys(EVENTS).forEach(function (k) {
      if (!on[k]) { return; }
      var e = EVENTS[k]; v[e.t] += e.d; hot[e.t] = 1; if (e.con) { v[CON] -= e.d; }
    });
    var total = v.reduce(function (a, b) { return a + b; }, 0);
    q('[data-ffc]').textContent = money(total);
    q('[data-under]').textContent = money(BUDGET - total);
    q('[data-con]').textContent = money(v[CON]);
    rows.forEach(function (r, i) {
      r.children[1].style.width = (v[i] / 45000 * 100) + '%';
      r.children[2].textContent = money(v[i]);
      r.classList.toggle('is-hot', !!hot[i]);
    });
    var n = Object.keys(on).filter(function (k) { return on[k]; }).length;
    q('[data-say]').textContent = n === 3 ? 'All three happened. You are still ' + money(BUDGET - total) + ' under budget, with ' + money(v[CON]) + ' of contingency left for the rest of the job.'
      : last && on[last] ? EVENTS[last].say : n ? 'Change undone. The forecast has gone back with it.' : 'Nothing has gone wrong yet. Press something on the list and watch the forecast.';
  };
  root.querySelectorAll('[data-ev]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-ev'); on[k] = !on[k];
      b.setAttribute('aria-pressed', on[k] ? 'true' : 'false'); draw(k);
    });
  });
  draw();
})();

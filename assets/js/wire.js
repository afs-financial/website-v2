/* The accounting connection on the Business page. Two screens, AFS and the
   customer's accounting system. Each flow runs from start to finish: a screen's
   checks tick off and a cursor presses the button, the screen shrinks into symbols,
   they travel the beam, and it opens as the next step on the other side. An invoice
   goes across, gets paid, and the payment comes back to be reconciled.
   Names and figures are made up. */
(function () {
  'use strict';
  var root = document.querySelector('[data-wire]');
  if (!root || !window.IntersectionObserver) { return; }
  var I = {
    sign: '<path d="M6 3h8l4 4v6M6 3v18h6M14 3v4h4"/><path d="M14 18l2.5 2.5L21 16"/>',
    bill: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>',
    free: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 7.600-1.700"/>',
    team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
    book: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h12M9 8h6"/>',
    office: '<path d="M4 21V5l9-2v18M13 9h7v12M2 21h20M7.5 8.5h2M7.5 12.5h2M7.5 16.5h2M16 13h1.5M16 17h1.5"/>',
    out: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10.5h18M12 16l2 2 4-4.5"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9.2C14.3 8.4 13.3 8 12 8c-1.700 0-3 .8-3 2s1.300 1.700 3 2 3 .8 3 2-1.300 2-3 2c-1.300 0-2.300-.4-3-1.200M12 6v12"/>'
  };
  /* A flow starts on one side (0 AFS, 1 accounting) and swaps side at every step.
     Step: [title, amount, two lines, button, text once done, what it sends on].
     The last step has no button and sends nothing. */
  var PAID = [['out', 'Payment Reconciliation']];
  var FLOWS = [
    [0, ['Subcontract commitment', '$186,000', [['Vendor', 'ABN matched'], ['Budget', '0332 Concrete place']], 'Approve', 'Approved', [['sign', 'Commitment']]],
      ['Commitment received', '$186,000', [['Supplier', 'Example Concrete'], ['Invoiced so far', '$0']], '', 'Recorded']],
    [0, ['Subcontract invoice', '$48,400', [['Claim 2', 'Matched to SC-014'], ['Retention, 10%', '$4,840']], 'Approve', 'Approved', [['bill', 'Invoice'], ['lock', 'Retention']]],
      ['Posted to the GL', '$48,400', [['To pay', '$43,560'], ['Retention held', '$4,840']], 'Pay', 'Paid', PAID],
      ['Payment reconciled', '$43,560', [['Claim 2', 'Paid'], ['Retention held', '$4,840']], '', 'Reconciled']],
    [0, ['Supplier invoice', '$7,260', [['Example Timber', 'Matched to PO-031'], ['Price', 'As ordered']], 'Approve', 'Approved', [['box', 'Invoice']]],
      ['Posted to the GL', '$7,260', [['Supplier', 'Example Timber'], ['To pay', '$7,260']], 'Pay', 'Paid', PAID],
      ['Payment reconciled', '$7,260', [['Order PO-031', 'Paid'], ['Left to pay', '$0']], '', 'Reconciled']],
    [0, ['Retention release', '$4,650', [['Practical completion', 'Reached'], ['Release half', 'of $9,300 held']], 'Approve', 'Approved', [['free', 'Retention Release']]],
      ['Retention to pay', '$4,650', [['Supplier', 'Example Concrete'], ['Account', 'Retention payable']], 'Pay', 'Paid', PAID],
      ['Payment reconciled', '$4,650', [['Retention released', '$4,650'], ['Still held', '$4,650']], '', 'Reconciled']],
    [0, ['Customer claim 3', '$112,000', [['Progress claim', 'Banksia Street'], ['Due', '30 days']], 'Approve', 'Approved', [['coin', 'Customer Claim']]],
      ['Forecast income', '$112,000', [['Customer claim 3', 'INV-203'], ['Payment', 'In the bank']], 'Mark as paid', 'Paid', PAID],
      ['Payment reconciled', '$112,000', [['Customer claim 3', 'Paid'], ['Still owed', '$0']], '', 'Reconciled']],
    [1, ['Pay run', '$18,400', [['Site wages', '4 people'], ['Coded to', '2 projects']], 'Post', 'Posted', [['team', 'Payroll Cost Journal']]],
      ['Payroll cost journal', '$18,400', [['Banksia Street', '$11,200'], ['Wattle Lane', '$7,200']], '', 'Costs updated']],
    [1, ['Site fuel card', '$620', [['Receipt', 'Attached'], ['GST', '$56.36']], 'Post', 'Posted', [['book', 'GL Expense']]],
      ['GL expense', '$563.64', [['Project', 'Banksia Street'], ['Cost code', '0110 Preliminaries']], '', 'Costs updated']],
    [1, ['Office overheads', '$9,850', [['Rent', '$5,200'], ['Insurance and software', '$4,650']], 'Post', 'Posted', [['office', 'Overhead Costs']]],
      ['Overhead costs', '$9,850', [['Company cashflow', 'Updated'], ['Project costs', 'No change']], '', 'Recorded']]
  ];
  /* seconds into a step, counted from when its screen is open */
  var T = { rows: [0.45, 0.85], move: 1, hit: 1.8, shrink: 2.6, fly: 3.1, open: 4.2, next: 4.7, done: 1.2, hold: 2.5, end: 2.9 }, SHOW = 0.4;
  var starts = [], total = 0;
  FLOWS.forEach(function (f) { starts.push(total); total += SHOW + (f.length - 2) * T.next + T.end; });
  var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var part = function (t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); };
  var mix = function (a, b, k) { return a + (b - a) * k; };
  var stage = root.querySelector('[data-wire-stage]');
  var add = function (cls, html) { var d = document.createElement('div'); d.className = cls; d.innerHTML = html; stage.appendChild(d); return d; };
  var beams = [add('beam beam--out', '<i></i>'), add('beam beam--in', '<i></i>')];
  var inner = '<div class="pkt__trail"></div><div class="pkt__shell"></div><svg class="pkt__ico" viewBox="0 0 24 24"></svg><em></em>';
  var two = add('pkt pkt--two', inner), one = add('pkt', inner + '<div class="scr"></div><div class="scr"></div>');
  var bits = function (p) { return { el: p, trail: p.children[0], shell: p.children[1], ico: p.children[2], tag: p.children[3] }; };
  var P1 = bits(one), P2 = bits(two), src = one.children[4], dst = one.children[5];
  var slots = root.querySelectorAll('[data-wire-slot]');
  var S, beamAt, tall = false, orbSize = 60;
  var measure = function () {
    var base = stage.getBoundingClientRect();
    S = Array.prototype.map.call(slots, function (el) { var r = el.getBoundingClientRect(); return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2, w: r.width, h: r.height }; });
    var a = S[0], b = S[1];
    tall = b.y - a.y > a.h / 2; orbSize = tall ? 50 : 60; root.classList.toggle('is-tall', tall);
    beamAt = [-1, 1].map(function (side, i) {
      var st = beams[i].style, at;
      if (tall) { at = a.x + side * a.w * 0.22; st.left = at + 'px'; st.top = a.y + a.h / 2 + 'px'; st.width = '0px'; st.height = b.y - b.h / 2 - a.y - a.h / 2 + 'px'; }
      else { at = a.y + side * 36; st.top = at + 'px'; st.left = a.x + a.w / 2 + 'px'; st.height = '0px'; st.width = b.x - b.w / 2 - a.x - a.w / 2 + 'px'; }
      return at;
    });
    [src, dst].forEach(function (e) { e.style.width = a.w + 'px'; e.style.height = a.h + 'px'; });
  };
  var screen = function (s) {
    return '<h5>' + s[0] + '<b>' + s[1] + '</b></h5><ul>' + s[2].map(function (r) { return '<li><i></i><b>' + r[0] + '</b><span>' + r[1] + '</span></li>'; }).join('') + '</ul><div class="scr__foot"><strong>' + s[4] + '</strong>' + (s[3] ? '<button type="button" tabindex="-1">' + s[3] + '</button>' : '') + '</div>' + (s[3] ? '<svg class="scr__cur" viewBox="0 0 24 24"><path d="M5 2l14 11.500-6.300.700 3.600 7-2.900 1.400-3.500-7.100L5 20z"/></svg>' : '');
  };
  var now = '', flags = '';
  var load = function (n, k, d) {
    var s = FLOWS[n][k + 1], z = FLOWS[n][k + 2], sends = s[5] || [];
    src.innerHTML = screen(s); dst.innerHTML = z ? screen(z) : ''; flags = '';
    [P1, P2].forEach(function (p, i) {
      p.el.className = 'pkt' + (i ? ' pkt--two' : '') + (d ? ' pkt--in' : ' pkt--out');
      if (sends[i]) { p.ico.innerHTML = I[sends[i][0]]; p.tag.textContent = sends[i][1]; }
    });
    two.hidden = !sends[1];
  };
  var place = function (p, x, y, w, h, orb, go) {
    var mid = Math.sin(Math.PI * go);
    p.el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    p.shell.style.width = w + 'px'; p.shell.style.height = h + 'px'; p.shell.style.borderRadius = mix(12, orbSize / 2, orb) + 'px'; p.shell.style.setProperty('--orb', orb);
    p.ico.style.opacity = part(orb, 0.35, 0.8); p.ico.style.width = p.ico.style.height = orbSize * 0.52 + 'px';
    p.ico.style.transform = 'translate(-50%,-50%) scale(' + mix(2, 1, orb) + ')';
    p.tag.style.opacity = Math.max(0, mid * 1.8 - 0.4); p.trail.style.opacity = mid;
    p.trail.style.setProperty('--len', (tall ? 70 : 150) * mid + 'px');
    return mid;
  };
  var draw = function (clock) {
    clock %= total;
    var n = FLOWS.length - 1; while (starts[n] > clock) { n -= 1; }
    var f = FLOWS[n], steps = f.length - 1, run = clock - starts[n] - SHOW;
    var k = Math.max(0, Math.min(steps - 1, Math.floor(run / T.next))), t = run - k * T.next, final = k === steps - 1;
    var side = (f[0] + k) % 2, d = final ? (side + 1) % 2 : side, A = S[side], B = S[1 - side];
    if (now !== n + '.' + k) { now = n + '.' + k; load(n, k, d); }
    var on = T.rows.filter(function (r) { return t >= r; }).length, hit = t >= (final ? T.done : T.hit), g = on + (t >= T.move ? 'm' : '') + (hit ? 'h' : '');
    if (g !== flags) {
      flags = g;
      Array.prototype.forEach.call(src.querySelectorAll('li'), function (li, i) { li.classList.toggle('is-on', i < on); });
      src.classList.toggle('is-move', t >= T.move); src.classList.toggle('is-hit', hit);
    }
    var out = final ? 0 : ease(part(t, T.shrink, T.fly)), back = final ? 0 : ease(part(t, T.open, T.next)), there = !final && t >= T.open;
    var orb = there ? 1 - back : out, go = final ? 0 : ease(part(t, T.fly - 0.1, T.open + 0.05)), here = there ? B : A;
    var x = tall ? mix(here.x, beamAt[d], orb) : mix(A.x, B.x, go), y = tall ? mix(A.y, B.y, go) : mix(here.y, beamAt[d], orb);
    var w = mix(here.w, orbSize, orb), txt = Math.max(0, 1 - orb * 2.2);
    one.style.opacity = Math.min(k ? 1 : part(run, -SHOW, 0), final ? 1 - part(t, T.hold, T.end) : 1);
    var mid = place(P1, x, y, w, mix(here.h, orbSize, orb), orb, go);
    src.style.opacity = there ? 0 : txt; dst.style.opacity = there ? txt : 0;
    src.style.transform = dst.style.transform = 'translate(-50%,-50%) scale(' + w / here.w + ')';
    if (!two.hidden) {
      /* the second symbol splits off the first and follows it in, under the new screen */
      var late = ease(part(t, T.fly + 0.2, T.open + 0.4));
      two.style.opacity = t < T.fly - 0.1 ? 0 : 1 - part(t, T.open + 0.3, T.next);
      place(P2, tall ? beamAt[d] : mix(A.x, B.x, late), tall ? mix(A.y, B.y, late) : beamAt[d], orbSize, orbSize, 1, late);
    }
    beams[d].style.setProperty('--on', mid); beams[1 - d].style.setProperty('--on', 0);
  };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clock = still ? 2 : 0, frame = 0, last = 0, seen = false, held = still;
  var tick = function (ms) { clock += last ? Math.min(ms - last, 60) / 1000 : 0; last = ms; draw(clock); frame = window.requestAnimationFrame(tick); };
  var sync = function () {
    if (seen && !S) { measure(); draw(clock); }
    var run = seen && !held;
    if (run && !frame) { last = 0; measure(); frame = window.requestAnimationFrame(tick); }
    if (!run && frame) { window.cancelAnimationFrame(frame); frame = 0; }
  };
  var btn = root.querySelector('[data-wire-pause]');
  var label = function () { btn.setAttribute('aria-label', held ? 'Play the animation' : 'Pause the animation'); btn.firstElementChild.innerHTML = held ? '<path d="M8 5v14l11-7z"/>' : '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>'; };
  btn.hidden = false; label();
  btn.addEventListener('click', function () { held = !held; label(); sync(); });
  root.classList.add('is-live');
  root.wireStarts = starts;
  root.wireAt = function (t) { held = true; label(); sync(); measure(); clock = t; draw(t); };
  window.addEventListener('resize', function () { if (S && root.offsetWidth) { measure(); draw(clock); } });
  new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; sync(); }, { threshold: 0.1 }).observe(root);
})();

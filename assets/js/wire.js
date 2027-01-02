/* The accounting connection on the Business page. Two screens, AFS and the
   customer's accounting system. One of them does something: its checks tick off
   and a cursor presses the button. That screen shrinks into a symbol, travels the
   beam and opens as the result in the other one. Then the next item starts.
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
    team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
    book: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h12M9 8h6"/>',
    office: '<path d="M4 21V5l9-2v18M13 9h7v12M2 21h20M7.5 8.5h2M7.5 12.5h2M7.5 16.5h2M16 13h1.5M16 17h1.5"/>',
    out: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10.5h18M12 16l2 2 4-4.5"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9.2C14.3 8.4 13.3 8 12 8c-1.700 0-3 .8-3 2s1.300 1.700 3 2 3 .8 3 2-1.300 2-3 2c-1.300 0-2.300-.4-3-1.200M12 6v12"/>'
  };
  /* direction, symbol, name in the list, then the screen it starts on
     [title, who, amount, three checks, button, button once pressed] and the screen it
     becomes at the other end [title, three lines] */
  var ITEMS = [
    ['out', 'sign', 'Commitments', ['Subcontract commitment', 'Example Concrete Pty Ltd', '$186,000', [['Vendor confirmed', 'ABN matched'], ['Budget checked', '0332 Concrete place'], ['Forecast updated', '$4,000 gain']], 'Approve', 'Approved'], ['Commitment recorded', [['Supplier', 'Example Concrete'], ['Order value', '$186,000'], ['Status', 'Open']]]],
    ['in', 'team', 'Payroll Cost Journals', ['Pay run', 'Site wages', '$18,400', [['Hours loaded', '4 people'], ['Coded to jobs', '2 projects'], ['Journal ready', 'Wages']], 'Post', 'Posted'], ['Payroll cost journal', [['Banksia Street', '$11,200'], ['Wattle Lane', '$7,200'], ['Labour cost', 'Updated']]]],
    ['out', 'bill', 'Subcontract Invoices', ['Subcontract invoice', 'Example Concrete, claim 2', '$48,400', [['Matched', 'Subcontract SC-014'], ['Within contract', '26% claimed'], ['Retention', '$4,840 held']], 'Approve', 'Approved'], ['Bill created', [['Supplier', 'Example Concrete'], ['To pay', '$43,560'], ['Retention', '$4,840']]]],
    ['in', 'book', 'GL Expenses', ['Expense', 'Site fuel card', '$620', [['Receipt', 'Attached'], ['Coded', 'Site running costs'], ['GST checked', '$56.36']], 'Post', 'Posted'], ['GL expense', [['Project', 'Banksia Street'], ['Cost code', '0110 Preliminaries'], ['Actual cost', '+$563.64']]]],
    ['out', 'box', 'Supplier Invoices', ['Supplier invoice', 'Example Timber Supplies', '$7,260', [['Matched', 'Order PO-031'], ['Price checked', 'As ordered'], ['Delivery', 'Confirmed']], 'Approve', 'Approved'], ['Bill created', [['Supplier', 'Example Timber'], ['To pay', '$7,260'], ['Status', 'Ready to pay']]]],
    ['in', 'office', 'Overhead Costs', ['Monthly overheads', 'Office', '$9,850', [['Rent', '$5,200'], ['Insurance', '$3,100'], ['Software', '$1,550']], 'Post', 'Posted'], ['Overhead costs', [['This month', '$9,850'], ['Company cashflow', 'Updated'], ['Project costs', 'No change']]]],
    ['out', 'lock', 'Retention', ['Retention', 'Example Concrete, claim 2', '$4,840', [['Rate', '10% of the claim'], ['Register', 'Updated'], ['Release', 'At completion']], 'Approve', 'Approved'], ['Retention posted', [['Account', 'Retention payable'], ['Amount', '$4,840'], ['Status', 'Held']]]],
    ['in', 'out', 'AP Reconciliation', ['Supplier payment', 'Example Concrete Pty Ltd', '$43,560', [['Paid', 'Bank file sent'], ['Bill matched', 'Claim 2'], ['Bank', 'Cleared']], 'Reconcile', 'Reconciled'], ['AP reconciliation', [['Claim 2', 'Paid'], ['Paid', '$43,560'], ['Left to pay', '$0']]]],
    ['in', 'coin', 'AR Reconciliation', ['Payment received', 'Customer claim 3', '$112,000', [['Received', 'In the bank'], ['Matched', 'Invoice INV-203'], ['Balance', 'Nothing owing']], 'Reconcile', 'Reconciled'], ['AR reconciliation', [['Claim 3', 'Paid'], ['Received', '$112,000'], ['Still owed', '$0']]]]
  ];
  /* seconds into an item */
  var T = { show: 0.4, rows: [0.75, 1.15, 1.55], move: 1.6, hit: 2.4, shrink: 3.7, fly: 4.3, open: 5.5, opened: 6.05, hold: 7.9, end: 8.3 };
  var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var part = function (t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); };
  var mix = function (a, b, k) { return a + (b - a) * k; };
  var stage = root.querySelector('[data-wire-stage]');
  var add = function (cls, html) { var d = document.createElement('div'); d.className = cls; d.innerHTML = html; stage.appendChild(d); return d; };
  var beams = { out: add('beam beam--out', '<i></i><span>AFS sends</span>'), in: add('beam beam--in', '<i></i><span>AFS receives</span>') };
  var pkt = add('pkt', '<div class="pkt__trail"></div><div class="pkt__shell"></div><div class="scr"></div><div class="scr scr--end"></div><svg class="pkt__ico" viewBox="0 0 24 24"></svg><em></em>');
  var trail = pkt.children[0], shell = pkt.children[1], src = pkt.children[2], dst = pkt.children[3], ico = pkt.children[4], tag = pkt.children[5];
  var slots = root.querySelectorAll('[data-wire-slot]'), boxes = root.querySelectorAll('[data-wire-box]');
  var S, beamAt, tall = false, orbSize = 76;
  var measure = function () {
    var base = stage.getBoundingClientRect();
    var rel = function (el) { var r = el.getBoundingClientRect(); return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2, w: r.width, h: r.height }; };
    S = [rel(slots[0]), rel(slots[1])];
    var a = rel(boxes[0]), b = rel(boxes[1]);
    tall = b.y - a.y > a.h / 2; orbSize = tall ? 62 : 76; root.classList.toggle('is-tall', tall);
    beamAt = {};
    ['out', 'in'].forEach(function (d, i) {
      var st = beams[d].style, side = i ? 1 : -1;
      if (tall) { beamAt[d] = a.x + side * a.w * 0.22; st.left = beamAt[d] + 'px'; st.top = a.y + a.h / 2 + 'px'; st.width = '0px'; st.height = b.y - b.h / 2 - a.y - a.h / 2 + 'px'; }
      else { beamAt[d] = a.y + side * 68; st.top = beamAt[d] + 'px'; st.left = a.x + a.w / 2 + 'px'; st.height = '0px'; st.width = b.x - b.w / 2 - a.x - a.w / 2 + 'px'; }
    });
    [src, dst].forEach(function (e, i) { e.style.width = S[0].w + 'px'; e.style.height = S[0].h + 'px'; });
  };
  var line = function (r) { return '<li><i></i><b>' + r[0] + '</b><span>' + r[1] + '</span></li>'; };
  var now = -1, flags = '';
  var load = function (n) {
    now = n; flags = '';
    var m = ITEMS[n], a = m[3], z = m[4];
    pkt.className = 'pkt pkt--' + m[0];
    src.innerHTML = '<h5>' + (m[0] === 'out' ? '<u>AI</u>' : '') + a[0] + '<em><i></i><i></i><i></i></em></h5><p><span>' + a[1] + '</span><b>' + a[2] + '</b></p><ul><li class="scr__head"><b>' + (m[0] === 'out' ? 'Prepared for review' : 'Ready to ' + a[4]) + '</b><span>0 of 3 ready</span></li>' + a[3].map(function (r) { return '<li><i></i><b>' + r[0] + '</b><span>' + r[1] + '</span><q>' + a[5] + '</q></li>'; }).join('') + '</ul><div class="scr__foot"><button type="button" tabindex="-1">' + a[4] + '</button></div><div class="scr__ok">' + a[5] + '. Sending to ' + (m[0] === 'out' ? 'accounting' : 'AFS') + '.</div><svg class="scr__cur" viewBox="0 0 24 24"><path d="M5 2l14 11.500-6.300.700 3.600 7-2.900 1.400-3.500-7.100L5 20z"/></svg>';
    dst.innerHTML = '<h5><s></s>' + z[0] + '</h5><ul>' + z[1].map(line).join('') + '</ul>';
    ico.innerHTML = I[m[1]]; tag.textContent = m[2];
    chips.forEach(function (c, i) { if (i === n) { c.setAttribute('aria-current', 'true'); } else { c.removeAttribute('aria-current'); } });
  };
  var draw = function (clock) {
    var n = Math.floor(clock / T.end) % ITEMS.length, t = clock % T.end;
    if (n !== now) { load(n); }
    var d = ITEMS[n][0], A = S[d === 'out' ? 0 : 1], B = S[d === 'out' ? 1 : 0];
    var f = T.rows.filter(function (r) { return t >= r; }).length + (t >= T.move ? 'm' : '') + (t >= T.hit ? 'h' : '');
    if (f !== flags) {
      flags = f;
      var on = 0;
      Array.prototype.forEach.call(src.querySelectorAll('li:not(.scr__head)'), function (li, i) { var y = t >= T.rows[i]; on += y; li.classList.toggle('is-on', y); });
      src.querySelector('.scr__head span').textContent = on + ' of 3 ready';
      Array.prototype.forEach.call(src.querySelectorAll('h5 em i'), function (e, i) { e.className = (i === 0 || (i === 1 && on === 3) || t >= T.hit) ? 'is-lit' : ''; });
      src.classList.toggle('is-move', t >= T.move); src.classList.toggle('is-hit', t >= T.hit);
    }
    var out = ease(part(t, T.shrink, T.fly)), back = ease(part(t, T.open, T.opened)), orb = t < T.open ? out : 1 - back;
    var go = ease(part(t, T.fly - 0.1, T.open + 0.05)), here = t < T.open ? A : B;
    var x = mix(A.x, B.x, go), y = mix(A.y, B.y, go);
    if (tall) { x = mix(here.x, beamAt[d], orb); } else { y = mix(here.y, beamAt[d], orb); }
    var w = mix(here.w, orbSize, orb), h = mix(here.h, orbSize, orb);
    var vis = Math.min(part(t, 0, T.show), 1 - part(t, T.hold, T.end));
    pkt.style.opacity = vis;
    pkt.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    shell.style.width = w + 'px'; shell.style.height = h + 'px'; shell.style.borderRadius = mix(12, orbSize / 2, orb) + 'px'; shell.style.setProperty('--orb', orb);
    var k = w / here.w, txt = Math.max(0, 1 - orb * 2.2);
    src.style.opacity = t < T.open ? txt : 0; dst.style.opacity = t < T.open ? 0 : txt;
    src.style.transform = dst.style.transform = 'translate(-50%,-50%) scale(' + k + ')';
    ico.style.opacity = part(orb, 0.35, 0.8); ico.style.width = ico.style.height = orbSize * 0.52 + 'px';
    ico.style.transform = 'translate(-50%,-50%) scale(' + mix(2.2, 1, orb) + ')';
    var mid = Math.sin(Math.PI * go);
    tag.style.opacity = Math.max(0, mid * 1.8 - 0.4); trail.style.opacity = mid;
    trail.style.setProperty('--len', (tall ? 90 : 190) * mid + 'px');
    root.classList.toggle('is-flying', mid > 0.15);
    beams[d].style.setProperty('--on', mid); beams[d === 'out' ? 'in' : 'out'].style.setProperty('--on', 0);
    boxes[0].classList.toggle('is-idle', d === 'out' ? t > T.shrink : t < T.open);
    boxes[1].classList.toggle('is-idle', d === 'in' ? t > T.shrink : t < T.open);
  };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clock = still ? 3.2 : 0, frame = 0, last = 0, seen = false, held = still;
  var tick = function (ms) { clock += last ? Math.min(ms - last, 60) / 1000 : 0; last = ms; draw(clock); frame = window.requestAnimationFrame(tick); };
  var sync = function () {
    if (seen && !S) { measure(); draw(clock); }
    var run = seen && !held;
    if (run && !frame) { last = 0; measure(); frame = window.requestAnimationFrame(tick); }
    if (!run && frame) { window.cancelAnimationFrame(frame); frame = 0; }
  };
  var btn = root.querySelector('[data-wire-pause]');
  var label = function () { btn.setAttribute('aria-label', held ? 'Play the animation' : 'Pause the animation'); btn.firstElementChild.innerHTML = held ? '<path d="M8 5v14l11-7z"/>' : '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>'; };
  /* each name in the list becomes a button that jumps to that item */
  var chips = ITEMS.map(function (m, i) {
    var li = Array.prototype.filter.call(root.querySelectorAll('.wire__list li'), function (e) { return e.textContent === m[2]; })[0];
    var b = document.createElement('button'); b.type = 'button'; b.textContent = m[2]; li.textContent = ''; li.appendChild(b);
    b.addEventListener('click', function () { clock = i * T.end + (held ? 3.2 : 0); if (!S) { measure(); } draw(clock); });
    return b;
  });
  btn.hidden = false; label();
  btn.addEventListener('click', function () { held = !held; label(); sync(); });
  root.classList.add('is-live');
  root.wireAt = function (t) { held = true; label(); sync(); measure(); clock = t; draw(t); };
  window.addEventListener('resize', function () { if (S && root.offsetWidth) { measure(); draw(clock); } });
  new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; sync(); }, { threshold: 0.1 }).observe(root);
})();

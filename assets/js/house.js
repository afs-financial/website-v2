/* The Small Works house: a renovation that builds itself, stage by stage.
   three.min.js (MIT licence) draws it. Everything below is plain code to edit.
   Costs are the made-up Banksia Street project, excluding GST. */
(function () {
  'use strict';
  var box = document.querySelector('[data-house]');
  if (!box) { return; }

  /* name, starts at (seconds), cost so far when it finishes */
  var STAGES = [
    ['Before you start', 0, 0],
    ['Strip out', 1.2, 26300],
    ['Slab and frame', 3.6, 69050],
    ['Roof, walls and windows', 7, 121450],
    ['Kitchen and bathroom', 10.4, 225450],
    ['Floors and paint', 13, 250450],
    ['Deck and garden', 15, 274750]
  ];
  var END = 18.4, FORECAST = 285700, FINAL = 274750;

  var el = function (s) { return box.querySelector(s); };
  var money = function (n) { return '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, ','); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = el('canvas'), ui = { stage: el('[data-h-stage]'), cost: el('[data-h-cost]'), ffc: el('[data-h-ffc]'), bar: el('[data-h-bar]'), note: el('[data-h-note]'), again: el('[data-h-again]') };

  var readout = function (T) {
    var k = 0, i;
    for (i = 0; i < STAGES.length; i++) { if (T >= STAGES[i][1]) { k = i; } }
    var from = k ? STAGES[k - 1][2] : 0, end = k + 1 < STAGES.length ? STAGES[k + 1][1] : END - 0.6;
    var p = k ? Math.min(1, (T - STAGES[k][1]) / (end - STAGES[k][1])) : 0, done = T >= END;
    var cost = from + (STAGES[k][2] - from) * p, name = done ? 'Finished' : STAGES[k][0];
    if (ui.stage.textContent !== name) { ui.stage.textContent = name; }
    ui.cost.textContent = money(cost);
    ui.ffc.textContent = money(done ? FINAL : FORECAST);
    ui.bar.style.width = (cost / 290000 * 100) + '%';
    ui.note.textContent = done ? 'Balanced. $15,250 under budget.' : 'Budget $290,000';
    box.classList.toggle('is-done', done);
  };

  var fail = function () { box.classList.add('is-flat'); readout(END); };
  var G = window.THREE, renderer;
  if (!G) { fail(); return; }
  try { renderer = new G.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true }); } catch (e) { fail(); return; }
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = G.PCFSoftShadowMap;
  renderer.outputColorSpace = G.SRGBColorSpace;

  var scene = new G.Scene(), cam = new G.PerspectiveCamera(24, 1, 1, 120), house = new G.Group();
  scene.add(house);
  scene.add(new G.HemisphereLight(0xe6f1ff, 0x4a6a5a, 2));
  var sun = new G.DirectionalLight(0xfff1dc, 3); sun.position.set(9, 15, 11); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5;
  ['left', 'bottom'].forEach(function (s) { sun.shadow.camera[s] = -10; }); ['right', 'top'].forEach(function (s) { sun.shadow.camera[s] = 10; });
  sun.shadow.camera.far = 45; scene.add(sun);

  /* ---- materials ---- */
  var lines = function (n, dark) {
    var c = document.createElement('canvas'); c.width = 8; c.height = 128; var x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 8, 128); x.fillStyle = dark; for (var i = 0; i < n; i++) { x.fillRect(0, i * 128 / n, 8, 128 / n * 0.16); }
    var t = new G.CanvasTexture(c); t.wrapS = t.wrapT = G.RepeatWrapping; t.colorSpace = G.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  var mat = function (c, o) { var m = new G.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o || {})); return m; };
  var boards = lines(5, '#cfd6de');
  var M = {
    grass: mat(0x79b58a), soil: mat(0x35516b), path: mat(0xc9d3dd), conc: mat(0xc3ccd6), timber: mat(0xe0b07a), deck: mat(0xb98253),
    wall: mat(0xffffff, { map: boards }), wallNew: mat(0xffffff, { map: boards }), trim: mat(0xffffff), roofOld: mat(0xa06a55, { roughness: 0.7 }), roofNew: mat(0x2f4866, { roughness: 0.55, metalness: 0.25 }),
    glass: mat(0x8fc4ee, { transparent: true, opacity: 0.34, roughness: 0.08, metalness: 0.1 }), glassMain: mat(0x37587a, { roughness: 0.15, metalness: 0.2, emissive: 0xffb45a, emissiveIntensity: 0 }),
    frame: mat(0x22364d), door: mat(0xd06a4c), cab: mat(0x2e6fbd), stone: mat(0xf7f8fa), leaf: mat(0x4f9a6c, { flatShading: true }), leaf2: mat(0x68b483, { flatShading: true }), trunk: mat(0x8a6446),
    skip: mat(0x2e7dd9), rubble: mat(0xb39a86, { flatShading: true }), floor: mat(0xd9b48a), inner: mat(0xf3efe8), lamp: mat(0xffe2ae, { emissive: 0xffc46b, emissiveIntensity: 0 }), tank: mat(0xb9c4cf, { roughness: 0.5, metalness: 0.3 })
  };

  /* ---- building blocks. Each part has a start time and a way of arriving ---- */
  var parts = [];
  var add = function (g, m, x, y, z, how) {
    var o = new G.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !m.transparent; o.receiveShadow = true; house.add(o); if (how) { arrive(o, how); } return o;
  };
  /* how: at, for, y (drop from), x, z, grow ('y' or 'all'), until (leaves) */
  var arrive = function (o, how) { o.userData.tag = how.until !== undefined ? 'demo' : 'new'; parts.push({ o: o, h: how, p: o.position.clone(), s: o.scale.clone(), r: o.rotation.clone() }); return o; };
  var B = function (w, h, d) { return new G.BoxGeometry(w, h, d); };
  var block = function (w, h, d, m, x, y, z, how) { return add(B(w, h, d), m, x, y + h / 2, z, how); };
  /* a wall drawn flat, with holes, then stood up. holes: [left, bottom, width, height] */
  var wall = function (pts, holes, m, how, place) {
    var s = new G.Shape(); pts.forEach(function (p, i) { if (i) { s.lineTo(p[0], p[1]); } else { s.moveTo(p[0], p[1]); } });
    holes.forEach(function (h) { var q = new G.Path(); q.moveTo(h[0], h[1]); q.lineTo(h[0], h[1] + h[3]); q.lineTo(h[0] + h[2], h[1] + h[3]); q.lineTo(h[0] + h[2], h[1]); q.closePath(); s.holes.push(q); });
    var o = new G.Mesh(new G.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }), m); o.castShadow = o.receiveShadow = true;
    place(o); house.add(o); if (how) { arrive(o, how); } return o;
  };
  var rect = function (w, h, h2) { return [[0, 0], [w, 0], [w, h2 === undefined ? h : h2], [0, h]]; };
  var windowAt = function (axis, u, y, face, w, h, how, glass) {
    var g = new G.Group(), t = 0.09, a = function (bw, bh, bu, by, m, d) { var o = new G.Mesh(B(bw, bh, d || 0.1), m); o.position.set(bu, by, 0); o.castShadow = m !== M.glass; g.add(o); };
    a(w, h, 0, 0, glass || M.glassMain, 0.04); a(w + t * 2, t, 0, h / 2 + t / 2, M.trim, 0.2); a(w + t * 3, t, 0, -h / 2 - t / 2, M.trim, 0.26); a(t, h, -w / 2 - t / 2, 0, M.trim, 0.2); a(t, h, w / 2 + t / 2, 0, M.trim, 0.2); a(0.05, h, 0, 0, M.trim);
    if (axis === 'x') { g.rotation.y = Math.PI / 2; g.position.set(face, y, u); } else { g.position.set(u, y, face); }
    house.add(g); if (how) { arrive(g, how); } return g;
  };
  var tree = function (x, z, k, m, how) {
    var g = new G.Group(), t = new G.Mesh(new G.CylinderGeometry(0.08, 0.11, 1, 6), M.trunk); t.position.y = 0.5; g.add(t);
    [[0, 1.45, 0, 0.72], [0.35, 1.15, 0.15, 0.45], [-0.32, 1.2, -0.12, 0.48]].forEach(function (b) { var o = new G.Mesh(new G.IcosahedronGeometry(b[3], 1), m); o.position.set(b[0], b[1], b[2]); g.add(o); });
    g.children.forEach(function (o) { o.castShadow = true; }); g.scale.setScalar(k); g.position.set(x, 0, z); house.add(g); if (how) { arrive(g, how); } return g;
  };

  /* ---- the block of land ---- */
  block(12.4, 0.24, 9.2, M.grass, 0.7, -0.24, 0.3); block(12.4, 0.36, 9.2, M.soil, 0.7, -0.6, 0.3);
  block(1.1, 0.05, 1.4, M.path, -2.95, 0, 4.2); tree(-4.95, 3.9, 0.8, M.leaf2);

  /* ---- the house that is already there: x -4.4 to 0, z -3.4 to 2.6, ridge runs front to back ---- */
  var W = 4.4, H = 2.7, R = 1.55, X0 = -4.4, Z0 = -3.4, Z1 = 2.6, base = 0.3;
  block(W - 0.1, base, Z1 - Z0 - 0.1, M.conc, X0 + W / 2, 0, (Z0 + Z1) / 2);
  var gable = [[0, 0], [W, 0], [W, H], [W / 2, H + R], [0, H]];
  wall(gable, [], M.wall, null, function (o) { o.position.set(X0, base, Z1 - 0.12); });
  wall(gable, [], M.wall, null, function (o) { o.position.set(X0, base, Z0); });
  wall(rect(Z1 - Z0, H), [], M.wall, null, function (o) { o.rotation.y = Math.PI / 2; o.position.set(-0.12, base, Z1); });
  wall(rect(Z1 - Z0, H), [], M.wall, null, function (o) { o.rotation.y = Math.PI / 2; o.position.set(X0, base, Z1); });
  windowAt('z', -1.15, base + 1.5, Z1 + 0.02, 1.15, 1.25);
  windowAt('z', X0 + W / 2, base + H + 0.55, Z1 + 0.02, 0.5, 0.5);
  windowAt('x', 1.75, base + 1.5, 0.02, 0.8, 1.15);
  block(0.95, 2.1, 0.1, M.door, -3.05, base, Z1 + 0.03); block(1.2, 0.1, 0.16, M.trim, -3.05, base + 2.1, Z1 + 0.04);
  block(1.7, 0.17, 0.9, M.conc, -2.95, 0, Z1 + 0.45); block(1.3, 0.3, 0.45, M.conc, -2.95, 0, Z1 + 0.25);
  var slope = Math.atan2(R, W / 2), run = Math.hypot(R, W / 2) + 0.42, roofs = [];
  [-1, 1].forEach(function (s) {
    var o = add(B(run, 0.12, Z1 - Z0 + 0.7), M.roofOld, X0 + W / 2 + s * Math.cos(slope) * run / 2, base + H + R + 0.1 - Math.sin(slope) * run / 2, (Z0 + Z1) / 2); o.rotation.z = -s * slope; roofs.push(o);
    for (var i = 0; i < 11; i++) { var r = new G.Mesh(B(run, 0.05, 0.05), M.roofOld); r.position.set(0, 0.075, -3.1 + i * 0.62); r.castShadow = true; o.add(r); }
  });
  block(0.5, 1.1, 0.5, M.conc, -3.3, base + H + 0.7, -1.9);

  /* ---- 1. strip out: the old lean-to comes off, a skip comes and goes ---- */
  var t1 = STAGES[1][1];
  block(2.5, 2, 3.2, M.wall, 1.27, 0.1, -1.2, { until: t1 + 0.7, gone: 0.9, grow: 'y' });
  var lean = block(2.9, 0.1, 3.6, M.roofOld, 1.3, 2.2, -1.2, { until: t1 + 0.1, gone: 0.8, lift: 3.2, spin: 0.9 }); lean.rotation.z = -0.1; parts[parts.length - 1].r = lean.rotation.clone();
  var skip = new G.Group(); [[1.9, 0.75, 0.07, 0, 0.42, 0.52], [1.9, 0.75, 0.07, 0, 0.42, -0.52], [0.07, 0.75, 1.1, 0.95, 0.42, 0], [0.07, 0.75, 1.1, -0.95, 0.42, 0], [1.9, 0.07, 1.1, 0, 0.08, 0]].forEach(function (b) { var o = new G.Mesh(B(b[0], b[1], b[2]), M.skip); o.position.set(b[3], b[4], b[5]); o.castShadow = true; skip.add(o); });
  skip.position.set(5.2, 0, 3.4); skip.rotation.y = 0.35; house.add(skip); arrive(skip, { at: t1 - 0.5, for: 0.7, y: 3, until: STAGES[5][1], gone: 0.8, lift: 4 });
  for (var i = 0; i < 9; i++) { var rb = new G.Mesh(new G.IcosahedronGeometry(0.17 + (i % 3) * 0.05, 0), M.rubble); rb.position.set(-0.62 + (i % 5) * 0.31, 0.62 + (i % 2) * 0.12, -0.25 + (i % 3) * 0.24); rb.castShadow = true; skip.add(rb); parts.push({ o: rb, h: { at: t1 + 0.5 + i * 0.13, for: 0.45, y: 2.2, grow: 'all' }, p: rb.position.clone(), s: rb.scale.clone(), r: rb.rotation.clone() }); }

  /* ---- 2. slab and frame: x 0 to 5, z -3.4 to 0.8. Low at the back, high at the front ---- */
  var t2 = STAGES[2][1], EX = 5, EZ0 = -3.4, EZ1 = 0.8, D = EZ1 - EZ0, HB = 2.6, HF = 3.5, hAt = function (z) { return HB + (HF - HB) * (z - EZ0) / D; };
  block(EX, base, D, M.conc, EX / 2, 0, (EZ0 + EZ1) / 2, { at: t2, for: 0.8, grow: 'y' });
  var stud = function (x, z, h, n) { block(0.09, h, 0.09, M.timber, x, base, z, { at: t2 + 0.8 + n * 0.045, for: 0.4, grow: 'y' }); };
  var n = 0, k;
  for (k = 0; k <= 8; k++) { stud(0.07 + k * (EX - 0.14) / 8, EZ0 + 0.06, HB - 0.1, n++); }
  for (k = 1; k <= 7; k++) { var z = EZ0 + 0.06 + k * (D - 0.12) / 7; stud(EX - 0.06, z, hAt(z) - 0.1, n++); }
  [0.07, 0.6, 4.35].forEach(function (x) { stud(x, EZ1 - 0.06, HF - 0.1, n++); });
  block(EX, 0.1, 0.12, M.timber, EX / 2, base + HB - 0.1, EZ0 + 0.06, { at: t2 + 1.7, for: 0.4, y: 1.4 });
  block(EX, 0.18, 0.12, M.timber, EX / 2, base + HF - 0.18, EZ1 - 0.06, { at: t2 + 1.8, for: 0.4, y: 1.4 });
  var tilt = Math.atan2(HF - HB, D), rl = Math.hypot(D, HF - HB) + 0.9;
  for (k = 0; k <= 8; k++) { var rf = block(0.07, 0.16, rl - 0.1, M.timber, 0.08 + k * (EX - 0.16) / 8, base + (HB + HF) / 2, (EZ0 + EZ1) / 2 + 0.1, { at: t2 + 2.1 + k * 0.08, for: 0.4, y: 1.8 }); rf.rotation.x = -tilt; parts[parts.length - 1].r = rf.rotation.clone(); }

  /* ---- 3. roof, walls and windows ---- */
  var t3 = STAGES[3][1];
  wall(rect(EX, HB), [], M.wallNew, { at: t3, for: 0.7, grow: 'y' }, function (o) { o.position.set(0, base, EZ0 - 0.02); });
  wall([[0, 0], [D, 0], [D, HB], [0, HF]], [[1.5, 0.95, 1.5, 1.25]], M.wallNew, { at: t3 + 0.25, for: 0.7, grow: 'y' }, function (o) { o.rotation.y = Math.PI / 2; o.position.set(EX - 0.08, base, EZ1); });
  wall(rect(EX, HF), [[0.6, 0.02, 3.75, 2.62]], M.wallNew, { at: t3 + 0.5, for: 0.7, grow: 'y' }, function (o) { o.position.set(0, base, EZ1 - 0.08); });
  for (k = 0; k < 8; k++) { var sh = block(EX / 8 + 0.075, 0.09, rl + 0.1, M.roofNew, -0.08 + (k + 0.5) * (EX + 0.45) / 8, base + (HB + HF) / 2 + 0.27, (EZ0 + EZ1) / 2 + 0.12, { at: t3 + 1.1 + k * 0.11, for: 0.5, y: 2.4 }); sh.rotation.x = -tilt; parts[parts.length - 1].r = sh.rotation.clone(); var rib = new G.Mesh(B(0.05, 0.06, rl + 0.1), M.roofNew); rib.position.set(0.3, 0.07, 0); rib.castShadow = true; sh.add(rib); }
  windowAt('x', EZ1 - 2.25, base + 1.575, EX + 0.06, 1.5, 1.25, { at: t3 + 2.1, for: 0.5, x: 1.6 }, M.glass);
  for (k = 0; k < 4; k++) {
    var gd = new G.Group(), gw = 3.75 / 4; [[gw - 0.06, 2.5, 0, 0, M.glass], [0.07, 2.6, -gw / 2 + 0.035, 0, M.frame], [0.07, 2.6, gw / 2 - 0.035, 0, M.frame], [gw, 0.08, 0, 1.27, M.frame], [gw, 0.1, 0, -1.25, M.frame]].forEach(function (b) { var o = new G.Mesh(B(b[0], b[1], b[4] === M.glass ? 0.02 : 0.07), b[4]); o.position.set(b[2], b[3], 0); o.castShadow = b[4] !== M.glass; gd.add(o); });
    gd.position.set(0.6 + (k + 0.5) * gw, base + 1.33, EZ1 - (k === 1 ? 0.1 : 0.02)); if (k === 1) { gd.position.x += gw * 0.86; } house.add(gd); arrive(gd, { at: t3 + 2.2 + k * 0.14, for: 0.5, z: 1.8 });
  }

  /* ---- 4. kitchen and bathroom: seen through the glass ---- */
  var t4 = STAGES[4][1], kit = function (w, h, d, m, x, y, z2, i2) { return block(w, h, d, m, x, base + y, z2, { at: t4 + i2 * 0.17, for: 0.5, y: 0.9, grow: 'all' }); };
  kit(3.6, 0.85, 0.6, M.cab, 2.1, 0.02, EZ0 + 0.45, 0); kit(3.7, 0.07, 0.66, M.stone, 2.1, 0.87, EZ0 + 0.46, 1); kit(3.6, 0.6, 0.36, M.stone, 2.1, 1.6, EZ0 + 0.32, 2); kit(0.75, 2.05, 0.65, M.tank, 4.45, 0.02, EZ0 + 0.47, 3);
  kit(2.1, 0.85, 0.75, M.cab, 2.4, 0.02, -1.15, 4); kit(2.35, 0.09, 0.95, M.stone, 2.4, 0.87, -1.15, 5);
  [1.75, 2.4, 3.05].forEach(function (x, j) { kit(0.3, 0.55, 0.3, M.timber, x, 0.02, -0.4, 6 + j * 0.6); });
  [1.9, 2.9].forEach(function (x, j) { add(new G.CylinderGeometry(0.05, 0.17, 0.2, 14), M.lamp, x, base + 2.05, -1.15, { at: t4 + 1.5 + j * 0.15, for: 0.4, y: 0.8, grow: 'all' }); block(0.02, 0.95, 0.02, M.frame, x, base + 2.12, -1.15, { at: t4 + 1.5 + j * 0.15, for: 0.4, y: 0.8 }); });
  var glow = new G.PointLight(0xffc27a, 0, 7, 1.6); glow.castShadow = true; glow.shadow.mapSize.set(512, 512); glow.shadow.bias = -0.004; glow.shadow.normalBias = 0.04; glow.position.set(2.4, base + 2, -0.7); house.add(glow);

  /* ---- 5. floors and paint: colours change in pose() ---- */
  var t5 = STAGES[5][1];
  for (k = 0; k < 9; k++) { block((EX - 0.3) / 9 - 0.02, 0.03, D - 0.3, M.floor, 0.15 + (k + 0.5) * (EX - 0.3) / 9, base, (EZ0 + EZ1) / 2, { at: t5 + k * 0.07, for: 0.35, z: 1.2, grow: 'all' }); }

  /* ---- 6. deck and garden ---- */
  var t6 = STAGES[6][1], DZ = 3.5;
  [[0.5, 1.2], [2.6, 1.2], [4.7, 1.2], [0.5, 3.3], [2.6, 3.3], [4.7, 3.3]].forEach(function (p, j) { block(0.16, base - 0.1, 0.16, M.trunk, p[0], 0, p[1], { at: t6 + j * 0.04, for: 0.3, grow: 'y' }); });
  for (k = 0; k < 16; k++) { block(4.9, 0.08, (DZ - EZ1) / 16 - 0.02, M.deck, 2.6, base - 0.09, EZ1 + 0.1 + (k + 0.5) * (DZ - EZ1) / 16, { at: t6 + 0.2 + k * 0.06, for: 0.35, x: 3, grow: 'all' }); }
  block(1.9, 0.13, 0.4, M.deck, 2.6, 0, DZ + 0.3, { at: t6 + 1.2, for: 0.35, grow: 'y' });
  block(1.5, 0.07, 0.75, M.timber, 1.5, base + 0.62, 2.2, { at: t6 + 1.4, for: 0.45, y: 1.2, grow: 'all' });
  [[0.9, 1.95], [2.1, 1.95], [0.9, 2.45], [2.1, 2.45]].forEach(function (p) { block(0.06, 0.62, 0.06, M.frame, p[0], base, p[1], { at: t6 + 1.4, for: 0.45, y: 1.2, grow: 'all' }); });
  [1.55, 2.85].forEach(function (z2, j) { block(1.4, 0.36, 0.26, M.stone, 1.5, base, z2, { at: t6 + 1.6 + j * 0.1, for: 0.4, y: 1, grow: 'all' }); });
  tree(6.1, -2.9, 1.15, M.leaf2, { at: t6 + 1.3, for: 0.8, grow: 'all' }); tree(6.2, 1.6, 0.75, M.leaf, { at: t6 + 1.6, for: 0.8, grow: 'all' });
  [[-0.3, 3.15], [-1.1, 3.2], [-1.7, 3.1], [0, 3.9], [5.7, -0.9], [5.6, 0]].forEach(function (p, j) { add(new G.IcosahedronGeometry(0.27 + (j % 3) * 0.05, 1), j % 2 ? M.leaf : M.leaf2, p[0], 0.2, p[1], { at: t6 + 1.7 + j * 0.08, for: 0.5, grow: 'all' }); });

  /* The house is drawn as a blueprint. Put data-look="colour" on the house's div
     for the full colour version. */
  /* ---- blueprint look: existing in pale lines, demolition dashed, new work in white ---- */
  var look = box.getAttribute('data-look') === 'colour' ? 'colour' : 'blueprint', print = null;
  skip.userData.tag = 'new';
  var makePrint = function () {
    var L = {
      old: new G.LineBasicMaterial({ color: 0x5f9ede }), demo: new G.LineDashedMaterial({ color: 0x9cc9f7, dashSize: 0.16, gapSize: 0.12 }), 'new': new G.LineBasicMaterial({ color: 0xffffff }),
      garden: new G.LineBasicMaterial({ color: 0x4a9aee, transparent: true, opacity: 0.55 }), ground: new G.LineBasicMaterial({ color: 0x7ab6f5, transparent: true, opacity: 0.24 }), dim: new G.LineBasicMaterial({ color: 0x7ab6f5 })
    };
    var F = function (c, o) { return new G.MeshStandardMaterial(Object.assign({ color: c, roughness: 1, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 1.5 }, o || {})); };
    var fill = { old: F(0x0b2c5e), demo: F(0x0c2649, { transparent: true, opacity: 0.35, depthWrite: false }), 'new': F(0x174a8c), garden: F(0x0d2a52), ground: F(0x08275a), glass: F(0x4a9aee, { transparent: true, opacity: 0.2, depthWrite: false }), pane: F(0x0f3363, { emissive: 0x4a9aee, emissiveIntensity: 0 }) };
    var meshes = []; house.traverse(function (o) { if (o.isMesh) { meshes.push(o); } });
    var kept = meshes.map(function (o) {
      var tag = 'old', q = o; while (q && q !== house) { if (q.userData.tag) { tag = q.userData.tag; } q = q.parent; }
      if (o.material === M.leaf || o.material === M.leaf2 || o.material === M.trunk && !o.geometry.parameters.width) { tag = 'garden'; }
      if (o.material === M.grass || o.material === M.soil || o.material === M.path) { tag = 'ground'; }
      var e = new G.LineSegments(new G.EdgesGeometry(o.geometry, 20), L[tag]); if (tag === 'demo') { e.computeLineDistances(); } o.add(e);
      return { o: o, m: o.material, f: o.material === M.glass ? fill.glass : o.material === M.glassMain ? fill.pane : fill[tag], e: e };
    });
    /* the drawing sheet: a one metre grid, dimensions and labels */
    var sheet = new G.Group(), pts = [], line = function (list, m) { var g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(list, 3)); var o = new G.LineSegments(g, m); return o; };
    for (var a = -5; a <= 6; a++) { pts.push(a, 0.01, -4.3, a, 0.01, 4.9); } for (a = -4; a <= 4; a++) { pts.push(-5.5, 0.01, a, 6.9, 0.01, a); }
    sheet.add(line(pts, L.ground)); house.add(sheet);
    var note = function (text, x, y, z, size, colour) {
      var c = document.createElement('canvas'), k = c.getContext('2d'), font = '600 44px "Plus Jakarta Sans", sans-serif'; k.font = font; c.width = Math.ceil(k.measureText(text).width) + 24; c.height = 64;
      k.font = font; k.fillStyle = colour; k.textBaseline = 'middle'; k.fillText(text, 12, 34); var tx = new G.CanvasTexture(c); tx.colorSpace = G.SRGBColorSpace;
      var o = new G.Sprite(new G.SpriteMaterial({ map: tx, transparent: true, depthTest: false })); o.scale.set(size * c.width / 64, size, 1); o.position.set(x, y, z); return o;
    };
    var dims = new G.Group(), u = 0.13;
    dims.add(line([0, 0.03, 4.45, 5, 0.03, 4.45, 0, 0.03, 4.15, 0, 0.03, 4.75, 5, 0.03, 4.15, 5, 0.03, 4.75, -u, 0.03, 4.45 + u, u, 0.03, 4.45 - u, 5 - u, 0.03, 4.45 + u, 5 + u, 0.03, 4.45 - u,
      6.6, 0.03, -3.4, 6.6, 0.03, 0.8, 6.3, 0.03, -3.4, 6.85, 0.03, -3.4, 6.3, 0.03, 0.8, 6.85, 0.03, 0.8, 6.6 - u, 0.03, -3.4 + u, 6.6 + u, 0.03, -3.4 - u, 6.6 - u, 0.03, 0.8 + u, 6.6 + u, 0.03, 0.8 - u], L.dim));
    dims.add(note('5,000', 2.5, 0.05, 5.0, 0.5, '#B3D4FA')); dims.add(note('4,200', 7.25, 0.05, -1.3, 0.5, '#B3D4FA')); house.add(dims);
    var tags = [note('EXISTING', X0 + W / 2, base + H + R + 0.75, Z1 + 0.6, 0.5, '#7AB6F5'), note('NEW', 4.3, base + HF + 1.75, -1.2, 0.5, '#FFFFFF')]; tags.forEach(function (o) { house.add(o); });
    return { kept: kept, L: L, fill: fill, extra: [sheet, dims].concat(tags), dims: dims, tags: tags };
  };
  var setLook = function (name) {
    look = name; var on = name === 'blueprint'; if (on && !print) { print = makePrint(); }
    if (print) { print.kept.forEach(function (k) { k.o.material = on ? k.f : k.m; k.e.visible = on; }); print.extra.forEach(function (o) { o.visible = on; }); }
    box.setAttribute('data-look', name); pose(T); paintFrame();
  };

  /* ---- where everything is at time T ---- */
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var land = function (v) { var c = 1.4; v = v - 1; return 1 + (c + 1) * v * v * v + c * v * v; };
  var ease = function (v) { return v * v * (3 - 2 * v); };
  var oldWall = new G.Color(0xe6d7b4), newWall = new G.Color(0xf6f9fc), raw = new G.Color(0xcfd9e2), oldRoof = new G.Color(0xa06a55), newRoof = new G.Color(0x2f4866), oldDoor = new G.Color(0x7d8a6a), newDoor = new G.Color(0xf2b134);
  var pose = function (T) {
    renderer.shadowMap.needsUpdate = true; sun.castShadow = look !== 'blueprint'; sun.color.set(look === 'blueprint' ? 0xbfdcff : 0xfff1dc);
    parts.forEach(function (q) {
      var h = q.h, o = q.o, a = h.at === undefined ? 1 : clamp((T - h.at) / h.for), b = h.until === undefined ? 0 : ease(clamp((T - h.until) / h.gone));
      o.visible = a > 0 && b < 1; if (!o.visible) { return; }
      var e = a < 1 ? land(a) : 1, away = 1 - ease(a), g = Math.max(0.001, e);
      o.position.set(q.p.x + (h.x || 0) * away, q.p.y + (h.y || 0) * away + (h.lift || 0) * b, q.p.z + (h.z || 0) * away);
      o.scale.copy(q.s);
      if (h.grow === 'y') { var gy = g * (1 - b) + 0.001, half = o.geometry.type === 'BoxGeometry' ? o.geometry.parameters.height / 2 : 0; o.scale.y = q.s.y * gy; o.position.y = q.p.y - half * (1 - gy); }
      else if (h.grow === 'all') { o.scale.multiplyScalar(g); }
      if (h.lift) { o.scale.multiplyScalar(1 - b * 0.9); }
      o.rotation.copy(q.r); if (h.spin) { o.rotation.z += h.spin * b; }
    });
    var paint = ease(clamp((T - t5 - 0.3) / 1.5));
    M.wall.color.lerpColors(oldWall, newWall, paint); M.wallNew.color.lerpColors(raw, newWall, paint); M.door.color.lerpColors(oldDoor, newDoor, paint);
    M.roofOld.color.lerpColors(oldRoof, newRoof, ease(clamp((T - t3 - 1) / 1.2)));
    var on = ease(clamp((T - t4 - 1.8) / 0.8)); glow.intensity = 20 * on; glow.visible = on > 0 && look !== 'blueprint'; M.lamp.emissiveIntensity = 2.4 * on; M.glassMain.emissiveIntensity = 0.55 * ease(clamp((T - t6 - 2.2) / 1));
    if (look === 'blueprint' && print) {
      print.L.old.color.lerpColors(paleLine, whiteLine, paint * 0.85); print.fill.old.color.lerpColors(paleFill, newFill, paint);
      print.fill.pane.emissiveIntensity = 0.9 * ease(clamp((T - t6 - 2.2) / 1));
      print.dims.visible = T > t2 + 0.6; print.tags[1].visible = T > t2 + 1.6;
      var out = 1 - ease(clamp((T - t6 - 2) / 1)); print.tags.forEach(function (o) { o.material.opacity = out; });
    }
    readout(T);
  };
  var paleLine = new G.Color(0x5f9ede), whiteLine = new G.Color(0xffffff), paleFill = new G.Color(0x0b2c5e), newFill = new G.Color(0x174a8c);

  /* ---- view: turns slowly, or drag it round ---- */
  var turn = 0, spin = 0, drag = null, T = still ? END : 0, last = 0, raf = 0, seen = false, clock = 0;
  var size = function () {
    var w = box.clientWidth, h = el('.house__view').clientHeight; if (!w || !h) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix(); paintFrame();
  };
  var paintFrame = function () {
    var wide = window.innerWidth > 1020, far = wide ? 32 * Math.max(1, 1.2 / cam.aspect) : 31 * Math.max(1, 1.3 / cam.aspect), a = 0.74 + turn;
    /* on a computer the house sits right of centre and runs down behind the cost panel */
    if (wide) { cam.setViewOffset(cam.aspect * 1000, 1000, -cam.aspect * 38, 28, cam.aspect * 1000, 1000); } else { cam.clearViewOffset(); }
    cam.position.set(0.7 + Math.sin(a) * far * 0.86, far * 0.47, Math.cos(a) * far * 0.86); cam.lookAt(0.7, 0.75, 0.3);
    renderer.render(scene, cam);
    renderer.shadowMap.autoUpdate = T < END;  /* nothing moves once it is finished */
  };
  var tick = function (now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    if (T < END) { T = Math.min(END, T + dt); pose(T); }
    if (!drag && !still) { clock += dt; spin *= 0.94; turn += spin; var home = Math.sin(clock * 0.24) * 0.32; turn += (home - turn) * 0.018; }
    paintFrame();
    raf = seen && !document.hidden && !(still && !drag) ? window.requestAnimationFrame(tick) : 0;
  };
  var go = function () { if (!raf && seen && !document.hidden) { last = window.performance.now(); raf = window.requestAnimationFrame(tick); } };
  canvas.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, t: turn }; canvas.setPointerCapture(e.pointerId); go(); });
  canvas.addEventListener('pointermove', function (e) { if (!drag) { return; } var was = turn; turn = drag.t - (e.clientX - drag.x) * 0.008; spin = turn - was; if (still) { paintFrame(); } });
  ['pointerup', 'pointercancel'].forEach(function (n2) { canvas.addEventListener(n2, function () { drag = null; }); });
  ui.again.addEventListener('click', function () { T = still ? END : 0; pose(T); go(); });
  pose(T); size(); if (look === 'blueprint') { setLook('blueprint'); }
  if ('ResizeObserver' in window) { new window.ResizeObserver(size).observe(box); } else { window.addEventListener('resize', size); }
  if ('IntersectionObserver' in window) { new window.IntersectionObserver(function (en) { seen = en[en.length - 1].isIntersecting; go(); }, { threshold: 0.15 }).observe(box); } else { seen = true; go(); }
  document.addEventListener('visibilitychange', go);
  /* for checking a moment: house.at(9) */
  box.houseLook = setLook;
  box.houseAt = function (t, a) { T = t; pose(t); if (a !== undefined) { turn = a; } paintFrame(); };
})();

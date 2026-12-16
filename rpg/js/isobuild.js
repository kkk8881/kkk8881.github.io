/* ── 입체 마을·성의 건물과 시설물 ───────────────────────────
   비스듬히 내려다보는 화면 위에 세울 건물·성벽·성문·우물·게시판·
   마차·가로등을 한 번만 그려 두고(천 조각·창·지붕 무늬까지) 깊이
   순서에 맞춰 붙인다. 들판·마을·성이 모두 이 그림을 함께 쓴다. */
(function () {
  'use strict';
  var AX = 0.88, AY = 0.54;
  var CACHE = {}, CN = 0;

  function img(src) { return window.ISO ? ISO.img(src) : null; }
  function num(v, d) { return (v == null ? d : v); }
  function hash(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function shade(hex, f) {
    var c = hex.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    var r = parseInt(c.substr(0, 2), 16), g = parseInt(c.substr(2, 2), 16), b = parseInt(c.substr(4, 2), 16);
    r = Math.max(0, Math.min(255, Math.round(r * f)));
    g = Math.max(0, Math.min(255, Math.round(g * f)));
    b = Math.max(0, Math.min(255, Math.round(b * f)));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function rgba(hex, a) {
    var c = hex.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    return 'rgba(' + parseInt(c.substr(0, 2), 16) + ',' + parseInt(c.substr(2, 2), 16) + ',' + parseInt(c.substr(4, 2), 16) + ',' + a + ')';
  }
  function qpath(g, pts) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
  }
  function qfill(g, pts, col) { qpath(g, pts); g.fillStyle = col; g.fill(); }
  function tex(g, pts, im, uRep, vRep) {
    if (!im || !im.__ok) { qfill(g, pts, 'rgba(78,68,54,1)'); return; }
    g.save();
    qpath(g, pts); g.clip();
    var p0 = pts[0], p1 = pts[1], p3 = pts[3];
    var ux = p1[0] - p0[0], uy = p1[1] - p0[1], vx = p3[0] - p0[0], vy = p3[1] - p0[1];
    g.transform(ux, uy, vx, vy, p0[0], p0[1]);
    if (!g.__pat) g.__pat = {};
    var k = im.src + '|' + Math.round(uRep * 4) + '|' + Math.round(vRep * 4);
    var pat = g.__pat[k];
    if (!pat) {
      pat = g.createPattern(im, 'repeat');
      /* 그림 한 장이 u·v 의 1단위가 되게 맞춘다 (이래야 무늬가 보인다) */
      try {
        if (pat && pat.setTransform && window.DOMMatrix) {
          pat.setTransform(new DOMMatrix([1 / (im.naturalWidth || 512), 0, 0, 1 / (im.naturalHeight || 512), 0, 0]));
        }
      } catch (e) { }
      g.__pat[k] = pat;
    }
    g.fillStyle = pat;
    g.fillRect(0, 0, uRep, vRep);
    g.restore();
  }
  function shadeQuad(g, pts, col, a) {
    g.save(); qpath(g, pts); g.clip();
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = rgba(col, a); g.fillRect(-4000, -4000, 12000, 12000);
    g.restore();
  }

  /* ── 붓그림 시설물: 미리 그려 둔 투명 그림을 그 자리에 세운다 ──
     건물은 바닥 자리(w·d)의 남쪽 모서리에 발을 붙이고, 시설물은
     정해진 폭(span)에 맞춰 세운다. 그림이 아직 안 왔으면 false를
     돌려주어 예전 방식(도형)으로 그린다. */
  var TOWN = {
    inn: { f: 'inn.webp', k: .92 }, shop: { f: 'shop.webp', k: .94 }, hall: { f: 'hall.webp', k: .84 },
    temple: { f: 'temple.webp', k: .86 }, smith: { f: 'smith.webp', k: .94 },
    house_a: { f: 'house_a.webp', k: .94 }, house_b: { f: 'house_b.webp', k: .94 }, house_c: { f: 'house_c.webp', k: .95 },
    store: { f: 'store.webp', k: .92 }, guardpost: { f: 'guardpost.webp', k: .9, span: 3.0 },
    fountain: { f: 'fountain.webp', span: 3.4 },
    well: { f: 'well.webp', span: 2.7 },
    stall: { f: 'stall_red.webp', span: 3.9 },
    stall2: { f: 'stall_blue.webp', span: 3.9 },
    board: { f: 'board.webp', span: 2.6 },
    lamp: { f: 'lamp.webp', span: 2.0 },
    gate: { f: 'gate.webp', span: 8.6, dy: 2.2 },
    bed: { f: 'bed.webp', span: 2.9 }, table: { f: 'table.webp', span: 2.0 },
    hearth: { f: 'hearth.webp', span: 2.8 }, anvil: { f: 'anvil.webp', span: 1.3 },
    counter: { f: 'counter.webp', span: 3.4 }, shelf: { f: 'shelf.webp', span: 2.2 },
    desk: { f: 'desk.webp', span: 2.1 }, chest: { f: 'chest.webp', span: 1.4 },
    barrel: { f: 'barrel.webp', span: .95 }, crate: { f: 'crate.webp', span: 1.1 },
    stool: { f: 'stool.webp', span: .85 }, pot: { f: 'pot.webp', span: .8 },
    rack: { f: 'rack.webp', span: 2.2 }, door: { f: 'door.webp', span: 2.05 },
    rock_a: { f: 'rock_a.webp' }, rock_b: { f: 'rock_b.webp' },
    rock_ore: { f: 'rock_ore.webp' }, rock_crystal: { f: 'rock_crystal.webp' },
    wallseg: { f: 'wallseg.webp' },
    /* ── 종족별 마을 ── */
    elf_house: { f: 'elf_house.webp', k: .92 }, elf_shrine: { f: 'elf_shrine.webp', span: 6.2, k: 1 },
    elf_gate: { f: 'elf_gate.webp', k: .78, span: 9.2, k: 1 }, elf_lamp: { f: 'elf_lamp.webp', span: 1.9 },
    dwarf_hall: { f: 'dwarf_hall.webp', k: .88 }, dwarf_forge: { f: 'dwarf_forge.webp', k: .9 },
    dwarf_gate: { f: 'dwarf_gate.webp', k: .78, span: 9.4 }, dwarf_house: { f: 'dwarf_house.webp', k: .92 },
    pirate_tavern: { f: 'pirate_tavern.webp', k: .92 }, pirate_ship: { f: 'pirate_ship.webp', span: 12.5, k: 1 },
    pirate_gate: { f: 'pirate_gate.webp', k: .78, span: 9.0, k: 1 },
    orc_hut: { f: 'orc_hut.webp', k: .9 }, orc_bonfire: { f: 'orc_bonfire.webp', span: 3.6 },
    orc_totem: { f: 'orc_totem.webp', span: 2.6 },
    bone_hut: { f: 'bone_hut.webp', k: .9 }, skull_totem: { f: 'skull_totem.webp', span: 2.8 },
    bone_gate: { f: 'bone_gate.webp', k: .78, span: 9.2, k: 1 }, monster_pit: { f: 'monster_pit.webp', span: 7.6 },
    free_gate: { f: 'free_gate.webp', k: .78, span: 9.4, k: 1 },
    /* ── 종족 실내 살림 ── */
    bone_pile: { f: 'bone_pile.webp', span: 2.0 },
    hide_rug: { f: 'hide_rug.webp', span: 2.7 },
    leaf_bed: { f: 'leaf_bed.webp', span: 2.6 },
    spirit_lamp: { f: 'spirit_lamp.webp', span: 1.1 },
    dwarf_furnace: { f: 'dwarf_furnace.webp', span: 3.4 },
    captain_desk: { f: 'captain_desk.webp', span: 2.6 },
    hammock: { f: 'hammock.webp', span: 2.6 },
    trophy_rack: { f: 'trophy_rack.webp', span: 2.2 },
    cauldron: { f: 'cauldron.webp', span: 1.6 },
    monster_tent: { f: 'monster_tent.webp', span: 5.4 }
  };
  function townImg(t) {
    var e = TOWN[t]; if (!e) return null;
    var im = img('img/town/' + e.f);
    return (im && im.__ok) ? im : null;
  }
  /* 앞을 가리면 이 값만큼 옅게 그린다(1이면 그대로). 들판·마을 그리개가 정한다 */
  var FADE = 1;
  /* 화면 좌표에 붓그림 한 장을 세운다 (폭 wpx) */
  function sprAt(g, name, sx, sy, wpx, flip, alpha) {
    var im = townImg(name);
    if (!im || !wpx) return false;
    var hpx = wpx * im.naturalHeight / im.naturalWidth;
    g.save();
    g.translate(sx, sy);
    if (flip) g.scale(-1, 1);
    g.globalAlpha = (alpha == null ? 1 : alpha) * FADE;
    try { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; } catch (e) { }
    g.drawImage(im, -wpx * .5, -hpx, wpx, hpx);
    g.restore();
    return true;
  }
  /* ── v54: 마을 건물 굽기 캐시 ─────────────────────────────
     붓그림 한 장을 매 프레임 화면 크기로 줄여 그리고, 그 밑에 그라데이션
     그늘을 또 그렸다. 1440px 2배 화면에서는 이 두 가지가 마을 한 판에
     20ms를 먹어 30fps대로 떨어졌다(실측). 그래서 그림은 **기기 픽셀 크기
     그대로 한 번 구워** 두고 다음부터는 1:1로 붙이기만 하며, 그늘은 한 번
     구운 작은 판을 늘여 그린다(사람 그림자와 같은 방식).
     구운 판은 가장 오래 안 쓴 것부터 버려 정해진 픽셀 안에서만 들고 있고,
     화면 크기·해상도가 바뀌면 크기가 달라져 저절로 새로 굽는다. */
  var TCH = {}, TCH_N = 0, TCH_PX = 0, TCH_BUDGET = 16000000;   /* 기기 픽셀 (약 64MB) */
  var TCH_HIT = 0, TCH_MISS = 0;
  var TSH = null;
  function townShadowSprite() {
    if (TSH) return TSH;
    var N = 96, cv = document.createElement('canvas');
    cv.width = N; cv.height = N;
    var c = cv.getContext('2d');
    var gr = c.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
    gr.addColorStop(0, 'rgba(18,13,8,1)');
    gr.addColorStop(.55, 'rgba(18,13,8,.59)');
    gr.addColorStop(1, 'rgba(18,13,8,0)');
    c.fillStyle = gr; c.fillRect(0, 0, N, N);
    TSH = cv; return cv;
  }
  function townBaked(im, wpx, hpx, dpr) {
    var W = Math.max(8, Math.round(wpx * dpr));
    var H = Math.max(8, Math.round(hpx * dpr));
    var key = im.src + '|' + W + 'x' + H;
    var c = TCH[key];
    if (c) { c.n = ++TCH_N; TCH_HIT++; return c; }
    TCH_MISS++;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var gg = cv.getContext('2d');
    try { gg.imageSmoothingEnabled = true; gg.imageSmoothingQuality = 'high'; } catch (e) { }
    gg.drawImage(im, 0, 0, W, H);
    c = { cv: cv, px: W * H, n: ++TCH_N };
    TCH[key] = c; TCH_PX += c.px;
    while (TCH_PX > TCH_BUDGET && TCH_N > 8) {
      var oldK = null, oldN = Infinity;
      for (var kk in TCH) if (TCH[kk].n < oldN) { oldN = TCH[kk].n; oldK = kk; }
      if (!oldK) break;
      TCH_PX -= TCH[oldK].px; delete TCH[oldK]; TCH_N--;
    }
    return c;
  }
  function drawTown(g, sc, a, pos, t, w, d) {
    var e = TOWN[t];
    if (!e) return false;
    var im = townImg(t);
    if (!im) return false;
    var S = ISO.scale(), k = (e.k || 1) * ((a.build && a.build.scale) || 1);
    var span = e.span ? e.span : ((w || 3) + (d || 3));
    var wpx = span * AX * S * k;
    var hpx = wpx * im.naturalHeight / im.naturalWidth;
    var bx = pos.x + ((w || 0) - (d || 0)) * AX * S * .5 + (e.dx || 0) * S * k;
    var by = pos.y + (e.dy || 0) * S;
    if (!isFinite(wpx) || !isFinite(hpx) || !isFinite(bx) || !isFinite(by) || wpx <= 0) {
      if (!window.__townWarn || window.__townWarn < 6) { window.__townWarn = (window.__townWarn || 0) + 1; console.warn('town draw skipped', t, w, d, S, pos && pos.x, pos && pos.y); }
      return true;
    }
    a.__isoRect = { x: bx - wpx * .5, y: by - hpx, w: wpx, h: hpx };
    var sr = wpx * (e.spread || .34);
    if (window.ISO_TOWNBAKE === 0) {
      /* 견줌용: 예전 방식 그대로 */
      var gr = g.createRadialGradient(bx, by - hpx * .01, 0, bx, by - hpx * .01, sr);
      gr.addColorStop(0, 'rgba(18,13,8,.34)');
      gr.addColorStop(.55, 'rgba(18,13,8,.20)');
      gr.addColorStop(1, 'rgba(18,13,8,0)');
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(bx, by - hpx * .01, sr, sr * .40, 0, 0, 6.2832); g.fill();
      try { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; } catch (e2) { }
      g.globalAlpha = FADE;
      g.drawImage(im, bx - wpx * .5, by - hpx, wpx, hpx);
      g.globalAlpha = 1;
      return true;
    }
    /* 그늘: 한 번 구운 판을 늘인다 */
    var sh = townShadowSprite();
    var sy = by - hpx * .01;
    g.globalAlpha = .34;
    g.drawImage(sh, bx - sr, sy - sr * .40, sr * 2, sr * .80);
    g.globalAlpha = 1;
    var c = townBaked(im, wpx, hpx, sc.dpr || 1);
    try { g.imageSmoothingEnabled = false; } catch (e3) { }
    g.globalAlpha = FADE;
    g.drawImage(c.cv, bx - wpx * .5, by - hpx, c.cv.width / (sc.dpr || 1), c.cv.height / (sc.dpr || 1));
    g.globalAlpha = 1;
    return true;
  }

  /* ── 벽·바닥 천 조각: 종족마다 다른 결 ──────────── */
  var WALLTEX = {
    stone: 'img/iso/wallstone.jpg', plank: 'img/iso/planks.jpg', plaster: 'img/iso/plaster.jpg',
    hide: 'img/iso/tex-hide.jpg', leaf: 'img/iso/tex-leaf.jpg', obsidian: 'img/iso/tex-obsidian.jpg',
    bone: 'img/iso/tex-bone.jpg', ship: 'img/iso/planks.jpg'
  };
  window.ISOTEX = WALLTEX;

  /* ── 건물 한 채를 천에 구워 둔다 ───────────────────── */
  function bake(sc, b, S, dpr, light) {
    var ZS = S * 1.16;
    var w = b.w, d = b.d, h = b.h, rh = num(b.rh, 1.4);
    var ov = num(b.ov, 0.30);
    var night = light === 'night';
    function P(x, y, z) { return [(x - y) * AX * S, -(x + y) * AY * S - (z || 0) * ZS]; }
    var pts = [];
    var maxZ = h + rh + 0.6;
    var xs = [P(0, d, 0)[0], P(w, 0, 0)[0]];
    var ys = [P(0, d, 0)[1], P(w, 0, 0)[1], P(0, 0, 0)[1], P(w, d, 0)[1] - maxZ * ZS];
    var minX = Math.min(xs[0] - ov * AX * S, -ov * AX * S) - 6;
    var maxX = Math.max(xs[1] + ov * AX * S, 0) + 6;
    var minY = -(w + d + ov * 4) * AY * S - maxZ * ZS - 10;
    var maxY = 0 + 8;
    var cw = Math.max(8, Math.ceil((maxX - minX) * dpr));
    var chh = Math.max(8, Math.ceil((maxY - minY) * dpr));
    var cv = document.createElement('canvas');
    cv.width = cw; cv.height = chh;
    var g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, -minX * dpr, -minY * dpr);

    /* 바닥 그늘 */
    var gsh = [P(-0.25, -0.25, 0), P(w + 0.15, -0.35, 0), P(w + 0.35, d + 0.2, 0), P(-0.1, d + 0.1, 0)];
    qfill(g, gsh, 'rgba(14,10,6,.24)');

    var wallHex = b.wall || '#cdbb95', roofHex = b.roof || '#7a4632', woodHex = b.wood || '#5a4128';
    var wallTex = img(b.wallTex === 'stone' ? 'img/iso/wallstone.jpg' : b.wallTex === 'plank' ? 'img/iso/planks.jpg' : 'img/iso/plaster.jpg');
    var roofTex = img(b.roofTex === 'slate' ? 'img/iso/roof-slate.jpg' : 'img/iso/roof-tile.jpg');

    /* 벽 두 면: 왼면(+y)은 그늘, 오른면(+x)은 볕 */
    var faceL = [P(0, 0, 0), P(0, d, 0), P(0, d, h), P(0, 0, h)];
    var faceR = [P(0, 0, 0), P(w, 0, 0), P(w, 0, h), P(0, 0, h)];
    tex(g, faceL, wallTex, Math.max(1, d / 2.4), Math.max(1, h / 2.4));
    shadeQuad(g, faceL, '#231708', 0.40);
    shadeQuad(g, faceL, '#4a6a8a', 0.10);
    tex(g, faceR, wallTex, Math.max(1, w / 2.4), Math.max(1, h / 2.4));
    shadeQuad(g, faceR, '#fff0c8', 0.12);
    shadeQuad(g, faceR, wallHex, 0.12);

    /* 돌 기단 */
    var fh = 0.34;
    qfill(g, [P(0, 0, 0), P(0, d, 0), P(0, d, fh), P(0, 0, fh)], 'rgba(66,58,48,.55)');
    qfill(g, [P(0, 0, 0), P(w, 0, 0), P(w, 0, fh), P(0, 0, fh)], 'rgba(84,74,62,.62)');

    /* 나무 띠(기둥·들보) */
    function beam(face, u0, u1, v0, v1, col) {
      var p0, p1, p2, p3;
      if (face === 'R') {
        p0 = P(w * u0, 0, h * v0); p1 = P(w * u1, 0, h * v0); p2 = P(w * u1, 0, h * v1); p3 = P(w * u0, 0, h * v1);
      } else {
        p0 = P(0, d * u0, h * v0); p1 = P(0, d * u1, h * v0); p2 = P(0, d * u1, h * v1); p3 = P(0, d * u0, h * v1);
      }
      qfill(g, [p0, p1, p2, p3], col);
    }
    var beamCol = rgba(shade(woodHex, .8).replace('rgb(', '').replace(')', '').split(',').length ? woodHex : woodHex, 0.85);
    var bcol = 'rgba(58,40,24,.62)';
    if (b.frame !== false) {
      beam('R', 0, 0.035, 0, 1, bcol); beam('R', 0.965, 1, 0, 1, bcol);
      if (w > 3.4) beam('R', 0.48, 0.52, 0, 1, bcol);
      beam('R', 0, 1, 0.93, 1, bcol);
      beam('L', 0, 0.045, 0, 1, 'rgba(34,24,14,.5)'); beam('L', 0.955, 1, 0, 1, 'rgba(34,24,14,.5)');
      beam('L', 0, 1, 0.93, 1, 'rgba(34,24,14,.5)');
    }

    /* 창 */
    function windowOn(face, u0, u1, v0, v1, lit) {
      var p0, p1, p2, p3;
      if (face === 'R') {
        p0 = P(w * u0, 0, h * v0); p1 = P(w * u1, 0, h * v0); p2 = P(w * u1, 0, h * v1); p3 = P(w * u0, 0, h * v1);
      } else {
        p0 = P(0, d * u0, h * v0); p1 = P(0, d * u1, h * v0); p2 = P(0, d * u1, h * v1); p3 = P(0, d * u0, h * v1);
      }
      qfill(g, [p0, p1, p2, p3], 'rgba(24,22,26,.94)');
      if (lit) {
        qfill(g, [p0, p1, p2, p3], 'rgba(255,196,104,.78)');
        g.save(); qpath(g, [p0, p1, p2, p3]); g.clip();
        g.fillStyle = 'rgba(255,236,180,.55)';
        g.fillRect(-4000, -4000, 12000, 12000); g.restore();
      }
      /* 창살과 틀 */
      g.save();
      g.strokeStyle = 'rgba(48,32,18,.9)'; g.lineWidth = Math.max(1, S * .035);
      g.beginPath();
      g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]);
      g.moveTo(p0[0], p0[1]); g.lineTo(p3[0], p3[1]);
      g.moveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); g.lineTo((p3[0] + p2[0]) / 2, (p3[1] + p2[1]) / 2);
      g.stroke();
      g.restore();
    }
    var lit = night || !!b.lit;
    var nw = Math.max(1, Math.round(w / 2.2));
    for (var i = 0; i < nw; i++) {
      var u = (i + 0.5) / nw;
      if (b.door === 'R' && Math.abs(u - 0.72) < 0.2) continue;
      windowOn('R', u - 0.075, u + 0.075, 0.46, 0.72, lit);
    }
    var nl = Math.max(1, Math.round(d / 2.6));
    for (var j = 0; j < nl; j++) {
      var v = (j + 0.5) / nl;
      windowOn('L', v - 0.07, v + 0.07, 0.46, 0.72, lit && (j % 2 === 0));
    }

    /* 문 */
    function doorOn(face, u, wm, hm, arch) {
      var p0, p1, p2, p3;
      var u0 = u - wm / 2, u1 = u + wm / 2;
      if (face === 'R') {
        p0 = P(w * u0, 0, 0); p1 = P(w * u1, 0, 0); p2 = P(w * u1, 0, hm); p3 = P(w * u0, 0, hm);
      } else {
        p0 = P(0, d * u0, 0); p1 = P(0, d * u1, 0); p2 = P(0, d * u1, hm); p3 = P(0, d * u0, hm);
      }
      qfill(g, [p0, p1, p2, p3], 'rgba(62,42,24,.96)');
      /* 문짝 널 */
      g.save(); qpath(g, [p0, p1, p2, p3]); g.clip();
      var n = 4;
      for (var k = 1; k < n; k++) {
        g.strokeStyle = 'rgba(30,20,10,.55)'; g.lineWidth = Math.max(1, S * .02);
        g.beginPath();
        var t = k / n;
        g.moveTo(p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t);
        g.lineTo(p3[0] + (p2[0] - p3[0]) * t, p3[1] + (p2[1] - p3[1]) * t);
        g.stroke();
      }
      g.restore();
      /* 문틀 */
      g.strokeStyle = 'rgba(38,24,12,.95)'; g.lineWidth = Math.max(1.5, S * .05);
      qpath(g, [p0, p1, p2, p3]); g.stroke();
      /* 문 앞 디딤돌 */
      qfill(g, [P(w * u0 - .1, -.28, 0), P(w * u1 + .1, -.28, 0), P(w * u1 + .1, .1, 0), P(w * u0 - .1, .1, 0)], 'rgba(140,132,116,.55)');
    }
    if (b.door !== 'none') doorOn('R', num(b.doorU, 0.74), num(b.doorW, 0.17), num(b.doorH, 0.62), b.arch);

    /* 차양 */
    if (b.awning) {
      var au0 = 0.56, au1 = 0.94, av = 0.74;
      var a0 = P(w * au0, 0, h * av), a1 = P(w * au1, 0, h * av);
      var a2 = P(w * au1, -0.75, h * (av - 0.1)), a3 = P(w * au0, -0.75, h * (av - 0.1));
      qfill(g, [a0, a1, a2, a3], b.awning);
      g.save(); qpath(g, [a0, a1, a2, a3]); g.clip();
      for (var s = 0; s < 5; s++) {
        var t2 = s / 5;
        g.fillStyle = 'rgba(240,232,214,.55)';
        g.beginPath();
        g.moveTo(a0[0] + (a1[0] - a0[0]) * t2, a0[1] + (a1[1] - a0[1]) * t2);
        g.lineTo(a0[0] + (a1[0] - a0[0]) * (t2 + .1), a0[1] + (a1[1] - a0[1]) * (t2 + .1));
        g.lineTo(a3[0] + (a2[0] - a3[0]) * (t2 + .1), a3[1] + (a2[1] - a3[1]) * (t2 + .1));
        g.lineTo(a3[0] + (a2[0] - a3[0]) * t2, a3[1] + (a2[1] - a3[1]) * t2);
        g.closePath(); g.fill();
      }
      g.restore();
      g.strokeStyle = 'rgba(40,26,14,.8)'; g.lineWidth = Math.max(1, S * .03);
      qpath(g, [a0, a1, a2, a3]); g.stroke();
    }

    /* 간판 */
    if (b.sign) {
      var su = 0.9, sv = 0.86;
      var sp = P(w * su, 0, h * sv);
      var bx = sp[0], by = sp[1];
      var bw = S * 1.05, bh = S * .72;
      g.strokeStyle = 'rgba(40,28,16,.9)'; g.lineWidth = Math.max(1.2, S * .04);
      g.beginPath(); g.moveTo(bx - bw * .15, by); g.lineTo(bx + bw * .55, by); g.stroke();
      g.fillStyle = 'rgba(60,40,22,.95)';
      g.fillRect(bx + bw * .06, by + bh * .1, bw * .8, bh * .82);
      g.fillStyle = 'rgba(196,164,102,.95)';
      g.fillRect(bx + bw * .1, by + bh * .16, bw * .72, bh * .68);
      g.fillStyle = 'rgba(52,34,18,.95)';
      g.fillRect(bx + bw * .2, by + bh * .72, bw * .5, bh * .1);
      if (b.sign === 'mug') {
        g.fillRect(bx + bw * .26, by + bh * .3, bw * .3, bh * .34);
        g.strokeStyle = 'rgba(52,34,18,.95)'; g.lineWidth = Math.max(1, S * .03);
        g.beginPath(); g.arc(bx + bw * .6, by + bh * .46, bw * .1, -1.2, 1.2); g.stroke();
      } else if (b.sign === 'anvil') {
        g.fillRect(bx + bw * .24, by + bh * .34, bw * .42, bh * .18);
        g.fillRect(bx + bw * .34, by + bh * .5, bw * .2, bh * .14);
      } else if (b.sign === 'coin') {
        g.beginPath(); g.arc(bx + bw * .44, by + bh * .46, bw * .15, 0, 6.2832); g.fill();
      } else if (b.sign === 'scroll') {
        g.fillRect(bx + bw * .28, by + bh * .3, bw * .36, bh * .3);
      } else if (b.sign === 'mug2') {
        g.fillRect(bx + bw * .28, by + bh * .3, bw * .26, bh * .34);
      } else if (b.sign === 'fish') {
        g.beginPath(); g.ellipse(bx + bw * .44, by + bh * .46, bw * .18, bw * .1, .5, 0, 6.2832); g.fill();
      }
    }

    /* 지붕 */
    var eaveZ = h, ridgeZ = h + rh;
    var x0 = -ov, x1 = w + ov, y0 = -ov, y1 = d + ov, ym = d / 2;
    if (b.roofType === 'flat') {
      var top = [P(0, 0, h), P(w, 0, h), P(w, d, h), P(0, d, h)];
      tex(g, top, img('img/iso/wallstone.jpg'), w / 2.4, d / 2.4);
      shadeQuad(g, top, '#d8cbb2', .34);
      g.strokeStyle = 'rgba(40,32,22,.55)'; g.lineWidth = Math.max(1, S * .04);
      qpath(g, top); g.stroke();
      /* 성가퀴 */
      if (b.crenel) {
        var step = 0.9, cw2 = 0.5, cz = 0.55;
        for (var cx = 0; cx < w - 0.2; cx += step) {
          var pA = P(cx, 0, h), pB = P(cx + cw2, 0, h), pC = P(cx + cw2, 0, h + cz), pD = P(cx, 0, h + cz);
          var pE = P(cx, 0.45, h), pF = P(cx + cw2, 0.45, h), pG = P(cx + cw2, 0.45, h + cz), pH = P(cx, 0.45, h + cz);
          qfill(g, [pB, pF, pG, pC], 'rgba(120,112,100,.95)');
          qfill(g, [pA, pB, pC, pD], 'rgba(150,140,124,.95)');
          qfill(g, [pD, pC, pG, pH], 'rgba(112,104,92,.95)');
        }
      }
    } else if (b.roofType === 'hip') {
      var e1 = P(x0, y0, eaveZ), e2 = P(x1, y0, eaveZ), e3 = P(x1, y1, eaveZ), e4 = P(x0, y1, eaveZ);
      var r1 = P(x0 + (y1 - y0) * .55, ym, ridgeZ), r2 = P(x1 - (y1 - y0) * .55, ym, ridgeZ);
      tex(g, [e4, e3, r2, r1], roofTex, w / 1.6, rh / 1.2); shadeQuad(g, [e4, e3, r2, r1], '#181008', .38);
      qfill(g, [e1, r1, e4], shade(roofHex, .72));
      qfill(g, [e2, e3, r2], shade(roofHex, .8));
      tex(g, [e1, e2, r2, r1], roofTex, w / 1.6, rh / 1.2);
      shadeQuad(g, [e1, e2, r2, r1], '#ffd9a0', .10);
      g.strokeStyle = 'rgba(36,22,12,.6)'; g.lineWidth = Math.max(1, S * .04);
      qpath(g, [e1, e2, r2, r1]); g.stroke();
    } else {
      var g1 = P(x0, y0, eaveZ), g2 = P(x1, y0, eaveZ), g3 = P(x1, y1, eaveZ), g4 = P(x0, y1, eaveZ);
      var q1 = P(x0, ym, ridgeZ), q2 = P(x1, ym, ridgeZ);
      /* 뒷면(가려짐) */
      tex(g, [g4, g3, q2, q1], roofTex, w / 1.6, rh / 1.2);
      shadeQuad(g, [g4, g3, q2, q1], '#1a1108', .44);
      /* 옆 박공 */
      qfill(g, [g1, g4, q1], shade(wallHex, .92));
      qfill(g, [g2, g3, q2], shade(wallHex, .78));
      shadeQuad(g, [g2, g3, q2], '#241708', .22);
      /* 앞면 */
      tex(g, [g1, g2, q2, q1], roofTex, w / 1.6, rh / 1.2);
      shadeQuad(g, [g1, g2, q2, q1], '#ffd9a0', .12);
      /* 지붕 타일 줄 */
      g.save(); qpath(g, [g1, g2, q2, q1]); g.clip();
      g.strokeStyle = 'rgba(46,26,14,.30)'; g.lineWidth = Math.max(1, S * .022);
      var rows = Math.max(3, Math.round(rh / .32));
      for (var rr2 = 1; rr2 < rows; rr2++) {
        var t3 = rr2 / rows;
        g.beginPath();
        g.moveTo(g1[0] + (q1[0] - g1[0]) * t3, g1[1] + (q1[1] - g1[1]) * t3);
        g.lineTo(g2[0] + (q2[0] - g2[0]) * t3, g2[1] + (q2[1] - g2[1]) * t3);
        g.stroke();
      }
      g.restore();
      g.strokeStyle = 'rgba(36,22,12,.55)'; g.lineWidth = Math.max(1, S * .04);
      qpath(g, [g1, g2, q2, q1]); g.stroke();
      /* 용마루 */
      g.strokeStyle = 'rgba(58,38,22,.95)'; g.lineWidth = Math.max(2, S * .085);
      g.beginPath(); g.moveTo(q1[0], q1[1]); g.lineTo(q2[0], q2[1]); g.stroke();
      g.strokeStyle = 'rgba(150,120,84,.55)'; g.lineWidth = Math.max(1, S * .03);
      g.beginPath(); g.moveTo(q1[0], q1[1] - S * .03); g.lineTo(q2[0], q2[1] - S * .03); g.stroke();
    }

    /* 굴뚝 */
    if (b.chimney) {
      var cxp = w * 0.22, cyp = d * 0.28, chz = ridgeZ + 0.55;
      var k1 = P(cxp - .28, cyp - .28, eaveZ), k2 = P(cxp + .28, cyp - .28, eaveZ),
        k3 = P(cxp + .28, cyp + .28, eaveZ), k4 = P(cxp - .28, cyp + .28, eaveZ);
      var k1b = P(cxp - .28, cyp - .28, chz), k2b = P(cxp + .28, cyp - .28, chz),
        k3b = P(cxp + .28, cyp + .28, chz), k4b = P(cxp - .28, cyp + .28, chz);
      qfill(g, [k4, k3, k3b, k4b], 'rgba(96,84,72,.95)');
      qfill(g, [k1, k4, k4b, k1b], 'rgba(120,106,92,.95)');
      qfill(g, [k3, k2, k2b, k3b], 'rgba(84,74,64,.95)');
      qfill(g, [k1b, k2b, k3b, k4b], 'rgba(52,44,36,.95)');
      g.strokeStyle = 'rgba(30,22,16,.6)'; g.lineWidth = 1;
      qpath(g, [k1, k4, k4b, k1b]); g.stroke();
    }

    /* 깃발 */
    if (b.banner) {
      var bp = P(w * 0.12, -0.05, h + 1.4);
      g.strokeStyle = 'rgba(48,32,18,.95)'; g.lineWidth = Math.max(2, S * .06);
      g.beginPath(); g.moveTo(bp[0], bp[1]); g.lineTo(bp[0], bp[1] - S * 2.1); g.stroke();
      g.fillStyle = b.bannerCol || 'rgba(150,44,38,.92)';
      g.beginPath();
      g.moveTo(bp[0], bp[1] - S * 2.0);
      g.lineTo(bp[0] + S * .95, bp[1] - S * 1.82);
      g.lineTo(bp[0], bp[1] - S * 1.5);
      g.closePath(); g.fill();
    }

    /* 성문 아치 */
    if (b.arch) {
      /* 문 앞 어두운 아치: 벽면에 파인 모양 */
      var au0 = 0.28, au1 = 0.72;
      var p0 = P(w * au0, 0, 0), p1 = P(w * au1, 0, 0), p2 = P(w * au1, 0, h * .82), p3 = P(w * au0, 0, h * .82);
      qfill(g, [p0, p1, p2, p3], 'rgba(16,12,9,.92)');
      var mid = P(w * .5, 0, h * 1.02);
      g.beginPath(); g.arc((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, Math.abs(p1[0] - p0[0]) / 2, Math.PI, 0);
      g.closePath();
      g.fillStyle = 'rgba(16,12,9,.92)'; g.fill();
      g.strokeStyle = 'rgba(120,108,90,.75)'; g.lineWidth = Math.max(2, S * .07);
      g.beginPath(); g.arc((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, Math.abs(p1[0] - p0[0]) / 2, Math.PI, 0); g.stroke();
    }

    return { cv: cv, w: (maxX - minX), h: (maxY - minY), ox: -minX, oy: -minY, key: ++CN };
  }

  /* 천에 구운 그림을 붙인다 */
  function paintBuild(g, sc, a, pos) {
    if (!window.ISO) return;
    if (!a.build || !a.build.w || !a.build.d || a.build.h == null) return;
    if (a.build.art !== 'box' && drawTown(g, sc, a, pos, a.build.art || a.build.type, a.build.w, a.build.d)) return;
    var S = ISO.scale() * (a.build.scale || 1);
    if (!S) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var key = [a.build.type, a.build.w, a.build.d, a.build.h, a.build.roofType, a.build.wall,
      a.build.roof, a.build.sign, a.build.door, a.build.awning ? 1 : 0, a.build.frame === false ? 0 : 1,
      a.build.crenel ? 1 : 0, a.build.banner ? 1 : 0, a.build.chimney ? 1 : 0, a.build.arch ? 1 : 0,
      a.build.wallTex, a.build.roofTex, Math.round(S * 2), dpr, sc.light].join('|');
    var c = CACHE[key];
    if (!c) {
      c = bake(sc, a.build, S, dpr, sc.light);
      if (!c) return;
      CACHE[key] = c;
      if (CN > 90) { CACHE = {}; CN = 0; }
    }
    g.globalAlpha = FADE;
    g.drawImage(c.cv, pos.x - c.ox, pos.y - c.oy, c.w, c.h);
    g.globalAlpha = 1;
    a.__isoRect = { x: pos.x - c.ox, y: pos.y - c.oy, w: c.w, h: c.h };
    /* 굴뚝 연기 */
    if (a.build.chimney) {
      var S2 = ISO.scale();
      var bx = pos.x + (a.build.w * .22 - a.build.d * .28) * AX * S2;
      var by = pos.y - ((a.build.w * .22 + a.build.d * .28) * AY * S2) - (a.build.h + a.build.rh + 0.7) * S2 * 1.16;
      for (var i = 0; i < 3; i++) {
        var ph = (sc.t * .25 + i / 3) % 1;
        var rr = S2 * (0.16 + ph * 0.34);
        g.fillStyle = 'rgba(210,200,186,' + (0.16 * (1 - ph)) + ')';
        g.beginPath(); g.arc(bx + Math.sin(sc.t + i) * S2 * .12, by - ph * S2 * 1.5, rr, 0, 6.2832); g.fill();
      }
    }
  }

  /* ── 성벽 한 토막 ────────────────────────────── */
  function paintWall(g, sc, a, pos) {
    var b = a.build;
    var S = ISO.scale();
    /* 바깥 성벽: 붓그림 벽 토막을 이어 붙인다 */
    if (!b.inner) {
      var wim = townImg('wallseg');
      if (wim && wim.__ok && b.len > .5) {
        var hpx = (b.h || 2.2) * 1.16 * S;
        var wpx = hpx * wim.naturalWidth / wim.naturalHeight;
        var segLen = Math.max(1.2, wpx / (AX * S));
        var n = Math.max(1, Math.ceil(b.len / (segLen * .92)));
        var step = b.len / n;
        var flip = b.axis === 'y';
        var dxs = (flip ? -1 : 1) * step * AX * S, dys = -step * AY * S;
        for (var wi2 = n - 1; wi2 >= 0; wi2--) {
          var sx2 = pos.x + wi2 * dxs, sy2 = pos.y + wi2 * dys;
          if (!flip) {
            g.drawImage(wim, sx2, sy2 - hpx, wpx, hpx);
          } else {
            g.save(); g.translate(sx2, sy2); g.scale(-1, 1);
            g.drawImage(wim, 0, -hpx, wpx, hpx); g.restore();
          }
        }
        return;
      }
    }
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var key = ['wall', b.len, b.h, b.axis || 'x', Math.round(S * 2), dpr, sc.light, b.inner ? 1 : 0, b.tex || ''].join('|');
    var c = CACHE[key];
    if (!c) {
      var st0 = img('img/iso/wallstone.jpg');
      if (!st0 || !st0.__ok) return;
      var ZS = S * 1.16, len = b.len, th = b.inner ? .45 : .95, hh = b.h;
      var swap = b.axis === 'y';
      function P(x, y, z) { if (swap) { var t0 = x; x = y; y = t0; } return [(x - y) * AX * S, -(x + y) * AY * S - (z || 0) * ZS]; }
      var minX = swap ? -(len + th) * AX * S - 8 : -th * AX * S - 8;
      var maxX = swap ? th * AX * S + 8 : len * AX * S + 8;
      var minY = -(len + th) * AY * S - (hh + .7) * ZS - 8, maxY = 8;
      var cv = document.createElement('canvas');
      cv.width = Math.ceil((maxX - minX) * dpr); cv.height = Math.ceil((maxY - minY) * dpr);
      var g2 = cv.getContext('2d');
      g2.setTransform(dpr, 0, 0, dpr, -minX * dpr, -minY * dpr);
      qfill(g2, [P(-.1, -.1, 0), P(len + .1, -.1, 0), P(len + .1, th + .1, 0), P(-.1, th + .1, 0)], 'rgba(14,10,6,.22)');
      var st = img(WALLTEX[b.tex] || 'img/iso/wallstone.jpg');
      var rep = b.inner ? 2.2 : 3.1;
      tex(g2, [P(0, 0, hh), P(len, 0, hh), P(len, th, hh), P(0, th, hh)], st, len / rep, th / rep);
      shadeQuad(g2, [P(0, 0, hh), P(len, 0, hh), P(len, th, hh), P(0, th, hh)], '#efe2c4', .12);
      tex(g2, [P(0, 0, 0), P(len, 0, 0), P(len, 0, hh), P(0, 0, hh)], st, len / rep, hh / rep);
      shadeQuad(g2, [P(0, 0, 0), P(len, 0, 0), P(len, 0, hh), P(0, 0, hh)], '#ffe3b4', .10);
      shadeQuad(g2, [P(0, 0, 0), P(len, 0, 0), P(len, 0, hh), P(0, 0, hh)], '#2a1c10', .16);
      tex(g2, [P(0, th, 0), P(0, 0, 0), P(0, 0, hh), P(0, th, hh)], st, th / rep, hh / rep);
      shadeQuad(g2, [P(0, th, 0), P(0, 0, 0), P(0, 0, hh), P(0, th, hh)], '#241708', .44);
      /* 실내 벽: 널판 걸레받이와 기둥 */
      if (b.inner) {
        var wain = .55;
        qfill(g2, [P(0, 0, 0), P(len, 0, 0), P(len, 0, wain), P(0, 0, wain)], 'rgba(66,44,26,.92)');
        qfill(g2, [P(0, 0, wain), P(len, 0, wain), P(len, 0, wain + .07), P(0, 0, wain + .07)], 'rgba(120,86,54,.85)');
        var bx0 = Math.max(1.6, len / 5);
        for (var bx = bx0; bx < len - .5; bx += bx0) {
          qfill(g2, [P(bx, 0, 0), P(bx + .16, 0, 0), P(bx + .16, 0, hh), P(bx, 0, hh)], 'rgba(58,38,22,.55)');
        }
        qfill(g2, [P(0, 0, hh), P(len, 0, hh), P(len, 0, hh - .16), P(0, 0, hh - .16)], 'rgba(48,32,18,.55)');
        c = CACHE[key] = { cv: cv, w: maxX - minX, h: maxY - minY, ox: -minX, oy: -minY };
      }
      /* 성가퀴: 세월에 닳아 높낮이가 제각각 */
      var step = 1.15;
      var wi = 0;
      if (!b.inner) for (var x = 0; x < len - .4; x += step) {
        var hv = hash((b.axis || 'x') + '|' + Math.round(len * 10) + '|' + wi);
        wi++;
        var chz = .42 + ((hv % 100) / 100) * .34;
        if ((hv >> 9) % 11 === 0) continue;          /* 무너진 자리 */
        var q1 = P(x, 0, hh), q2 = P(x + .62, 0, hh), q3 = P(x + .62, 0, hh + chz), q4 = P(x, 0, hh + chz);
        var w1 = P(x, th, hh), w2 = P(x + .62, th, hh), w3 = P(x + .62, th, hh + chz), w4 = P(x, th, hh + chz);
        qfill(g2, [q2, w2, w3, q3], 'rgba(120,112,100,.97)');
        qfill(g2, [q1, q2, q3, q4], 'rgba(158,150,134,.98)');
        qfill(g2, [q4, q3, w3, w4], 'rgba(110,102,90,.97)');
        g2.strokeStyle = 'rgba(40,32,22,.4)'; g2.lineWidth = 1;
        qpath(g2, [q1, q2, q3, q4]); g2.stroke();
      }
      /* 벽에 낀 이끼와 자란 풀 */
      for (var mI = 0; !b.inner && mI < Math.max(3, Math.round(len / 2.6)); mI++) {
        var mh = hash('moss|' + len + '|' + mI);
        var mu = ((mh % 1000) / 1000) * (len - .4) + .2;
        var mz = .1 + ((mh >> 7) % 100) / 100 * (hh * .55);
        var mp = P(mu, 0, mz);
        var mr = S * (.18 + ((mh >> 3) % 100) / 100 * .16);
        var mg = g2.createRadialGradient(mp[0], mp[1], 0, mp[0], mp[1], mr * 1.6);
        mg.addColorStop(0, 'rgba(58,76,38,.55)');
        mg.addColorStop(1, 'rgba(58,76,38,0)');
        g2.fillStyle = mg;
        g2.beginPath(); g2.ellipse(mp[0], mp[1], mr * 1.6, mr * 1.15, 0, 0, 6.2832); g2.fill();
      }
      c = CACHE[key] = { cv: cv, w: maxX - minX, h: maxY - minY, ox: -minX, oy: -minY };
    }
    g.drawImage(c.cv, pos.x - c.ox, pos.y - c.oy, c.w, c.h);
  }

  /* ── 작은 시설물: 우물·분수·가로등·게시판·마차·시장 좌판 ── */
  function paintProp(g, sc, a, pos) {
    var S = ISO.scale(), b = a.build || {}, t = b.type;
    var art = b.art || t;
    if (art === 'stall') art = b.awning && /56,86,120|blue/.test(b.awning) ? 'stall2' : 'stall';
    if (drawTown(g, sc, a, pos, art, 2.2, 1.4)) return;
    var ZS = S * 1.16;
    var night = sc.light === 'night';
    function P(x, y, z) { return [pos.x + (x - y) * AX * S, pos.y - (x + y) * AY * S - (z || 0) * ZS]; }
    if (t === 'door') {
      /* 실내 출구: 붓그림 나무 문 */
      var dim = townImg('door');
      if (dim && dim.__ok) {
        var dh = S * 2.15, dw = dh * dim.naturalWidth / dim.naturalHeight;
        g.fillStyle = 'rgba(12,9,6,.42)';
        g.beginPath(); g.ellipse(pos.x, pos.y + S * .04, dw * .52, S * .18, 0, 0, 6.2832); g.fill();
        g.drawImage(dim, pos.x - dw / 2, pos.y - dh, dw, dh);
      }
      return;
    }
    if (t === 'guardpost') {
      var gim = townImg('guardpost');
      if (gim && gim.__ok) {
        var gh2 = S * 4.6, gw2 = gh2 * gim.naturalWidth / gim.naturalHeight;
        g.fillStyle = 'rgba(14,10,7,.34)';
        g.beginPath(); g.ellipse(pos.x, pos.y + S * .1, gw2 * .38, S * .2, 0, 0, 6.2832); g.fill();
        g.drawImage(gim, pos.x - gw2 / 2, pos.y - gh2, gw2, gh2);
      }
      return;
    }
    if (t === 'well') {
      g.fillStyle = 'rgba(16,12,8,.26)';
      g.beginPath(); g.ellipse(pos.x, pos.y, S * .95, S * .42, 0, 0, 6.2832); g.fill();
      var r = .62;
      g.beginPath();
      for (var i = 0; i <= 16; i++) {
        var ang = i / 16 * 6.2832;
        var px = P(Math.cos(ang) * r, Math.sin(ang) * r, .42);
        if (i) g.lineTo(px[0], px[1]); else g.moveTo(px[0], px[1]);
      }
      g.fillStyle = 'rgba(132,124,108,.98)'; g.fill();
      g.strokeStyle = 'rgba(40,32,22,.7)'; g.lineWidth = Math.max(1, S * .04); g.stroke();
      g.beginPath();
      for (var j = 0; j <= 16; j++) {
        var a2 = j / 16 * 6.2832;
        var px2 = P(Math.cos(a2) * r, Math.sin(a2) * r, .42 + .34);
        if (j) g.lineTo(px2[0], px2[1]); else g.moveTo(px2[0], px2[1]);
      }
      g.fillStyle = 'rgba(168,158,140,.98)'; g.fill();
      /* 물 */
      g.beginPath();
      for (var k = 0; k <= 14; k++) {
        var a3 = k / 14 * 6.2832, r3 = r * .78;
        var px3 = P(Math.cos(a3) * r3, Math.sin(a3) * r3, .44);
        if (k) g.lineTo(px3[0], px3[1]); else g.moveTo(px3[0], px3[1]);
      }
      g.fillStyle = 'rgba(46,78,86,.92)'; g.fill();
      /* 기둥과 지붕 */
      [-1, 1].forEach(function (sgn) {
        var b1 = P(sgn * r * .95, 0, .4), b2 = P(sgn * r * .95, 0, 2.05);
        g.strokeStyle = 'rgba(70,50,30,.95)'; g.lineWidth = Math.max(2, S * .1);
        g.beginPath(); g.moveTo(b1[0], b1[1]); g.lineTo(b2[0], b2[1]); g.stroke();
      });
      var r1 = P(-r * 1.15, -r * 1.15, 2.0), r2 = P(r * 1.15, -r * 1.15, 2.0), r3 = P(r * 1.15, r * 1.15, 2.0), r4 = P(-r * 1.15, r * 1.15, 2.0);
      qfill(g, [r1, r2, r3, r4], 'rgba(96,58,40,.98)');
      var top = P(0, 0, 2.5), top2 = P(0, 0, 2.5);
      qfill(g, [r1, r2, P(0, 0, 2.55)], 'rgba(122,74,50,.98)');
      qfill(g, [r2, r3, P(0, 0, 2.55)], 'rgba(96,56,38,.98)');
      qfill(g, [r3, r4, P(0, 0, 2.55)], 'rgba(112,68,46,.98)');
      qfill(g, [r4, r1, P(0, 0, 2.55)], 'rgba(86,50,34,.98)');
    } else if (t === 'fountain') {
      g.fillStyle = 'rgba(16,12,8,.3)';
      g.beginPath(); g.ellipse(pos.x, pos.y, S * 1.35, S * .6, 0, 0, 6.2832); g.fill();
      var R1 = 1.25;
      function ring(rr, z, col) {
        g.beginPath();
        for (var i2 = 0; i2 <= 20; i2++) {
          var an = i2 / 20 * 6.2832;
          var pp = P(Math.cos(an) * rr, Math.sin(an) * rr, z);
          if (i2) g.lineTo(pp[0], pp[1]); else g.moveTo(pp[0], pp[1]);
        }
        g.fillStyle = col; g.fill();
      }
      ring(R1, .12, 'rgba(148,138,120,.98)');
      ring(R1, .5, 'rgba(176,164,144,.98)');
      ring(R1 * .82, .52, 'rgba(62,116,132,.95)');
      ring(.34, .55, 'rgba(150,140,122,.98)');
      ring(.3, .95, 'rgba(170,158,138,.98)');
      /* 물줄기 */
      g.strokeStyle = 'rgba(176,224,236,.6)'; g.lineWidth = Math.max(1, S * .05);
      for (var w = 0; w < 6; w++) {
        var an2 = w / 6 * 6.2832 + sc.t * .3;
        var s1 = P(Math.cos(an2) * .3, Math.sin(an2) * .3, 1.0);
        var s2 = P(Math.cos(an2) * .95, Math.sin(an2) * .95, .55);
        g.beginPath(); g.moveTo(s1[0], s1[1]); g.quadraticCurveTo((s1[0] + s2[0]) / 2, s1[1] - S * .1, s2[0], s2[1]); g.stroke();
      }
      ring(.34, 1.02, 'rgba(150,140,122,.98)');
    } else if (t === 'lamp') {
      var base = P(0, 0, 0), topm = P(0, 0, 3.0);
      g.fillStyle = 'rgba(16,12,8,.22)';
      g.beginPath(); g.ellipse(pos.x, pos.y, S * .26, S * .12, 0, 0, 6.2832); g.fill();
      g.strokeStyle = 'rgba(52,38,24,.95)'; g.lineWidth = Math.max(2, S * .07);
      g.beginPath(); g.moveTo(base[0], base[1]); g.lineTo(topm[0], topm[1]); g.stroke();
      var lp = P(0, 0, 3.05);
      g.fillStyle = 'rgba(48,36,22,.95)';
      g.fillRect(lp[0] - S * .13, lp[1] - S * .06, S * .26, S * .3);
      g.fillStyle = night ? 'rgba(255,206,120,.98)' : 'rgba(226,214,186,.95)';
      g.fillRect(lp[0] - S * .1, lp[1], S * .2, S * .22);
      if (night) {
        var gr = g.createRadialGradient(lp[0], lp[1] + S * .1, 0, lp[0], lp[1] + S * .1, S * 1.6);
        gr.addColorStop(0, 'rgba(255,198,110,.38)'); gr.addColorStop(1, 'rgba(255,198,110,0)');
        g.fillStyle = gr;
        g.beginPath(); g.arc(lp[0], lp[1] + S * .1, S * 1.6, 0, 6.2832); g.fill();
      }
    } else if (t === 'board') {
      /* 의뢰·현상금 게시판 */
      g.fillStyle = 'rgba(16,12,8,.26)';
      g.beginPath(); g.ellipse(pos.x, pos.y, S * .95, S * .4, 0, 0, 6.2832); g.fill();
      var bw = 1.9, bh = 1.35;
      [-1, 1].forEach(function (sg) {
        var p1 = P(sg * bw * .42, 0, 0), p2 = P(sg * bw * .42, 0, bh + .55);
        g.strokeStyle = 'rgba(66,46,28,.98)'; g.lineWidth = Math.max(3, S * .12);
        g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke();
      });
      var f1 = P(-bw / 2, 0, .35), f2 = P(bw / 2, 0, .35), f3 = P(bw / 2, 0, bh + .35), f4 = P(-bw / 2, 0, bh + .35);
      qfill(g, [f1, f2, f3, f4], 'rgba(92,64,38,.98)');
      qfill(g, [f1, f2, f3, f4], 'rgba(120,86,52,.55)');
      g.strokeStyle = 'rgba(48,32,18,.95)'; g.lineWidth = Math.max(1.5, S * .05);
      qpath(g, [f1, f2, f3, f4]); g.stroke();
      /* 붙은 종이들 */
      var notes = [[.18, .62, .9, 1], [.42, .45, .62, .8], [.58, .66, .84, 1.0], [.34, .78, .5, .7]];
      notes.forEach(function (n) {
        var nx = -bw / iife(n[0], 0) || 0;
      });
      var rnd = (a.build.seed || 7);
      for (var nI = 0; nI < 5; nI++) {
        var rr = ((rnd * (nI + 3) * 9301 + 49297) % 233280) / 233280;
        var rr2 = ((rnd * (nI + 7) * 9301 + 12345) % 233280) / 233280;
        var u0 = -bw / 2 + 0.12 + rr * (bw - 0.75);
        var v0 = 0.5 + rr2 * (bh - 0.28);
        var ww = 0.26 + rr2 * 0.12, hh2 = 0.2 + rr * 0.1;
        var n1 = P(u0, -0.03, v0), n2 = P(u0 + ww, -0.03, v0), n3 = P(u0 + ww, -0.03, v0 + hh2), n4 = P(u0, -0.03, v0 + hh2);
        qfill(g, [n1, n2, n3, n4], nI === 0 ? 'rgba(236,214,150,.98)' : 'rgba(228,222,204,.96)');
        g.strokeStyle = 'rgba(60,44,26,.5)'; g.lineWidth = 1;
        qpath(g, [n1, n2, n3, n4]); g.stroke();
      }
      /* 작은 지붕 */
      var t1 = P(-bw * .58, -.25, bh + .6), t2 = P(bw * .58, -.25, bh + .6), t3 = P(bw * .58, .35, bh + .6), t4 = P(-bw * .58, .35, bh + .6);
      qfill(g, [t1, t2, t3, t4], 'rgba(84,56,34,.98)');
      qfill(g, [t1, t2, P(0, 0, bh + .95)], 'rgba(108,72,44,.98)');
      qfill(g, [t2, t3, P(0, 0, bh + .95)], 'rgba(80,52,32,.98)');
    } else if (t === 'stall') {
      /* 시장 좌판 */
      g.fillStyle = 'rgba(16,12,8,.24)';
      g.beginPath(); g.ellipse(pos.x, pos.y, S * .95, S * .4, 0, 0, 6.2832); g.fill();
      var sw = 2.1, sd = 1.3;
      var b1 = P(-sw / 2, 0, 0), b2 = P(sw / 2, 0, 0), b3 = P(sw / 2, sd, 0), b4 = P(-sw / 2, sd, 0);
      qfill(g, [b1, b2, b3, b4], 'rgba(96,68,42,.98)');
      qfill(g, [b1, b2, b3, b4], 'rgba(150,110,66,.5)');
      var p1 = P(-sw / 2, 0, 1.55), p2 = P(sw / 2, 0, 1.55), p3 = P(sw / 2, sd + .25, 1.55), p4 = P(-sw / 2, sd + .25, 1.55);
      var c1 = P(-sw / 2, 0, 2.0), c2 = P(sw / 2, 0, 2.0), c3 = P(sw / 2, sd + .25, 2.35), c4 = P(-sw / 2, sd + .25, 2.35);
      qfill(g, [p1, p2, c2, c1], b.awning || 'rgba(150,58,48,.96)');
      qfill(g, [c1, c2, c3, c4], 'rgba(214,204,180,.9)');
      qfill(g, [c1, c2, c3, c4], 'rgba(190,70,60,.85)');
      g.save(); qpath(g, [c1, c2, c3, c4]); g.clip();
      for (var s2 = 0; s2 < 6; s2++) {
        var tt = s2 / 6;
        g.fillStyle = 'rgba(240,232,214,.75)';
        g.beginPath();
        g.moveTo(c1[0] + (c2[0] - c1[0]) * tt, c1[1] + (c2[1] - c1[1]) * tt);
        g.lineTo(c1[0] + (c2[0] - c1[0]) * (tt + .083), c1[1] + (c2[1] - c1[1]) * (tt + .083));
        g.lineTo(c4[0] + (c3[0] - c4[0]) * (tt + .083), c4[1] + (c3[1] - c4[1]) * (tt + .083));
        g.lineTo(c4[0] + (c3[0] - c4[0]) * tt, c4[1] + (c3[1] - c4[1]) * tt);
        g.closePath(); g.fill();
      }
      g.restore();
      for (var q = 0; q < 3; q++) {
        var bx = -(sw / 2) + 0.3 + q * 0.6;
        var g1p = P(bx, 0.15, 0), g2p = P(bx, 0.15, 1.55);
        g.strokeStyle = 'rgba(64,44,26,.95)'; g.lineWidth = Math.max(2, S * .07);
        g.beginPath(); g.moveTo(g1p[0], g1p[1]); g.lineTo(g2p[0], g2p[1]); g.stroke();
      }
      /* 좌판 위 물건 */
      for (var it = 0; it < 4; it++) {
        var ip = P(-sw / 2 + .4 + it * .45, .55, 1.02);
        g.fillStyle = ['rgba(196,150,70,.98)', 'rgba(150,90,60,.98)', 'rgba(120,150,80,.98)', 'rgba(200,180,120,.98)'][it];
        g.beginPath(); g.ellipse(ip[0], ip[1], S * .1, S * .055, 0, 0, 6.2832); g.fill();
      }
    } else if (t === 'coach') {
      var im = img('img/art/coach.png');
      if (im && im.__ok) {
        var hpx = S * 2.55;
        var wpx = hpx * (im.naturalWidth / im.naturalHeight);
        g.fillStyle = 'rgba(16,12,8,.28)';
        g.beginPath(); g.ellipse(pos.x, pos.y + 2, wpx * .3, S * .22, 0, 0, 6.2832); g.fill();
        g.drawImage(im, pos.x - wpx * .42, pos.y - hpx * .92, wpx, hpx);
      }
    } else if (t === 'crate') {
      var c1 = P(-.3, -.3, 0), c2 = P(.3, -.3, 0), c3 = P(.3, -.3, .55), c4 = P(-.3, -.3, .55);
      qfill(g, [c1, c2, c3, c4], 'rgba(126,94,60,.98)');
      qfill(g, [c4, c3, P(.3, .3, .55), P(-.3, .3, .55)], 'rgba(150,114,74,.98)');
      qfill(g, [c2, c3, P(.3, .3, .55), P(.3, .3, 0)], 'rgba(102,74,46,.98)');
    } else if (t === 'barrel') {
      var b1 = P(0, 0, 0), b2 = P(0, 0, .65);
      g.fillStyle = 'rgba(96,66,40,.98)';
      g.beginPath(); g.ellipse(b1[0], b1[1], S * .19, S * .09, 0, 0, 6.2832); g.fill();
      g.fillRect(b1[0] - S * .19, b2[1], S * .38, b1[1] - b2[1]);
      g.beginPath(); g.ellipse(b2[0], b2[1], S * .19, S * .09, 0, 0, 6.2832); g.fill();
      g.strokeStyle = 'rgba(60,42,26,.9)'; g.lineWidth = Math.max(1, S * .03);
      g.beginPath(); g.ellipse(b2[0], b2[1], S * .19, S * .09, 0, 0, 6.2832); g.stroke();
    } else if (t === 'boat') {
      var bim = img('img/art/mount-boat.png');
      if (bim && bim.__ok) {
        var bh = S * 1.5, bw = bh * (bim.naturalWidth / bim.naturalHeight);
        g.fillStyle = 'rgba(10,16,20,.28)';
        g.beginPath(); g.ellipse(pos.x, pos.y, bw * .38, S * .18, 0, 0, 6.2832); g.fill();
        g.drawImage(bim, pos.x - bw / 2, pos.y - bh * .78, bw, bh);
      }
    } else if (t === 'signpost') {
      var p1 = P(0, 0, 0), p2 = P(0, 0, 2.0);
      g.strokeStyle = 'rgba(74,52,32,.98)'; g.lineWidth = Math.max(2, S * .12);
      g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke();
      [[1.72, 1], [1.42, -1]].forEach(function (bd) {
        var q1 = P(0, 0, bd[0]), q2 = P(bd[1] * .75, 0, bd[0]);
        g.strokeStyle = 'rgba(120,92,56,.98)'; g.lineWidth = Math.max(2, S * .09);
        g.beginPath(); g.moveTo(q1[0], q1[1]); g.lineTo(q2[0], q2[1]); g.stroke();
        g.fillStyle = 'rgba(186,166,126,.9)';
        g.fillRect(Math.min(q1[0], q2[0]) + 3, q1[1] - S * .1, Math.abs(q2[0] - q1[0]) - 6, S * .16);
      });
    } else if (t === 'gate') {
      /* 성문: 좌우 탑과 아치 */
      var S2 = S;
      var tw = 2.6, th = 6.2;
      [-1, 1].forEach(function (sg) {
        var cx = sg * 3.1;
        var c1 = P(cx - tw / 2, 0, 0), c2 = P(cx + tw / 2, 0, 0), c3 = P(cx + tw / 2, 0, th), c4 = P(cx - tw / 2, 0, th);
        var c5 = P(cx - tw / 2, tw, 0), c6 = P(cx + tw / 2, tw, 0), c7 = P(cx + tw / 2, tw, th), c8 = P(cx - tw / 2, tw, th);
        tex(g, [c5, c6, c7, c8], img('img/iso/wallstone.jpg'), tw / 1.3, th / 1.3);
        shadeQuad(g, [c5, c6, c7, c8], '#d8cbb0', .26);
        tex(g, [c1, c2, c3, c4], img('img/iso/wallstone.jpg'), tw / 1.3, th / 1.3);
        shadeQuad(g, [c1, c2, c3, c4], '#ffe3b4', .1);
        tex(g, [c6, c2, c3, c7], img('img/iso/wallstone.jpg'), tw / 1.3, th / 1.3);
        shadeQuad(g, [c6, c2, c3, c7], '#2a1c10', .18);
        /* 탑 위 성가퀴 */
        for (var ci = 0; ci < 4; ci++) {
          var bx = cx - tw / 2 + 0.1 + ci * 0.62;
          var k1 = P(bx, 0, th), k2 = P(bx + .34, 0, th), k3 = P(bx + .34, 0, th + .5), k4 = P(bx, 0, th + .5);
          qfill(g, [k1, k2, k3, k4], 'rgba(172,162,144,.98)');
          qfill(g, [k2, P(bx + .34, tw, th), P(bx + .34, tw, th + .5), k3], 'rgba(132,124,110,.98)');
          qfill(g, [k4, k3, P(bx + .34, tw, th + .5), P(bx, tw, th + .5)], 'rgba(150,140,124,.98)');
        }
        /* 깃발 */
        var bp = P(cx, 0, th + .5);
        g.strokeStyle = 'rgba(48,32,18,.95)'; g.lineWidth = Math.max(2, S * .05);
        g.beginPath(); g.moveTo(bp[0], bp[1]); g.lineTo(bp[0], bp[1] - S * 1.5); g.stroke();
        g.fillStyle = 'rgba(150,44,38,.95)';
        g.beginPath(); g.moveTo(bp[0], bp[1] - S * 1.5); g.lineTo(bp[0] + S * .8, bp[1] - S * 1.34); g.lineTo(bp[0], bp[1] - S * 1.1); g.closePath(); g.fill();
      });
      /* 두 탑 사이 윗벽 */
      var m1 = P(-1.8, 0, 3.6), m2 = P(1.8, 0, 3.6), m3 = P(1.8, 0, th), m4 = P(-1.8, 0, th);
      tex(g, [m1, m2, m3, m4], img('img/iso/wallstone.jpg'), 3.6 / 1.3, 2.6 / 1.3);
      shadeQuad(g, [m1, m2, m3, m4], '#ffe3b4', .08);
      var n1 = P(-1.8, tw, 3.6), n2 = P(1.8, tw, 3.6), n3 = P(1.8, tw, th), n4 = P(-1.8, tw, th);
      tex(g, [n1, n2, n3, n4], img('img/iso/wallstone.jpg'), 3.6 / 1.3, 2.6 / 1.3);
      shadeQuad(g, [n1, n2, n3, n4], '#2a1c10', .16);
      /* 아치 입구 */
      var au0 = -1.55, au1 = 1.55;
      var a1 = P(au0, 0, 0), a2 = P(au1, 0, 0), a3 = P(au1, 0, 2.9), a4 = P(au0, 0, 2.9);
      qfill(g, [a1, a2, a3, a4], 'rgba(14,10,8,.96)');
      g.beginPath();
      g.arc((a1[0] + a2[0]) / 2, (a1[1] + a2[1]) / 2, Math.abs(a2[0] - a1[0]) / 2, Math.PI, 0);
      g.fillStyle = 'rgba(14,10,8,.96)'; g.fill();
      g.strokeStyle = 'rgba(130,118,98,.8)'; g.lineWidth = Math.max(2, S * .09);
      g.beginPath(); g.arc((a1[0] + a2[0]) / 2, (a1[1] + a2[1]) / 2, Math.abs(a2[0] - a1[0]) / 2, Math.PI, 0); g.stroke();
      g.strokeStyle = 'rgba(130,118,98,.8)';
      g.beginPath(); g.moveTo(a1[0], a1[1]); g.lineTo(a1[0], a1[1] - S * .02); g.stroke();
      /* 문지방 돌 */
      qfill(g, [P(au0 - .1, -.35, .02), P(au1 + .1, -.35, .02), P(au1 + .1, .25, .02), P(au0 - .1, .25, .02)], 'rgba(150,142,124,.55)');
    }
  }

  function iife() { return 0; }

  /* ── 실내 살림: 상자 하나로 침대·탁자·화로·모루… ────────── */
  function boxIso(g, P, x0, y0, w, d, h, col, topCol, z0) {
    z0 = z0 || 0;
    var a = P(x0, y0, z0), b = P(x0 + w, y0, z0), c = P(x0 + w, y0 + d, z0), e = P(x0, y0 + d, z0);
    var a2 = P(x0, y0, z0 + h), b2 = P(x0 + w, y0, z0 + h), c2 = P(x0 + w, y0 + d, z0 + h), e2 = P(x0, y0 + d, z0 + h);
    qfill(g, [e, c, c2, e2], shade(col, .82));
    qfill(g, [c, b, b2, c2], shade(col, .72));
    qfill(g, [a, b, b2, a2], col);
    qfill(g, [a2, b2, c2, e2], topCol || shade(col, 1.16));
    g.strokeStyle = 'rgba(30,22,14,.45)'; g.lineWidth = 1;
    qpath(g, [a, b, b2, a2]); g.stroke();
    qpath(g, [a2, b2, c2, e2]); g.stroke();
  }
  function fireGlow(g, x, y, r, t) {
    var gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,180,80,' + (0.5 + Math.sin(t * 6) * .1) + ')');
    gr.addColorStop(0.5, 'rgba(255,130,40,.22)');
    gr.addColorStop(1, 'rgba(255,120,30,0)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
  }
  function paintFurn(g, sc, a, pos) {
    var S = ISO.scale(), b = a.build || {}, t = b.type, ZS = S * 1.16;
    if (drawTown(g, sc, a, pos, b.art || t, 1, .8)) {
      if (t === 'hearth') {
        var fp0 = [pos.x, pos.y - S * .25];
        fireGlow(g, fp0[0], fp0[1], S * 1.5, sc.t);
      }
      return;
    }
    function P(x, y, z) { return [pos.x + (x - y) * AX * S, pos.y - (x + y) * AY * S - (z || 0) * ZS]; }
    var wood = b.wood || '#6b4a2e';
    if (t === 'bed') {
      boxIso(g, P, 0, 0, 0.95, 2.0, 0.36, shade(wood, .92), '#7a5636');
      boxIso(g, P, 0.05, 0.1, 0.85, 1.55, 0.5, '#d8cbb0', '#efe6d2', 0.36);
      boxIso(g, P, 0.08, 1.35, 0.8, 0.45, 0.62, '#b4523c', '#c46248', 0.4);
      boxIso(g, P, 0.16, 0.18, 0.62, 0.32, 0.6, '#f2ead6', '#fbf5e6', 0.4);
      boxIso(g, P, 0, -0.16, 0.95, 0.16, 1.05, shade(wood, .8), '#6a4526');
    } else if (t === 'table') {
      [[0, 0], [1.1, 0], [0, .62], [1.1, .62]].forEach(function (l) {
        boxIso(g, P, l[0] + .04, l[1] + .04, .1, .1, .7, shade(wood, .7), shade(wood, .8));
      });
      boxIso(g, P, 0, 0, 1.2, .72, .1, wood, shade(wood, 1.22), .68);
      boxIso(g, P, .18, .16, .18, .12, .2, '#cfc0a0', '#e2d5b8', .78);
      boxIso(g, P, .55, .3, .34, .2, .12, '#a8845a', '#c4a06c', .78);
    } else if (t === 'hearth') {
      boxIso(g, P, 0, 0, 1.9, .9, .95, '#8a8072', '#a49a88');
      boxIso(g, P, .35, .12, 1.2, .5, .55, '#2a2420', '#3a322a', .1);
      var fp = P(.95, .35, .35);
      fireGlow(g, fp[0], fp[1], S * 1.1, sc.t);
      g.fillStyle = 'rgba(255,190,90,' + (0.6 + Math.sin(sc.t * 8) * .2) + ')';
      g.beginPath(); g.ellipse(fp[0], fp[1], S * .22, S * .3, 0, 0, 6.2832); g.fill();
      g.fillStyle = 'rgba(255,236,170,.85)';
      g.beginPath(); g.ellipse(fp[0], fp[1] - S * .05, S * .1, S * .16, 0, 0, 6.2832); g.fill();
      boxIso(g, P, .1, .1, .5, .4, .3, '#5a4a3a', '#6a5a48', 1.0);
      boxIso(g, P, 1.25, .1, .5, .4, .3, '#5a4a3a', '#6a5a48', 1.0);
    } else if (t === 'anvil') {
      boxIso(g, P, 0, 0, .55, .45, .38, '#6b4a2e', '#7a5636');
      boxIso(g, P, -.05, .02, .62, .32, .16, '#3a3a3e', '#4a4a50', .38);
      boxIso(g, P, -.12, .06, .2, .24, .12, '#33333a', '#43434a', .5);
    } else if (t === 'counter') {
      boxIso(g, P, 0, 0, 2.6, .8, .9, wood, '#7d5a38');
      boxIso(g, P, -.05, -.06, 2.7, .95, .08, shade(wood, 1.1), '#8a6540', .9);
      boxIso(g, P, .2, .25, .3, .22, .16, '#c9a86a', '#dcc08a', 1.0);
      boxIso(g, P, 1.6, .2, .26, .2, .3, '#9a7a52', '#b08a5c', .98);
    } else if (t === 'rack') {
      boxIso(g, P, 0, 0, 1.6, .22, 1.7, shade(wood, .82), shade(wood, .95));
      for (var i = 0; i < 3; i++) {
        var p1 = P(.25 + i * .5, .11, .7), p2 = P(.25 + i * .5, .11, 1.5);
        g.strokeStyle = i % 2 ? '#b9c2cc' : '#8a6a4a'; g.lineWidth = Math.max(2, S * .06);
        g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke();
      }
    } else if (t === 'desk') {
      boxIso(g, P, 0, 0, 1.5, .8, .74, shade(wood, .88), shade(wood, 1.1));
      boxIso(g, P, .18, .18, .4, .3, .04, '#e6dcc2', '#f4ecd6', .74);
      boxIso(g, P, .8, .28, .22, .18, .1, '#3a3028', '#4a3e34', .74);
      boxIso(g, P, 1.1, .2, .12, .12, .3, '#8a7a5a', '#a08a62', .74);
    } else if (t === 'shelf') {
      boxIso(g, P, 0, 0, 1.7, .4, 1.8, shade(wood, .8), shade(wood, .92));
      for (var s = 0; s < 3; s++) {
        for (var k = 0; k < 4; k++) {
          boxIso(g, P, .08 + k * .4, .08, .22, .24, .26, ['#b98a5a', '#8a5a3a', '#a8b07a', '#7a8aa0'][k], null, .45 + s * .55);
        }
      }
    } else if (t === 'chest') {
      boxIso(g, P, 0, 0, .9, .6, .5, '#6a4526', '#7d5432');
      boxIso(g, P, -.03, -.03, .96, .66, .18, '#8a5a32', '#9a6a3c', .5);
      g.strokeStyle = '#c9a86a'; g.lineWidth = Math.max(1.5, S * .04);
      var cp = P(.45, -.02, .2);
      g.strokeRect(cp[0] - S * .05, cp[1] - S * .08, S * .1, S * .16);
    } else if (t === 'stool') {
      boxIso(g, P, 0, 0, .42, .42, .45, shade(wood, .78), shade(wood, .98));
    } else if (t === 'barrel') {
      var b1 = P(.2, .2, 0), b2 = P(.2, .2, .7);
      g.fillStyle = 'rgba(96,66,40,.98)';
      g.beginPath(); g.ellipse(b1[0], b1[1], S * .2, S * .1, 0, 0, 6.2832); g.fill();
      g.fillRect(b1[0] - S * .2, b2[1], S * .4, b1[1] - b2[1]);
      g.beginPath(); g.ellipse(b2[0], b2[1], S * .2, S * .1, 0, 0, 6.2832); g.fill();
    } else if (t === 'pot') {
      var q1 = P(.2, .2, 0);
      g.fillStyle = '#8a5a3a';
      g.beginPath(); g.ellipse(q1[0], q1[1] - S * .18, S * .18, S * .22, 0, 0, 6.2832); g.fill();
      g.fillStyle = '#6a8a4a';
      g.beginPath(); g.ellipse(q1[0], q1[1] - S * .42, S * .16, S * .12, 0, 0, 6.2832); g.fill();
    } else if (t === 'rug') {
      var r1 = P(0, 0, .01), r2 = P(b.w || 2.4, 0, .01), r3 = P(b.w || 2.4, b.d || 1.6, .01), r4 = P(0, b.d || 1.6, .01);
      qfill(g, [r1, r2, r3, r4], b.col || 'rgba(120,52,44,.85)');
      g.strokeStyle = 'rgba(220,190,140,.5)'; g.lineWidth = Math.max(1, S * .03);
      qpath(g, [r1, r2, r3, r4]); g.stroke();
      var m1 = P(.18, .18, .012), m2 = P((b.w || 2.4) - .18, .18, .012), m3 = P((b.w || 2.4) - .18, (b.d || 1.6) - .18, .012), m4 = P(.18, (b.d || 1.6) - .18, .012);
      g.strokeStyle = 'rgba(230,206,160,.45)';
      qpath(g, [m1, m2, m3, m4]); g.stroke();
    } else if (t === 'fireplace') {
      boxIso(g, P, 0, 0, 2.0, .8, 1.9, '#8a8072', '#a49a88');
      boxIso(g, P, .45, .06, 1.1, .5, .85, '#241e1a', '#322a24', .1);
      var f2 = P(1.0, .3, .45);
      fireGlow(g, f2[0], f2[1], S * 1.4, sc.t);
      g.fillStyle = 'rgba(255,200,110,.8)';
      g.beginPath(); g.ellipse(f2[0], f2[1], S * .26, S * .3, 0, 0, 6.2832); g.fill();
    }
  }

  window.ISOBUILD = {
    paint: function (g, sc, a, pos) {
      if (!a.build) return;
      var t = a.build.type;
      if (t === 'wall') return paintWall(g, sc, a, pos);
      if (t === 'gate' || t === 'well' || t === 'fountain' || t === 'lamp' || t === 'board' ||
        t === 'stall' || t === 'coach' || t === 'crate' || t === 'barrel' || t === 'signpost' || t === 'boat' ||
        t === 'door' || t === 'guardpost') return paintProp(g, sc, a, pos);
      if (t === 'bed' || t === 'table' || t === 'hearth' || t === 'anvil' || t === 'counter' || t === 'rack' ||
        t === 'desk' || t === 'shelf' || t === 'chest' || t === 'stool' || t === 'pot' || t === 'rug' || t === 'fireplace' ||
        t === 'barrel2') return paintFurn(g, sc, a, pos);
      return paintBuild(g, sc, a, pos);
    },
    clear: function () { CACHE = {}; CN = 0; TCH = {}; TCH_PX = 0; TCH_N = 0; TCH_HIT = 0; TCH_MISS = 0; },
    bakeStats: function () {
      var n = 0, k; for (k in TCH) n++;
      return { n: n, px: TCH_PX, hit: TCH_HIT, miss: TCH_MISS, mb: Math.round(TCH_PX * 4 / 1048576 * 10) / 10 };
    },
    fade: function (v) { FADE = (v == null ? 1 : v); return FADE; },
    fadeNow: function () { return FADE; },
    town: function (g, sc, a, pos, t, w, d) { return drawTown(g, sc, a || {}, pos, t, w, d); },
    spr: function (g, name, sx, sy, wpx, flip, alpha) { return sprAt(g, name, sx, sy, wpx, flip, alpha); },
    hasTown: function (t) { return !!townImg(t); },
    townSrcOf: function (t) { var e = TOWN[t]; return e ? 'img/town/' + e.f : null; },
    allTown: function () { var a = []; for (var k in TOWN) a.push('img/town/' + TOWN[k].f); return a; },
    preload: function () { for (var k in TOWN) { try { img('img/town/' + TOWN[k].f); } catch (e) { } } },
    _bake: function (b) { return bake(window.ISO.scene(), b, ISO.scale(), 1, 'day'); }
  };
})();

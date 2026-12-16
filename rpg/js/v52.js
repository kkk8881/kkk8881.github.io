/* ── v52: 빛깔 변형 그림 · 특수 고장의 땅 이름 · 그 땅의 바닥 소품 ──
   v51의 그림표 위에 이 판이 얹는다.

   ① 도깨비불 11 · 망령 12 · 사람 5 — 한 장을 나눠 쓰던 자리를 빛깔과 옷빛으로
      갈라 세운다. 그림 파일을 새로 그리지 않고 붓그림의 밝기·결을 지킨 채
      빛깔만 입혔다(tools/gen_tint52.py).
   ② 특수 고장의 카드에 적히던 「낮의 들판 · 지옥」을 그 땅의 말로 바꾼다.
   ③ 지옥 들판 바닥을 재바닥으로 깔고 잿빛으로 눌러 준 뒤, 잿빛 바위·화산
      균열·불씨·재더미를 얹는다. 소품은 구역(청크)을 구울 때 한 번만 그리므로
      프레임 값은 늘지 않는다. */
(function () {
  'use strict';
  function D() { return window.V52D || {}; }
  var V52 = window.V52 = window.V52 || {};
  V52.VER = 52;
  V52.quiet = 0;

  /* ══ 1. 그림표에 빛깔 변형을 잇는다 ═══════════════════════════ */
  function wireFig() {
    var D0 = window.V51D;
    if (!D0) return false;
    var F = D().FIG || {}, A = D().ART || {};
    for (var k in F) D0.FIG[k] = F[k];
    for (var id in A) D0.ART[id] = A[id];
    try { if (window.V51 && V51.applyArt) V51.applyArt(); } catch (e) { }
    return true;
  }
  try { wireFig(); } catch (e) { }
  /* v51 이 이미 그려 둔 뒤에 붙는 경우를 위해 한 번 더 */
  try { if (window.V51 && V51.applyArt) V51.applyArt(); } catch (e) { }

  /* ══ 2. 특수 고장의 땅 이름과 때 ═════════════════════════════ */
  V52.field = function (region) { return (D().FIELD || {})[region] || null; };
  /* 들판 카드의 제목 — 「지옥 들」이 아니라 「재의 들」 */
  V52.fieldName = function (region) {
    var f = V52.field(region);
    return f ? f.n : null;
  };
  /* 카드 위 작은 줄 — 「낮의 들판」이 아니라 「잿불의 낮」 */
  V52.timeWord = function (region, light) {
    var f = V52.field(region);
    if (!f) return null;
    var k = light === 'night' ? 'night' : light === 'dusk' ? 'dusk' : light === 'dawn' ? 'dawn' : 'day';
    return f[k] || f.day;
  };
  /* 그 땅의 흙 — 바닥 천 이름 (없으면 v51 그대로) */
  V52.groundOf = function (region) { return (D().GROUND || {})[region] || null; };
  /* 그 땅에 깔리는 소품의 이름 (검사가 읽는다) */
  V52.decoOf = function (region) { return (D().DECO || {})[region] || null; };

  /* ══ 3. 바닥에 얹는 소품 ═════════════════════════════════════
     세계 좌표(1 = 1미터) 위에 그린다. 칸(cell)마다 같은 값이 나오는 해시를
     써서, 구역을 몇 번을 다시 구워도 같은 자리에 같은 것이 놓인다. */
  function h2(i, j, seed) {
    var h = (i * 374761393 + j * 668265263 + seed * 1442695041) | 0;
    h = (h ^ (h >>> 13)) | 0;
    h = (h * 1274126177) | 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(list, r) {
    var s = 0, i;
    for (i = 0; i < list.length; i++) s += list[i][1];
    var t = r * s, acc = 0;
    for (i = 0; i < list.length; i++) { acc += list[i][1]; if (t <= acc) return list[i][0]; }
    return list[0][0];
  }

  function crack(g, x, y, len, ang, col, glow) {
    var seg = 6 + ((len * 5) | 0) % 4, dx = Math.cos(ang), dy = Math.sin(ang);
    var pts = [], px = x, py = y;
    for (var i = 0; i < seg; i++) {
      pts.push([px, py]);
      var step = len / seg, wob = (h2(i, (x * 10) | 0, 7) - .5) * step * .7;
      px += dx * step - dy * wob; py += dy * step + dx * wob;
    }
    pts.push([px, py]);
    function line(w, style, dash) {
      g.strokeStyle = style; g.lineWidth = w; g.lineCap = 'round';
      if (dash) g.setLineDash(dash);
      g.beginPath();
      for (var q = 0; q < pts.length; q++) { if (q) g.lineTo(pts[q][0], pts[q][1]); else g.moveTo(pts[q][0], pts[q][1]); }
      g.stroke();
      if (dash) g.setLineDash([]);
    }
    line(.26, 'rgba(232,116,44,.040)');          /* 아주 옅은 열기 */
    line(.07, 'rgba(24,15,11,.55)');             /* 갈라진 틈 */
    line(.022, glow ? 'rgba(226,104,46,.30)' : 'rgba(180,190,200,.18)');
  }

  /* 바닥의 결 — 그림 위에 얹히는 납작한 것들이라, 붓그림처럼 조용해야 한다.
     진한 테두리·큰 원은 스티커처럼 보인다(견줘 보고 세 겹으로 낮췄다). */
  function drawDeco(g, kind, x, y, r, h, P, r2, r3) {
    var c = P.rock || ['#6b6459', '#8b8375', '#413c34'];
    if (kind === 'rock') {
      /* 잿빛 잔바위 — 그림자·몸·윗면 */
      g.fillStyle = 'rgba(10,7,5,.16)';
      g.beginPath(); g.ellipse(x + r * .14, y + r * .16, r * .72, r * .36, 0, 0, 6.2832); g.fill();
      g.fillStyle = c[0];
      g.globalAlpha = .92;
      g.beginPath(); g.ellipse(x, y, r * .58, r * .34, 0, 0, 6.2832); g.fill();
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(160,152,138,.26)';
      g.beginPath(); g.ellipse(x - r * .14, y - r * .12, r * .30, r * .13, 0, 0, 6.2832); g.fill();
    } else if (kind === 'ash') {
      /* 재더미·그을린 자리 — 아주 옅게 */
      g.fillStyle = 'rgba(204,196,184,' + (.016 + r2 * .020).toFixed(3) + ')';
      g.beginPath(); g.ellipse(x, y, r * (1.15 + r3 * .6), r * (.55 + r3 * .35), 0, 0, 6.2832); g.fill();
      if (r2 > .62) {
        g.fillStyle = 'rgba(24,17,13,.085)';
        g.beginPath(); g.ellipse(x + r * .25, y - r * .16, r * .72, r * .34, 0, 0, 6.2832); g.fill();
      }
    } else if (kind === 'crack') {
      crack(g, x, y, r * (1.5 + r2 * 1.8), r3 * 6.2832, P.crack, (P.crack && P.crack[1]) || '#e0682a');
    } else if (kind === 'ember') {
      var n = 1 + ((r2 * 3) | 0);
      for (var i = 0; i < n; i++) {
        var ex = x + (h2(i, (x * 7) | 0, 3) - .5) * r * 1.8;
        var ey = y + (h2(i, (y * 7) | 0, 5) - .5) * r * 1.1;
        g.fillStyle = 'rgba(240,132,48,.085)';
        g.beginPath(); g.arc(ex, ey, r * .40, 0, 6.2832); g.fill();
        g.fillStyle = 'rgba(255,176,74,.62)';
        g.beginPath(); g.arc(ex, ey, r * .10, 0, 6.2832); g.fill();
      }
    } else if (kind === 'bone') {
      g.strokeStyle = 'rgba(214,208,190,.22)'; g.lineWidth = .055; g.lineCap = 'round';
      for (var b = 0; b < 2; b++) {
        var a0 = (r3 + b * .5) * 6.2832;
        g.beginPath();
        g.moveTo(x - Math.cos(a0) * r * .9, y - Math.sin(a0) * r * .9);
        g.lineTo(x + Math.cos(a0) * r * .9, y + Math.sin(a0) * r * .9);
        g.stroke();
      }
      g.fillStyle = 'rgba(220,214,196,.22)';
      g.beginPath(); g.arc(x + r * .2, y - r * .25, r * .20, 0, 6.2832); g.fill();
    } else if (kind === 'mote') {
      var m = 2 + ((r2 * 3) | 0);
      for (var q = 0; q < m; q++) {
        var mx = x + (h2(q, (x * 5) | 0, 11) - .5) * r * 3;
        var my = y + (h2(q, (y * 5) | 0, 13) - .5) * r * 2;
        g.fillStyle = 'rgba(206,186,255,.075)';
        g.beginPath(); g.arc(mx, my, r * .40, 0, 6.2832); g.fill();
        g.fillStyle = 'rgba(226,212,255,.5)';
        g.beginPath(); g.arc(mx, my, r * .09, 0, 6.2832); g.fill();
      }
    } else if (kind === 'shard') {
      g.fillStyle = 'rgba(10,10,14,.20)';
      g.beginPath(); g.ellipse(x + r * .1, y + r * .08, r * .7, r * .34, 0, 0, 6.2832); g.fill();
      g.fillStyle = 'rgba(26,28,30,.40)';
      g.beginPath();
      g.moveTo(x - r * .55, y + r * .16); g.lineTo(x - r * .08, y - r * .72);
      g.lineTo(x + r * .46, y - r * .06); g.lineTo(x + r * .16, y + r * .26);
      g.closePath(); g.fill();
      g.fillStyle = c[1];
      g.globalAlpha = .34;
      g.beginPath();
      g.moveTo(x - r * .08, y - r * .72); g.lineTo(x + r * .16, y - r * .16); g.lineTo(x - r * .24, y - r * .08);
      g.closePath(); g.fill();
      g.globalAlpha = 1;
    }
  }

  /* 그 땅의 빛깔을 입힌 천이 있는가 (바탕 천에 매번 덧씌우면 구역마다 이음매가 보인다) */
  V52.hasGroundTex = function (rid) { return !!(D().OWN_GROUND || {})[rid]; };

  /* 바닥 소품 — 구역을 구울 때 한 번만 그린다 */
  V52.paintGround = function (g, sc, box) {
    var P = V52.decoOf(sc.region);
    if (!P) return 0;
    var cell = P.cell || 4.2, cnt = P.n || [0, 2];
    var x0 = box ? box[0] : 0, y0 = box ? box[1] : 0;
    var x1 = box ? box[2] : sc.W, y1 = box ? box[3] : sc.H;
    var i0 = Math.max(0, Math.floor(x0 / cell)), i1 = Math.ceil(Math.min(sc.W, x1) / cell);
    var j0 = Math.max(0, Math.floor(y0 / cell)), j1 = Math.ceil(Math.min(sc.H, y1) / cell);
    var seed = (sc.seed || 1) | 0, drawn = 0;
    g.save();
    for (var j = j0; j <= j1; j++) {
      for (var i = i0; i <= i1; i++) {
        var r0 = h2(i, j, seed);
        var n = cnt[0] + Math.floor(h2(i, j, seed + 1) * (cnt[1] - cnt[0] + 1));
        for (var k = 0; k < n; k++) {
          var rx = i * cell + h2(i, j + k * 3, seed + 2) * cell;
          var ry = j * cell + h2(i + k * 3, j, seed + 3) * cell;
          if (rx < x0 - 1 || rx > x1 + 1 || ry < y0 - 1 || ry > y1 + 1) continue;
          var kind = pick(P.kinds, h2(i + k * 7, j + k * 5, seed + 4));
          var rr = .22 + h2(i + k, j + k * 2, seed + 5) * .55;
          drawDeco(g, kind, rx, ry, rr, 0, P,
            h2(i, j + k, seed + 6), h2(i + k, j, seed + 7), h2(i + k, j + k, seed + 8));
          drawn++;
        }
      }
    }
    g.restore();
    return drawn;
  };

  /* ══ 4. 검사에 답한다 ═══════════════════════════════════════ */
  V52.facts = function () {
    var out = { on: !!(window.V52D && V52D.FIG && V52D.ART), ver: V52.VER, field: {}, art: {}, deco: {}, wash: {} };
    Object.keys(D().FIELD || {}).forEach(function (rid) {
      var r = window.REG && REG[rid];
      out.field[rid] = {
        name: r ? r.name : rid, title: V52.fieldName(rid),
        day: V52.timeWord(rid, 'day'), night: V52.timeWord(rid, 'night'), dusk: V52.timeWord(rid, 'dusk')
      };
    });
    if (window.MON) {
      Object.keys(D().ART || {}).forEach(function (id) {
        var m = MON[id];
        if (!m) { out.art[id] = { on: 0, fig: null, name: null }; return; }
        out.art[id] = {
          on: 1, name: m.name, art: m.art,
          fig: (window.V51 && V51.fig) ? V51.fig(m.art) : null,
          lost: !!(window.V51 && V51.fig && V51.fig(m.art).indexOf('/wolf.png') >= 0)
        };
      });
    }
    Object.keys(D().DECO || {}).forEach(function (rid) {
      var P = V52.decoOf(rid);
      out.deco[rid] = { cell: P.cell, kinds: P.kinds.map(function (k) { return k[0]; }) };
    });
    Object.keys(D().OWN_GROUND || {}).forEach(function (rid) { out.wash[rid] = 1; });
    return out;
  };
  window.V52 = V52;
})();

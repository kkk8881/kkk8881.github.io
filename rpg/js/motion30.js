/* ── 몸짓(v30): 한 장짜리 전신 그림을 잘라 걸음·뛰기·일하는 몸짓을 만든다 ──
   그림을 통째로 띄워 미끄러지게 그리지 않고, 다리(아래)와 상체(위)를
   나누어 발이 번갈아 내딛고 몸이 무게에 맞춰 오르내리게 그린다.
   그림마다 알파(불투명) 분포를 한 번만 재어 '다리가 갈라지는 높이'를
   스스로 찾으므로, 옷·갑옷·짐승 그림이 달라도 같은 방식으로 움직인다. */
(function () {
  'use strict';

  var RIG = {};

  function noop() { }

  /* 그림의 불투명 픽셀을 줄여 읽어 다리 선을 찾는다 */
  function analyze(src, im) {
    var w = im.naturalWidth || im.width || 0;
    var h = im.naturalHeight || im.height || 0;
    var rig = { w: w, h: h, leg: 0.72, legX: [0.34, 0.66], mode: 'biped', top: 0, bot: 1 };
    if (!w || !h) return rig;
    try {
      var maxH = 150;
      var k = Math.min(1, maxH / h);
      var cw = Math.max(8, Math.round(w * k)), ch = Math.max(8, Math.round(h * k));
      var cv = document.createElement('canvas');
      cv.width = cw; cv.height = ch;
      var c = cv.getContext('2d');
      c.drawImage(im, 0, 0, cw, ch);
      var d = c.getImageData(0, 0, cw, ch).data;
      function rowMass(y) {
        var n = 0;
        for (var x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 40) n++;
        return n;
      }
      var top = -1, bot = -1, mass = [];
      for (var y = 0; y < ch; y++) {
        var m = rowMass(y); mass.push(m);
        if (m > 0) { if (top < 0) top = y; bot = y; }
      }
      if (top < 0) return rig;
      var mx = 0, i;
      for (i = Math.floor(ch * 0.30); i < Math.floor(ch * 0.65); i++) if (mass[i] > mx) mx = mass[i];
      if (!mx) mx = mass[Math.floor(ch * 0.5)] || 1;
      var leg = 0.72;
      for (var f = 0.5; f < 0.955; f += 0.005) {
        var yy = Math.floor(ch * f);
        if (mass[yy] > mx * 0.55) continue;
        var y2 = Math.floor(ch * Math.min(0.995, f + 0.1));
        var mx2 = 0;
        for (i = yy; i <= y2; i++) if (mass[i] > mx2) mx2 = mass[i];
        if (mx2 < mx * 0.72) { leg = f; break; }
      }
      /* 아래쪽 발 사이의 빈틈에서 좌·오른발의 가운데를 잰다 */
      var lx0 = 0.34, lx1 = 0.66;
      var yb = Math.min(ch - 1, Math.floor(ch * 0.965));
      for (var pass = 0; pass < 40; pass++) {
        var runs = [], on = false, st = 0;
        for (var x2 = 0; x2 < cw; x2++) {
          var a = d[(yb * cw + x2) * 4 + 3] > 40;
          if (a && !on) { on = true; st = x2; }
          if (!a && on) { on = false; if (x2 - st > cw * 0.02) runs.push([st, x2 - 1]); }
        }
        if (on && cw - st > cw * 0.02) runs.push([st, cw - 1]);
        if (runs.length >= 2) {
          var A = runs[0], B = runs[runs.length - 1];
          lx0 = (A[0] + A[1]) / 2 / cw;
          lx1 = (B[0] + B[1]) / 2 / cw;
          break;
        }
        yb = Math.max(Math.floor(ch * 0.5), yb - 1);
      }
      if (!(lx0 > 0.02 && lx1 < 0.98 && lx1 - lx0 > 0.08)) { lx0 = 0.34; lx1 = 0.66; }
      rig.top = top / ch; rig.bot = bot / ch;
      rig.leg = Math.max(0.42, Math.min(0.9, leg));
      rig.legX = [lx0, lx1];
    } catch (e) { }
    /* 그림 종류에 맞는 몸짓 */
    var s = String(src || '');
    if (/slime/.test(s)) rig.mode = 'blob';
    else if (/ghost|wisp|spirit|wail/.test(s)) rig.mode = 'float';
    else if (/mount-cart|mount-boat|coach|handcart|sp-cart/.test(s)) rig.mode = 'vehicle';
    else if (/treant/.test(s)) rig.mode = 'tree';
    else if (w / Math.max(1, h) > 1.18) rig.mode = 'quad';
    else if (rig.leg > 0.86) rig.mode = 'robe';
    if (rig.mode === 'quad') rig.leg = Math.max(0.44, Math.min(0.66, rig.leg));
    return rig;
  }

  function rigOf(src, im) {
    var w = im.naturalWidth || im.width || 0, h = im.naturalHeight || im.height || 0;
    var key = String(src || '') + '|' + w + 'x' + h;
    if (RIG[key]) return RIG[key];
    var r = analyze(src, im);
    if (w && h) RIG[key] = r;
    return r;
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ── 그림 한 장을 몸짓으로 그린다 ──────────────────────
     o = { src, x, y(발밑), hpx, flip, alpha, ph(걸음 위상), moving,
           running, lean, lift, actP(일하는 동작 0~1), act(걸음 대신 쓸 동작) } */
  function fig(g, im, o) {
    if (!im || o.hpx == null) return;
    var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
    if (!w || !h) return;
    var rig = rigOf(o.src, im);
    var hpx = o.hpx, wpx = hpx * w / h;
    var flip = o.flip == null ? 1 : o.flip;
    var alpha = o.alpha == null ? 1 : o.alpha;
    var ph = o.ph || 0;
    var moving = !!o.moving;
    var run = !!o.running;
    var mode = rig.mode;
    var t = o.t || 0;

    g.save();
    g.globalAlpha = alpha;

    /* ── 슬라임: 찌그러졌다 튀어 오르는 한 덩이 ── */
    if (mode === 'blob') {
      var bp = moving ? ph : t * 2.2;
      var hop = Math.max(0, Math.sin(bp));
      var sq = Math.sin(bp * 2);
      var by = -hop * hpx * (run ? 0.22 : 0.14);
      g.translate(o.x, o.y);
      if (flip < 0) g.scale(-1, 1);
      g.translate(0, by);
      g.scale(1 + sq * 0.06 - hop * 0.05, 1 - sq * 0.07 + hop * 0.10);
      g.drawImage(im, -wpx / 2, -hpx, wpx, hpx);
      g.restore();
      return;
    }
    /* ── 유령: 떠서 흔들린다 ── */
    if (mode === 'float') {
      var fy = Math.sin(t * 2.1) * hpx * 0.03;
      var sw = Math.sin(t * 1.6) * 0.035;
      g.translate(o.x, o.y - hpx * 0.12 + fy);
      if (flip < 0) g.scale(-1, 1);
      g.rotate(sw);
      g.drawImage(im, -wpx / 2, -hpx, wpx, hpx);
      g.restore();
      return;
    }

    /* ── 사람·짐승: 다리를 나누어 걷는다 ── */
    var legFrac = clamp(1 - rig.leg, 0.08, 0.55);
    var stepA = (run ? 0.175 : 0.095) / legFrac;
    stepA = clamp(stepA, run ? 0.16 : 0.10, run ? 0.52 : 0.36);
    if (!moving) stepA = 0;
    var s = Math.sin(ph), c = Math.cos(ph);
    var liftK = hpx * (run ? 0.045 : 0.026);
    var bob = moving ? Math.abs(c) * hpx * (run ? 0.038 : 0.016) : Math.sin(t * 1.35 + (o.x || 0) * 0.02) * hpx * 0.004;
    var sway = moving ? s * (run ? 0.050 : 0.022) : 0;
    var lean = (o.lean || 0) + (moving ? (run ? 0.130 : 0.0) + s * (run ? 0.020 : 0.004) : 0);
    if (o.actP != null) {
      /* 일하는 몸짓: 뒤로 젖혔다가 앞으로 내리찍는다 */
      var ap = clamp(o.actP, 0, 1);
      var ac = ap < 0.5 ? -(ap / 0.5) * (o.actBack == null ? 0.10 : o.actBack)
        : ap < 0.72 ? ((ap - 0.5) / 0.22) * ((o.actFwd == null ? 0.16 : o.actFwd) + (o.actBack == null ? 0.10 : o.actBack))
          : (1 - (ap - 0.72) / 0.28) * (o.actFwd == null ? 0.16 : o.actFwd);
      lean += ac;
      bob += ap > 0.5 && ap < 0.78 ? hpx * 0.02 : 0;
    }
    g.translate(o.x + sway * hpx * 0.35, o.y - bob);
    if (flip < 0) g.scale(-1, 1);
    g.rotate(lean);
    var sc = hpx / h;
    g.scale(sc, sc);
    g.translate(-w / 2, -h);

    var hipY = rig.leg * h;
    var ov = h * 0.075;
    var midX = (rig.legX[0] + rig.legX[1]) / 2 * w;

    /* 다리 두 벌: 발끝이 서로 반대로 내딛고, 앞으로 나가는 쪽이 살짝 든다 */
    if (moving && (mode === 'biped' || mode === 'quad' || mode === 'tree')) {
      /* v32: 가운데에서 두 다리가 맞닿는 자리를 조금 겹쳐 그려 세로 이음매를 없앤다 */
      var mo = Math.max(2, w * 0.045);
      var rects = [[0, hipY - ov, midX + mo, h], [Math.max(0, midX - mo), hipY - ov, w, h]];
      var piv = [rig.legX[0] * w, rig.legX[1] * w];
      for (var i = 0; i < 2; i++) {
        var r = rects[i], px = piv[i];
        if (r[2] - r[0] < 1) continue;
        var ang = (i ? 1 : -1) * stepA * s;
        var lift = (i ? Math.max(0, -c) : Math.max(0, c)) * liftK * 0.72;
        g.save();
        /* 발을 앞뒤로 내딛는다: 정강이를 축으로 조금 돌려 발끝이 들린다 */
        g.translate(px, hipY + ov * 0.35);
        g.rotate(ang);
        g.translate(-px, -(hipY + ov * 0.35));
        g.translate(0, -lift / sc);
        g.drawImage(im, r[0], r[1], r[2] - r[0], r[3] - r[1], r[0], r[1], r[2] - r[0], r[3] - r[1]);
        g.restore();
      }
      g.save();
      g.beginPath(); g.rect(0, 0, w, hipY + ov); g.clip();
      g.translate(midX, hipY);
      g.rotate(mode === 'quad' ? -lean * 0.5 : 0);
      g.translate(-midX, -hipY);
      g.drawImage(im, 0, 0, w, hipY + ov, 0, 0, w, hipY + ov);
      g.restore();
      /* 이음매 덮기: 허리 띠를 원본 그대로 한 번 더 놓아
         상체와 다리 사이의 가로 절단선이 보이지 않게 한다 */
      var by0 = hipY - ov * 0.30, bh = ov * 1.5;
      if (by0 + bh > h) bh = h - by0;
      g.save();
      g.beginPath(); g.rect(0, by0, w, bh); g.clip();
      g.drawImage(im, 0, by0, w, bh, 0, by0, w, bh);
      g.restore();
    } else {
      g.drawImage(im, 0, 0, w, h);
      if (mode === 'robe' && moving) {
        /* 치맛자락: 걸음마다 발치가 조금씩 흔들린다 */
        var hemY2 = h * 0.86;
        g.save();
        g.beginPath(); g.rect(0, hemY2, w, h - hemY2); g.clip();
        g.translate(midX, hemY2);
        g.rotate(s * 0.02);
        g.translate(-midX, -hemY2);
        g.drawImage(im, 0, 0);
        g.restore();
      }
    }
    g.restore();
  }

  window.MOTION = {
    fig: fig, rigOf: rigOf, analyze: analyze,
    /* 그림 없이 몸짓 값만 필요할 때 */
    bobOf: function (im, hpx, ph, moving, run) {
      return moving ? Math.abs(Math.cos(ph)) * hpx * (run ? 0.020 : 0.009) : 0;
    }
  };
})();

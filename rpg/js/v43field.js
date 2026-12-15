/* ── v43 · 5: 들판 재등장 다양화 ──────────────────────────────
   쓰러뜨린 자리가 반나절 뒤 돌아올 때, 늘 같은 종류가 같은 수로 서지 않는다.
   밤이면 잠에서 깬 다른 무리가, 비·눈·안개면 젖은 무리가, 위험한 땅이면
   큰 무리가, 때로는 우두머리가 그 자리에 선다. */
(function () {
  'use strict';
  var V43 = window.V43 = window.V43 || {};
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function K() {
    if (!window.G) return null;
    if (!G.v43field) G.v43field = { killed: {}, seen: 0 };
    if (!G.v43field.killed) G.v43field.killed = {};
    return G.v43field;
  }
  function key(region, k) { return region + '|' + k; }
  function hour() { return (window.G && G.hour != null) ? G.hour : 12; }
  function isNight() {
    try { if (window.isNight) return isNight(); } catch (e) { }
    var h = hour(); return h >= 20 || h < 6;
  }
  function dayBucket() { return Math.floor((window.G && G.day ? G.day : 1) * 4 + Math.floor(hour() / 6)); }

  /* ══ 1. 쓰러뜨린 자리를 기억한다 ═══════════════════════════ */
  /* v42의 winBattle 갈고리 뒤에 붙어 자리·집을 남긴다 */
  try {
    if (window.winBattle && !window.winBattle.__v43field) {
      var _wb = window.winBattle;
      window.winBattle = function () {
        var B = window.UI && UI.battle;
        var r = _wb.apply(this, arguments);
        try {
          if (B && B.won && B.spotKey) {
            var k = K(); if (!k) return r;
            var reg = (G && G.place) || 'plains';
            k.killed[key(reg, B.spotKey)] = { day: (G && G.day) || 1, hour: hour(), var: null, seen: 0 };
          }
        } catch (e) { }
        return r;
      };
      window.winBattle.__v43field = 1;
    }
  } catch (e) { }
  /* v42가 부르던 noteSpot 이 없어 조용히 지나가던 자리를 이어 준다 */
  try {
    if (window.V42 && !V42.noteSpot) {
      V42.noteSpot = function (spotKey, home) {
        var k = K(); if (!k || !spotKey) return;
        var reg = (G && G.place) || 'plains';
        if (!k.home) k.home = {};
        k.home[key(reg, spotKey)] = home ? { x: home.x, y: home.y } : null;
      };
    }
  } catch (e) { }

  /* ══ 2. 갈래 고르기 ═══════════════════════════════════════ */
  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h;
  }
  function regionMobs(region, except) {
    var out = [];
    try {
      var r = (window.REG && REG[region]) || {};
      (r.mobs || []).forEach(function (id) {
        if (!id || id === except) return;
        if (!window.MON || !MON[id]) return;
        out.push(id);
      });
    } catch (e) { }
    return out;
  }
  function figOfId(id) {
    try {
      var m = window.MON && MON[id];
      if (window.btl2 && btl2.monFig) return btl2.monFig(m ? m.art : 'raider');
    } catch (e) { }
    return null;
  }
  /* 조건(밤·날씨·위험도)으로 갈래를 고른다 */
  function choose(region, spotKey, baseId, seed) {
    var SP = (window.V43D && V43D.SPAWN) || {};
    var R = (window.REG && REG[region]) || {};
    var danger = R.lv || 1;
    var w = (window.G && G.weather) || '맑음';
    var night = isNight();
    var moods = [];
    if (night) moods.push('night');
    if (w === '비') moods.push('rain');
    else if (w === '눈') moods.push('snow');
    else if (w === '안개') moods.push('fog');
    else if (w === '바람') moods.push('wind');
    if (danger >= 6) moods.push('danger');
    var h = seed % 1000;
    /* 우두머리: 위험한 땅이거나 밤이면 다섯 번에 한 번쯤 */
    var bossOdds = (danger >= 8 ? 4 : 0) + (night ? 1 : 0) + (danger >= 6 ? 1 : 0);
    if (bossOdds && (h % 10) < bossOdds) {
      var b = SP.boss || { n: '우두머리', count: [1, 1], h: 1.3, boss: 1 };
      return { k: 'boss', n: b.n, count: b.count, h: b.h, boss: 1, id: baseId };
    }
    if (moods.length) {
      var m = moods[h % moods.length];
      var d = SP[m];
      if (d) {
        var out = { k: m, n: d.n, count: d.count, h: d.h, elite: d.elite || 0, why: d.why, id: baseId };
        /* 밤·안개에는 같은 땅의 다른 짐승이 섞여 온다 */
        if ((m === 'night' || m === 'fog') && (h % 3) === 0) {
          var cand = regionMobs(region, baseId);
          if (cand.length) out.id = cand[(h >>> 3) % cand.length];
        }
        return out;
      }
    }
    var back = SP.back || { n: '다시 모인 무리', count: [2, 3], h: 1.0 };
    return { k: 'back', n: back.n, count: back.count, h: back.h, id: baseId };
  }
  function countOf(v, seed) {
    var a = v.count || [2, 3];
    var lo = a[0] || 1, hi = a[1] || lo;
    if (hi <= lo) return lo;
    return lo + (seed % (hi - lo + 1));
  }
  /* 이 자리가 돌아왔는가 (죽인 적이 있고, 리젠 대기가 끝났는가) */
  V43.returned = function (region, spotKey) {
    var k = K(); if (!k) return false;
    var rec = k.killed[key(region, spotKey)];
    if (!rec) return false;
    try { if (window.V42 && V42.spotCooling && V42.spotCooling(region, spotKey)) return false; } catch (e) { }
    return true;
  };
  /* 갈래는 한 번 정해지면 그 자리가 다시 쓰러질 때까지 그대로 선다 */
  V43.variantOf = function (region, spotKey, baseId) {
    var k = K(); if (!k) return null;
    var kk = key(region, spotKey);
    var rec = k.killed[kk];
    if (!rec) return null;
    if (!rec.var || rec.var.stamp !== dayBucket()) {
      var h = hash(kk + '|' + (rec.day || 1) + '|' + dayBucket() + '|' + ((window.G && G.weather) || '') + '|' + (isNight() ? 'n' : 'd'));
      rec.var = choose(region, spotKey, baseId, h);
      rec.var.stamp = dayBucket();
      rec.var.count = countOf(rec.var, h >>> 5);
    }
    return rec.var;
  };

  /* ══ 3. 들판에 세울 때 갈래를 입힌다 ══════════════════════ */
  function nameOf(id) { try { return (window.MON && MON[id] && MON[id].name) || '짐승'; } catch (e) { return '짐승'; } }
  function lvOf(id) { try { return (window.MON && MON[id] && MON[id].lv) || 1; } catch (e) { return 1; } }
  function labelOf(v, id) {
    var nm = nameOf(id);
    if (v.boss) return '우두머리 ' + nm;
    var pre = String(v.n || '').replace(' 무리', '');
    return pre ? pre + ' ' + nm : nm;
  }
  function subOf(it, v) {
    var nm = (it.kind === 'hunt' ? '사냥감' : '몬스터');
    return nm + ' · ' + lvOf(it.id) + '단계 · ' + v.n + (v.boss ? ' · 우두머리' : '') + (v.count > 1 ? ' · ' + v.count + '마리' : '');
  }
  function apply(it, v, full) {
    if (v.id && v.id !== it.id && full) {
      var src = figOfId(v.id);
      if (src) { it.id = v.id; it.src = src; }
    }
    it.v43v = v;
    it.v43 = v.k;
    it.label = labelOf(v, it.id);
    it.sub = subOf(it, v);
    if (full) {
      it.h0 = it.h || 1.6;
      var mul = (v.h && v.h !== 1) ? v.h : 1;
      if (v.boss) mul *= 1.15;
      it.h = it.h0 * mul;
      if (v.boss) { it.miniCol = 'rgba(236,120,84,.95)'; it.ai = it.ai === 'guard' ? 'aggro' : it.ai; }
    }
    it.vcount = v.count;
    it.vboss = v.boss ? 1 : 0;
    it.velite = v.elite ? 1 : 0;
  }
  function dress(opts) {
    var items = (opts && opts.items) || [];
    var region = (opts && opts.region) || (window.G && G.place) || 'plains';
    var n = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it || (it.kind !== 'mob' && it.kind !== 'hunt')) continue;
      if (!V43.returned(region, it.key)) continue;
      var v = V43.variantOf(region, it.key, it.id);
      if (!v) continue;
      apply(it, v, true);
      n++;
    }
    return n;
  }
  /* 세계가 다시 세운 뒤(자란 개체·이름표 덮어쓰기) 한 번 더 이름을 입힌다 */
  V43.relabel = function (sc) {
    var items = (sc && sc.items) || [];
    var n = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it || !it.v43 || !it.v43v) continue;
      it.label = labelOf(it.v43v, it.id);
      it.sub = subOf(it, it.v43v);
      n++;
    }
    return n;
  };
  V43.dressField = dress;
  try {
    if (window.ISO && ISO.mount && !ISO.mount.__v43) {
      var _mount = ISO.mount;
      ISO.mount = function (opts) {
        try { opts = opts || {}; dress(opts); } catch (e) { }
        var sc = _mount.apply(this, arguments);
        try { V43.relabel(sc || (ISO.scene ? ISO.scene() : null)); } catch (e) { }
        return sc;
      };
      ISO.mount.__v43 = 1;
    }
  } catch (e) { }

  /* ══ 4. 싸움이 붙을 때 갈래를 그대로 넘긴다 ═══════════════ */
  V43.activeVariant = function (region, spotKey) {
    var k = K(); if (!k) return null;
    var rec = k.killed[key(region, spotKey)]; if (!rec || !rec.var) return null;
    return rec.var;
  };
  try {
    if (window.startBattle && !window.startBattle.__v43field) {
      var _sb = window.startBattle;
      window.startBattle = function (id, opt) {
        opt = opt || {};
        var v = null;
        try {
          if (opt.spotKey) {
            var reg = (window.G && G.place) || 'plains';
            v = V43.activeVariant(reg, opt.spotKey);
            if (v) {
              if (v.count) opt.count = v.count;
              if (v.boss) opt.boss = 1;
              if (v.elite) opt.elite = 1;
            }
          }
        } catch (e) { }
        var r = _sb.apply(this, arguments);
        try {
          var B = UI.battle;
          if (B && v) {
            B.v43 = v.k;
            if (v.boss) B.foes.forEach(function (f) {
              f.name = '우두머리 ' + (f.baseName || f.name);
              f.shortName = f.name;
            });
          }
        } catch (e) { }
        return r;
      };
      window.startBattle.__v43field = 1;
    }
  } catch (e) { }

  /* ══ 5. 검사용 ═══════════════════════════════════════════ */
  V43.fieldFacts = function () {
    var k = K() || { killed: {} };
    var keys = Object.keys(k.killed || {});
    var out = { killed: keys.length, cooling: 0, returned: 0, labels: [], variants: {}, seen: !!document.querySelector('.isostage') };
    keys.forEach(function (kk) {
      var p = kk.split('|');
      var reg = p[0], sk = p.slice(1).join('|');
      if (V43.returned(reg, sk)) {
        out.returned++;
        var v = (k.killed[kk] && k.killed[kk].var) || null;
        out.variants[sk] = v ? v.n : '';
        if (v) out.labels.push(v.n);
      } else out.cooling++;
    });
    try {
      var sc = window.ISO && ISO.scene ? ISO.scene() : null;
      if (sc && sc.items) out.onField = sc.items.filter(function (i) { return i && i.v43; }).map(function (i) { return { k: i.v43, label: i.label, n: i.vcount } });
    } catch (e) { }
    return out;
  };
  /* 들판이 다시 그려질 때마다 이름표를 갈래에 맞춘다 */
  V43.tick = function () {
    if (V43._quiet) return;
    try {
      var sc = (window.ISO && ISO.scene) ? ISO.scene() : null;
      if (sc && sc.items) V43.relabel(sc);
    } catch (e) { }
  };
  try { setInterval(function () { try { V43.tick(); } catch (e) { } }, 2000); } catch (e) { }
  window.V43 = V43;
})();

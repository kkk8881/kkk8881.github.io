/* ── v51: 그림표를 전수로 잇고 · 한 갈래를 여럿이 나눠 쓰던 것을 갈라 주고 ·
        특수 고장에 어울리는 독·화상 적을 세우고 · 두 줄로 서던 안내를 한 줄로 ──
   v50의 캡처에서 유황 박쥐와 연금술사가 **칼과 방패를 든 사람**으로 서 있었다.
   그림표(FIG)에 'bat'·'wizard'가 없어 모두 사람(raider)으로 떨어졌기 때문이다.
   이 판은 그 구멍을 막고, 같은 이름을 나눠 쓰던 종들을 갈라 세운다. */
(function () {
  'use strict';
  function D() { return window.V51D || {}; }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var V51 = window.V51 = window.V51 || {};
  V51.quiet = 0;
  V51.VER = 51;

  /* ══ 1. 그림 찾기 — 모든 길이 이 한 곳을 지난다 ═══════════════ */
  function figName(art) {
    var a = String(art == null ? '' : art);
    if (!a) return '';
    if (/^img\//.test(a)) return a;
    if (/^[a-z]+\//.test(a)) return 'img/' + a + '.png';
    var F = D().FIG || {};
    var f = F[a];
    if (f) return /^img\//.test(f) ? f : 'img/btl/' + f + '.png';
    return '';                      /* 그림표에 없는 이름 — 검사가 잡는다 */
  }
  /* 이름 — 몬스터가 아니면 길들일 짐승의 이름 */
  window.monNameOf = function (id) {
    if (window.MON && MON[id] && MON[id].name) return MON[id].name;
    var W = D().WILD || {};
    return (W[id] && W[id].n) || '짐승';
  };
  /* 몬스터 id·야생 동물 id·노예 종 id → 그림 (전투의 아군·노예도 사람으로 서지 않게) */
  V51.figOfId = function (id) {
    var m = window.MON && MON[id];
    if (m) return V51.fig(m.art);
    var W = D().WILD || {};
    if (W[id]) return V51.fig(W[id].art);
    var S = {
      vine: 'golem', centipede: 'spider', tombcat: 'wolf', wraith: 'ghost', mushroomman: 'shroom',
      leech: 'spider', bonesir: 'undeadknight', frostwolf: 'wolf', icewisp: 'wisp',
      skeletonknight: 'undeadknight', ashknight: 'raider', flamepriest: 'priest', apostle: 'priest',
      dog: 'wolf', cat: 'wolf', hawk: 'falcon', goat: 'goat', boar: 'boar', fox: 'wolf', hare: 'hare'
    };
    return V51.fig(S[id] || null);
  };
  V51.fig = function (art) {
    var u = figName(art);
    if (u) return u;
    /* 모르는 이름이 사람으로 서지는 않게 — 짐승의 기본은 늑대, 사람의 기본은 약탈자 */
    return 'img/btl/wolf.png';
  };
  /* 그림 파일 이름만 (들판·곁지도의 몸 높이표가 읽는다) */
  V51.figKey = function (art) {
    var u = figName(art) || 'img/btl/wolf.png';
    return u.replace(/^.*\//, '').replace(/\.png$/, '');
  };
  V51.unmapped = function () {
    var F = D().FIG || {}, out = {};
    if (!window.MON) return [];
    Object.keys(MON).forEach(function (id) {
      var a = String((MON[id] || {}).art == null ? '' : MON[id].art);
      if (!a || /^img\//.test(a) || /^[a-z]+\//.test(a)) return;
      if (!F[a] && !out[a]) out[a] = (MON[id].name || id);
    });
    return out;
  };

  /* ══ 2. 몬스터마다 제 그림 — 같은 이름을 나눠 쓰던 것들을 갈라 준다 ══ */
  function applyArt() {
    if (!window.MON) return;
    var A = D().ART || {};
    for (var id in A) {
      var m = MON[id];
      if (!m) continue;
      if (m.art !== A[id]) m.art = A[id];
      m.v51art = 1;
    }
  }
  applyArt();
  /* 이 판 뒤에 만들어지는 몬스터도 같은 규칙으로 (한 번 더) */
  V51.applyArt = applyArt;

  /* ══ 3. 그림을 쓰는 모든 문을 이 표로 ═════════════════════════ */
  function hookFig() {
    /* 전투·들판·던전·곁지도·목록이 모두 btl2.monFig 를 지난다 */
    if (window.btl2) {
      window.btl2.monFig = function (art) { return V51.fig(art); };
    } else {
      window.btl2 = { monFig: function (art) { return V51.fig(art); } };
    }
    /* 옛 화면(초상·몬스터 고르기·캐릭터 창)이 쓰는 두 길 */
    window.figUrl = function (art) { return V51.fig(art); };
    window.monArtUrl = function (art) { return V51.fig(art); };
    /* 몸 높이 — 들판이 읽는 표 (huntfield 가 이 표를 먼저 본다) */
    window.V51H = D().H || {};
  }
  try { hookFig(); } catch (e) { }

  /* 울음소리 — 새 그림의 소리 */
  try {
    if (window.sfxCry && !window.sfxCry.__v51) {
      var _cry = window.sfxCry;
      window.sfxCry = function (art) {
        var C = D().CRY || {}, k = C[String(art == null ? '' : art).toLowerCase()];
        if (k) { try { window.sfx(k, { gain: .9 }); } catch (e) { } return k; }
        return _cry.apply(this, arguments);
      };
      window.sfxCry.__v51 = 1;
    }
  } catch (e) { }

  /* ══ 4. 특수 고장 — 그 땅에 어울리는 독·화상 적 ═════════════ */
  function addMonsters() {
    var L = D().NEWMON || [];
    if (!window.MON) return;
    for (var i = 0; i < L.length; i++) {
      var m = L[i];
      if (MON[m.id]) continue;
      var o = { id: m.id, lv: m.lv, hp: m.hp, atk: m.atk, def: m.def, agi: m.agi,
        exp: m.exp, gold: m.gold, moves: m.moves, drops: m.drops, capturable: true, rank: '일반' };
      for (var k in m) if (k !== 'moves' && k !== 'drops') o[k] = m[k];
      o.moves = m.moves; o.drops = m.drops;
      MON[m.id] = o;
    }
  }
  function fixWorlds() {
    /* ① 이름만 남아 있던 짐승을 제 이름으로 */
    var F = D().MOBFIX || {};
    if (window.REG && window.MON) {
      for (var rid0 in F) {
        var r0 = REG[rid0]; if (!r0 || !r0.mobs) continue;
        var fix = F[rid0];
        r0.mobs = r0.mobs.map(function (id) {
          if (!(id in fix)) return id;
          return fix[id];                      /* null 이면 걷어 낸다 */
        }).filter(Boolean);
      }
    }
    /* ② 특수 고장의 짐승 목록을 그 땅에 어울리는 것으로 */
    var W = D().WORLD || {};
    if (!window.REG) return;
    for (var rid in W) {
      var r = REG[rid];
      if (!r) continue;
      var list = W[rid].filter(function (id) { return window.MON && MON[id]; });
      if (list.length) r.mobs = list;
    }
  }
  /* v42의 떠돌이 자리표(window.MORE_SPECIES)에도 그 땅의 짐승을 넣는다 */
  function fixMore() {
    var M = window.MORE_SPECIES, L = D().MORE || {};
    if (!M) return;
    for (var rid in L) M[rid] = L[rid];
  }
  try { addMonsters(); applyArt(); fixWorlds(); fixMore(); } catch (e) { }

  /* 그 땅에 이름뿐인 짐승(자료 없는 id)이 남아 있는가 — 검사가 읽는다 */
  V51.brokenMobs = function () {
    var out = [];
    if (!window.REG || !window.MON) return out;
    Object.keys(REG).forEach(function (rid) {
      ((REG[rid] || {}).mobs || []).forEach(function (id) {
        if (!MON[id]) out.push(rid + '·' + id);
      });
    });
    return out;
  };
  /* 특수 고장의 사실 — 독·화상·단계·빌려 온 낮은 짐승 */
  V51.worlds = function () {
    var out = {};
    var W = D().WORLD || {};
    for (var rid in W) {
      var r = window.REG && REG[rid]; if (!r) continue;
      var p = 0, b = 0, low = [], best = 0, names = [];
      (r.mobs || []).forEach(function (id) {
        var m = window.MON ? MON[id] : null; if (!m) return;
        names.push(m.name);
        (m.moves || []).forEach(function (mv) {
          if (!mv) return;
          if (mv.t === 'poison') p++;
          if (mv.t === 'burn') b++;
        });
        if ((m.lv || 0) > best) best = m.lv || 0;
        if ((m.lv || 0) <= 6) low.push(m.name);
      });
      out[rid] = { name: r.name, lv: r.lv, mobs: names, poison: p > 0, burn: b > 0, best: best, low: low };
    }
    return out;
  };

  /* ══ 5. 두 줄로 서던 안내 — 병력 상한과 훈련(100)이 함께 차면 한 줄만 ══ */
  function bothFull() {
    try { return !!(window.V50 && V50.bothFull && V50.bothFull()); } catch (e) { return false; }
  }
  /* 무장 강화 갈래인가 — onclick 이 지워진 뒤(v49)에는 이름으로 알아본다 */
  function isArm(el) {
    if (!el) return false;
    if ((el.getAttribute && el.getAttribute('onclick') || '').indexOf("'arm'") >= 0) return true;
    if (String(el.innerHTML || '').indexOf("'arm'") >= 0) return true;
    return /무장 강화/.test(String(el.innerText || el.textContent || ''));
  }
  function markArm(sc, off) {
    if (!sc) return;
    var rows = sc.querySelectorAll('.v48over .v48orow');
    Array.prototype.forEach.call(rows, function (row) {
      if (!isArm(row)) return;
      if (row.classList) row.classList.toggle('v51armoff', !!off);
      row.setAttribute('aria-hidden', off ? 'true' : 'false');
    });
    var alts = sc.querySelectorAll('.v48odlg .v48oalt');
    Array.prototype.forEach.call(alts, function (b) {
      if (!isArm(b)) return;
      if (b.classList) b.classList.toggle('v51armoff', !!off);
    });
  }
  /* 확인 창은 화면 밖(모달)이라 따로 손본다 */
  function markArmModal() {
    var m = document.getElementById('modal');
    if (!m || !m.classList.contains('on')) return;
    var alts = m.querySelectorAll('.v48oalt');
    Array.prototype.forEach.call(alts, function (b) {
      if (!isArm(b)) return;
      if (b.classList) b.classList.toggle('v51armoff', !!bothFull());
      b.setAttribute('aria-hidden', bothFull() ? 'true' : 'false');
    });
  }
  V51.after = function () {
    var sc = document.getElementById('screen');
    if (!sc || !window.G || !G.name) return;
    try { markArm(sc, bothFull()); } catch (e) { }
    try { markArmModal(); } catch (e) { }
  };
  try {
    if (window.ACT && ACT.v48OverDlg && !ACT.v48OverDlg.__v51) {
      var _dlg = ACT.v48OverDlg;
      ACT.v48OverDlg = function () {
        var r = _dlg.apply(this, arguments);
        try { markArmModal(); } catch (e) { }
        return r;
      };
      ACT.v48OverDlg.__v51 = 1;
    }
  } catch (e) { }
  /* 병력 확인 창(무엇을 넣을까)도 같은 규칙으로 — 무장 강화 갈래를 감춘다 */
  try {
    if (window.ACT && ACT.v46PutDlg && !ACT.v46PutDlg.__v51) {
      var _pdlg = ACT.v46PutDlg;
      ACT.v46PutDlg = function () {
        var r = _pdlg.apply(this, arguments);
        try { markArmModal(); } catch (e) { }
        return r;
      };
      ACT.v46PutDlg.__v51 = 1;
    }
  } catch (e) { }
  try {
    var _r51 = window.render;
    window.render = function () {
      var r = _r51.apply(this, arguments);
      try { V51.after(); } catch (e) { }
      return r;
    };
  } catch (e) { }

  /* 화면에 남은 「훈련 상한(100)에 닿았다」 줄 — 검사가 읽는다 */
  V51.armLines = function () {
    var sc = document.getElementById('screen'), m = document.getElementById('modal');
    var n = 0, out = [];
    [sc, m].forEach(function (host) {
      if (!host) return;
      var all = host.querySelectorAll('.v48orow, .v48oalt');
      Array.prototype.forEach.call(all, function (x) {
        if (!isArm(x)) return;
        if (x.classList && x.classList.contains('v51armoff')) return;
        n++;
        out.push(String(x.innerText || '').replace(/\n/g, ' | ').slice(0, 80));
      });
    });
    return { n: n, lines: out };
  };

  /* ══ 6. 검사에 답한다 ═══════════════════════════════════════ */
  V51.facts = function () {
    var on = !!(window.V51D && V51D.FIG && V51D.ART && V51D.NEWMON && V51D.WORLD);
    var mon = (D().NEWMON || []).map(function (m) { return { id: m.id, name: m.name, on: !!(window.MON && MON[m.id]), art: m.art }; });
    var figs = {};
    if (window.MON) Object.keys(MON).forEach(function (id) { figs[id] = V51.fig(MON[id].art); });
    var raiderWrong = [];
    if (window.MON) Object.keys(MON).forEach(function (id) {
      var m = MON[id];
      if (!m || !figs[id] || figs[id].indexOf('/raider.png') < 0) return;
      var fam = String(m.family || '');
      if (/인간|사람/.test(fam)) return;
      if (/산적|도적|경비|수비|밀수|기수|용병|전쟁|기사|약탈|해적|장사/.test(String(m.name || ''))) return;
      raiderWrong.push(m.name || id);
    });
    return {
      on: on, ver: V51.VER,
      unmapped: V51.unmapped(),
      figs: figs,
      raiderWrong: raiderWrong,
      mon: mon,
      worlds: V51.worlds(),
      broken: V51.brokenMobs(),
      both: bothFull(),
      arm: V51.armLines()
    };
  };
  window.V51 = V51;
})();

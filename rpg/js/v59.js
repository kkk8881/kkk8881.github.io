/* ── v59: 동료 재능 완성 · 동료의 무기 갈래 · 화면 다듬기 ───────
   v58 에서는 동료의 거한(체력)·빠른 적응·무기 전문화 일부만 수치로 붙었고,
   구사일생·치명적 일격·방패 전문가·발놀림·뒤잡기·일격의 손은 내 쪽에만 있었다.
   이 파일은 같은 재능을 동료에게도 똑같이 붙이고, 영입 동료의 수치를
   읽는 검사에 답한다. */
(function () {
  'use strict';
  function D() { return window.V59D || {}; }
  function V58() { return window.V58 || null; }
  function B() { return window.UI ? UI.battle : null; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function log(t, c) { try { if (window.pushLog && UI.battle) pushLog(t, c || 'sys'); } catch (e) { } }

  var V59 = window.V59 = window.V59 || {};
  V59.VER = 59;
  V59.pending = { ally: null };

  /* ══ 1. 동료의 무기 갈래 ═══════════════════════════════════ */
  var WC = { 도끼: 'axe', 둔기: 'mace', 창: 'spear', 단검: 'dagger', 검: 'sword', 활: 'bow', 지팡이: 'staff' };
  V59.allyCat = function (a) {
    if (!a) return '';
    var id = typeof a === 'string' ? a : (a.id || '');
    var m = (D().ALLY_W || {});
    if (id && m[id]) return m[id];
    var nm = String((a && (a.role || a.name)) || '');
    if (/궁|사냥|약초/.test(nm)) return '활';
    if (/도적|밀수|정보|단검/.test(nm)) return '단검';
    if (/사제|대장장이|전사|수도/.test(nm)) return '둔기';
    if (/비술|마법|술/.test(nm)) return '지팡이';
    return '';
  };
  V59.allyCatKey = function (a) {
    var c = V59.allyCat(a);
    return (window.V58 && V58().wcatOf) ? V58().wcatOf({ name: c, cat: c }) : c;
  };
  V59.allyStep = function (a) {
    if (!a || !a.id || !window.V58 || a.kind !== 'comp') return 0;
    return Math.min(2, V58().rank(a.id, 'balnolm') | 0);
  };
  V59.allyCatIndex = function (a) {
    var c = V59.allyCat(a);
    return c === '둔기' ? 'mace' : c === '도끼' ? 'axe' : c === '창' ? 'spear' : c === '단검' ? 'dagger' : c === '검' ? 'sword' : '';
  };

  /* ══ 2. 동료의 거한 — 방어구 +1단수 ════════════════════════ */
  if (window.compStat && !window.compStat.__v59) {
    var _cs = window.compStat;
    window.compStat = function (id) {
      var st = _cs.apply(null, arguments);
      try {
        if (st && id && window.V58) {
          var r = V58().rank(id, 'geohan') | 0;
          if (r) st.def = (st.def || 0) + r;
        }
      } catch (e) { }
      return st;
    };
    window.compStat.__v59 = 1;
  }

  /* ══ 3. 동료의 재능 — 공격 쪽 ═════════════════════════════
     V33.allyK 는 battle.js 의 동료 공격마다 불린다. 여기서
       · 치명적 일격 5%×단수 (급소가 터지면 1.6배)
       · 빠른 적응 — 같은 적을 두 번째부터 6%×단수
       · 무기 전문가 — 자기 무기 갈래일 때 4%×단수, 단검은 급소 +4%×단수
       · 뒤잡기 — 등 뒤에서 치면 6%×단수
       · 일격의 손 — 방어구를 15%×단수 더 깎는다(V59B.hurtFoe 가 받는다)
     을 얹는다. V58 은 여기서 손을 떼고 이 파일이 맡는다. */
  function allyBattleState(b) {
    if (!b) return null;
    if (!b.v59) b.v59 = { allyHits: {}, allyStand: {} };
    if (!b.v59.allyHits) b.v59.allyHits = {};
    if (!b.v59.allyStand) b.v59.allyStand = {};
    return b.v59;
  }
  V59.allyState = allyBattleState;
  V59.allyK = function (a) {
    var k = 1;
    try { V59.pending.ally = null; } catch (e0) { }
    try {
      if (a && a.id && window.V58) {
        var V = V58(), b = B(), id = a.id;
        if (a.kind === 'comp' || a.kind === 'guest') {
          /* base 사기·사연은 아래 원래 함수가 이미 얹는다 — 여기서는 재능만 */
          var tf = b && b.foes ? b.foes[b.target || 0] : null;
          var st = allyBattleState(b);
          var tk = tf ? String(tf.uid || tf.posIdx || tf.name || '0') : '0';
          var hk = id + '|' + tk;
          var hits = 0;
          if (st) { hits = st.allyHits[hk] | 0; st.allyHits[hk] = hits + 1; }

          var pr = V.rank(id, 'ppareun') | 0;
          if (pr && hits >= 1) k += .06 * pr;

          var catIx = V59.allyCatIndex(a);
          var wr = catIx ? (V.rank(id, 'w_' + catIx) | 0) : 0;
          if (wr) {
            k += .04 * wr;                          /* 무기 전문가 — 그 갈래 피해 */
            if (catIx === 'sword') k += .02 * wr;   /* 검 전문가 — 조금 더 */
            if (catIx === 'axe' && tf && (tf.shieldHp || 0) > 0) k += .05 * wr;
          }

          var crit = 0;
          crit += .05 * (V.rank(id, 'chimyeong') | 0);
          if (catIx === 'dagger') crit += .04 * wr;
          if (crit > 0 && Math.random() < crit) {
            k *= 1.6;
            log((a.name || '동료') + ' · 급소를 노린 일격!', 'me');
            try { if (window.sfx) sfx('crit', { gain: .5 }); } catch (e) { }
          }

          var bk = V.rank(id, 'dwijap') | 0;
          if (bk && b && b.tac) {
            var ai = (b.allies || []).indexOf(a);
            var pa = b.tac.allies[ai], fi = (b.foes || []).indexOf(tf);
            var fo = fi >= 0 ? b.tac.foes[fi] : null;
            if (pa && fo && (pa.x - fo.x) * (fo.face || -1) <= -1) k += .06 * bk;
          }

          var armK = 1 + .15 * (V.rank(id, 'ilgyeok') | 0);
          V59.pending.ally = { a: a, armorK: armK };
        }
      }
    } catch (e) { }
    return k;
  };
  if (window.V33 && V33.allyK && !V33.allyK.__v59) {
    var _ak = V33.allyK;
    V33.allyK = function (a) {
      var k = 1;
      try { k = _ak.apply(this, arguments) || 1; } catch (e) { k = 1; }
      try { k *= V59.allyK(a); } catch (e2) { }
      return k;
    };
    V33.allyK.__v59 = 1;
  }

  /* V58 의 동료 allyK 보정은 v59 로 옮겼다 — 겹쳐 세지 않게 여기서는 아무것도 더하지 않는다 */
  /* (v58.js 의 V33.allyK 갈고리를 이 파일이 대신한다 — build 에서 v58.js 수정) */

  /* ══ 4. 동료의 재능 — 방어 쪽 ═════════════════════════════
     방패 전문가 — 곁에 아군이 서서 방패 벽을 이룬 동료는 받는 피해 −4%×단수 */
  if (window.V44 && V44.allyHitK && !V44.allyHitK.__v59) {
    var _ahk = V44.allyHitK;
    V44.allyHitK = function (a, mv, B2) {
      var k = 1;
      try { k = _ahk.apply(this, arguments) || 1; } catch (e) { k = 1; }
      try {
        if (a && a.id && a.kind === 'comp' && window.V58) {
          var r = Math.min(2, V58().rank(a.id, 'bangpae') | 0);
          var b = B2 || B();
          if (r && b && b.tac) {
            var ai = (b.allies || []).indexOf(a), pa = b.tac.allies[ai];
            if (pa) {
              var near = false;
              (b.tac.allies || []).forEach(function (p, j) {
                if (!p || j === ai) return;
                if (!b.allies[j] || b.allies[j].hp <= 0) return;
                if (Math.abs(p.x - pa.x) + Math.abs(p.y - pa.y) === 1) near = true;
              });
              if (!near && b.tac.hero && Math.abs(b.tac.hero.x - pa.x) + Math.abs(b.tac.hero.y - pa.y) === 1) near = true;
              if (near) k *= (1 - .04 * r);
            }
          }
        }
      } catch (e2) { }
      return k;
    };
    V44.allyHitK.__v59 = 1;
  }
  /* 구사일생 — 동료가 쓰러질 일격을 한 번 체력 1로 버틴다 */
  V59.allyLastStand = function (a) {
    if (!a || !a.id || !window.V58) return 0;
    if (a.kind !== 'comp' && a.kind !== 'guest') return 0;
    if (V58().rank(a.id, 'gusail') <= 0) return 0;
    var b = B(), st = allyBattleState(b); if (!st) return 0;
    var k = 's|' + a.id;
    if (st.allyStand[k]) return 0;
    st.allyStand[k] = 1;
    a.hp = 1;
    log('『' + (a.name || '동료') + '』' + (window.jp ? jp(a.name || '동료', '이') : '이') +
      ' 이를 악물고 버텼다 · 구사일생', 'me');
    return 1;
  };

  /* ══ 5. 길잡이 — 동료가 데리고 있어도 밤·안개를 덜 받는다 ═══ */
  if (window.V57 && V57.rangeMod && !V57.rangeMod.__v59) {
    var _rm = V57.rangeMod;
    V57.rangeMod = function () {
      var r = 0;
      try { r = _rm.apply(this, arguments) || 0; } catch (e) { }
      try {
        if (r < 0 && window.V58) {
          var party = V58().partyRank('giljabi') | 0;
          var hero = V58().rank('hero', 'giljabi') | 0;
          var extra = Math.max(0, Math.min(2, party - hero));
          if (extra) r = Math.min(0, r + extra);
        }
      } catch (e2) { }
      return r;
    };
    V57.rangeMod.__v59 = 1;
  }

  /* ══ 6. 재능 화면 — 동료의 무기 갈래를 적어 준다 ═══════════ */
  if (window.VIEWS && VIEWS.talent && !VIEWS.talent.__v59) {
    var _vt = VIEWS.talent;
    VIEWS.talent = function (sc) {
      var r = _vt.apply(this, arguments);
      try {
        var who = UI.v58who || 'hero';
        if (who !== 'hero' && sc) {
          var cat = V59.allyCat(who);
          if (cat) {
            var box = sc.querySelector('.v58inn');
            var html = '<div class="v59wcat">' + (D().ALLY_W_LINE || '쓰는 무기 갈래') +
              ' · <b>' + cat + '</b> · 무기 전문가는 이 갈래일 때 온전히 붙는다</div>';
            if (box) box.insertAdjacentHTML('afterend', html);
            else {
              var h2 = sc.querySelector('.v58pts');
              if (h2) h2.insertAdjacentHTML('afterend', html);
            }
          }
        }
      } catch (e) { }
      return r;
    };
    VIEWS.talent.__v59 = 1;
  }

  /* ══ 7. 검사에 답한다 ═════════════════════════════════════ */
  V59.facts = function () {
    var b = B();
    return {
      ver: V59.VER,
      tal: (window.V58D && V58D.TAL ? V58D.TAL.length : 0),
      allyW: (D().ALLY_W || {}),
      bal: (D().BAL || {}),
      tac: (D().TAC || {}),
      battle: b && b.v59 ? {
        allyStand: Object.keys(b.v59.allyStand || {}),
        allyHits: b.v59.allyHits || {}
      } : null
    };
  };
  window.V59 = V59;
})();

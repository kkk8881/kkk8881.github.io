/* ── v58: 기술 점수와 재능 찍기 ─────────────────────────────
   단계가 오를 때마다 기술 점수를 받아, 일행 화면에서 재능과 무기 전문화를
   직접 찍는다. 재능은 모두 순우리말·쉬운 한국어로 적었고, 찍은 만큼
   실제 전투 수치(체력·명중·급소·방어구 깎기·발놀림·방패)에 붙는다.

   · 나와 동료가 함께 받는다 (동료는 영입한 단계부터 같은 셈으로 오른다)
   · 영입 동료는 출신에 따라 타고난 결이 다르다 — 기술 점수 없이 처음부터
   · 재능 화면은 일행 화면에서 들어간다 */
(function () {
  'use strict';
  function D() { return window.V58D || {}; }
  function TALS() { return D().TAL || []; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  var V58 = window.V58 = window.V58 || {};
  V58.VER = 58;

  /* ══ 1. 받은 점수 셈 ═════════════════════════════════════ */
  function grant(lv) {
    var p = D().PT || { perLevel: 1, bonusEvery: 5, bonus: 1, maxGrant: 40 };
    lv = Math.max(1, lv | 0);
    var n = (lv - 1) * (p.perLevel || 1) + Math.floor(lv / (p.bonusEvery || 5)) * (p.bonus || 1);
    return Math.min(p.maxGrant || 40, Math.max(0, n));
  }
  V58.grant = grant;

  function fresh(who, lv) {
    return { lv: lv | 0, pts: grant(lv), spent: 0, taken: {} };
  }
  V58.state = function () {
    if (!window.G || !G) return null;
    if (!G.v58) G.v58 = { h: null, c: {} };
    var s = G.v58;
    if (!s.c) s.c = {};
    if (!s.h) s.h = fresh('h', G.level || 1);
    else {
      /* 기록을 그대로 이어 받았을 때: 오른 단계만큼 점수를 더 준다 */
      var lv = G.level || 1;
      if ((s.h.lv | 0) < lv) { s.h.pts = (s.h.pts || 0) + (grant(lv) - grant(s.h.lv | 0)); s.h.lv = lv; try { V58.clearRank(); } catch (e) { } }
      if (!s.h.taken) s.h.taken = {};
    }
    return s;
  };
  /* 동료 — 영입한 단계부터 같은 셈으로 오른다 */
  V58.compState = function (id) {
    var s = V58.state(); if (!s) return null;
    if (!s.c[id]) s.c[id] = { lv: G.level || 1, pts: 0, spent: 0, taken: {} };
    var c = s.c[id];
    if ((c.lv | 0) < (G.level || 1)) { c.pts = (c.pts || 0) + (grant(G.level || 1) - grant(c.lv | 0)); c.lv = G.level || 1; }
    if (!c.taken) c.taken = {};
    return c;
  };
  V58.whoState = function (who) {
    if (!who || who === 'hero' || who === 'h') return V58.state() ? V58.state().h : null;
    return V58.compState(who);
  };
  V58.nameOf = function (who) {
    if (!who || who === 'hero' || who === 'h') return (window.G && G.name) || '나';
    return (window.COMPS && COMPS[who] && COMPS[who].name) || who;
  };
  /* 타고난 결 (동료만) */
  V58.innate = function (who) {
    if (!who || who === 'hero' || who === 'h') return [];
    return ((D().INN || {})[who] || []).slice();
  };
  /* 찍은 단수는 자주 읽힌다(능력치·피해 셈마다) — 작은 기억을 둔다 */
  var RC = {};
  V58.rank = function (who, talId) {
    var k = (who || 'hero') + '|' + talId;
    if (RC[k] !== undefined) return RC[k];
    var st = V58.whoState(who); if (!st) return 0;
    var n = st.taken[talId] | 0;
    if (V58.innate(who).indexOf(talId) >= 0) n += 1;
    RC[k] = n;
    return n;
  };
  V58.clearRank = function () { RC = {}; PC = { at: 0, r: 0 }; };
  var PC = { at: 0, r: 0 };
  V58.points = function (who) {
    var st = V58.whoState(who); if (!st) return 0;
    return Math.max(0, (st.pts | 0) - (st.spent | 0));
  };
  V58.spent = function (who) {
    var st = V58.whoState(who); if (!st) return 0;
    return st.spent | 0;
  };
  V58.maxOf = function (talId) {
    var t = null;
    TALS().forEach(function (x) { if (x.id === talId) t = x; });
    return t ? (t.max || 1) : 0;
  };
  V58.canTake = function (who, talId) {
    var t = null;
    TALS().forEach(function (x) { if (x.id === talId) t = x; });
    if (!t) return { ok: 0, why: '그런 재능이 없다' };
    if (V58.points(who) <= 0) return { ok: 0, why: '기술 점수가 모자란다' };
    if (V58.rank(who, talId) >= (t.max || 1)) return { ok: 0, why: '더 찍을 수 없다' };
    return { ok: 1, why: '' };
  };
  V58.take = function (who, talId) {
    var c = V58.canTake(who, talId);
    if (!c.ok) { try { toast(c.why); } catch (e) { } return 0; }
    var st = V58.whoState(who);
    st.taken[talId] = (st.taken[talId] | 0) + 1;
    st.spent = (st.spent | 0) + 1;
    V58.clearRank();
    var t = null; TALS().forEach(function (x) { if (x.id === talId) t = x; });
    try {
      toast(V58.nameOf(who) + ' · ' + t.n + ' ' + V58.rank(who, talId) + '단수');
      if (window.sfx) sfx('levelup', { gain: .3 });
    } catch (e) { }
    try { autoSave(); } catch (e) { }
    try { render(); } catch (e) { }
    return 1;
  };
  /* 재능 하나가 주는 값 × 찍은 단수 */
  V58.sum = function (who, key) {
    var s = 0;
    TALS().forEach(function (t) {
      if (t[key] == null) return;
      s += (t[key]) * V58.rank(who, t.id);
    });
    return s;
  };
  /* 파티 전체에서 가장 높은 단수 (길잡이처럼 일행 전체에 붙는 결) */
  V58.partyRank = function (talId) {
    var now = Date.now();
    if (talId === 'giljabi' && now - PC.at < 800) return PC.r;
    var r = V58.rank('hero', talId);
    Object.keys((window.G && G.comps) || {}).forEach(function (id) {
      r = Math.max(r, V58.compState(id) ? V58.rank(id, talId) : 0);
    });
    if (talId === 'giljabi') { PC.at = now; PC.r = r; }
    return r;
  };

  /* ══ 2. 무기 갈래 ═══════════════════════════════════════ */
  V58.worn = function (slot) {
    var id = window.G && G.equip ? G.equip[slot] : null;
    return id && window.ITEMS ? (ITEMS[id] || null) : null;
  };
  V58.wcatOf = function (it) {
    it = it || V58.worn('weapon');
    if (!it) return '';
    var s = String(it.name || '') + ' ' + String(it.cat || '');
    if (/단검|비수|쌍칼|칼날/.test(s)) return '단검';
    if (/도끼/.test(s)) return '도끼';
    if (/둔기|망치|몽둥이|철퇴|해머|곤봉/.test(s)) return '둔기';
    if (/할버드|갈래창|창|미늘창|폴액스/.test(s)) return '창';
    if (/활|석궁/.test(s)) return '활';
    if (/지팡이|홀|수정봉/.test(s)) return '지팡이';
    if (/검|대검|곡검|장검|세검/.test(s)) return '검';
    return '둔기';                  /* 이름에 갈래가 없으면 묵직한 것으로 본다 */
  };
  V58.wcat = function () { return V58.wcatOf(V58.worn('weapon')); };
  V58.wmove = function () { return (D().WEP || {})[V58.wcat()] || null; };
  V58.hasShieldNow = function () {
    return !!(window.V57 && V57.hasShield && V57.hasShield());
  };

  /* ══ 3. 전투 수치로 잇기 (내 쪽) ════════════════════════
     재능을 하나도 찍지 않으면 모든 값이 0/1이라 예전과 똑같다. */
  /* 무기 전문화는 그 무기를 들었을 때만 셈에 붙는다 */
  V58.fxSum = function (who, key) {
    var s = 0, cat = (who === 'hero' || who === 'h') ? V58.wcat() : '';
    TALS().forEach(function (t) {
      if (t[key] == null) return;
      if (t.wcat && cat && t.wcat !== cat) return;
      s += t[key] * V58.rank(who, t.id);
    });
    return s;
  };
  V58.hitBonus = function () { return V58.fxSum('hero', 'hit'); };
  V58.critBonus = function () { return V58.fxSum('hero', 'crit'); };
  V58.dmgBonus = function () { return V58.fxSum('hero', 'dmg'); };
  V58.wPow = function () { return V58.fxSum('hero', 'pow'); };
  V58.armorDmgK = function () { return 1 + V58.fxSum('hero', 'armorDmg'); };
  V58.shieldCutExtra = function () { return V58.sum('hero', 'shield'); };
  V58.moveExtra = function () { return Math.min(2, V58.sum('hero', 'move')); };
  V58.sightExtra = function () { return Math.min(1, V58.sum('hero', 'sight')); };
  V58.adaptK = function (who, hits) {
    var r = V58.sum(who || 'hero', 'adapt');
    return hits >= 1 ? 1 + r : 1;                    /* 두 번째부터 */
  };
  V58.waitBonus = function () { return V58.sum('hero', 'wait'); };
  V58.backBonus = function () { return V58.sum('hero', 'back'); };
  V58.lastStand = function () { return V58.rank('hero', 'gusail') > 0; };

  /* 체력·방어구 — 능력치 셈에 얹는다 */
  var _eff = window.eff;
  if (_eff && !_eff.__v58) {
    window.eff = function () {
      var o = _eff.apply(null, arguments);
      try {
        var st = V58.state(); if (!st) return o;
        var hpK = V58.sum('hero', 'hp');
        if (hpK) o.hp = Math.round(o.hp * (1 + hpK));
        var ar = V58.sum('hero', 'armor');
        if (ar) o.def = (o.def || 0) + ar;
      } catch (e) { }
      return o;
    };
    window.eff.__v58 = 1;
  }

  /* 발놀림 — 한 수에 한 칸 더 */
  if (window.TAC && TAC.moveMod && !TAC.moveMod.__v58) {
    var _mm = TAC.moveMod;
    TAC.moveMod = function () {
      var r = 0;
      try { r = _mm.apply(null, arguments) || 0; } catch (e) { }
      try { r += V58.moveExtra(); } catch (e) { }
      return r;
    };
    TAC.moveMod.__v58 = 1;
  }
  /* 길잡이 — 밤·안개에도 멀리 본다 */
  if (window.V57 && V57.rangeMod && !V57.rangeMod.__v58) {
    var _rm = V57.rangeMod;
    V57.rangeMod = function () {
      var r = 0;
      try { r = _rm.apply(null, arguments) || 0; } catch (e) { }
      try { if (r < 0) r = Math.min(0, r + V58.sightExtra()); } catch (e) { }
      return r;
    };
    V57.rangeMod.__v58 = 1;
  }
  /* 길잡이 — 일행의 걸음이 빠르다 */
  if (window.weightSpeedMul && !window.weightSpeedMul.__v58) {
    var _wk = window.weightSpeedMul;
    window.weightSpeedMul = function () {
      var r = 1;
      try { r = _wk.apply(null, arguments) || 1; } catch (e) { }
      try {
        var pr = V58.partyRank('giljabi');
        if (pr) r *= 1 + Math.min(.2, .08 * pr);
      } catch (e) { }
      return r;
    };
    window.weightSpeedMul.__v58 = 1;
  }
  /* 동료의 타고난 결 — 체력(거한) */
  var _cs = window.compStat;
  if (_cs && !_cs.__v58) {
    window.compStat = function (id) {
      var st = _cs.apply(null, arguments);
      try {
        var r = V58.rank(id, 'geohan');
        if (r) st.hp = Math.round(st.hp * (1 + .08 * r));
      } catch (e) { }
      return st;
    };
    window.compStat.__v58 = 1;
  }
  /* 동료의 타고난 결 — 피해(빠른 적응·무기 전문화) */
  if (window.V33 && V33.allyK && !V33.allyK.__v58) {
    var _ak = V33.allyK;
    V33.allyK = function (a) {
      var k = 1;
      try { k = _ak.apply(null, arguments) || 1; } catch (e) { }
      try {
        var id = a && a.id;
        if (id) {
          k += .06 * V58.rank(id, 'ppareun');
          k += .03 * (V58.rank(id, 'w_axe') + V58.rank(id, 'w_mace') + V58.rank(id, 'w_spear')
            + V58.rank(id, 'w_dagger') + V58.rank(id, 'w_sword'));
          k += (V58.rank(id, 'chimyeong') ? .04 : 0);
        }
      } catch (e2) { }
      return k;
    };
    V33.allyK.__v58 = 1;
  }
  /* 동료의 방패 전문가 — 내가 받는 피해를 조금 더 덜어 준다 */
  if (window.V57 && V57.wallCut && !V57.wallCut.__v58) {
    var _wc = V57.wallCut;
    V57.wallCut = function () {
      var c = 0;
      try { c = _wc.apply(null, arguments) || 0; } catch (e) { }
      try {
        var b = window.UI ? UI.battle : null;
        if (b && b.tac) {
          for (var i = 0; i < (b.tac.allies || []).length; i++) {
            var al = (b.allies || [])[i], pa = b.tac.allies[i];
            if (!al || al.hp <= 0) continue;
            if (Math.abs(pa.x - b.tac.hero.x) + Math.abs(pa.y - b.tac.hero.y) !== 1) continue;
            if (al.id && V58.rank(al.id, 'bangpae')) c += .02 * Math.min(2, V58.rank(al.id, 'bangpae'));
          }
        }
      } catch (e2) { }
      return c;
    };
    V57.wallCut.__v58 = 1;
  }

  /* 단계가 오를 때 기술 점수를 받았다고 한 줄 알려 준다 */
  if (window.gainExp && !window.gainExp.__v58) {
    var _ge = window.gainExp;
    window.gainExp = function () {
      var before = (window.G && G.level) || 1;
      var r = _ge.apply(null, arguments);
      try {
        if (window.G && G.level > before) {
          V58.clearRank();
          var st = V58.state();
          var got = (G.level - before) + (Math.floor(G.level / 5) - Math.floor(before / 5)) * ((D().PT || {}).bonus || 1);
          if (got > 0) toast('기술 점수 ' + got + '점을 받았다 · 일행 화면에서 재능을 찍는다');
        }
      } catch (e) { }
      return r;
    };
    window.gainExp.__v58 = 1;
  }

  /* ══ 4. 화면 — 재능 찍기 ════════════════════════════════ */
  var GROUPS = ['몸', '발', '손', '무기'];
  var GLINE = { '몸': '몸을 지키고 버티는 결', '발': '걸음과 눈썰미', '손': '때리고 겨루는 솜씨', '무기': '무기마다 다른 전문화' };
  function dots(n, max) {
    var s = '';
    for (var i = 0; i < max; i++) s += '<i class="v58dot' + (i < n ? ' on' : '') + '"></i>';
    return s;
  }
  V58.members = function () {
    var out = [{ id: 'hero', n: (window.G && G.name) || '나', role: '나', beast: 0 }];
    Object.keys((window.G && G.comps) || {}).forEach(function (id) {
      if (!window.G.comps[id]) return;
      var c = (window.COMPS || {})[id];
      out.push({ id: id, n: c ? c.name : id, role: c ? c.role : '동료', beast: 0 });
    });
    return out;
  };
  function renderTalent(sc) {
    var who = UI.v58who || 'hero';
    var mem = V58.members(), cur = null;
    mem.forEach(function (m) { if (m.id === who) cur = m; });
    if (!cur) { who = 'hero'; cur = mem[0]; UI.v58who = who; }
    var pts = V58.points(who), spent = V58.spent(who), inn = V58.innate(who);
    var h = '<div class="pad v58pad"><div class="actline">재능</div>' +
      '<h2 class="v58h2">' + esc(cur.n) + '의 재능</h2>' +
      '<div class="small">단계가 오르면 기술 점수를 받는다. 점수를 써서 재능과 무기 전문화를 직접 찍는다.</div>' +
      '<div class="v58pts"><b>' + pts + '</b><span>점 남음</span><em>찍은 재능 ' + spent + '점</em></div>';

    h += '<div class="v58who">' + mem.map(function (m) {
      var p = V58.points(m.id);
      return '<button class="v58mbtn' + (m.id === who ? ' on' : '') + '" onclick="A(\'v58Who\',\'' + esc(m.id) + '\')">' +
        '<b>' + esc(m.n) + '</b><i>' + esc(m.role || '') + '</i>' +
        (p > 0 ? '<s class="has">' + p + '</s>' : '') + '</button>';
    }).join('') + '</div>';

    if (inn.length) {
      var innNames = inn.map(function (id) {
        var t = null; TALS().forEach(function (x) { if (x.id === id) t = x; });
        return t ? t.n : id;
      });
      h += '<div class="v58inn">출신 따라 타고난 결 · <b>' + esc(innNames.join(' · ')) + '</b></div>';
    }
    GROUPS.forEach(function (g) {
      var list = TALS().filter(function (t) { return t.g === g; });
      if (!list.length) return;
      h += '<div class="sechead"><span>' + g + '</span><i style="opacity:.65">' + GLINE[g] + '</i></div>';
      h += '<div class="v58grid">' + list.map(function (t) {
        var r = V58.rank(who, t.id), mx = t.max || 1;
        var can = V58.canTake(who, t.id);
        var isInn = inn.indexOf(t.id) >= 0;
        var lock = (t.wcat && t.wcat !== V58.wcat()) ? ' 다른 무기를 들면 셈에 붙지 않는다' : '';
        return '<div class="v58card' + (r >= mx ? ' full' : '') + (isInn ? ' inn' : '') + '">' +
          '<div class="v58top"><b>' + esc(t.n) + '</b>' + (isInn ? '<s class="v58innb">타고남</s>' : '') +
          '<span class="v58dots">' + dots(r, mx) + '</span></div>' +
          '<div class="v58d">' + esc(t.d) + esc(lock) + '</div>' +
          (r >= mx ? '<div class="v58done">다 찍었다</div>' :
            (pts <= 0 ? '<div class="v58done">점수가 모자란다</div>' :
              '<button class="btn sm ' + (can.ok ? 'gold' : 'ghost') + ' v58take" onclick="A(\'v58Take\',\'' + esc(who) + '\',\'' + esc(t.id) + '\')">찍기 · 1점</button>')) +
          '</div>';
      }).join('') + '</div>';
    });
    h += '<div class="grid2 mt10"><button class="btn ghost" onclick="go(\'party\')">일행으로</button>' +
      '<button class="btn ghost" onclick="go(\'hub\')">기록으로</button></div></div>';
    sc.innerHTML = h;
  }
  VIEWS.talent = renderTalent;
  ACT.v58Who = function (id) { UI.v58who = id || 'hero'; render(); };
  ACT.v58Take = function (who, id) { V58.take(who, id); };
  ACT.v58Open = function (who) { UI.v58who = who || 'hero'; go('talent'); };

  /* 일행 화면에 재능 줄을 붙인다 */
  var _party = VIEWS.party;
  if (_party && !_party.__v58) {
    VIEWS.party = function (sc) {
      _party.apply(this, arguments);
      try {
        var pad = sc.querySelector('.pad') || sc;
        var mem = V58.members();
        var tot = 0;
        mem.forEach(function (m) { tot += V58.points(m.id); });
        var html = '<div class="sechead"><span>재능</span><i style="opacity:.65">기술 점수로 찍는다</i></div>' +
          '<div class="v58prow">' + mem.map(function (m) {
            var p = V58.points(m.id);
            var inner = p > 0
              ? '<span class="v58pp">' + p + '점 남음</span><button class="btn sm gold" onclick="A(\'v58Open\',\'' + esc(m.id) + '\')">찍기</button>'
              : '<span class="v58pp done">' + (V58.spent(m.id) ? '다 썼다' : '아직 없다') + '</span><button class="btn sm ghost" onclick="A(\'v58Open\',\'' + esc(m.id) + '\')">보기</button>';
            return '<div class="v58pitem"><b>' + esc(m.n) + '</b>' + inner + '</div>';
          }).join('') + '</div>';
        pad.insertAdjacentHTML('beforeend', html);
      } catch (e) { }
    };
    VIEWS.party.__v58 = 1;
  }

  /* ══ 4-1. '처음 모습' 바로잡기 ═══════════════════════════
     ?v=57 검수에서 v34 의 꾸미기 검사 두 가지가 실패한 까닭을 찾았다.
      ① 처음 모습(G.lookBase)은 캐릭터를 만들던 때 찍히는데, 그 뒤
         applyJobLook 이 직업의 옷빛·투구를 입히므로 '처음 모습'과 어긋난다.
      ② '처음 모습으로'를 누르면 기본값으로 돌아간 뒤 v39 가 쥔 무기를 다시
         맞추므로, 되돌린 직후에도 '바뀐 것'으로 남았다.
     이제 되돌린 뒤의 모습(게임이 스스로 맞춘 값까지)을 처음 모습으로 삼는다. */
  function snapLook() {
    var o = {};
    try { var L = window.lookGet ? lookGet() : (G.look || {}); for (var k in L) o[k] = L[k]; } catch (e) { }
    return o;
  }
  V58.snapLook = snapLook;
  V58.lookBaseFix = function () {
    if (!G || !G.look) return 0;
    if (!G.lookBase) { G.lookBase = snapLook(); return 1; }
    return 0;
  };
  ['lkSet', 'lkSkin', 'lkHair', 'lkCloth', 'lkCape', 'lkReset'].forEach(function (k) {
    var f = window.ACT && ACT[k];
    if (!f || f.__v58look) return;
    ACT[k] = function () {
      var r = f.apply(this, arguments);
      try {
        if (k === 'lkReset') {
          /* 되돌린 뒤 게임이 무기를 다시 맞춘 다음의 모습이 '처음 모습'이다 */
          G.v58lookTouch = 0;
          G.lookBase = snapLook();
          try { if (window.render) setTimeout(function () { try { G.lookBase = snapLook(); } catch (e) { } }, 120); } catch (e2) { }
        } else { G.v58lookTouch = 1; }
      } catch (e) { }
      return r;
    };
    ACT[k].__v58look = 1;
  });
  /* 직업 옷을 입히는 순간이 처음 모습 — 꾸미기를 건드리기 전이면 함께 맞춘다 */
  if (window.applyJobLook && !window.applyJobLook.__v58look) {
    var _ajl = window.applyJobLook;
    window.applyJobLook = function (jid) {
      var r = _ajl.apply(this, arguments);
      try { if (G && !G.v58lookTouch) G.lookBase = snapLook(); } catch (e) { }
      return r;
    };
    window.applyJobLook.__v58look = 1;
  }
  V58.lookFacts = function () {
    var ch = { any: 0, diff: {} };
    try {
      var L = window.lookGet ? lookGet() : {};
      for (var k in L) {
        if (String(L[k]) !== String((G.lookBase || {})[k])) { ch.any = 1; ch.diff[k] = [L[k], (G.lookBase || {})[k]]; }
      }
    } catch (e) { }
    return { changed: ch, touch: !!G.v58lookTouch, base: !!(G.lookBase) };
  };

  /* ══ 5. 검사에 답한다 ═══════════════════════════════════ */
  V58.facts = function () {
    var s = V58.state();
    return {
      ver: V58.VER, on: !!s && !!D().TAL,
      hero: s ? { lv: s.h.lv, pts: V58.points('hero'), spent: V58.spent('hero'), taken: s.h.taken } : null,
      comps: s ? Object.keys(s.c).map(function (id) {
        return { id: id, n: V58.nameOf(id), pts: V58.points(id), rank: V58.rank(id, 'geohan'), inn: V58.innate(id) };
      }) : [],
      sums: { hp: V58.sum('hero', 'hp'), crit: V58.sum('hero', 'crit'), move: V58.moveExtra(), armorDmg: V58.armorDmgK() },
      wcat: V58.wcat(), wmove: (V58.wmove() || {}).k || '',
      talents: TALS().length
    };
  };
  V58.awardFacts = function () {
    return { lv10: grant(10), lv1: grant(1), lv16: grant(16), lv5: grant(5) };
  };
  window.V58 = V58;
})();

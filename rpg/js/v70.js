/* ── v70: 초반 밸런스 실측·조정 · 도입부(재의 아침) 연결 · 첫 전투 손맛 ──
   이 판은 새 기능을 크게 더하지 않는다. 첫 삼십 분에서 어긋나 있던 것들을
   실제 수치로 재어 맞추고, 새 캐릭터가 마을로 곧장 떨어지지 않고
   「재의 아침」을 읽고 마을로 이어지게 잇는다.

   ① 초반 밸런스 — 1~3단계에서 무기의 '무게'가 피해를 통째로 지배해
      나무 몽둥이 24, 전투 도끼 80, 바람의 활 200처럼 튀던 것을 단계에 따라
      부드럽게 눌러 잡는다(8단계부터는 지금 그대로). 치명타 배율도 1단계
      1.35 → 6단계 1.7로 자라게 한다. 수리비는 3단계까지 10금.
   ② 도입부 — 새 캐릭터(사람 계열)는 「재의 아침」을 먼저 읽고 안개 마을로
      돌아온다. 읽는 도중에도 「도입부 건너뛰고 마을로」가 늘 있다.
      건너뛰면 이야기가 준 것(회복약·약초·경험)만 챙겨 마을로 간다.
   ③ 이름 — 이야기·알림에 주인공 이름이 들어갈 때 G.name 그대로,
      조사는 V43.josa 로 맞춘다. ({이름:은} 같은 표시를 실제 이름으로 바꾼다)
   ④ 전투 표기 — 적의 체력을 늘 '지금/최대'로 함께 적고, 위험 지형(덫)에
      맞은 뒤에도 최대 체력이 바뀐 것처럼 보이지 않게 한다.
   ⑤ 출신 직접 고르기 — 직업이 정하던 시작 신분을 화면에서 직접 고른다.
   ⑥ 마을에서 돌아서기 — 위로 걸으면 뒷모습, 좌우로 걸으면 그쪽을 본다.
*/
(function () {
  'use strict';
  var V70 = window.V70 = window.V70 || {};
  V70.VER = 70;
  function D() { return window.V70D || {}; }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ══ 1. 초반 밸런스 ══════════════════════════════════════════════
     실측(꿩·들늑대·산적)에서 1단계 피해가 21~37이라 20~34짜리 짐승이
     한 방에 쓰러졌다. 1단계 피해를 55%로 눌러 서너 번에 나눠 치게 하고,
     6단계부터는 지금 그대로(100%)로 돌려 둔다. 치명타도 1.35 → 1.7로 자란다. */
  V70.BAL = {
    dmg: { from: 1, full: 6, lo: .55 },
    crit: { from: 1, full: 6, lo: 1.35, hi: 1.7 },
    repair: { lv: 3, cheap: 10, base: 15 }
  };
  function lvNow() { return (window.G && G.level) || 1; }
  function ramp(lv, from, full) {
    if (lv <= from) return 0;
    if (lv >= full) return 1;
    return (lv - from) / (full - from);
  }
  V70.dmgFactor = function (lv) {
    var B = V70.BAL.dmg, L = lv || lvNow();
    var t = ramp(L, B.from, B.full);
    return B.lo + (1 - B.lo) * t;
  };
  V70.critMul = function (lv) {
    var B = V70.BAL.crit, L = lv || lvNow();
    var t = ramp(L, B.from, B.full);
    return B.lo + (B.hi - B.lo) * t;
  };
  V70.repairCost = function () {
    var B = V70.BAL.repair, L = lvNow();
    return L <= B.lv ? B.cheap : B.base;
  };
  /* 실제 전투 피해: playerDmg 가 돌려준 값에 초반 몫만 입힌다 */
  V70.tuneDamage = function (r) {
    try {
      if (!r || !r.d) return r;
      var L = lvNow();
      if (L >= V70.BAL.dmg.full) return r;
      var f = V70.dmgFactor(L);
      var d2 = r.d * f;
      if (r.crit) d2 = d2 * (V70.critMul(L) / 1.7);
      r.d = Math.max(1, Math.round(d2));
      r.v70 = { dmgF: +f.toFixed(2), crit: +V70.critMul(L).toFixed(2) };
    } catch (e) { }
    return r;
  };
  if (window.playerDmg && !window.playerDmg.__v70) {
    var _pd = window.playerDmg;
    window.playerDmg = function () {
      var r = _pd.apply(this, arguments);
      try { V70.tuneDamage(r); } catch (e) { }
      return r;
    };
    window.playerDmg.__v70 = 1;
  }
  /* 수리비 — 화면의 '15'를 지금 값으로 바꾸고, 실제 값도 같은 함수를 쓴다 */
  if (window.ACT && ACT.repairAll && !ACT.repairAll.__v70) {
    var _rep = ACT.repairAll;
    ACT.repairAll = function () {
      var B = UI.battle, cost = V70.repairCost();
      if (B && G.gold < cost) { toast('금화가 모자란다 · 수리비 ' + cost + '금'); return; }
      if (B) B.armor = B.armorMax;
      if (B) gold(-cost);
      toast('방어구를 모두 수리했다 · ' + cost + '금');
      try { render(); } catch (e) { }
    };
    ACT.repairAll.__v70 = 1;
  }
  /* 화면에 박힌 '(15)'를 지금 값으로 */
  V70.fixRepairText = function () {
    try {
      var sc = document.getElementById('screen'); if (!sc) return;
      Array.prototype.forEach.call(sc.querySelectorAll('button'), function (b) {
        var t = b.textContent || '';
        if (!/모두 수리/.test(t)) return;
        var want = /금화/.test(t) ? '모두 수리 (금화 ' + V70.repairCost() + ')' : '모두 수리 (' + V70.repairCost() + ')';
        if (t.trim() !== want) b.textContent = want;
      });
    } catch (e) { }
  };
  /* 꾸미기 화면 — 고른 모습이 미리보기에 그대로 서고, 옆 줄은 실제 장비와 맞춘다 */
  V70.applyPreview = function () {
    try {
      var v = (window.UI && UI.view) || '';
      if (v !== 'create' && v !== 'look') return;
      var sc = document.getElementById('screen'); if (!sc) return;
      var im = sc.querySelector('#crFig') || sc.querySelector('.heroart img');
      if (im && window.heroFigUrl) {
        var u = heroFigUrl();
        if (u && u.indexOf('data:') === 0 && im.getAttribute('src') !== u) im.src = u;
      }
      /* 실제로 손에 쥐는 것 — 직업 옷·직업 무기 */
      var jid = (window.UI && UI.crJob) || (G.job && G.job.main) || 'wanderer';
      var o = (window.jobOutfitOf) ? jobOutfitOf(jid) : null;
      var kitId = (window.START_JOB_KIT && START_JOB_KIT[jid]) || null;
      var kitIt = kitId ? ITEMS[kitId] : null;
      Array.prototype.forEach.call(sc.querySelectorAll('.small'), function (el) {
        var t = el.textContent || '';
        if (/처음 쥐는 것/.test(t)) {
          var wn = kitIt ? kitIt.name : '';
          if (!wn) { try { var it = ITEMS[G.equip && G.equip.weapon]; wn = it ? it.name : ''; } catch (e) { } }
          var an = (o && o.name) || '가죽 조끼';
          var want = '처음 쥐는 것 · ' + (wn || '나무 몽둥이') + ' · ' + an;
          if (t !== want) el.textContent = want;
        }
      });
      var wear = sc.querySelector('#crWear');
      if (wear) {
        var L = window.lookGet ? lookGet() : null;
        var line = '';
        if (L && window.LOOK_OPT) {
          function nm(arr, val) { var x = arr.filter(function (a) { return a[1] === val; })[0]; return x ? x[0] : ''; }
          line = nm(LOOK_OPT.cloth, L.cloth) + ' · ' + (window.colorName ? colorName(L.clothColor) : '') + '빛 · ' + nm(LOOK_OPT.weapon, L.weapon) + ' · ' + nm(LOOK_OPT.helm, L.helm) +
            (L.cape && L.cape !== '없음' ? ' · ' + L.cape + ' 망토' : '');
          var wn2 = kitIt ? kitIt.name : '';
          if (!wn2) { try { var it2 = ITEMS[G.equip && G.equip.weapon]; wn2 = it2 ? it2.name : ''; } catch (e) { } }
          var an2 = (o && o.name) || '';
          wear.innerHTML = '<b>꾸민 차림 · ' + es(line) + '</b>' + (wn2 || an2 ? '<i>지금 장비 · ' + es(wn2) + (an2 ? ' · ' + es(an2) : '') + '</i>' : '');
        }
      }
    } catch (e) { }
  };
  var _render1 = window.render;
  if (_render1 && !_render1.__v70) {
    window.render = function () {
      var r = _render1.apply(this, arguments);
      try { V70.fixRepairText(); V70.introButton(); V70.applyPreview(); } catch (e) { }
      return r;
    };
    window.render.__v70 = 1;
  }

  /* ══ 2. 이름·조사 — {이름:은} 같은 표시를 실제 이름으로 ═════════ */
  V70.nameText = function (s) {
    try {
      var nm = (window.G && G.name) || '';
      if (!nm || s == null) return s;
      return String(s).replace(/\{이름(?::([가-힣]+))?\}/g, function (m, k) {
        if (!k) return nm;
        if (window.V43 && V43.josa) return V43.josa(nm, k);
        return nm + k;
      });
    } catch (e) { return s; }
  };
  if (window.storyLines && !window.storyLines.__v70) {
    var _sl = window.storyLines;
    window.storyLines = function (n) {
      var out = _sl.apply(this, arguments);
      if (!out || !out.length || !window.G || !G.name) return out;
      var any = false;
      for (var i = 0; i < out.length; i++) if (out[i] && String(out[i].text || '').indexOf('{이름') >= 0) { any = true; break; }
      if (!any) return out;
      return out.map(function (l) { return l ? { who: l.who, text: V70.nameText(l.text), lines: l.lines } : l; });
    };
    window.storyLines.__v70 = 1;
  }
  /* 이야기 첫 장면에 이름이 실제로 불리게 — 대사 두 줄만 손본다 */
  try {
    var A1 = (window.STORY || {});
    if (A1.a1_01) {
      var l0 = A1.a1_01.lines || [];
      if (l0.length && String(l0[0].text || '').indexOf('{이름') < 0) {
        A1.a1_01.lines = [{ who: '', text: '누군가 나를 {이름:이}라 불렀다. 목소리는 스승의 것이었다.' }].concat(l0);
      }
    }
    if (A1.a1_05) {
      var l5 = A1.a1_05.lines || [];
      var has5 = false;
      for (var q = 0; q < l5.length; q++) if (String(l5[q].text || '').indexOf('{이름') >= 0) has5 = true;
      if (!has5 && l5.length) {
        l5.push({ who: '무진', text: '{이름:은} 이제 혼자 서야 한다. 성탑으로 가라.' });
        A1.a1_05.lines = l5;
      }
    }
  } catch (e) { }

  /* ══ 3. 도입부(재의 아침) — 새 캐릭터는 이야기를 먼저 읽는다 ═════ */
  V70.INTRO_FROM = 'a1_01';
  V70.INTRO_LAST = 'a1_10';
  function humanish() {
    try {
      var r = (window.G && (G.race || 'human')) || 'human';
      return /^(human|halfelf|halfblood|halfling|gnome)$/.test(r);
    } catch (e) { return true; }
  }
  /* v27 의 '자유 출발'이 도입부까지 삼키지 않게, 이야기 부를 때만 잠깐 열어 준다 */
  V70.inIntroNode = function (id) {
    var s = String(id || '');
    return /^a1_(0[1-9]|10)$/.test(s);
  };
  if (window.enterStory && !window.enterStory.__v70) {
    var _es = window.enterStory;
    window.enterStory = function (id, opts) {
      var sid = String(id || '');
      var inIntro = UI.v70Intro || (V70.inIntroNode(sid) && G && !G.flags.v70introDone);
      if (inIntro && /^a1_/.test(sid)) {
        var keepF = UI.v27FreeStart, keepG = (G && G.flags) ? G.flags.v27free : 0;
        UI.v27FreeStart = 0; if (G && G.flags) G.flags.v27free = 0;
        var r = _es.apply(this, arguments);
        UI.v27FreeStart = keepF; if (G && G.flags) G.flags.v27free = keepG;
        return r;
      }
      return _es.apply(this, arguments);
    };
    window.enterStory.__v70 = 1;
  }
  V70.introOn = function () { return !!UI.v70Intro; };
  V70.startIntro = function () {
    try {
      if (!G) return 0;
      UI.v70Intro = 1;
      UIdbg('intro');
      if (window.REG && REG.village) { G.place = 'village'; try { if (window.unlockRegion) unlockRegion('village'); } catch (e) { } }
      enterStory(V70.INTRO_FROM, {});
      /* 곁에서 이미 떠 있던 알림(자유 출발·배경 안내)은 도입부 화면에서는 지운다 */
      try { var tb = document.getElementById('toast'); if (tb) tb.innerHTML = ''; } catch (e) { }
      return 1;
    } catch (e) { return 0; }
  };
  function UIdbg() { }
  V70.endIntro = function (skipped) {
    try {
      UI.v70Intro = 0;
      if (G) {
        G.flags = G.flags || {};
        G.flags.v70introDone = 1;
        if (skipped) {
          /* 건너뛰어도 이야기가 주는 것은 챙긴다 (a1_02·a1_05 몫) */
          try { fx({ item: { potion: 2, herb: 3 }, flag: 'prologue', exp: 30 }); } catch (e) { }
          G.flags.masterdead = 1; G.flags.serinmet = 1;
          G.story = '';
        } else {
          /* 도입부를 읽었으면 이제 본이야기를 따라간다 — 자유 출발 표시를 거둔다 */
          G.flags.v27free = 0;
        }
        G.place = 'village';
        try { autoSave(); } catch (e) { }
      }
      go('region');
      toast((skipped ? '도입부를 건너뛰었다 · ' : '') + V70.nameText('{이름:은} 안개 마을에 닿았다 · 이야기 계속에서 성탑으로 가는 길을 잇자'));
    } catch (e) { }
  };
  if (window.ACT) {
    ACT.v70SkipIntro = function () { V70.endIntro(1); };
  }
  /* 새 캐릭터 만들기 끝에 도입부로 */
  if (window.ACT && ACT.crStart && !ACT.crStart.__v70) {
    var _cr = ACT.crStart;
    ACT.crStart = function () {
      var fresh = (UI.view === 'create');
      var r = _cr.apply(this, arguments);
      try {
        if (fresh && G && humanish() && !G.flags.v70introDone) V70.startIntro();
      } catch (e) { }
      return r;
    };
    ACT.crStart.__v70 = 1;
  }
  /* a1_10 을 다 읽으면 숲으로 가지 않고 마을로 돌아온다 */
  if (window.ACT && ACT.advanceStory && !ACT.advanceStory.__v70) {
    var _adv = ACT.advanceStory;
    ACT.advanceStory = function (id) {
      if (UI.v70Intro && String(id) === V70.INTRO_LAST) { V70.endIntro(0); return; }
      return _adv.apply(this, arguments);
    };
    ACT.advanceStory.__v70 = 1;
  }
  /* 이야기 화면에 「도입부 건너뛰고 마을로」 단추 */
  V70.introButton = function () {
    /* 도중에 새로고침해도 도입부로 돌아오면 건너뛰기 단추가 다시 보인다 */
    try {
      if (!UI.v70Intro && UI.view === 'story' && G && !G.flags.v70introDone && V70.inIntroNode(G.story)) UI.v70Intro = 1;
    } catch (e) { }
    if (!UI.v70Intro || UI.view !== 'story') return;
    var sc = document.getElementById('screen'); if (!sc) return;
    if (sc.querySelector('.v70skip')) return;
    var box = sc.querySelector('.choices'); if (!box) return;
    var b = document.createElement('button');
    b.className = 'ch ghost v70skip';
    b.innerHTML = '<span class="num">↷</span><span>도입부 건너뛰고 마을로</span>';
    b.onclick = function (e) { if (e && e.stopPropagation) e.stopPropagation(); ACT.v70SkipIntro(); };
    box.appendChild(b);
  };

  /* ══ 4. 출신(시작 배경) 직접 고르기 ═════════════════════════════ */
  V70.bgList = function () { return (window.START_BG || []); };
  VIEWS.v70bg = function (sc) {
    if (!G) G = freshState('용', 1);
    var cur = UI.startBg || '';
    var list = V70.bgList();
    sc.innerHTML = '<div class="stwrap"><div class="sthead"><div class="actline">새 모험</div>' +
      '<h1>어떤 출신으로 시작할까</h1>' +
      '<p class="lead">신분마다 가진 것과 시작하는 거점, 난이도가 다릅니다.<br>고르면 종족·직업·모습을 이어서 정합니다.</p></div>' +
      '<div class="v70bggrid">' + list.map(function (b) {
        return '<button class="v70bgc' + (b.id === cur ? ' on' : '') + '" onclick="ACT.v70PickBg(\'' + b.id + '\')">' +
          '<span class="v70bgpic"><img src="' + b.img + '" alt="" loading="lazy" decoding="async"></span>' +
          '<span class="v70bgbody"><b>' + es(b.name) + '</b><i>' + es(b.tag) + '</i>' +
          '<s>' + es(b.desc) + '</s>' +
          '<em>' + b.perks.map(function (p) { return es(p); }).join(' · ') + '</em>' +
          '<u>난이도 ' + ['쉬움', '보통', '어려움'][b.diff - 1] + '</u></span></button>';
      }).join('') + '</div>' +
      '<div class="stfoot"><button class="btn ghost" onclick="go(\'create\')">그만두고 돌아간다</button>' +
      '<button class="btn gold" onclick="A(\'sfOpen\')">종족부터 고른다</button></div></div>';
  };
  if (window.ACT) {
    ACT.v70PickBg = function (id) {
      UI.startBg = id;
      var b = V70.bgList().filter(function (x) { return x.id === id; })[0];
      if (b) {
        UI.newPath = b.path;
        /* 출신에 어울리는 직업을 아직 안 골랐으면 그대로 두고, 꾸미기에서 고르게 한다 */
      }
      toast((b ? b.name : '출신') + '으로 시작한다');
      go('create');
    };
  }
  /* 꾸미기 화면의 「시작 배경 다시 고르기」가 종족 화면이 아니라 출신 화면으로 */
  if (window.ACT && ACT.titleNew && !ACT.titleNew.__v70) {
    var _tn = ACT.titleNew;
    ACT.titleNew = function () {
      var r = _tn.apply(this, arguments);
      try { UI.startBg = UI.startBg || ''; } catch (e) { }
      return r;
    };
    ACT.titleNew.__v70 = 1;
  }

  /* ══ 5. 마을에서 돌아서기 — 위로 걸으면 뒷모습 ═════════════════ */
  var BACKC = {};
  V70.backSrc = function (cloth) {
    var cls = ({ '평민복': 'cloth', '가죽': 'leather', '사슬': 'chain', '판금': 'plate', '비단': 'robe' })[cloth] || 'leather';
    return 'img/btl/hero-' + cls + '-back.webp';
  };
  V70.backUrl = function () {
    try {
      if (!window.G || G.monster) return null;
      var L = window.lookGet ? lookGet() : G.look; if (!L) return null;
      var src = V70.backSrc(L.cloth);
      var key = src + '|' + [L.skin, L.hair, L.clothColor, L.height, L.build, L.helm].join(',');
      if (BACKC[key]) return BACKC[key];
      if (!window.V68 || !V68.paintFigure) return null;
      var im = V68.image(src);
      if (!im || im === 'loading' || im === 'bad') { try { V68.preload(src); } catch (e) { } return null; }
      var cv = V68.paintFigure(im, L, 1);
      if (!cv) return null;
      var u = cv.toDataURL('image/png');
      BACKC[key] = u;
      return u;
    } catch (e) { return null; }
  };

  /* ══ 6. 검사용 ═════════════════════════════════════════════════ */
  V70.facts = function () {
    var out = { ver: 70, lv: lvNow(), dmgF: +V70.dmgFactor().toFixed(3), crit: +V70.critMul().toFixed(3), repair: V70.repairCost() };
    try {
      var L = window.lookGet ? lookGet() : null;
      if (L) {
        var base = (window.ITEMS && G) ? ITEMS[G.equip.weapon] : null;
        var r = { d: 0 };
        out.weapon = base ? base.name : '';
        out.back = V70.backSrc(L.cloth) + ' · ' + (V70.backUrl() ? 'ready' : 'none');
      }
    } catch (e) { }
    return out;
  };
  V70.heroName = function () { return (window.G && G.name) || ''; };
})();

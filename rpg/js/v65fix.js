/* ── v65fix: 이실장 패치 1~4 (2026-12-18) ─────────────────────────
   이실장(플레이테스트·UX)님이 v62를 해 보고 보낸 패치 명세 네 가지를 ?v=65에 얹는다.

   패치 1  시작 직후 짐 무게 초과(44.8/44) — 일행 화면이 weight.js와 다른 계산을
           쓰던 것을 weight.js 하나로 통일(wartales.js 고침). 시작 무게 불변 검사.
   패치 2  전투 이동 뒤 공격 불가 규칙 — 첫 전투 사전 안내(세이브당 1회) + 구석의
           규칙 접기 · 방금 한 이동 되돌리기 · 공격 불가 사유 표시.
   패치 3  첫 화면·마을 정보 밀도 — 조작법 접이식(screens.js), 마을 시설 '자주 쓰는 곳'
           / '그 외 시설 · 곁이야기'(접힘, 다음 목표 시설은 늘 펼침), 상단 HUD 보조
           수치 접기(screens.js), 머리 안내 사슬 첫 3단계만(첫 세션).
   패치 4  아이템 아이콘 명시적 매핑 + 전체 점검(V65F.auditIcons) · 큰 지도 라벨
           글자 너비·우선순위(bigmap.js 고침).

   검사용: V65F.facts(), V65F.auditIcons(), V65F.weightFacts() */
(function () {
  'use strict';
  var F = window.V65F = window.V65F || {};
  F.VER = '65f';
  function B() { return window.UI ? UI.battle : null; }
  function S() { return document.getElementById('screen'); }
  function now() { return Date.now(); }
  function toast2(t) { try { toast(t); } catch (e) { } }
  function busyNow(b) { return !!(b && (b._tacWalk || b._tacAnim || b._pendingFoe || b._pendingEnemy || b._guestBusy)); }

  /* ══ 패치 1. 무게 — weight.js 하나로 (일행 화면은 wartales.js에서 고침) ══ */
  F.weightFacts = function () {
    var out = { bagW: null, cap: null, partyTxt: '', bagTxt: '', ok: false };
    try {
      out.bagW = Math.round(bagWeight() * 10) / 10;
      out.cap = bagCapMax();
      var pb = document.querySelector('[data-v65wt="party"]');
      var bb = document.querySelector('[data-v65wt="bag"]');
      if (pb) out.partyTxt = (pb.textContent || '').replace(/\s+/g, ' ').trim();
      if (bb) out.bagTxt = (bb.querySelector('b') ? bb.querySelector('b').textContent : bb.textContent || '').trim();
      if (out.partyTxt && out.bagTxt) {
        var a = out.partyTxt.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+)/);
        var c = out.bagTxt.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+)/);
        out.ok = !!(a && c && a[1] === c[1] && a[2] === c[2]);
      }
    } catch (e) { out.err = String(e); }
    return out;
  };
  /* 캐릭터를 새로 만들 때: 시작 무게가 한도의 90%를 넘지 않는지 */
  F.checkStartWeight = function () {
    try {
      var w = bagWeight(), cap = bagCapMax();
      var r = { w: Math.round(w * 10) / 10, cap: cap, ratio: cap ? Math.round(w / cap * 1000) / 1000 : 9 };
      r.ok = r.ratio <= 0.9;
      if (!r.ok) { try { console.warn('신규 캐릭터 시작 무게가 한도의 90%를 넘었다', r); } catch (e) { } }
      return r;
    } catch (e) { return { ok: false, err: String(e) }; }
  };
  if (window.ACT && ACT.crStart && !ACT.crStart.__v65f) {
    var _cr = ACT.crStart;
    ACT.crStart = function () {
      var r = _cr.apply(this, arguments);
      try { UI.v65startW = F.checkStartWeight(); } catch (e) { }
      return r;
    };
    ACT.crStart.__v65f = 1;
  }

  /* ══ 패치 2. 전투 — 사전 안내 · 되돌리기 · 사유 표시 ═════════════════ */
  F.HINTKEY = 'v65hintMoveAttack';
  F.HINT_TEXT = '이동하면 이번 턴에는 공격할 수 없습니다. (적 곁에 닿으면 그 수에 바로 칠 수 있어요)';
  F.RULE_LINES = [
    '한 수에 걸음 한 번, 공격 한 번입니다.',
    '걸어간 뒤 적 곁에 닿으면 그 수에 칠 수 있습니다.',
    '닿지 못하면 다음 수에 공격합니다.',
    '턴을 넘기기 전에는 방금 한 이동을 되돌릴 수 있습니다.'
  ];
  function adjTarget(b) {
    var fi = b.target || 0, fo = b.tac.foes[fi], f = (b.foes || [])[fi];
    if (!fo || !f || f.hp <= 0) return false;
    return Math.abs(fo.x - b.tac.hero.x) + Math.abs(fo.y - b.tac.hero.y) === 1;
  }
  function shootRange() { try { return (window.TAC && TAC.heroRange) ? TAC.heroRange() : 1; } catch (e) { return 1; } }
  /* 공격을 누를 수 없는 까닭 (있으면 한 줄, 없으면 '') */
  F.atkWhy = function (b) {
    b = b || B();
    if (!b || !b.tac || b.done) return '';
    if (b.waiting) return '동료의 차례 — 동료를 누르거나 한 수 쉰다';
    if (busyNow(b)) return '';
    var fi = b.target || 0, fo = b.tac.foes[fi], f = (b.foes || [])[fi];
    if (!fo || !f || f.hp <= 0) return '표적이 없다 — 적을 골라라';
    if (adjTarget(b)) return '';
    var R = shootRange();
    if (R > 1) {
      var d = Math.abs(fo.x - b.tac.hero.x) + Math.abs(fo.y - b.tac.hero.y);
      if (d <= R) return (b.tac.mv >= 1) ? '이동함 — 다음 턴에 쏠 수 있다' : '';
    }
    if ((b.tac.mv || 0) >= 1) return '이동함 — 다음 턴에 공격 가능';
    return '';
  };

  /* 사전 안내 — 세이브당 1회.
     ?v=67: 이실장 재검수 — 첫 이동 직후가 아니라 전투 턴이 시작되자마자(배치 단계,
     이동하기 전) 바로 보이게 앞당겼다. 배치 중에도 걸을 수 있으므로 그때가 첫 이동 전이다. */
  F.maybeHudHint = function (b) {
    if (!b || !b.tac || b.done) return 0;
    try {
      if (!G.flags) G.flags = {};
      if (G.flags[F.HINTKEY]) return 0;
      if (b.waiting || busyNow(b)) return 0;
      if ((b.tac.mv || 0) >= 1) return 0;
      G.flags[F.HINTKEY] = 1;
      UI.v65hintAt = now();
      UI.v65hintOpen = 1;
      try { b._v65hint = 1; } catch (e) { }
      return 1;
    } catch (e) { return 0; }
  };

  /* 이동 되돌리기 — ACT.tacMove를 감싼다 */
  if (window.ACT && ACT.tacMove && !ACT.tacMove.__v65f) {
    var _tm = ACT.tacMove;
    ACT.tacMove = function () {
      var b = B(), pend = null;
      try {
        if (b && b.tac && !b.done) {
          var h = b.tac.hero;
          pend = { x: h.x, y: h.y, face: h.face || 1, hp: G.hp, r: b.round };
        }
      } catch (e) { }
      var r = _tm.apply(this, arguments);
      try {
        var b2 = B();
        if (b2 && b2.tac && pend && b2.tac.undoPending == null) b2.tac.undoPending = pend;
      } catch (e2) { }
      return r;
    };
    ACT.tacMove.__v65f = 1;
  }
  F.settleUndo = function (b) {
    try {
      if (!b || !b.tac || b.done) return 0;
      var pd = b.tac.undoPending;
      if (!pd || b._tacWalk || b.tac.mv < 1) return 0;
      b.tac.undoPending = null;
      var h = b.tac.hero;
      if (h.x === pd.x && h.y === pd.y) return 0;                 /* 실제로는 안 움직였다 */
      if (G.hp < pd.hp) return 0;                                /* 빠져나오다 베였다 — 되돌리지 않는다 */
      b.tac.undo = pd;
      return 1;
    } catch (e) { return 0; }
  };
  F.clearUndo = function (b) {
    try { if (b && b.tac) { b.tac.undo = null; b.tac.undoPending = null; } } catch (e) { }
  };
  ACT.v65UndoMove = function () {
    var b = B(); if (!b || !b.tac || b.done) return;
    if (busyNow(b)) { toast2('아직 움직이는 중이다'); return; }
    if (b.waiting) { toast2('동료의 차례다'); return; }
    var u = b.tac.undo;
    if (!u || !(b.tac.mv >= 1)) { toast2('되돌릴 이동이 없다'); return; }
    b.tac.hero.x = u.x; b.tac.hero.y = u.y;
    if (u.face) b.tac.hero.face = u.face;
    b.tac.mv = 0; b.tac.undo = null; b.tac.undoPending = null;
    try { if (window.sfx) sfx('걸음'); } catch (e) { }
    toast2('이동을 되돌렸다 · 이번 수에 다시 걸을 수 있다');
    try { render(); } catch (e2) { }
  };
  /* 공격을 하면 되돌리기는 사라진다 */
  if (window.ACT && ACT.bAttack && !ACT.bAttack.__v65f) {
    var _ba = ACT.bAttack;
    ACT.bAttack = function () {
      var b = B();
      try { if (b && b.tac && !busyNow(b)) F.clearUndo(b); } catch (e) { }
      return _ba.apply(this, arguments);
    };
    ACT.bAttack.__v65f = 1;
  }
  if (window.endRound && !window.endRound.__v65f) {
    var _er = window.endRound;
    window.endRound = function () {
      var b = B();
      try { if (b && b.tac) F.clearUndo(b); } catch (e) { }
      return _er.apply(this, arguments);
    };
    window.endRound.__v65f = 1;
  }

  /* ══ 패치 3. 정보 밀도 — 머리 안내 사슬 · 마을 시설 접기 ════════════ */
  F.goalFacKind = function () {
    try {
      if (window.V45 && V45.loop) {
        var L = V45.loop(), fn = (L.next && L.next.fn) || '';
        if (/v41Open','smith/.test(fn)) return 'forge';
        if (/v41Open','cook/.test(fn)) return 'kitchen';
        if (/v41Open','merchant/.test(fn)) return 'shop';
      }
    } catch (e) { }
    return '';
  };
  var FREQ = { inn: 1, kitchen: 1, forge: 1, shop: 1, temple: 1, store: 1 };
  function organizeVillage() {
    var sc = S(); if (!sc) return 0;
    var side = sc.querySelector('.isoside'); if (!side) return 0;
    if (side.getAttribute('data-v65org')) return 0;
    var sec = null;
    Array.prototype.forEach.call(side.querySelectorAll('.isosec'), function (x) {
      if (/문을 두드린다/.test(x.textContent || '')) sec = x;
    });
    if (!sec) return 0;
    side.setAttribute('data-v65org', '1');
    var rows = Array.prototype.slice.call(side.querySelectorAll('.isorow'));
    var goal = F.goalFacKind();
    var freq = [], other = [];
    rows.forEach(function (r) {
      var m = /tmFacGo\('(\w+)'\)/.exec(r.getAttribute('onclick') || '');
      var k = m ? m[1] : '';
      if (FREQ[k] || (goal && k === goal)) freq.push(r); else other.push(r);
    });
    var oldMore = side.querySelector('.v31more'); if (oldMore && oldMore.parentNode) oldMore.parentNode.removeChild(oldMore);
    rows.forEach(function (r) { r.classList.remove('v31hide'); r.style.display = ''; });
    var wrap = document.createElement('div'); wrap.className = 'v65facs';
    var lab = document.createElement('div'); lab.className = 'v65flab'; lab.textContent = '자주 쓰는 곳'; wrap.appendChild(lab);
    freq.forEach(function (r) { wrap.appendChild(r); });
    if (goal) { try { wrap.setAttribute('data-v65goal', goal); } catch (e) { } }
    /* 곁길(이야기) 단추는 '그 외 시설 · 곁이야기'로 접는다 */
    var sideSt = [];
    Array.prototype.forEach.call(side.querySelectorAll('.isoblk button'), function (b) {
      if (/곁길/.test(b.textContent || '')) sideSt.push(b);
    });
    var more = document.createElement('button'); more.type = 'button'; more.className = 'v31more v65more';
    var obox = document.createElement('div'); obox.className = 'v65others';
    other.forEach(function (r) { obox.appendChild(r); });
    sideSt.forEach(function (b) { obox.appendChild(b); });
    var nOth = other.length + sideSt.length;
    var open = !!UI.v65vmore;
    obox.style.display = open ? '' : 'none';
    more.innerHTML = '그 외 시설 · 곁이야기 (' + nOth + ') ' + (open ? '▴' : '▾');
    more.setAttribute('aria-expanded', open ? 'true' : 'false');
    more.onclick = function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      var on = obox.style.display === 'none';
      obox.style.display = on ? '' : 'none';
      UI.v65vmore = on;
      more.innerHTML = '그 외 시설 · 곁이야기 (' + nOth + ') ' + (on ? '▴' : '▾');
      more.setAttribute('aria-expanded', on ? 'true' : 'false');
    };
    wrap.appendChild(more); wrap.appendChild(obox);
    if (sec.parentNode) sec.parentNode.insertBefore(wrap, sec.nextSibling);
    /* 화면에 보이는 시설 수 등록 (검사용) */
    UI.v65fac = { freq: freq.length, other: nOth, goal: goal };
    return 1;
  }
  /* 머리 안내 사슬 — 첫 세션에는 3단계까지만 (나머지는 첫 세 단계를 마치면 보인다) */
  function trimChain() {
    var sc = S(); if (!sc) return 0;
    var chain = sc.querySelector('.v45loop .v45chain'); if (!chain) return 0;
    var L = null; try { L = window.V45 && V45.loop ? V45.loop() : null; } catch (e) { }
    if (!L) return 0;
    var nodes = chain.querySelectorAll('i');
    var showN = (L.i >= 3) ? nodes.length : Math.min(3, nodes.length);
    for (var i = 0; i < nodes.length; i++) nodes[i].style.display = (i < showN) ? '' : 'none';
    var seps = chain.querySelectorAll('s');
    var needSep = showN - 1;
    for (var j = 0; j < seps.length; j++) seps[j].style.display = (j < needSep) ? '' : 'none';
    chain.setAttribute('data-v65shown', String(showN));
    return 1;
  }

  /* ══ 패치 4-A. 아이템 아이콘 — 명시적 매핑 ══════════════════════════
     그림 16장: armor(강철 갑옷) axe bow club cook(솥) food(빵·치즈)
               mat(통나무·광석 묶음) herb(약초) leather(짐승 가죽) feather(들오리 깃)
               pheaf(꿩 깃) potion(붉은 약병) spear staff tool(곡괭이·밧줄) weapon(검)
     예전 itemIco(갈래) 는 '먹을 것'이면 무조건 빵 그림이라 회복약에도 빵이 떴다.
     ?v=67: 들오리 깃·약초·짐승 가죽이 같은 재료 그림을 함께 쓰던 것을 각각의 그림으로 나눴다. */
  var ICON_FILES = ['armor', 'axe', 'bow', 'club', 'cook', 'food', 'mat', 'herb', 'leather', 'feather', 'pheaf', 'potion', 'spear', 'staff', 'tool', 'weapon', 'charm', 'ring', 'roast', 'fishdish', 'drink'];
  var WEAPON_ICONS = { '도끼': 'axe', '활': 'bow', '창': 'spear', '지팡이': 'staff', '둔기': 'club', '검': 'weapon', '단검': 'weapon' };
  /* id → 그림 (갈래 기본값보다 먼저 본다) */
  var ICON_MAP = {
    potion: 'potion', potion2: 'potion', potion3: 'potion', elixir: 'potion', mana: 'potion', mana2: 'potion', antidote: 'potion',
    bread: 'food', bread2: 'food', meat: 'food', fish: 'food', apple: 'food', berry: 'food', mushroom: 'food', egg: 'food',
    milk: 'food', honey: 'food', grain: 'food', acorn: 'food', root: 'food', crab: 'food', seaweed: 'food', salt: 'food',
    /* ?v=69: 부엌 목록이 모두 솥 하나로 보이지 않게 음식 꼴을 나눈다 */
    cookedmeat: 'roast', driedmeat: 'roast', roastfeast: 'roast', stew: 'cook', honeytea: 'drink', fishsoup: 'fishdish',
    herbpie: 'food', berryjam: 'food', herbbread: 'food', d41_4: 'cook',
    herb: 'herb', leather: 'leather', feather: 'feather', pheaf: 'pheaf',
    c1: 'charm', c2: 'ring', c3: 'charm', c4: 'charm', c5: 'charm', c6: 'charm', c7: 'charm', c8: 'charm', c9: 'charm',
    c10: 'charm', c11: 'charm', c12: 'charm', c13: 'charm', c14: 'charm', c15: 'charm', c16: 'charm', c17: 'charm',
    pick0: 'tool', axe0: 'tool', rod0: 'tool', basket0: 'tool', rod: 'tool', basket: 'tool', pick: 'tool', shovel: 'tool',
    bagcloth: 'tool', bagleather: 'tool', bagmerchant: 'tool', bagdwarf: 'tool'
  };
  /* 갈래(없으면 재료 이름의 갈래 cat) → 그림 */
  var KIND_ICON = {
    '무기': 'weapon', '방어구': 'armor', '도구': 'tool', '재료': 'mat', '요리': 'cook', '먹을 것': 'food', '먹이': 'food',
    '장신구': 'charm', '소모품': 'potion', '책': 'mat', '귀중품': 'mat', '교역품': 'mat', '광물': 'mat', '생활': 'tool',
    '배 부품': 'tool', '씍자리': 'tool', '가방': 'tool'
  };
  var CAT_ICON = {
    '목공': 'tool', '제련': 'mat', '단조': 'weapon', '재봉': 'tool', '약제': 'potion', '요리': 'cook', '농사': 'tool', '채집': 'mat'
  };
  function wcatOfItem(it) { try { return (window.V58 && V58.wcatOf) ? V58.wcatOf(it) : ''; } catch (e) { return ''; } }
  F.iconKeyOf = function (it, kind, id) {
    if (!it) { it = (window.ITEMS && id) ? ITEMS[id] : (kind ? { kind: kind } : null); }
    if (!it) return 'mat';
    var iid = id || it.id || '';
    if (ICON_MAP[iid]) return ICON_MAP[iid];
    var k = it.kind || kind || '';
    if (k === '무기') { var wc = wcatOfItem(it); if (WEAPON_ICONS[wc]) return WEAPON_ICONS[wc]; return 'weapon'; }
    if (k === '장신구' && /반지/.test(it.name || '')) return 'ring';   /* ?v=69 반지와 목걸이를 나눈다 */
    /* ?v=69 제작 목록 — 같은 ⚒ 하나로 뭉뚱그리지 않고 결과물에 맞는 그림 */
    if (k === '요리') {
      var dn = it.name || '';
      if (/차|수정수|빙수/.test(dn)) return 'drink';
      if (/구이|불꽃/.test(dn)) return 'roast';
      if (/생선|해물/.test(dn)) return 'fishdish';
      if (/빵|파이|과자|떡|케이크/.test(dn)) return 'food';
    }
    if (k === '도구' && /도끼/.test(it.name || '')) return 'axe';
    if (k === '도구' && /부적|마법진|인장/.test(it.name || '')) return 'charm';
    if (k === '먹을 것' && /약|물|엘릭/.test(it.name || '')) return 'potion';    /* 이름의 '약'은 회복 쪽 */
    if (KIND_ICON[k]) return KIND_ICON[k];
    if (it.cat && CAT_ICON[it.cat]) return CAT_ICON[it.cat];
    return 'mat';
  };
  F.iconFileOf = function (it, kind, id) { return 'img/item/ic-' + F.iconKeyOf(it, kind, id) + '.webp'; };
  /* 예전과 같은 꼴로 (갈래, id) 둘 다 받는다 */
  window.itemIco = function (kind, id) {
    var it = (window.ITEMS && id) ? ITEMS[id] : null;
    return '<img class="icimg" src="' + F.iconFileOf(it, kind, id) + '" alt="">';
  };
  /* 개발용 콘솔: V65F.auditIcons() — 전체 아이템 아이콘 누락·불일치를 센다 */
  F.auditIcons = function () {
    var out = { n: 0, missing: 0, mismatch: 0, bad: [], byIcon: {} };
    try {
      Object.keys(ITEMS).forEach(function (id) {
        var it = ITEMS[id]; if (!it) return;
        out.n++;
        var key = F.iconKeyOf(it, it.kind, id);
        if (!key || ICON_FILES.indexOf(key) < 0) { out.missing++; if (out.bad.length < 12) out.bad.push([id, it.name, it.kind || '', 'nofile']); return; }
        out.byIcon[key] = (out.byIcon[key] || 0) + 1;
        /* 갈래와 그림이 어긋났는가 */
        var mk = true;
        var k = it.kind || '';
        if (k === '무기') mk = (['axe', 'bow', 'spear', 'staff', 'club', 'weapon'].indexOf(key) >= 0);
        else if (k === '방어구') mk = (key === 'armor');
        else if (k === '장신구') mk = (key === 'charm' || key === 'ring');
        else if (k === '요리') mk = (key === 'cook' || key === 'food' || key === 'roast' || key === 'fishdish' || key === 'drink');
        else if (k === '도구') mk = (key === 'tool' || key === 'axe' || key === 'charm');
        else if (k === '재료') mk = (key === 'mat') || (it.cat === '먹이' && (key === 'food' || key === 'cook')) || (['herb', 'leather', 'feather', 'pheaf'].indexOf(key) >= 0);
        else if (k === '먹을 것') { mk = (key === 'food' || key === 'potion') && !(/회복약|큰 회복약|명약|만병약|마력 물|큰 마력 물|해독초/.test(it.name || '') && key !== 'potion'); }
        if (!mk) { out.mismatch++; if (out.bad.length < 12) out.bad.push([id, it.name, k, key]); }
      });
    } catch (e) { out.err = String(e); }
    out.ok = (out.missing === 0 && out.mismatch === 0);
    return out;
  };
  /* 자주 쓰는 물건 손수 맞춤 — 회복약은 약병, 빵은 빵 */
  F.spotCheck = function () {
    return {
      potion: F.iconKeyOf(null, null, 'potion'), bread: F.iconKeyOf(null, null, 'bread'),
      mana: F.iconKeyOf(null, null, 'mana'), stew: F.iconKeyOf(null, null, 'stew'),
      w_axe: F.iconKeyOf(null, '무기', 'w3'), armor: F.iconKeyOf(null, '방어구', 'a0'),
      herb: F.iconKeyOf(null, null, 'herb'), leather: F.iconKeyOf(null, null, 'leather'),
      feather: F.iconKeyOf(null, null, 'feather'), pheaf: F.iconKeyOf(null, null, 'pheaf')
    };
  };

  /* ══ 화면에 얹기 — render 뒤 한 번 ══════════════════════════════════ */
  var IN = 0;
  F.afterRender = function () {
    if (IN) return; IN = 1;
    try {
      var sc = S(), v = (window.UI && UI.view) || '';
      if (!sc) return;
      if (v === 'battle') {
        var b = B();
        if (b && b.tac && !b.done) {
          F.settleUndo(b);
          F.maybeHudHint(b);
          F.paintBattle(sc, b);
        }
      } else if (v === 'region' || v === 'town' || v === 'village') {
        try { organizeVillage(); } catch (e) { }
        try { trimChain(); } catch (e2) { }
      } else {
        try { trimChain(); } catch (e3) { }
      }
    } catch (e0) { } finally { IN = 0; }
  };

  F.paintBattle = function (sc, b) {
    var fld = sc.querySelector('.btl2 .btlfield'); if (!fld) return 0;
    var fldin = sc.querySelector('.btl2 .btlfieldin') || fld;
    /* ① 규칙 단추(구석) + 접히는 규칙 판 */
    var rb = fld.querySelector('.v65rulesbtn');
    if (!rb) {
      rb = document.createElement('button'); rb.type = 'button'; rb.className = 'v65rulesbtn';
      rb.textContent = '규칙'; rb.setAttribute('aria-expanded', 'false');
      rb.onclick = function (ev) {
        if (ev && ev.preventDefault) ev.preventDefault();
        var pn = fld.querySelector('.v65rules');
        if (!pn) return;
        var on = pn.style.display === 'none' || !pn.style.display;
        pn.style.display = on ? 'block' : 'none';
        rb.setAttribute('aria-expanded', on ? 'true' : 'false');
      };
      fld.appendChild(rb);
    }
    var rp = fld.querySelector('.v65rules');
    if (!rp) {
      rp = document.createElement('div'); rp.className = 'v65rules';
      rp.style.display = 'none';
      rp.innerHTML = '<b>전투 규칙</b>' + F.RULE_LINES.map(function (t, i) { return '<span>' + (i + 1) + '. ' + t + '</span>'; }).join('');
      fld.appendChild(rp);
    }
    /* ② 첫 전투 사전 안내 — 세이브당 1회, 몇 초 뒤 스스로 접힌다 */
    var hb = fld.querySelector('.v65hintbanner');
    /* 이 전투에서 한 번 띄운 안내만 — 다음 전투(새 B)에서는 뜨지 않는다 */
    var fresh = UI.v65hintAt && (now() - UI.v65hintAt) < 9000 && UI.v65hintOpen && G.flags && G.flags[F.HINTKEY] && !!b._v65hint;
    if (fresh && !hb) {
      hb = document.createElement('div'); hb.className = 'v65hintbanner';
      hb.innerHTML = '<b>알아 둘 것</b> ' + F.HINT_TEXT;
      fldin.appendChild(hb);
    } else if (fresh && hb) {
      /* 판이 다시 그려져 새 자리가 됐으면 겹치지 않게 그대로 둔다 */
    } else if (hb && (!fresh || !UI.v65hintOpen)) {
      if (hb.parentNode) hb.parentNode.removeChild(hb);
    }
    /* ③ 이동 되돌리기 단추 */
    var ub = fld.querySelector('.v65undo');
    var canUndo = !!(b.tac.undo && (b.tac.mv || 0) >= 1 && !busyNow(b) && !b.waiting);
    if (canUndo) {
      if (!ub) {
        ub = document.createElement('button'); ub.type = 'button'; ub.className = 'v65undo';
        ub.textContent = '↩ 되돌리기';
        ub.onclick = function (ev) { if (ev && ev.preventDefault) ev.preventDefault(); ACT.v65UndoMove(); };
        fld.appendChild(ub);
      }
      ub.style.display = '';
    } else if (ub) {
      if (ub.parentNode) ub.parentNode.removeChild(ub);
    }
    /* ④ 공격 불가 사유 — 버튼 아래 작은 글씨 */
    var panel = sc.querySelector('.btl2 .btlpanel');
    var why = F.atkWhy(b);
    var we = panel ? panel.querySelector('.v65atkwhy') : null;
    if (panel) {
      if (why) {
        if (!we) {
          we = document.createElement('div'); we.className = 'v65atkwhy';
          var hg = panel.querySelector('.hgrid');
          if (hg && hg.parentNode) hg.parentNode.insertBefore(we, hg.nextSibling); else panel.appendChild(we);
        }
        if (we.textContent !== why) we.textContent = why;
        we.style.display = '';
      } else if (we) we.style.display = 'none';
    }
    return 1;
  };

  /* render 뒤 갈고리 (이 파일이 마지막에 실린다) */
  if (window.render && !window.render.__v65f) {
    var _r = window.render;
    window.render = function () {
      var out = _r.apply(this, arguments);
      try { F.afterRender(); } catch (e) { }
      return out;
    };
    window.render.__v65f = 1;
  }
  /* 첫 전투가 열릴 때(render가 배치 뒤 처음 불릴 때)도 afterRender가 잡는다.
     전투 화면에서만 도는 작은 시계 — 안내가 9초 지나면 접는다.
     ?v=67: 전투가 막 열려 안내를 아직 못 띄운 채 render가 지나갔으면 여기서 한 번 더 띄운다 */
  try {
    setInterval(function () {
      try {
        var b = B();
        if (!b || !b.tac || b.done) return;
        if (!G.flags || !G.flags[F.HINTKEY]) {
          var hb0 = S() && S().querySelector('.btl2 .btlfield .v65hintbanner');
          if (!hb0 && F.maybeHudHint(b)) { try { F.paintBattle(S(), b); } catch (e5) { } }
        }
        if (UI.v65hintOpen && UI.v65hintAt && (now() - UI.v65hintAt) > 9000) {
          UI.v65hintOpen = 0;
          var fld = S() && S().querySelector('.btl2 .btlfield');
          var hb = fld && fld.querySelector('.v65hintbanner');
          if (hb && hb.parentNode) hb.parentNode.removeChild(hb);
        }
      } catch (e) { }
    }, 1500);
  } catch (e4) { }

  /* ══ 검사용 ══════════════════════════════════════════════════════ */
  F.facts = function () {
    var b = B(), sc = S(), v = (window.UI && UI.view) || '';
    var out = { ver: F.VER, view: v, weight: F.weightFacts(), icons: null };
    try { out.icons = F.spotCheck(); } catch (e) { }
    if (b && b.tac) {
      out.undo = !!(b.tac.undo || b.tac.undoPending);
      out.mv = b.tac.mv || 0;
      out.atkWhy = F.atkWhy(b);
      out.hint = !!(UI.v65hintAt && (now() - UI.v65hintAt) < 9000 && UI.v65hintOpen);
      out.flag = !!(G && G.flags && G.flags[F.HINTKEY]);
      var fld = sc && sc.querySelector('.btl2 .btlfield');
      out.ui = {
        banner: !!(fld && fld.querySelector('.v65hintbanner')),
        rulesBtn: !!(fld && fld.querySelector('.v65rulesbtn')),
        rulesOpen: !!(fld && fld.querySelector('.v65rules') && fld.querySelector('.v65rules').style.display !== 'none'),
        undoBtn: !!(fld && fld.querySelector('.v65undo')),
        why: (sc && sc.querySelector('.v65atkwhy') && sc.querySelector('.v65atkwhy').style.display !== 'none') ? sc.querySelector('.v65atkwhy').textContent : ''
      };
    }
    if (v === 'region' || v === 'town') {
      var side = sc && sc.querySelector('.isoside');
      out.village = {
        more: !!(side && side.querySelector('.v65more')),
        moreTxt: (side && side.querySelector('.v65more')) ? side.querySelector('.v65more').textContent : '',
        othersShown: !!(side && side.querySelector('.v65others') && side.querySelector('.v65others').style.display !== 'none'),
        freqShown: side ? side.querySelectorAll('.v65facs > .isorow').length : 0,
        others: side ? side.querySelectorAll('.v65others > .isorow, .v65others > button').length : 0,
        goal: side ? side.getAttribute('data-v65goal') || (side.querySelector('.v65facs') ? side.querySelector('.v65facs').getAttribute('data-v65goal') || '' : '') : '',
        chainShown: (sc && sc.querySelector('.v45chain')) ? sc.querySelector('.v45chain').getAttribute('data-v65shown') : null
      };
    }
    out.hud = {
      more: !!(sc && sc.querySelector('#hud .v65hudmore') || document.querySelector('#hud .v65hudmore')),
      restShown: (function () { var r = document.querySelector('#hud .v65hudrest'); if (!r) return false; var cs = getComputedStyle(r); return cs.display !== 'none' && cs.visibility !== 'hidden'; })()
    };
    return out;
  };
  window.V65F = F;
})();

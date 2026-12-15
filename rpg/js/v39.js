/* ── v39: 손에 든 무기·방패가 처음부터 · 공성 단추 정리 · 성벽 위 궁병 전술 ──
   1) 꾸미기를 손대지 않은 처음 상태에서도 지금 쥔 무기·방패가 그림에 들려 있게 한다.
      무기는 오른손(정면을 보므로 화면 왼쪽), 방패는 왼팔(화면 오른쪽) 자리로 나누고,
      몸집·키·직업·그림마다 손 자리를 보정한다. 두 소품이 서로 겹치지 않는다.
   2) 공성전 단추가 12개(세 줄)로 빽빽하던 것을, 지금 쓸 수 있는 것만 한 줄에 세우는
      '공성 줄'로 바꾼다. 성문이 부서진 뒤에는 문 열림·충차·화공을 감춘다.
   3) 성벽 위 궁병에게 전용 전술을 넣는다: 성문이 서 있을 때는 성문을 두드리는 자를
      엄호 사격하고, 문이 부서져 방어진이 재편되면 자리를 성문 쪽으로 옮겨
      조준을 맞춰(집중 사격) 쏜다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var V39 = window.V39 = window.V39 || {};
  function V35() { return window.V35 || null; }
  function V37() { return window.V37 || null; }
  function V38() { return window.V38 || null; }
  function lookNow() { try { return window.lookGet ? lookGet() : ((window.G && G.look) || {}); } catch (e) { return {}; } }
  function lookBase() { try { var v = V35(); return (v && v.lookBase) ? v.lookBase() : {}; } catch (e) { return {}; } }

  /* ══ 1. 손에 든 무기·방패 ═══════════════════════════════════════ */
  /* 무기 이름 → 손에 드는 붓그림 갈래 */
  var KIND = [
    ['장검', /대검|장검|클레이모어/],
    ['창', /창|작살|할버드|미늘창/],
    ['활', /활|석궁/],
    ['지팡이', /지팡이|스태프|마도|구슬|홀|주문서/],
    ['몽둥이', /몽둥이|곤봉|방망이/],
    ['도끼', /도끼|망치|철퇴|해머|도리깨/],
    ['검', /검|칼|단검|레이피어|사브르|부채|사슬|채찍|표창|단도|투척/]
  ];
  /* 갈래별 붓그림과 쥐는 자리 (p: 소품, h: 그림 높이 비, rot: 기울기, ax·ay: 쥠 자리) */
  var SHAPE = {
    '검': { p: 'sword', h: .335, rot: .075, ax: .50, ay: .80 },
    '장검': { p: 'sword', h: .390, rot: .075, ax: .50, ay: .80 },
    '활': { p: 'bow', h: .445, rot: -.055, ax: .36, ay: .50 },
    '창': { p: 'spear', h: .550, rot: .050, ax: .50, ay: .62 },
    '지팡이': { p: 'staff', h: .475, rot: -.035, ax: .47, ay: .55 },
    '도끼': { p: 'axe', h: .252, rot: .100, ax: .58, ay: .46 },
    '몽둥이': { p: 'club', h: .230, rot: .055, ax: .50, ay: .84 }
  };
  /* 손 자리: 무기 = 오른손(화면 왼쪽), 방패 = 왼팔(화면 오른쪽) */
  var HAND = { w: { x: .196, y: .520 }, s: { x: .806, y: .512 } };
  /* 그림마다 손이 이미 무엇을 들고 있는 경우 */
  var HAND_ART = {
    'smith': { w: { x: .800, y: .545 }, s: { x: .202, y: .560 } },
    'smith30': { w: { x: .800, y: .545 }, s: { x: .202, y: .560 } }
  };
  /* 이 그림에만 소품을 얹는다 (옛 도형·남의 무기를 든 그림은 건드리지 않는다) */
  var PROPABLE = /^hero(-|$)|^hero\.|^villager-(m|f)$|^peddler$|^smith$|^smith30$/;

  function kindOfWeapon(it) {
    if (!it || (it.kind && it.kind !== '무기')) return '';
    var t = String(it.name || '') + ' ' + String(it.cat || '');
    for (var i = 0; i < KIND.length; i++) if (KIND[i][1].test(t)) return KIND[i][0];
    return '검';
  }
  V39.kindOfWeapon = kindOfWeapon;
  function equippedKind() {
    try {
      var id = window.G && G.equip && G.equip.weapon;
      return id ? kindOfWeapon(window.ITEMS && ITEMS[id]) : '';
    } catch (e) { return ''; }
  }
  /* 지금 손에 든 것: 꾸미기에서 일부러 고른 것이 있으면 그것, 아니면 쥔 장비 */
  function manualWeapon() {
    try { return (window.G && G.v39look && G.v39look.weapon != null) ? String(G.v39look.weapon) : null; } catch (e) { return null; }
  }
  V39.worn = function () {
    var L = lookNow();
    var w = String(L.weapon == null ? '' : L.weapon);
    var man = manualWeapon();
    /* 옛 저장이나 다른 길로 꾸미기 값을 직접 적어 둔 경우도 고른 것으로 본다 */
    if (man == null) {
      try {
        var b0 = String((lookBase() || {}).weapon == null ? '' : (lookBase() || {}).weapon);
        if (w !== b0) man = w;
      } catch (e) { }
    }
    var kind = (man != null) ? (man === '없음' ? '' : man) : (equippedKind() || ((w && w !== '없음') ? w : ''));
    if (kind && !SHAPE[kind]) kind = '검';
    var sh = String(L.shield == null ? '없음' : L.shield);
    return { weapon: kind || '', shield: (sh && sh !== '없음') ? sh : '', explicit: man != null };
  };
  V39.equippedKind = equippedKind;

  /* 쥔 장비가 바뀌면 꾸미기 말·그림도 그 장비로 맞춘다 (일부러 고른 것이 있으면 그것) */
  function syncLook() {
    try {
      if (!window.G || !G.look || manualWeapon() != null) return false;
      var eq = equippedKind();
      if (!eq) return false;
      var cur = String(G.look.weapon == null ? '' : G.look.weapon);
      var b0 = String((G.lookBase || {}).weapon == null ? '' : (G.lookBase || {}).weapon);
      /* 다른 길로 골라 둔 값(옛 저장·검사)은 건드리지 않는다 */
      if (cur !== b0) return false;
      if (cur !== eq) {
        G.look.weapon = eq;
        if (G.lookBase) G.lookBase.weapon = eq;
        return true;
      }
    } catch (e) { }
    return false;
  }
  V39.syncLook = syncLook;
  /* 꾸미기에서 무기를 일부러 고르면 그 선택을 기억한다 */
  try {
    if (window.ACT && ACT.lkSet && !ACT.lkSet.__v39) {
      var _ls = ACT.lkSet;
      ACT.lkSet = function (k, v) {
        var r = _ls.apply(this, arguments);
        try {
          if (k === 'weapon') { if (!window.G.v39look) G.v39look = {}; G.v39look.weapon = v; }
          if (k === 'shield') { clearBaked(); }
        } catch (e) { }
        return r;
      };
      ACT.lkSet.__v39 = 1;
    }
  } catch (e) { }

  function artKey(base) {
    return String(base || '').split('/').pop().replace(/\.(png|jpg|jpeg|webp)$/i, '');
  }
  V39.propable = function (base) { return PROPABLE.test(artKey(base)); };

  /* 몸집·키·직업 보정 */
  function bodyFix(base, L) {
    var dx = 0, dy = 0;
    if (L.build === '넓은') { dx = .014; dy = -.004; }
    else if (L.build === '마른') { dx = -.010; dy = .002; }
    if (L.height === '큰') { dy += .010; }
    else if (L.height === '작은') { dy -= .010; }
    /* 그림 자체의 몸집: 판금·사슬은 어깨가 넓다 */
    var a = artKey(base);
    if (/plate|chain/.test(a)) dx += .004;
    if (/-f$/.test(a)) dx -= .004;
    return { dx: dx, dy: dy };
  }
  function jobFix() {
    var j = ''; try { j = (window.G && G.job && G.job.main) || ''; } catch (e) { }
    /* 직업마다 쥐는 결이 조금 다르다 */
    if (j === 'archer' || j === 'hunter') return { h: .004, rot: -.02 };
    if (j === 'smith' || j === 'miner') return { h: .006, rot: .03 };
    if (j === 'knight' || j === 'warrior') return { h: .004, rot: .01 };
    if (j === 'mage' || j === 'priest' || j === 'healer' || j === 'shaman') return { h: 0, rot: -.01 };
    return { h: 0, rot: 0 };
  }
  function handsFor(base, im) {
    var a = artKey(base);
    if (HAND_ART[a]) return HAND_ART[a];
    var auto = im ? handsFromImage(base, im) : null;
    return auto || HAND;
  }
  /* 그림의 실루엣에서 두 손 자리를 찾는다 (그림마다 여백이 달라서) */
  var HANDC = {};
  function handsFromImage(base, im) {
    if (HANDC[base]) return HANDC[base];
    try {
      var W = im.naturalWidth || im.width, H = im.naturalHeight || im.height;
      if (!W || !H) return null;
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var g = cv.getContext('2d'); g.drawImage(im, 0, 0);
      var y0 = Math.round(H * .495), rows = Math.max(2, Math.round(H * .06));
      var data = g.getImageData(0, y0, W, rows).data;
      var minx = -1, maxx = -1, sumL = 0, sumR = 0, n = 0;
      for (var y = 0; y < rows; y++) {
        var l = -1, r = -1;
        for (var x = 0; x < W; x++) {
          if (data[(y * W + x) * 4 + 3] > 40) { if (l < 0) l = x; r = x; }
        }
        if (l < 0) continue;
        sumL += l; sumR += r; n++;
      }
      if (!n) return null;
      minx = sumL / n; maxx = sumR / n;
      var inset = Math.max(2, W * .022);
      var out = {
        w: { x: (minx + inset) / W, y: (y0 + rows * .5) / H },
        s: { x: (maxx - inset) / W, y: (y0 + rows * .5) / H }
      };
      HANDC[base] = out;
      return out;
    } catch (e) { return null; }
  }
  V39.handsOf = function (base, im) { return handsFor(base, im || (V35() && V35().imgOf ? V35().imgOf(base) : null)); };

  /* 그림에 얹을 소품 계획: 없으면 빈 목록 */
  V39.propPlan = function (base, L, im) {
    if (!propableOk(base)) return [];
    var V = V35(); if (!V || !V.PROP) return [];
    syncLook();
    var worn = V39.worn();
    if (!worn.weapon && !worn.shield) return [];
    var fx = bodyFix(base, L || lookNow()), jf = jobFix();
    var hd = handsFor(base, im);
    var out = [];
    /* 방패는 왼팔(화면 오른쪽) · 팔뚝에 걸치고 몸의 절반만 가린다 */
    if (worn.shield && V.PROP.shield) {
      var sx = hd.s.x + fx.dx * .6, sy = hd.s.y + fx.dy + .070;
      out.push({
        src: V.PROP.shield, hx: sx, hy: sy, h: .170, ax: .5, ay: .46,
        rot: -.08, mirror: true, steel: worn.shield === '강철'
      });
    }
    /* 무기는 오른손(화면 왼쪽) */
    var sh = SHAPE[worn.weapon];
    if (sh && V.PROP[sh.p]) {
      var wx = hd.w.x + fx.dx * .6, wy = hd.w.y + fx.dy;
      out.push({
        src: V.PROP[sh.p], hx: wx, hy: wy,
        h: sh.h + (jf.h || 0), rot: sh.rot + (jf.rot || 0),
        ax: sh.ax, ay: sh.ay, mirror: true
      });
    }
    return out;
  };
  function propableOk(base) {
    if (!base || !PROPABLE.test(artKey(base))) return false;
    try { if (window.G && G.monster) return false; } catch (e) { }
    return true;
  }
  /* 굽기를 강제로 할지 (꾸미기를 안 건드려도 들 것이 있으면 굽는다) */
  V39.needBake = function (base, L, ch) {
    try {
      if (!propableOk(base)) return false;
      var p = V39.propPlan(base, L || lookNow());
      return !!(p && p.length);
    } catch (e) { return false; }
  };
  /* 굽기 캐시 열쇠에 손에 든 것을 넣는다 */
  V39.sigExtra = function () {
    var w = V39.worn();
    return w.weapon + '|' + w.shield;
  };
  function clearBaked() { try { if (V35() && V35().clearBaked) V35().clearBaked(); } catch (e) { } }
  V39.clearBaked = clearBaked;

  /* 장비를 바꾸면 손에 든 그림도 그 자리에서 따라온다 */
  try {
    if (window.ACT && ACT.equip && !ACT.equip.__v39) {
      var _eq = ACT.equip;
      ACT.equip = function (id) {
        var before = equippedKind();
        var r = _eq.apply(this, arguments);
        try {
          var after = equippedKind();
          if (after && after !== before) {
            try { if (G.v39look) delete G.v39look.weapon; } catch (e) { }
            var L = lookNow(), B0 = lookBase() || {};
            L.weapon = after; B0.weapon = after;
          }
          clearBaked();
        } catch (e) { }
        return r;
      };
      ACT.equip.__v39 = 1;
    }
  } catch (e) { }
  /* 자루를 쥐는 길(벼림 탭)도 같은 문을 지난다 */
  try {
    if (window.ACT && ACT.v37Wear && !ACT.v37Wear.__v39) {
      var _wear = ACT.v37Wear;
      ACT.v37Wear = function (uid) {
        var r = _wear.apply(this, arguments);
        try {
          var after = equippedKind();
          if (after) { var L = lookNow(), B0 = lookBase() || {}; L.weapon = after; B0.weapon = after; }
          clearBaked();
        } catch (e) { }
        return r;
      };
      ACT.v37Wear.__v39 = 1;
    }
  } catch (e) { }

  /* 직업을 고르면 그 직업이 드는 방패를 처음 모습에 넣는다 (방패를 든 직업만) */
  var JOB_SHIELD = { knight: '강철', warrior: '나무', spearman: '나무', swordsman: '나무' };
  try {
    if (window.applyJobLook && !applyJobLook.__v39) {
      var _ajl = window.applyJobLook;
      window.applyJobLook = function (jid) {
        var r = _ajl.apply(this, arguments);
        try {
          var sh = JOB_SHIELD[jid];
          if (sh && window.G && G.look && G.look.shield === '없음') {
            G.look.shield = sh;
            if (G.lookBase) G.lookBase.shield = sh;
          }
          clearBaked();
        } catch (e) { }
        return r;
      };
      window.applyJobLook.__v39 = 1;
    }
  } catch (e) { }

  /* 꾸미기 화면: 지금 손에 든 것을 한 줄로 알려 준다 */
  try {
    if (window.VIEWS && VIEWS.look && !VIEWS.look.__v39hand) {
      var _lk = VIEWS.look;
      VIEWS.look = function (sc) {
        var r = _lk.apply(this, arguments);
        try {
          if (!window.G || G.monster) return r;
          var host = sc.querySelector('.lkwrap');
          if (!host || host.querySelector('.v39hand')) return r;
          var w = V39.worn();
          var d = document.createElement('div');
          d.className = 'small v39hand';
          d.innerHTML = w.weapon || w.shield
            ? '오른손에 <b>' + es(w.weapon || '맨손') + '</b> · 왼팔에 <b>' + es(w.shield ? w.shield + ' 방패' : '빈손') + '</b>'
            : '지금은 <b>맨손</b>이다 · 장비에서 무기를 쥐면 그림에도 들린다';
          host.appendChild(d);
        } catch (e) { }
        return r;
      };
      VIEWS.look.__v39hand = 1;
    }
  } catch (e) { }
  /* 꾸미기 요약 줄도 손에 든 것 그대로 */
  try {
    if (window.V38 && V38.lookCaption && !V38.lookCaption.__v39) {
      V38.lookCaption = function (L) {
        L = L || {};
        var w = V39.worn();
        var bits = [];
        try { var j = window.JOBS && G && G.job ? JOBS[G.job.main] : null; if (j && j.name) bits.push(j.name); } catch (e) { }
        if (L.cloth && L.cloth !== '없음') bits.push(L.cloth + ' 옷');
        bits.push(w.weapon || '맨손');
        if (w.shield) bits.push(w.shield + ' 방패');
        if (L.helm && L.helm !== '없음') bits.push(L.helm);
        return bits.join(' · ');
      };
      V38.lookCaption.__v39 = 1;
    }
  } catch (e) { }

  /* 손에 드는 소품을 미리 받아 둔다 (처음 든 무기가 잠깐 비어 보이지 않게) */
  try {
    setTimeout(function () {
      try {
        var V = V35(); if (!V || !V.propOf) return;
        Object.keys(V.PROP || {}).forEach(function (k) { try { V.propOf(V.PROP[k]); } catch (e) { } });
      } catch (e) { }
    }, 260);
  } catch (e) { }

  /* 확인용 */
  V39.lookFacts = function () {
    syncLook();
    var L = lookNow(), w = V39.worn(), plan = [];
    var u = ''; try { u = window.heroFigUrl ? heroFigUrl() : ''; } catch (e) { }
    var base = V39.baseOf();
    try { plan = V39.propPlan(base, L, V35() && V35().imgOf ? V35().imgOf(base) : null); } catch (e) { plan = []; }
    return {
      weapon: w.weapon, shield: w.shield, explicit: w.explicit, equipped: equippedKind(),
      src: String(u).slice(0, 24), baked: String(u).indexOf('data:') === 0,
      hands: { weapon: plan.filter(function (p) { return /sword|bow|spear|staff|axe|club|ic-weapon|ic-bow|ic-spear|ic-staff|ic-axe|ic-club/.test(p.src); }).map(function (p) { return [Math.round(p.hx * 1000) / 1000, Math.round(p.hy * 1000) / 1000]; }),
        shield: plan.filter(function (p) { return /armor/.test(p.src); }).map(function (p) { return [Math.round(p.hx * 1000) / 1000, Math.round(p.hy * 1000) / 1000]; }) },
      propCount: plan.length, plan: plan.map(function (p) { return p.src.split('/').pop(); })
    };
  };
  /* 소품이 그림에 얹혔는지 픽셀로 확인할 때 쓰는 기본 그림 */
  V39.baseOf = function () { try { return (window.dressFacts && G && G.gender === 'f') ? 'img/btl/hero-cloth-f.png' : 'img/btl/hero-cloth.png'; } catch (e) { return 'img/btl/hero-cloth.png'; } };

  /* ══ 2. 공성전 단추 정리 ══════════════════════════════════════ */
  function BT() { return window.UI && UI.battle; }
  function SG(b) { var x = b || BT(); return x && x.v37siege; }
  function nearGate(b, sg) {
    if (!b || !b.tac || !sg) return false;
    var h = b.tac.hero;
    return Math.abs(h.x - sg.gate.x) + Math.abs(h.y - sg.gate.y) <= 1;
  }
  function wallNear(b, sg) {
    if (!b || !b.tac || !sg) return null;
    var h = b.tac.hero, WY = sg.wallRow, t = b.tac;
    if (!t.ter[WY]) return null;
    if (h.y !== WY + 1) return null;
    var cell = (t.ter[WY] || [])[h.x];
    if (cell !== 'wall') return null;
    return h.x;
  }
  function fireItem() {
    try {
      if (window.hasItem && hasItem('ashdust', 1)) return 'ashdust';
      if (window.hasItem && hasItem('oil', 1)) return 'oil';
    } catch (e) { }
    return '';
  }
  V39.nearGate = function () { return nearGate(BT(), SG()); };
  V39.wallNear = function () { return wallNear(BT(), SG()); };

  /* 지금 쓸 수 있는 공성일만 (많아야 셋) */
  V39.siegeActs = function (b, sg) {
    b = b || BT(); sg = sg || SG(b);
    if (!b || !sg || b.done) return [];
    var out = [];
    if (sg.gateHp > 0) {
      var near = nearGate(b, sg);
      out.push({ k: 'gate', n: near ? '성문 부수기' : '성문으로', d: near ? '성문을 내리친다 · 부수면 성 안으로 길이 열린다' : '성문 앞으로 걸어간다', fn: "A('v37Gate')", hot: near, p: near ? 0 : 3 });
      var ram = sg.ram || {};
      if (!ram.broken) out.push({ k: 'ram', n: ram.ready ? '충차 민다' : '충차 세운다', d: ram.ready ? '충차로 성문을 크게 흔든다' : '성문 앞에 충차를 세운다', fn: "A('v38Ram')", p: near ? 1 : 4 });
      if (!(sg.fireLeft > 0) && fireItem()) out.push({ k: 'fire', n: '화공', d: '기름·재의 가루로 성문에 불을 지른다', fn: "A('v38Fire')", p: near ? 2 : 5 });
    }
    if (wallNear(b, sg) != null) out.push({ k: 'climb', n: '성벽 오르기', d: '성벽을 타고 성 안으로 넘어간다', fn: "A('v38Climb')", p: 0 });
    out.sort(function (x, y) { return x.p - y.p; });
    return out.slice(0, 3);
  };
  var SICON = {
    gate: '<svg viewBox="0 0 24 24"><path d="M4 21V9a8 8 0 0116 0v12"/><path d="M4 21h16"/><path d="M12 21v-6"/></svg>',
    ram: '<svg viewBox="0 0 24 24"><path d="M3 16h12v4H3z"/><path d="M6 16V9h6v7"/><path d="M12 11h6l3 3-3 3"/></svg>',
    fire: '<svg viewBox="0 0 24 24"><path d="M12 3c3 4 5 5 5 8a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-7z"/></svg>',
    climb: '<svg viewBox="0 0 24 24"><path d="M8 21V3M16 21V3"/><path d="M8 7h8M8 12h8M8 17h8"/></svg>'
  };
  function siegeBar(sc) {
    var b = BT(), sg = SG(b);
    var old = sc && sc.querySelector('.v39sgbar');
    /* v37·v38이 격자에 붙이던 공성 단추(9~12)는 걷어낸다 */
    try {
      Array.prototype.forEach.call(sc.querySelectorAll('.hgrid .tile[data-k="9"],.hgrid .tile[data-k="10"],.hgrid .tile[data-k="11"],.hgrid .tile[data-k="12"]'), function (e) {
        if (e.parentNode) e.parentNode.removeChild(e);
      });
    } catch (e) { }
    if (!sg || !b || b.done) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    var acts = V39.siegeActs(b, sg);
    if (!acts.length) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    var host = sc.querySelector('.btlpanel'), hg = sc.querySelector('.hgrid');
    if (!host) return;
    if (!old) {
      old = document.createElement('div');
      old.className = 'v39sgbar';
      if (hg && hg.parentNode === host) host.insertBefore(old, hg);
      else host.appendChild(old);
    }
    old.innerHTML = '<span class="v39sglab">공성</span>' + acts.map(function (a) {
      return '<button class="sgb' + (a.hot ? ' hot' : '') + '" data-a="' + a.k + '" data-d="' + es(a.d) + '" onclick="' + a.fn + '">' +
        '<i class="tic">' + (SICON[a.k] || '') + '</i><b>' + a.n + '</b></button>';
    }).join('');
  }
  V39.siegeBar = siegeBar;

  /* 성벽 위 궁병 전술 */
  function archersOf(b) {
    var sg = SG(b), out = [];
    if (!sg || !sg.archers) return out;
    sg.archers.forEach(function (i) {
      var f = b.foes[i];
      if (f && f.hp > 0 && !f.down) out.push({ f: f, i: i, pos: (b.tac.foes || [])[i] || null });
    });
    return out;
  }
  function phaseOf(b) {
    var sg = SG(b);
    if (!sg) return '';
    return (sg.broken && sg.regroup) ? '집중' : '엄호';
  }
  V39.phaseOf = function () { return phaseOf(BT()); };
  function cellTaken(b, x, y, skip) {
    var t = b.tac;
    if (t.hero && t.hero.x === x && t.hero.y === y) return true;
    if ((t.allies || []).some(function (a) { return a && a.x === x && a.y === y; })) return true;
    return (t.foes || []).some(function (fo, i) {
      if (!fo || fo === skip) return false;
      var f = b.foes[i];
      return f && f.hp > 0 && fo.x === x && fo.y === y;
    });
  }
  /* 문이 부서져 방어진이 재편되면 성문 앞으로 한 칸씩 자리를 옮긴다 */
  function archerDrill(b) {
    var sg = SG(b), t = b.tac;
    if (!sg || !t || b.done) return 0;
    if (sg.arcDrillRound === b.round) return 0;
    sg.arcDrillRound = b.round;
    b.v39mark = 0; b.v39coordLog = 0;
    if (phaseOf(b) !== '집중') return 0;
    var list = archersOf(b);
    if (!list.length) return 0;
    var W = t.w || 7, WY = sg.wallRow, moved = 0;
    list.forEach(function (a) {
      if (!a.pos) return;
      var want = [sg.gate.x, sg.gate.x - 1, sg.gate.x + 1];
      var best = a.pos.x, bd = 99;
      want.forEach(function (x) {
        if (x < 0 || x >= W) return;
        if (cellTaken(b, x, WY, a.pos)) return;
        var d = Math.abs(a.pos.x - x);
        if (d < bd) { bd = d; best = x; }
      });
      if (best === a.pos.x) return;
      var step = best > a.pos.x ? 1 : -1;
      var nx = a.pos.x + step;
      if (nx < 0 || nx >= W) return;
      if (cellTaken(b, nx, WY, a.pos)) return;
      a.pos.x = nx; a.pos.y = WY; a.pos.face = -1; moved++;
    });
    if (moved) {
      try { pushLog('성벽 위 궁병이 성문 앞으로 자리를 옮긴다 · 조준을 맞추기 시작한다', 'foe'); } catch (e) { }
      try { if (window.render) render(); } catch (e) { }
    }
    return moved;
  }
  V39.archerDrill = function () { return archerDrill(BT()); };

  /* 궁병의 사격에 전술을 얹는다 */
  try {
    var T = window.TAC;
    if (T && T.foeHit && !T.foeHit.__v39) {
      var _fh = T.foeHit;
      T.foeHit = function (f, mv, dmg, target) {
        try {
          var b = BT(), sg = SG(b);
          if (sg && f && f.wallG && f.hp > 0) {
            var n = String((mv && mv.n) || '');
            if (/활|쏜다|겨눈다|살을|화살/.test(n)) {
              var ph = phaseOf(b);
              if (ph === '집중') {
                if (b.v39mark && b.v39mark !== f.uid) {
                  dmg = Math.max(1, Math.round(dmg * 1.28));
                  if (!b.v39coordLog) { b.v39coordLog = 1; pushLog('성벽 위 궁병들이 조준을 맞춰 쏜다 · 화살이 한 곳에 꽂힌다', 'foe'); }
                }
                b.v39mark = f.uid;
              } else {
                var h = b.tac && b.tac.hero;
                if (h && Math.abs(h.x - sg.gate.x) + Math.abs(h.y - sg.gate.y) <= 2) {
                  dmg = Math.max(1, Math.round(dmg * 1.12));
                  if (!b.v39guardLog) { b.v39guardLog = 1; pushLog('성벽 위 궁병이 성문을 두드리는 이를 엄호 사격한다', 'foe'); }
                }
              }
            }
          }
        } catch (e) { }
        return _fh.call(this, f, mv, dmg, target);
      };
      T.foeHit.__v39 = 1;
    }
  } catch (e) { }

  /* 적 차례마다 궁병이 자리를 잡는다 */
  try {
    if (window.enemyTurn && !window.enemyTurn.__v39) {
      var _et = window.enemyTurn;
      window.enemyTurn = function () {
        try {
          var b = BT();
          if (b && SG(b) && !b.done) {
            b.v39guardLog = 0;
            archerDrill(b);
          }
        } catch (e) { }
        return _et.apply(this, arguments);
      };
      window.enemyTurn.__v39 = 1;
    }
  } catch (e) { }

  /* 전장 화면: 공성 줄 + 궁병 전술 칩 */
  try {
    if (window.VIEWS && VIEWS.battle && !VIEWS.battle.__v39) {
      var _vb = VIEWS.battle;
      VIEWS.battle = function (sc) {
        var r = _vb.apply(this, arguments);
        try { siegeBar(sc); } catch (e) { window.__v39ui = String(e && e.message || e); }
        try { archerChip(sc); } catch (e) { }
        return r;
      };
      VIEWS.battle.__v39 = 1;
    }
  } catch (e) { }
  /* 궁병 전술은 v38 공성 칩에 한 마디로 붙인다 (칩이 늘어 두 줄이 되지 않게) */
  function archerChip(sc) {
    var b = BT(), sg = SG(b);
    var st = sc && sc.querySelector('.btl2 .tacstat');
    if (!st) return;
    /* v37의 '성벽 위 궁병 N명' 칩은 같은 말이라 건다 */
    Array.prototype.forEach.call(st.querySelectorAll('.v37sgchip.arch'), function (e) {
      if (e.parentNode) e.parentNode.removeChild(e);
    });
    var old = st.querySelector('.v39arcchip');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (!sg || !archersOf(b).length) return;
    var chip = st.querySelector('.v38sgchip');
    if (!chip) return;
    if (String(chip.textContent).indexOf('궁병 ') >= 0) return;
    var ph = phaseOf(b);
    var add = '궁병 ' + (ph === '집중' ? '집중' : '엄호');
    chip.textContent = chip.textContent ? chip.textContent + ' · ' + add : add;
    chip.style.display = '';
  }

  /* 확인용: 공성 줄과 궁병 전술 */
  V39.siegeUiFacts = function () {
    var b = BT(), sg = SG(b);
    var bar = document.querySelector('.v39sgbar');
    var tiles = document.querySelectorAll('.hgrid .tile');
    var grid = document.querySelector('.hgrid');
    var rows = 0;
    try {
      if (grid && tiles.length) {
        var tops = {};
        Array.prototype.forEach.call(tiles, function (e) { tops[Math.round(e.getBoundingClientRect().top)] = 1; });
        rows = Object.keys(tops).length;
      }
    } catch (e) { }
    return {
      siege: !!sg, gateHp: sg ? sg.gateHp : 0, broken: sg ? !!sg.broken : false, regroup: sg ? !!sg.regroup : false,
      bar: !!bar, barBtns: bar ? Array.prototype.map.call(bar.querySelectorAll('.sgb'), function (e) { return e.getAttribute('data-a'); }) : [],
      tileCount: tiles.length, tileRows: rows,
      chip: (function () { var e = document.querySelector('.v38sgchip'); return e ? e.textContent : ''; })(),
      phase: phaseOf(b), archers: sg ? archersOf(b).length : 0,
      archerX: sg ? archersOf(b).map(function (a) { return a.pos ? a.pos.x + ',' + a.pos.y : ''; }) : []
    };
  };
  window.V39 = V39;
})();

/* ── v72: 꾸미기 전수 정상화 ───────────────────────────────────
   주인님 캡처 지적(2026-12-18): 가죽모자·투구가 얼굴 위에 조잡한
   도형으로 얹히고, 미리보기 무기(장검)와 실제 장비(몽둥이·도끼)가
   어긋나며, 직업 문구와 이름표가 어긋난다. 재테스트 지적: 생성
   화면에서 옛 저장이 열리고, 마을 꾸미기에서 망토·무기·장신구가
   무반응이며, 선택이 유지되지 않는다.

   원인 셋을 뿌리부터 고친다.
   ① 꾸미기 선택 버튼의 onclick 이 A('lkSet','cape'('짧은')) 꼴로
      만들어져 문법 오류였다 — 얼굴·머리·몸·옷·장비 선택이 전부
      무반응이던 이유. (look.js opts 수정과 함께 이 판이 보장한다)
   ② 미리보기 합성 그림이 투구·모자·무기·방패를 도형으로 덧그렸다.
      제대로 된 그림이 없으므로 도형 덧그림을 걷어낸다(조잡함 금지).
      망토·장신구·옷빛·피부·머리빛·키·몸집은 그대로 반영한다.
   ③ 직업 옷차림(look.weapon 등)과 실제 시작 장비가 따로 놀았다.
      검객은 몽둥이 대신 무쇠 검, 비술 계열은 나무 지팡이를 쥐고,
      꾸민 차림 표기는 실제 장비 종류와 맞춘다. 이름표에는 출신과
      직업을 함께 적어 어긋나 보이지 않게 한다.
   ④ 새로 만들기를 누르면 옛 저장 캐릭터가 아니라 새 캐릭터로
      시작하고, 만드는 동안 자동 저장이 옛 기록을 덮지 않는다.
   ⑤ 그림에 반영되지 않는 얼굴 세부 선택(얼굴형·눈·눈썹·코·입·
      수염·머리 모양)은 화면에서 걷어낸다. 그림이 준비되면 되살린다.
      고른 값은 그대로 저장돼 있어 잃지 않는다. */
(function () {
  'use strict';
  var V = window.V72 = window.V72 || {};
  V.VER = 72;
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function clone(o) { try { return JSON.parse(JSON.stringify(o || {})); } catch (e) { return {}; } }

  /* ══ 1. 시작 장비와 옷차림을 맞춘다 ═══════════════════════════ */
  /* 나무 지팡이 — 비술 계열이 처음 쥐는 것 */
  if (window.ITEMS && !ITEMS.w21) {
    ITEMS.w21 = {
      id: 'w21', name: '나무 지팡이', kind: '무기', atk: 4, price: 60, sell: 27,
      weight: 0.9, desc: '마력을 담는 나무 지팡이. 처음 쥐는 비술가의 벗.'
    };
  }
  var KIT = {
    warrior: 'w3', swordsman: 'w1', spearman: 'w4', knight: 'w4',
    archer: 'w7', hunter: 'w7', thief: 'w15', smith: 'w3', pirate: 'w20',
    mage: 'w21', priest: 'w21', healer: 'w21', shaman: 'w21', alchemist: 'w21',
    wanderer: 'w1'
  };
  if (window.START_JOB_KIT) {
    for (var kk in KIT) START_JOB_KIT[kk] = KIT[kk];
  } else {
    window.START_JOB_KIT = KIT;
  }
  V.kitOf = function (jid) { return KIT[jid] || 'w0'; };

  /* 직업 옷차림의 무기·머리도 실제 시작 장비와 같은 종류로 */
  var OUTFIT_FIX = {
    warrior: { weapon: '도끼', helm: '가죽모자' },
    swordsman: { weapon: '검', helm: '없음' },
    knight: { weapon: '창', helm: '투구' },
    priest: { weapon: '지팡이', helm: '없음' },
    wanderer: { weapon: '검', helm: '없음' }
  };
  if (window.V27_OUTFIT) {
    for (var oj in OUTFIT_FIX) {
      if (V27_OUTFIT[oj]) {
        V27_OUTFIT[oj].weapon = OUTFIT_FIX[oj].weapon;
        V27_OUTFIT[oj].helm = OUTFIT_FIX[oj].helm;
      }
    }
  }

  /* 몽둥이도 꾸미기 무기 선택지에 있어야 표기가 어긋나지 않는다 */
  if (window.LOOK_OPT && LOOK_OPT.weapon) {
    var hasClub = LOOK_OPT.weapon.some(function (x) { return x[1] === '몽둥이'; });
    if (!hasClub) LOOK_OPT.weapon.splice(LOOK_OPT.weapon.length - 1, 0, ['몽둥이', '몽둥이']);
  }

  function weaponKind(itemName) {
    var n = String(itemName || '');
    if (/도끼/.test(n)) return '도끼';
    if (/활/.test(n)) return '활';
    if (/창/.test(n)) return '창';
    if (/지팡이/.test(n)) return '지팡이';
    if (/몽둥이/.test(n)) return '몽둥이';
    if (/검|단검|곡검/.test(n)) return '검';
    return '없음';
  }
  V.weaponKind = weaponKind;

  function jobIdNow() {
    return (window.UI && UI.crJob) || (window.G && G.job && G.job.main) || 'wanderer';
  }
  /* 꾸민 차림을 직업·실제 장비와 맞춘다. 손으로 고른 값은 지킨다. */
  V.syncLook = function (jid) {
    try {
      if (!window.G || !window.lookGet) return;
      var L = lookGet();
      var o = window.jobOutfitOf ? jobOutfitOf(jid || jobIdNow()) : null;
      var touched = (window.UI && UI.lookTouched) || {};
      if (o) {
        if (!touched.cloth) L.cloth = o.cloth;
        if (!touched.clothColor) L.clothColor = o.color;
        if (!touched.helm) L.helm = o.helm;
      }
      /* 무기는 언제나 실제로 쥔 것의 종류로 — 미리보기와 장비가 어긋나지 않게 */
      var kitIt = window.ITEMS ? ITEMS[V.kitOf(jid || jobIdNow())] : null;
      var eqIt = (window.ITEMS && G.equip) ? ITEMS[G.equip.weapon] : null;
      var inCreate = window.UI && (UI.view === 'create' || UI.view === 'look') && UI.creating;
      var it = inCreate ? (kitIt || eqIt) : (eqIt || kitIt);
      if (it) L.weapon = weaponKind(it.name);
    } catch (e) { }
  };

  /* ══ 2. 도형 덧그림 걷어내기 — 투구·모자·무기·방패 ═════════════ */
  function stripped(L) {
    var c = clone(L || {});
    c.helm = '없음';
    c.weapon = '없음';
    c.shield = '없음';
    return c;
  }
  V.stripped = stripped;
  if (window.V68 && V68.paintFigure && !V68.paintFigure.__v72) {
    var _paint = V68.paintFigure;
    V68.paintFigure = function (im, L, back) {
      return _paint.call(this, im, stripped(L), back);
    };
    V68.paintFigure.__v72 = 1;
  }
  /* V68.figFor 는 안쪽 paintFigure 를 직접 부르므로, 깨끗한 그림은
     이쪽에서 따로 굽는다. */
  var FIGC = {};
  var CLASS_OF = { '평민복': 'cloth', '가죽': 'leather', '사슬': 'chain', '판금': 'plate', '비단': 'robe' };
  function armorSrcOf(L) {
    var cls = CLASS_OF[L.cloth] || 'cloth';
    try {
      var eq = (window.G && G.equip && G.equip.armor) || '';
      var job = (window.G && G.jobArmor) || '';
      if (eq && eq !== 'a0' && eq !== job && window.armorClassOf) {
        var c2 = armorClassOf();
        if (c2 && c2 !== 'cloth') cls = c2;
      }
    } catch (e) { }
    return 'img/btl/hero-' + cls + ((window.G && G.gender === 'f') ? '-f' : '') + '.png';
  }
  function humanLike() {
    try {
      var HUMANISH = { human: 1, halfelf: 1, halfblood: 1, halfling: 1, gnome: 1 };
      return !!(window.G && !G.monster && HUMANISH[G.race || 'human']);
    } catch (e) { return false; }
  }
  V.figFor = function (L) {
    try {
      L = L || (window.lookGet ? lookGet() : null);
      if (!L || !humanLike() || !window.V68) return null;
      if (window.G && G.evo && window.evoNode) {
        var n = evoNode();
        if (n && n.art) return null;
      }
      var src = armorSrcOf(L);
      var key = [src, L.skin, L.hair, L.cloth, L.clothColor, L.height, L.build, L.cape, L.capeColor, L.jewelry].join('|');
      if (FIGC[key]) return FIGC[key];
      var im = V68.image ? V68.image(src) : null;
      if (!im || im === 'loading' || im === 'bad') {
        if (V68.preload) V68.preload(src);
        return null;
      }
      var cv = V68.paintFigure(im, L);
      if (!cv) return null;
      var url = cv.toDataURL('image/png');
      if (Object.keys(FIGC).length > 24) FIGC = {};
      FIGC[key] = url;
      return url;
    } catch (e) { return null; }
  };
  var _heroFig = window.heroFigUrl;
  window.heroFigUrl = function () {
    try {
      var u = V.figFor();
      if (u) return u;
    } catch (e) { }
    return _heroFig ? _heroFig.apply(this, arguments) : 'img/btl/hero.png';
  };

  /* ══ 3. 새로 만들기는 새 캐릭터로, 만드는 동안 자동 저장 보호 ═══ */
  var _autoSave = window.autoSave;
  if (_autoSave && !_autoSave.__v72) {
    window.autoSave = function () {
      if (window.UI && UI.creating) return;
      return _autoSave.apply(this, arguments);
    };
    window.autoSave.__v72 = 1;
  }
  if (window.ACT && ACT.titleNew && !ACT.titleNew.__v72) {
    var _titleNew = ACT.titleNew;
    ACT.titleNew = function () {
      try {
        /* 옛 저장 캐릭터가 생성 화면에 열리지 않게 새 몸으로 시작한다.
           옛 기록은 저장 자리에 그대로 남아 있다. */
        if (window.freshState) G = freshState('용', 1);
        UI.creating = 1;
        UI.crJob = null; UI.crRace = 'human'; UI.crGroup = '인간';
        UI.crTyping = null; UI.startBg = ''; UI.newPath = null;
        UI.lookTouched = {};
        if (window.lookGet) lookGet();
      } catch (e) { }
      return _titleNew.apply(this, arguments);
    };
    ACT.titleNew.__v72 = 1;
  }
  ['startPick', 'v70PickBg'].forEach(function (k) {
    if (!window.ACT || !ACT[k] || ACT[k].__v72) return;
    var o = ACT[k];
    ACT[k] = function () {
      UI.creating = 1;
      var r = o.apply(this, arguments);
      try { if (!UI.newPath) UI.newPath = 'wander'; } catch (e) { }
      return r;
    };
    ACT[k].__v72 = 1;
  });
  /* 생성 화면에서 꾸미기로 들어가면 돌아올 길이 있어야 한다 */
  var _go = window.go;
  if (_go && !_go.__v72) {
    window.go = function (view) {
      try {
        if (view === 'look' && window.UI && UI.view === 'create') {
          UI.creating = 1;
          if (!UI.newPath) UI.newPath = 'wander';
        }
      } catch (e) { }
      return _go.apply(this, arguments);
    };
    window.go.__v72 = 1;
  }

  /* 손으로 고른 꾸미기 값을 기억한다 — 직업 변경·시작 때 덮지 않게 */
  ['lkSet', 'lkSkin', 'lkHair', 'lkCloth', 'lkCape'].forEach(function (k) {
    if (!window.ACT || !ACT[k] || ACT[k].__v72) return;
    var o = ACT[k];
    ACT[k] = function (a, b) {
      try {
        UI.lookTouched = UI.lookTouched || {};
        if (k === 'lkSet') UI.lookTouched[a] = 1;
        else if (k === 'lkSkin') UI.lookTouched.skin = 1;
        else if (k === 'lkHair') UI.lookTouched.hair = 1;
        else if (k === 'lkCloth') UI.lookTouched.clothColor = 1;
        else if (k === 'lkCape') UI.lookTouched.capeColor = 1;
      } catch (e) { }
      return o.apply(this, arguments);
    };
    ACT[k].__v72 = 1;
  });

  /* 직업을 고르면 옷차림을 그 직업·시작 장비와 맞춘다 */
  ['crJob', 'sfPickJob'].forEach(function (k) {
    if (!window.ACT || !ACT[k] || ACT[k].__v72) return;
    var o = ACT[k];
    ACT[k] = function (jid) {
      var r = o.apply(this, arguments);
      try { V.syncLook(jid || jobIdNow()); if (window.render) render(); } catch (e) { }
      return r;
    };
    ACT[k].__v72 = 1;
  });

  /* 시작할 때: 손으로 고른 모습은 지키고, 무기만 실제 장비와 맞춘다 */
  if (window.ACT && ACT.crStart && !ACT.crStart.__v72) {
    var _crStart = ACT.crStart;
    ACT.crStart = function () {
      var savedLook = null, touched = {};
      try {
        if (window.G && G.look) savedLook = clone(G.look);
        touched = clone((window.UI && UI.lookTouched) || {});
      } catch (e) { }
      UI.creating = 0;
      var r = _crStart.apply(this, arguments);
      try {
        if (window.G && savedLook) {
          var keep = G.look || {};
          G.look = savedLook;
          /* 직업이 걸쳐 준 옷·머리는 손대지 않았을 때만 따른다 */
          if (!touched.cloth && keep.cloth) G.look.cloth = keep.cloth;
          if (!touched.clothColor && keep.clothColor) G.look.clothColor = keep.clothColor;
          if (!touched.helm && keep.helm) G.look.helm = keep.helm;
          var eqIt = (window.ITEMS && G.equip) ? ITEMS[G.equip.weapon] : null;
          if (eqIt) G.look.weapon = weaponKind(eqIt.name);
          if (window.autoSave) autoSave();
          if (window.render) render();
        }
      } catch (e) { }
      return r;
    };
    ACT.crStart.__v72 = 1;
  }

  /* ══ 4. 화면 다듬기 — 이름표·직업 문구·반영 안 되는 선택 걷어내기 ═ */
  var HIDE_SECT = { '얼굴형': 1, '눈': 1, '눈썹': 1, '코': 1, '입': 1, '수염': 1, '머리 모양': 1 };
  function bgName() {
    try {
      var list = window.START_BG || [];
      var id = (window.UI && UI.startBg) || (window.G && G.startBg) || '';
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
      if (window.G && G.startBgName) return G.startBgName;
    } catch (e) { }
    return '';
  }
  function raceName() {
    try {
      var id = (window.UI && UI.crRace) || (window.G && G.race) || 'human';
      var r = window.raceById ? raceById(id) : null;
      return r ? r.name : ((window.G && G.raceName) || '인간');
    } catch (e) { return '인간'; }
  }
  V.fixScreen = function () {
    try {
      var sc = document.getElementById('screen');
      if (!sc || !window.UI) return;
      var v = UI.view;
      if (v !== 'create' && v !== 'look' && v !== 'hero') return;
      /* 미리보기 그림을 깨끗한 합성 그림으로 */
      var u = V.figFor();
      if (u) {
        var im = sc.querySelector('#crFig') || sc.querySelector('.heroart img');
        if (im && im.getAttribute('src') !== u) im.src = u;
      }
      if (v === 'create') {
        var jid = jobIdNow();
        var job = (window.JOBS && JOBS[jid]) ? JOBS[jid].name : '';
        var sub = sc.querySelector('.crpname i');
        if (sub) {
          var bits = [];
          if (bgName()) bits.push(bgName());
          if (job) bits.push(job);
          bits.push(raceName());
          bits.push(window.G && G.gender === 'f' ? '여성' : '남성');
          var want = bits.join(' · ');
          if (sub.textContent !== want) sub.textContent = want;
        }
        var line = sc.querySelector('.v27jobline');
        if (line && job) {
          var wantLine = '직업 그림 · ' + job + '의 옷차림이 들판과 전투에 그대로 나타난다';
          if (line.textContent !== wantLine) line.textContent = wantLine;
        }
        /* 꾸민 차림 줄의 무기도 실제 시작 장비와 맞춘다 */
        V.syncLook(jid);
        var wear = sc.querySelector('#crWear');
        if (wear && window.lookGet && window.LOOK_OPT) {
          var L = lookGet();
          function nm(arr, val) { var x = arr.filter(function (a) { return a[1] === val; })[0]; return x ? x[0] : ''; }
          var lineTxt = nm(LOOK_OPT.cloth, L.cloth) + ' · ' + (window.colorName ? colorName(L.clothColor) : '') + '빛 · ' +
            nm(LOOK_OPT.weapon, L.weapon) + ' · ' + nm(LOOK_OPT.helm, L.helm) +
            (L.cape && L.cape !== '없음' ? ' · ' + L.cape + ' 망토' : '');
          var kitIt = window.ITEMS ? ITEMS[V.kitOf(jid)] : null;
          var o = window.jobOutfitOf ? jobOutfitOf(jid) : null;
          var html = '<b>꾸민 차림 · ' + es(lineTxt) + '</b>' +
            '<i>지금 장비 · ' + es(kitIt ? kitIt.name : '') + (o ? ' · ' + es(o.name) : '') + '</i>';
          if (wear.innerHTML !== html) wear.innerHTML = html;
        }
      }
      if (v === 'look') {
        /* 그림에 반영되지 않는 얼굴 세부 선택은 걷어낸다 */
        Array.prototype.forEach.call(sc.querySelectorAll('.sechead'), function (h) {
          var t = (h.textContent || '').trim();
          if (HIDE_SECT[t]) {
            h.style.display = 'none';
            var nx = h.nextElementSibling;
            if (nx) nx.style.display = 'none';
          }
        });
        Array.prototype.forEach.call(sc.querySelectorAll('.tabrow .pill'), function (p) {
          if ((p.textContent || '').trim() === '얼굴') p.textContent = '피부';
        });
      }
    } catch (e) { }
  };
  var _render = window.render;
  if (_render && !_render.__v72) {
    window.render = function () {
      var r = _render.apply(this, arguments);
      try { V.fixScreen(); } catch (e) { }
      return r;
    };
    window.render.__v72 = 1;
  }

  V.facts = function () {
    var L = window.lookGet ? lookGet() : null;
    return {
      ver: 72,
      job: jobIdNow(),
      kit: V.kitOf(jobIdNow()),
      kitName: (window.ITEMS && ITEMS[V.kitOf(jobIdNow())]) ? ITEMS[V.kitOf(jobIdNow())].name : '',
      lookWeapon: L ? L.weapon : '',
      lookHelm: L ? L.helm : '',
      creating: !!(window.UI && UI.creating),
      fig: !!V.figFor()
    };
  };
})();

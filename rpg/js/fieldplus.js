/* ── 들판·마을의 곁가지: 달리기 · 야영 단추 · 사체 · 낚시 횟수 ──────
   · 달리기: 켜면 걸음이 빨라지고 동작·먼지도 빨라지지만 기력이
     훨씬 빨리 준다. 기력이 바닥나면 제 발로 걷기로 돌아선다.
   · 사체: 쓰러뜨린 짐승·몬스터가 그 자리에 남아, 가죽을 벗기고
     고기를 얻고 주머니를 뒤질 수 있다.
   · 낚시: 하루 여섯 번까지만. 자고 날이 바뀌면 다시 찬다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }

  /* ══ 달리기 ════════════════════════════════ */
  window.RUN = { on: false };
  window.RUNON = function () { return !!window.RUN.on; };
  window.RUNOFF = function () { window.RUN.on = false; try { paintFab(); } catch (e) { } };
  ACT.runToggle = function () {
    if (!G) return;
    if (!window.RUN.on) {
      if (window.vigorSpent && vigorSpent()) { toast('너무 지쳐 달릴 수 없다 · 먼저 쉬어야 한다'); return; }
      window.RUN.on = true;
      toast('달린다 · 기력이 빨리 준다');
      try { sfx('run'); } catch (e) { }
    } else {
      window.RUN.on = false;
      toast('걷는다');
    }
    paintFab();
  };

  /* ══ 들판·마을에 뜨는 단추 ═══════════════════ */
  var FIELDS = { hunt: 1, region: 1, village: 1, inside: 1, mine: 1, journey: 1, townfield: 1 };
  function fieldNow() { return !!(UI.view && (FIELDS[UI.view] || (window.ISO && UI.view === 'village'))); }
  function paintFab() {
    var old = document.getElementById('runfab');
    if (!fieldNow()) { if (old) old.parentNode.removeChild(old); return; }
    var el = old;
    var stage = document.getElementById('isoStage');
    if (!el) { el = document.createElement('div'); el.id = 'runfab'; el.className = 'runfab'; }
    if (stage) {
      if (el.parentNode !== stage) { el.className = 'runfab instage'; stage.appendChild(el); }
    } else {
      /* 입체 무대가 없는 카드 화면(마을·지역 등)에서는 화면 흐름 안에 세운다 —
         떠 있으면 「마을의 하루」 카드의 주점·치유 단추를 가린다 */
      el.className = 'runfab docked';
      var sc = document.getElementById('screen');
      var anchor = null;
      try { anchor = sc ? (sc.querySelector('[data-fabdock]') || sc.querySelector('.card')) : null; } catch (e) { }
      if (anchor && anchor.parentNode) {
        if (el.previousSibling !== anchor) anchor.parentNode.insertBefore(el, anchor.nextSibling);
      } else if (sc && el.parentNode !== sc) { sc.appendChild(el); }
      else if (!sc && el.parentNode !== document.body) { document.body.appendChild(el); }
    }
    var on = window.RUN.on, v = window.vigorOf ? vigorOf() : { energy: 100 };
    el.innerHTML = '<button class="' + (on ? 'on' : '') + '" onclick="ACT.runToggle()">' +
      (on ? '달리는 중' : '달리기') + '<i>기력 ' + Math.round(v.energy) + '</i></button>' +
      '<button onclick="A(\'campOpen\')">야영하기</button>';
  }
  var NOMAP = { tent: 1, trainhall: 1, evolve: 1, startpick: 1, sfbody: 1, start: 1, create: 1, look: 1 };
  var _r = render;
  render = function () {
    _r();
    try { paintFab(); } catch (e) { }
    try { document.documentElement.classList.toggle('nomap', !!NOMAP[UI.view]); } catch (e) { }
  };

  /* ══ 사체: 가죽 · 고기 · 뒤지기 ══════════════ */
  function corpses() {
    if (!G.corpses) G.corpses = {};
    if (!G.corpses[G.place]) G.corpses[G.place] = [];
    return G.corpses[G.place];
  }
  window.corpseList = function () { return corpses(); };
  window.corpseAdd = function (monId, x, y) {
    var m = (window.MON && MON[monId]) || null;
    var arr = corpses();
    if (arr.length >= 6) arr.shift();
    arr.push({ id: 'c' + Date.now().toString(36), mon: monId, name: m ? m.name : '짐승', x: x, y: y, day: G.day, taken: {} });
    var c = arr[arr.length - 1];
    /* 이미 들판이 떠 있으면 그 자리에 바로 세운다 (다시 열 때까지 기다리지 않는다) */
    try {
      var sc = (window.ISO && ISO.scene) ? ISO.scene() : null;
      if (sc && sc.items && UI.view === 'hunt') {
        var it = null;
        corpseItems().forEach(function (x2) { if (x2.corpse === c) it = x2; });
        if (it) sc.items.push(it);
      }
    } catch (e) { }
    return c;
  };
  window.corpseItems = function () {
    /* 들판에 세울 사체 그림: 가까운 짐승 그림을 눕혀 둔다 */
    return corpses().map(function (c) {
      var m = (window.MON && MON[c.mon]) || null;
      var art = m ? (window.figUrl ? window.figUrl(m.art) : 'img/btl/wolf.png') : 'img/btl/wolf.png';
      return {
        key: 'corpse|' + c.id, kind: 'corpse', corpse: c, src: art, x: c.x, y: c.y, h: 0.75,
        rot: 1.45, alpha: 0.95, dir: 1, stand: 1.0, shadow: 0.3,
        label: c.name + ' 사체', sub: '가죽·고기·주머니', tone: '#d8c9a8', mini: false, miniCol: 'rgba(150,60,50,.8)'
      };
    });
  };
  function corpseOf(key) { var arr = corpses(); for (var i = 0; i < arr.length; i++) if ('corpse|' + arr[i].id === key) return arr[i]; return null; }
  window.corpseOpen = function (it) {
    var c = it && it.corpse ? it.corpse : (it && it.key ? corpseOf(it.key) : null);
    if (!c) return;
    var m = (window.MON && MON[c.mon]) || {};
    var skinDone = c.taken.skin, meatDone = c.taken.meat, searchDone = c.taken.search;
    var body = '<h3>' + es(c.name) + ' 사체</h3>' +
      '<p class="lead">' + es(m.desc || '숨이 멎은 몸이 땅에 남아 있다.') + '</p>' +
      '<div class="small">쓰러진 지 ' + Math.max(0, (G.day - c.day)) + '일 · 사냥 솜씨 ' + (window.skillVal ? skillVal('hunt') : 0) + '</div>' +
      '<div class="grid2 mt10">' +
      '<button class="btn ' + (skinDone ? 'ghost' : 'gold') + '" onclick="ACT.corpseAct(\'' + c.id + '\',\'skin\')">가죽 벗기기' + (skinDone ? ' · 마침' : '') + '</button>' +
      '<button class="btn ' + (meatDone ? 'ghost' : 'gold') + '" onclick="ACT.corpseAct(\'' + c.id + '\',\'meat\')">고기 얻기' + (meatDone ? ' · 마침' : '') + '</button>' +
      '<button class="btn ' + (searchDone ? 'ghost' : '') + '" onclick="ACT.corpseAct(\'' + c.id + '\',\'search\')">사체 뒤지기' + (searchDone ? ' · 마침' : '') + '</button>' +
      '<button class="btn ghost" onclick="ACT.corpseAct(\'' + c.id + '\',\'leave\')">그냥 둔다</button>' +
      '</div><div class="small mt8">손이 익을수록 더 많이 얻는다. 사체는 사흘이 지나면 사라진다.</div>';
    modal(body);
  };
  ACT.corpseAct = function (cid, what) {
    var arr = corpses(), c = null;
    arr.forEach(function (x) { if (x.id === cid) c = x; });
    if (!c) { closeModal(); return; }
    var m = (window.MON && MON[c.mon]) || { lv: 3 };
    var lv = m.lv || 3;
    var mastery = window.skillVal ? skillVal('hunt') : 0;
    if (what === 'leave') { closeModal(); toast('사체를 그냥 두었다'); return; }
    if (c.taken[what]) { toast('이미 마쳤다'); return; }
    if (what === 'skin') {
      var okS = Math.random() < cl(0.55 + mastery * 0.006 + lv * 0.01, 0.2, 0.95);
      if (!okS) { toast('가죽이 찢어졌다 · 손이 미끄러졌다'); c.taken.skin = 1; }
      else {
        var pelt = /곰|늑대|여우|사슴|멧돼지|토끼|수인|곰/.test(c.name) ? 'fur' : 'leather';
        if (!ITEMS[pelt]) pelt = 'leather';
        var n = 1 + Math.floor(Math.random() * (1 + Math.floor(lv / 6)));
        addItem(pelt, n);
        toast(itemName(pelt) + ' ' + n + '을(를) 벗겼다 · 사냥 솜씨가 늘었다');
        c.taken.skin = 1;
      }
      try { if (window.sfx) sfx('slash'); } catch (e) { }
      try { if (window.masteryUp) masteryUp('hunt'); } catch (e) { }
    } else if (what === 'meat') {
      var nm = 1 + Math.floor(Math.random() * (2 + Math.floor(lv / 4)));
      if (ITEMS.meat) addItem('meat', nm);
      toast('고기 ' + nm + '덩이를 발라냈다');
      c.taken.meat = 1;
      try { if (window.sfx) sfx('ui'); } catch (e) { }
      try { if (window.masteryUp) masteryUp('cook'); } catch (e) { }
    } else if (what === 'search') {
      var got = [];
      var g2 = Math.round(lv * (1.5 + Math.random() * 2.4));
      if (g2 > 0) { gold(g2); got.push('금화 ' + g2); }
      var drops = (m.drops || []).filter(function (d) { return ITEMS[d[0]] && Math.random() * 100 < (d[2] || 50); });
      drops.slice(0, 2).forEach(function (d) { addItem(d[0], 1 + Math.floor(Math.random() * 2)); got.push(itemName(d[0])); });
      if (!got.length) got.push('아무것도 나오지 않았다');
      toast('사체를 뒤졌다 · ' + got.join(' · '));
      c.taken.search = 1;
      try { if (window.sfx) sfx('coin'); } catch (e) { }
      try { if (window.masteryUp) masteryUp('gather'); } catch (e) { }
    }
    /* 다 챙긴 사체는 사라진다 */
    if (c.taken.skin && c.taken.meat && c.taken.search) {
      var i = arr.indexOf(c); if (i >= 0) arr.splice(i, 1);
      toast('사체를 다 챙겼다');
    }
    closeModal();
    try { if (window.autoSave) autoSave(); } catch (e) { }
    render();
  };
  /* 사흘 지난 사체는 치운다 */
  var _day0 = null;
  setInterval(function () {
    if (!G || !G.corpses) return;
    if (_day0 === G.day) return;
    _day0 = G.day;
    Object.keys(G.corpses).forEach(function (p) {
      G.corpses[p] = (G.corpses[p] || []).filter(function (c) { return G.day - c.day < 3; });
    });
  }, 3500);

  /* 전투에서 이기면 그 자리에 사체를 남긴다 */
  if (window.ACT && ACT.bEnd) {
    var _end = ACT.bEnd;
    ACT.bEnd = function () {
      var B = UI.battle;
      var foe = B && B.foe ? B.foe.id : '';
      var back = B && B.back;
      var won = !!(G && G.hp > 0 && (!window.aliveFoes || !aliveFoes().length));
      /* 들판에서 싸웠으면 그 자리에 사체를 남긴다 (전투 화면에서는 view가 'battle'이다) */
      var inField = (back === 'hunt' || UI.view === 'hunt');
      var place = G ? G.place : '';
      var r = _end.apply(this, arguments);
      if (won && foe && inField && MON[foe]) {
        try {
          var sc0 = (window.ISO && ISO.scene && UI.view === 'hunt') ? ISO.scene() : null;
          var p = (sc0 && sc0.party) ? { x: sc0.party.x, y: sc0.party.y } : ((UI.hfPos && UI.hfPos['hf|' + place]) || null);
          var x = p ? p.x + (Math.random() - .5) * 1.6 : 20, y = p ? p.y + (Math.random() - .5) * 1.6 : 20;
          corpseAdd(foe, x, y);
          toast('쓰러진 ' + (MON[foe].name || '짐승') + '이(가) 그 자리에 남았다 · 짚으면 벗기고 뒤질 수 있다');
        } catch (e) { }
      }
      return r;
    };
  }

  /* 들판을 열 때 남아 있는 사체를 함께 세운다 */
  if (window.ISO && ISO.mount) {
    var _im = ISO.mount;
    ISO.mount = function (o) {
      var oldItem = o && o.onItem;
      if (o) o.onItem = function (it) {
        try {
          if (it && it.kind === 'corpse') { window.corpseOpen(it); return; }
        } catch (e) { }
        if (oldItem) return oldItem.apply(this, arguments);
      };
      var sc = _im.call(ISO, o);
      try {
        if (o && (o.mode === 'field') && window.corpseItems) {
          corpseItems().forEach(function (it) { sc.items.push(it); });
        }
      } catch (e) { }
      return sc;
    };
  }

  /* ══ 낚시 하루 횟수 ═══════════════════════ */
  var FISH_MAX = 6;
  function fishDay() {
    if (!G.fishDay || G.fishDay.day !== G.day) G.fishDay = { day: G.day, n: 0 };
    return G.fishDay;
  }
  window.fishLeft = function () { return Math.max(0, FISH_MAX - fishDay().n); };
  if (window.fishCast) {
    var _cast = fishCast;
    fishCast = function (where) {
      var d = fishDay();
      if (d.n >= FISH_MAX) return { ok: false, msg: '오늘은 낚시를 다 했다 · ' + FISH_MAX + '번 · 자고 나면 다시 찬다' };
      var r = _cast(where);
      if (r && r.ok) { d.n++; try { if (window.sfx) sfx('splash'); } catch (e) { } }
      return r;
    };
  }
  if (window.fishReact) {
    var _react = fishReact;
    fishReact = function (a) {
      var r = _react(a);
      if (r && r.ok && /잡았다/.test(r.msg || '')) { try { if (window.sfx) sfx('splash'); } catch (e) { } }
      return r;
    };
  }
  /* 낚시 화면 위에 남은 횟수를 또렷이 적는다 */
  ['fish', 'fish2'].forEach(function (vn) {
    var old = VIEWS[vn];
    if (!old) return;
    VIEWS[vn] = function (sc) {
      old(sc);
      var d = fishDay();
      var box = document.createElement('div');
      box.className = 'pad';
      box.style.paddingTop = '0';
      box.innerHTML = '<div class="card"><div class="row between"><b>오늘 남은 낚시</b><span class="pill ' + (fishLeft() ? 'gold' : 'hot') + '">' + fishLeft() + ' / ' + FISH_MAX + '번</span></div>' +
        '<div class="small mt4">하루 ' + FISH_MAX + '번까지만 낚을 수 있다. 자고 날이 바뀌면 다시 찬다.</div></div>';
      sc.insertBefore(box, sc.firstChild);
    };
  });

  /* ══ 야영: 들판·길 어디서나 ═══════════════ */
  ACT.campOpen = function () {
    if (!G) return;
    if (UI.view === 'battle' || UI.view === 'title' || UI.view === 'start' || UI.view === 'create') { toast('지금은 칠 수 없다'); return; }
    go('tent');
  };
  ACT.campClose = function () { toast('야영을 걷고 길을 나선다'); if (UI.campBack) { var b = UI.campBack; UI.campBack = null; go(b); } else go('region'); };

  /* ══ 문·금화 소리 ═════════════════════════ */
  if (window.ACT && ACT.buy) {
    var _buy = ACT.buy;
    ACT.buy = function (id) { var r = _buy.apply(this, arguments); try { sfx('coin'); } catch (e) { } return r; };
  }
  if (window.ACT && ACT.sell) {
    var _sell = ACT.sell;
    ACT.sell = function (id) { var r = _sell.apply(this, arguments); try { sfx('coin'); } catch (e) { } return r; };
  }
})();

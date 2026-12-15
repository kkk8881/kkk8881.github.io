/* ── v46: 단추 겹침 · 영지 재료 투입 · 초반 다듬기 · 방어구 관통 ────
   ① 마을·지역 카드 화면에서 떠 있던 「달리기·야영하기」 단추가 카드의
      단추를 가리지 않게, 무대가 없는 화면에서는 화면 흐름 안에 세운다.
   ② 영지 다스리기와 잿불 골짜기 화면에 「가방의 재료를 넣는 창」을 붙여
      쇠·목재·곡식·가죽·보석이 실제로 시설과 병력이 되게 한다.
   ③ 처음 삼십 분: 펼친 상태를 기록에 남기고, 첫 구간에는 영지 사건이
      저절로 열리지 않게 하고, 길라잡이 띠를 순환의 띠 안으로 옮긴다.
   ④ 명품 방어구의 결이 적의 방어구 관통(우두머리 강타)까지 덜어 낸다. */
(function () {
  'use strict';
  function D() { return window.V46D || {}; }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  function J(n, k) { try { if (window.V43 && V43.josa) return V43.josa(n, k); } catch (e) { } try { if (window.josa) return josa(n, k); } catch (e) { } return n; }
  var V46 = window.V46 = window.V46 || {};
  V46.quiet = 0;
  V46.VER = 46;

  /* ══ 1. 어디에 넣는가 — 다스리는 땅, 없으면 잿불 골짜기 ══════ */
  function towns() {
    try { if (window.V35R && V35R.mine) return V35R.mine() || []; } catch (e) { }
    return [];
  }
  function townPick() {
    var l = towns(); if (!l.length) return null;
    var want = (window.UI && UI.v35Town) || '';
    for (var i = 0; i < l.length; i++) if (l[i].id === want) return l[i];
    return l[0];
  }
  V46.target = function (prefer) {
    var v = prefer || (window.UI && UI.view) || '';
    var c = null;
    try { if (G && G.city && G.city.founded) c = G.city; } catch (e) { }
    var t = townPick();
    /* 잿불 골짜기 화면에서는 성을, 영지 다스리기에서는 다스리는 땅을 먼저 본다 */
    if (v === 'city' && c) return { kind: 'city', key: 'city', rec: c, name: '잿불 골짜기' };
    if (t) return { kind: 'town', key: t.id, rec: t.rec, name: (t.city && t.city.name) || '내 땅', city: t.city };
    if (c) return { kind: 'city', key: 'city', rec: c, name: '잿불 골짜기' };
    return null;
  };
  function slot(id) {
    var L = D().PUT || [];
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
    return null;
  }

  /* ══ 2. 가방에서 그 결의 재료를 센다 · 값싼 것부터 꺼낸다 ════ */
  function groupIds(g) { return ((D().GROUPS || {})[g] || {}).ids || []; }
  V46.have = function (g) {
    var n = 0, ids = groupIds(g);
    try { ids.forEach(function (id) { n += (G.bag[id] || 0); }); } catch (e) { }
    return n;
  };
  V46.haveDetail = function (g) {
    var out = [], ids = groupIds(g);
    try {
      ids.forEach(function (id) {
        var c = G.bag[id] || 0;
        if (c > 0 && window.ITEMS && ITEMS[id]) out.push({ id: id, n: c, name: ITEMS[id].name, price: ITEMS[id].price || 0 });
      });
    } catch (e) { }
    out.sort(function (a, b) { return a.price - b.price; });
    return out;
  };
  V46.take = function (g, n) {
    var left = n, list = V46.haveDetail(g);
    list.forEach(function (x) {
      if (left <= 0) return;
      var take = Math.min(x.n, left);
      try {
        G.bag[x.id] = (G.bag[x.id] || 0) - take;
        if (G.bag[x.id] <= 0) delete G.bag[x.id];
      } catch (e) { }
      left -= take;
    });
    return n - left;
  };

  /* ══ 3. 몇 단계인가 · 얼마가 드는가 ═════════════════════════ */
  function putBox() {
    if (!G.v46) G.v46 = {};
    if (!G.v46.put) G.v46.put = {};
    if (!G.v46.log) G.v46.log = [];
    return G.v46;
  }
  V46.levels = function () {
    var t = V46.target();
    try { var b = putBox(); if (!t) return {}; if (!b.put[t.key]) b.put[t.key] = {}; return b.put[t.key]; } catch (e) { return {}; }
  };
  V46.lev = function (id) {
    var o = V46.levels();
    return id ? (o[id] || 0) : o;
  };
  V46.need = function (id) {
    var s = slot(id); if (!s) return {};
    var lv = V46.lev(id), k = 1 + (D().GROW || .5) * lv, out = {};
    for (var g in s.need) out[g] = Math.ceil(s.need[g] * k);
    return out;
  };
  V46.needText = function (id) {
    var need = V46.need(id), out = [];
    for (var g in need) out.push(((D().GROUPS || {})[g] || {}).n + ' ' + need[g]);
    return out.join(' · ');
  };
  V46.can = function (id) {
    var need = V46.need(id), lack = [], ok = true, lackN = 0;
    for (var g in need) {
      var have = V46.have(g);
      if (have < need[g]) { ok = false; lackN += need[g] - have; lack.push({ g: g, n: need[g] - have, name: ((D().GROUPS || {})[g] || {}).n }); }
    }
    var msg = !lack.length ? '' : lack.map(function (x) { return x.name + ' ' + x.n; }).join(' · ') + ' 모자란다';
    return { ok: ok, lack: lack, lackN: lackN, msg: msg };
  };
  /* 지금 가진 재료로 가장 먼저 올릴 수 있는 것 하나 (없으면 가장 가까운 것) */
  V46.plan = function () {
    if (!V46.target()) return null;
    var L = D().PUT || [], best = null;
    L.forEach(function (s) {
      var c = V46.can(s.id);
      var o = { id: s.id, n: s.n, need: V46.need(s.id), needText: V46.needText(s.id), lackN: c.lackN, ready: c.ok, lack: c.lack };
      if (!best) best = o;
      else if (o.ready && !best.ready) best = o;
      else if (o.ready === best.ready && o.lackN < best.lackN) best = o;
    });
    return best;
  };

  /* ══ 4. 넣는다 — 실제로 가방에서 빠지고 영지가 오른다 ════════ */
  function effText(id, t) {
    var s = slot(id); if (!s) return '';
    return t && t.kind === 'city' ? (s.effCity || s.eff || '') : (s.eff || '');
  }
  V46.effText = effText;
  function applyPut(id, t) {
    var c = t.rec;
    if (t.kind === 'town') {
      if (id === 'forge') {
        c.train = cl((c.train || 0) + 3, 0, 100);
        try { if (G.city && G.city.founded) G.city.tech = (G.city.tech || 0) + 2; } catch (e) { }
      } else if (id === 'wall') {
        c.wall = cl((c.wall || 0) + 5, 0, 100);
      } else if (id === 'farm') {
        c.farm = cl((c.farm || 0) + 5, 0, 100);
        try { if (G.city && G.city.founded) G.city.res.food = (G.city.res.food || 0) + 20; } catch (e) { }
      } else if (id === 'trade') {
        c.trade = cl((c.trade || 0) + 5, 0, 100);
        c.mood = cl((c.mood || 50) + 1, 0, 100);
      } else if (id === 'troops') {
        if (!c.troops) c.troops = { foot: 0, bow: 0, horse: 0 };
        var cap = 0;
        try { cap = window.V35R && V35R.capOf ? V35R.capOf(c) : 0; } catch (e) { }
        var men = (c.troops.foot || 0) + (c.troops.bow || 0) + (c.troops.horse || 0);
        var add = cap ? Math.max(0, Math.min(5, cap - men)) : 5;
        c.troops.foot = (c.troops.foot || 0) + add;
        return add < 5 ? '병력 상한이 차 ' + add + '명만 들어왔다' : '보병 5명이 들어왔다';
      }
      return effText(id, t);
    }
    /* 잿불 골짜기 (G.city) */
    var b = c.buildings || (c.buildings = {});
    if (id === 'forge') {
      b.forge = Math.min(4, (b.forge || 0) + 1);
      c.tech = (c.tech || 0) + 3;
      return '대장간 ' + b.forge + '단계 · 기술 ' + Math.round(c.tech) + ' · 병기 전투력이 올랐다';
    }
    if (id === 'wall') {
      b.wall = Math.min(5, (b.wall || 0) + 1);
      return '성벽 ' + b.wall + '단계 · 성의 방어가 ' + (window.cityDefense ? cityDefense() : 0) + '로 올랐다';
    }
    if (id === 'farm') {
      b.farm = Math.min(5, (b.farm || 0) + 1);
      c.res.food = (c.res.food || 0) + 20;
      return '농장 ' + b.farm + '단계 · 식량 ' + Math.round(c.res.food);
    }
    if (id === 'trade') {
      b.market = Math.min(5, (b.market || 0) + 1);
      c.mood = cl((c.mood || 60) + 2, 0, 100);
      return '시장 ' + b.market + '단계 · 민심 ' + Math.round(c.mood);
    }
    if (id === 'troops') {
      if (!c.troops) c.troops = { foot: 0, bow: 0, horse: 0, mage: 0 };
      var cap2 = 10 + (b.barracks || 0) * 15;
      var men2 = ['foot', 'bow', 'horse', 'mage'].reduce(function (a, k) { return a + (c.troops[k] || 0); }, 0);
      var add2 = Math.max(0, Math.min(5, cap2 - men2));
      c.troops.foot = (c.troops.foot || 0) + add2;
      return add2 < 5 ? '병영 상한이 차 ' + add2 + '명만 들어왔다' : '보병 5명이 들어왔다';
    }
    return effText(id, t);
  }
  ACT.v46Put = function (id) {
    var s = slot(id); if (!s) return;
    var t = V46.target();
    if (!t) { toast('먼저 다스릴 땅을 맡아야 한다'); return; }
    var c = V46.can(id);
    if (!c.ok) { toast(c.msg); return; }
    var need = V46.need(id), took = [];
    for (var g in need) {
      var got = V46.take(g, need[g]);
      took.push(((D().GROUPS || {})[g] || {}).n + ' ' + got);
    }
    var box = putBox();
    if (!box.put[t.key]) box.put[t.key] = {};
    box.put[t.key][id] = (box.put[t.key][id] || 0) + 1;
    var res = '';
    try { res = applyPut(id, t); } catch (e) { res = effText(id, t); }
    try {
      box.log.unshift({ d: (G.day || 1), id: id, n: s.n, s: took.join(' · '), t: t.name });
      if (box.log.length > 30) box.log.length = 30;
    } catch (e) { }
    try { if (window.V41 && V41.log) V41.log('영지 · ' + s.n + '에 ' + took.join(' · ') + '을 넣었다'); } catch (e) { }
    try { if (window.sfx) sfx('coin'); } catch (e) { }
    try { if (window.autoSave) autoSave(); } catch (e) { }
    try { closeModal(); } catch (e) { }
    toast(s.n + '에 ' + took.join(' · ') + '을 넣었다 · ' + res);
    render();
  };

  /* ══ 5. 넣는 창 (한 시설만 펼친 확인 창) ════════════════════ */
  function rowView(g, need, have) {
    var G0 = (D().GROUPS || {})[g] || {};
    var ok = have >= need;
    return '<div class="v46drow ' + (ok ? 'ok' : 'lack') + '"><span>' + es(G0.n) + '</span>' +
      '<b>' + need + '</b><i>가진 것 ' + have + '</i></div>';
  }
  V46.dlg = function (id) {
    var s = slot(id); if (!s) return '';
    var t = V46.target();
    if (!t) {
      return '<h3>' + es(s.n) + '에 재료를 넣는다</h3><p class="lead">아직 다스리는 땅이 없다. 땅을 맡아야 재료를 넣을 곳이 생긴다.</p>' +
        '<button class="btn gold wide mt10" onclick="closeModal();go(\'realmrule\')">영지 다스리기로 간다</button>';
    }
    var need = V46.need(id), rows = '';
    for (var g in need) rows += rowView(g, need[g], V46.have(g));
    var lv = V46.lev(id), c = V46.can(id);
    var h = '<h3>' + es(s.n) + '에 재료를 넣는다</h3>' +
      '<p class="lead">' + es(s.d) + '</p>' +
      '<div class="small">' + es(t.name) + ' · 지금 ' + lv + '단계 → ' + (lv + 1) + '단계</div>' +
      '<div class="v46dlist">' + rows + '</div>' +
      '<div class="v46deff">넣으면 · ' + es(effText(id, t)) + '</div>' +
      (c.ok ? '' : '<div class="v46dlack">' + es(c.msg) + '</div>') +
      '<div class="grid2 mt10">' +
      (c.ok ? '<button class="btn gold" onclick="A(\'v46Put\',\'' + id + '\')">넣는다</button>'
        : '<button class="btn ghost" onclick="closeModal()">재료를 더 모은다</button>') +
      '<button class="btn ghost" onclick="closeModal()">그만둔다</button></div>';
    return h;
  };
  ACT.v46PutDlg = function (id) { modal(V46.dlg(id)); };

  /* ══ 6. 영지 화면에 붙는 창 ═════════════════════════════════ */
  V46.panel = function () {
    var t = V46.target();
    var L = D().PUT || [];
    var h = '<div class="v46put">' +
      '<div class="v46ph"><b>가방의 재료를 영지에 넣는다</b>' +
      (t ? '<span>' + es(t.name) + '</span>' : '') + '</div>';
    if (!t) {
      h += '<div class="v46note">아직 다스리는 땅이 없다. 마을에서 「이 땅을 맡는다」로 땅을 얻으면, 들판에서 모은 쇠·목재·곡식·가죽·보석을 여기에 넣을 수 있다.</div>' +
        '<button class="btn sm ghost wide mt6" onclick="go(\'village\')">마을로 돌아간다</button></div>';
      return h;
    }
    h += '<div class="v46note">들판에서 얻은 쇠·목재·곡식·가죽·보석이 여기서 영지의 힘이 된다. 넣으면 가방에서 빠지고 수치가 오른다. 같은 결의 재료는 함께 세고, 값싼 것부터 나간다.</div>';
    h += '<div class="v46rows">';
    L.forEach(function (s) {
      var need = V46.need(s.id), lv = V46.lev(s.id), c = V46.can(s.id);
      var needStr = [], haveStr = [];
      for (var g in need) {
        needStr.push(((D().GROUPS || {})[g] || {}).n + ' ' + need[g]);
        haveStr.push(((D().GROUPS || {})[g] || {}).short + ' ' + V46.have(g));
      }
      h += '<div class="v46row' + (c.ok ? ' ready' : '') + '">' +
        '<div class="v46rmain">' +
        '<b>' + es(s.n) + ' <i>' + lv + '단계</i></b>' +
        '<s>' + es(needStr.join(' · ')) + ' → ' + es(effText(s.id, t)) + '</s>' +
        '<em>가진 것 · ' + es(haveStr.join(' · ')) + '</em>' +
        '</div>' +
        (c.ok
          ? '<button class="btn sm gold" onclick="A(\'v46Put\',\'' + s.id + '\')">넣는다</button>'
          : '<button class="btn sm ghost" onclick="A(\'v46PutDlg\',\'' + s.id + '\')">모자란다</button>') +
        '</div>';
    });
    h += '</div>';
    try {
      var b = putBox(), lg = (b.log || [])[0];
      if (lg) h += '<div class="v46last">' + lg.d + '일째 · ' + es(lg.n) + '에 ' + es(lg.s) + '을 넣었다</div>';
    } catch (e) { }
    h += '</div>';
    return h;
  };
  function insertPanel(sc) {
    if (!sc || sc.querySelector('.v46put')) return;
    var box = document.createElement('div');
    box.innerHTML = V46.panel();
    var panel = box.firstChild;
    var anchor = null;
    if (sc.querySelector('.v35act')) anchor = sc.querySelector('.v35act');
    else if (sc.querySelector('.v35head')) anchor = sc.querySelector('.v35head');
    else if (sc.querySelector('.pad .card')) anchor = sc.querySelector('.pad .card');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(panel, anchor.nextSibling);
    else {
      var pad = sc.querySelector('.pad') || sc;
      pad.appendChild(panel);
    }
  }

  /* ══ 7. 순환의 안내가 그 창으로 바로 이어지게 ═══════════════ */
  try {
    if (window.V45 && V45.loop && !V45.loop.__v46) {
      var _loop46 = V45.loop;
      V45.loop = function () {
        var L = _loop46.apply(this, arguments);
        try {
          if (L && L.next && /대장간으로|요리사로|상인으로/.test(L.next.btn || '') && V46.target()) {
            var p = V46.plan();
            if (p && p.ready) {
              var t = V46.target();
              L.next = { t: p.needText + '을 ' + p.n + '에 넣으면 ' + effText(p.id, t) + ' · ' + t.name,
                btn: '재료를 넣는다', fn: "A('v46PutDlg','" + p.id + "')" };
              L.put = p.id;
            }
          }
        } catch (e) { }
        return L;
      };
      V45.loop.__v46 = 1;
    }
  } catch (e) { }

  /* 싸움 결과의 전리품 안내도 그 창으로 이어지게 */
  try {
    if (window.V45 && V45.lootBridge && !V45.lootBridge.__v46) {
      var _lb46 = V45.lootBridge;
      V45.lootBridge = function () {
        var h = _lb46.apply(this, arguments);
        try {
          var p = V46.target() ? V46.plan() : null;
          if (p && p.ready && h) {
            h = h.replace('</div></div>',
              '</div><button class="btn sm gold wide mt6" onclick="closeModal();A(\'v46PutDlg\',\'' + p.id + '\')">' +
              es(p.needText) + '을 ' + es(p.n) + '에 넣는다</button></div>');
          }
        } catch (e) { }
        return h;
      };
      V45.lootBridge.__v46 = 1;
    }
  } catch (e) { }

  /* ══ 8. 처음 삼십 분 — 펼친 상태를 남기고, 두 띠를 한 줄로 ══ */
  V46.hydrate = function () {
    try {
      if (!G || !G.v45 || !G.v45.open) return;
      if (!window.UI) return;
      if (!UI.v45open) UI.v45open = {};
      for (var k in G.v45.open) if (G.v45.open[k]) UI.v45open[k] = 1;
    } catch (e) { }
  };
  function keepOpen() {
    try {
      if (!G || !window.UI) return;
      if (!G.v45) G.v45 = { risk: {} };
      if (!G.v45.open) G.v45.open = {};
      var o = UI.v45open || {};
      for (var k in o) if (o[k]) G.v45.open[k] = 1;
    } catch (e) { }
  }
  function mergeGuide() {
    var sc = document.getElementById('screen');
    var bar = document.getElementById('v42guidebar');
    var loop = sc ? sc.querySelector('.v45loop') : null;
    if (!(D().EARLY || {}).mergeGuide) return;
    if (!loop) {
      /* 띠가 없는 화면에서는 원래 띠를 되살린다 */
      var g0 = sc ? sc.querySelector('.v45guide') : null;
      if (g0 && g0.parentNode) g0.parentNode.removeChild(g0);
      if (bar && bar.getAttribute('data-v46merged')) { bar.style.display = ''; bar.removeAttribute('data-v46merged'); }
      return;
    }
    var gone = loop.querySelector('.v45guide');
    if (!bar) { if (gone && gone.parentNode) gone.parentNode.removeChild(gone); return; }
    if (!gone) {
      gone = document.createElement('button');
      gone.type = 'button';
      gone.className = 'v45guide';
      gone.onclick = function () { try { ACT.v42GuideOpen(); } catch (e) { } };
      loop.insertBefore(gone, loop.firstChild);
    }
    if (gone.innerHTML !== bar.innerHTML) gone.innerHTML = bar.innerHTML;
    /* 두 띠가 위아래로 겹쳐 서지 않게, 원래 띠는 접어 둔다 */
    bar.style.display = 'none';
    bar.setAttribute('data-v46merged', '1');
  }
  V46.shape = function (sc) {
    try {
      if (!sc || !G || !G.name) return;
      var v = (window.UI && UI.view) || '';
      if (v === 'realmrule' || v === 'city' || v === 'estate') insertPanel(sc);
    } catch (e) { }
  };
  /* 달리기·야영 단추 — 접힌 카드 안에 들어가 보이지 않는 일이 없게,
     화면이 다 선 뒤에 보이는 첫 카드 뒤로 다시 세운다 */
  V46.dockFab = function (sc) {
    try {
      var f = document.getElementById('runfab');
      if (!f || !sc) return;
      if (f.classList.contains('instage')) return;
      var cards = Array.prototype.slice.call(sc.querySelectorAll('.card'));
      var anchor = null;
      for (var i = 0; i < cards.length; i++) {
        if (cards[i].offsetParent !== null && /마을의 하루/.test(cards[i].textContent || '')) { anchor = cards[i]; break; }
      }
      if (!anchor) for (var j = 0; j < cards.length; j++) if (cards[j].offsetParent !== null) { anchor = cards[j]; break; }
      if (!anchor || !anchor.parentNode) return;
      if (f.previousSibling !== anchor) anchor.parentNode.insertBefore(f, anchor.nextSibling);
    } catch (e) { }
  };

  /* ══ 9. 영지의 하루 사건 — 첫 구간에는 저절로 열지 않는다 ════ */
  V46.eventQuiet = function () {
    try {
      if (!(D().EARLY || {}).quietEvents) return false;
      if (!window.V45 || !V45.band) return false;
      return V45.band() === 1;
    } catch (e) { return false; }
  };

  /* ══ 10. 방어구의 결 — 관통을 덜어 낸다 ═════════════════════ */
  V46.armorSpec = function () {
    try { return (window.V45 && V45.armorSpec) ? V45.armorSpec() : null; } catch (e) { return null; }
  };
  V46.pierceResist = function () {
    var a = V46.armorSpec(); if (!a) return 0;
    var t = (D().PIERCE || {})[a.spec];
    return t ? (t.k || 0) : 0;
  };
  V46.pierceK = function (k) {
    k = +k || 0;
    return Math.max(0, Math.round(k * (1 - V46.pierceResist()) * 1000) / 1000);
  };
  V46.pierceText = function () {
    var a = V46.armorSpec(); if (!a) return '';
    var t = (D().PIERCE || {})[a.spec];
    return t ? t.d : '';
  };
  /* 벼림 결과 창에서 갑옷에 붙은 결은 갑옷의 이름과 관통 값으로 적는다 */
  try {
    if (window.V44 && V44.finish && !V44.finish.__v46) {
      var _fin46 = V44.finish;
      V44.finish = function (cur, g) {
        var r = _fin46.apply(this, arguments);
        try {
          if (!g || !/^a/.test(String(g.id || ''))) return r;
          var sp = ((G && G.v44forge && G.v44forge.spec) || {})[g.id];
          var A0 = (window.V45D && V45D.ARMOR || {})[sp];
          if (!sp || !A0) return r;
          var P = (D().PIERCE || {})[sp] || {};
          var box = document.querySelector('#modal .v44spec');
          if (!box) return r;
          box.innerHTML = '<b>명품의 특성 · ' + es(A0.n) + '</b><s>' + es(A0.d) +
            ' · 적의 방어구 관통을 ' + Math.round((P.k || 0) * 100) + '% 덜어 낸다</s>';
        } catch (e) { }
        return r;
      };
      V44.finish.__v46 = 1;
    }
  } catch (e) { }

  /* ══ 11. 화면이 다 선 뒤 ════════════════════════════════════ */
  V46.after = function () {
    var sc = document.getElementById('screen');
    if (!sc || !G || !G.name) return;
    V46.hydrate();
    keepOpen();
    try { mergeGuide(); } catch (e) { }
    V46.shape(sc);
    V46.dockFab(sc);
  };
  try {
    var _render46 = window.render;
    window.render = function () {
      try { V46.hydrate(); } catch (e) { }
      var r = _render46.apply(this, arguments);
      try { V46.after(); } catch (e) { }
      return r;
    };
  } catch (e) { }

  /* ══ 12. 검사에 답한다 ══════════════════════════════════════ */
  V46.facts = function () {
    var t = V46.target(), sc = document.getElementById('screen');
    var out = {
      on: !!(window.V46D && V46D.PUT && V46D.GROUPS),
      ver: V46.VER,
      target: t ? { kind: t.kind, key: t.key, name: t.name } : null,
      lv: t ? V46.lev() : null,
      plan: V46.plan(),
      panel: sc ? sc.querySelectorAll('.v46put').length : 0,
      rows: sc ? sc.querySelectorAll('.v46put .v46row').length : 0,
      open: (window.UI && UI.v45open) ? Object.keys(UI.v45open).filter(function (k) { return UI.v45open[k]; }) : [],
      saved: (G && G.v45 && G.v45.open) ? Object.keys(G.v45.open) : [],
      guideMerged: !!(sc && sc.querySelector('.v45guide')),
      guideBarShown: (function () { var b = document.getElementById('v42guidebar'); return !!(b && b.offsetParent !== null); })(),
      quiet: V46.eventQuiet(),
      pierce: { resist: V46.pierceResist(), k45: V46.pierceK(.45), spec: (V46.armorSpec() || {}).spec || '' },
      bag: { iron: V46.have('iron'), wood: V46.have('wood'), grain: V46.have('grain'), hide: V46.have('hide'), gem: V46.have('gem') }
    };
    return out;
  };
  V46.tick = function () {
    if (V46.quiet) return;
    try { V46.hydrate(); } catch (e) { }
  };
  try { setInterval(function () { try { V46.tick(); } catch (e) { } }, 2000); } catch (e) { }
  window.V46 = V46;
})();

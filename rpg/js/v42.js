/* ── v42: 전장 지능 · 생활과 본편의 연결 · 부락의 마당 ─────────
   1) 생활의 길이 본편으로 흘러 들어온다.
      · 요리·약초탕은 전투 가방·야영 솥에서 바로 쓰인다
      · 대장장이의 명작은 진짜 장비가 되어 손에 쥐면 외형까지 바뀐다
      · 상인의 상권이 마을 시세를 흔들고, 세관이 눈치본다
      · 의뢰인의 사연이 직업마다 세 번 이어진다
      · 「대가」 위에 「전설의 장인」 — 전용 거점(대농장·어선·왕실 대장간…) */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  var V42 = window.V42 = window.V42 || {};
  var JOBN = { farmer: '농부', fisher: '어부', cook: '요리사', miner: '광부', smith: '대장장이', merchant: '상인' };

  function S() {
    if (!window.G) return null;
    if (!G.v42) G.v42 = { story: { farmer: 0, fisher: 0, cook: 0, miner: 0, smith: 0, merchant: 0 }, storyDone: {}, forgeGiven: {}, customsDay: -999, storinDays: {}, wornComm: {} };
    if (!G.v42.story) G.v42.story = {};
    if (!G.v42.storyDone) G.v42.storyDone = {};
    if (!G.v42.forgeGiven) G.v42.forgeGiven = {};
    if (!G.v42.storinDays) G.v42.storinDays = {};
    if (!G.v42.wornComm) G.v42.wornComm = {};
    return G.v42;
  }

  /* ══ 1. 대장장이의 명작이 진짜 장비로 ═══════════════════════ */
  function registerForgeGear() {
    if (!window.IT) return;
    var G42 = window.V42D.FORGE_GEAR;
    Object.keys(G42).forEach(function (k) {
      var g = G42[k];
      if (!ITEMS[g.id]) IT({
        id: g.id, name: g.name, kind: g.kind, price: g.price, sell: Math.round(g.price * .45),
        atk: g.atk || 0, def: g.def || 0, agi: g.agi || 0, hp: g.kind === '방어구' ? (g.def || 0) * 2 : 0,
        desc: g.desc, cat: g.cat, gear: 1, v42make: k
      });
    });
  }
  registerForgeGear();

  /* 납품이 끝나면(사실이 바뀌면) 진짜 장비를 쥐어 준다 */
  function smithTick() {
    if (!window.V41 || !V41.smithFacts) return;
    var f = V41.smithFacts(); if (!f.comm) return;
    var s = S();
    f.comm.forEach(function (c) {
      if (!c.done || s.forgeGiven[c.id]) return;
      var g = window.V42D.FORGE_GEAR[c.id]; if (!g) { s.forgeGiven[c.id] = 1; return; }
      s.forgeGiven[c.id] = 1;
      addItem(g.id, 1);
      G.qual[g.id] = c.q >= 88 ? '명품' : '상급';
      var name = g.name;
      if (c.q >= 88) window.V42.lastMaster = c.id;
      V41.log('명작 「' + name + '」이(가) 대장간에서 나왔다 · 내 가방에 들어왔다');
      var commName = '';
      try { commName = window.V41D.commById(c.id).n; } catch (e) { }
      modal('<h3>명작이 나왔다</h3>' +
        '<p class="lead">『' + es(commName) + '』이 완성되어 가방에 들어왔다.</p>' +
        '<div class="v41rrow"><span>물건</span><b>' + es(name) + '</b></div>' +
        '<div class="v41rrow"><span>품</span><b>' + c.q + '점 · ' + (c.q >= 88 ? '명품' : '상급') + '</b></div>' +
        '<div class="small mt6">손에 쥐면 그림에도 그대로 들린다. 외형은 장비에서 바뀐다.</div>' +
        '<div class="grid2 mt10"><button class="btn gold" onclick="ACT.v42WearMake(\'' + g.id + '\')">지금 쥔다</button>' +
        '<button class="btn ghost" onclick="closeModal()">가방에 둔다</button></div>');
    });
  }
  ACT.v42WearMake = function (id) {
    try { closeModal(); } catch (e) { }
    ACT.equip(id);
    try {
      var mk = ITEMS[id] && ITEMS[id].v42make;
      if (mk) S().wornComm[mk] = 1;
      if (window.V41) V41.log(ITEMS[id].name + '을(를) 손에 쥐었다 · 외형에도 들린다');
      if (mk === 'c5') { window.V42.emberWorn = 1; }
    } catch (e) { }
    try { render(); } catch (e) { }
  };

  /* ══ 2. 상인의 상권이 마을 시세·세관으로 ═══════════════════ */
  /* 상권을 쥔 품목이면 마을의 사고팔기 값이 따라 오른다 */
  V42.pressure = function (id) {
    try {
      if (!window.V41D || !window.V41D.goodById(id)) return null;
      var f = V42.tradeFacts && V42.tradeFacts();
      if (!f || !f.prices || !f.prices[id]) return null;
      var p = f.prices[id].p, base = f.prices[id].base;
      var ratio = p / Math.max(1, base);
      if (ratio <= 1.25) return null;
      return 1 + Math.min(.22, (ratio - 1) * .18);
    } catch (e) { return null; }
  };
  V42.tradeFacts = function () {
    try { return window.V41 && V41.tradeFacts ? V41.tradeFacts() : null; } catch (e) { return null; }
  };
  try {
    if (window.priceOf && !window.priceOf.__v42) {
      var _po = window.priceOf;
      window.priceOf = function (id, buy) {
        var r = _po.apply(null, arguments);
        try {
          var k = V42.pressure(id);
          if (k) r = Math.max(1, Math.round(r * (buy ? k : 1 + (k - 1) * .6)));
        } catch (e) { }
        return r;
      };
      window.priceOf.__v42 = 1;
    }
  } catch (e) { }
  /* 세관 사건: 눈치가 60을 넘기면 잠입 검문 */
  function customsTick() {
    var f = V42.tradeFacts(); if (!f) return;
    var s = S();
    if (f.heat < 60 || G.day - s.customsDay < 5) return;
    if (UI.battle || UI.view === 'battle') return;
    s.customsDay = G.day;
    s.customsOpen = 1;
    V41.log('세관이 상관의 장부를 펼쳐 본다');
    modal('<h3>세관의 검문</h3>' +
      '<p class="lead">상권을 쥔 장사가 눈에 들었다. 세관원이 짐과 장부를 함께 살핀다.</p>' +
      '<div class="v41rrow"><span>눈치</span><b>' + Math.round(f.heat) + '</b></div>' +
      '<div class="v41stack mt6">' +
      '<button class="btn wide" onclick="ACT.v42Customs(\'bribe\')">뇌물을 건넌다 (80금)</button>' +
      '<button class="btn wide" onclick="ACT.v42Customs(\'hide\')">짐을 숨긴다 (반반)</button>' +
      '<button class="btn wide" onclick="ACT.v42Customs(\'tax\')">순순히 세금을 낸다 (60금)</button>' +
      '</div>');
  }
  ACT.v42Customs = function (how) {
    var s = S(); s.customsOpen = 0;
    try { closeModal(); } catch (e) { }
    if (how === 'bribe') {
      if (G.gold < 80) { toast('금화가 모자란다'); return; }
      gold(-80);
      var caught = Math.random() < .25;
      if (caught) {
        gold(-120); toast('뇌물이 들통났다 · 벌금 120금');
        if (window.V41) V41.log('세관에 뇌물이 들통났다 · 벌금 120금');
      } else {
        toast('세관원이 봉투를 소매에 넣었다');
        if (window.V41) V41.log('세관원과 눈을 맞췄다 · 80금');
      }
    } else if (how === 'hide') {
      if (Math.random() < .55) {
        toast('짐을 숨겨 넘겼다');
        if (window.V41) V41.log('세관 검문을 빠져나갔다');
      } else {
        gold(-120);
        toast('짐에서 걸렸다 · 벌금 120금');
        if (window.V41) V41.log('세관에서 짐이 걸렸다 · 벌금 120금');
      }
    } else {
      if (G.gold < 60) { toast('금화가 모자란다'); return; }
      gold(-60);
      toast('세금 60금을 냈다 · 눈치가 가라앉는다');
      if (window.V41) { V41.log('세관에 세금 60금을 냈다'); try { var t = T42(); if (t) t.heat = Math.max(0, t.heat - 45); } catch (e) { } }
    }
    try { render(); } catch (e) { }
  };
  function T42() { try { return G.v41 && G.v41.trade ? G.v41.trade : null; } catch (e) { return null; } }

  /* ══ 3. 의뢰인의 사연 — 직업마다 이어지는 세 장면 ═══════════ */
  function jobFacts(job) {
    try {
      if (job === 'farmer') return window.V41 && V41.farmFacts ? V41.farmFacts() : null;
      if (job === 'fisher') return window.V41 && V41.fishFacts ? V41.fishFacts() : null;
      if (job === 'cook') return window.V41 && V41.cookFacts ? V41.cookFacts() : null;
      if (job === 'miner') return window.V41 && V41.mineFacts ? V41.mineFacts() : null;
      if (job === 'smith') return window.V41 && V41.smithFacts ? V41.smithFacts() : null;
      if (job === 'merchant') return V42.tradeFacts();
    } catch (e) { }
    return null;
  }
  function storyTick() {
    if (!window.V42D || !window.V41 || !V41.rankOf) return;
    if (UI.battle || UI.view === 'battle') return;
    var s = S();
    var jobs = Object.keys(window.V42D.STORIES);
    for (var ji = 0; ji < jobs.length; ji++) {
      var job = jobs[ji];
      var st = s.story[job] || 0;
      if (st >= 3) continue;
      var ep = window.V42D.STORIES[job][st];
      if (!ep) continue;
      var f = jobFacts(job); if (!f) continue;
      var ok = false;
      try { ok = !!ep.need(f); } catch (e) { ok = false; }
      if (!ok) continue;
      s.story[job] = st + 1;
      s.storyDone[job + st] = 1;
      gold(ep.gold || 0);
      var items = ep.give || {};
      Object.keys(items).forEach(function (k) { addItem(k, items[k]); });
      if (window.V41) { V41.addXp(job, ep.xp || 8); V41.log('사연 · ' + ep.who + ' · 「' + ep.title + '」'); }
      modal('<h3>사연 · ' + es(ep.title) + '</h3>' +
        '<p class="lead">' + es(ep.line) + '</p>' +
        '<div class="v41rrow"><span>드리운 이</span><b>' + es(ep.who) + '</b></div>' +
        '<div class="v41rrow"><span>은인</span><b>' + num(ep.gold) + '금</b></div>' +
        '<div class="v41rrow"><span>전달</span><b>' + Object.keys(items).map(function (k) { return es(ITEMS[k] ? ITEMS[k].name : k) + ' ' + items[k]; }).join(' · ') + '</b></div>' +
        '<div class="small mt6">이야기는 아직 이어진다. 손을 더 쓰면 다음 장면이 열린다.</div>' +
        '<button class="btn gold wide mt10" onclick="closeModal()">고개를 끄덕인다</button>');
      break;                                   /* 한 번에 한 장면만 연다 */
    }
  }

  /* ══ 4. 전설의 장인 — 전용 거점 ═══════════════════════════ */
  try {
    if (window.V41D && window.V41D.RANKS && !V41D.RANKS.some(function (r) { return r.i >= 5; })) {
      V41D.RANKS.push({ i: 5, n: '전설의 장인', xp: 1000 });
      V41D.RANKS.__v42 = 1;
    }
  } catch (e) { }
  V42.legendOf = function (job) { try { return V41.rankOf(job).i >= 5; } catch (e) { return false; } };
  V42.legendJobs = function () {
    return Object.keys(JOBN).map(function (j) { return { id: j, n: JOBN[j], legend: V42.legendOf(j) }; });
  };

  VIEWS.v42storin = function (sc) {
    var s = S();
    if (!s) { sc.innerHTML = '<div class="pad"><div class="warnbox">아직 살아갈 길이 없다. 새 모험을 시작해야 한다.</div></div>'; return; }
    var any = false;
    var h = '<div class="pad v42storinpage"><div class="actline">전용 거점</div>' +
      '<h2 style="font-size:22px;color:var(--gold3);margin-top:2px">전설의 장인의 자리</h2>' +
      '<div class="small">계급 「대가」를 넘은 손만 드나든다. 직업마다 이름난 거점이 열리고, 거점의 일은 하루 일손 둘을 쓴다.</div>';
    Object.keys(window.V42D.STORIN).forEach(function (job) {
      var st = window.V42D.STORIN[job];
      var open = V42.legendOf(job);
      if (open) any = true;
      h += '<div class="v42storin' + (open ? '' : ' off') + '"><div class="row between"><b>' + es(st.n) + '</b>' +
        '<span class="pill">' + (open ? '전설의 장인' : JOBN[job] + ' · 대가부터') + '</span></div>' +
        '<div class="small">' + es(st.d) + ' · 지키는 이 · ' + es(st.keeper) + '</div>' +
        (open ? '<button class="btn gold wide mt4" onclick="ACT.v42StorinWork(\'' + job + '\')">' + es(st.act) + '</button>' : '') +
        '</div>';
    });
    h += '<div class="sechead"><span>거점의 기록</span></div><div class="card"><div class="v41log">' +
      (window.V41 && G.v41 ? G.v41.log.filter(function (x) { return x.t.indexOf('거점') >= 0; }).slice(-5).reverse().map(function (x) { return '<div><i>' + x.d + '일</i> ' + es(x.t) + '</div>'; }).join('') || '<div class="small">아직 거점 기록이 없다.</div>' : '') +
      '</div></div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'livingpath\')">생활의 길로</button></div>';
    sc.innerHTML = h;
  };
  ACT.v42StorinWork = function (job) {
    var s = S();
    if (!V42.legendOf(job)) { toast('아직 그 자리에 손이 닿지 않는다'); return; }
    if (!window.V41) return;
    if (!V41.hand(2)) return;
    var st = window.V42D.STORIN[job];
    var gains = window.V42D.STORIN_GAIN[job] || [];
    var got = [];
    gains.forEach(function (g) {
      if (g.id === 'gold') { gold(g.n); got.push(g.n + '금'); return; }
      if (g.p && Math.random() > g.p) return;
      addItem(g.id, g.n);
      got.push((ITEMS[g.id] ? ITEMS[g.id].name : g.id) + ' ' + g.n);
    });
    s.storinDays[job] = (s.storinDays[job] || 0) + 1;
    V41.addXp(job, 22);
    V41.rep(10, st.n + '의 일을 마쳤다 · 거점');
    V41.log('거점 · ' + st.n + ' · ' + got.join(' · '));
    V41.titles();
    modal('<h3>' + es(st.n) + '</h3>' +
      '<p class="lead">' + es(st.day) + '</p>' +
      '<div class="v41rrow"><span>가져온 것</span><b>' + es(got.join(' · ')) + '</b></div>' +
      '<div class="v41rrow"><span>명성</span><b>+10</b></div>' +
      '<div class="v41rrow"><span>거점 일</span><b>' + s.storinDays[job] + '번째</b></div>' +
      '<button class="btn gold wide mt10" onclick="closeModal();go(\'v42storin\')">거점으로</button>');
  };
  /* 생활의 길 화면 아래에 거점 입구를 붙인다 */
  try {
    if (window.VIEWS && VIEWS.livingpath && !VIEWS.livingpath.__v42) {
      var _lp = VIEWS.livingpath;
      VIEWS.livingpath = function (sc) {
        var r = _lp.apply(this, arguments);
        try {
          var pad = sc.querySelector('.pad');
          if (pad && !pad.querySelector('.v42storinbtn')) {
            var open = V42.legendJobs().filter(function (j) { return j.legend; });
            var d = document.createElement('button');
            d.className = 'btn ' + (open.length ? 'gold' : 'ghost') + ' wide mt6 v42storinbtn';
            d.innerHTML = open.length
              ? '전용 거점으로 · ' + es(open.map(function (j) { return window.V42D.STORIN[j.id].n; }).join(' · '))
              : '전용 거점 · 계급 「전설의 장인」부터 (대가 650 위)';
            d.onclick = function () { go('v42storin'); };
            pad.appendChild(d);
          }
        } catch (e) { }
        return r;
      };
      VIEWS.livingpath.__v42 = 1;
    }
  } catch (e) { }

  /* ══ 5. 칭호 — 전설의 장인 ═══════════════════════════════ */
  try {
    if (window.TITLES && !V42._title) {
      V42._title = 1;
      if (!TITLES.some(function (t) { return t.id === 't_v42legend'; })) {
        TITLES.push({
          id: 't_v42legend', name: '전설의 장인',
          need: function () { return V42.legendJobs().some(function (j) { return j.legend; }); },
          desc: '생활 계급 「전설의 장인」에 올랐다.', eff: { rep: 5, shop: 6 }, line: ''
        });
        window.TITLE_MAP['t_v42legend'] = TITLES[TITLES.length - 1];
      }
    }
  } catch (e) { }
  /* v41의 칭호 점검이 v42 칭호도 보게 한다 */
  try {
    if (window.V41 && V41.titles && !V41.titles.__v42) {
      var _tt = V41.titles;
      V41.titles = function () {
        var r = _tt.apply(this, arguments);
        try {
          if (!G || !G.titles || G.titles.t_v42legend) return r;
          var t = window.TITLE_MAP && window.TITLE_MAP.t_v42legend;
          if (!t) return r;
          var ok = false; try { ok = !!t.need(); } catch (e) { ok = false; }
          if (ok) { G.titles.t_v42legend = 1; toast('새 칭호 · ' + t.name); }
        } catch (e) { }
        return r;
      };
      V41.titles.__v42 = 1;
    }
  } catch (e) { }

  /* ══ 6. 전투 가방 · 야영 솥에 생활 요리가 바로 ═════════════ */
  var LIVEMARK = /^(d41_|v41)/;
  function isLiveDish(id) { return LIVEMARK.test(String(id)); }
  try {
    if (window.ACT && ACT.bItem && !ACT.bItem.__v42) {
      var _bi = ACT.bItem;
      ACT.bItem = function () {
        var list = bagList(function (it) { return it.heal || it.mana || it.cure; });
        var live = list.filter(function (x) { return isLiveDish(x.id); });
        var rest = list.filter(function (x) { return !isLiveDish(x.id); });
        modal('<h3>가방</h3><p class="lead">전투 중 쓸 것을 고른다.</p>' +
          (live.length ? '<div class="small mt4">생활의 손맛 · 부엌과 밭과 바다에서 온 것</div>' + live.map(function (x) {
            return '<button class="btn wide mb6 gold" onclick="closeModal();A(\'bUseItem\',\'' + x.id + '\')">' + x.it.name + ' ×' + x.n + ' · ' + x.it.desc + '</button>';
          }).join('') : '') +
          (rest.length ? rest.map(function (x) {
            return '<button class="btn wide mb6" onclick="closeModal();A(\'bUseItem\',\'' + x.id + '\')">' + x.it.name + ' ×' + x.n + ' · ' + x.it.desc + '</button>';
          }).join('') : '') +
          (!list.length ? '<div class="empty">쓸 것이 없다</div>' : '') +
          '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
      };
      ACT.bItem.__v42 = 1;
    }
  } catch (e) { }
  /* 야영 솥: 가방에 생활 요리가 있으면 솥에 데워 먹는다 */
  ACT.v42CampMeal = function () {
    var list = bagList(function (it) { return (it.heal || 0) >= 40 && isLiveDish(it.id); });
    if (!list.length) { toast('데울 생활 요리가 없다 · 부엌에서 지어 오라'); return; }
    list.sort(function (a, b) { return (b.it.heal || 0) - (a.it.heal || 0); });
    var x = list[0];
    takeItem(x.id, 1);
    healHp(x.it.heal || 40);
    if (x.it.mana) healMp(x.it.mana);
    if (x.it.buff) G.buff = { atk: x.it.buff.atk || 0, def: x.it.buff.def || 0, agi: x.it.buff.agi || 0 };
    G.fatigue = clamp((G.fatigue || 0) - 8, 0, 100);
    G.hunger = clamp((G.hunger || 0) + 22, 0, 100);
    try { var c = G.camp2; if (c) { c.meals = (c.meals || 0) + 1; c.log.push(G.day + '일째 밤 · ' + x.it.name + '을(를) 솥에 데웠다'); } } catch (e) { }
    try { sfx('cook'); } catch (e) { }
    toast(x.it.name + '을(를) 솥에 데워 나누어 먹었다');
    try { render(); } catch (e) { }
  };
  try {
    if (window.VIEWS && VIEWS.tent && !VIEWS.tent.__v42) {
      var _tent = VIEWS.tent;
      VIEWS.tent = function (sc) {
        var r = _tent.apply(this, arguments);
        try {
          var grid = sc.querySelector('.grid2');
          if (grid && !sc.querySelector('.v42campmeal')) {
            var b = document.createElement('button');
            b.className = 'btn v42campmeal';
            b.textContent = '생활 요리를 솥에 데운다';
            b.onclick = function () { ACT.v42CampMeal(); };
            grid.appendChild(b);
          }
        } catch (e) { }
        return r;
      };
      VIEWS.tent.__v42 = 1;
    }
  } catch (e) { }

  /* ══ 7. 눈금자: 사연·명작·세관을 살핀다 ═══════════════════ */
  var TICK = 1600;
  V42.tick = function () {
    if (V42._quiet) return;                       /* 검사가 조용한 판을 원할 때 */
    if (!window.G || !G.name) return;
    try { smithTick(); } catch (e) { }
    try { storyTick(); } catch (e) { }
    try { customsTick(); } catch (e) { }
    try { guideTick(); } catch (e) { }
    try { if (window.V41 && V41.titles) V41.titles(); } catch (e) { }
  };
  setInterval(V42.tick, TICK);

  /* ══ 8. 들판 리젠 — 쓰러뜨린 자리는 잠시 비워 둔다 ═════════ */
  V42.regenHours = 12;                            /* 반나절이면 돌아온다 */
  function nowAbs() { return (G.day || 1) * 24 + (G.hour == null ? 12 : G.hour); }
  function markRegen(spotKey) {
    if (!spotKey || !window.G || !G.name) return;
    if (!G.v42regen) G.v42regen = {};
    var region = G.place || 'plains';
    if (!G.v42regen[region]) G.v42regen[region] = {};
    G.v42regen[region][spotKey] = nowAbs() + V42.regenHours;
  }
  V42.spotCooling = function (region, key) {
    try {
      if (!G || !G.v42regen) return false;
      var r = G.v42regen[region]; if (!r || !r[key]) return false;
      if (nowAbs() >= r[key]) { delete r[key]; return false; }
      return true;
    } catch (e) { return false; }
  };
  V42.regenFacts = function () {
    var n = 0; try { Object.keys(G.v42regen || {}).forEach(function (r) { n += Object.keys(G.v42regen[r]).length; }); } catch (e) { }
    return { cooling: n, hours: V42.regenHours };
  };
  /* 들판의 싸움이 자리를 기억하게 (사냥터·마을 드름의 몬스터 자리) */
  try {
    var _sb42 = window.startBattle;
    if (_sb42 && !_sb42.__v42spot) {
      window.startBattle = function (monId, opt) {
        opt = opt || {};
        var r = _sb42.apply(this, arguments);
        try { var B = UI.battle; if (B && opt.spotKey) B.spotKey = opt.spotKey; } catch (e) { }
        return r;
      };
      window.startBattle.__v42spot = 1;
    }
  } catch (e) { }
  try {
    var _wb42 = window.winBattle;
    if (_wb42 && !_wb42.__v42spot) {
      window.winBattle = function () {
        var B = UI.battle;
        var r = _wb42.apply(this, arguments);
        try {
          if (B && B.won) {
            if (B.spotKey) markRegen(B.spotKey);
            if (G.v42) G.v42.firstWin = 1;
            if (window.V42) V42.firstWin = 1;
          }
        } catch (e) { }
        return r;
      };
      window.winBattle.__v42spot = 1;
    }
  } catch (e) { }

  /* ══ 9. 길라잡이 — 직업·신분·종족의 사연과 첫 임무 ═════ */
  function GD() { return window.V42D && V42D.GUIDE_ACT ? V42D : null; }
  function guide() { return (window.G && G.v42guide) || null; }
  V42.guideInit = function () {
    if (!window.G || !G.name) return;
    if (G.v42guide) return;
    G.v42guide = { step: 0, intro: 0, done: 0 };
  };
  function jobAct() {
    var g = GD(); if (!g || !G.job) return null;
    var a = g.GUIDE_ACT[G.job.main] || g.GUIDE_ACT.wanderer;
    return a;
  }
  function stepTexts() {
    var g = GD(), a = jobAct(); if (!g || !a) return [];
    var t = g.GUIDE_STEPS.map(function (s) { return { text: s.text, hint: s.hint } });
    t[3] = { text: a.text, hint: a.hint };
    return t;
  }
  function stepDone(i) {
    try {
      if (i === 0) return UI.view === 'hub' || G.v42.seenHub === 1;
      if (i === 1) return UI.view === 'bag' || G.v42.seenBag === 1;
      if (i === 2) return !!window.__v42talked;
      if (i === 3) {
        var a = jobAct(); if (!a) return true;
        if (a.check === 'win') return !!(G.v42 && G.v42.firstWin);
        if (a.check === 'farmer') { var f = jobFacts('farmer'); return f && f.planted >= 1; }
        if (a.check === 'fisher') { var f2 = jobFacts('fisher'); return f2 && f2.caught >= 1; }
        if (a.check === 'cook') { var f3 = jobFacts('cook'); return f3 && f3.served >= 1; }
        if (a.check === 'miner') { var f4 = jobFacts('miner'); return f4 && f4.digs >= 1; }
        if (a.check === 'smith') { var f5 = jobFacts('smith'); return f5 && (f5.cur || f5.made >= 1); }
        if (a.check === 'merchant') { var t = T42(); return t && (t.bought || 0) >= 1; }
        return false;
      }
    } catch (e) { }
    return false;
  }
  function bgWord() {
    var g = GD(); if (!g) return '';
    var bg = ({ pirate: 'pirate', merchant: 'merchant', thief: 'rogue', mage: 'scholar', alchemist: 'scholar', priest: 'scholar', healer: 'scholar', bard: 'scholar', shaman: 'scholar', warrior: 'knight', swordsman: 'knight', knight: 'knight', spearman: 'knight', hunter: 'hunter', archer: 'hunter' })[G.job && G.job.main] || '';
    return g.GUIDE_BG[bg] || '';
  }
  function whoAmI() {
    var job = (G.jobName || (JOBS && G.job ? JOBS[G.job.main].name : '')) || '나그네';
    if (G.monster) return G.monster.n || '짐승';
    return (G.raceName || '나그네') + '이자 ' + job;
  }
  V42.guideIntro = function () {
    var g = GD(); if (!g) return;
    var intro = (G.job && g.GUIDE_INTRO[G.job.main]) || (G.monster ? '들판의 본능이 곧 길이다' : '길이 답한 손이다');
    var bg = bgWord();
    var me = whoAmI();
    var head = G.monster ? ('' + (G.monster.n || '짐승') + '인 나') : (me + '인 나');
    var body = G.monster
      ? head + '는 들판의 냄새로 세상을 안다. ' + intro + '.'
      : ((bg ? bg + ', ' : '') + intro + '. ' + me + '로 이야기가 시작된다.');
    modal('<h3>길라잡이 · 첫 임무</h3>' +
      '<p class="lead">' + es(body) + '</p>' +
      '<div class="v41rrow"><span>나</span><b>' + es(G.monster ? (G.monster.n || '짐승') : (G.raceName || '나그네')) + '</b></div>' +
      (!G.monster ? '<div class="v41rrow"><span>직업</span><b>' + es(G.jobName || '') + '</b></div>' : '') +
      '<div class="small mt6">화면 위 「지금 할 일」을 따라 네 단계만 지나면 손이 풀린다. 끝날 때마다 다음 단계가 저절로 열린다.</div>' +
      '<button class="btn gold wide mt10" onclick="closeModal();ACT.v42GuideOpen()">첫 임무를 본다</button>');
  };
  ACT.v42GuideOpen = function () {
    var gg = guide(); if (!gg) { toast('길라잡이가 필요한 때가 아니다'); return; }
    var steps = stepTexts();
    var a = jobAct();
    var h = '<h3>길라잡이 임무</h3><p class="lead">직업의 첫 행동까지, 네 걸음이다.</p>';
    steps.forEach(function (s, i) {
      var done = i < 4 && (gg.step > i || gg.done);
      var cur = i === gg.step && !gg.done;
      h += '<div class="v41rrow"><span>' + (done ? '✔ ' : cur ? '▶ ' : '· ') + es(s.text || (a ? a.text : '')) + '</span><b>' + (done ? '했다' : cur ? '지금 할 일' : '') + '</b></div>' +
        (cur && s.hint ? '<div class="small">' + es(s.hint) + '</div>' : '');
    });
    h += '<button class="btn gold wide mt10" onclick="closeModal()">간다</button>';
    modal(h);
  };
  function guideTick() {
    if (!S()) return;
    var gg = guide(); if (!gg || gg.done) return;
    if (gg.step === 0 && (UI.view === 'hub')) { G.v42.seenHub = 1; }
    if (gg.step === 1 && (UI.view === 'bag')) { G.v42.seenBag = 1; }
    while (gg.step < 4 && stepDone(gg.step)) {
      gg.step++;
      if (gg.step < 4) {
        var steps = stepTexts();
        toast('길라잡이 · 다음 · ' + (steps[gg.step] ? steps[gg.step].text : ''));
      }
    }
    if (gg.step >= 4 && !gg.done) {
      gg.done = 1;
      gold(150);
      gainExp(30);
      addItem('potion', 2);
      var a = jobAct();
      addItem(a && a.check === 'farmer' ? 'herb' : 'bread', 2);
      try { if (window.V41) V41.log('길라잡이를 마쳤다 · 첫 걸음의 표시'); } catch (e) { }
      modal('<h3>길라잡이를 마쳤다</h3><p class="lead">네 걸음을 떼었다. 이제 손이 풀린다.</p>' +
        '<div class="v41rrow"><span>보수</span><b>150금 · 경험 · 회복약 두 병 · 식량</b></div>' +
        '<div class="small mt6">직업의 길은 기록 맨 위 「생활의 길」에서, 싸움은 들판에서 이어진다.</div>' +
        '<button class="btn gold wide mt10" onclick="closeModal()">간다</button>');
    }
    try { guideBar(); } catch (e) { }
  }
  /* 화면 위 「지금 할 일」 띄 */
  function guideBar() {
    var gg = guide();
    var bar = document.getElementById('v42guidebar');
    var show = gg && !gg.done && !gg.intro && window.G && G.name && UI.view !== 'battle' && UI.view !== 'title' && UI.view !== 'start' && UI.view !== 'startpick';
    if (!show) { if (bar && bar.parentNode) bar.parentNode.removeChild(bar); return; }
    if (!bar) {
      bar = document.createElement('button');
      bar.id = 'v42guidebar';
      bar.setAttribute('aria-label', '지금 할 일');
      bar.onclick = function () { try { ACT.v42GuideOpen(); } catch (e) { } };
      var app = document.getElementById('app');
      if (app && app.firstChild) app.insertBefore(bar, app.firstChild); else if (app) app.appendChild(bar);
    }
    var steps = stepTexts();
    var a = jobAct();
    var cur = gg.step < 4 ? (steps[gg.step] ? (steps[gg.step].text || (a ? a.text : '')) : '') : '';
    bar.innerHTML = '<i>지금 할 일</i><b>' + es(cur) + '</b><s>' + (gg.step + 1) + '/4</s>';
  }
  /* 새 이야기가 끝나 기록에 도착하면 사연과 함께 첫 임무가 내려온다 */
  try {
    if (window.VIEWS && VIEWS.hub && !VIEWS.hub.__v42guide) {
      var _hub42 = VIEWS.hub;
      VIEWS.hub = function (sc) {
        var r = _hub42.apply(this, arguments);
        try {
          var gg = guide();
          if (gg && !gg.intro) { gg.intro = 1; V42.guideIntro(); }
        } catch (e) { }
        return r;
      };
      VIEWS.hub.__v42guide = 1;
    }
  } catch (e) { }
  /* 새로 시작하는 손에게만 길라잡이를 내린다 (사람·종족·몬스터 모두) */
  try {
    var _cr42 = window.ACT && ACT.crStart;
    if (_cr42 && !_cr42.__v42guide) {
      ACT.crStart = function () {
        var r = _cr42.apply(this, arguments);
        try { V42.guideInit(); } catch (e) { }
        return r;
      };
      ACT.crStart.__v42guide = 1;
    }
    var _fb42 = window.ACT && ACT.sfBegin;
    if (_fb42 && !_fb42.__v42guide) {
      ACT.sfBegin = function () {
        var r = _fb42.apply(this, arguments);
        try { V42.guideInit(); } catch (e) { }
        return r;
      };
      ACT.sfBegin.__v42guide = 1;
    }
  } catch (e) { }
  /* 화면이 다시 그려져도 「지금 할 일」 띄가 따라 온다 */
  try {
    if (window.render && !window.render.__v42) {
      var _r42 = window.render;
      window.render = function () {
        var r = _r42.apply(this, arguments);
        try { guideBar(); } catch (e) { }
        return r;
      };
      window.render.__v42 = 1;
    }
  } catch (e) { }

  /* 검사용 */
  V42.facts = function () {
    var s = S();
    return {
      on: !!(window.V42D && window.V42D.STORIES),
      story: s ? JSON.parse(JSON.stringify(s.story)) : {},
      forgeGiven: s ? Object.keys(s.forgeGiven).length : 0,
      wornComm: s ? Object.keys(s.wornComm).length : 0,
      customsDay: s ? s.customsDay : -999,
      customsOpen: s ? !!s.customsOpen : false,
      pressureSalt: V42.pressure('salt'),
      legend: V42.legendJobs(),
      ranks: window.V41D ? V41D.RANKS.map(function (r) { return r.n; }) : [],
      gear: Object.keys(window.V42D.FORGE_GEAR).map(function (k) { return { k: k, id: window.V42D.FORGE_GEAR[k].id, ok: !!window.ITEMS[window.V42D.FORGE_GEAR[k].id] }; }),
      campBtn: !!document.querySelector('.v42campmeal'),
      storinView: !!document.querySelector('.v42storinpage'),
      storinOpen: V42.legendJobs().filter(function (j) { return j.legend; }).length,
      guide: (function () { var gg = guide(); return gg ? { step: gg.step, done: gg.done, intro: gg.intro } : null; })(),
      guideBar: !!document.getElementById('v42guidebar'),
      regen: V42.regenFacts()
    };
  };
  window.V42 = V42;
})();

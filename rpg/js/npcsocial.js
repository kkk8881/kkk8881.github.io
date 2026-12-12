/* ── 사람과 마주 앉기: 이야기·소지품 엿보기·소매치기·선제공격 ─────────
   마을과 들판의 행상인·주민·여행자·경비병에게 다가가면 이 창이 열린다.
   소매치기에 실패하거나 먼저 때리면 곧바로 전투가 붙고, 그 자리의
   사람들과 경비병이 나를 기억해 수배(현상금)가 오른다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function hh(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function rngOf(seed) { var x = (seed || 1) % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  function itName(id) { return (window.ITEMS && ITEMS[id] && ITEMS[id].name) || id; }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }

  var ROLE = {
    merchant: { n: '행상인', gold: [26, 78], items: ['potion', 'bread', 'salt', 'silk', 'rope', 'basket1'], guard: 0 },
    guard: { n: '경비병', gold: [8, 26], items: ['potion', 'bread', 'chain'], guard: 1 },
    villager: { n: '마을 사람', gold: [3, 18], items: ['bread', 'herb', 'berry', 'acorn'], guard: 0 },
    farmer: { n: '농부', gold: [4, 20], items: ['grain', 'acorn', 'bread'], guard: 0 },
    traveller: { n: '여행자', gold: [12, 46], items: ['bread', 'potion', 'herb', 'map'], guard: 0 },
    raider: { n: '강도', gold: [16, 60], items: ['dagger', 'potion', 'pelt'], guard: 0 },
    pilgrim: { n: '순례자', gold: [5, 22], items: ['bread', 'candle', 'herb'], guard: 0 },
    guard2: { n: '성문 경비', gold: [10, 30], items: ['potion', 'chain'], guard: 1 }
  };
  function roleOf(o) { return ROLE[o.role] || ROLE.villager; }

  /* 주머니: 사람마다·날마다 다르되 같은 날 같은 사람은 늘 같다 */
  window.npcPocket = function (id, role, name) {
    var key = 'np|' + (G && G.day) + '|' + (G && G.place) + '|' + id + '|' + (role || '');
    var R = rngOf(hh(key));
    var rl = roleOf({ role: role });
    var goldN = Math.round(rl.gold[0] + R() * (rl.gold[1] - rl.gold[0]));
    var items = [];
    var n = 1 + Math.floor(R() * 2);
    for (var i = 0; i < n; i++) {
      var it = rl.items[Math.floor(R() * rl.items.length)];
      if (!it) continue;
      var c = 1 + Math.floor(R() * 2);
      var found = null;
      for (var j = 0; j < items.length; j++) if (items[j].id === it) found = items[j];
      if (found) found.n += c; else items.push({ id: it, n: c });
    }
    return { gold: goldN, items: items, name: name || rl.n, role: role || 'villager' };
  };

  function stealChance(role) {
    var e = window.eff ? eff() : { agi: 8 };
    var p = 0.34 + (e.agi || 8) * 0.016;
    if (window.jobHas && (jobHas('은밀') || jobHas('도적'))) p += 0.12;
    if (G.job && (G.job.main === 'thief' || G.job.side === 'thief')) p += 0.08;
    if (/경비|병사|순찰/.test(roleOf({ role: role }).n)) p -= 0.18;
    if (G.light !== undefined) { }
    return cl(p, 0.08, 0.92);
  }
  function caughtBattle(p) {
    var id = /경비|병사|순찰/.test(p.name) ? 'fortressguard' : 'bandit';
    if (!window.MON || !MON[id]) id = 'bandit';
    try { startBattle(id, { back: UI.view === 'region' ? 'region' : 'hunt' }); } catch (e) { toast('전투가 붙었다'); }
  }
  function raiseWanted(n, why) {
    try {
      if (window.moralInit) {
        var m = moralInit();
        m.evil += 6 * n;
        m.wanted = cl(m.wanted + n, 0, 5);
        m.bounty = (m.bounty || 0) + 15 * n;
        m.deeds.push({ day: G.day, kind: '악', text: why });
        m.deeds = m.deeds.slice(-60);
      }
      G.flags.wanted = 1;
      if (window.addRep) addRep(placeRepKey(), -2 * n);
    } catch (e) { }
  }
  window.npcCaught = function (p, steal) {
    raiseWanted(steal ? 1 : 2, steal ? (p.name + '의 주머니를 뒤졌다') : (p.name + '을(를) 먼저 때렸다'));
    toast(steal ? '들켰다 · 수배가 올랐다' : '사람을 때렸다 · 수배가 올랐다');
    caughtBattle(p);
  };

  /* ── 창 열기 ─────────────────────────────────── */
  window.npcOpen = function (id, o) {
    o = o || {};
    var p = npcPocket(id, o.role, o.name);
    UI.npcCtx = { id: id, p: p, line: o.flags, place: o.place || G.place };
    var lines = [
      '오늘은 바람이 좋소.', '일이 손에 안 잡히오.', '이 마을도 예전만 못하오.',
      '밥은 먹었소?', '요즘 소문이 흉흉하오.', '값이 자꾸 오르오.', '길에서 조심하시오.'
    ];
    var say = o.line || lines[hh(id + '' + G.day) % lines.length];
    var pc = Math.round(stealChance(p.role) * 100);
    var html = '<div class="npctalk">' +
      '<div class="npchead"><span class="k">' + (o.placeName ? es(o.placeName) : '마주 앉은 사람') + '</span>' +
      '<h3>' + es(p.name) + '</h3>' +
      '<div class="npcline">“' + es(say) + '”</div></div>' +
      '<div class="npctabs">' +
      '<button class="pill on" onclick="ACT.npcTab(\'이야기\')">이야기</button>' +
      '<button class="pill" onclick="ACT.npcTab(\'소지품\')">소지품 엿보기</button>' +
      '<button class="pill" onclick="ACT.npcTab(\'손버릇\')">소매치기 · 공격</button>' +
      '</div><div class="npcbody" id="npcBody">' + npcBody('이야기') + '</div>' +
      '</div>';
    if (window.modal) modal(html);
  };
  window.npcBody = function (tab) {
    var c = UI.npcCtx; if (!c) return '';
    var p = c.p;
    if (tab === '이야기') {
      var jobs = ['요즘 들판에 짐승이 늘었소.', '성문 검문이 깐깐해졌다오.', '장에 물건이 귀하오.', '밤에는 나다니지 마시오.'];
      var say2 = jobs[hh(c.id + 'talk' + G.day) % jobs.length];
      return '<div class="card tight"><div class="small">' + es(say2) + '</div>' +
        '<div class="small mt6">' + (p.role === 'guard' ? '허리에는 쇠몽둥이, 주머니는 가볍다.' : '허름한 옷차림이지만 주머니는 제법 묵직하다.') + '</div></div>' +
        '<div class="grid2 mt8"><button class="btn ghost sm" onclick="closeModal()">헤어질까</button>' +
        '<button class="btn sm" onclick="ACT.npcTab(\'소지품\')">소지품을 본다</button></div>';
    }
    if (tab === '소지품') {
      var rows = p.items.map(function (x) {
        return '<div class="row between mb6"><span>' + es(itName(x.id)) + '</span><span class="small">' + x.n + '개</span></div>';
      }).join('') || '<div class="small">값나갈 만한 물건은 없다.</div>';
      return '<div class="card tight"><div class="row between"><b>주머니</b><span class="pill gold">' + num(p.gold) + '금화</span></div>' +
        '<div class="small mt6">' + rows + '</div>' +
        '<div class="small mt6">' + (p.role === 'guard' ? '경비병이라 손대기 어렵다.' : '눈을 다른 데 두고 있다.') + '</div></div>' +
        '<div class="grid2 mt8"><button class="btn ghost sm" onclick="ACT.npcTab(\'이야기\')">뒤로</button>' +
        '<button class="btn sm ember" onclick="ACT.npcTab(\'손버릇\')">손버릇</button></div>';
    }
    var pc = Math.round(stealChance(p.role) * 100);
    return '<div class="card tight"><div class="small">조용히 손을 뻗으면 주머니가 열린다. 다만 들키면 그 자리에서 칼이 붙는다.</div>' +
      '<div class="row between mt6"><span>훔칠 솜씨</span><b class="hot">' + pc + '%</b></div>' +
      '<div class="row between mt4"><span>들고 있는 돈</span><span>' + num(p.gold) + '금화</span></div></div>' +
      '<div class="grid2 mt8"><button class="btn gold sm" onclick="ACT.npcSteal()">소매치기</button>' +
      '<button class="btn ember sm" onclick="ACT.npcAttack()">먼저 때린다</button></div>' +
      '<button class="btn ghost wide sm mt6" onclick="ACT.npcTab(\'이야기\')">돌아간다</button>';
  };
  window.ACT = window.ACT || {};
  ACT.npcTab = function (t) {
    var b = document.getElementById('npcBody');
    if (b) b.innerHTML = npcBody(t);
    var ps = document.querySelectorAll('.npctabs .pill');
    var names = ['이야기', '소지품', '손버릇'];
    for (var i = 0; i < ps.length; i++) ps[i].className = 'pill' + (names[i] === t ? ' on' : '');
  };
  ACT.npcSteal = function () {
    var c = UI.npcCtx; if (!c) return;
    var p = c.p, ch = stealChance(p.role);
    if (Math.random() < ch) {
      var got = 0, names = [];
      if (p.gold > 0) { got = p.gold; gold(got); p.gold = 0; }
      if (p.items.length) {
        var it = p.items.shift();
        try { addItem(it.id, it.n); } catch (e) { }
        names.push(itName(it.id) + ' ' + it.n + '개');
      }
      if (G.job) { G.job.xp[G.job.main] = (G.job.xp[G.job.main] || 0) + 3; }
      toast('슬쩍 챙겼다 · ' + (got ? num(got) + '금화 ' : '') + (names.join(' ') || ''));
      closeModal();
      return;
    }
    closeModal();
    npcCaught(p, 1);
  };
  ACT.npcAttack = function () {
    var c = UI.npcCtx; if (!c) return;
    var p = c.p;
    closeModal();
    npcCaught(p, 0);
  };
})();

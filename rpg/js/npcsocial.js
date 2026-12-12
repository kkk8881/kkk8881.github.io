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
    raider: { n: '도적', gold: [16, 60], items: ['dagger', 'potion', 'pelt'], guard: 0 },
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
    if (G.job && (G.job.main === 'thief' || G.job.side === 'thief' || (window.jobIsSide && jobIsSide('thief')))) p += 0.08;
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
  function isThief(role, name) { return role === 'raider' || /도적|강도|산적/.test(String(name || '')); }
  window.npcOpen = function (id, o) {
    o = o || {};
    var p = npcPocket(id, o.role, o.name);
    var thief = isThief(o.role, p.name);
    UI.npcCtx = { id: id, p: p, line: o.flags, place: o.place || G.place, thief: thief, name: p.name };
    var lines = [
      '오늘은 바람이 좋소.', '일이 손에 안 잡히오.', '이 마을도 예전만 못하오.',
      '밥은 먹었소?', '요즘 소문이 흉흉하오.', '값이 자꾸 오르오.', '길에서 조심하시오.'
    ];
    var say = o.line || lines[hh(id + '' + G.day) % lines.length];
    if (thief) say = THIEF_LINES[hh(id + '' + G.day) % THIEF_LINES.length];
    var head = '<div class="npchead"><span class="k">' + (o.placeName ? es(o.placeName) : (thief ? '길을 막은 사람' : '마주 앉은 사람')) + '</span>' +
      '<h3>' + es(p.name) + '</h3>' +
      '<div class="npcline">“' + es(say) + '”</div></div>';
    if (thief) {
      var names = ['이야기', '협박', '돈 뺏기 막기', '소매치기', '덮친다'];
      var tabs = '<div class="npctabs">' + names.map(function (n, i) {
        return '<button class="pill' + (i === 0 ? ' on' : '') + '" onclick="ACT.npcThiefTab(\'' + n + '\')">' + n + '</button>';
      }).join('') + '</div><div class="npcbody" id="npcBody">' + thiefBody('이야기') + '</div>';
      if (window.modal) modal('<div class="npctalk">' + head + tabs + '</div>');
      return;
    }
    var html = '<div class="npctalk">' + head +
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
      if (G.job) { if (window.jobAddXp) jobAddXp(G.job.main, 3); else G.job.xp[G.job.main] = (G.job.xp[G.job.main] || 0) + 3; }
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

  /* ══ 도적: 길을 막고 값을 부르는 사람 ═════════════
     도적을 짚어 다가가면 도적다운 선택지(이야기·협박·돈 뺏기 막기·
     소매치기·덮치기·경비병 부르기)가 열리고 전투와 보상까지 잇는다. */
  var THIEF_LINES = [
    '……비켜. 오늘은 일이 없다.',
    '이 길은 내가 지킨다. 지나갈 값은 있지.',
    '주머니가 묵직해 보이는군. 나눠 쓰자고.',
    '값을 내면 다투지 않아. 나도 피곤하거든.'
  ];
  function demandOf(c) {
    var R = rngOf(hh('dm|' + G.day + '|' + (G.place || '') + '|' + c.id));
    return cl(Math.round(4 + R() * 10 + (G.level || 1) * 2), 5, 60);
  }
  function threatChance() {
    var e = window.eff ? eff() : { atk: 8 };
    var p = 0.28 + (G.level || 1) * 0.04 + (e.atk || 8) * 0.006;
    return cl(p, 0.12, 0.88);
  }
  function thiefBody(tab) {
    var c = UI.npcCtx; if (!c) return '';
    var p = c.p;
    if (tab === '이야기') {
      var line = THIEF_LINES[hh(c.id + 't' + G.day) % THIEF_LINES.length];
      return '<div class="card tight"><div class="small">' + es(line) + '</div>' +
        '<div class="small mt6">허리춤에 짧은 칼. 눈은 길 끝과 내 주머니를 번갈아 본다.</div></div>' +
        '<div class="grid2 mt8"><button class="btn ghost sm" onclick="ACT.npcThiefTab(\'협박\')">칼자루를 노려본다</button>' +
        '<button class="btn ghost sm" onclick="ACT.npcThiefTab(\'돈 뺏기 막기\')">주머니를 쥔다</button></div>' +
        '<button class="btn ghost wide sm mt6" onclick="closeModal()">헤어질까</button>';
    }
    if (tab === '협박') {
      var ch = Math.round(threatChance() * 100);
      return '<div class="card tight"><div class="small">값을 부르는 자는 셈이 빠르다. 겁을 주면 물러설 수도, 칼을 뽑을 수도 있다.</div>' +
        '<div class="row between mt6"><span>눌러 누를 솜씨</span><b class="hot">' + ch + '%</b></div></div>' +
        '<div class="grid2 mt8"><button class="btn gold sm" onclick="ACT.npcThreat()">칼자루에 손을 얹는다</button>' +
        '<button class="btn ghost sm" onclick="ACT.npcThiefTab(\'이야기\')">뒤로</button></div>';
    }
    if (tab === '돈 뺏기 막기') {
      var amt = demandOf(c);
      var town = !!(window.SCENE && window.SCENE.mode === 'town');
      return '<div class="card tight"><div class="small">도적이 손바닥을 내민다. “주머니를 비워. 다툴 일 없잖아.”</div>' +
        '<div class="row between mt6"><span>부르는 값</span><b class="hot">' + num(amt) + '금화</b></div>' +
        '<div class="row between mt4"><span>내 주머니</span><span>' + num(G.gold || 0) + '금화</span></div></div>' +
        '<div class="grid2 mt8"><button class="btn ' + ((G.gold || 0) >= amt ? 'gold' : 'ghost') + ' sm" onclick="ACT.npcPay()">값을 낸다</button>' +
        '<button class="btn ember sm" onclick="ACT.npcFight()">버틴다 · 칼을 뽑는다</button></div>' +
        (town ? '<button class="btn ghost wide sm mt6" onclick="ACT.npcCallGuard()">경비병을 부른다</button>' : '') +
        '<button class="btn ghost wide sm mt6" onclick="ACT.npcThiefTab(\'이야기\')">뒤로</button>';
    }
    if (tab === '소매치기') {
      var pc = Math.round(stealChance(p.role) * 100);
      return '<div class="card tight"><div class="small">도적의 주머니에는 오늘 걷은 값이 들었을지 모른다. 다만 들키면 그 자리에서 칼이 붙는다.</div>' +
        '<div class="row between mt6"><span>훔칠 솜씨</span><b class="hot">' + pc + '%</b></div>' +
        '<div class="row between mt4"><span>들고 있는 돈</span><span>' + num(p.gold) + '금화</span></div></div>' +
        '<div class="grid2 mt8"><button class="btn gold sm" onclick="ACT.npcSteal()">소매치기</button>' +
        '<button class="btn ghost sm" onclick="ACT.npcThiefTab(\'이야기\')">뒤로</button></div>';
    }
    return '<div class="card tight"><div class="small">먼저 덮치면 길 사람들이 본다. 이기면 주머니를 거두고, 지면 내 것을 잃는다.</div></div>' +
      '<div class="grid2 mt8"><button class="btn ember sm" onclick="ACT.npcFight()">공격해 제압한다</button>' +
      '<button class="btn ghost sm" onclick="ACT.npcThiefTab(\'이야기\')">뒤로</button></div>';
  }
  ACT.npcThiefTab = function (t) {
    var b = document.getElementById('npcBody');
    if (b) b.innerHTML = thiefBody(t);
    var ps = document.querySelectorAll('.npctabs .pill');
    var names = ['이야기', '협박', '돈 뺏기 막기', '소매치기', '덮친다'];
    for (var i = 0; i < ps.length; i++) ps[i].className = 'pill' + (names[i] === t ? ' on' : '');
  };
  /* 도적을 쫓아내거나 잡으면 그 자리에서 사라지고, 그날은 다시 서성대지 않는다 */
  function retireNpc(id) {
    try {
      var sc = window.SCENE || (window.ISO && ISO.scene && ISO.scene());
      if (sc && sc.items) {
        for (var i = sc.items.length - 1; i >= 0; i--) {
          var it = sc.items[i];
          if (!it || it.kind !== 'npc') continue;
          if (it.id !== id && it.key !== 'npc|' + id) continue;
          it.gone = 1;
          if (it.follow) { it.follow.hidden = 1; it.follow.gone = 1; }
          try { if (window.ISO && ISO.removeItem) ISO.removeItem(it.key); } catch (e) { }
          break;
        }
      }
    } catch (e) { }
    try { if (window.npcRetire) npcRetire(id); } catch (e) { }
  }
  function npcFightNow(c) {
    if (!c) return;
    UI.npcFight = {
      id: c.id, name: (c.p && c.p.name) || c.name || '도적',
      gold: (c.p && c.p.gold) || 0, items: ((c.p && c.p.items) || []).slice(0, 3), place: G.place
    };
    try {
      startBattle('bandit', { count: 1, back: UI.view === 'region' ? 'region' : 'hunt' });
      if (window.btlRaidTitle) btlRaidTitle((c.p && c.p.name) || '도적', 'raider');
    } catch (e) { toast('칼이 부딪혔다'); }
    try { var sc = window.SCENE; if (sc && sc.party && window.raiseAlarm) raiseAlarm(sc.party.x, sc.party.y); } catch (e) { }
  }
  ACT.npcThreat = function () {
    var c = UI.npcCtx; if (!c) return;
    var ok = Math.random() < threatChance();
    closeModal();
    if (ok) {
      var got = Math.round(3 + Math.random() * 8);
      gold(got); retireNpc(c.id);
      try { deed('good', 1, c.id); addRep(placeRepKey(), 1); } catch (e) { }
      toast('도적이 물러섰다 · ' + num(got) + '금화를 내놓고 달아난다');
      return;
    }
    toast('도적이 칼을 뽑았다');
    npcFightNow(c);
  };
  ACT.npcPay = function () {
    var c = UI.npcCtx; if (!c) return;
    var amt = demandOf(c);
    if ((G.gold || 0) < amt) {
      closeModal(); toast('금화가 모자란다 · 도적이 칼을 뽑았다');
      npcFightNow(c);
      return;
    }
    gold(-amt); closeModal(); retireNpc(c.id);
    try { deed('trade', 1, c.id); } catch (e) { }
    toast('값을 냈다 · ' + num(amt) + '금화 · 도적이 비켜선다');
  };
  ACT.npcCallGuard = function () {
    var c = UI.npcCtx; if (!c) return;
    var town = !!(window.SCENE && window.SCENE.mode === 'town') || !!(window.tmIsTown && tmIsTown(G.place));
    if (!town) { toast('들판에는 부를 경비병이 없다'); return; }
    closeModal(); retireNpc(c.id);
    try { deed('good', 2, c.id); addRep(placeRepKey(), 3); } catch (e) { }
    try { var sc = window.SCENE; if (sc && sc.party && window.raiseAlarm) raiseAlarm(sc.party.x, sc.party.y); } catch (e) { }
    toast('경비병을 불렀다 · 도적이 달아난다');
  };
  ACT.npcFight = function () {
    var c = UI.npcCtx; if (!c) return;
    closeModal(); npcFightNow(c);
  };
  /* 이기면 도적의 주머니를 거두고 마을이 기억한다 */
  if (window.winBattle) {
    var _npcWin = winBattle;
    winBattle = function () {
      var r = _npcWin.apply(this, arguments);
      try {
        var c = UI.npcFight;
        if (c && UI.battle && UI.battle.won) {
          UI.npcFight = null;
          var g = c.gold || 0, got = [];
          if (g) gold(g);
          (c.items || []).forEach(function (x) {
            try { addItem(x.id, x.n || 1); got.push(itName(x.id) + ' ' + (x.n || 1) + '개'); } catch (e) { }
          });
          try { deed('good', 1, c.id); addRep(placeRepKey(), 2); } catch (e) { }
          retireNpc(c.id);
          toast((c.name || '도적') + '을 제압했다' + (g ? ' · 주머니에서 ' + num(g) + '금화' : '') + (got.length ? ' · ' + got.join(' ') : ''));
          try { if (window.refreshSide) refreshSide(); } catch (e) { }
        }
      } catch (e) { }
      return r;
    };
  }
  if (window.loseBattle) {
    var _npcLose = loseBattle;
    loseBattle = function () {
      var r = _npcLose.apply(this, arguments);
      UI.npcFight = null;
      return r;
    };
  }
})();

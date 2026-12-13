/* ── 포박(捕縛): 비틀거리는 몬스터·짐승·사람을 사로잡는다 ────────
   전투 중 상대가 기진맥진하거나 체력이 바닥나면 '포박' 단추가 열린다.
   잡은 것은 일행(짐승/노예)으로 데리고 가거나, 길들이고, 관청에
   넘겨 현상금을 받거나, 노역·거래에 내놓을 수 있다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* 사로잡은 이의 명부. 예전엔 G.prison 을 썼는데, 세상살이 감옥 기록(G.prison = 재소자)과
     이름이 겹쳐 새 게임에서는 목록이 객체가 되어 포박한 이를 넣지 못했다.
     이제 옛 기록(배열)은 그대로 읽고, 새로 잡은 이는 G.captured 에 둔다. */
  function bag() {
    if (Object.prototype.toString.call(G.prison) === '[object Array]') { if (!G.prisonSeq) G.prisonSeq = 0; return G.prison; }
    if (Object.prototype.toString.call(G.captured) !== '[object Array]') G.captured = [];
    if (!G.prisonSeq) G.prisonSeq = 0;
    return G.captured;
  }
  window.prisonList = bag;

  var BEAST_ART = { wolf: 'dog', wolfalpha: 'dog', fox: 'fox', bear: 'boar', boar: 'boar', deer: 'goat', hare: 'cat', falcon: 'hawk', spider: 'cat', slime: 'cat', treant: 'goat', golem: 'boar' };
  var HUMAN_ART = { human: 1, knight: 1, raider: 1, orc: 1, elf: 1, dwarf: 1, pirate: 1 };
  function kindOf(f) {
    var art = String(f.art || '');
    if (HUMAN_ART[art] || /사람|인간|용병|경비|강도|오크|엘프|드워프/.test((f.family || '') + (f.name || ''))) return 'human';
    return 'beast';
  }

  ACT.bCaptureHint = function () {
    var B = UI.battle; if (!B) return;
    toast('체력을 30% 아래로 떨어뜨리거나 비틀거리게 만들면 포박할 수 있다');
  };

  /* 포박 단추 → 무엇으로 묶을지 */
  ACT.bCapture = function () {
    var B = UI.battle; if (!B || B.done) return;
    var f = B.foe;
    var ready = (f.hp <= f.maxHp * .32) || (B.foeStagger > 0);
    if (!ready) { ACT.bCaptureHint(); return; }
    var tools = [
      ['chain', '사슬로 묶는다', '튼튼하다 · 확률 +18%'],
      ['seal', '봉인 매듭을 친다', '마법이 든 매듭 · 확률 +12%'],
      ['brand', '굴레를 씌운다', '짐승에게 좋다 · 확률 +16%']
    ].filter(function (t) { return hasItem(t[0]); });
    var nm = window.josa ? josa(f.name, '이') : (f.name + '이(가)');
    modal('<h3>포박</h3><p class="lead">' + es(nm) + ' ' + (B.foeStagger > 0 ? '비틀거리고 있다' : '숨이 차오른다') + '.<br>지금 덮치면 사로잡을 수 있다.</p>' +
      '<div class="small">등급 ' + es(f.rank || '일반') + ' · 체력 ' + Math.round(f.hp) + ' / ' + Math.round(f.maxHp) + '</div>' +
      tools.map(function (t) {
        return '<button class="btn wide mb6" onclick="closeModal();A(\'bCaptureDo\',\'' + t[0] + '\')">' + t[1] + ' · ' + t[2] + ' · 남은 ' + itemCount(t[0]) + '</button>';
      }).join('') +
      '<button class="btn wide mb6" onclick="closeModal();A(\'bCaptureDo\',\'\')">맨손으로 덮친다 · 확률 낮음</button>' +
      '<button class="btn ghost wide mt6" onclick="closeModal()">그만두기</button>');
  };

  ACT.bCaptureDo = function (tool) {
    var B = UI.battle; if (!B || B.done) return;
    var f = B.foe;
    if (!((f.hp <= f.maxHp * .32) || (B.foeStagger > 0))) { toast('아직 사로잡기엔 버틴다'); return; }
    if (tool && !hasItem(tool, 1)) { toast('묶을 것이 없다'); return; }
    var p = .5;
    if (B.foeStagger > 0) p += .16;
    if (f.hp <= f.maxHp * .15) p += .12;
    p += ({ chain: .18, seal: .12, brand: .16 }[tool] || 0);
    p += cl((G.level - (f.lv || 1)) * .02, -.2, .2);
    p -= ({ '우두머리': .38, '중간 우두머리': .22, '강적': .1 }[f.rank] || 0);
    p = cl(p, .05, .95);
    if (tool) takeItem(tool, 1);
    pushLog((tool === 'chain' ? '사슬을 던졌다!' : tool === 'seal' ? '봉인 매듭이 감겼다!' : tool === 'brand' ? '굴레를 씌웠다!' : '맨손으로 덮쳤다!'), 'me');
    if (!chance(p)) {
      pushLog((window.josa ? josa(f.name, '이') : f.name) + ' 버티어 냈다 · 포박에 실패했다.', 'sys');
      toast('포박에 실패했다 · 다시 비틀거리게 만들자');
      turnEnd();
      return;
    }
    /* 잡았다 */
    var b = bag();
    G.prisonSeq++;
    var rec = {
      id: 'p' + G.prisonSeq, name: f.name, mon: f.id, art: f.art, rank: f.rank || '일반',
      kind: kindOf(f), lv: f.lv || 1, day: G.day, place: G.place, family: f.family || '',
      mood: 40, work: 0
    };
    b.push(rec);
    G.stats.captured = (G.stats.captured || 0) + 1;
    try { unlockAch('slavemaster'); } catch (e) { }
    try { questProgress('slave', '', 1); } catch (e) { }
    pushLog('『' + f.name + '』을(를) 사로잡았다!', 'sys');
    f.hp = 0; f.captured = 1; f.down = true;
    if (window.aliveFoes && aliveFoes().length) {
      pushLog('남은 적 ' + aliveFoes().length + '명과 계속 싸운다.', 'sys');
      if (window.foePickNext) foePickNext();
      try { if (typeof turnEnd === 'function') turnEnd(); } catch (e) { }
    } else {
      try { if (typeof winBattle === 'function') winBattle(); } catch (e) { }
    }
    setTimeout(function () { captureMenu(rec.id); }, 420);
  };

  function captureMenu(id) {
    var rec = bag().filter(function (x) { return x.id === id; })[0]; if (!rec) return;
    var beast = rec.kind === 'beast';
    modal('<h3>사로잡았다 · ' + es(rec.name) + '</h3>' +
      '<p class="lead">' + (beast ? '숨이 거칠고 눈이 겁에 질려 있다.' : '무릎을 꿇고 고개를 숙였다.') + '</p>' +
      '<div class="small">' + es(rec.rank) + ' · ' + rec.lv + '단계 · ' + (beast ? '짐승' : '사람') + '</div>' +
      '<div class="grid2 mt10">' +
      '<button class="btn gold" onclick="closeModal();A(\'prisonKeep\',\'' + id + '\')">일행으로 데린다</button>' +
      '<button class="btn" onclick="closeModal();A(\'prisonTame\',\'' + id + '\')">길들인다</button>' +
      '<button class="btn" onclick="closeModal();A(\'prisonHand\',\'' + id + '\')">관청에 인계한다</button>' +
      '<button class="btn" onclick="closeModal();A(\'prisonSell\',\'' + id + '\')">노역·거래에 넘긴다</button>' +
      '</div><button class="btn ghost wide mt8" onclick="closeModal();A(\'prisonLater\',\'' + id + '\')">나중에 정한다</button>');
  }
  ACT.prisonMenu = captureMenu;

  function drop(id) {
    var b = bag();
    for (var i = b.length - 1; i >= 0; i--) if (b[i].id === id) b.splice(i, 1);
  }
  ACT.prisonLater = function (id) {
    toast('포로 목록에 두었다 · 일행 화면에서 다시 정할 수 있다');
    if (UI.battle) { UI.battle = null; }
    try { go(UI.view === 'battle' ? 'region' : UI.view); } catch (e) { }
  };
  /* 일행으로: 짐승은 길든 짐승, 사람은 노예(또는 용병)로 */
  ACT.prisonKeep = function (id) {
    var rec = bag().filter(function (x) { return x.id === id; })[0]; if (!rec) return;
    try {
      if (rec.kind === 'beast') {
        var sp = BEAST_ART[rec.art] || 'dog';
        if (!window.BEASTSP || !BEASTSP[sp]) sp = 'dog';
        G.beastSeq = (G.beastSeq || 0) + 1;
        var bid = 'b' + G.beastSeq;
        var st = beastStat({ sp: sp, level: 1 });
        G.beasts[bid] = { id: bid, sp: sp, name: rec.name, level: 1, exp: 0, hp: st.hp, hunger: 70, mood: 45, role: '', tamed: 1, days: 0 };
        if (G.activeBeasts.length < 2) G.activeBeasts.push(bid);
        toast(rec.name + '이(가) 무리에 들었다 · 짐승 화면에서 부릴 수 있다');
      } else if (window.SLAVESP && SLAVESP[rec.mon]) {
        G.slaveSeq++;
        var sid = 's' + G.slaveSeq;
        var st2 = slaveStat({ sp: rec.mon, level: 1, up: 0 });
        G.slaves[sid] = { id: sid, sp: rec.mon, name: rec.name, level: 1, exp: 0, loyalty: 40, hp: st2.hp, up: 0, days: 0 };
        if (G.activeSlaves.length < 2) G.activeSlaves.push(sid);
        toast(rec.name + '을(를) 노예로 삼았다 · 육성 화면에서 부릴 수 있다');
      } else {
        /* 이름 모를 사람: 용병으로 무리에 넣는다 */
        G.band = G.band || { members: [], cap: 8, food: 0, water: 0, morale: 60, contracts: [], rivals: {} };
        G.band.members = G.band.members || [];
        G.band.members.push({
          id: 'bm' + Date.now() % 100000, name: rec.name, origin: (REG[rec.place] && REG[rec.place].name) || '어딘가',
          person: '사로잡힌 자', spec: '싸움', wage: 20, atk: 7, def: 4, hp: 46, injury: 1, trust: 30, morale: 45, lv: rec.lv, exp: 0, prisoner: 1
        });
        toast(rec.name + '이(가) 무리에 섰다 · 믿음은 낮다');
      }
    } catch (e) { toast('데려가지 못했다'); }
    drop(id);
    if (window.autoSave) autoSave();
    render();
  };
  /* 길들이기: 시간과 돈을 들여 따르게 만든다 */
  ACT.prisonTame = function (id) {
    var rec = bag().filter(function (x) { return x.id === id; })[0]; if (!rec) return;
    var cost = 10 + rec.lv * 2;
    if (G.gold < cost) { toast('값이 모자란다 · ' + cost + '금화'); return; }
    gold(-cost);
    advance(2);
    rec.mood = cl((rec.mood || 30) + 25, 0, 100);
    toast(rec.name + '이(가) 조금 따랐다 · 기분 ' + rec.mood);
    if (window.autoSave) autoSave();
    render();
  };
  /* 관청 인계: 현상범·몬스터를 넘기고 값을 받는다 */
  ACT.prisonHand = function (id) {
    var rec = bag().filter(function (x) { return x.id === id; })[0]; if (!rec) return;
    var pay = 25 + rec.lv * 9 + (rec.rank === '우두머리' ? 120 : rec.rank === '중간 우두머리' ? 60 : 0);
    modal('<h3>관청에 인계</h3><p class="lead">서기가 명단을 적고 사례금 ' + pay + '금화를 내민다.<br>“수고했소. 이자는 법대로 다루겠소.”</p>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();ACT.prisonHandDo(\'' + id + '\',' + pay + ')">인계한다</button>' +
      '<button class="btn ghost" onclick="closeModal()">그만두기</button></div>');
  };
  ACT.prisonHandDo = function (id, pay) {
    gold(pay);
    try { addRep(placeRepKey(), 3); } catch (e) { }
    try { if (window.moralInit) moralInit().good += 3; } catch (e) { }
    var rec = bag().filter(function (x) { return x.id === id; })[0];
    toast((rec ? rec.name : '포로') + '을(를) 관청에 넘겼다 · ' + pay + '금화');
    drop(id);
    if (window.autoSave) autoSave();
    render();
  };
  /* 노역·거래: 값을 받고 넘긴다 */
  ACT.prisonSell = function (id) {
    var rec = bag().filter(function (x) { return x.id === id; })[0]; if (!rec) return;
    var pay = 18 + rec.lv * 7;
    gold(pay);
    toast(rec.name + '을(를) 노역장에 넘겼다 · ' + pay + '금화');
    try { if (window.moralInit) moralInit().bad = (moralInit().bad || 0) + 1; } catch (e) { }
    drop(id);
    if (window.autoSave) autoSave();
    render();
  };

  /* 일행 화면 아래에 포로 목록 */
  var oldParty = VIEWS.party;
  if (oldParty) VIEWS.party = function (sc) {
    oldParty(sc);
    var b = bag();
    if (!b.length) return;
    var pad = sc.querySelector('.pad'); if (!pad) return;
    var h = '<div class="sechead"><span>포로 · ' + b.length + '명</span></div>';
    b.forEach(function (r) {
      h += '<div class="item"><span class="ic">' + (r.kind === 'beast' ? '🐾' : '⛓') + '</span>' +
        '<span class="grow"><span class="nm">' + es(r.name) + ' <em style="opacity:.7">' + es(r.rank) + '</em></span>' +
        '<span class="ds">' + r.lv + '단계 · ' + (r.kind === 'beast' ? '짐승' : '사람') + ' · 기분 ' + Math.round(r.mood || 30) + ' · ' + (r.day) + '일째 잡았다</span></span>' +
        '<button class="btn sm gold" onclick="A(\'prisonKeep\',\'' + r.id + '\')">일행</button>' +
        '<button class="btn sm" onclick="A(\'prisonHand\',\'' + r.id + '\')">인계</button></div>';
    });
    var d = document.createElement('div');
    d.innerHTML = h;
    pad.appendChild(d);
  };
})();

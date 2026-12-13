/* ── 캐릭터 창 새 그림 · 몬스터 모습 · 수중 동굴·지하 마을 지도 ── */
(function () {
  'use strict';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function r1(n) { return Math.round(n * 10) / 10; }
  function sh(c, k) { var h = String(c).replace('#', ''); var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16); function f(v) { v = Math.round(cl(v * k, 0, 255)); var s = v.toString(16); return s.length < 2 ? '0' + s : s; } return '#' + f(r) + f(g) + f(b); }

  /* ══ 캐릭터 창 (내 모습) — 붓그림 전신 ══════ */
  var DIRN = ['앞', '오른쪽', '뒤', '왼쪽'];
  function escv(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* 명성: 지역별로 쌓이므로 합해서 보여 준다 (예전엔 통째로 찍혀 [object Object]가 나왔다) */
  function renownSum() {
    var r = (window.G && G.renown) || {}, s = 0;
    if (typeof r === 'number') return Math.round(r);
    Object.keys(r).forEach(function (k) { s += (Number(r[k]) || 0); });
    return Math.round(s);
  }
  function raceName() {
    if (!G || !G.race || G.race === 'human') return '';
    if (window.raceById && window.RACES) { var r = raceById(G.race); if (r) return r.name; }
    return G.raceName || '';
  }
  function bigArt() {
    var url = window.raceBigUrl ? raceBigUrl(G.race) : 'img/map/char-hero.jpg';
    var plate = window.raceArtIsPlate ? raceArtIsPlate(G.race) : false;
    return '<div class="heroart' + (plate ? ' mn' : '') + '"><img src="' + url + '" alt="" decoding="async"><i></i></div>';
  }
  function renderHero(sc) {
    if (!G) { go('title'); return; }
    var dir = UI.cvDir || 0;
    var e = window.eff ? eff() : { hp: 60, mp: 30, atk: 0, def: 0, agi: 0 };
    var eq = G.equip || {};
    if (G.monster) return renderHeroMonster(sc, dir, e);
    function row(nm, id) {
      var it = ITEMS[id];
      return '<div class="cvrow"><span class="cvslot">' + nm + '</span><span class="grow">' + (it ? escv(it.name) : '비어 있음') +
        (it && G.qual && G.qual[id] ? ' · ' + G.qual[id] : '') + '</span><span class="small">' + (it ? ((it.atk ? '공 ' + it.atk + ' ' : '') + (it.def ? '방 ' + it.def : '')) : '') + '</span></div>';
    }
    var L = window.lookGet ? lookGet() : null;
    var jobN = (G.job && JOBS[G.job.main]) ? JOBS[G.job.main].name : '';
    var h = '<div class="pad" style="padding-bottom:4px"><div class="actline">내 캐릭터</div>' +
      '<h2 style="font-size:21px;color:var(--gold3);margin-top:2px">' + escv(G.name) + ' · ' + G.level + '단계</h2>' +
      '<div class="small">' + (raceName() ? raceName() + ' · ' : '') + (G.path && PATHS[G.path] ? PATHS[G.path].name : '') + (jobN ? ' · ' + jobN : '') + ' · ' + (isNight() ? '밤' : '낮') + '</div></div>' +
      '<div class="cvwrap">' + bigArt() +
      (L ? '<div class="cvwear">' + escv(lookWord(L)) + '</div>' : '') +
      '<div class="cvbtns"><button onclick="go(\'look\')">꾸미기</button><button onclick="go(\'party\')">일행으로</button></div></div>' +
      '<div class="pad"><div class="sechead"><span>입은 것</span></div>' +
      row('무기', eq.weapon) + row('갑옷', eq.armor) + row('장신구', eq.charm) +
      '<div class="sechead"><span>능력치</span></div><div class="grid2">' +
      '<div class="cvstat">체력<b>' + Math.ceil(G.hp) + ' / ' + e.hp + '</b></div>' +
      '<div class="cvstat">마력<b>' + Math.round(G.mp) + ' / ' + e.mp + '</b></div>' +
      '<div class="cvstat">공격<b>' + (e.atk || 0) + '</b></div>' +
      '<div class="cvstat">방어<b>' + (e.def || 0) + '</b></div>' +
      '<div class="cvstat">민첩<b>' + (e.agi || 0) + '</b></div>' +
      '<div class="cvstat">명성<b>' + renownSum() + '</b></div></div>' +
      '<div class="grid2 mt10"><button class="btn" onclick="go(\'party\')">일행으로</button><button class="btn" onclick="go(\'look\')">모습 꾸미기</button></div>' +
      '</div>';
    sc.innerHTML = h;
  }
  /* 내가 고른 옷차림을 한 줄로 */
  function lookWord(L) {
    var c = (window.LOOK_OPT && LOOK_OPT.cloth) ? LOOK_OPT.cloth.filter(function (x) { return x[1] === L.cloth; })[0] : null;
    var w = (window.LOOK_OPT && LOOK_OPT.weapon) ? LOOK_OPT.weapon.filter(function (x) { return x[1] === L.weapon; })[0] : null;
    return (c ? c[0] : '옷') + ' · ' + (window.colorName ? colorName(L.clothColor) : '제 빛') + '빛 · ' + (w ? w[0] : '맨손') + (L.cape !== '없음' ? ' · 망토' : '');
  }
  function monsterRaceOf() {
    var m = G.monster; if (!m) return null;
    var list = window.MONSTER_RACES || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === m.id) return list[i];
    return null;
  }
  function renderHeroMonster(sc, dir, e) {
    var m = G.monster, r = monsterRaceOf();
    var art = window.figUrl ? window.figUrl(m.art) : 'img/btl/goblin.png';
    var rows = (window.MONSTER_FIELDS || []).map(function (f) {
      return '<div class="cvstat">' + f[1] + '<b style="font-size:13px">' + escv((m.look && m.look[f[0]]) || '정해지지 않음') + '</b></div>';
    }).join('');
    sc.innerHTML = '<div class="pad" style="padding-bottom:4px"><div class="actline">내 캐릭터</div>' +
      '<h2 style="font-size:21px;color:var(--gold3);margin-top:2px">' + escv(G.name) + ' · ' + G.level + '단계</h2>' +
      '<div class="small">몬스터 · ' + escv(m.n) + ' · 성체 · ' + DIRN[dir] + '에서 봄</div></div>' +
      '<div class="cvwrap"><div class="mnbig"><img src="' + art + '" alt="" style="transform:scaleX(' + (dir === 1 || dir === 2 ? -1 : 1) + ')' + (dir === 2 ? ';filter:brightness(.76) saturate(.85)' : '') + '" decoding="async"></div>' +
      '<div class="cvbtns"><button onclick="A(\'cvTurn\',-1)">◀ 돌리기</button><button onclick="A(\'cvTurn\',1)">돌리기 ▶</button></div>' +
      '<div class="cvbtns"><button onclick="UI.v29Browse=0;go(\'monsterlook\')">몸 고치기</button><button onclick="go(\'party\')">일행으로</button></div></div>' +
      '<div class="pad"><div class="sechead"><span>내 몬스터</span></div>' +
      '<div class="small">' + escv(m.body || '') + '</div>' +
      '<div class="small">먹이 ' + escv(m.diet || '') + ' · 사는 곳 ' + escv(m.home || '') + ' · ' + escv(m.pack || '') + (r && r.jobs ? ' · ' + r.jobs.join(' · ') : '') + '</div>' +
      '<div class="sechead"><span>능력치</span></div><div class="grid2">' +
      '<div class="cvstat">체력<b>' + Math.ceil(G.hp) + ' / ' + e.hp + '</b></div>' +
      '<div class="cvstat">마력<b>' + Math.round(G.mp) + ' / ' + e.mp + '</b></div>' +
      '<div class="cvstat">공격<b>' + (e.atk || 0) + '</b></div>' +
      '<div class="cvstat">방어<b>' + (e.def || 0) + '</b></div>' +
      '<div class="cvstat">민첩<b>' + (e.agi || 0) + '</b></div>' +
      '<div class="cvstat">명성<b>' + renownSum() + '</b></div></div>' +
      '<div class="sechead"><span>생김새 18가지</span></div><div class="grid2">' + rows + '</div>' +
      '<button class="btn ghost wide mt10" onclick="UI.v29Browse=0;go(\'monsterlook\')">몸을 고친다</button></div>';
  }
  VIEWS.hero = renderHero;
  var oldStatus = VIEWS.status;
  VIEWS.status = function (sc) {
    oldStatus(sc);
    sc.innerHTML = '<div class="pad" style="padding-bottom:0"><div class="grid2"><button class="btn gold" onclick="go(\'hero\')">캐릭터를 크게 본다</button><button class="btn" onclick="go(\'look\')">꾸미기</button></div></div>' + sc.innerHTML;
  };

  /* ══ 몬스터 모습: 붓그림 + 생김새 18가지 ═══════ */
  function monsOf() {
    if (!window.MON) return [];
    return Object.keys(MON).filter(function (k) { return MON[k] && !MON[k].hidden; });
  }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  /* 전투·들판 그림에서 대표 빛을 골라 둔 표 (화면에 영문·번호가 새지 않게 이름으로 적는다) */
  var ART_COLOR = {
    goblin: '#6a8a4a', wolf: '#6a7078', bear: '#4a3626', boar: '#5a4a3a', deer: '#8a6a44', hare: '#8a7a6a',
    falcon: '#6a6a72', dragon: '#7a4a3a', ghost: '#8aa8c0', golem: '#6a6a72', skeleton: '#c9c2ad',
    slime: '#6a9a6a', spider: '#4a3a4a', treant: '#4a5a3a', raider: '#7a5a44', hero: '#8a6a4a'
  };
  function traits(m) {
    var art = String(m.art || ''), h = hash(m.id || (m.name + '')), r = function (n) { return (h >> n) & 7; };
    var key = window.BTL_FIG && window.BTL_FIG[m.art] ? window.BTL_FIG[m.art] : (m.art || 'goblin');
    return {
      horn: r(0) % 3 === 0 ? '없음' : r(0) % 3 === 1 ? '작은 뿔' : '큰 뿔',
      wing: /dragon|demon|ghost|bird|falcon/.test(art) ? '있음' : (r(1) === 0 ? '작은 날개' : '없음'),
      scale: /dragon|lizard|snake/.test(art) ? '비늘' : '살갗',
      tail: /dragon|lizard|snake|wolf/.test(art) ? '긴 꼬리' : (r(2) % 3 === 0 ? '짧은 꼬리' : '없음'),
      size: m.lv > 16 ? '집만 함' : m.lv > 10 ? '사람보다 큼' : m.lv > 6 ? '사람만 함' : '작음',
      color: window.colorName ? window.colorName(ART_COLOR[key] || '#6a7078') : '잿빛',
      heads: m.heads || (r(3) === 0 ? 2 : 1),
      eyes: 2 + (r(4) % 4 === 0 ? 2 : 0),
      legs: /snake|ghost/.test(art) ? 0 : 2 + (r(5) % 3 === 0 ? 2 : 0),
      arms: /wolf|bear/.test(art) ? '앞발' : /snake/.test(art) ? '없음' : '두 팔',
      armor: (m.def || 4) > 10 ? '단단한 껍질' : (m.def || 4) > 6 ? '가죽' : '없음',
      weapon: /knight|goblin|human|demon|raider/.test(art) ? '무기' : '발톱',
      fur: /wolf|bear|boar/.test(art) ? '털' : '없음',
      claws: /wolf|bear|dragon|lizard/.test(art) ? '날카로움' : '보통',
      ears: /wolf|bear|hare/.test(art) ? '뾰족' : '보통',
      teeth: /wolf|dragon|bear/.test(art) ? '송곳니' : '보통',
      spike: /dragon|golem/.test(art) ? '등판 가시' : '없음',
      glow: /ghost|slime|golem/.test(art) ? '발광' : '없음'
    };
  }
  function renderMonster(sc) {
    var ids = monsOf();
    var own = G && G.monster ? G.monster : null;
    var cur = UI.monId && MON[UI.monId] ? UI.monId : (own && MON[own.id] ? own.id : ids[0]);
    var m = MON[cur] || { id: 'wolf', name: '들늑대', lv: 2, art: 'wolf', def: 4 };
    var t = traits(m), dir = UI.monDir || 0;
    var art = window.figUrl ? window.figUrl(m.art) : 'img/btl/goblin.png';
    var rows = [['뿔', t.horn], ['날개', t.wing], ['비늘', t.scale], ['꼬리', t.tail], ['몸집', t.size], ['머리', t.heads + '개'], ['눈', t.eyes + '개'], ['다리', t.legs + '개'], ['팔', t.arms], ['껍질', t.armor], ['무기', t.weapon], ['털', t.fur], ['발톱', t.claws], ['귀', t.ears], ['이빨', t.teeth], ['등판', t.spike], ['빛', t.glow], ['빛깔', t.color]];
    var fam = m.family || '';
    var hab = (m.habitat || []).map(function (p) { return (window.REG && REG[p] && REG[p].name) || p; }).join('·');
    var h = '<div class="pad" style="padding-bottom:4px"><div class="actline">몬스터 모습</div>' +
      '<h2 style="font-size:20px;color:var(--gold3);margin-top:2px">' + escv(m.name) + ' · ' + m.lv + '단계</h2>' +
      '<div class="small">' + (fam ? escv(fam) + ' · ' : '') + (hab ? escv(hab) + ' · ' : '') + DIRN[dir] + '에서 봄</div></div>' +
      '<div class="cvwrap"><div class="mnbig"><img src="' + art + '" alt="" style="transform:scaleX(' + (dir === 1 || dir === 2 ? -1 : 1) + ')' + (dir === 2 ? ';filter:brightness(.76) saturate(.85)' : '') + '" decoding="async"></div>' +
      '<div class="cvbtns"><button onclick="A(\'monTurn\',-1)">◀ 돌리기</button><button onclick="A(\'monTurn\',1)">돌리기 ▶</button></div>' +
      '<div class="small" style="text-align:center;margin-top:4px">그림 한 장을 좌우로 돌려 본다 · 뒤는 등 쪽이 어둡다</div></div>' +
      '<div class="pad"><div class="sechead"><span>생김새 18가지</span></div><div class="grid2">' +
      rows.map(function (x) { return '<div class="cvstat">' + x[0] + '<b style="font-size:13.5px">' + escv(x[1]) + '</b></div>'; }).join('') + '</div>' +
      '<div class="sechead"><span>다른 것 보기</span></div><div class="mngrid sm">' +
      ids.slice(0, 24).map(function (k) {
        var art2 = window.figUrl ? window.figUrl(MON[k].art) : 'img/btl/goblin.png';
        return '<button class="mnc' + (k === cur ? ' on' : '') + '" onclick="UI.monId=\'' + k + '\';render()">' +
          '<span class="mnfig"><img src="' + art2 + '" alt="" loading="lazy"></span><b>' + escv(MON[k].name) + '</b><i>' + MON[k].lv + '단계</i></button>';
      }).join('') + '</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'knowledge\')">지식으로</button></div>';
    sc.innerHTML = h;
  }
  VIEWS.monsterlook = renderMonster;
  ACT.monTurn = function (d) { UI.monDir = ((UI.monDir || 0) + d + 4) % 4; render(); };
  ACT.cvTurn = function (d) { UI.cvDir = ((UI.cvDir || 0) + d + 4) % 4; render(); };

  /* ══ 수중 동굴 · 지하 마을 길 ═══════════════ */
  if (window.DUNGEONS) {
    var has = {};
    DUNGEONS.forEach(function (d) { has[d.id] = 1; });
    if (!has['uw1']) DUNGEONS.push({ id: 'uw1', name: '가라앉은 수중 동굴', region: 'lake', kind: '수중 유적', floors: 6, lv: 12, boss: 'lakeeye', seed: 201, story: '물 밑으로 이어진 굴. 숨이 다하면 물 밖으로 끌려 나온다.' });
    if (!has['uc1']) DUNGEONS.push({ id: 'uc1', name: '땅속 마을 길', region: 'canyon', kind: '지하 도시', floors: 5, lv: 8, boss: 'golemking', seed: 202, story: '내가 판 굴과 이어진 옛 지하 마을. 공기와 물길을 살펴야 한다.' });
  }
  function airInit() {
    if (!G.dun) return;
    if (G.dun.air === undefined) G.dun.air = 100;
    if (G.dun.pressure === undefined) G.dun.pressure = 0;
  }
  function isWaterDun() {
    var d = window.dunById2 ? dunById2(G.dun && G.dun.cur) : null;
    return d && /수중|물/.test(d.kind || '');
  }
  var oldDun = VIEWS.dun2;
  VIEWS.dun2 = function (sc) {
    oldDun(sc);
    if (!G || !G.dun) return;
    airInit();
    var d = dunById2(G.dun.cur); if (!d) return;
    var under = /수중/.test(d.kind || ''), city = /지하/.test(d.kind || '');
    var bar = '<div class="pad" style="padding-top:0"><div class="btlhud">' +
      '<div class="row between"><b style="font-size:13.5px;color:#f0dcae">' + esc(d.name) + '</b><span class="small">' + G.dun.floor + '층 / ' + d.floors + '층</span></div>' +
      (under ? '<div class="btlbar" style="margin-top:5px"><i style="width:' + cl(G.dun.air, 0, 100) + '%;background:linear-gradient(180deg,#8fd0e8,#3a7a94)"></i><span>숨 ' + Math.round(G.dun.air) + '</span></div>' +
        '<div class="small">수압 ' + Math.round(G.dun.pressure) + ' · 깊을수록 숨이 빨리 준다 · 공기 구멍에서 회복한다</div>' : '') +
      (city ? '<div class="small">공기 ' + Math.round((G.ucity && G.ucity.air) || 80) + ' · 물길 ' + Math.round((G.ucity && G.ucity.water) || 0) + ' · 버팀목 ' + ((G.ucity && G.ucity.supports) || 0) + '</div>' : '') +
      '<div class="grid2 mt6">' +
      (under ? '<button class="btn sm" onclick="A(\'dunBreath\')">숨 고르기 (금화 5)</button>' : '') +
      (city ? '<button class="btn sm" onclick="go(\'ucity\')">지하 마을 살림</button>' : '') +
      '<button class="btn sm" onclick="go(\'world\')">던전 목록</button></div></div></div>';
    sc.innerHTML = sc.innerHTML.replace(/(<div class="pad"[^>]*>[\s\S]*?던전 목록으로<\/div>)/, function (mm) { return bar; });
    if (sc.innerHTML.indexOf('숨 ') < 0) sc.innerHTML = bar + sc.innerHTML;
  };
  function spendMove() {
    if (!G || !G.dun || !isWaterDun()) return;
    airInit();
    G.dun.air = Math.max(0, G.dun.air - (2 + Math.floor(G.dun.floor / 2)));
    G.dun.pressure += 3;
    if (G.dun.air <= 0) {
      G.hp = Math.max(1, Math.round(G.hp * .5));
      G.dun.air = 40; G.dun.floor = 1;
      toast('숨이 끊겨 정신을 잃었다 · 겨우 물 밖으로 끌려 나왔다');
      go('region');
    }
  }
  var oldDmGo = ACT.dmGo, oldDunMove = ACT.dunMove;
  ACT.dmGo = function (x, y) { oldDmGo(x, y); spendMove(); };
  ACT.dunMove = function (dx, dy) { oldDunMove(dx, dy); spendMove(); };
  ACT.dunBreath = function () {
    if (G.gold < 5) { toast('금화가 모자란다'); return; }
    gold(-5); airInit();
    G.dun.air = Math.min(100, G.dun.air + 35);
    toast('숨을 골랐다 · 숨 ' + Math.round(G.dun.air)); render();
  };
  // 파티·던전 어디서든 수중 동굴로
  var oldWorld = VIEWS.world;
  if (oldWorld) VIEWS.world = function (sc) {
    oldWorld(sc);
    sc.innerHTML = '<div class="pad" style="padding-bottom:0"><div class="grid2">' +
      '<button class="btn gold" onclick="A(\'enterUW\')">수중 동굴로 들어간다</button>' +
      '<button class="btn" onclick="A(\'enterUC\')">지하 마을 길로 들어간다</button></div></div>' + sc.innerHTML;
  };
  ACT.enterUW = function () {
    if (!G.dun) dunInit();
    if (G.dun.floor !== 1) G.dun.air = 100;
    G.dun.air = 100; G.dun.pressure = 0;
    dunEnter2('uw1');
  };
  ACT.enterUC = function () {
    if (!G.dun) dunInit();
    dunEnter2('uc1');
  };
  var oldUcity = VIEWS.ucity;
  VIEWS.ucity = function (sc) {
    oldUcity(sc);
    if (!(G.ucity && G.ucity.start)) return;
    sc.innerHTML = '<div class="pad" style="padding-bottom:0"><button class="btn gold wide" onclick="A(\'enterUC\')">굴 지도로 걸어 다닌다</button></div>' + sc.innerHTML;
  };
})();

/* ── 컴퓨터 키보드·마우스 휠 ─────────────────────── */
(function () {
  'use strict';
  function modalOn() { var m = document.getElementById('modal'); return !!(m && m.classList.contains('on')); }
  function firstModalButton() {
    var m = document.getElementById('modal'); if (!m) return null;
    var b = m.querySelector('button.btn.gold, button.btn.ember, button.btn');
    return b;
  }
  document.addEventListener('keydown', function (e) {
    if (!window.G) return;
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    var k = e.key;
    if (k === 'Escape') {
      if (modalOn()) { closeModal(); e.preventDefault(); return; }
      if (UI.view === 'battle' && window.ACT && ACT.bFlee) { }
      if (['shop', 'forge', 'kitchen', 'inn', 'bag', 'party', 'knowledge', 'codex', 'quest', 'ach', 'tales', 'world'].indexOf(UI.view) >= 0) { go('region'); e.preventDefault(); }
      return;
    }
    if (k === 'Enter' || k === ' ') {
      if (modalOn()) { var b = firstModalButton(); if (b) { b.click(); e.preventDefault(); } return; }
      if (UI.view === 'story' && window.ACT && ACT.nextLine) { ACT.nextLine(); e.preventDefault(); return; }
    }
    // 전투: 숫자키
    if (UI.view === 'battle' && /^[1-9]$/.test(k)) {
      var map = { '1': 'bAttack', '2': 'bSkill', '3': 'openSpellbook', '4': 'bGuard', '5': 'bItem', '6': 'bFlee', '7': 'btlWait' };
      if (map[k] && ACT[map[k]]) { A(map[k]); e.preventDefault(); }
      return;
    }
    // 이동
    var dx = 0, dy = 0;
    if (k === 'ArrowUp') dy = -1; else if (k === 'ArrowDown') dy = 1;
    else if (k === 'ArrowLeft') dx = -1; else if (k === 'ArrowRight') dx = 1;
    if (!dx && !dy) return;
    if (UI.view === 'region' && window.tmIsTown && tmIsTown(G.place)) { A('twStep', dx, dy); e.preventDefault(); }
    else if (UI.view === 'map') { A('wwStep', dx, dy); e.preventDefault(); }
    else if (UI.view === 'dun2') { A('dunMove', dx, dy); e.preventDefault(); }
    else if (UI.view === 'field' || UI.view === 'mine') {
      var h = document.getElementById('bwHost');
      if (h) { h.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
      e.preventDefault();
    } else if (UI.view === 'bigmap') {
      UI.bmPanX = (UI.bmPanX || 0) + dx * 60; UI.bmPanY = (UI.bmPanY || 0) + dy * 60; render(); e.preventDefault();
    }
  });
  // 마우스 휠: 지도 확대·축소
  document.addEventListener('wheel', function (e) {
    if (!window.G) return;
    var t = e.target; if (!t || !t.closest) return;
    if (!t.closest('#tmMap, #bmMap, .tmwrap')) return;
    if (UI.view === 'bigmap') {
      UI.bmZoom = Math.max(.8, Math.min(6, (UI.bmZoom || 1) * (e.deltaY < 0 ? 1.12 : .89)));
      render(); e.preventDefault();
    } else if (UI.view === 'map') {
      UI.wmZoom = Math.max(1, Math.min(4.2, (UI.wmZoom || 1.9) * (e.deltaY < 0 ? 1.1 : .91)));
      render(); e.preventDefault();
    } else if (UI.view === 'region') {
      UI.tmZoom = Math.max(1, Math.min(3.2, (UI.tmZoom || 1) * (e.deltaY < 0 ? 1.1 : .91)));
      render(); e.preventDefault();
    }
  }, { passive: false });
  // 화면 아래 키 안내 (컴퓨터에서만 보인다)
  document.addEventListener('DOMContentLoaded', function () { });
  setInterval(function () {
    try {
      if (!G || UI.view === 'title' || UI.view === 'path') return;
      var sc = document.getElementById('screen'); if (!sc) return;
      var help = document.getElementById('keyhelp');
      if (!help) {
        help = document.createElement('div'); help.id = 'keyhelp'; help.className = 'keyhelp';
        help.innerHTML = '<span><kbd>←↑↓→</kbd>이동</span><span><kbd>엔터</kbd>확인·다음</span>' +
          '<span><kbd>에스크</kbd>닫기</span><span><kbd>1</kbd>~<kbd>7</kbd>전투 기술</span><span>휠로 지도 확대</span>';
        sc.appendChild(help);
      }
    } catch (e) { }
  }, 1500);
})();

/* 첫 손길에 소리를 열어 둔다 */
(function () {
  function unlock() { window.__userAct = 1; }
  document.addEventListener('pointerdown', unlock, { once: true });
  document.addEventListener('keydown', unlock, { once: true });
})();

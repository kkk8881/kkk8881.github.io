/* ── 화면 그리기 ───────────────────────────── */
VIEWS = VIEWS || {};
var ICON = {
  story: '<svg viewBox="0 0 24 24"><path d="M4 5h7v15H4zM13 5h7v15h-7z"/><path d="M11 5v15"/></svg>',
  map: '<svg viewBox="0 0 24 24"><path d="M9 4 4 6v14l5-2 6 2 5-2V4l-5 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  status: '<svg viewBox="0 0 24 24"><path d="M12 3l3 6 6 .8-4.5 4.3 1.2 6L12 17l-5.7 3.1 1.2-6L3 9.8 9 9z"/></svg>',
  record: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18H6z"/><path d="M9 7h6M9 11h6M9 15h4"/></svg>',
  city: '<svg viewBox="0 0 24 24"><path d="M3 21V9l5-3v15M8 21V4l6 3v14M14 21V10l7 2v9"/><path d="M3 21h18"/></svg>',
  camp: '<svg viewBox="0 0 24 24"><path d="M12 3 3 21h18L12 3z"/><path d="M12 10v11"/></svg>'
};
function bar(cls, cur, max, label) {
  return '<div class="bar ' + cls + '"><i style="width:' + clamp(cur / max * 100, 0, 100) + '%"></i><span>' + label + '</span></div>';
}
function hudHtml() {
  var e = eff();
  var s = '<div class="hudrow"><div class="hudname">' + esc(G.name) + ' · ' + G.level + '단계' + (G.path === 'soldier' ? ' · ' + rankName() : '') + '</div>' +
    '<div class="hudgold">금화 <b>' + num(G.gold) + '</b></div></div>' +
    '<div class="bars">' + bar('', G.hp, e.hp, '체력 ' + Math.ceil(G.hp) + '/' + e.hp) + bar('mp', G.mp, e.mp, '마력 ' + Math.round(G.mp) + '/' + e.mp) + '</div>' +
    /* v65 패치3: 상단 HUD — 장소만 늘 보이고 날짜·날씨·배부름 같은 보조 수치는 '자세히'를 눌러 펼친다 */
    '<div class="hudtags v65hudtags"><span class="tag">' + (REG[G.place] ? REG[G.place].name : '') + '</span>' +
    '<button type="button" class="tag v65hudmore" onclick="A(\'v65HudMore\')" aria-expanded="' + (UI.hudMore ? 'true' : 'false') + '">' + (UI.hudMore ? '접기 ▴' : '자세히 ▾') + '</button>' +
    '<span class="v65hudrest' + (UI.hudMore ? ' on' : '') + '"><span class="tag">' + G.day + '일째 ' + G.season + ' · ' + timeName() + '</span><span class="tag">' + G.weather + '</span>' +
    '<span class="tag ' + (G.hunger < 25 ? 'hot' : '') + '">배부름 ' + Math.round(G.hunger) + '</span>' + (UI.autoAt ? '<span class="tag">자동 저장됨</span>' : '') + '</span></div>' +
    '<div class="hudtags" style="margin-top:4px"><span class="tag hot" style="flex:1">지금 할 일 · ' + esc(objective()) + '</span></div>';
  return s;
}
function navHtml() {
  var items = [[ 'story', '이야기', ICON.story], ['map', '지도', ICON.map], ['bag', '가방', ICON.bag], [G.city.founded || G.flags.taesu ? 'city' : 'status', G.city.founded || G.flags.taesu ? '영지' : '상태', G.city.founded || G.flags.taesu ? ICON.city : ICON.status], ['record', '기록', ICON.record]];
  return items.map(function (it) {
    var on = (UI.view === it[0] || (it[0] === 'record' && ['quest', 'codex', 'love', 'ach', 'save', 'settings', 'prisoners'].indexOf(UI.view) >= 0) || (it[0] === 'bag' && UI.view === 'bag') || (it[0] === 'city' && ['city', 'camp', 'tower', 'trade'].indexOf(UI.view) >= 0)) ? ' class="on"' : '';
    return '<button' + on + ' onclick="A(\'nav\',\'' + it[0] + '\')">' + it[2] + '<span>' + it[1] + '</span></button>';
  }).join('');
}
ACT.nav = function (v) {
  if (v === 'story') { if (!G.story) { go('map'); return; } go('story'); return; }
  if (v === 'record') { go('quest'); return; }
  if (v === 'city') { go(G.flags.soldierpath && !G.city.founded ? 'camp' : 'city'); return; }
  go(v);
};

/* ── 제목·길 선택 ──────────────────────────── */
function renderTitle(sc) {
  var has = hasSave('auto') || hasSave('slot1');
  sc.innerHTML = '<div class="title">' +
    '<div class="embers">' + emberSvg() + '</div>' +
    '<div class="saga">잿 불 의 서</div>' +
    '<h1>검과 비술의<br>모험</h1>' +
    '<p class="lead">불이 꺼진 뒤에도 재는 남는다.<br>재 위에 선 자가 무엇을 세울지,<br>그것이 이 이야기의 끝이다.</p>' +
    '<div class="btns">' +
    (has ? '<button class="btn gold wide" onclick="A(\'titleContinue\')">이어서 하기</button>' : '') +
    '<button class="btn ' + (has ? 'ghost' : 'gold') + ' wide" onclick="A(\'titleNew\')">새로 시작하기</button>' +
    '<button class="btn ghost wide" onclick="A(\'titleTrial\')">연습하기</button>' +
    '</div>' +
    /* v65 패치3: 조작 안내는 접이식(기본 접힘) — 시작 화면 핵심 단추가 먼저 보이게 */
    '<details class="howto v65howto"><summary>조작법</summary><div class="v65howtoin"><b>이 게임은</b> 불이 꺼진 뒤의 세계를 걷는 장편 모험입니다.<br><b>손가락으로</b> 화면을 눌러 대사를 넘기고, 숫자 단추로 선택합니다.<br><b>저장은</b> 이 브라우저에 자동으로 되고, 기록 파일로 내보낼 수 있습니다.</div></details>' +
    '<div class="foot">세이브 세 자리 · 자동 저장<br>인터넷 없이 혼자 즐기는 이야기</div></div>';
}
function emberSvg() {
  var out = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%">';
  for (var i = 0; i < 40; i++) {
    var x = (i * 37 % 100), y = (i * 61 % 100), r = 0.3 + (i % 5) * 0.25;
    out += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#e67a3c" opacity="' + (0.08 + (i % 7) * 0.02) + '"/>';
  }
  out += '</svg>';
  return out;
}
ACT.titleNew = function () { go('path'); };
ACT.v65HudMore = function () { UI.hudMore = !UI.hudMore; try { render(); } catch (e) { } };
ACT.titleContinue = function () { var s = hasSave('auto') ? 'auto' : 'slot1'; load(s); };
ACT.titleFree = function () { ACT.titleTrial(); };
/* 연습하기: 이야기도 없이, 손가락으로 눌러 보는 것부터 익힌다.
   여기서 노는 동안에는 자동 저장을 하지 않아 제 기록을 덮지 않는다. */
ACT.titleTrial = function () {
  G = freshState('연습', 1); applySettings();
  G.flags.practice = 1; G.flags.guideDone = 0; G.guide = 0;
  G.hp = hpMax(); G.mp = mpMax();
  UI.v29Trial = 1; UI.lineIdx = 0;
  if (window.peoplePrefetch) peoplePrefetch();
  go('guide');
};
function renderPath(sc) {
  sc.innerHTML = '<div class="pad"><div class="scene-head" style="margin:0 0 14px"><div class="actline">세 갈래 길</div><div class="scene-title">어떻게 살아갈 것인가</div><div class="scene-place">고른 길에 따라 이야기와 화면이 달라진다</div></div>' +
    Object.keys(PATHS).map(function (k) {
      var p = PATHS[k];
      return '<button class="card" style="width:100%;text-align:left" onclick="A(\'choosePath\',\'' + k + '\')"><h3>' + p.name + '</h3><div class="small">' + p.desc + '</div></button>';
    }).join('') +
    '<div class="warnbox mt10">어느 길이든 채집·제작·전투·동물·노예·연애는 그대로 즐길 수 있다. 나중에 다른 길로 옮겨 갈 선택지도 열린다.</div>' +
    '<button class="btn gold wide mt10" onclick="go(\'monster\')">몬스터로 시작한다</button>' +
    '<button class="btn ghost wide mt10" onclick="go(\'title\')">돌아간다</button></div>';
}

/* ── 이야기 ───────────────────────────────── */
function renderStory(sc) {
  var n = curNode();
  if (!n) { sc.innerHTML = '<div class="pad"><div class="empty">이야기가 없다. 지도로 가서 길을 찾자.</div></div>'; return; }
  var lines = storyLines(n);
  var shown = Math.min(lines.length, Math.max(3, (UI.lineIdx || 0) + 1));
  var body = lines.slice(0, shown).map(function (l) {
    if (!l.who) return '<p class="line narr">' + l.text + '</p>';
    var cls = l.who === '나' ? 'me' : (SPEAKERS[l.who] === 'beast' ? 'beast' : '');
    var nm = l.who === '나' ? G.name : l.who;
    return '<p class="line"><span class="who ' + cls + '">' + esc(nm) + '</span>' + l.text + '</p>';
  }).join('');
  var done = shown >= lines.length;
  var ch = storyChoices(n);
  sc.innerHTML = '<div class="scene-head"><div class="actline">' + (n.act ? n.act + '막' : '이야기') + ' · ' + (REG[n.place] ? REG[n.place].name : '') + '</div><div class="scene-title">' + esc(n.title) + '</div><div class="scene-place">' + (n.date ? '곁길 · ' + (LOVERS[n.date] ? LOVERS[n.date].name : '') : '') + '</div></div>' +
    '<div class="reader" onclick="A(\'nextLine\')">' + body +
    (done ? '' : '<div class="dots">▼</div>') + '</div>' +
    '<div class="choices">' +
    (done ? (ch ? ch.map(function (c, i) {
      var ok = cond(c.if), note = '';
      if (!ok && c.need) note = '<span class="need">' + c.need + '</span>';
      return '<button class="ch ' + (c.cls || '') + (ok ? '' : ' locked') + '" ' + (ok ? 'onclick="A(\'choose\',\'' + n.id + '\',' + i + ')"' : 'onclick="toast(\'' + (c.need || '아직 할 수 없다').replace(/'/g, '') + '\')"') + '><span class="num">' + (i + 1) + '</span><span>' + c.t + note + '</span></button>';
    }).join('') : '<button class="ch gold" onclick="A(\'advanceStory\',\'' + n.id + '\')"><span class="num">▶</span><span>계속</span></button>') : '<button class="ch" onclick="A(\'showAll\')"><span class="num">▽</span><span>한 번에 보기</span></button>') +
    '</div>';
}
ACT.nextLine = function () {
  var n = curNode(); if (!n) return;
  var lines = storyLines(n);
  if ((UI.lineIdx || 0) + 1 < lines.length) { UI.lineIdx = (UI.lineIdx || 0) + 1; render(); }
  else { UI.lineIdx = lines.length; render(); }
};
ACT.showAll = function () { var n = curNode(); UI.lineIdx = storyLines(n).length; render(); };
ACT.choose = function (id, i) {
  var n = STORY[id]; if (!n) return;
  var ch = storyChoices(n)[i]; if (!ch) return;
  if (!cond(ch.if)) { toast(ch.need || '아직 할 수 없다'); return; }
  if (ch.fx) fx(ch.fx);
  if (ch.love) addLove(ch.love.who, ch.love.a);
  if (ch.relic) discoverRelic(ch.relic);
  if (ch.go) enterStory(ch.go, { side: !!n.side });
  else if (ch.end) endGame(ch.end);
  else if (ch.act) ACT[ch.act]();
  else { toast('길이 없다'); }
  beep(600, .06);
};
ACT.advanceStory = function (id) {
  var n = STORY[id]; if (!n) return;
  if (n.next) { enterStory(n.next, {}); return; }
  if (n.choices) { return; }
  if (n.ending) { endGame(n.ending); return; }
  if (n.side) { go('region'); return; }
  toast('이야기가 여기서 멈춘다 · 지도로 가서 길을 찾자');
  go('map');
};
function endGame(kind) {
  G.ending = kind; G.flags['ending_' + kind] = 1;
  unlockAch('ending');
  G.ng = Math.max(G.ng || 1, 2);
  autoSave(); go('ending');
}
function renderEnding(sc) {
  var e = G.ending || 'endingA';
  var title = { A: '불꽃을 잇는 자', B: '재로 돌아가다', C: '새벽의 검', W: '떠도는 검', S: '계급의 끝', T: '백성이 남긴 이름', L: '한 사람과의 새벽' }[e] || '이야기의 끝';
  sc.innerHTML = '<div class="pad"><div class="scene-head" style="margin:0 0 12px"><div class="actline">결말</div><div class="scene-title">' + title + '</div></div>' +
    '<div class="card"><p class="line narr">' + endingText(e) + '</p></div>' +
    '<div class="card"><h3>남은 기록</h3><table class="tbl"><tr><td>단계</td><td><b>' + G.level + '</b></td></tr><tr><td>전투 승리</td><td><b>' + G.stats.wins + '</b></td></tr><tr><td>사냥</td><td><b>' + G.stats.hunts + '</b></td></tr><tr><td>채집</td><td><b>' + G.stats.gathered + '</b></td></tr><tr><td>제작</td><td><b>' + G.stats.crafted + '</b></td></tr><tr><td>길든 동물</td><td><b>' + Object.keys(G.beasts).length + '</b></td></tr><tr><td>노예</td><td><b>' + Object.keys(G.slaves).length + '</b></td></tr><tr><td>연인</td><td><b>' + Object.keys(G.love).filter(function (k) { return (G.love[k] || {}).confessed; }).length + '</b></td></tr>' +
    (G.city.founded ? '<tr><td>점령 도시</td><td><b>' + Object.keys(G.city.owned).filter(function (k) { return G.city.owned[k]; }).length + '</b></td></tr>' : '') + '</table></div>' +
    '<div class="card"><h3>두 번째 회차</h3><p class="small">기록을 이어 더 강한 몸으로 다시 시작할 수 있다. 이번 회차의 힘 일부와 유물이 남는다.</p><button class="btn gold wide mt10" onclick="A(\'newGamePlus\')">두 번째 회차 시작</button></div>' +
    '<button class="btn ghost wide mt10" onclick="go(\'title\')">처음 화면으로</button></div>';
}
function endingText(e) {
  var t = {
    A: '너는 잿불을 두 손으로 받아들였다. 불은 꺼지지 않고 네 안에서 잦아들었다. 마을로 돌아온 날, 사람들은 네 이름을 부르지 않고 조용히 길을 비켰다. 그래도 길은 남았고, 너는 다시 걸었다.',
    B: '잿불을 껐다. 마법이 사라진 세상에서 사람들은 다시 쟁기를 들었다. 검을 팔아 곡식을 샀고, 이름을 잊은 신들은 조용히 잠들었다. 너는 평범한 하루를 살았다. 그것으로 충분했다.',
    C: '잿불을 하나로 모으지 않고 나누었다. 모두의 손에 작은 불씨가 들어갔다. 큰 힘은 사라졌지만, 이제 누구도 혼자 불을 쥐지 않는다. 새벽이 왔을 때, 마을의 아이들이 처음으로 비술을 익혔다.',
    W: '너는 어느 성에도 머물지 않았다. 의뢰를 받고, 밤을 지나고, 다음 마을로 갔다. 누군가 네 이름을 기억했지만 너는 이름을 남기지 않았다. 길 위의 검은 길 위에서 빛났다.',
    S: '계급장이 다 떨어진 뒤에도 너는 군영에 남았다. 병사들이 너를 따랐고, 너는 그들을 전장에서 살려 돌아왔다. 나라가 너를 기억하는 방식은 훈장 하나였다. 그것으로 충분했다.',
    T: '너는 떠났지만 백성은 너를 잊지 않았다. 세금을 낮추고 곡식을 나눈 기록이 마을의 돌에 새겨졌다. 몇 년 뒤 아이들이 그 돌을 읽었다. 이름은 없었지만, 다스림은 남았다.',
    L: '큰 전쟁이 끝나고 너는 검을 내려놓았다. 한 사람이 네 곁에 서 있었다. 손을 잡자 손끝이 따뜻했다. 그날의 새벽은 오래 기억되었다.'
  };
  return t[e] || t.A;
}
ACT.newGamePlus = function () {
  var name = G.name, lv = Math.floor(G.level * .5), rel = G.relics;
  G = freshState(name, (G.ng || 1) + 1);
  G.level = Math.max(1, lv); G.relics = rel || {};
  G.hp = hpMax(); G.mp = mpMax();
  G.flags.ngplus = 1;
  applySettings();
  if (window.peoplePrefetch) peoplePrefetch();
  unlockAch('ng2');
  enterStory('ng_01');
};

/* ── 지도 ─────────────────────────────────── */
var REGION_ART = {
  village: 'linear-gradient(160deg,#3a3320,#191510 70%)', forest: 'linear-gradient(160deg,#1d3a2a,#0d1712 70%)',
  tomb: 'linear-gradient(160deg,#2a2432,#12101a 70%)', port: 'linear-gradient(160deg,#1d3346,#0d1620 70%)',
  canyon: 'linear-gradient(160deg,#40301f,#191310 70%)', peaks: 'linear-gradient(160deg,#2c3f52,#0f1620 70%)',
  lake: 'linear-gradient(160deg,#152230,#0a1016 70%)', capital: 'linear-gradient(160deg,#3a2e44,#15111c 70%)',
  plains: 'linear-gradient(160deg,#3d2a1c,#1a110c 70%)', temple: 'linear-gradient(160deg,#4a2118,#180b08 70%)',
  tower: 'linear-gradient(160deg,#2f2a22,#151210 70%)', swamp: 'linear-gradient(160deg,#233024,#0e1510 70%)',
  coast: 'linear-gradient(160deg,#1f3a4a,#0d1820 70%)', ruins: 'linear-gradient(160deg,#33302a,#141310 70%)',
  fortress: 'linear-gradient(160deg,#2a2226,#110d10 70%)', domain: 'linear-gradient(160deg,#3a2c1a,#171008 70%)'
};
function renderMap(sc) {
  var list = Object.keys(REG).filter(function (id) { return id !== 'domain' || G.city.founded || G.flags.taesu; });
  sc.innerHTML = '<div class="pad" style="padding-bottom:0"><div class="sechead"><span>해무 대륙의 길</span></div></div><div class="mapgrid">' +
    list.map(function (id) {
      var r = REG[id], open = id === 'village' || G.flags['rg_' + id];
      return '<button class="region ' + (open ? '' : 'locked') + (G.place === id ? ' now' : '') + '" style="background:' + (REGION_ART[id] || '#222') + '" onclick="A(\'travel\',\'' + id + '\')"><span class="art"></span><span class="shade"></span><span class="lv">' + r.lv + '단계</span><span class="rt">' + r.name + '</span><span class="rs">' + r.sub + '</span></button>';
    }).join('') + '</div>' +
    '<div class="pad"><div class="small">잠긴 곳은 이야기를 이어가면 열린다. 지금 있는 곳 · ' + (REG[G.place] ? REG[G.place].name : '') + '</div></div>';
}

/* ── 지역 ─────────────────────────────────── */
function renderRegion(sc) {
  var r = REG[G.place]; if (!r) { go('map'); return; }
  var n = curNode();
  var storyHere = n && n.place === G.place;
  var sideHere = SIDE.filter(function (s) { return s.place === G.place && (!s.showIf || cond(s.showIf)) && !(s.repeat ? false : G.seen[s.id]); });
  var g = r.gathers || {};
  sc.innerHTML = '<div class="hero"><div class="art" style="background:' + (REGION_ART[r.id] || '#222') + '"></div><div class="cap"><h2>' + r.name + '</h2><div class="sub">' + r.sub + '</div></div></div>' +
    '<div class="actgrid">' +
    (storyHere ? '<button class="act story" onclick="go(\'story\')"><span class="ico">' + ICON.story + '</span><span><span class="t">이야기 계속</span><span class="d">' + esc(n.title) + '</span></span></button>' : '') +
    sideHere.slice(0, 2).map(function (s) { return '<button class="act story" onclick="enterStory(\'' + s.id + '\',{side:1})"><span class="ico">' + ICON.story + '</span><span><span class="t">곁길 · ' + esc(s.title) + '</span><span class="d">잠깐 들러 본다</span></span></button>'; }).join('') +
    Object.keys(g).map(function (type) {
      var nm = { herb: '채집', ore: '채광', wood: '벌목', food: '식재료', stone: '돌 캐기' }[type] || '채집';
      var left = nodeLeft(G.place, type);
      return '<button class="act" onclick="A(\'gather\',\'' + type + '\')"><span class="ico">' + ICON.bag + '</span><span><span class="t">' + nm + '</span><span class="d">남은 자리 ' + left + '</span></span></button>';
    }).join('') +
    (r.fish && r.fish.length ? '<button class="act" onclick="go(\'fish\')"><span class="ico">' + ICON.bag + '</span><span><span class="t">낚시</span><span class="d">숙련 ' + (G.mastery.fish || 0) + '</span></span></button>' : '') +
    (r.hunts && r.hunts.length ? '<button class="act" onclick="go(\'hunt\')"><span class="ico">' + ICON.story + '</span><span><span class="t">사냥</span><span class="d">' + r.hunts.length + '가지 사냥감</span></span></button>' : '') +
    (r.mobs && r.mobs.length ? '<button class="act" onclick="go(\'fight\')"><span class="ico">' + ICON.status + '</span><span><span class="t">모험</span><span class="d">몬스터와 싸운다</span></span></button>' : '') +
    (r.wild && r.wild.length ? '<button class="act" onclick="go(\'tame\')"><span class="ico">' + ICON.bag + '</span><span><span class="t">야생 동물</span><span class="d">먹이로 길들인다</span></span></button>' : '') +
    (r.inn ? '<button class="act" onclick="A(\'inn\')"><span class="ico">' + ICON.record + '</span><span><span class="t">여관</span><span class="d">' + r.inn + '금화 · 푹 잔다</span></span></button>' : '') +
    (r.forge ? '<button class="act" onclick="go(\'forge\')"><span class="ico">' + ICON.status + '</span><span><span class="t">대장간</span><span class="d">제작·강화</span></span></button>' : '') +
    (r.kitchen ? '<button class="act" onclick="go(\'kitchen\')"><span class="ico">' + ICON.bag + '</span><span><span class="t">부엌</span><span class="d">요리</span></span></button>' : '') +
    (r.shop && r.shop.length ? '<button class="act" onclick="go(\'shop\')"><span class="ico">' + ICON.bag + '</span><span><span class="t">상점</span><span class="d">사고팔기</span></span></button>' : '') +
    '<button class="act" onclick="go(\'board\')"><span class="ico">' + ICON.record + '</span><span><span class="t">의뢰 게시판</span><span class="d">일거리를 찾는다</span></span></button>' +
    '<button class="act" onclick="A(\'towerEnter\',1)"><span class="ico">' + ICON.status + '</span><span><span class="t">시련의 탑</span><span class="d">최고 ' + G.tower + '층</span></span></button>' +
    '</div>' +
    '<div class="pad"><div class="card"><h3>' + r.name + '</h3><p class="small">' + r.desc + '</p>' +
    '<div class="row mt10"><span class="pill">등장 몬스터 ' + (r.mobs.length + (r.hunts ? r.hunts.length : 0)) + '종</span><span class="pill">야생 동물 ' + (r.wild.length || 0) + '종</span><span class="pill">숙련 ' + (G.mastery.gather || 0) + '</span></div></div>' +
    '<button class="btn ghost wide" onclick="go(\'map\')">지도로</button></div>';
}

/* ── 전투 화면 ─────────────────────────────── */
function renderBattle(sc) {
  var B = UI.battle; if (!B) { go('region'); return; }
  var f = B.foe;
  var statuses = [];
  if (B.foeStatus.poison) statuses.push('중독');
  if (B.foeStatus.burn) statuses.push('화상');
  if (B.foeStatus.freeze) statuses.push('빙결');
  if (B.enraged) statuses.push('격노');
  var st = [];
  if (B.status.poison) st.push('중독');
  if (B.status.burn) st.push('화상');
  if (B.status.freeze) st.push('빙결');
  var canCapture = B.foe.capturable && B.foe.hp <= B.foe.maxHp * .25 && (hasItem('chain') || hasItem('seal') || hasItem('brand'));
  if (B.foeArmorMax === undefined) { B.foeArmorMax = Math.max(4, Math.round(f.def * 2 + 4)); B.foeArmor = B.foeArmorMax; }
  sc.innerHTML = '<div class="battle">' +
    '<div class="btlfield"><div class="btlfieldin">' +
    '<div class="foe hasart"><div class="art">' + (window.monArtImg ? monArtImg(f.art, 'foeimg') : monSvg(f.art)) + '</div>' +
    '<div class="nm">' + f.name + '</div>' +
    '<div class="tags"><span class="pill hot">' + f.rank + '</span><span class="pill">' + f.lv + '단계</span>' + statuses.map(function (s) { return '<span class="pill">' + s + '</span>'; }).join('') + '</div>' +
    '<div class="hpbar arm"><i style="width:' + clamp((B.foeArmor || 0) / (B.foeArmorMax || 1) * 100, 0, 100) + '%"></i><span>방어구 ' + Math.max(0, Math.round(B.foeArmor || 0)) + '</span></div>' +
    '<div class="hpbar"><i style="width:' + clamp(f.hp / f.maxHp * 100, 0, 100) + '%"></i><span>' + Math.max(0, Math.ceil(f.hp)) + ' / ' + f.maxHp + '</span></div>' +
    (B.nextMove ? '<div class="warn">다음 수 · ' + B.nextMove.n + (B.nextMove.t === 'heavy' ? ' (강타 · 방어하자)' : '') + '</div>' : '') + '</div>' +
    '<div class="btlparty">' + (function () {
      var me = '<div class="pu"><div class="fig"><img src="img/map/char-hero.jpg" alt="" loading="lazy"></div><div class="nm2">' + esc(G.name) + '</div></div>';
      return me + B.allies.map(function (a) {
        var art = window.npcArtUrl ? npcArtUrl(a.kind === 'comp' ? '경비병' : '농부') : 'img/npc/npc-merchant.jpg';
        return '<div class="pu' + (a.hp <= 0 ? ' down' : '') + '"><div class="fig"><img src="' + art + '" alt="" loading="lazy"></div><div class="nm2">' + esc(a.name) + '</div></div>';
      }).join('');
    })() + '</div>' +
    '</div></div>' +
    '<div class="btlfoot">' +
    '<div class="combatants">' + (typeof battleOrderHtml === 'function' ? battleOrderHtml() : '') + B.allies.map(function (a) { return '<span class="cb ' + (a.hp <= 0 ? 'down' : '') + '"><b>' + a.name + '</b> ' + Math.max(0, a.hp) + '/' + a.maxHp + '</span>'; }).join('') +
    (st.length ? '<span class="cb down"><b>나</b> ' + st.join('·') + '</span>' : '') + '</div>' +
    '<div class="logbox" id="blog">' + B.log.slice(-14).map(function (x) { return '<p class="' + x.c + '">' + x.t + '</p>'; }).join('') + '</div>' +
    (B.done ? battleResult() : battleActions(canCapture, B)) + '</div></div>';
  setTimeout(battleLine, 10);
}
function monSvg(art) {
  var c = { wolf: '#6f7f8a', bat: '#7a6f8a', golem: '#7d6a52', skeleton: '#c9c2ad', bug: '#8a7a4a', ghost: '#9ab8c8', knight: '#8f9aa8', snake: '#6a8a6a', human: '#9a7f6a', lizard: '#7a8a5a', wisp: '#8ac8e0', queen: '#b8d4e8', eye: '#8a6a9a', mask: '#c0885a', demon: '#c05a4a', boar: '#8a6a5a', deer: '#9a8a6a', rabbit: '#b0a890', bird: '#9aa8b8', fox: '#c09a6a', seal: '#8a9a9a', shroom: '#a08a6a', treant: '#6a8a5a', frog: '#7aa06a', crab: '#b06a5a', siren: '#a0b8c8', gargoyle: '#8a8a92', bear: '#8a7a6a', dragon: '#a88a6a', witch: '#8a6a8a' }[art] || '#8a8078';
  return '<svg viewBox="0 0 100 100"><circle cx="50" cy="46" r="30" fill="' + c + '" opacity=".25"/><path d="M22 78c6-20 20-30 28-30s22 10 28 30" fill="' + c + '" opacity=".5"/><circle cx="40" cy="42" r="4" fill="#1a1410"/><circle cx="60" cy="42" r="4" fill="#1a1410"/><path d="M42 56q8 6 16 0" stroke="#1a1410" stroke-width="2.5" fill="none"/></svg>';
}
function battleActions(canCapture, B) {
  return '<div class="bactions">' +
    '<button class="btn ember" onclick="A(\'bAttack\')">공격</button>' +
    '<button class="btn" onclick="A(\'bSkill\')">비술</button>' +
    '<button class="btn" onclick="A(\'openSpellbook\',1)">마법</button>' +
    (B && B.foe && B.foe.heads > 1 ? '<button class="btn" onclick="A(\'headStrike\')">머리 노리기</button>' : '') +
    (B && B.foe && B.foe.elemWeak && B.foe.elemWeak.length ? '<button class="btn" onclick="A(\'weakPrompt\')">약점</button>' : '') +
    '<button class="btn" onclick="A(\'bGuard\')">방어</button>' +
    '<button class="btn" onclick="A(\'bItem\')">가방</button>' +
    (canCapture ? '<button class="btn gold" onclick="A(\'bEnslave\')">노예로 삼기</button>' : '<button class="btn ghost" onclick="A(\'bFlee\')">도망</button>') +
    '</div>';
}
function battleResult() {
  var B = UI.battle;
  if (G.hp <= 0) return '<div class="bactions"><button class="btn gold wide" onclick="A(\'bEnd\')">정신을 차린다</button></div>';
  return '<div class="okbox">이겼다 · 경험 ' + B.reward.exp + ' · 금화 ' + B.reward.gold + (B.reward.items.length ? ' · ' + B.reward.items.map(function (x) { return itemName(x[0]) + ' ' + x[1]; }).join(', ') : '') + '</div><div class="bactions"><button class="btn gold wide" onclick="A(\'bEnd\')">돌아간다</button></div>';
}
ACT.weakPrompt = function () {
  var B = UI.battle; if (!B) return;
  var tf = window.foeNow ? foeNow() : B.foe;
  var w = (tf && tf.elemWeak) || [];
  modal('<h3>약점을 노린다</h3><p class="lead">' + tf.name + '의 약한 것 · ' + w.join(' · ') + '</p>' +
    w.map(function (k) { return '<button class="btn wide mt6" onclick="closeModal();A(\'weakA\',\'' + k + '\')">' + k + '</button>'; }).join('') +
    '<button class="btn ghost wide mt10" onclick="closeModal()">그만두기</button>');
};
ACT.bAttack = function () { var B = UI.battle; if (!B || B.done) return; var tf = window.foeNow ? foeNow() : B.foe; if (!tf || tf.hp <= 0) { if (window.aliveFoes && !aliveFoes().length) { winBattle(); return; } toast('표적을 골라라'); return; } var tnm = tf.name; var r = playerDmg(); hurtFoe(r.d); pushLog(((window.V65 && V65.hitVerb) ? V65.hitVerb() : '검을 휘둘렀다!') + ' ' + tnm + '에게 ' + r.d + ' 피해' + (r.crit ? ' (급소!)' : ''), 'me'); if (window.aliveFoes ? !aliveFoes().length : B.foe.hp <= 0) { winBattle(); return; } turnEnd(); };
ACT.bGuard = function () { var B = UI.battle; if (!B || B.done) return; B.guard = 1; healMp(5); pushLog('몸을 낮추고 방어했다. 마력 +5', 'me'); turnEnd(); };
ACT.bFlee = function () { fleeBattle(); };
ACT.bItem = function () {
  var list = bagList(function (it) { return it.heal || it.mana || it.cure; });
  modal('<h3>가방</h3><p class="lead">전투 중 쓸 것을 고른다.</p>' + (list.length ? list.map(function (x) { return '<button class="btn wide mb6" onclick="closeModal();A(\'bUseItem\',\'' + x.id + '\')">' + x.it.name + ' ×' + x.n + ' · ' + x.it.desc + '</button>'; }).join('') : '<div class="empty">쓸 것이 없다</div>') + '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
};
ACT.bUseItem = function (id) { useItemBattle(id); };
ACT.bSkill = function () {
  modal('<h3>비술</h3><p class="lead">마력 ' + Math.round(G.mp) + '</p>' + G.skills.map(function (id) {
    var s = SKILLS[id]; if (!s) return '';
    return '<button class="btn wide mb6" onclick="closeModal();A(\'bCast\',\'' + id + '\')"' + (G.mp < s.mp ? ' disabled' : '') + '>' + s.name + ' · 마력 ' + s.mp + ' · ' + s.desc + '</button>';
  }).join('') + '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
};
ACT.bCast = function (id) { useSkillBattle(id); };
ACT.bEnslave = function () {
  var B = UI.battle; if (!B) return;
  var tf = window.foeNow ? foeNow() : B.foe;
  modal('<h3>노예로 삼기</h3><p class="lead">체력이 떨어진 ' + (tf ? tf.name : '상대') + '를 사슬로 묶는다. 등급이 높을수록 어렵다.</p>' +
    ['chain', 'seal', 'brand'].filter(function (x) { return hasItem(x); }).map(function (x) {
      return '<button class="btn wide mb6" onclick="closeModal();A(\'bBind\',\'' + x + '\')">' + itemName(x) + ' 사용 · 확률 +' + Math.round((ITEMS[x].cap || 0) * 100) + '% · 남은 ' + itemCount(x) + '</button>';
    }).join('') + '<button class="btn ghost wide mt10" onclick="closeModal()">그만두기</button>');
};
ACT.bBind = function (tool) { tryEnslave(tool); };
ACT.bEnd = function () {
  var B = UI.battle; if (!B) return;
  var lost = !!B.lost;
  var back = B.back || 'region';
  if (lost) {
    G.hp = Math.max(G.hp, Math.round(hpMax() * .3));
    UI.battle = null;
    autoSave();
    toast('마을로 돌아왔다 · 부상을 치료하려면 여관에서 자거나 치유소에 가라');
    go('region');
    return;
  }
  if (G.hp <= 0) { G.hp = 1; G.place = (window.deathHome ? deathHome() : 'village'); back = 'region'; }
  UI.battle = null;
  autoSave();
  /* 전투가 붙기 전에 있던 화면으로 돌아간다 (마을로 튕기지 않는다) */
  var BACK_OK = { region: 1, hunt: 1, field: 1, mine: 1, dun2: 1, dungeon: 1, map: 1, camp: 1, city: 1, tower: 1, evolve: 1, practice: 1, bigmap: 1 };
  go(BACK_OK[back] ? back : 'region');
};

/* ── 사냥 선택 ─────────────────────────────── */
function renderHunt(sc) {
  var r = REG[G.place];
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>' + r.name + '의 사냥감</span></div>' +
    (r.hunts || []).map(function (id) { var m = MON[id]; if (!m) return ''; return '<button class="item" style="width:100%" onclick="A(\'hunt\',\'' + id + '\')"><span class="ic"><img src="' + (window.btl2 && btl2.monFig ? btl2.monFig(m.art) : 'img/btl/raider.png') + '" alt="" style="width:100%;height:100%;object-fit:contain"></span><span class="grow"><span class="nm">' + m.name + '</span><span class="ds">' + m.lv + '단계 · 고기와 가죽을 얻는다</span></span><span class="ct">사냥</span></button>'; }).join('') +
    '<div class="small mt10">길든 동물이 있으면 사냥 획득이 늘고, 냄새 추적 능력이 있으면 더 잘 찾는다.</div>' +
    '<button class="btn ghost wide mt10" onclick="go(\'region\')">돌아간다</button></div>';
}
function renderFight(sc) {
  var r = REG[G.place];
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>' + r.name + '의 몬스터</span></div>' +
    (r.mobs || []).map(function (id) {
      var m = MON[id]; if (!m) return '';
      /* v51: 목록에도 그 짐승의 그림이 선다 (이름과 그림이 같은 것을 가리키게) */
      var mf = (window.btl2 && btl2.monFig) ? btl2.monFig(m.art) : '';
      return '<button class="item" style="width:100%" onclick="A(\'fight\',\'' + id + '\')"><span class="ic"><img class="icimg" src="' + mf + '" alt="" loading="lazy"></span><span class="grow"><span class="nm">' + m.name + '</span><span class="ds">' + m.lv + '단계 · ' + (m.rank || '일반') + (m.capturable ? ' · 노예 가능' : '') + '</span></span><span class="ct">싸운다</span></button>';
    }).join('') + '<button class="btn ghost wide mt10" onclick="go(\'region\')">돌아간다</button></div>';
}
ACT.fight = function (id) { startBattle(id, { back: 'region' }); };
ACT.boss = function (id) { startBattle(id, { back: 'region', boss: 1 }); };
ACT.hunt = function (id) { startBattle(id, { hunt: 1, mode: 'hunt', back: 'region' }); };

/* 물건 갈래에 맞는 작은 붓그림 아이콘 */
function itemIco(kind) {
  var f = ({ '재료': 'ic-mat', '먹을 것': 'ic-food', '요리': 'ic-cook', '도구': 'ic-tool',
    '무기': 'ic-weapon', '방어구': 'ic-armor', '장신구': 'ic-potion' })[kind] || 'ic-mat';
  return '<img class="icimg" src="img/item/' + f + '.webp" alt="">';
}
window.itemIco = itemIco;
/* ── 가방 ─────────────────────────────────── */
function renderBag(sc) {
  var tab = UI.bagTab || '전체';
  var kinds = ['전체', '재료', '먹을 것', '요리', '도구', '무기', '방어구', '장신구'];
  var list = bagList(function (it) { return tab === '전체' || it.kind === tab; });
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>가방</span></div>' +
    '<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px">' + kinds.map(function (k) { return '<button class="pill ' + (tab === k ? 'gold' : '') + '" style="min-height:34px;padding:4px 10px" onclick="UI.bagTab=\'' + k + '\';render()">' + k + '</button>'; }).join('') + '</div>' +
    (list.length ? list.map(function (x) {
      var it = x.it;
      var act = '';
      if (it.kind === '먹을 것' || it.kind === '요리') act = '<button class="btn sm" onclick="A(\'eat\',\'' + x.id + '\')">먹기</button>';
      else if (it.gear) act = '<button class="btn sm" onclick="A(\'equip\',\'' + x.id + '\')">장착</button>';
      else if (it.tool) act = '<button class="btn sm" onclick="A(\'useTool\',\'' + x.id + '\')">도구</button>';
      return '<div class="item"><span class="ic">' + itemIco(it.kind, it.id) + '</span><span class="grow"><span class="nm">' + it.name + '</span><span class="ds">' + it.desc + (G.qual[x.id] ? ' · ' + G.qual[x.id] : '') + (G.enh[x.id] ? ' · +' + G.enh[x.id] : '') + '</span></span><span class="ct">' + x.n + '</span>' + act + '</div>';
    }).join('') : '<div class="empty">비어 있다</div>') +
    '<button class="btn ghost wide mt10" onclick="go(\'region\')">돌아간다</button></div>';
}
ACT.equip = function (id) {
  var it = ITEMS[id]; if (!it || !it.gear) return;
  var slot = it.kind === '무기' ? 'weapon' : it.kind === '방어구' ? 'armor' : 'charm';
  G.equip[slot] = id;
  toast((window.josa ? josa(it.name, '을') : it.name) + ' 장착했다'); render();
};
ACT.useTool = function (id) {
  var it = ITEMS[id]; if (!it || !it.tool) return;
  G.tools[it.tool] = Math.max(G.tools[it.tool] || 1, it.tier);
  toast(it.name + '을(를) 쓴다 · 숙련 ' + it.tier + '단계'); render();
};

/* ── 상태 ─────────────────────────────────── */
function renderStatus(sc) {
  var e = eff();
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>' + esc(G.name) + '</span></div>' +
    '<div class="card"><table class="tbl">' +
    '<tr><td>단계</td><td><b>' + G.level + '</b> · 경험 ' + G.exp + '/' + expNeed(G.level) + '</td></tr>' +
    '<tr><td>체력</td><td><b>' + Math.ceil(G.hp) + '</b> / ' + e.hp + '</td></tr><tr><td>마력</td><td><b>' + Math.round(G.mp) + '</b> / ' + e.mp + '</td></tr>' +
    '<tr><td>공격</td><td><b>' + e.atk + '</b></td></tr><tr><td>방어</td><td><b>' + e.def + '</b></td></tr><tr><td>민첩</td><td><b>' + e.agi + '</b></td></tr>' +
    '<tr><td>배부름</td><td><b>' + Math.round(G.hunger) + '</b> / 100</td></tr><tr><td>피로</td><td><b>' + Math.round(G.fatigue) + '</b> / 100</td></tr>' +
    '<tr><td>숙련</td><td>채집 ' + G.mastery.gather + ' · 채광 ' + G.mastery.mine + ' · 벌목 ' + G.mastery.wood + ' · 낚시 ' + G.mastery.fish + ' · 제작 ' + G.mastery.craft + ' · 요리 ' + G.mastery.cook + '</td></tr></table></div>' +
    '<div class="card"><h3>장비</h3>' + ['weapon', 'armor', 'charm'].map(function (k) {
      var id = G.equip[k], it = ITEMS[id];
      return '<div class="row between mb6"><span>' + (k === 'weapon' ? '무기' : k === 'armor' ? '방어구' : '장신구') + '</span><span class="pill gold">' + (it ? it.name : '없음') + '</span></div>';
    }).join('') + '<div class="small">세트 효과 · ' + setBonusText() + '</div></div>' +
    '<div class="card"><h3>비술</h3>' + G.skills.map(function (id) { var s = SKILLS[id]; return s ? '<span class="pill hot" style="margin:2px">' + s.name + '</span>' : ''; }).join('') + '</div>' +
    '<div class="grid2"><button class="btn" onclick="go(\'love\')">인연</button><button class="btn" onclick="go(\'prisoners\')">포로</button><button class="btn" onclick="go(\'beasts\')">동물</button><button class="btn" onclick="go(\'slaves\')">노예</button></div>' +
    '</div>';
}

/* ── 기록(의뢰/도감/업적/저장/설정) ──────────── */
function renderQuest(sc) {
  var db = G.board || [];
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>의뢰</span></div>' +
    '<div class="row" style="gap:6px;margin-bottom:10px"><button class="pill ' + (UI.qtab !== 'board' ? 'gold' : '') + '" onclick="UI.qtab=\'story\';render()">이야기 의뢰</button><button class="pill ' + (UI.qtab === 'board' ? 'gold' : '') + '" onclick="UI.qtab=\'board\';render()">게시판</button></div>' +
    (UI.qtab === 'board' ? (db.length ? db.map(function (b) {
      return '<div class="card"><div class="row between"><h3>' + b.name + '</h3><span class="pill ' + (b.done ? 'ok' : '') + '">' + b.grade + '</span></div><div class="small">' + b.target + ' · ' + b.n + '/' + b.count + ' · 보상 ' + b.reward.gold + '금화</div>' +
        (b.done && b.taken ? '<button class="btn gold wide mt6" onclick="A(\'boardReward\',\'' + b.id + '\')">보상 받기</button>' : b.taken ? '<div class="small mt6">진행 중</div>' : '<button class="btn wide mt6" onclick="A(\'takeBoard\',\'' + b.id + '\')">수주한다</button>') + '</div>';
    }).join('') + '<button class="btn ghost wide" onclick="refreshBoard();render()">새 의뢰를 받는다</button>' : '<div class="empty">게시판이 비었다</div>') :
      (Object.keys(G.quests).length ? Object.keys(G.quests).map(function (id) {
        var q = QUESTS[id], st = G.quests[id]; if (!q) return '';
        return '<div class="card"><div class="row between"><h3>' + q.name + '</h3><span class="pill ' + (st.state === '완료' ? 'ok' : '') + '">' + st.state + '</span></div><div class="small">' + q.desc + ' · ' + (st.n || 0) + '/' + q.count + '</div>' +
          (questReady(id) ? '<button class="btn gold wide mt6" onclick="finishQuest(\'' + id + '\');render()">보상 받기</button>' : '') + '</div>';
      }).join('') : '<div class="empty">아직 받은 의뢰가 없다</div>')) +
    '<div class="grid2 mt10"><button class="btn" onclick="go(\'codex\')">도감</button><button class="btn" onclick="go(\'ach\')">업적</button><button class="btn" onclick="go(\'save\')">저장</button><button class="btn" onclick="go(\'settings\')">설정</button></div></div>';
}
function renderCodex(sc) {
  var tabs = ['몬스터', '채집물', '요리', '장비', '인물', '도시', '물고기', '유물'];
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>도감</span></div><div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:8px">' +
    tabs.map(function (t) { return '<button class="pill ' + (UI.codexTab === t ? 'gold' : '') + '" style="min-height:34px" onclick="UI.codexTab=\'' + t + '\';render()">' + t + '</button>'; }).join('') + '</div>' + codexBody(UI.codexTab || '몬스터') + '<button class="btn ghost wide mt10" onclick="go(\'quest\')">기록으로</button></div>';
}
function codexBody(tab) {
  var out = '';
  if (tab === '몬스터') {
    var ids = Object.keys(G.codex.mon);
    out = '<div class="small mb10">' + ids.length + ' / ' + Object.keys(MON).length + '종</div><div class="codexgrid">' + ids.map(function (id) { var m = MON[id]; return '<div class="cx"><b>' + m.name + '</b>' + m.lv + '단계 · ' + (m.rank || '일반') + (m.capturable ? ' · 노예 가능' : '') + '</div>'; }).join('') + '</div>';
  } else if (tab === '채집물') {
    var g = Object.keys(G.gathers).filter(function (id) { return ITEMS[id]; });
    out = '<div class="small mb10">' + g.length + ' / ' + MATERIALS.length + '종</div><div class="codexgrid">' + g.map(function (id) { return '<div class="cx"><b>' + ITEMS[id].name + '</b>모은 수 ' + G.gathers[id] + '</div>'; }).join('') + '</div>';
  } else if (tab === '요리') {
    var d = Object.keys(G.codex.dish);
    out = '<div class="small mb10">' + d.length + ' / ' + COOKS.length + '가지</div><div class="codexgrid">' + d.map(function (id) { return '<div class="cx"><b>' + itemName(id) + '</b>' + ITEMS[id].desc + '</div>'; }).join('') + '</div>';
  } else if (tab === '장비') {
    var gr = GEAR.filter(function (x) { return G.bag[x.id] || Object.keys(G.equip).some(function (k) { return G.equip[k] === x.id; }); });
    out = '<div class="small mb10">' + gr.length + ' / ' + GEAR.length + '종</div><div class="codexgrid">' + gr.map(function (x) { return '<div class="cx"><b>' + x.name + '</b>' + x.kind + ' · ' + (G.qual[x.id] || '보통') + '</div>'; }).join('') + '</div>';
  } else if (tab === '인물') {
    var ps = Object.keys(G.codex.person);
    out = '<div class="small mb10">' + ps.length + '명</div><div class="codexgrid">' + ps.map(function (id) { var p = COMPS[id] || LOVERS[id] || OFFICERS[id]; return p ? '<div class="cx"><b>' + p.name + '</b>' + (p.role || p.title || '') + '</div>' : ''; }).join('') + '</div>';
  } else if (tab === '도시') {
    out = '<div class="small mb10">점령 ' + Object.keys(G.city.owned).filter(function (k) { return G.city.owned[k]; }).length + ' / 3</div><div class="codexgrid">' + Object.keys(CITIES).map(function (id) { return '<div class="cx"><b>' + CITIES[id].name + '</b>' + (G.city.owned[id] ? '내 것' : '아직 아님') + '</div>'; }).join('') + '</div>';
  } else if (tab === '물고기') {
    var f = Object.keys(G.codex.fish);
    out = '<div class="small mb10">' + f.length + ' / ' + Object.keys(FISH).length + '종</div><div class="codexgrid">' + f.map(function (id) { var rr = G.fishRec[id]; return '<div class="cx"><b>' + FISH[id].name + '</b>' + FISH[id].rarity + (rr ? ' · 최대 ' + rr.size + '치' : '') + '</div>'; }).join('') + '</div>';
  } else if (tab === '유물') {
    var r = Object.keys(G.relics);
    out = '<div class="small mb10">' + r.length + ' / ' + RELICS.length + '개</div><div class="codexgrid">' + r.map(function (id) { var rl = byId(RELICS, id); return '<div class="cx"><b>' + rl.name + '</b>' + rl.desc + '</div>'; }).join('') + '</div>';
  }
  return out || '<div class="empty">아직 없다</div>';
}
function renderAch(sc) {
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>업적</span></div><div class="small mb10">' + Object.keys(G.ach).length + ' / ' + ACHS.length + '</div>' +
    ACHS.map(function (a) { return '<div class="item"><span class="ic">' + (G.ach[a.id] ? '★' : '☆') + '</span><span class="grow"><span class="nm">' + a.name + '</span><span class="ds">' + a.desc + '</span></span></div>'; }).join('') +
    '<button class="btn ghost wide mt10" onclick="go(\'quest\')">기록으로</button></div>';
}

/* ── 저장·설정 ─────────────────────────────── */
function renderSave(sc) {
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>저장</span></div>' +
    '<div class="warnbox mb10">자동 저장 · ' + (UI.autoAt ? new Date(UI.autoAt).toLocaleString('ko-KR') : (G.savedAt ? new Date(G.savedAt).toLocaleString('ko-KR') : '아직 없음')) + '</div>' +
    SLOTS.map(function (s) {
      var d = loadRaw(s);
      return '<div class="slot mb6"><div class="grow"><div class="n">' + slotName(s) + '</div><div class="m">' + (d ? d.name + ' · ' + d.level + '단계 · ' + d.day + '일째 · ' + (REG[d.place] ? REG[d.place].name : '') : '비어 있음') + '</div></div>' +
        '<button class="btn sm go" onclick="A(\'saveSlot\',\'' + s + '\')">저장</button><button class="btn sm go" onclick="A(\'loadSlot\',\'' + s + '\')"' + (d ? '' : ' disabled') + '>불러오기</button></div>';
    }).join('') +
    '<div class="card mt10"><h3>기록 파일</h3><p class="small">기록을 파일로 내보내 두면 기기를 바꿔도 이어서 할 수 있다.</p>' +
    '<div class="grid2 mt10"><button class="btn" onclick="A(\'exportSave\')">파일로 내보내기</button><button class="btn" onclick="A(\'importSave\')">파일 불러오기</button></div>' +
    '<input id="imp" type="file" accept="application/json" style="display:none" onchange="importSaveFile(this)"></div>' +
    '<button class="btn ghost wide mt10" onclick="go(\'quest\')">기록으로</button></div>';
}
function renderSettings(sc) {
  var s = G.settings;
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>설정</span></div>' +
    '<div class="card"><h3>글자 크기</h3><div class="grid3">' + [1, 2, 3, 4].map(function (n) { return '<button class="btn ' + (s.font === n ? 'gold' : '') + '" onclick="A(\'setFont\',' + n + ')">' + ['작게', '보통', '크게', '아주 크게'][n - 1] + '</button>'; }).join('') + '</div></div>' +
    '<div class="card"><h3>화면</h3><div class="grid2"><button class="btn ' + (s.theme === 'dark' ? 'gold' : '') + '" onclick="A(\'setTheme\',\'dark\')">어두운 화면</button><button class="btn ' + (s.theme === 'light' ? 'gold' : '') + '" onclick="A(\'setTheme\',\'light\')">밝은 화면</button></div></div>' +
    '<div class="card"><h3>소리와 진동</h3><div class="grid2"><button class="btn ' + (s.sound ? 'gold' : '') + '" onclick="A(\'setSound\',' + (s.sound ? 0 : 1) + ')">소리 ' + (s.sound ? '켜짐' : '꺼짐') + '</button><button class="btn ' + (s.vib ? 'gold' : '') + '" onclick="A(\'setVib\',' + (s.vib ? 0 : 1) + ')">진동 ' + (s.vib ? '켜짐' : '꺼짐') + '</button></div></div>' +
    '<div class="card"><h3>처음 안내 다시 보기</h3><button class="btn wide" onclick="G.guide=0;go(\'guide\')">안내를 다시 본다</button></div>' +
    '<div class="card"><h3>치트</h3><p class="small">정상 플레이와 분리된 시험용 칸이다. 쓰면 기록에 표시가 남는다.</p><button class="btn wide mt6" onclick="go(\'cheat\')">치트 화면 열기</button></div>' +
    '<button class="btn ghost wide mt10" onclick="go(\'quest\')">기록으로</button></div>';
}

/* ── 안내·연습 ─────────────────────────────── */
var GUIDE_STEPS = [
  ['걷기', '들판이나 마을 바닥을 짚으면 그 자리로 걸어간다. 문 앞이나 사람을 짚으면 그리로 가서 말을 건다.'],
  ['이야기 읽기', '화면을 누르면 다음 대사가 나온다. 다 읽으면 선택지가 나온다.'],
  ['지도', '아래 지도 단추로 지역을 옮긴다. 지역마다 채집·사냥·몬스터가 다르다.'],
  ['채집', '지역 화면에서 채집을 누르면 재료를 얻는다. 도구 등급이 높으면 더 얻는다.'],
  ['전투', '공격·비술·방어·가방을 골라 싸운다. 적의 다음 수를 보고 방어하자.'],
  ['노예', '몬스터 체력을 25% 아래로 떨어뜨리고 사슬을 쓰면 노예로 삼을 수 있다.'],
  ['동물', '야생 동물에게 좋아하는 먹이를 주면 친밀도가 오르고 길든다.'],
  ['도시', '영지를 얻으면 성벽·시장·병영을 지어 키운다. 내정과 공략은 영지 화면에서.'],
  ['연애', '인연 화면에서 만나고 선물하고 함께 걷는다. 호감도 80이면 고백할 수 있다.']
];
function renderGuide(sc) {
  var step = G.guide || 0;
  if (step >= GUIDE_STEPS.length) { G.guide = step; go('practice'); return; }
  var g = GUIDE_STEPS[step];
  sc.innerHTML = '<div class="pad"><div class="scene-head" style="margin:0 0 12px"><div class="actline">처음 안내 ' + (step + 1) + ' / ' + GUIDE_STEPS.length + '</div><div class="scene-title">' + g[0] + '</div></div>' +
    '<div class="card"><p class="line">' + g[1] + '</p></div>' +
    '<div class="actdots">' + GUIDE_STEPS.map(function (_, i) { return '<i class="' + (i === step ? 'on' : i < step ? 'done' : '') + '"></i>'; }).join('') + '</div>' +
    '<button class="btn gold wide mt14" onclick="G.guide=' + (step + 1) + ';go(\'guide\')">' + (step === GUIDE_STEPS.length - 1 ? '연습장으로' : '다음') + '</button>' +
    '<button class="btn ghost wide mt10" onclick="G.guide=' + GUIDE_STEPS.length + ';go(\'practice\')">연습장으로 건너뛴다</button></div>';
}
function renderPractice(sc) {
  sc.innerHTML = '<div class="pad"><div class="scene-head" style="margin:0 0 12px"><div class="actline">자유 연습장</div><div class="scene-title">연습장</div><div class="scene-place">여기서는 죽지 않는다. 마음껏 눌러 보자.</div></div>' +
    '<div class="grid2"><button class="btn ember" onclick="A(\'practiceFight\',\'wolf\')">들늑대와 싸워 보기</button><button class="btn" onclick="A(\'practiceFight\',\'golem\')">골렘과 싸워 보기</button><button class="btn" onclick="A(\'practiceGather\')">채집 연습</button><button class="btn" onclick="A(\'practiceFish\')">낚시 연습</button></div>' +
    '<div class="card mt10"><h3>연습장 안내</h3><p class="small">연습장에서는 체력이 0이 되어도 마을로 돌아오지 않는다. 재료와 경험은 그대로 쌓인다.</p></div>' +
    '<button class="btn gold wide mt10" onclick="A(\'practiceExit\')">' + (UI.v29Trial ? '연습을 마치고 처음 화면으로' : '연습을 마치고 길을 고른다') + '</button></div>';
}
ACT.practiceFight = function (id) { G.flags.practice = 1; startBattle(id, { back: 'practice' }); };
ACT.practiceGather = function () { G.place = 'village'; ACT.gather('herb'); go('practice'); };
ACT.practiceFish = function () { G.place = 'village'; ACT.fish(); go('practice'); };
ACT.practiceExit = function () {
  if (UI.v29Trial) { UI.v29Trial = 0; G = null; go('title'); return; }
  G.flags.practice = 0; G.flags.guideDone = 1;
  if (G.path && PATHS[G.path]) { enterStory(PATHS[G.path].start); } else { go('path'); }
};

/* ── 동물·노예·포로 ─────────────────────────── */
function renderBeasts(sc) {
  var list = beastList();
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>내 동물</span></div>' +
    (list.length ? list.map(function (b) {
      var st = beastStat(b), sp = BEASTSP[b.sp];
      var on = G.activeBeasts.indexOf(b.id) >= 0;
      return '<div class="card"><div class="row between"><h3>' + beastName(b) + ' · ' + sp.name + '</h3><span class="pill ' + (on ? 'ok' : '') + '">' + (on ? '데리고 있음' : '쉬는 중') + '</span></div>' +
        '<div class="small">' + b.level + '단계 · 체력 ' + Math.max(0, b.hp) + '/' + st.hp + ' · 배부름 ' + Math.round(b.hunger) + ' · 기분 ' + Math.round(b.mood) + '</div>' +
        '<div class="small">능력 · ' + sp.ability + ' · ' + sp.skill + '</div>' +
        '<div class="grid3 mt10"><button class="btn sm" onclick="A(\'beastToggle\',\'' + b.id + '\')">' + (on ? '쉬게 한다' : '데리고 간다') + '</button>' +
        '<button class="btn sm" onclick="A(\'beastFeed\',\'' + b.id + '\',\'meat\')">고기 먹이기</button>' +
        '<button class="btn sm" onclick="A(\'beastHeal\',\'' + b.id + '\')">치료(약초2)</button></div>' +
        '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'beastPet\',\'' + b.id + '\')">쓰다듬기</button><button class="btn sm" onclick="A(\'beastName\',\'' + b.id + '\')">이름 짓기</button><button class="btn sm ghost" onclick="A(\'beastRelease\',\'' + b.id + '\')">놓아주기</button></div></div>';
    }).join('') : '<div class="empty">아직 길든 동물이 없다 · 지역의 야생 동물에게 먹이를 주자</div>') +
    '<button class="btn ghost wide mt10" onclick="go(\'status\')">돌아간다</button></div>';
}
function renderSlaves(sc) {
  var list = slaveList();
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>노예</span></div><div class="small mb10">데리고 다니는 수 2 · 전체 6</div>' +
    (list.length ? list.map(function (s) {
      var st = slaveStat(s), sp = SLAVESP[s.sp];
      var on = G.activeSlaves.indexOf(s.id) >= 0;
      return '<div class="card"><div class="row between"><h3>' + slaveName(s) + ' · ' + sp.name + '</h3><span class="pill ' + (on ? 'ok' : '') + '">' + (on ? '전투에 낸다' : '대기') + '</span></div>' +
        '<div class="small">' + s.level + '단계 · 강화 +' + (s.up || 0) + ' · 충성 ' + Math.round(s.loyalty) + ' / 100 · 체력 ' + Math.max(0, s.hp) + '/' + st.hp + '</div>' +
        '<div class="small">기술 · ' + sp.skill + ' · ' + sp.desc + '</div>' +
        '<div class="grid3 mt10"><button class="btn sm" onclick="A(\'slaveToggle\',\'' + s.id + '\')">' + (on ? '쉬게 한다' : '데리고 간다') + '</button>' +
        '<button class="btn sm" onclick="A(\'slaveFeed\',\'' + s.id + '\',\'meat\')">먹이기</button>' +
        '<button class="btn sm" onclick="A(\'slaveTrain\',\'' + s.id + '\')">훈련(25금화)</button></div>' +
        '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'slaveUp\',\'' + s.id + '\')">강화</button><button class="btn sm" onclick="A(\'slaveName\',\'' + s.id + '\')">이름</button><button class="btn sm ghost" onclick="A(\'slaveRelease\',\'' + s.id + '\')">풀어주기</button></div></div>';
    }).join('') : '<div class="empty">아직 노예가 없다 · 몬스터 체력을 25% 아래로 떨어뜨리고 사슬을 쓰자</div>') +
    '<div class="warnbox mt10">충성이 낮으면 명령을 거부하고, 아주 낮으면 도망간다. 먹이와 훈련으로 충성을 올려라.</div>' +
    '<button class="btn ghost wide mt10" onclick="go(\'status\')">돌아간다</button></div>';
}
function renderPrisoners(sc) {
  var ps = G.prisoners || {};
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>포로</span></div>' +
    (Object.keys(ps).length ? Object.keys(ps).map(function (id) {
      var p = ps[id];
      return '<div class="card"><div class="row between"><h3>' + id + '</h3><span class="pill">신뢰 ' + p.trust + '</span></div>' +
        '<div class="small">데리고 있는 사람. 신뢰 60이면 스스로 곁에 남는다.</div>' +
        '<div class="grid3 mt10"><button class="btn sm" onclick="A(\'prisonerTalk\',\'' + id + '\')">말을 건다</button><button class="btn sm" onclick="A(\'prisonerFeed\',\'' + id + '\')">먹인다</button><button class="btn sm" onclick="A(\'prisonerHeal\',\'' + id + '\')">치료한다</button></div>' +
        '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'prisonerFree\',\'' + id + '\')">풀어 준다</button><button class="btn sm" onclick="A(\'prisonerRansom\',\'' + id + '\')">몸값 받고 보낸다</button><button class="btn sm" onclick="A(\'prisonerKept\',\'' + id + '\')">곁에 둔다</button></div></div>';
    }).join('') : '<div class="empty">포로가 없다</div>') +
    '<button class="btn ghost wide mt10" onclick="go(\'status\')">돌아간다</button></div>';
}

/* ── 연애 ─────────────────────────────────── */
function renderLove(sc) {
  if (UI.loveId) { renderLoveDetail(sc); return; }
  var q = (UI.loveQ || '').trim();
  var region = UI.loveRegion || '전체';
  var list = HEROES.filter(function (h) { return (region === '전체' || h.home === region) && (!q || h.name.indexOf(q) >= 0 || h.job.indexOf(q) >= 0); });
  var page = UI.lovePage || 1, per = 20;
  var pages = Math.max(1, Math.ceil(list.length / per));
  page = clamp(page, 1, pages); UI.lovePage = page;
  var slice = list.slice((page - 1) * per, page * per);
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>인연</span></div>' +
    '<div class="row" style="gap:6px"><input id="lq" value="' + esc(q) + '" placeholder="이름이나 직업으로 찾기" style="flex:1;min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid #5c4433;background:#14100d;color:#f7eddf;font-size:15px"><button class="btn sm" onclick="UI.loveQ=document.getElementById(\'lq\').value;UI.lovePage=1;render()">찾기</button></div>' +
    '<div style="display:flex;gap:5px;overflow-x:auto;padding:8px 0">' + ['전체'].concat(Object.keys(REG)).map(function (r) { return '<button class="pill ' + (region === r ? 'gold' : '') + '" style="min-height:32px" onclick="UI.loveRegion=\'' + r + '\';UI.lovePage=1;render()">' + (r === '전체' ? '전체' : REG[r].name) + '</button>'; }).join('') + '</div>' +
    '<div class="small mb6">' + list.length + '명 · ' + page + ' / ' + pages + '쪽</div>' +
    slice.map(function (h) {
      var L = G.love[h.id];
      return '<button class="item" style="width:100%" onclick="UI.loveId=\'' + h.id + '\';render()"><span class="ic">♥</span><span class="grow"><span class="nm">' + h.name + ' · ' + h.age + '살</span><span class="ds">' + h.job + ' · ' + h.homeName + (L ? ' · ' + LOVE_STAGES[L.stage] : '') + '</span></span><span class="ct">' + (L ? L.a : 0) + '</span></button>';
    }).join('') +
    '<div class="row between mt10"><button class="btn" onclick="UI.lovePage=Math.max(1,' + (page - 1) + ');render()">이전</button><button class="btn" onclick="UI.lovePage=Math.min(' + pages + ',' + (page + 1) + ');render()">다음</button></div>' +
    '<button class="btn ghost wide mt10" onclick="go(\'status\')">돌아간다</button></div>';
}
function renderLoveDetail(sc) {
  var h = byId(HEROES, UI.loveId);
  if (!h) { UI.loveId = null; render(); return; }
  var L = G.love[h.id] || { a: 0, stage: 0, gifts: 0, dates: 0 };
  var spots = DATESPOTS.filter(function (s) { return L.stage >= s.minStage; });
  sc.innerHTML = '<div class="pad"><button class="btn sm ghost" onclick="UI.loveId=null;render()">← 인연 목록</button>' +
    '<div class="scene-head" style="margin:10px 0 0"><div class="actline">' + h.homeName + ' · ' + h.job + '</div><div class="scene-title">' + h.name + '</div><div class="scene-place">' + h.age + '살 · ' + h.tone + ' · ' + h.traits.join(' · ') + '</div></div>' +
    '<div class="reader" style="margin:0;border-radius:0 0 14px 14px">' +
    '<p class="line narr">' + h.desc + '</p>' +
    '<p class="line"><span class="who">' + h.name + '</span>' + h.firstLine + '</p>' +
    '<p class="line narr">좋아하는 것 · ' + h.likes + '<br>싫어하는 것 · ' + h.dislikes + '<br>사연 · ' + h.past + '</p>' +
    '<p class="line narr">' + (typeof traitLine==='function'?traitLine('인연',h.id,h.name):'') + '</p></div>' +
    '<div class="card mt10"><div class="row between"><h3>호감도 ' + L.a + ' / 100</h3><span class="pill hot">' + LOVE_STAGES[L.stage] + '</span></div>' +
    '<div class="meter"><i style="width:' + L.a + '%"></i></div>' +
    '<div class="grid2 mt10"><button class="btn" onclick="A(\'loveTalk\',\'' + h.id + '\')">말을 건다</button><button class="btn" onclick="A(\'loveGift\',\'' + h.id + '\')">선물한다</button><button class="btn" onclick="A(\'loveDate\',\'' + h.id + '\')">함께 걷는다</button><button class="btn gold" onclick="A(\'confess\',\'' + h.id + '\')">마음을 전한다</button></div></div>' +
    '<div class="card"><h3>노선</h3>' + loveRoute(h) + '</div>' +
    (h.deep ? '<div class="small">깊은 노선 · 장면 ' + h.scenes + '개 · 대사 ' + h.lines + '줄</div>' : '') +
    '</div>';
}
function loveRoute(h) {
  var n = 15;
  var L = G.love[h.id] || { a: 0 };
  var out = '';
  for (var i = 0; i < n; i++) {
    var need = Math.round(i * 100 / n);
    var open = L.a >= need;
    out += '<button class="btn sm wide mb6 ' + (open ? '' : 'ghost') + '" ' + (open ? 'onclick="A(\'loveScene\',\'' + h.id + '\',' + i + '\')"' : '') + '>' + (i + 1) + '장면 · ' + (open ? '열림' : '호감도 ' + need + ' 필요') + '</button>';
  }
  return out;
}
ACT.loveTalk = function (id) {
  var h = byId(HEROES, id); if (!h) return;
  var L = loveRec(id);
  if (!L.met) { L.met = 1; }
  addLove(id, 3 + rnd(3));
  advance(1);
  modal('<h3>' + h.name + '</h3><p class="lead">' + h.talk + '</p><button class="btn gold wide" onclick="closeModal();render()">좋다</button>');
};
ACT.loveGift = function (id) {
  var list = bagList(function (it) { return it.kind === '재료' || it.kind === '요리' || it.kind === '먹을 것'; }).slice(0, 12);
  modal('<h3>' + (byId(HEROES, id) || {}).name + '에게 선물</h3><p class="lead">무엇을 줄까. 좋아하는 것을 주면 크게 기뻐한다.</p>' +
    (list.length ? list.map(function (x) { return '<button class="btn wide mb6" onclick="closeModal();A(\'gift\',\'' + id + '\',\'' + x.id + '\')">' + x.it.name + ' ×' + x.n + '</button>'; }).join('') : '<div class="empty">줄 것이 없다</div>') +
    '<button class="btn ghost wide mt10" onclick="closeModal()">그만두기</button>');
};
ACT.loveDate = function (id) {
  var L = loveRec(id);
  var spots = DATESPOTS.filter(function (s) { return L.stage >= s.minStage; });
  modal('<h3>어디로 갈까</h3>' + (spots.length ? spots.map(function (s) { return '<button class="btn wide mb6" onclick="closeModal();A(\'date\',\'' + id + '\',\'' + s.id + '\')">' + s.name + ' · ' + s.desc + '</button>'; }).join('') : '<div class="empty">아직 함께 갈 수 있는 곳이 없다</div>') + '<button class="btn ghost wide mt10" onclick="closeModal()">그만두기</button>');
};
ACT.loveScene = function (id, i) {
  var h = byId(HEROES, id); if (!h) return;
  var scene = heroineScene(h, i);
  modal('<h3>' + scene.title + '</h3><p class="lead">' + scene.body + '</p>' +
    scene.choices.map(function (c, ci) { return '<button class="btn wide mb6" onclick="closeModal();A(\'loveAnswer\',\'' + id + '\',' + i + ',' + ci + ')">' + c.t + '</button>'; }).join('') +
    '<button class="btn ghost wide mt10" onclick="closeModal()">나중에</button>');
};
ACT.loveAnswer = function (id, si, ci) {
  var h = byId(HEROES, id), scene = heroineScene(h, si), c = scene.choices[ci];
  addLove(id, c.love); toast(c.res);
  render();
};

/* ── 상점·대장간·부엌·낚시 ──────────────────── */
function renderShop(sc) {
  var r = REG[G.place];
  var tab = UI.shopTab || '사기';
  var list = tab === '사기' ? (r.shop || []).map(function (id) { return { id: id, n: 1, it: ITEMS[id] }; }).filter(function (x) { return x.it; }) : bagList();
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>' + r.name + ' 상점</span></div>' +
    '<div class="row" style="gap:6px;margin-bottom:10px"><button class="pill ' + (tab === '사기' ? 'gold' : '') + '" onclick="UI.shopTab=\'사기\';render()">사기</button><button class="pill ' + (tab === '팔기' ? 'gold' : '') + '" onclick="UI.shopTab=\'팔기\';render()">팔기</button><button class="btn sm" onclick="A(\'sellAll\')">재료 모두 팔기</button></div>' +
    list.map(function (x) {
      return '<div class="item"><span class="ic">' + itemIco(x.it.kind, x.it.id) + '</span><span class="grow"><span class="nm">' + x.it.name + '</span><span class="ds">' + x.it.desc + '</span></span><span class="ct">' + priceOf(x.id, tab === '사기') + '</span>' +
        '<button class="btn sm" onclick="A(\'' + (tab === '사기' ? 'buy' : 'sell') + '\',\'' + x.id + '\')">' + (tab === '사기' ? '사기' : '팔기') + '</button></div>';
    }).join('') + '<button class="btn ghost wide mt10" onclick="go(\'region\')">돌아간다</button></div>';
}
function renderForge(sc) {
  var tab = UI.forgeTab || '제작';
  var list = tab === '제작' ? recipeList() : [];
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>대장간</span></div>' +
    '<div class="row" style="gap:6px;margin-bottom:8px"><button class="pill ' + (tab === '제작' ? 'gold' : '') + '" onclick="UI.forgeTab=\'제작\';render()">제작</button><button class="pill ' + (tab === '강화' ? 'gold' : '') + '" onclick="UI.forgeTab=\'강화\';render()">강화</button></div>' +
    (tab === '제작' ? '<div class="small mb6">만들 수 있는 것 ' + list.length + '가지 · 숙련 ' + G.mastery.craft + '</div>' + list.map(function (r) {
      var it = ITEMS[r.out], can = true;
      for (var m in r.need) if (!hasItem(m, r.need[m])) can = false;
      return '<div class="item"><span class="ic">' + itemIco(it.kind, r.out) + '</span><span class="grow"><span class="nm">' + it.name + '</span><span class="ds">' + Object.keys(r.need).map(function (m) { return itemName(m) + ' ' + r.need[m]; }).join(' · ') + (r.gold ? ' · ' + r.gold + '금화' : '') + '</span></span><button class="btn sm ' + (can ? 'gold' : 'ghost') + '" onclick="A(\'craft\',\'' + r.out + '\')">만들기</button></div>';
    }).join('') : GEAR.filter(function (g) { return hasItem(g.id, 1) || Object.keys(G.equip).some(function (k) { return G.equip[k] === g.id; }); }).map(function (g) {
      return '<div class="item"><span class="ic">' + itemIco(g.kind, g.id) + '</span><span class="grow"><span class="nm">' + g.name + ' +' + (G.enh[g.id] || 0) + '</span><span class="ds">' + (G.qual[g.id] || '보통') + ' · 강화 비용 ' + (40 + (G.enh[g.id] || 0) * 45) + '금화</span></span><button class="btn sm" onclick="A(\'enhance\',\'' + g.id + '\')">강화</button></div>';
    }).join('')) +
    '<button class="btn ghost wide mt10" onclick="go(\'region\')">돌아간다</button></div>';
}
function renderKitchen(sc) {
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>부엌</span></div><div class="small mb6">요리 ' + COOKS.length + '가지 · 숙련 ' + G.mastery.cook + '</div>' +
    COOKS.map(function (c) {
      var it = ITEMS[c.out], can = true;
      for (var m in c.need) if (!hasItem(m, c.need[m])) can = false;
      return '<div class="item"><span class="ic">' + itemIco(it.kind, c.out) + '</span><span class="grow"><span class="nm">' + it.name + '</span><span class="ds">' + Object.keys(c.need).map(function (m) { return itemName(m) + ' ' + c.need[m]; }).join(' · ') + '</span></span><button class="btn sm ' + (can ? 'gold' : 'ghost') + '" onclick="A(\'cook\',\'' + c.out + '\')">만들기</button></div>';
    }).join('') + '<button class="btn ghost wide mt10" onclick="go(\'region\')">돌아간다</button></div>';
}
function renderFish(sc) {
  var r = REG[G.place];
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>' + r.name + ' 낚시터</span></div>' +
    '<div class="card"><h3>낚싯대 ' + (G.tools.fish || 1) + '단계 · 숙련 ' + G.mastery.fish + '</h3><p class="small">' + (r.fish || []).map(function (id) { return FISH[id] ? FISH[id].name : ''; }).join(' · ') + '</p>' +
    '<button class="btn gold wide mt10" onclick="A(\'fish\')">낚싯대를 던진다</button></div>' +
    '<div class="small">잡은 물고기 ' + Object.keys(G.codex.fish).length + ' / ' + Object.keys(FISH).length + '종</div>' +
    '<button class="btn ghost wide mt10" onclick="go(\'region\')">돌아간다</button></div>';
}
function renderTame(sc) {
  var r = REG[G.place];
  var list = (r.wild || []).filter(function (id) { return BEASTSP[id]; });
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>야생 동물</span></div>' +
    (list.length ? list.map(function (id) {
      var sp = BEASTSP[id], T = G.tame[id] || { aff: 0, tries: 0 };
      return '<div class="card"><div class="row between"><h3>' + sp.name + '</h3><span class="pill hot">친밀도 ' + T.aff + ' / 12</span></div>' +
        '<div class="small">' + sp.desc + '</div><div class="small">능력 · ' + sp.ability + ' · 좋아하는 먹이 · ' + itemName(sp.fav) + '</div>' +
        '<div class="grid3 mt10">' + ['meat', 'cookedmeat', 'herb', 'fish', 'grain', 'honey'].filter(function (f) { return ITEMS[f]; }).map(function (f) {
          return '<button class="btn sm" onclick="A(\'tameTry\',\'' + id + '\',\'' + f + '\')">' + itemName(f) + ' (' + itemCount(f) + ')</button>';
        }).join('') + '</div></div>';
    }).join('') : '<div class="empty">여기엔 야생 동물이 없다</div>') +
    '<button class="btn ghost wide mt10" onclick="go(\'region\')">돌아간다</button></div>';
}

/* ── 도시 화면 ─────────────────────────────── */
function renderCity(sc) {
  if (!G.city.founded) {
    sc.innerHTML = '<div class="pad"><div class="empty">아직 영지가 없다. 이야기를 이어가면 얻게 된다.</div><button class="btn ghost wide mt10" onclick="go(\'region\')">돌아간다</button></div>'; return;
  }
  cityInit();
  var tab = UI.cityTab || '개요';
  var c = G.city;
  var tabs = ['개요', '건설', '병력', '병기', '인재', '외교', '공략', '사건'];
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>' + (G.flags.taesu ? '맡겨진 땅 · 잿불 골짜기' : '잿불 골짜기') + '</span></div>' +
    '<div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:8px">' + tabs.map(function (t) { return '<button class="pill ' + (tab === t ? 'gold' : '') + '" style="min-height:34px" onclick="A(\'cityTab\',\'' + t + '\')">' + t + '</button>'; }).join('') + '</div>' +
    cityBody(tab, c) + '<button class="btn ghost wide mt10" onclick="go(\'region\')">지역으로</button></div>';
}
function cityBody(tab, c) {
  if (tab === '개요') {
    return '<div class="card"><table class="tbl">' +
      '<tr><td>민심</td><td><b>' + Math.round(c.mood) + '</b> / 100</td></tr><tr><td>치안</td><td><b>' + Math.round(c.order) + '</b> / 100</td></tr>' +
      '<tr><td>세율</td><td><b>' + c.tax + '</b> / 5</td></tr><tr><td>인구</td><td><b>' + c.pop + '</b></td></tr>' +
      '<tr><td>기술</td><td><b>' + Math.round(c.tech) + '</b></td></tr><tr><td>병력</td><td><b>' + Object.keys(c.troops).reduce(function (s, k) { return s + c.troops[k]; }, 0) + '</b> · 전투력 ' + cityPower() + '</td></tr></table>' +
      '<div class="grid2 mt10"><button class="btn" onclick="A(\'taxUp\')">세율 올리기</button><button class="btn" onclick="A(\'taxDown\')">세율 내리기</button><button class="btn" onclick="A(\'festival\')">축제(식량20·60금화)</button><button class="btn" onclick="A(\'patrol\')">순찰</button><button class="btn" onclick="A(\'distribute\')">식량 배급</button><button class="btn" onclick="A(\'taesuTax\')">상납하기</button></div></div>' +
      '<div class="card"><h3>자원</h3><div class="row" style="flex-wrap:wrap;gap:6px">' + ['wood', 'stone', 'ore', 'food', 'ashdust'].map(function (r) { return '<span class="pill">' + resName(r) + ' ' + Math.round(c.res[r] || 0) + '</span>'; }).join('') + '</div></div>' +
      '<div class="card"><h3>점령한 도시</h3>' + Object.keys(CITIES).map(function (id) { return '<div class="row between mb6"><span>' + CITIES[id].name + '</span><span class="pill ' + (c.owned[id] ? 'ok' : '') + '">' + (c.owned[id] ? '내 것' : '아직') + '</span></div>'; }).join('') + '</div>';
  }
  if (tab === '건설') {
    return (c.build ? '<div class="warnbox mb10">' + byId(BUILDINGS, c.build.id).name + ' 공사 중 · 남은 ' + c.build.left + '시간</div>' : '') +
      BUILDINGS.map(function (b) {
        var lv = c.buildings[b.id] || 0, cost = buildCost(b, lv);
        return '<div class="item"><span class="ic">' + (b.id === 'wall' ? '▣' : '◆') + '</span><span class="grow"><span class="nm">' + b.name + ' ' + lv + ' / ' + b.max + '</span><span class="ds">' + b.desc + ' · ' + Object.keys(cost).map(function (k) { return (k === 'gold' ? '금화 ' : itemName(k) + ' ') + Math.round(cost[k]); }).join(' ') + ' · ' + b.time + '시간</span></span><button class="btn sm" onclick="A(\'buildStart\',\'' + b.id + '\')">짓기</button></div>';
      }).join('');
  }
  if (tab === '병력') {
    return '<div class="card"><h3>훈련도 ' + c.train + ' · 전투력 ' + cityPower() + '</h3><div class="small">상한 ' + (10 + c.buildings.barracks * 15) + '명</div>' +
      Object.keys(TROOPS).map(function (k) { var t = TROOPS[k]; return '<div class="row between mb6"><span>' + t.name + ' <b>' + (c.troops[k] || 0) + '</b> <span class="small">' + t.desc + '</span></span><button class="btn sm" onclick="A(\'recruit\',\'' + k + '\')">5명 모집</button></div>'; }).join('') +
      '<button class="btn wide mt10" onclick="A(\'trainTroops\')">훈련한다 (50금화·식량10)</button></div>' +
      '<div class="small">유지비 · 병사가 늘면 식량이 든다. 식량이 모자라면 떠난다.</div>';
  }
  if (tab === '병기') {
    return '<div class="card"><h3>병기 제조</h3><div class="small">기술 ' + Math.round(c.tech) + '</div>' +
      Object.keys(WEAPONS).map(function (id) { var w = WEAPONS[id]; return '<div class="row between mb6"><span>' + w.name + ' <b>' + (c.weapons[id] || 0) + '</b> <span class="small">' + w.desc + ' · 기술 ' + w.tech + '</span></span><button class="btn sm" onclick="A(\'makeWeapon\',\'' + id + '\')">만들기</button></div>'; }).join('') +
      '<div class="small mt10">병기를 만들면 병력 전투력이 오른다. 기술은 대장간·인재로 오른다.</div></div>';
  }
  if (tab === '인재') {
    return '<div class="card"><h3>인재 등용</h3><div class="small">동행하는 사람을 내정·군사·기술에 배치한다.</div>' +
      Object.keys(COMPS).filter(function (id) { return G.comps[id]; }).map(function (id) {
        var o = OFFICERS[id] || { name: COMPS[id].name, gov: 3, war: 3, tech: 3, desc: '' };
        var role = c.officers[id] || 'none';
        return '<div class="mb10"><div class="row between"><b>' + o.name + '</b><span class="pill">' + (role === 'none' ? '배치 안 됨' : role === 'gov' ? '내정' : role === 'war' ? '군사' : '기술') + '</span></div><div class="small">내정 ' + o.gov + ' · 군사 ' + o.war + ' · 기술 ' + o.tech + ' · ' + o.desc + '</div>' +
          '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'assignOfficer\',\'' + id + '\',\'gov\')">내정</button><button class="btn sm" onclick="A(\'assignOfficer\',\'' + id + '\',\'war\')">군사</button><button class="btn sm" onclick="A(\'assignOfficer\',\'' + id + '\',\'tech\')">기술</button></div></div>';
      }).join('') + '</div>';
  }
  if (tab === '외교') {
    return Object.keys(CITIES).map(function (id) {
      var ci = CITIES[id], d = c.dipl[id] || {};
      return '<div class="card"><div class="row between"><h3>' + ci.name + '</h3><span class="pill">방어 ' + ci.def + '</span></div><div class="small">' + ci.desc + '</div>' +
        '<div class="small mt6">' + (d.ally ? '동맹' : d.war ? '전쟁 중' : '평화') + (c.owned[id] ? ' · 내 도시' : '') + '</div>' +
        '<div class="grid3 mt10"><button class="btn sm" onclick="A(\'diplo\',\'' + id + '\',\'ally\')">동맹(120)</button><button class="btn sm" onclick="A(\'diplo\',\'' + id + '\',\'war\')">선전포고</button><button class="btn sm" onclick="A(\'diplo\',\'' + id + '\',\'gift\')">예물(60)</button></div></div>';
    }).join('');
  }
  if (tab === '공략') {
    return Object.keys(CITIES).map(function (id) {
      var ci = CITIES[id];
      return '<div class="card"><div class="row between"><h3>' + ci.name + '</h3><span class="pill ' + (c.owned[id] ? 'ok' : 'hot') + '">' + (c.owned[id] ? '점령함' : '방어 ' + ci.def) + '</span></div><div class="small">' + ci.desc + '</div>' +
        (c.owned[id] ? '<div class="small mt6">세금 ' + ci.income.gold + '금화 · 자원이 들어온다</div>' : '<button class="btn ember wide mt10" onclick="A(\'attackCity\',\'' + id + '\')">원정을 보낸다 (병력·동물·노예 함께)</button>') + '</div>';
    }).join('') + '<div class="warnbox mt10">전투력 ' + cityPower() + ' · 동물 ' + activeBeastObjs().length + ' · 노예 ' + activeSlaveObjs().length + '. 방어보다 높아야 이긴다.</div>';
  }
  if (tab === '사건') {
    return '<div class="card"><h3>오늘의 사건</h3><p class="small">날이 바뀌면 사건이 생긴다. 민심이 낮으면 반란이 잦다.</p><button class="btn wide mt10" onclick="cityEvent()">사건을 연다</button></div>' +
      '<div class="card"><h3>기록</h3><div class="small">세운 건물 ' + G.stats.builds + ' · 점령 ' + G.stats.conquests + ' · 민심 ' + Math.round(c.mood) + '</div></div>';
  }
  return '';
}

/* ── 군영(병사·장수) ───────────────────────── */
function renderCamp(sc) {
  if (!G.flags.soldierpath && !G.flags.taesu) { go('region'); return; }
  var next = RANKS[Math.min(RANKS.length - 1, (G.rank || 0) + 1)];
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>군영 · ' + rankName() + '</span></div>' +
    '<div class="card"><table class="tbl"><tr><td>계급</td><td><b>' + rankName() + '</b></td></tr><tr><td>전공</td><td><b>' + (G.merit || 0) + '</b>' + (next && next.merit ? ' / ' + next.merit : '') + '</td></tr>' +
    '<tr><td>신뢰</td><td><b>' + (G.trust || 0) + '</b></td></tr><tr><td>지휘 병력</td><td><b>' + RANKS[G.rank || 0].men + '</b>명</td></tr></table>' +
    '<div class="meter mt10"><i style="width:' + clamp((G.merit || 0) / (next && next.merit ? next.merit : 1) * 100, 0, 100) + '%"></i></div></div>' +
    '<div class="card"><h3>군무</h3><div class="grid2">' +
    [['patrol', '순찰'], ['supply', '보급 나르기'], ['scout', '정찰'], ['drill', '무예 훈련'], ['rescue', '부하 구출']].map(function (d) { return '<button class="btn" onclick="A(\'duty\',\'' + d[0] + '\')">' + d[1] + '</button>'; }).join('') + '</div></div>' +
    ((G.flags.taesuOffer && !G.flags.taesu) ? '<div class="card"><h3>태수 임명</h3><p class="small">상관이 잿불 골짜기를 맡기려 한다. 태수는 나라에서 맡은 자리다.</p><button class="btn gold wide mt10" onclick="A(\'taesuAccept\')">태수를 받는다</button></div>' : '') +
    (G.flags.taesu ? '<button class="btn gold wide" onclick="A(\'cityTab\',\'개요\');go(\'city\')">태수로서 다스린다</button>' : '') +
    '<button class="btn ghost wide mt10" onclick="go(\'region\')">지역으로</button></div>';
}

/* ── 탑 ───────────────────────────────────── */
function renderTower(sc) {
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>시련의 탑</span></div>' +
    '<div class="card"><h3>최고 기록 ' + G.tower + '층</h3><p class="small">층마다 강해지고 보상이 는다. 다섯 층마다 큰 보상이 있다.</p>' +
    '<button class="btn ember wide mt10" onclick="A(\'towerEnter\',' + (G.tower + 1) + ')">' + (G.tower + 1) + '층에 오른다</button>' +
    '<button class="btn ghost wide mt6" onclick="A(\'towerEnter\',1)">1층부터 다시</button></div>' +
    '<div class="small">100층 이상도 오를 수 있다. 층이 높을수록 몬스터가 강해진다.</div>' +
    '<button class="btn ghost wide mt10" onclick="go(\'region\')">돌아간다</button></div>';
}

/* ── 화면 등록 ─────────────────────────────── */
VIEWS.title = renderTitle;
VIEWS.path = renderPath;
VIEWS.story = renderStory;
VIEWS.ending = renderEnding;
VIEWS.map = renderMap;
VIEWS.region = renderRegion;
VIEWS.battle = renderBattle;
VIEWS.hunt = renderHunt; VIEWS.fight = renderFight;
VIEWS.bag = renderBag; VIEWS.status = renderStatus;
VIEWS.quest = renderQuest; VIEWS.codex = renderCodex; VIEWS.ach = renderAch;
VIEWS.save = renderSave; VIEWS.settings = renderSettings;
VIEWS.guide = renderGuide; VIEWS.practice = renderPractice;
VIEWS.beasts = renderBeasts; VIEWS.slaves = renderSlaves; VIEWS.prisoners = renderPrisoners;
VIEWS.love = renderLove; VIEWS.love_dates = renderLove;
VIEWS.shop = renderShop; VIEWS.forge = renderForge; VIEWS.kitchen = renderKitchen; VIEWS.fish = renderFish; VIEWS.tame = renderTame;
VIEWS.city = renderCity; VIEWS.camp = renderCamp; VIEWS.tower = renderTower;
VIEWS.board = renderQuest; VIEWS.record = renderQuest;

function setBonusText() {
  var s = setBonus();
  var names = { atk: '공격', def: '방어', hp: '체력', mp: '마력', agi: '민첩' };
  var out = [];
  for (var k in s) if (s[k]) out.push(names[k] + ' +' + s[k]);
  return out.length ? out.join(' · ') : '없음';
}

function resName(r) { return { wood: '목재', stone: '석재', ore: '광석', food: '식량', ashdust: '재의 가루', gold: '금화' }[r] || r; }

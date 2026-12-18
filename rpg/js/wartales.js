/* ── 워테일즈 기준 틀: 아래 단추·일행·전투 판·밧줄·지도 위 것들 ── */
(function () {
  'use strict';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function r1(n) { return Math.round(n * 10) / 10; }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function num(n) { return (n || 0).toLocaleString('ko-KR'); }

  /* ══ 아래 단추: 일행 · 가방 · 지도 · 제작법 · 지식 · 진지 ══ */
  var ICON2 = {
    party: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><circle cx="17" cy="9" r="2.2"/><path d="M15 19c0-2.2 1.6-3.6 3.6-3.6"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 9h14l-1.2 11H6.2L5 9z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>',
    map: '<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/></svg>',
    craft: '<svg viewBox="0 0 24 24"><path d="M14 4l6 6-3 3-6-6 3-3z"/><path d="M11 9L4 16v4h4l7-7"/></svg>',
    know: '<svg viewBox="0 0 24 24"><path d="M4 5c3-1 5-1 8 1 3-2 5-2 8-1v13c-3-1-5-1-8 1-3-2-5-2-8-1V5z"/><path d="M12 6v13"/></svg>',
    camp: '<svg viewBox="0 0 24 24"><path d="M12 4l8 15H4L12 4z"/><path d="M12 12l3 7H9l3-7z"/></svg>'
  };
  navHtml = function () {
    var items = [['party', '일행', ICON2.party], ['bag', '가방', ICON2.bag], ['map', '지도', ICON2.map],
      ['craft', '제작법', ICON2.craft], ['knowledge', '지식', ICON2.know], ['camp', '진지', ICON2.camp]];
    return items.map(function (it) {
      var on = (UI.view === it[0] || (it[0] === 'map' && ['map', 'bigmap', 'maplist', 'journey'].indexOf(UI.view) >= 0) || (it[0] === 'party' && ['hero', 'look', 'beasts', 'slaves', 'band', 'family'].indexOf(UI.view) >= 0) ||
        (it[0] === 'craft' && ['forge', 'kitchen', 'shop', 'trade', 'citybuild', 'blocks', 'ucity'].indexOf(UI.view) >= 0) ||
        (it[0] === 'knowledge' && ['codex', 'quest', 'ach', 'hub', 'tales', 'world'].indexOf(UI.view) >= 0) ||
        (it[0] === 'camp' && ['camp', 'region', 'inside', 'mine', 'field', 'hunt', 'dun2'].indexOf(UI.view) >= 0)) ? ' class="on"' : '';
      return '<button' + on + ' onclick="A(\'nav\',\'' + it[0] + '\')">' + it[2] + '<span>' + it[1] + '</span></button>';
    }).join('');
  };
  var oldNav = ACT.nav;
  ACT.nav = function (v) {
    if (v === 'party') { go('party'); return; }
    if (v === 'craft') { go('craft'); return; }
    if (v === 'knowledge') { go('knowledge'); return; }
    if (v === 'camp') { go('camp'); return; }
    oldNav(v);
  };

  /* ══ 일행 ═════════════════════════════════ */
  function faceSvg(L, seed) {
    var hair = L.hair, skin = L.skin, cloth = L.clothColor;
    var s = '<svg viewBox="0 0 64 76" xmlns="http://www.w3.org/2000/svg">';
    s += '<rect width="64" height="76" fill="#12100d"/>';
    s += '<ellipse cx="32" cy="70" rx="22" ry="6" fill="#000" opacity=".4"/>';
    s += '<path d="M14,76 q2,-22 18,-24 q16,2 18,24 z" fill="' + cloth + '"/>';
    s += '<rect x="27" y="40" width="10" height="10" fill="' + shade(skin, .9) + '"/>';
    s += '<ellipse cx="32" cy="34" rx="12" ry="13" fill="' + skin + '"/>';
    s += '<path d="M19,32 q1,-16 13,-16 q12,0 13,16 q-3,-8 -13,-8 q-10,0 -13,8 z" fill="' + hair + '"/>';
    if (L.hairStyle === '긴') s += '<path d="M19,32 q-3,18 2,24 l6,-2 q-3,-10 -2,-20 z M45,32 q3,18 -2,24 l-6,-2 q3,-10 2,-20 z" fill="' + hair + '"/>';
    if (L.helm === '투구') s += '<path d="M18,30 q0,-18 14,-18 q14,0 14,18 l0,3 -28,0 z" fill="#8a94a2"/><rect x="29" y="30" width="6" height="14" fill="#6a7482"/>';
    if (L.helm === '가죽모자') s += '<path d="M18,30 q0,-16 14,-16 q14,0 14,16 z" fill="#6a4a30"/><rect x="15" y="28" width="34" height="4" rx="2" fill="#5a3e28"/>';
    if (L.helm === '뚜껑') s += '<ellipse cx="32" cy="22" rx="16" ry="5" fill="#c9b48a"/>';
    s += '<circle cx="27" cy="34" r="1.6" fill="#2a2018"/><circle cx="37" cy="34" r="1.6" fill="#2a2018"/>';
    s += '<path d="M29,40 q3,2 6,0" stroke="#8a4a40" stroke-width="1.4" fill="none"/>';
    if (L.beard !== '없음') s += '<path d="M24,40 q8,10 16,0 q-2,8 -8,8 q-6,0 -8,-8 z" fill="' + hair + '" opacity=".9"/>';
    s += '<path d="M49,76 q3,-24 -6,-34" stroke="' + shade(cloth, .7) + '" stroke-width="2" fill="none"/>';
    s += '</svg>';
    return s;
  }
  function shade(c, k) {
    var h = String(c).replace('#', '');
    var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    function f(v) { v = Math.round(cl(v * k, 0, 255)); var s = v.toString(16); return s.length < 2 ? '0' + s : s; }
    return '#' + f(r) + f(g) + f(b);
  }
  /* 동료·용병·짐승의 초상: 모두 붓그림 초상화로 (도형 얼굴 없음) */
  var BEAST_IMG = { dog: 'mon-wolf', goat: 'mon-deer', hawk: 'mon-falcon', boar: 'mon-boar', cat: 'mon-wolf', fox: 'mon-falcon' };
  function portraitFor(c) {
    if (c.beast) {
      var f = BEAST_IMG[c.sp] || 'mon-wolf';
      return '<img src="img/npc/' + f + '.jpg" alt="" style="width:100%;height:100%;object-fit:cover;object-position:50% 30%">';
    }
    var role = (window.PORT && PORT.roleOf) ? PORT.roleOf(c.job || '') : 'merchant';
    var file = (window.PORT && PORT.imgOf) ? PORT.imgOf(role, window.NAT ? NAT.east() : false) : 'img/npc/npc-merchant.jpg';
    return '<img src="' + file + '" alt="" style="width:100%;height:100%;object-fit:cover;object-position:50% 12%">';
  }
  window.portraitFor = portraitFor;

  function companions() {
    var out = [];
    var L = window.lookGet ? lookGet() : null;
    out.push({ id: 'me', name: G.name, job: '나', lv: G.level, hp: G.hp, hpm: hpMax(), ar: (window.eff ? eff().def : 0) * 2, look: L, me: 1 });
    try {
      (G.band && G.band.members || []).slice(0, 6).forEach(function (m, i) {
        out.push({ id: m.id || 'b' + i, name: m.name, job: m.job || '용병', lv: m.lv || G.level, hp: m.hp || 40, hpm: m.hpMax || 50, ar: m.def || 4, look: { hair: '#3a2a20', skin: '#dcbb92', clothColor: ['#4f6e62', '#6a5a7a', '#8a5a4a'][i % 3], hairStyle: '짧은', beard: '없음', helm: '없음' } });
      });
      (G.party || []).slice(0, 3).forEach(function (p, i) {
        if (typeof p === 'string') { /* v75: 이야기 동료(세린 등)도 명단에 세운다 */
          var c = (window.COMPS && COMPS[p]) || null; if (!c) return;
          var st = window.compStat ? compStat(p) : { hp: 40, def: 3 };
          out.push({ id: p, name: c.name, job: c.role || '동료', lv: G.level, hp: st.hp, hpm: st.hp, ar: (st.def || 3) * 2, fig: c.fig, look: { hair: '#241c18', skin: '#e8c9a0', clothColor: '#3f5070', hairStyle: '긴', beard: '없음', helm: '없음' } });
          return;
        }
        out.push({ id: 'p' + i, name: p.name || '동료', job: p.job || '동료', lv: p.lv || G.level, hp: p.hp || 30, hpm: p.hpMax || 40, ar: p.def || 3, look: { hair: '#241c18', skin: '#e8c9a0', clothColor: '#3f5070', hairStyle: '긴', beard: '없음', helm: '없음' } });
      });
      Object.keys(G.beasts || {}).filter(function (k) { return G.beasts[k] && G.beasts[k].hp > 0; }).slice(0, 3).forEach(function (k, i) {
        var b = G.beasts[k];
        out.push({ id: 'beast' + k, name: b.name || ('짐승 ' + (i + 1)), job: '짐승', lv: b.lv || 1, hp: b.hp, hpm: b.hpMax || 40, ar: 2, beast: 1, sp: b.sp });
      });
    } catch (e) { }
    return out;
  }
  function raceLabel() {
    if (!G) return '사람';
    if (G.monster) return '몬스터';
    if (G.race && G.race !== 'human' && window.raceById && window.RACES) { var r = raceById(G.race); if (r) return r.name; }
    return '사람';
  }
  function renderParty(sc) {
    var list = companions();
    /* v65 패치1: 일행 화면의 무게·한도도 가방(weight.js)과 같은 함수로 잰다.
       (예전에는 이 화면만 물건 값으로 무게를 어림해 44.8/44 처럼 서로 다른 값이 났다) */
    var cap = window.bagCapMax ? Math.round(bagCapMax()) : 40 + (G.level || 1) * 4;
    var wt = window.bagWeight ? bagWeight() : 0;
    var h = '<div class="pad"><div class="actline">일행</div>' +
      '<h2 style="font-size:21px;color:var(--gold3);margin-top:2px">' + esc(G.name) + '의 무리 · ' + list.length + '명</h2>' +
      '<div class="small">함께 걷는 사람과 짐승. 진지에서 쉬면 기백과 체력이 돌아온다.</div>' +
      '<div class="wtbar" data-v65wt="party"><span>짐</span><div class="track"><i style="width:' + r1(cl(wt / cap * 100, 0, 100)) + '%"></i></div><span>' + (window.wtText ? wtText(wt) : Math.round(wt)) + ' / ' + Math.round(cap) + '</span></div>';
    list.forEach(function (c) {
      h += '<div class="ptcard"><div class="ptface">' + (c.me ? '<img src="img/map/char-hero.jpg" alt="" style="width:100%;height:100%;object-fit:cover;object-position:50% 16%">' : portraitFor(c)) + '</div>' +
        '<div class="ptmain"><div class="ptname">' + esc(c.name) + ' · ' + esc(c.job) + '</div>' +
        '<div class="ptsub">' + c.lv + '단계 · ' + (c.beast ? '짐승' : raceLabel()) + (c.me ? ' · 나' : '') + '</div>' +
        '<div class="ptbars"><div class="ptbar ar"><i style="width:' + r1(cl(c.ar * 5, 0, 100)) + '%"></i></div>' +
        '<div class="ptbar"><i style="width:' + r1(cl(c.hp / c.hpm * 100, 0, 100)) + '%"></i></div></div>' +
        '<div class="ptsub">방어구 ' + Math.round(c.ar) + ' · 체력 ' + Math.max(0, Math.round(c.hp)) + '/' + Math.round(c.hpm) + '</div></div></div>';
    });
    h += '<div class="grid2"><button class="btn gold" onclick="go(\'hero\')">내 캐릭터</button>' +
      '<button class="btn" onclick="go(\'look\')">꾸미기</button></div>' +
      '<div class="grid2 mt6"><button class="btn" onclick="go(\'band\')">무리 관리</button>' +
      '<button class="btn" onclick="go(\'beasts\')">짐승</button></div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'camp\')">진지로 간다</button></div>';
    sc.innerHTML = h;
  }
  VIEWS.party = renderParty;
  /* v65 패치1: 이 파일만의 어림 무게(bagWeight)는 걷어 냈다 — window.bagWeight(weight.js)가 유일한 계산 */

  /* ══ 제작법: 작업대 화면 ═════════════════════
     칸 격자판 대신, 무엇을 어디서 만드는지 한눈에 보이게 정리한다. */
  function setOfNeed(need) {
    var ok = true, parts = [];
    for (var m in need) {
      var have = G.bag[m] || 0;
      if (have < need[m]) ok = false;
      parts.push('<span class="' + (have >= need[m] ? 'ok' : 'no') + '">' + esc(ITEMS[m] ? ITEMS[m].name : m) + ' ' + have + '/' + need[m] + '</span>');
    }
    return { ok: ok, html: parts.join(' · ') };
  }
  function renderCraft(sc) {
    var mine = (G.mine && G.mine.rights) ? Object.keys(G.mine.rights).length : 0;
    var can = [];
    try {
      (RECIPES || []).forEach(function (r) {
        var it = ITEMS[r.out]; if (!it) return;
        var st = setOfNeed(r.need || {});
        var miss = 0, keys = Object.keys(r.need || {});
        keys.forEach(function (m) { if ((G.bag[m] || 0) < r.need[m]) miss++; });
        can.push({ r: r, it: it, st: st, miss: miss, need: keys.length });
      });
    } catch (e) { }
    /* 지금 바로 만들 수 있는 것부터, 다음에 만들 것까지 */
    can.sort(function (a, b) { return (a.miss - b.miss) || (a.it.price || 0) - (b.it.price || 0); });
    var made = can.filter(function (c) { return c.st.ok; }).length;
    can = can.slice(0, 6);
    var h = '<div class="pad"><div class="actline">작업대</div>' +
      '<h2 style="font-size:21px;color:var(--gold3);margin-top:2px">무엇을 만들까</h2>' +
      '<div class="small">쇠는 대장간에서, 밥은 부엌에서, 집은 도시 짓기에서 만든다. 재료를 모아 작업대에 올린다.</div>' +
      '<div class="benchgrid mt10">' +
      '<button class="benchcard" onclick="go(\'forge\')"><span class="bi">⚒</span><b>대장간</b><i>무기·갑옷·도구를 벼린다</i></button>' +
      '<button class="benchcard" onclick="go(\'kitchen\')"><span class="bi">♨</span><b>부엌</b><i>요리·약을 만든다</i></button>' +
      '<button class="benchcard" onclick="go(\'shop\')"><span class="bi">▥</span><b>상점</b><i>사고팔고 흥정한다</i></button>' +
      '<button class="benchcard" onclick="go(\'trade\')"><span class="bi">⛃</span><b>무역</b><i>멀리 값을 붙인다</i></button>' +
      '<button class="benchcard" onclick="go(\'citybuild\')"><span class="bi">▦</span><b>도시 짓기</b><i>건물을 세운다</i></button>' +
      '<button class="benchcard" onclick="go(\'mytown\')"><span class="bi">⛨</span><b>내 마을</b><i>걸어 다니며 짓는다</i></button>' +
      '<button class="benchcard" onclick="go(\'ucity\')"><span class="bi">◍</span><b>땅속 마을</b><i>굴을 파서 넓힌다</i></button>' +
      '<button class="benchcard" onclick="go(\'mines\')"><span class="bi">⛏</span><b>광산</b><i>광맥을 캔다 · 채굴권 ' + mine + '곳</i></button>' +
      '</div>' +
      '<div class="sechead"><span>만들 것</span><i style="opacity:.6">지금 ' + made + '가지 가능 · ' + can.length + '가지 보임</i></div>' +
      (can.length ? can.map(function (c) {
        return '<div class="item"><span class="ic">' + (window.itemIco ? itemIco(c.it.kind, c.it.id) : '◆') + '</span>' +
          '<span class="grow"><span class="nm">' + esc(c.it.name) + '</span><span class="ds">' + c.st.html + (c.r.gold ? ' · ' + c.r.gold + '금화' : '') + '</span></span>' +
          '<button class="btn sm ' + (c.st.ok ? 'gold' : 'ghost') + '" onclick="A(\'craft\',\'' + c.r.out + '\')">만들기</button></div>';
      }).join('') : '<div class="empty">재료가 모자라다 · 숲에서 나무를 베고 들에서 약초를 캐자</div>') +
      '<div class="sechead"><span>가진 재료</span></div><div class="grid3">' +
      Object.keys(G.bag).filter(function (k) { return G.bag[k] > 0 && ITEMS[k]; }).slice(0, 18).map(function (k) {
        return '<div class="cvstat">' + esc(ITEMS[k].name) + '<b>' + G.bag[k] + '</b></div>';
      }).join('') + '</div></div>';
    sc.innerHTML = h;
  }
  VIEWS.craft = renderCraft;
  /* 옛 '칸으로 짓는 땅' 격자판은 없앴다: 같은 자리는 작업대가 대신한다 */
  VIEWS.blocks = function (sc) { renderCraft(sc); };
  ACT.benchOpen = function () { go('craft'); };
  function renderKnowledge(sc) {
    sc.innerHTML = '<div class="pad"><div class="actline">지식</div><h2 style="font-size:21px;color:var(--gold3);margin-top:2px">알아 둔 것</h2>' +
      '<div class="grid2 mt10">' +
      '<button class="btn" onclick="go(\'codex\')">도감</button><button class="btn" onclick="go(\'quest\')">의뢰</button>' +
      '<button class="btn" onclick="go(\'ach\')">업적</button><button class="btn" onclick="go(\'tales\')">이야기 서고</button>' +
      '<button class="btn" onclick="go(\'world\')">도시·던전</button><button class="btn" onclick="go(\'mapfull\')">큰 지도</button>' +
      '<button class="btn" onclick="go(\'hero\')">내 모습</button><button class="btn" onclick="UI.v29Browse=1;go(\'monsterlook\')">몬스터 모습</button>' +
      '</div><div class="sechead"><span>지금</span></div>' +
      '<div class="card"><h3>' + esc(REG[G.place] ? REG[G.place].name : '') + '</h3><div class="small">' + G.day + '일째 ' + G.season + ' · ' + G.hour + '시 · ' + G.weather + '</div>' +
      '<div class="small">발견한 지명 ' + Object.keys((G.ww && G.ww.seen) || {}).length + '곳</div></div></div>';
  }
  VIEWS.knowledge = renderKnowledge;

  /* ══ 전투: 워테일즈식 판 ══════════════════ */
  function battleExtras() {
    var B = UI.battle; if (!B) return '';
    var e = window.eff ? eff() : { def: 0, atk: 0 };
    var armorMax = Math.max(6, Math.round((e.def || 0) * 2 + 4));
    if (B.armorMax === undefined) { B.armorMax = armorMax; B.armor = armorMax; }
    var hpP = cl(G.hp / hpMax() * 100, 0, 100), arP = cl(B.armor / B.armorMax * 100, 0, 100);
    var spirit = Math.round(100 - (G.fatigue || 0));
    var morale = cl(40 + (G.level || 1) * 2 + (G.renown || 0) % 20, 0, 100);
    var order = '';
    try { if (typeof battleOrderHtml === 'function') order = battleOrderHtml(); } catch (err) { }
    var L = window.lookGet ? lookGet() : null;
    var h = '<div class="btlhud">';
    h += '<div class="turnrow"><span class="small">내 차례 · ' + (B.round || 1) + '번째 수</span></div>';
    h += '<div class="btlunit"><div class="btlav"><img src="img/map/char-hero.jpg" alt="" style="width:100%;height:100%;object-fit:cover;object-position:50% 18%"></div>' +
      '<div style="flex:1;min-width:0">' +
      '<div class="row between"><b style="font-size:13.5px;color:#f0dcae">' + esc(G.name) + '</b><span class="small">' + G.level + '단계</span></div>' +
      '<div class="btlbar"><i style="width:' + r1(arP) + '%"></i><span>방어구 ' + Math.max(0, Math.round(B.armor)) + '</span></div>' +
      '<div class="btlbar hp"><i style="width:' + r1(hpP) + '%"></i><span>체력 ' + Math.max(0, Math.ceil(G.hp)) + ' / ' + hpMax() + '</span></div>' +
      '</div></div>';
    h += '<div class="morale mt6"><span>기백 <b>' + spirit + '</b></span><span>사기 <b>' + morale + '</b></span>' +
      '<span>' + (UI.btlHigh ? '높은 곳 · 유리' : '평지') + '</span></div>';
    h += '<div class="btlside"><div class="btlskills">' +
      '<button class="btn sm" onclick="A(\'bAttack\')">공격</button>' +
      '<button class="btn sm" onclick="A(\'bSkill\')">비술</button>' +
      '<button class="btn sm" onclick="A(\'openSpellbook\',1)">마법</button>' +
      '<button class="btn sm" onclick="A(\'bGuard\')">방어</button>' +
      '<button class="btn sm" onclick="A(\'bItem\')">가방</button>' +
      '<button class="btn sm" onclick="A(\'bFlee\')">도망</button>' +
      '</div><button class="hourglass" onclick="A(\'btlWait\')"><b>⏳</b>한 수<br>쉰다</button></div>';
    h += '</div>';
    return h;
  }
  var oldBattle = VIEWS.battle;
  VIEWS.battle = function (sc) {
    oldBattle(sc);
    try {
      var box = sc.querySelector('.battle');
      if (!box) return;
      var old = box.querySelector('.bactions');
      var ex = document.createElement('div'); ex.innerHTML = battleExtras();
      if (old && old.parentNode) old.parentNode.insertBefore(ex, old);
      else box.appendChild(ex);
      if (old) {
        if (B.done) {
          // 결과 화면에서는 돌아가는 단추만 남긴다
          Array.prototype.forEach.call(old.querySelectorAll('button'), function (bt) {
            var oc = bt.getAttribute('onclick') || '';
            if (oc.indexOf('bEnd') < 0) bt.style.display = 'none';
          });
          old.style.display = '';
        } else {
          // 전투 중 단추는 아래 판의 기술 칸과 겹치므로 감춘다
          old.style.display = 'none';
        }
      }
    } catch (e) { }
  };
  ACT.btlWait = function () {
    if (!UI.battle) return;
    G.fatigue = cl(G.fatigue - 8, 0, 100);
    if (window.foeTurn) { } else { try { ACT.foeTurn ? ACT.foeTurn() : null; } catch (e) { } }
    try { if (ACT.bGuard) ACT.bGuard(); } catch (e) { }
  };

  /* 방어구가 먼저 깎이게 */
  window.bArmorTake = function (d) {
    var B = UI.battle; if (!B) return d;
    if (B.armorMax === undefined) { var e = window.eff ? eff() : { def: 0 }; B.armorMax = Math.max(6, Math.round((e.def || 0) * 2 + 4)); B.armor = B.armorMax; }
    if (B.armor <= 0) return d;
    var take = Math.min(B.armor, d);
    B.armor -= take;
    return Math.max(0, d - take);
  };

  /* ══ 밧줄 ═════════════════════════════════ */
  var ROPES = [
    { id: 'r1', a: [176, 118], b: [186, 146], n: '북쪽 절벽' },
    { id: 'r2', a: [258, 108], b: [272, 138], n: '얼음 벼랑' },
    { id: 'r3', a: [206, 190], b: [214, 208], n: '유적 위층' }
  ];
  window.WW_ROPES = ROPES;
  function ropeState() { if (!G.ropes) G.ropes = {}; return G.ropes; }
  function drawRopes() {
    var s = '', R = ropeState();
    ROPES.forEach(function (r) {
      var a = r.a, b = r.b;
      s += '<line class="rope" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>';
      s += '<circle class="ropepin" cx="' + a[0] + '" cy="' + a[1] + '" r="2.6"/>';
      s += '<circle class="ropepin" cx="' + b[0] + '" cy="' + b[1] + '" r="2.6"/>';
      s += '<rect class="tmhit" x="' + (b[0] - 18) + '" y="' + (b[1] - 18) + '" width="36" height="36" onclick="A(\'wwRope\',\'' + r.id + '\')"/>';
      if (R[r.id]) s += '<text x="' + (a[0] + 8) + '" y="' + (a[1] - 4) + '" font-size="7.4" fill="#e8c87a">밧줄</text>';
    });
    return s;
  }
  ACT.wwRope = function (id) {
    var r = null; ROPES.forEach(function (x) { if (x.id === id) r = x; });
    if (!r) return;
    var T = G.ww || {};
    var dA = Math.hypot((T.x || 0) - r.a[0], (T.y || 0) - r.a[1]), dB = Math.hypot((T.x || 0) - r.b[0], (T.y || 0) - r.b[1]);
    var fromA = dA < dB;
    if (Math.min(dA, dB) > 26) {
      if (window.wwWalkTo) { window.wwWalkTo(fromA ? r.a[0] : r.b[0], fromA ? r.a[1] + 4 : r.b[1] + 4); toast('밧줄이 있는 곳까지 걸어간다'); }
      return;
    }
    var R = ropeState();
    var set = R[id];
    if (!set && !hasItem('rope', 1)) { toast('밧줄이 없다 · 밧줄을 하나 가져와야 한다'); return; }
    modal('<h3>' + r.n + ' · 밧줄</h3><p class="lead">절벽 위에 밧줄을 걸어 아래로 내려갈 수 있다. ' + (set ? '전에 걸어 둔 밧줄이 아직 있다.' : '가진 밧줄 하나를 쓴다.') + '</p>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();A(\'wwRopeGo\',\'' + id + '\',' + (fromA ? 1 : 0) + ')">' + (fromA ? '밧줄을 타고 내려간다' : '밧줄을 타고 올라간다') + '</button>' +
      '<button class="btn ghost" onclick="closeModal()">그만둔다</button></div>');
  };
  ACT.wwRopeGo = function (id, down) {
    var r = null; ROPES.forEach(function (x) { if (x.id === id) r = x; });
    if (!r) return;
    var R = ropeState();
    if (!R[id]) { if (!hasItem('rope', 1)) { toast('밧줄이 없다'); return; } takeItem('rope', 1); R[id] = 1; toast('밧줄을 걸었다 · 다음에도 쓸 수 있다'); }
    var T = G.ww || { x: 0, y: 0 };
    var to = down ? r.b : r.a;
    T.x = to[0]; T.y = to[1] + 2;
    T.high = down ? 1 : 0;
    UI.btlHigh = down ? 1 : 0;
    advance(1);
    toast(down ? '밧줄을 타고 절벽 아래로 내려왔다' : '밧줄을 타고 절벽 위로 올라왔다');
    if (UI.view === 'map') render();
  };
  // 지도 그림에 밧줄과 지도 위의 것들을 끼워 넣는다
  window.wwWalkOn = 1;
  window.wmExtra = function () { return drawRopes() + propsSvg(); };
  // worldwalk가 채운 window.wwWalkTo를 그대로 쓴다

  /* ══ 지도 위의 것들: 약초·동물·사람 ═══════════ */
  var PROPK = {
    herb: { n: '약초', c: '#6a9a4a', item: 'herb', regrow: 4 },
    mushroom: { n: '버섯', c: '#b06a4a', item: 'mushroom', regrow: 5 },
    berry: { n: '들열매', c: '#8a4a7a', item: 'fruit', regrow: 4 },
    log: { n: '통나무', c: '#7a5a38', item: 'wood', regrow: 8 },
    ore: { n: '광맥', c: '#7a7a86', item: 'ore', regrow: 9 },
    spring: { n: '샘', c: '#5a9ac0', item: '', regrow: 2 }
  };
  var ANIK = { rabbit: '토끼', deer: '사슴', boar: '멧돼지', bird: '새', wolf: '늑대', bear: '곰' };
  var PPLK = { merchant: '행상인', monk: '수도승', traveler: '여행자', soldier: '병사' };
  function propSeed() { return window.WM ? 1 : 1; }
  function props() {
    if (!G.wwp || G.wwp.v !== 2) {
      G.wwp = { v: 2, items: [], anis: [], ppl: [] };
      var r = (function () { var x = 12345; return function () { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; })();
      var kinds = ['herb', 'mushroom', 'berry', 'log', 'ore', 'spring'];
      for (var i = 0; i < 26; i++) {
        var k = kinds[Math.floor(r() * kinds.length)];
        G.wwp.items.push({ id: 'g' + i, k: k, x: 40 + r() * 280, y: 40 + r() * 330, day: 0 });
      }
      for (var j = 0; j < 12; j++) {
        var ak = ['rabbit', 'deer', 'boar', 'bird', 'wolf', 'bear'][Math.floor(r() * 6)];
        G.wwp.anis.push({ id: 'a' + j, k: ak, x: 40 + r() * 280, y: 60 + r() * 320 });
      }
      for (var m = 0; m < 6; m++) {
        var pk = ['merchant', 'monk', 'traveler', 'soldier'][Math.floor(r() * 4)];
        G.wwp.ppl.push({ id: 'p' + m, k: pk, x: 40 + r() * 280, y: 60 + r() * 320 });
      }
    }
    return G.wwp;
  }
  function iconSvg(k, x, y, isAni) {
    var s = '';
    if (k === 'herb') s = '<path d="M' + x + ',' + y + ' q-4,-6 -1,-10 q2,4 1,10 z" fill="#6a9a4a"/><path d="M' + x + ',' + y + ' q4,-6 1,-10 q-2,4 -1,10 z" fill="#7aaa56"/><line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y - 4) + '" stroke="#3a5a2a" stroke-width="1"/>';
    else if (k === 'mushroom') s = '<rect x="' + (x - 1) + '" y="' + (y - 4) + '" width="2" height="4" fill="#d8c8a8"/><path d="M' + (x - 4) + ',' + (y - 4) + ' q4,-6 8,0 z" fill="#b06a4a"/>';
    else if (k === 'berry') s = '<circle cx="' + (x - 2) + '" cy="' + (y - 3) + '" r="2" fill="#8a4a7a"/><circle cx="' + (x + 2) + '" cy="' + (y - 2) + '" r="2" fill="#9a5a8a"/><circle cx="' + x + '" cy="' + (y - 5) + '" r="1.8" fill="#7a3a6a"/>';
    else if (k === 'log') s = '<rect x="' + (x - 6) + '" y="' + (y - 3) + '" width="12" height="4" rx="2" fill="#7a5a38" stroke="#4a3420" stroke-width=".6"/><circle cx="' + (x - 6) + '" cy="' + (y - 1) + '" r="2" fill="#9a7a52"/>';
    else if (k === 'ore') s = '<path d="M' + (x - 5) + ',' + y + ' l3,-7 l5,2 l3,5 z" fill="#7a7a86" stroke="#3a3a42" stroke-width=".6"/><circle cx="' + (x - 1) + '" cy="' + (y - 4) + '" r="1" fill="#d8e2ea"/>';
    else if (k === 'spring') s = '<ellipse cx="' + x + '" cy="' + y + '" rx="6" ry="3.4" fill="#3a6a88" stroke="#8fc0d0" stroke-width=".7"/><ellipse cx="' + (x - 1) + '" cy="' + (y - 1) + '" rx="2.4" ry="1.2" fill="#b8e0ee" opacity=".7"/>';
    else if (k === 'rabbit') s = '<ellipse cx="' + x + '" cy="' + y + '" rx="3.6" ry="2.6" fill="#c8c0b0"/><circle cx="' + (x + 3) + '" cy="' + (y - 2) + '" r="2" fill="#d8d0c0"/><line x1="' + (x + 2.4) + '" y1="' + (y - 3) + '" x2="' + (x + 2.2) + '" y2="' + (y - 7) + '" stroke="#c8c0b0" stroke-width="1.2"/>';
    else if (k === 'deer') s = '<ellipse cx="' + x + '" cy="' + y + '" rx="5" ry="3" fill="#8a6a48"/><circle cx="' + (x + 4) + '" cy="' + (y - 3) + '" r="2" fill="#9a7a58"/><path d="M' + (x + 3) + ',' + (y - 5) + ' l-2,-4 M' + (x + 3) + ',' + (y - 5) + ' l2,-4" stroke="#6a4a30" stroke-width="1"/>';
    else if (k === 'boar') s = '<ellipse cx="' + x + '" cy="' + y + '" rx="5.4" ry="3.4" fill="#5a4632"/><circle cx="' + (x + 4) + '" cy="' + (y - 1) + '" r="2.2" fill="#6a5640"/><path d="M' + (x + 5.4) + ',' + y + ' l2,-2" stroke="#e8e0c8" stroke-width="1.2"/>';
    else if (k === 'bird') s = '<path d="M' + (x - 4) + ',' + y + ' q4,-4 8,0" fill="none" stroke="#8a94a0" stroke-width="1.4"/><path d="M' + (x - 1) + ',' + (y - 1) + ' q2,-3 4,0" fill="none" stroke="#a8b0bc" stroke-width="1.2"/>';
    else if (k === 'wolf') s = '<ellipse cx="' + x + '" cy="' + y + '" rx="5" ry="2.8" fill="#6a7078"/><circle cx="' + (x + 4) + '" cy="' + (y - 2) + '" r="2.2" fill="#7a8088"/><path d="M' + (x + 3) + ',' + (y - 4) + ' l-1,-3 l2,2 z M' + (x + 5) + ',' + (y - 4) + ' l2,-2 l0,3 z" fill="#5a6068"/>';
    else if (k === 'bear') s = '<ellipse cx="' + x + '" cy="' + y + '" rx="6.4" ry="4.2" fill="#4a3626"/><circle cx="' + (x + 5) + '" cy="' + (y - 3) + '" r="2.8" fill="#5a4232"/>';
    else if (k === 'merchant') s = '<circle cx="' + x + '" cy="' + (y - 8) + '" r="2.2" fill="#e8c9a0"/><rect x="' + (x - 2) + '" y="' + (y - 6) + '" width="4" height="6" fill="#8a6a3a"/><rect x="' + (x + 3) + '" y="' + (y - 4) + '" width="7" height="4" rx="1" fill="#7a5a38"/><circle cx="' + (x + 4) + '" cy="' + y + '" r="1.6" fill="#3a2a1c"/><circle cx="' + (x + 9) + '" cy="' + y + '" r="1.6" fill="#3a2a1c"/>';
    else if (k === 'monk') s = '<circle cx="' + x + '" cy="' + (y - 9) + '" r="2.2" fill="#e8c9a0"/><path d="M' + (x - 3) + ',' + y + ' q0,-7 3,-7 q3,0 3,7 z" fill="#6a4a30"/>';
    else if (k === 'traveler') s = '<circle cx="' + x + '" cy="' + (y - 9) + '" r="2.2" fill="#dcbb92"/><path d="M' + (x - 3) + ',' + y + ' q0,-7 3,-7 q3,0 3,7 z" fill="#46603f"/><line x1="' + (x + 3) + '" y1="' + (y - 6) + '" x2="' + (x + 5) + '" y2="' + y + '" stroke="#6a5030" stroke-width="1.2"/>';
    else if (k === 'soldier') s = '<circle cx="' + x + '" cy="' + (y - 9) + '" r="2.2" fill="#dcbb92"/><path d="M' + (x - 3) + ',' + y + ' q0,-7 3,-7 q3,0 3,7 z" fill="#5a6470"/><line x1="' + (x + 4) + '" y1="' + (y - 10) + '" x2="' + (x + 4) + '" y2="' + y + '" stroke="#b8c0c8" stroke-width="1.4"/>';
    return s;
  }
  function propsSvg() {
    var P = props(), s = '', T = G.ww || { x: 175, y: 250 };
    var band = window.TMK ? TMK.bandNow() : 'day', night = band === 'night';
    var shown = 0;
    P.items.forEach(function (p) {
      if (shown > 34) return;
      var rg = PROPK[p.k]; if (!rg) return;
      if (p.day && G.day < p.day) return;      // 아직 자라지 않음
      var d = Math.hypot(p.x - T.x, p.y - T.y);
      if (d > 150) return;
      shown++;
      s += '<g opacity="' + (d > 90 ? .72 : 1) + '">' + iconSvg(p.k, p.x, p.y) + '</g>';
      s += '<rect class="tmhit" x="' + (p.x - 19) + '" y="' + (p.y - 19) + '" width="38" height="38" onclick="A(\'wwProp\',\'' + p.id + '\')"/>';
    });
    P.anis.forEach(function (a) {
      if (shown > 44) return;
      var nightOnly = a.k === 'wolf' || a.k === 'bear';
      if (nightOnly && !night) return;
      if (!nightOnly && night && a.k === 'bird') return;
      var d = Math.hypot(a.x - T.x, a.y - T.y);
      if (d > 140) return;
      shown++;
      s += '<g opacity="' + (d > 90 ? .72 : 1) + '">' + iconSvg(a.k, a.x, a.y) + '</g>';
      s += '<rect class="tmhit" x="' + (a.x - 19) + '" y="' + (a.y - 19) + '" width="38" height="38" onclick="A(\'wwAni\',\'' + a.id + '\')"/>';
    });
    P.ppl.forEach(function (p) {
      var d = Math.hypot(p.x - T.x, p.y - T.y);
      if (d > 140) return;
      s += '<g opacity="' + (d > 90 ? .72 : 1) + '">' + iconSvg(p.k, p.x, p.y) + '</g>';
      s += '<rect class="tmhit" x="' + (p.x - 20) + '" y="' + (p.y - 22) + '" width="40" height="40" onclick="A(\'wwPpl\',\'' + p.id + '\')"/>';
    });
    return s;
  }
  function near(x, y, lim) { var T = G.ww || {}; return Math.hypot((T.x || 0) - x, (T.y || 0) - y) < (lim || 16); }
  ACT.wwProp = function (id) {
    var P = props(), p = null;
    P.items.forEach(function (x) { if (x.id === id) p = x; });
    if (!p) return;
    if (!near(p.x, p.y, 18)) {
      if (window.wwWalkTo) { window.wwWalkTo(p.x, p.y + 5); toast('가까이 걸어간다'); }
      return;
    }
    var rg = PROPK[p.k];
    modal('<h3>' + rg.n + '</h3><p class="lead">' + (p.k === 'spring' ? '맑은 물이 솟는다. 물을 담고 잠시 쉴 수 있다.' : rg.n + '이(가) 자라고 있다. 가방에 담을 수 있다.') + '</p>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();A(\'wwPick\',\'' + id + '\')">' + (p.k === 'spring' ? '물을 마신다' : '채집한다') + '</button>' +
      '<button class="btn ghost" onclick="closeModal()">지나간다</button></div>');
  };
  ACT.wwPick = function (id) {
    var P = props(), p = null;
    P.items.forEach(function (x) { if (x.id === id) p = x; });
    if (!p) return;
    var rg = PROPK[p.k];
    if (p.k === 'spring') {
      G.hunger = cl(G.hunger + 6, 0, 100); G.fatigue = cl(G.fatigue - 6, 0, 100);
      p.day = G.day + 1;
      toast('물을 마시고 숨을 골랐다');
    } else {
      var n = 1 + (Math.random() < .3 ? 1 : 0);
      if (rg.item && ITEMS[rg.item]) { addItem(rg.item, n); p.day = G.day + rg.regrow; toast(rg.n + ' ' + n + '을(를) 캤다 · 며칠 뒤 다시 자란다'); }
      else { gold(3); p.day = G.day + rg.regrow; toast('팔 만한 것을 주웠다'); }
      G.stats.gathered = (G.stats.gathered || 0) + n;
    }
    advance(0);
    render();
  };
  ACT.wwAni = function (id) {
    var P = props(), a = null;
    P.anis.forEach(function (x) { if (x.id === id) a = x; });
    if (!a) return;
    if (!near(a.x, a.y, 20)) { if (window.wwWalkTo) { window.wwWalkTo(a.x, a.y + 5); toast('가까이 걸어간다'); } return; }
    var nm = ANIK[a.k] || '짐승';
    modal('<h3>' + nm + '</h3><p class="lead">' + nm + '이(가) 고개를 든다. 사냥하면 고기와 가죽을 얻는다.</p>' +
      '<div class="grid3 mt10"><button class="btn ember" onclick="closeModal();A(\'wwHunt\',\'' + id + '\')">사냥한다</button>' +
      '<button class="btn" onclick="closeModal();A(\'wwHoldMeat\',\'' + id + '\')">고기로 주의를 돌린다</button>' +
      '<button class="btn ghost" onclick="closeModal()">지나간다</button></div>');
  };
  ACT.wwHunt = function (id) {
    var P = props(), a = null;
    P.anis.forEach(function (x) { if (x.id === id) a = x; });
    if (!a) return;
    P.anis = P.anis.filter(function (x) { return x.id !== id; });
    var pool = { rabbit: ['beastrabbit', 'rabbit'], deer: ['deer', 'boar'], boar: ['boar', 'boar'], bird: ['bird', 'hawk'], wolf: ['direwolf', 'wolf'], bear: ['cavebear', 'bear'] }[a.k] || ['goblin2'];
    var mid = null;
    for (var i = 0; i < pool.length; i++) if (MON[pool[i]]) { mid = pool[i]; break; }
    if (!mid) { addItem('meat', 2); toast('사냥했다 · 고기 2'); render(); return; }
    startBattle(mid, { back: 'map' });
  };
  ACT.wwHoldMeat = function (id) {
    if (!hasItem('meat', 1)) { toast('고기가 없다'); return; }
    takeItem('meat', 1);
    var P = props();
    P.anis = P.anis.filter(function (x) { return x.id !== id; });
    toast('고기를 던져 주고 조용히 지나갔다'); render();
  };
  ACT.wwTameTry = function (id) {
    var P = props(), a = null;
    P.anis.forEach(function (x) { if (x.id === id) a = x; });
    if (!a) return;
    if (!hasItem('grain', 1) && !hasItem('bread', 1)) { toast('먹이가 없다'); return; }
    if (hasItem('grain', 1)) takeItem('grain', 1); else takeItem('bread', 1);
    if (Math.random() < .35) { a.tame = 1; toast(ANIK[a.k] + '이(가) 따랐다'); }
    else toast(ANIK[a.k] + '이(가) 달아났다');
    render();
  };
  ACT.wwPpl = function (id) {
    var P = props(), p = null;
    P.ppl.forEach(function (x) { if (x.id === id) p = x; });
    if (!p) return;
    if (!near(p.x, p.y, 20)) { if (window.wwWalkTo) { window.wwWalkTo(p.x, p.y + 5); toast('가까이 걸어간다'); } return; }
    var nm = PPLK[p.k] || '지나가는 사람';
    var line = {
      merchant: '“값싼 물건 있소. 사 가시겠소?”',
      monk: '“길을 가는 이에게는 축복이 있기를.”',
      traveler: '“저 앞 숲에 늑대가 있소. 밤에는 조심하시오.”',
      soldier: '“길에는 산적이 많소. 호위가 필요하면 말하시오.”'
    }[p.k] || '“좋은 하루요.”';
    modal('<h3>' + nm + '</h3><p class="lead">' + line + '</p>' +
      '<div class="grid2 mt10">' +
      (p.k === 'merchant' ? '<button class="btn gold" onclick="closeModal();go(\'shop\')">물건을 본다</button>' : '<button class="btn" onclick="closeModal();gc0()">이야기를 듣는다</button>') +
      (p.k === 'soldier' ? '<button class="btn" onclick="closeModal();A(\'wwEscort\')">호위를 맡긴다</button>' : '<button class="btn" onclick="closeModal();addRep(placeRepKey(),1);toast(\'인사를 나눴다\')">인사를 나눈다</button>') +
      '</div><button class="btn ghost wide mt6" onclick="closeModal()">지나간다</button>');
  };
  window.gc0 = function () { var l = ['“이 길을 따라가면 옛 유적이 나오지.”', '“요즘 들판에 마물이 늘었소.”', '“진지에서 하룻밤 묵으면 기운이 돌아오오.”'][Math.floor(Math.random() * 3)]; toast(l); };
  ACT.wwEscort = function () { gold(-20); G.stats.escorts = (G.stats.escorts || 0) + 1; toast('호위를 맡겼다 · 다음 전투에서 한 명이 돕는다'); };

  /* 지도 위 것들이 조금씩 움직인다 */
  setInterval(function () {
    if (!G || UI.view !== 'map') return;
    var P = props();
    P.anis.forEach(function (a) {
      if (Math.random() < .35) {
        a.x = cl(a.x + (Math.random() < .5 ? -3 : 3), 30, 330);
        a.y = cl(a.y + (Math.random() < .5 ? -3 : 3), 30, 390);
      }
    });
    P.ppl.forEach(function (p) {
      if (Math.random() < .25) {
        p.x = cl(p.x + (Math.random() < .5 ? -4 : 4), 30, 330);
        p.y = cl(p.y + (Math.random() < .5 ? -4 : 4), 30, 390);
      }
    });
    try { render(); } catch (e) { }
  }, 5200);
})();

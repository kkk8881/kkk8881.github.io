/* ── 범법자 200명 · 현상금 · 감옥 · 사연 ─────────────────── */
(function () {
  var SUR = '강고김남노류문민박배백서성손송신심안양오우유윤임장전정조주차최하한허홍황'.split('');
  var GIV = ['돌이', '막내', '쇠복', '덕수', '만복', '순돌', '검동', '칠복', '삼식', '두만', '봉수', '억쇠', '말뚝', '너구리', '수리', '바우', '돌쇠', '개똥', '말손', '쇠돌', '덕배', '춘삼', '막동', '복남', '이삭', '한결', '노을', '새벽', '푸른', '재너머', '돌담', '나그네', '고삐', '징검', '너울', '바람', '여울', '물레', '자갈', '숯돌'];
  var REGIONS = ['port', 'forest', 'canyon', 'peaks', 'lake', 'swamp', 'coast', 'ruins', 'fortress', 'capital', 'village', 'plains', 'temple', 'tower', 'domain'];
  var CRIMES = ['곡식을 훔쳤다', '세관을 속였다', '사람을 다치게 했다', '탈옥했다', '군대에서 달아났다', '남의 배를 가져갔다', '거짓 문서를 만들었다', '밀수를 했다', '귀족의 창고를 열었다', '약속을 어기고 돈을 챙겼다', '사람을 속여 돈을 모았다', '성문을 불태웠다', '국경을 넘었다', '남의 이름을 지웠다', '도시의 우물을 더럽혔다', '주인을 배신했다'];
  var TRUTH = ['사실은 굶는 아이들을 먹이려 했다', '누명을 썼다. 진범은 세관장이다', '명령을 거부하다 죗값을 뒤집어썼다', '배신한 것은 상관이었다', '전쟁에서 버려진 뒤 살아남으려 했다', '동생의 빚을 대신 갚으려 했다', '아버지의 이름을 지키려 했다', '폭정을 막으려 했다', '약속을 지키려다 법을 어겼다', '아내의 약값을 마련하려 했다', '마을 사람들을 대신해 나섰다', '권력자의 사주를 받고 움직였다가 버려졌다', '거짓 증언을 거부했다', '노예선에서 사람을 풀어 주었다', '불을 끄려다 불을 냈다', '남의 죄를 대신 졌다'];
  var WISH = ['아이를 다시 만나고 싶다', '자기 이름을 되찾고 싶다', '바다를 한 번 더 보고 싶다', '누명을 벗고 싶다', '조용히 밭을 일구고 싶다', '동생을 찾고 싶다', '한 번만 사과하고 싶다', '자유를 얻고 싶다', '복수하고 싶다', '고향에 돌아가고 싶다', '사람을 살리는 일을 하고 싶다', '죽기 전에 웃어 보고 싶다'];
  var GRUDGE = ['세관장', '옛 상관', '귀족 가문', '교단', '동업자', '형', '아버지', '자신', '왕도', '해적 두목'];
  var TONE = ['퉁명스러운', '조용한', '거친', '정중한', '익살스러운', '무뚝뚝한', '수줍은', '노련한', '당찬', '지친'];
  var PERSON = ['의리를 지킨다', '겁이 많다', '웃음이 많다', '말이 적다', '고집이 세다', '남을 챙긴다', '돈을 밝힌다', '약속을 지킨다', '의심이 많다', '정직하다'];
  var OUT = [];
  var used = {};
  function mk(i) {
    var nm;
    var guard = 0;
    do { nm = SUR[i % SUR.length] + GIV[(i * 7) % GIV.length]; guard++; } while (used[nm] && guard < 50);
    if (used[nm]) nm = nm + (i + 1);
    used[nm] = 1;
    var deep = i < 30;
    var o = {
      id: 'o' + i, name: nm, region: REGIONS[i % REGIONS.length],
      crime: CRIMES[i % CRIMES.length], truth: TRUTH[(i * 3 + Math.floor(i / 4)) % TRUTH.length],
      wish: WISH[i % WISH.length], grudge: GRUDGE[(i * 5) % GRUDGE.length],
      tone: TONE[i % TONE.length], person: PERSON[(i * 3) % PERSON.length],
      bounty: 80 + (i % 9) * 45, danger: 1 + (i % 5), deep: deep, caught: 0, freed: 0, joined: 0,
      age: 19 + (i * 7) % 40
    };
    return o;
  }
  for (var i = 0; i < 200; i++) OUT.push(mk(i));
  window.OUTLAWS = OUT;
  window.outlawById = function (id) { return byId(OUT, id); };
  window.outlawSay = function (o) {
    var M = {
      '퉁명스러운': '“…뭐야. 잡으러 왔어?”', '조용한': '“…말은 됐어. 할 일을 해.”', '거친': '“덤벼. 어차피 하나뿐이야.”',
      '정중한': '“죄는 제가 지었습니다. 다만 이유가 있습니다.”', '익살스러운': '“현상금이 얼마래? 내 값이 그 정도야?”',
      '무뚝뚝한': '“…….”', '수줍은': '“저, 저는 나쁜 사람이 아니에요. 진짜예요.”', '노련한': '“이 바닥에서 죄 없는 사람이 어디 있나.”',
      '당찬': '“내가 한 일은 내가 책임져. 대신 듣고 결정해.”', '지친': '“……그만하고 싶어. 정말로.”'
    };
    return M[o.tone] || '“…….”';
  };
  window.outlawStory = function (o) {
    return '“' + o.crime + '”고 적혀 있다. 그러나 ' + o.truth + '. ' + o.wish + '. ' + o.grudge + '을(를) 원망한다.';
  };
  /* 현상금 게시판 */
  window.bountyInit = function () {
    if (!G.bounty) G.bounty = { list: [], cells: [], jailLv: 0, escapes: 0, arrests: 0, judged: 0 };
    if (!G.bounty.list) G.bounty.list = [];
    if (!G.bounty.cells) G.bounty.cells = [];
  };
  window.refreshBounty = function () {
    bountyInit();
    if (G.bounty.list.length >= 6) return;
    for (var i = 0; i < 6; i++) {
      var o = pick(OUT);
      if (G.bounty.list.indexOf(o.id) >= 0) continue;
      if (G.bounty.cells.some(function (c) { return c.id === o.id; })) continue;
      G.bounty.list.push(o.id);
    }
  };
  ACT.chaseOutlaw = function (id) {
    var o = outlawById(id); if (!o) return;
    bountyInit();
    advance(2);
    var p = .5 + (eff().agi * .01) + (jobHas('추적') ? .1 : 0) + (jobHas('사냥') ? .05 : 0);
    if (chance(p)) {
      modal('<h3>' + o.name + '을(를) 따라잡았다</h3><p class="lead">' + o.name + ' · ' + o.tone + ' · ' + o.person + '<br>' + outlawSay(o) + '<br><br>' + outlawStory(o) + '</p>' +
        '<div class="grid2"><button class="btn ember" onclick="closeModal();startBattle(\'bandit\',{back:\'storyboss\'})">힘으로 잡는다</button>' +
        '<button class="btn gold" onclick="closeModal();A(\'outlawTalk\',\'' + o.id + '\')">말을 건다</button></div>');
    } else {
      toast(o.name + '을(를) 놓쳤다 · 흔적이 사라졌다');
    }
    render();
  };
  ACT.outlawTalk = function (id) {
    var o = outlawById(id); if (!o) return;
    modal('<h3>이야기를 듣는다 · ' + o.name + '</h3><p class="lead">' + outlawStory(o) + '</p>' +
      '<div class="small">“' + o.truth + '”</div>' +
      '<div class="grid2 mt10"><button class="btn" onclick="closeModal();A(\'outlawArrest\',\'' + o.id + '\')">결박해 데려간다</button>' +
      '<button class="btn gold" onclick="closeModal();A(\'outlawSide\',\'' + o.id + '\')">편을 들어 준다</button></div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">돌아간다</button>');
  };
  ACT.outlawArrest = function (id) {
    var o = outlawById(id); if (!o) return;
    bountyInit();
    o.caught = 1; G.bounty.arrests++;
    if (G.city.buildings.prison || G.bounty.jailLv) {
      G.bounty.cells.push({ id: o.id, name: o.name, trust: 0, days: 0, crime: o.crime, truth: o.truth });
    }
    G.bounty.list = G.bounty.list.filter(function (x) { return x !== id; });
    gold(Math.round(o.bounty * .6)); addRep(placeRepKey(), 3);
    toast(o.name + '을(를) 잡았다 · 보상 ' + Math.round(o.bounty * .6) + '금화');
    if (G.bounty.cells.length) enterStory('ow_jail');
    achCheck(); render();
  };
  ACT.outlawSide = function (id) {
    var o = outlawById(id); if (!o) return;
    o.freed = 1;
    addRep(placeRepKey(), -2); G.stats.freed = (G.stats.freed || 0) + 1;
    toast(o.name + '의 편을 들었다 · 평판이 조금 내려갔다');
    if (chance(.5)) { o.joined = 1; addBandMemberByOutlaw(o); }
    else toast(o.name + '은(는) 조용히 떠났다');
    achCheck(); render();
  };
  function addBandMemberByOutlaw(o) {
    bandInit();
    if (G.band.members.length >= G.band.cap) { toast('무리 자리가 없다 · ' + o.name + '은(는) 나중에 온다고 했다'); return; }
    G.band.members.push({ id: 'bm' + Date.now() + rnd(99), name: o.name, origin: REG[o.region] ? REG[o.region].name : '어딘가', person: o.person, spec: pick(SPECS), wage: 40, atk: 7, def: 4, hp: 50, injury: 0, trust: 45, morale: 60, lv: 1, exp: 0, outlaw: o.id });
    G.stats.hired = (G.stats.hired || 0) + 1;
    toast(o.name + '이(가) 무리에 들어왔다');
  }
  var SPECS = ['검', '창', '활', '방패', '비술', '단검', '도끼', '치유', '정찰', '함정'];
  /* 감옥 */
  window.jailInit = function () { bountyInit(); };
  ACT.jailCell = function (id) {
    var c = byId(G.bounty.cells, id, 'id'); if (!c) return;
    var o = outlawById(id) || {};
    modal('<h3>감옥 · ' + c.name + '</h3><p class="lead">죄 · ' + c.crime + '<br>진실 · ' + c.truth + '<br>신뢰 ' + c.trust + ' · 갇힌 지 ' + c.days + '일</p>' +
      '<div class="grid2"><button class="btn" onclick="closeModal();A(\'jailTalk\',\'' + id + '\')">면회한다</button><button class="btn" onclick="closeModal();A(\'jailJudge\',\'' + id + '\')">재판한다</button>' +
      '<button class="btn" onclick="closeModal();A(\'jailRansom\',\'' + id + '\')">몸값을 받는다</button><button class="btn" onclick="closeModal();A(\'jailLabor\',\'' + id + '\')">노역시킨다</button></div>' +
      '<div class="grid2 mt6"><button class="btn gold" onclick="closeModal();A(\'jailFree\',\'' + id + '\')">풀어 준다</button><button class="btn ember" onclick="closeModal();A(\'jailRecruit\',\'' + id + '\')">내 사람으로</button></div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">닫는다</button>');
  };
  ACT.jailTalk = function (id) {
    var c = byId(G.bounty.cells, id, 'id'); if (!c) return;
    c.trust = clamp(c.trust + 12, 0, 100); advance(1);
    toast(c.name + '과(와) 이야기했다 · 신뢰 ' + c.trust); render();
  };
  ACT.jailJudge = function (id) {
    var c = byId(G.bounty.cells, id, 'id'); if (!c) return;
    var truth = c.truth;
    var light = truth.indexOf('누명') >= 0 || truth.indexOf('대신') >= 0 || truth.indexOf('버려') >= 0 || truth.indexOf('아이') >= 0;
    modal('<h3>재판 · ' + c.name + '</h3><p class="lead">죄는 ' + c.crime + '. 그러나 ' + truth + '.</p>' +
      '<div class="grid2"><button class="btn" onclick="closeModal();A(\'judgeDo\',\'' + id + '\',\'light\')">가볍게 벌한다</button><button class="btn ember" onclick="closeModal();A(\'judgeDo\',\'' + id + '\',\'heavy\')">무겁게 벌한다</button></div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">나중에</button>');
  };
  ACT.judgeDo = function (id, kind) {
    var c = byId(G.bounty.cells, id, 'id'); if (!c) return;
    G.bounty.judged++;
    if (kind === 'light') { addRep(placeRepKey(), 3); if (G.city.founded) G.city.mood = clamp(G.city.mood + 2, 0, 100); c.trust = clamp(c.trust + 10, 0, 100); toast('가볍게 벌했다 · 민심이 올랐다'); }
    else { addRep(placeRepKey(), -3); if (G.city.founded) G.city.order = clamp(G.city.order + 3, 0, 100); c.trust = clamp(c.trust - 10, 0, 100); toast('무겁게 벌했다 · 치안이 올랐다'); }
    render();
  };
  ACT.jailRansom = function (id) {
    var c = byId(G.bounty.cells, id, 'id'); if (!c) return;
    var g = 100 + rnd(150); gold(g);
    G.bounty.cells = G.bounty.cells.filter(function (x) { return x.id !== id; });
    toast(c.name + '을(를) 몸값 ' + g + '금화에 보냈다'); render();
  };
  ACT.jailLabor = function (id) {
    var c = byId(G.bounty.cells, id, 'id'); if (!c) return;
    advance(1); gold(25);
    if (G.city.founded) G.city.res.stone = (G.city.res.stone || 0) + 3;
    c.trust = clamp(c.trust - 4, 0, 100);
    toast(c.name + '을(를) 노역시켰다 · 자원과 금화를 얻었다'); render();
  };
  ACT.jailFree = function (id) {
    var c = byId(G.bounty.cells, id, 'id'); if (!c) return;
    G.bounty.cells = G.bounty.cells.filter(function (x) { return x.id !== id; });
    addRep(placeRepKey(), 2); G.stats.freed = (G.stats.freed || 0) + 1;
    var o = outlawById(id); if (o) o.freed = 1;
    toast(c.name + '을(를) 풀어 주었다'); render();
  };
  ACT.jailRecruit = function (id) {
    var c = byId(G.bounty.cells, id, 'id'); if (!c) return;
    if (c.trust < 50) { toast('아직 마음을 열지 않았다 · 신뢰 50 필요'); return; }
    G.bounty.cells = G.bounty.cells.filter(function (x) { return x.id !== id; });
    var o = outlawById(id) || { name: c.name, person: '', region: 'village' };
    addBandMemberByOutlaw(o);
    addRep(placeRepKey(), 1);
    render();
  };
  ACT.jailBuild = function () {
    if (!G.city.founded) { toast('영지가 있어야 감옥을 지을 수 있다'); return; }
    var lv = G.bounty.jailLv || 0;
    if (lv >= 4) { toast('더 넓힐 수 없다'); return; }
    var cost = 120 + lv * 100;
    if (G.gold < cost) { toast('금화 ' + cost + '이 필요하다'); return; }
    gold(-cost); G.bounty.jailLv = lv + 1;
    toast('감옥을 넓혔다 · 수용 ' + (4 + G.bounty.jailLv * 3) + '명'); render();
  };
  window.jailCells = function () { bountyInit(); return 4 + (G.bounty.jailLv || 0) * 3; };
  window.jailDaily = function () {
    bountyInit();
    refreshBounty();
    var over = G.bounty.cells.length - jailCells();
    if (over > 0) {
      if (G.city.founded) G.city.mood = clamp(G.city.mood - over * 2, 0, 100);
      toast('감옥이 넘쳤다 · 민심이 내려간다');
    }
    G.bounty.cells.forEach(function (c) { c.days++; if (chance(.03)) { toast(c.name + '이(가) 탈옥했다'); G.bounty.escapes++; G.bounty.cells = G.bounty.cells.filter(function (x) { return x.id !== c.id; }); addRep(placeRepKey(), -3); } });
  };
  /* 사연 있는 범법자 전용 장면 (30명) */
  var DEEP = OUT.filter(function (o) { return o.deep; });
  DEEP.slice(0, 30).forEach(function (o, i) {
    S('ow_' + i, REG[o.region] ? o.region : 'village', o.name + '의 사연', `
${REG[o.region] ? REG[o.region].name : '어딘가'}에서 ${o.name}을(를) 만났다.
${o.name}: ${outlawSay(o)}
현상금 게시판에는 "${o.crime}"이라고 적혀 있다.
조사해 보니 ${o.truth}.
${o.name}: "${o.wish}."
${o.name}은(는) ${o.grudge}을(를) 원망하고 있었다.
그 눈에는 ${o.person} 기질이 남아 있었다.
`, { side: 1, showIf: function () { return G.bounty && G.bounty.list.indexOf(o.id) >= 0; } });
  });
})();

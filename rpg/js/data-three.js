/* ── 삼국지식: 인재 · 외교 · 계략 · 성 공략 · 진형 · 세력 판도 ────── */
(function () {
  var OFF = {};
  function O(id, name, role, wu, ji, mou, jeong, inang, person, desc) {
    OFF[id] = { id: id, name: name, role: role, wu: wu, ji: ji, mou: mou, jeong: jeong, inang: inang, person: person, desc: desc, loyalty: 50 };
  }
  O('o1', '무진', '검객', 9, 7, 6, 5, 8, '의리를 지킨다', '스승. 검 하나로 마을을 지켰다.');
  O('o2', '세린', '약초꾼', 3, 4, 6, 8, 9, '남을 챙긴다', '사람을 살리는 손. 민심을 얻는다.');
  O('o3', '카일', '밀수업자', 4, 5, 8, 9, 6, '돈을 밝힌다', '값과 길을 안다. 외교에 능하다.');
  O('o4', '담월', '사제', 4, 5, 7, 8, 9, '말이 적다', '사람의 마음을 다독인다.');
  O('o5', '곤', '대장장이', 8, 6, 5, 4, 7, '고집이 세다', '쇠를 다루는 손. 병기에 능하다.');
  O('o6', '아린', '비술사', 3, 8, 10, 7, 5, '의심이 많다', '계산과 계략에 뛰어나다.');
  O('o7', '보리', '정보상', 2, 4, 7, 5, 6, '웃음이 많다', '소문을 모은다.');
  O('o8', '유리', '상단 주인', 3, 6, 8, 10, 7, '약속을 지킨다', '상단을 이끈다. 무역에 능하다.');
  O('o9', '바다', '항만 두목', 6, 7, 6, 7, 8, '거침없다', '항구를 쥐고 있다.');
  O('o10', '눈보라', '어부 대표', 5, 5, 4, 6, 8, '정직하다', '바다를 읽는다.');
  O('o11', '붉은바위', '성주', 9, 9, 5, 6, 5, '싸움을 즐긴다', '바위 성을 다스린다.');
  O('o12', '검은깃', '성주', 8, 10, 8, 6, 4, '의심이 많다', '함락된 적 없는 성의 주인.');
  O('o13', '물결', '항만장', 4, 6, 7, 8, 6, '노련하다', '큰 물결 항을 맡는다.');
  O('o14', '은하', '사서', 2, 5, 9, 8, 7, '조용하다', '책과 기록을 안다.');
  O('o15', '소목', '목수', 5, 6, 4, 6, 5, '과묵하다', '성을 짓는다.');
  O('o16', '청록', '연금술사', 2, 4, 8, 7, 5, '호기심이 많다', '약과 폭발물을 만든다.');
  O('o17', '도담', '요리사', 3, 4, 3, 5, 8, '넉넉하다', '무리의 배를 책임진다.');
  O('o18', '별', '등대지기', 3, 5, 6, 7, 8, '묵묵하다', '밤바다를 밝힌다.');
  O('o19', '라온', '사절', 2, 6, 9, 10, 8, '정중하다', '말로 성을 연다.');
  O('o20', '늪지', '뗏목 두목', 6, 6, 5, 5, 7, '느긋하다', '늪길을 안다.');
  O('o21', '해골', '해적 두목', 8, 7, 6, 4, 3, '잔인하다', '해적 섬을 다스린다.');
  O('o22', '향', '순례자 대표', 3, 5, 6, 8, 9, '온화하다', '신전의 뜻을 전한다.');
  O('o23', '우물', '학자', 2, 4, 10, 8, 6, '꼼꼼하다', '옛 문자를 읽는다.');
  O('o24', '재지기', '폐허 마을 대표', 5, 4, 5, 6, 8, '인내한다', '재 위에 다시 세운다.');
  window.OFFICER_POOL = OFF;
  window.DIPLO_ACTIONS = {
    envoy: { n: '사신을 보낸다', cost: 40, desc: '평판과 우호를 조금 올린다.' },
    ally: { n: '동맹을 맺는다', cost: 150, desc: '서로 치지 않는다. 협공을 청할 수 있다.' },
    truce: { n: '휴전을 청한다', cost: 100, desc: '전쟁을 잠시 멈춘다.' },
    war: { n: '선전포고한다', cost: 0, desc: '성이 곧바로 전쟁에 들어간다.' },
    joint: { n: '협공을 청한다', cost: 120, desc: '동맹과 함께 한 성을 친다.' },
    intrigue: { n: '이간질한다', cost: 90, desc: '상대의 신뢰와 병력을 깎는다.' },
    hostage: { n: '인질을 교환한다', cost: 60, desc: '전쟁 위험을 크게 낮춘다.' },
    marriage: { n: '혼상을 맺는다', cost: 200, desc: '두 세력이 이어져 전쟁이 어려워진다.' }
  };
  window.STRATAGEMS = {
    fire: { n: '화계', stat: 'mou', need: 2, desc: '적 진영에 불을 놓아 병력을 태운다.', effect: 'foeLoss' },
    water: { n: '수공', stat: 'mou', need: 3, desc: '물길을 터뜨려 성을 잠기게 한다.', effect: 'foeLoss' },
    disguise: { n: '위장', stat: 'ji', need: 2, desc: '적 군복을 입고 성문을 연다.', effect: 'defDown' },
    cut: { n: '단절', stat: 'ji', need: 2, desc: '보급로를 끊어 적의 힘을 뺀다.', effect: 'supply' },
    fake: { n: '거짓 항복', stat: 'mou', need: 3, desc: '항복하는 척하고 성문을 연다.', effect: 'defDown' },
    ambush: { n: '매복', stat: 'ji', need: 2, desc: '길목에 숨어 지나가는 적을 친다.', effect: 'foeLoss' },
    raid: { n: '치중 습격', stat: 'wu', need: 2, desc: '적의 식량과 병기를 불태운다.', effect: 'supply' }
  };
  window.SIEGE_METHODS = {
    surround: { n: '포위', cost: 0, mult: 1, turn: 3, desc: '성문을 막고 굶긴다. 시간이 걸린다.' },
    ladder: { n: '사다리', cost: 40, mult: 1.2, turn: 1, desc: '사다리로 성벽을 오른다. 병력을 잃기 쉽다.' },
    ram: { n: '충차', cost: 80, mult: 1.35, turn: 1, desc: '성문을 들이받는다. 병기가 필요하다.' },
    catapult: { n: '투석기', cost: 140, mult: 1.6, turn: 2, desc: '성벽을 부순다. 공성기가 필요하다.' },
    tunnel: { n: '지하굴착', cost: 100, mult: 1.5, turn: 3, desc: '성벽 아래를 파고든다. 지모가 필요하다.' }
  };
  window.FORMATIONS = {
    '학익진': { n: '학익진', atk: 1.15, def: .95, desc: '날개를 펼쳐 감싼다. 공격이 강하다.' },
    '어린진': { n: '어린진', atk: 1.2, def: .9, desc: '비늘처럼 겹친다. 돌파에 강하다.' },
    '방원진': { n: '방원진', atk: .9, def: 1.25, desc: '둥글게 둘러친다. 수비에 강하다.' },
    '장사진': { n: '장사진', atk: 1.1, def: 1.0, desc: '길게 늘어선다. 좁은 길에 좋다.' },
    '봉시진': { n: '봉시진', atk: 1.25, def: .85, desc: '봉황 날개처럼 양쪽에서 친다.' },
    '수성진': { n: '수성진', atk: .8, def: 1.4, desc: '성을 지키기만 한다.' }
  };
  var FACTIONS = [
    { id: 'arden', name: '아르덴 왕국', color: '#c9a227', cities: ['capital', 'c0', 'c28', 'c27'], desc: '옛 왕가. 땅은 넓지만 조정이 갈렸다.' },
    { id: 'salt', name: '소금 상단 연합', color: '#5aa7c9', cities: ['port', 'c1', 'c17', 'c18'], desc: '돈으로 맺어진 나라. 배가 곧 군대다.' },
    { id: 'frost', name: '서리 변경', color: '#9ac9d4', cities: ['peaks', 'c2', 'c16', 'c22'], desc: '얼음 땅의 사람들. 겨울이 곧 무기다.' },
    { id: 'rock', name: '바위 세력', color: '#b07a4a', cities: ['canyon', 'c3', 'c15', 'c19'], desc: '광산과 대장간. 쇠가 곧 힘이다.' },
    { id: 'ash', name: '잿불 교단', color: '#c05a4a', cities: ['temple', 'c11', 'c12', 'c20', 'c23'], desc: '불을 지키는 자들. 이름을 지운다.' },
    { id: 'free', name: '자유 도시 회의', color: '#7ab07a', cities: ['coast', 'c7', 'c21', 'c24', 'c25'], desc: '누구의 신하도 되지 않는다.' },
    { id: 'iron', name: '검은 성채', color: '#8a8a92', cities: ['fortress', 'c9', 'c29'], desc: '함락된 적 없는 성. 왕명도 듣지 않는다.' },
    { id: 'bog', name: '늪지 동맹', color: '#8a9a5a', cities: ['swamp', 'c6', 'c13', 'c26'], desc: '물과 풀이 사람을 지킨다.' }
  ];
  window.FACTIONS = FACTIONS;
  window.factionOf = function (cid) {
    for (var i = 0; i < FACTIONS.length; i++) if (FACTIONS[i].cities.indexOf(cid) >= 0) return FACTIONS[i];
    return null;
  };
  window.threeInit = function () {
    if (!G.th) G.th = { off: {}, factions: {}, strat: {}, map: {}, turns: 0, diploLog: [] };
    if (!G.th.factions) G.th.factions = {};
    FACTIONS.forEach(function (f) {
      if (!G.th.factions[f.id]) G.th.factions[f.id] = { ally: 0, war: 0, trust: 40, power: 100, cities: f.cities.slice() };
    });
    if (!G.th.off) G.th.off = {};
    return G.th;
  };
  window.threeOfficers = function () {
    threeInit();
    return Object.keys(OFF).map(function (id) {
      var o = OFF[id], rec = G.th.off[id] || {};
      return { id: id, name: o.name, role: o.role, wu: o.wu, ji: o.ji, mou: o.mou, jeong: o.jeong, inang: o.inang, person: o.person, desc: o.desc, mine: !!rec.mine, loyalty: rec.loyalty === undefined ? o.loyalty : rec.loyalty, where: rec.where || '' };
    });
  };
  window.officerBattleBonus = function (kind) {
    threeInit();
    var s = 0;
    for (var id in G.th.off) { var o = OFF[id], r = G.th.off[id]; if (!r.mine) continue; if (r.post === kind) s += (kind === 'war' ? (o.ji + o.wu) / 2 : kind === 'gov' ? (o.jeong + o.inang) / 2 : kind === 'mou' ? o.mou : o.inang); }
    return Math.round(s);
  };
  window.recruitChance = function (id) {
    var o = OFF[id]; if (!o) return 0;
    var base = .25 + (G.rep[placeRepKey()] || 0) * .004 + (G.level || 1) * .006 + (jobHas('평판') ? .1 : 0);
    base += (o.inang < 5 ? .05 : 0);
    if (G.th && G.th.factions && factionOf(o.where || '') && G.th.factions[factionOf(o.where || '').id].war) base -= .1;
    return clamp(base, .05, .9);
  };
  ACT.recruitOfficer = function (id, how) {
    threeInit();
    var o = OFF[id]; if (!o) return;
    if (G.th.off[id] && G.th.off[id].mine) { toast('이미 내 사람이다'); return; }
    if (how === 'gift') { if (G.gold < 120) { toast('예물 120금화가 필요하다'); return; } gold(-120); }
    if (how === 'talk') { advance(2); }
    var p = recruitChance(id) + (how === 'gift' ? .25 : how === 'prisoner' ? .3 : how === 'talk' ? .1 : 0);
    if (chance(clamp(p, .05, .95))) {
      G.th.off[id] = { mine: 1, loyalty: 55, post: '' };
      toast(o.name + '이(가) 내 사람이 되었다');
      G.stats.recruited = (G.stats.recruited || 0) + 1;
      addRep(placeRepKey(), 2);
      if (chance(.15)) defectionEvent(id);
    } else {
      toast(o.name + '이(가) 고개를 저었다 · ' + (how === 'gift' ? '예물은 받지 않았다' : '아직 마음이 없다'));
      if (how === 'gift') addRep(placeRepKey(), 1);
    }
    render();
  };
  window.defectionEvent = function (id) {
    var o = OFF[id]; if (!o) return;
    var loy = (G.th.off[id] || {}).loyalty || 50;
    if (loy > 60) return;
    G.th.off[id].mine = 0;
    toast(o.name + '이(가) 등을 돌렸다 · 충성이 낮았다');
    G.stats.betrayals = (G.stats.betrayals || 0) + 1;
    addRep(placeRepKey(), -3);
    achCheck();
  };
  ACT.assignPost = function (id, post) {
    threeInit();
    if (!G.th.off[id] || !G.th.off[id].mine) return;
    G.th.off[id].post = post;
    toast(OFF[id].name + ' · ' + ({ gov: '내정', war: '군사', mou: '모사', tech: '기술', none: '쉼' }[post] || post));
    render();
  };
  ACT.officerGift = function (id) {
    threeInit();
    if (!G.th.off[id] || !G.th.off[id].mine) { toast('내 사람이 아니다'); return; }
    if (G.gold < 60) { toast('금화 60이 필요하다'); return; }
    gold(-60); G.th.off[id].loyalty = clamp((G.th.off[id].loyalty || 50) + 8, 0, 100);
    toast(OFF[id].name + '의 충성 ' + G.th.off[id].loyalty); render();
  };
  /* 외교 */
  ACT.diploAct = function (fid, act) {
    threeInit();
    var A2 = DIPLO_ACTIONS[act], f = G.th.factions[fid]; if (!A2 || !f) return;
    if (G.gold < A2.cost) { toast('금화 ' + A2.cost + '이 필요하다'); return; }
    gold(-A2.cost);
    var fname = byId(FACTIONS, fid).name;
    var ok = true;
    if (act === 'ally') { if (f.trust < 35) ok = false; }
    if (act === 'truce') { if (f.trust < 25) ok = false; }
    if (act === 'joint') { if (!f.ally) { toast('동맹이 아니다'); return; } }
    if (ok) {
      if (act === 'ally') { f.ally = 1; f.war = 0; f.trust = clamp(f.trust + 15, 0, 100); }
      if (act === 'truce') { f.war = 0; f.trust = clamp(f.trust + 10, 0, 100); }
      if (act === 'envoy') { f.trust = clamp(f.trust + 8, 0, 100); }
      if (act === 'war') { f.war = 1; f.ally = 0; f.trust = clamp(f.trust - 20, 0, 100); }
      if (act === 'intrigue') { f.power = Math.max(20, f.power - 15); f.trust = clamp(f.trust - 5, 0, 100); f.ally = 0; }
      if (act === 'hostage') { f.war = 0; f.trust = clamp(f.trust + 20, 0, 100); }
      if (act === 'marriage') { f.ally = 1; f.war = 0; f.trust = 100; }
      G.stats.diplomacy = (G.stats.diplomacy || 0) + 1;
      addRep('왕도', 2);
      checkTitles();
      toast(fname + ' · ' + A2.n + ' 성사');
    } else { toast(fname + '이(가) 거절했다 · 신뢰가 낮다'); }
    render();
  };
  ACT.diploIntrigue = function (fid) { ACT.diploAct(fid, 'intrigue'); };
  /* 계략 */
  ACT.stratagem = function (id, targetFid) {
    threeInit();
    var s = STRATAGEMS[id]; if (!s) return;
    var strat = 0, best = 0;
    for (var oid in G.th.off) { if (!G.th.off[oid].mine) continue; var o = OFF[oid]; if (o[s.stat] > best) best = o[s.stat]; }
    if (!best) best = jobHas('마도') || jobHas('흑마') ? 7 : 4;
    var p = .35 + best * .045 + (G.city.buildings.watchtower ? .05 : 0) + (jobHas('기록') ? .05 : 0);
    if (chance(clamp(p, .1, .92))) {
      G.stats.stratagems = (G.stats.stratagems || 0) + 1;
      if (targetFid && G.th.factions[targetFid]) {
        var f = G.th.factions[targetFid];
        if (s.effect === 'foeLoss') f.power = Math.max(10, f.power - 18);
        if (s.effect === 'supply') f.power = Math.max(10, f.power - 12);
        if (s.effect === 'defDown') f.power = Math.max(10, f.power - 10);
        toast(s.n + ' 성공 · ' + byId(FACTIONS, targetFid).name + '이(가) 약해졌다');
      } else toast(s.n + ' 성공');
      addRep('왕도', 2); checkTitles();
    } else { toast(s.n + ' 실패 · 계략이 들켰다'); addRep('왕도', -1); }
    advance(2); achCheck(); render();
  };
  /* 성 공략 */
  ACT.siege = function (cid, method) {
    threeInit();
    var m = SIEGE_METHODS[method] || SIEGE_METHODS.surround;
    if (G.gold < m.cost) { toast('금화 ' + m.cost + '이 필요하다'); return; }
    var total = 0; for (var k in G.city.troops) total += G.city.troops[k];
    if (total < 10) { toast('병력이 10명은 있어야 한다'); return; }
    gold(-m.cost);
    advance(m.turn);
    var form = G.th.formation ? FORMATIONS[G.th.formation] : FORMATIONS['어린진'];
    var power = cityPower() * (form ? form.atk : 1) + officerBattleBonus('war') * 12 + bandPower() * .4;
    var def = 120 + (G.th.factions[factionOf(cid) ? factionOf(cid).id : ''] ? 0 : 0) + 60;
    if (method === 'tunnel') power *= 1 + (officerBattleBonus('mou') * .01);
    var win = power * (0.85 + Math.random() * .3) > def;
    if (win) {
      G.city.owned[cid] = 1; G.stats.conquests = (G.stats.conquests || 0) + 1;
      G.stats.sieges = (G.stats.sieges || 0) + 1;
      var f = factionOf(cid); if (f && G.th.factions[f.id]) { G.th.factions[f.id].power = Math.max(10, G.th.factions[f.id].power - 10); }
      G.city.mood = clamp(G.city.mood + 2, 0, 100);
      toast(m.n + ' 성공 · 성을 얻었다'); checkTitles();
      modal('<h3>성 함락</h3><p class="lead">' + m.n + '으로 성문이 열렸다. 병력을 정리하고 성에 들어간다.</p><button class="btn gold wide" onclick="closeModal();go(\'city\')">성으로</button>');
    } else {
      var lost = 0; for (var k2 in G.city.troops) { var n = Math.round(G.city.troops[k2] * .2); G.city.troops[k2] -= n; lost += n; }
      toast(m.n + ' 실패 · 병사 ' + lost + '명을 잃었다');
    }
    achCheck(); render();
  };
  ACT.setFormation = function (f) { threeInit(); G.th.formation = f; toast('진형 · ' + f); render(); };
  ACT.duel = function () {
    threeInit();
    var foeWu = 6 + rnd(6) + (G.rank || 0);
    var my = eff().atk * .6 + (G.stats.duels || 0) * .4 + (G.level || 1) * .3;
    if (my + rnd(6) > foeWu + rnd(6)) {
      G.stats.duels = (G.stats.duels || 0) + 1;
      addRep('왕도', 2); gold(80); toast('일대일에서 이겼다 · 적장이 물러났다'); checkTitles();
    } else { G.hp = Math.max(1, G.hp - 20); toast('일대일에서 밀렸다'); }
    advance(1); achCheck(); render();
  };
  /* 세력 판도: 날마다 조금씩 바뀐다 */
  window.threeDaily = function () {
    threeInit();
    G.th.turns++;
    FACTIONS.forEach(function (f) {
      var st = G.th.factions[f.id]; if (!st) return;
      st.power = clamp(st.power + (st.war ? -1 : 1) + rnd(3) - 1, 10, 200);
      if (st.power > 150 && st.cities.length < 6) { st.cities.push('c' + (30 + rnd(20))); }
      if (st.power < 30 && st.cities.length > 1 && chance(.5)) st.cities.pop();
    });
    /* 서로 치고받기 */
    if (chance(.4)) {
      var a = pick(FACTIONS), b = pick(FACTIONS.filter(function (x) { return x.id !== a.id; }));
      if (G.th.factions[a.id] && G.th.factions[b.id]) {
        G.th.factions[a.id].power = clamp(G.th.factions[a.id].power + 4, 10, 200);
        G.th.factions[b.id].power = clamp(G.th.factions[b.id].power - 4, 10, 200);
        if (G.th.factions[b.id].power <= 12 && G.th.factions[b.id].cities.length > 1) G.th.factions[b.id].cities.pop();
      }
    }
  };
  window.factionPowerText = function (fid) { var st = G.th && G.th.factions ? G.th.factions[fid] : null; return st ? st.power : 100; };
})();

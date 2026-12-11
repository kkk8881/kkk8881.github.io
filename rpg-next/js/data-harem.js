/* ── 후궁 · 자녀 · 후계 (담백하게) ───────────────────── */
(function () {
  window.homeInit = function () {
    if (!G.home) G.home = { consorts: [], children: [], heir: '', seq: 0, weddings: 0, favor: {}, edu: 0 };
    if (!G.home.consorts) G.home.consorts = [];
    if (!G.home.children) G.home.children = [];
  };
  window.homeCap = function () {
    homeInit();
    var c = 2;
    if (G.city.founded) c += cityStage();
    if ((G.rank || 0) >= 3) c += 1;
    if (G.flags.taesu) c += 1;
    return Math.min(6, c);
  };
  window.homeExpense = function () {
    homeInit();
    return G.home.consorts.length * 40 + G.home.children.length * 15;
  };
  /* 후궁 후보: 인연이 깊은 사람 */
  window.consortCandidates = function () {
    homeInit();
    var out = [];
    Object.keys(LOVERS).forEach(function (id) {
      var L = G.love[id];
      if (L && L.confessed && !G.home.consorts.some(function (c) { return c.hid === id; })) out.push({ hid: id, name: LOVERS[id].name, title: LOVERS[id].title, from: 'main' });
    });
    buildHeroes();
    HEROES.forEach(function (h) {
      var L = G.love[h.id];
      if (L && L.confessed && !G.home.consorts.some(function (c) { return c.hid === h.id; })) out.push({ hid: h.id, name: h.name, title: h.job, from: 'hero' });
    }); 
    return out.slice(0, 40);
  };
  window.consortName = function (hid) {
    if (LOVERS[hid]) return LOVERS[hid].name;
    buildHeroes(); var h = byId(HEROES, hid); return h ? h.name : hid;
  };
  ACT.propose = function (hid) {
    homeInit();
    if (G.home.consorts.length >= homeCap()) { toast('후궁 자리가 가득 찼다 · ' + homeCap() + '명까지'); return; }
    var L = G.love[hid];
    if (!L || !L.confessed) { toast('먼저 마음을 전해 연인이 되어야 한다'); return; }
    var nm = consortName(hid);
    if (G.gold < 300) { toast('청혼 예물로 금화 300이 필요하다'); return; }
    modal('<h3>청혼 · ' + nm + '</h3><p class="lead">' + nm + '의 집을 찾아가 청혼했다.<br>예물을 올리고 집안의 허락을 기다린다.</p>' +
      '<button class="btn gold wide" onclick="closeModal();A(\'proposeGift\',\'' + hid + '\')">예물을 올린다 (300금화)</button>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">아직 이르다</button>');
  };
  ACT.proposeGift = function (hid) {
    homeInit();
    if (G.gold < 300) { toast('금화 300이 필요하다'); return; }
    gold(-300);
    var p = .5 + (G.rep[placeRepKey()] || 0) * .003 + (G.level || 1) * .005 + (G.city.founded ? .1 : 0);
    if (chance(clamp(p, .25, .95))) {
      modal('<h3>집안의 허락</h3><p class="lead">' + consortName(hid) + '의 집안이 고개를 숙였다.<br>“좋은 사람과 좋은 집안을 이어 주시오.”</p>' +
        '<button class="btn gold wide" onclick="closeModal();A(\'wedding\',\'' + hid + '\')">혼례를 올린다</button>' +
        '<button class="btn ghost wide mt10" onclick="closeModal()">조금 뒤에</button>');
    } else { toast('집안이 허락하지 않았다 · 평판과 자리를 더 쌓아야 한다'); render(); }
  };
  ACT.wedding = function (hid) {
    homeInit();
    var nm = consortName(hid);
    G.home.consorts.push({ hid: hid, since: G.day, favor: 50, title: G.home.consorts.length === 0 ? '처' : '후궁' });
    G.home.weddings++; G.stats.weddings = (G.stats.weddings || 0) + 1;
    G.stats.consorts = G.home.consorts.length;
    addRep(placeRepKey(), 3); checkTitles();
    enterStory('hm_wedding', {});
    toast(nm + '과(와) 혼례를 올렸다');
    achCheck();
  };
  ACT.consortFavor = function (hid) {
    homeInit();
    var c = byId(G.home.consorts, hid, 'hid'); if (!c) return;
    if (G.gold < 30) { toast('금화 30이 필요하다'); return; }
    gold(-30); c.favor = clamp(c.favor + 8, 0, 100); advance(2);
    toast(consortName(hid) + '과(와) 저녁을 함께했다 · 정 ' + c.favor); render();
  };
  ACT.consortLetter = function (hid) {
    homeInit();
    var c = byId(G.home.consorts, hid, 'hid'); if (!c) return;
    c.favor = clamp(c.favor + 5, 0, 100); advance(1);
    toast(consortName(hid) + '에게 편지를 썼다'); render();
  };
  ACT.consortLeave = function (hid) {
    homeInit();
    G.home.consorts = G.home.consorts.filter(function (x) { return x.hid !== hid; });
    addRep(placeRepKey(), -2);
    toast(consortName(hid) + '이(가) 집을 떠났다'); render();
  };
  window.homeDaily = function () {
    homeInit();
    if (!G.home.consorts.length) return;
    var exp = homeExpense();
    if (G.gold >= exp) gold(-exp); else { G.home.consorts.forEach(function (c) { c.favor = clamp(c.favor - 3, 0, 100); }); }
    G.home.consorts.forEach(function (c) { c.favor = clamp(c.favor - .3 + (G.city.founded && G.city.mood > 60 ? .3 : 0), 0, 100); });
    /* 질투·편애 사건 */
    if (G.home.consorts.length >= 2 && chance(.22)) {
      var a = pick(G.home.consorts), b = pick(G.home.consorts.filter(function (x) { return x.hid !== a.hid; }));
      if (a && b) {
        a.favor = clamp(a.favor - 5, 0, 100); b.favor = clamp(b.favor + 3, 0, 100);
        G.home.jealousy = (G.home.jealousy || 0) + 1;
        toast('집안에 작은 다툼이 있었다 · ' + consortName(a.hid) + '이(가) 서운해한다');
      }
    }
    /* 자녀 출생: 혼례 뒤 날이 지나면 */
    if (G.home.consorts.length && G.home.weddings && G.day - (G.home.lastBirth || 0) > 20 && G.home.children.length < 6 && chance(.18)) {
      birthChild();
    }
  };
  window.birthChild = function () {
    homeInit();
    var mother = pick(G.home.consorts);
    G.home.seq++;
    var names = ['한별', '하람', '서진', '도윤', '가온', '이든', '새벽', '노을', '겨울', '여름', '하늘', '봄'];
    var nm = names[(G.home.seq - 1) % names.length] + (G.home.seq > names.length ? G.home.seq : '');
    var mx = mother ? consortName(mother.hid) : '';
    var mo = LOVERS[mother ? mother.hid : ''] || null;
    var ch = {
      id: 'ch' + G.home.seq, name: nm, age: 0, mother: mother ? mother.hid : '', motherName: mx,
      wu: 2 + rnd(5) + (mo && mo.title === '검술 교관' ? 2 : 0),
      ji: 2 + rnd(5), jeong: 2 + rnd(5), ren: 2 + rnd(5),
      person: pick(['조용하다', '활발하다', '고집이 세다', '남을 챙긴다', '겁이 많다', '호기심이 많다']),
      edu: { 글: 0, 무예: 0, 병법: 0 }, role: ''
    };
    G.home.children.push(ch);
    G.home.lastBirth = G.day;
    G.stats.children = G.home.children.length;
    checkTitles();
    toast('아이가 태어났다 · ' + nm);
    modal('<h3>아이의 탄생</h3><p class="lead">' + mx + '이(가) 아이를 낳았다.<br>이름은 ' + nm + '. ' + ch.person + ' 아이였다.</p>' +
      '<button class="btn gold wide" onclick="closeModal();go(\'family\')">아이를 본다</button>');
    achCheck();
  };
  ACT.childName = function (id) {
    var c = byId(G.home.children, id, 'id'); if (!c) return;
    modal('<h3>이름 짓기</h3><input id="cnm" maxlength="6" value="' + esc(c.name) + '" style="width:100%;padding:12px;border-radius:10px;border:1px solid #5c4433;background:#120e0b;color:#f7eddf;font-size:18px">' +
      '<div class="grid3 mt10">' + ['한별', '하람', '서진', '도윤', '가온', '새벽'].map(function (n) { return '<button class="btn sm" onclick="document.getElementById(\'cnm\').value=\'' + n + '\'">' + n + '</button>'; }).join('') + '</div>' +
      '<button class="btn gold wide mt10" onclick="A(\'childNameSave\',\'' + id + '\')">이 이름으로</button><button class="btn ghost wide mt10" onclick="closeModal()">그만두기</button>');
  };
  ACT.childNameSave = function (id) {
    var c = byId(G.home.children, id, 'id'); if (!c) return;
    c.name = (document.getElementById('cnm').value || '').trim().slice(0, 6) || c.name;
    closeModal(); toast('아이의 이름은 ' + c.name); render();
  };
  ACT.childEdu = function (id, kind) {
    homeInit();
    var c = byId(G.home.children, id, 'id'); if (!c) return;
    if (G.gold < 40) { toast('교육비 40금화가 필요하다'); return; }
    gold(-40); advance(3);
    c.edu[kind] = (c.edu[kind] || 0) + 1;
    if (kind === '글') { c.jeong += 1 + rnd(2); c.ren += 1; }
    if (kind === '무예') { c.wu += 1 + rnd(2); }
    if (kind === '병법') { c.ji += 1 + rnd(2); }
    toast(c.name + ' · ' + kind + ' 교육 (' + c.edu[kind] + '번)'); render();
  };
  ACT.childGrow = function (id) {
    var c = byId(G.home.children, id, 'id'); if (!c) return;
    c.age++;
    toast(c.name + '이(가) ' + c.age + '살이 되었다'); render();
  };
  ACT.childRole = function (id, role) {
    var c = byId(G.home.children, id, 'id'); if (!c) return;
    if (c.age < 8) { toast('아직 어리다 · 8살부터 맡길 수 있다'); return; }
    c.role = role;
    if (role === 'war') { G.th = G.th || {}; }
    toast(c.name + '에게 ' + ({ war: '장수', gov: '관리', tech: '기술', none: '쉼' }[role] || role) + ' 자리를 맡겼다'); render();
  };
  ACT.nameHeir = function (id) {
    var c = byId(G.home.children, id, 'id'); if (!c) return;
    if (c.age < 5) { toast('아직 너무 어리다'); return; }
    G.home.heir = id; G.flags.heirNamed = 1; G.stats.heirNamed = 1;
    checkTitles(); addRep(placeRepKey(), 2);
    toast(c.name + '을(를) 후계로 지명했다'); achCheck(); render();
  };
  ACT.succession = function () {
    homeInit();
    if (!G.home.heir) { toast('먼저 후계를 지명해야 한다'); return; }
    var c = byId(G.home.children, G.home.heir, 'id'); if (!c) return;
    G.ending = 'H'; G.flags.ending_H = 1; G.flags.heirName = c.name;
    G.ng = Math.max(G.ng || 1, 2);
    unlockAch('end1');
    autoSave(); go('ending');
  };
})();

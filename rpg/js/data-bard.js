/* ── 음유시인: 공연 · 관중 · 명함 · 노래 · 승급 ───────────── */
(function () {
  var RANKS = ['떠노래꾼', '마을 음유시인', '광장의 노래꾼', '궁정 악사', '전설의 음유시인', '이름이 노래로 남는 자'];
  window.BARD_RANKS = RANKS;
  var VENUE = [
    { id: 'plaza', n: '광장', base: 12, fit: 'all', desc: '사람이 지나다니는 넓은 자리.' },
    { id: 'market', n: '시장 거리', base: 16, fit: 'merchant', desc: '장사꾼과 손님이 오간다.' },
    { id: 'tavern', n: '주점', base: 10, fit: 'soldier', desc: '술자리에서 노래가 잘 먹힌다.' },
    { id: 'inn', n: '여관 앞', base: 7, fit: 'traveler', desc: '여행자가 쉬어 간다.' },
    { id: 'temple', n: '신전 앞', base: 8, fit: 'priest', desc: '조용하고 품위 있는 자리.' },
    { id: 'gate', n: '성문', base: 9, fit: 'soldier', desc: '병사와 순례자가 지난다.' },
    { id: 'hall', n: '연회장', base: 6, fit: 'noble', desc: '귀족과 집사가 모인다. 초청이 필요하다.' },
    { id: 'battle', n: '전쟁터 위문', base: 14, fit: 'soldier', desc: '병사들의 사기를 올린다.' }
  ];
  window.BARD_VENUES = VENUE;
  var SONGS = [
    { id: 's1', n: '재의 길', theme: 'travel', desc: '떠도는 자의 노래.' },
    { id: 's2', n: '쇠와 불', theme: 'merchant', desc: '장사꾼이 좋아하는 셈의 노래.' },
    { id: 's3', n: '성벽 위의 밤', theme: 'soldier', desc: '병사들이 따라 부른다.' },
    { id: 's4', n: '달빛 아래', theme: 'noble', desc: '품위 있는 곡.' },
    { id: 's5', n: '신전의 촛불', theme: 'priest', desc: '조용한 기도의 노래.' },
    { id: 's6', n: '길 위의 여행자', theme: 'traveler', desc: '여행자가 듣고 운다.' },
    { id: 's7', n: '잿불의 노래', theme: 'all', desc: '이야기의 중심 노래.' }
  ];
  window.bardInit = function () {
    if (!G.bard) G.bard = { stage: 0, fame: 0, cards: 0, cardQ: 0, notice: 0, fans: 0, songs: ['s1'], performances: 0, fails: 0, composed: 0, rumors: 0, best: 0, lastVenue: '', lastDay: 0 };
    return G.bard;
  };
  window.bardRank = function () { bardInit(); return RANKS[clamp(G.bard.stage, 0, 5)]; };
  window.bardNext = function () {
    bardInit();
    var need = [0, 3, 8, 16, 28, 45][Math.min(5, G.bard.stage + 1)];
    return { stage: G.bard.stage + 1, need: need, name: RANKS[Math.min(5, G.bard.stage + 1)], have: G.bard.fame };
  };
  function timeMult() {
    var h = G.hour;
    if (h >= 17 && h < 22) return 1.8;
    if (h >= 6 && h < 10) return 1.4;
    if (h >= 10 && h < 17) return 1.2;
    return .4;
  }
  function weatherMult() { return G.weather === '비' ? .6 : G.weather === '눈' ? .5 : G.weather === '맑음' ? 1.15 : 1; }
  function noticeMult() { bardInit(); return 1 + Math.min(1.4, G.bard.notice * .18); }
  function fameMult() { bardInit(); return 1 + Math.min(2, G.bard.fame * .03); }
  function cardMult() { bardInit(); return G.bard.cards > 0 ? 1 + Math.min(.8, G.bard.cards * .05) : 1; }
  window.bardAudienceEstimate = function (venueId) {
    var v = byId(VENUE, venueId) || VENUE[0];
    var n = v.base * timeMult() * weatherMult() * noticeMult() * fameMult() * cardMult();
    if (G.season === '겨울') n *= .85;
    return Math.max(0, Math.round(n));
  };
  /* 명함·전단 */
  ACT.printCards = function (quality) {
    bardInit();
    var qn = ['손으로 쓴', '보통 인쇄', '좋은 인쇄'][quality] || '보통 인쇄';
    var cost = [10, 40, 90][quality] || 40;
    var count = [8, 20, 40][quality] || 20;
    if (G.gold < cost) { toast('금화 ' + cost + '이 필요하다'); return; }
    gold(-cost);
    G.bard.cards += count; G.bard.cardQ = Math.max(G.bard.cardQ, quality);
    advance(1);
    toast(qn + ' 명함 ' + count + '장을 만들었다 (남은 명함 ' + G.bard.cards + ')');
    render();
  };
  ACT.handWriteCards = function () {
    if (G.gold < 5) { toast('종이와 먹이 필요하다 · 금화 5'); return; }
    gold(-5); bardInit(); G.bard.cards += 5;
    advance(2); toast('손으로 베껴 명함 5장을 만들었다');
    render();
  };
  ACT.distributeCards = function (target) {
    bardInit();
    if (G.bard.cards <= 0) { toast('나눠 줄 명함이 없다'); return; }
    var ok = { merchant: 'merchant', noble: 'noble', soldier: 'soldier', traveler: 'traveler', priest: 'priest', child: 'all' }[target];
    var fit = target === 'merchant' || target === 'noble' || target === 'soldier' || target === 'traveler' || target === 'priest';
    var use = Math.min(G.bard.cards, target === 'child' ? 5 : 3);
    G.bard.cards -= use;
    if (!fit && target !== 'child') { toast('받는 이가 관심을 두지 않았다 · 명함을 버렸다'); render(); return; }
    G.bard.notice = Math.min(8, G.bard.notice + (target === 'child' ? 1 : use));
    G.bard.fans += 1;
    advance(1);
    toast('명함 ' + use + '장을 나눠 주었다 · 알린 정도 ' + G.bard.notice);
    render();
  };
  ACT.bardNotice = function () {
    if (G.gold < 20) { toast('금화 20이 필요하다'); return; }
    gold(-20); bardInit(); G.bard.notice = Math.min(8, G.bard.notice + 2);
    toast('소문을 냈다 · 알린 정도 ' + G.bard.notice); render();
  };
  /* 노래 짓기: 겪은 일에서 가사를 만든다 */
  ACT.composeSong = function (theme) {
    bardInit();
    var base = SONGS.filter(function (s) { return s.theme === theme; })[0] || SONGS[0];
    var nm = base.n;
    if (theme === 'deed') {
      var deed = G.flags.bonesirDead ? '뼈 대공을 베었다' : G.flags.masterdead ? '스승을 잃었다' : '재의 길을 걸었다';
      nm = deed + ' — 노래';
    }
    if (G.bard.songs.length >= 12) { toast('노래가 너무 많다 · 하나를 잊어야 한다'); return; }
    var id = 'c' + Date.now();
    SONGS.push({ id: id, n: nm, theme: theme, desc: '내가 지은 노래.' });
    G.bard.songs.push(id); G.bard.composed++;
    G.bard.fame += 1;
    advance(3);
    toast('새 노래를 지었다 · ' + nm);
    achCheck(); render();
  };
  /* 공연 */
  ACT.perform = function (venueId, songId, free) {
    bardInit();
    var v = byId(VENUE, venueId) || VENUE[0];
    var s = byId(SONGS, songId) || SONGS[0];
    var aud = bardAudienceEstimate(venueId);
    var fit = (s.theme === 'all' || s.theme === v.fit || v.fit === 'all');
    var skill = 0.35 + G.bard.stage * .12 + (jobHas('평판') ? .1 : 0) + (G.level * .004);
    var mood = G.bard.fame * .01;
    var score = skill + (fit ? .2 : -.15) + mood + (G.bard.cards > 0 ? .05 : 0) + (Math.random() * .3 - .15);
    var ok = score > .55;
    var great = score > .95;
    G.bard.performances++;
    advance(2);
    if (!ok) {
      G.bard.fails++;
      G.bard.fame = Math.max(0, G.bard.fame - 1);
      addRep(placeRepKey(), -1);
      toast('야유가 들렸다 · 관중 ' + aud + '명 · 평판이 조금 내려갔다');
      render(); return;
    }
    var pay = Math.round(aud * (great ? 3 : 1.5) * (free ? 0 : 1));
    var rep = great ? 3 : 1;
    gold(pay); addRep(placeRepKey(), rep);
    G.bard.fame += great ? 2 : 1;
    if (great) G.bard.best = Math.max(G.bard.best, aud);
    G.bard.lastVenue = venueId; G.bard.lastDay = G.day;
    G.bard.cards = Math.max(0, G.bard.cards - 1);
    if (G.bard.fame >= bardNext().need && G.bard.stage < 5) {
      G.bard.stage++;
      toast('승급 · ' + RANKS[G.bard.stage] + '!');
      checkTitles();
    }
    toast((great ? '대성공! ' : '공연 성공 · ') + '관중 ' + aud + '명 · 금화 ' + pay);
    achCheck(); render();
  };
  ACT.bardComposeStory = function () {
    if (G.gold < 0) return;
    ACT.composeSong('deed');
  };
  /* 다른 사람의 노래가 내 이름을 퍼뜨린다 */
  window.bardSpread = function () {
    bardInit();
    if (G.bard.fame < 8) return;
    if (chance(.3)) { G.bard.fame += 1; G.bard.fans++; toast('내 노래를 누군가 흥얼거린다 · 이름이 퍼진다'); }
  };
  function renderBard(sc) {
    bardInit();
    var next = bardNext();
    var vlist = VENUE.filter(function (v) { return v.id !== 'hall' || G.bard.stage >= 3; });
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>음유시인</span></div>' +
      '<div class="card"><div class="row between"><h3>' + bardRank() + '</h3><span class="pill gold">이름 ' + G.bard.fame + '</span></div>' +
      '<div class="small">공연 ' + G.bard.performances + '번 · 실패 ' + G.bard.fails + '번 · 지은 노래 ' + G.bard.composed + '곡 · 단골 ' + G.bard.fans + '명</div>' +
      '<div class="meter mt10"><i style="width:' + clamp(G.bard.fame / (next.need || 1) * 100, 0, 100) + '%"></i></div>' +
      '<div class="small mt6">다음 단계 · ' + next.name + ' (이름 ' + next.have + ' / ' + next.need + ')</div></div>' +
      '<div class="card"><h3>명함</h3><div class="small">남은 명함 ' + G.bard.cards + '장 · 알린 정도 ' + G.bard.notice + '</div>' +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'printCards\',0)">손으로 (10)</button><button class="btn sm" onclick="A(\'printCards\',1)">보통 (40)</button><button class="btn sm gold" onclick="A(\'printCards\',2)">좋은 (90)</button></div>' +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'distributeCards\',\'merchant\')">장사꾼에게</button><button class="btn sm" onclick="A(\'distributeCards\',\'noble\')">귀족 집사에게</button><button class="btn sm" onclick="A(\'distributeCards\',\'soldier\')">병사에게</button></div>' +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'distributeCards\',\'traveler\')">여행자에게</button><button class="btn sm" onclick="A(\'distributeCards\',\'child\')">아이들에게</button><button class="btn sm" onclick="A(\'bardNotice\')">소문 낸다 (20)</button></div></div>' +
      '<div class="sechead"><span>공연할 자리</span></div>' +
      '<div class="small mb6">지금 ' + G.hour + '시 · ' + G.weather + ' · 예상 관중은 때와 날씨, 알린 정도로 달라진다.</div>' +
      vlist.map(function (v) {
        return '<div class="card"><div class="row between"><h3>' + v.n + '</h3><span class="pill">예상 ' + bardAudienceEstimate(v.id) + '명</span></div>' +
          '<div class="small">' + v.desc + '</div>' +
          '<div class="row" style="gap:4px;flex-wrap:wrap;margin-top:6px">' + G.bard.songs.map(function (sid) { var s = byId(SONGS, sid); if (!s) return ''; return '<button class="btn sm" onclick="A(\'perform\',\'' + v.id + '\',\'' + sid + '\')">' + s.n + '</button>'; }).join('') + '</div>' +
          '<button class="btn sm ghost wide mt6" onclick="A(\'perform\',\'' + v.id + '\',\'' + G.bard.songs[0] + '\',1)">값 없이 한 곡</button></div>';
      }).join('') +
      '<div class="sechead"><span>노래 짓기</span></div><div class="grid3">' +
      ['travel', 'merchant', 'soldier', 'noble', 'priest', 'deed'].map(function (t2) { return '<button class="btn sm" onclick="A(\'composeSong\',\'' + t2 + '\')">' + ({ travel: '길', merchant: '셈', soldier: '전쟁', noble: '품위', priest: '기도', deed: '내가 겪은 일' }[t2]) + '</button>'; }).join('') + '</div>' +
      '<div class="small mt10">지은 노래 · ' + G.bard.songs.map(function (sid) { var s = byId(SONGS, sid); return s ? s.n : ''; }).join(' · ') + '</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'hub\')">기록으로</button></div>';
  }
  VIEWS.bard = renderBard;
})();

/* ── 숨은 마을: 장부에 없는 산골 사람들 ───────────────────────
   깊은 산·골짜기·숲속의 몇 집은 영주도 모른 채 살아간다. 세금도
   장부도 없지만, 도적·병·흉년이 와도 아무도 돕지 않는다. */
(function () {
  var VILLAGES = [
    { id: 'charcoal', name: '숯골', region: 'peaks', story: '세금피해', who: '숯꾼', pop: 9, line: '세금을 피해 들어왔소. 관청 사람은 오지 않소.', wary: '누구 편이오? 여긴 지도에 없소.' },
    { id: 'ginseng', name: '산삼골', region: 'forest', story: '관원피해', who: '약초꾼', pop: 7, line: '관원이 산삼을 다 가져갔소. 그래서 숨었소.', wary: '약초 냄새를 맡고 온 것은 아니겠지.' },
    { id: 'refuge', name: '피난골', region: 'canyon', story: '전쟁피난', who: '피난민', pop: 14, line: '전쟁에 집이 탔소. 여기까지 걸어왔소.', wary: '군인은 사절이오.' },
    { id: 'spirit', name: '산신촌', region: 'forest', story: '산신', who: '산지기', pop: 11, line: '산신이 우리를 지킨다오. 제사를 잊으면 안 되오.', wary: '산신에게 먼저 인사를 하시오.' },
    { id: 'burnfarm', name: '화전촌', region: 'plains', story: '화전민', who: '화전민', pop: 8, line: '불을 놓아 밭을 만들고 몇 해 살다 옮기오.', wary: '불을 다루는 사람인가?' },
    { id: 'driven', name: '쫓긴 골', region: 'swamp', story: '쫓겨난자', who: '도망자', pop: 12, line: '영주에게서 쫓겨났소. 이름은 버렸소.', wary: '우리를 잡으러 왔나?' },
    { id: 'snowmuk', name: '눈묵이', region: 'peaks', story: '눈피해', who: '사냥꾼', pop: 6, line: '눈이 오면 길이 끊겨 아무도 못 오오.', wary: '겨울에 웬 나그네인가.' },
    { id: 'oldmine', name: '폐광촌', region: 'ruins', story: '광부', who: '광부', pop: 10, line: '광맥이 끊겨 버려진 마을이오. 우리가 다시 살리오.', wary: '광산을 차지하러 왔나?' }
  ];
  var STORY = {
    세금피해: { why: '세금이 무거워 도망쳤다', test: '관청 사람을 데려오지 않겠다고 약속해야 한다', like: '식량과 소금' },
    관원피해: { why: '관원이 약초를 빼앗았다', test: '값을 깎지 않아야 한다', like: '약초를 사 주는 것' },
    전쟁피난: { why: '전쟁에 집을 잃었다', test: '군대를 데려오지 않아야 한다', like: '집 짓는 일' },
    산신: { why: '산신을 모시려 들어왔다', test: '제사에 참석해야 한다', like: '향과 촛불' },
    화전민: { why: '불로 밭을 일구며 옮겨 산다', test: '땅을 탐내지 않아야 한다', like: '씨앗' },
    쫓겨난자: { why: '영주에게서 쫓겨났다', test: '이름을 묻지 않아야 한다', like: '칼과 천' },
    눈피해: { why: '눈이 길을 끊어 잊혔다', test: '겨울을 함께 견뎌야 한다', like: '장작' },
    광부: { why: '광맥이 끊겨 버려졌다', test: '광산을 팔지 않겠다고 해야 한다', like: '곡괭이' }
  };
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  window.hiddenInit = function () {
    if (!G.hidden) G.hidden = { met: {}, active: '', day: 0, log: [], walked: 0, heard: 0, exposure: {}, lord: {} };
    if (!G.hidden.met) G.hidden.met = {};
    if (!G.hidden.log) G.hidden.log = [];
    return G.hidden;
  };
  window.HIDDEN_VILLAGES = VILLAGES;

  window.hiddenMeet = function (id) {
    var H = hiddenInit(), v = null;
    VILLAGES.forEach(function (x) { if (x.id === id) v = x; });
    if (!v) return null;
    if (!H.met[id]) {
      H.met[id] = {
        id: id, name: v.name, region: v.region, story: v.story, who: v.who, pop: v.pop,
        trust: 12 + rnd(12), wary: 1, ledger: 0, exposed: 0, route: '', day: G.day, stay: 0,
        food: 20 + rnd(15), mood: 45, built: 1, smoke: 0, help: 0, asked: 0, told: 0, aid: 0,
        log: []
      };
      H.log.push({ day: G.day, text: v.name + '을(를) 처음 만났다' });
    }
    H.active = id;
    return H.met[id];
  };
  window.hiddenWalk = function () {
    var H = hiddenInit(), pool = VILLAGES.filter(function (v) { return !H.met[v.id]; });
    H.walked++;
    advance(2);
    if (!pool.length) {
      var hv = H.met[Object.keys(H.met)[rnd(Object.keys(H.met).length)]];
      return { ok: true, found: hv ? hv.id : '', msg: '산길을 걸었지만 새 마을은 없었다' + (hv ? ' · ' + hv.name + '에 다시 닿았다' : '') };
    }
    var v = pick(pool);
    var hv = hiddenMeet(v.id);
    return { ok: true, found: v.id, msg: '산길 끝에서 ' + v.name + '을(를) 만났다 · ' + v.who + ' 몇 집이 모여 산다', v: hv };
  };
  window.hiddenHearRumor = function () {
    var H = hiddenInit(), pool = VILLAGES.filter(function (v) { return !H.met[v.id]; });
    if (!pool.length) return { ok: false, msg: '더 들을 소문이 없다' };
    var v = pick(pool);
    H.heard++;
    if (window.queueRumor) queueRumor('깊은 산에 장부에 없는 마을이 있다더라', 1, { from: '나그네' });
    return { ok: true, msg: '나그네에게서 소문을 들었다 · ' + v.region + ' 깊은 곳에 몇 집이 산다더라', id: v.id };
  };

  window.hiddenTalk = function () {
    var H = hiddenInit(), v = H.met[H.active]; if (!v) return { ok: false, msg: '마을이 없다' };
    var st = STORY[v.story] || STORY.세금피해;
    var lines = [];
    if (v.trust < 25) {
      lines.push(VILLAGES.filter(function (x) { return x.id === v.id; })[0].wary);
      lines.push('말을 아끼오. 누가 듣고 있을지 모르니.');
    } else if (v.trust < 50) {
      lines.push('여긴 영주도 모르는 곳이오. 조용히 해 주시오.');
      if (chance(.5)) lines.push('우리는 ' + st.why + '.');
    } else {
      lines.push(VILLAGES.filter(function (x) { return x.id === v.id; })[0].line);
      lines.push('우리는 ' + st.why + '. ' + st.test + '.');
      if (chance(.5)) lines.push('요즘 ' + (v.smoke > 40 ? '연기가 커져 걱정이오.' : '겨울 양식이 걱정이오.'));
    }
    var text = lines.join(' ');
    v.log.push({ day: G.day, text: '이야기를 나눴다' });
    v.trust = clamp(v.trust + 2, 0, 100);
    return { ok: true, text: text, trust: v.trust, story: st };
  };
  window.hiddenHelp = function (what) {
    var H = hiddenInit(), v = H.met[H.active]; if (!v) return { ok: false, msg: '마을이 없다' };
    var st = STORY[v.story] || STORY.세금피해;
    if (what === 'food') {
      if (G.gold < 20) return { ok: false, msg: '금화가 모자란다' };
      gold(-20); v.food += 15; v.trust = clamp(v.trust + 14, 0, 100);
    } else if (what === 'wood') {
      if (!(G.bag && G.bag.wood >= 5)) { if (G.gold < 15) return { ok: false, msg: '나무도 금화도 모자란다' }; gold(-15); }
      else G.bag.wood -= 5;
      v.built++; v.trust = clamp(v.trust + 12, 0, 100);
    } else if (what === 'medicine') {
      if (!(G.bag && G.bag.herb >= 2)) { if (G.gold < 20) return { ok: false, msg: '약초도 금화도 모자란다' }; gold(-20); }
      else G.bag.herb -= 2;
      v.mood = clamp(v.mood + 8, 0, 100); v.trust = clamp(v.trust + 10, 0, 100);
    } else if (what === 'rite') {
      if (G.gold < 10) return { ok: false, msg: '향을 살 돈이 없다' };
      gold(-10); v.trust = clamp(v.trust + 16, 0, 100); v.rite = 1;
    }
    v.help++;
    v.log.push({ day: G.day, text: '내가 ' + { food: '식량을', wood: '나무를', medicine: '약을', rite: '제사를' }[what] + ' 도왔다' });
    return { ok: true, msg: v.name + ' 사람들이 고개를 숙였다 · 신뢰 ' + v.trust, trust: v.trust };
  };
  window.hiddenStay = function (days) {
    var H = hiddenInit(), v = H.met[H.active]; if (!v) return { ok: false, msg: '마을이 없다' };
    days = days || 1;
    for (var i = 0; i < days; i++) { advance(24); }
    v.stay += days;
    v.trust = clamp(v.trust + days * 3, 0, 100);
    v.wary = v.trust > 40 ? 0 : 1;
    return { ok: true, msg: v.name + '에서 ' + days + '일을 묵었다 · 신뢰 ' + v.trust + ' · 장부에 ' + (v.ledger ? '올랐다' : '없다') };
  };
  window.hiddenGrow = function () {
    var H = hiddenInit(), v = H.met[H.active]; if (!v) return { ok: false, msg: '마을이 없다' };
    if (v.food < 10) return { ok: false, msg: '식량이 모자라 사람을 받을 수 없다' };
    v.pop += 3; v.food -= 8; v.smoke += 14; v.built++;
    v.log.push({ day: G.day, text: '집을 늘려 사람이 늘었다 · 연기가 커진다' });
    return { ok: true, msg: '사람이 늘었다 · 연기와 장터가 커져 눈에 띄기 시작한다 (연기 ' + v.smoke + ')' };
  };
  window.hiddenHide = function () {
    var H = hiddenInit(), v = H.met[H.active]; if (!v) return { ok: false, msg: '마을이 없다' };
    v.smoke = Math.max(0, v.smoke - 20); v.mood = clamp(v.mood - 2, 0, 100);
    v.log.push({ day: G.day, text: '불을 줄이고 길을 지웠다' });
    return { ok: true, msg: '불을 줄이고 길을 지웠다 · 연기 ' + v.smoke };
  };

  /* ── 알려지는 세 길 ───────────────────────── */
  window.hiddenExpose = function (route, vid) {
    var H = hiddenInit(), v = H.met[vid || H.active]; if (!v) return { ok: false, msg: '마을이 없다' };
    if (v.exposed) return { ok: false, msg: '이미 알려졌다' };
    if (route === 'tell') {
      v.exposed = 1; v.ledger = 1; v.route = '내가 고했다'; v.trust = 0;
      v.lord = { demand: 'backtax', gold: v.pop * 8 + 40, text: '네가 고했으니 봐준다. 다만 지난 세금은 받아야겠다.' };
      v.log.push({ day: G.day, text: '내가 관청에 마을을 고했다 · 영주가 알게 되었다' });
      if (window.doDeed) doDeed(v.name + '을(를) 관청에 고했다', 1);
      return { ok: true, msg: '영주가 알게 되었다 · ' + J(v.name,'은') + ' 이제 장부 위에 있다 · 신뢰가 무너졌다', v: v };
    }
    if (route === 'rumor') {
      v.exposed = 0; v.pending = '소문'; v.route = '소문';
      v.trust = clamp(v.trust - 15, 0, 100);
      v.log.push({ day: G.day, text: '내가 마을 이야기를 흘렸다 · 소문이 도는 중' });
      return { ok: true, msg: '소문이 돌기 시작했다 · 며칠 안에 관청에 닿을 수 있다', v: v };
    }
    if (route === 'bring') {
      v.exposed = 1; v.ledger = 1; v.route = '사람을 데려갔다'; v.trust = 0;
      v.lord = { demand: 'register', gold: 0, text: '사람을 데려왔으니 마을을 등록하겠다. 이 사람은 심문하겠다.' };
      v.log.push({ day: G.day, text: '마을 사람을 관청에 데려갔다 · 마을이 등록되었다' });
      return { ok: true, msg: '마을 사람이 관청에 붙들렸다 · 마을은 등록되었지만 신뢰를 잃었다', v: v };
    }
    // 관원이 스스로 찾아낸 경우
    v.exposed = 1; v.ledger = 1; v.route = '관원이 찾아냈다'; v.trust = clamp(v.trust - 30, 0, 100);
    v.lord = { demand: 'fine', gold: v.pop * 5 + 30, text: '장부에 없는 마을을 몰래 세웠으니 벌금을 물어야 한다.' };
    v.claim = '관원이 찾아낸 공을 자기 것으로 삼았다';
    v.log.push({ day: G.day, text: '관원이 연기를 보고 찾아냈다 · 공을 자기 것으로 삼았다' });
    return { ok: true, msg: '관원이 찾아냈다 · 공은 관원의 것이 되고 마을은 벌금을 물게 되었다', v: v };
  };
  window.hiddenLordAnswer = function (accept) {
    var H = hiddenInit(), v = H.met[H.active]; if (!v || !v.lord) return { ok: false, msg: '영주의 요구가 없다' };
    if (accept) {
      if (v.lord.gold && G.gold < v.lord.gold) return { ok: false, msg: '금화가 모자란다 · ' + v.lord.gold + ' 필요' };
      if (v.lord.gold) gold(-v.lord.gold);
      v.mood = clamp(v.mood - 8, 0, 100); v.trust = clamp(v.trust - 10, 0, 100);
      v.lord = null; v.registered = 1;
      v.log.push({ day: G.day, text: '영주의 요구를 받아들여 마을이 등록되었다' });
      return { ok: true, msg: '마을이 정식으로 등록되었다 · 세금과 징집을 지게 된다' };
    }
    v.lord = null; v.punish = 1; v.pop = Math.max(3, Math.floor(v.pop * .7)); v.mood = clamp(v.mood - 20, 0, 100);
    v.log.push({ day: G.day, text: '영주의 요구를 거절해 사병이 마을을 쳤다' });
    return { ok: true, msg: '거절했다 · 사병이 마을을 쳤고 사람이 줄었다' };
  };

  /* ── 하루 ─────────────────────────────────── */
  window.hiddenDay = function () {
    var H = hiddenInit(), lines = [];
    H.day = G.day;
    for (var id in H.met) {
      var v = H.met[id];
      // 곡식
      v.food += 1.2 + (v.pop * .22);
      v.food -= v.pop * .25;
      if (v.food < 0) {
        v.food = 0; v.pop = Math.max(2, v.pop - 1); v.mood = clamp(v.mood - 6, 0, 100);
        lines.push(v.name + '에 먹을 것이 모자라 사람이 줄었다');
      }
      // 숨은 마을의 위험: 도움을 청할 곳이 없다
      if (chance(.03)) { v.food = Math.floor(v.food * .6); v.mood = clamp(v.mood - 5, 0, 100); lines.push(v.name + '에 도적이 들어 곡식을 가져갔다 · 도와줄 사람이 없다'); }
      if (chance(.025)) { v.pop = Math.max(2, v.pop - 2); v.mood = clamp(v.mood - 8, 0, 100); lines.push(v.name + '에 병이 돌았다 · 관청은 돕지 않는다'); }
      // 신뢰와 연기
      if (v.stay > 0) v.trust = clamp(v.trust + .5, 0, 100);
      v.smoke = clamp(v.smoke + (v.pop > 20 ? 1 : 0) + (v.built > 3 ? .5 : 0) - (v.hiding ? 1 : 0), 0, 100);
      // 소문이 관청에 닿는다
      if (v.pending === '소문' && !v.exposed) {
        v.pendingDay = (v.pendingDay || 0) + 1;
        if (v.pendingDay >= 3 && chance(.4)) {
          v.pending = ''; hiddenExpose('official', id);
          lines.push(v.name + '이(가) 소문 끝에 관청에 알려졌다');
        }
      }
      // 커지면 연기와 장터로 들킨다
      if (!v.exposed && v.smoke > 50 && v.pop > 18 && chance(.12)) {
        hiddenExpose('official', id);
        lines.push(v.name + '이(가) 연기와 장터로 영주에게 알려졌다');
      }
      // 숨은 채로 버티면 이점: 세금 없음, 그러나 기록 없음
      if (!v.exposed && v.stay > 0) v.trust = clamp(v.trust + .2, 0, 100);
    }
    if (lines.length) H.log = H.log.concat(lines.map(function (l) { return { day: G.day, text: l }; })).slice(-30);
    return lines;
  };
  window.hiddenFacts = function () {
    var H = hiddenInit(), met = Object.keys(H.met).length, led = 0, exp = 0, hid = 0;
    for (var id in H.met) { if (H.met[id].ledger) led++; if (H.met[id].exposed) exp++; if (!H.met[id].exposed) hid++; }
    return { met: met, ledger: led, exposed: exp, hidden: hid, walked: H.walked, heard: H.heard };
  };

  /* ── 화면 ─────────────────────────────────── */
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.hidden = function (sc) {
    var H = hiddenInit(), v = H.met[H.active], all = Object.keys(H.met);
    if (!v) {
      sc.innerHTML = head('숨은 마을') +
        '<div class="small">깊은 산·골짜기·숲속에는 영주도 모르는 몇 집이 있다. 산길을 걸으면 만날 수 있고, 소문으로만 들을 수도 있다.</div>' +
        '<div class="card"><h3>산길을 걷는다</h3><div class="small">두 시간쯤 걸어 새 마을을 찾는다.</div><button class="btn wide mt6" onclick="A(\'hiddenWalk\')">걷는다</button>' +
        '<button class="btn wide mt6" onclick="A(\'hiddenHear\')">소문을 모은다</button></div>' +
        (all.length ? '<div class="sechead"><span>만난 마을</span></div>' + all.map(function (id) {
          var x = H.met[id];
          return '<button class="item" style="width:100%" onclick="A(\'hiddenOpen\',\'' + id + '\')"><span class="ic">◉</span><span class="grow"><span class="nm">' + x.name + ' · ' + x.who + '</span><span class="ds">사람 ' + x.pop + ' · 신뢰 ' + Math.round(x.trust) + ' · ' + (x.ledger ? '장부에 있음' : '장부에 없음') + '</span></span></button>';
        }).join('') : '') +
        '<button class="btn ghost wide mt10" onclick="go(\'town\')">내 마을로</button>';
      return;
    }
    var st = STORY[v.story] || STORY.세금피해;
    sc.innerHTML = head('숨은 마을 · ' + v.name) +
      '<div class="card"><div class="row between"><h3>' + v.name + ' · ' + v.who + '</h3><span class="pill ' + (v.ledger ? 'hot' : '') + '">' + (v.ledger ? '장부에 있음' : '장부에 없음') + '</span></div>' +
      '<div class="small">' + (REG[v.region] ? REG[v.region].name : v.region) + ' · 사람 ' + v.pop + ' · 신뢰 ' + Math.round(v.trust) + ' · 기분 ' + Math.round(v.mood) + '</div>' +
      '<div class="small">곡식 ' + Math.round(v.food) + ' · 연기 ' + Math.round(v.smoke) + (v.wary ? ' · 경계하고 있다' : ' · 조금 믿는다') + '</div>' +
      '<div class="small">' + st.why + ' · ' + st.test + '</div>' +
      (v.claim ? '<div class="warnbox mt6">' + v.claim + '</div>' : '') +
      (v.lord ? '<div class="warnbox mt6">영주가 알게 되었다 · ' + v.lord.text + (v.lord.gold ? ' (금 ' + v.lord.gold + ')' : '') +
        '<div class="grid2 mt6"><button class="btn gold" onclick="A(\'hiddenLord\',1)">따른다</button><button class="btn" onclick="A(\'hiddenLord\',0)">거절한다</button></div></div>' : '') + '</div>' +
      '<div class="card"><h3>사람들과 말한다</h3><button class="btn wide" onclick="A(\'hiddenTalkNow\')">말을 건다</button>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'hiddenHelp\',\'food\')">식량을 준다</button><button class="btn sm" onclick="A(\'hiddenHelp\',\'wood\')">나무를 준다</button><button class="btn sm" onclick="A(\'hiddenHelp\',\'medicine\')">약을 준다</button><button class="btn sm" onclick="A(\'hiddenHelp\',\'rite\')">제사를 돕는다</button></div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'hiddenStayNow\',1)">하루 묵는다</button><button class="btn sm" onclick="A(\'hiddenStayNow\',5)">닷새 묵는다</button></div></div>' +
      '<div class="card"><h3>커질 것인가, 숨을 것인가</h3><div class="small">숯막과 장터가 커지면 연기가 눈에 띈다. 백여 집이 되면 결국 들킨다.</div>' +
      '<div class="grid2 mt6"><button class="btn" onclick="A(\'hiddenGrowNow\')">집을 늘린다</button><button class="btn" onclick="A(\'hiddenHideNow\')">길을 지운다</button></div></div>' +
      '<div class="card"><h3>알리는 길</h3><div class="small">세 길의 결과가 다르다. 내가 고하면 영주가 봐주지만 사람들은 배신자라 한다. 소문은 나를 숨겨 주지만 관청이 공을 가져간다. 관원이 찾아내면 벌금과 의심이 남는다.</div>' +
      '<div class="grid2 mt6"><button class="btn" onclick="A(\'hiddenExposeNow\',\'tell\')">내가 관청에 고한다</button><button class="btn" onclick="A(\'hiddenExposeNow\',\'rumor\')">소문을 흘린다</button><button class="btn" onclick="A(\'hiddenExposeNow\',\'bring\')">사람을 관청에 데려간다</button><button class="btn" onclick="A(\'hiddenExposeNow\',\'official\')">관원을 부른다</button></div></div>' +
      '<div class="card"><h3>기록</h3>' + (v.log.length ? v.log.slice(-6).reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') : '<div class="small">아직 없다</div>') + '</div>' +
      '<button class="btn wide mt10" onclick="A(\'hiddenList\')">다른 마을을 본다</button>' +
      '<button class="btn ghost wide mt10" onclick="GoTown()">돌아간다</button>';
  };
  function GoTown() { go('town'); }
  ACT.hiddenWalk = function () { var r = hiddenWalk(); toast(r.msg); if (r.found) hiddenOpen(r.found); else render(); };
  ACT.hiddenHear = function () { var r = hiddenHearRumor(); toast(r.msg); if (r.id) { hiddenMeet(r.id); } render(); };
  ACT.hiddenOpen = function (id) { hiddenInit().active = id; render(); };
  function hiddenOpen(id) { hiddenInit().active = id; render(); }
  ACT.hiddenList = function () { hiddenInit().active = ''; render(); };
  ACT.hiddenTalkNow = function () { var r = hiddenTalk(); if (!r.ok) { toast(r.msg); return; } modal('<h3>' + G.hidden.met[G.hidden.active].name + ' 사람들</h3><p class="lead">“' + esc(r.text) + '”</p><div class="small">신뢰 ' + Math.round(r.trust) + '</div><button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>'); };
  ACT.hiddenHelp = function (w) { var r = hiddenHelp(w); toast(r.msg); render(); };
  ACT.hiddenStayNow = function (n) { var r = hiddenStay(n); toast(r.msg); render(); };
  ACT.hiddenGrowNow = function () { var r = hiddenGrow(); toast(r.msg); render(); };
  ACT.hiddenHideNow = function () { var r = hiddenHide(); toast(r.msg); render(); };
  ACT.hiddenExposeNow = function (route) { var r = hiddenExpose(route); toast(r.msg); render(); };
  ACT.hiddenLord = function (accept) { var r = hiddenLordAnswer(!!accept); toast(r.msg); render(); };
})();

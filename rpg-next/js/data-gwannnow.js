/* ── 관노: 관청에 속한 사람들 ─────────────────────────── */
(function () {
  var PEOPLE = [
    { name: '막동', from: '죄로 들어왔다', family: '아내와 딸', skill: '말 돌보기', want: '딸을 자유민으로' },
    { name: '순덕', from: '팔려 왔다', family: '없다', skill: '빨래와 청소', want: '고향에 돌아가기' },
    { name: '철수', from: '태어난 관노', family: '어머니', skill: '짐 나르기', want: '이름을 얻기' },
    { name: '보라', from: '전쟁 포로', family: '동생', skill: '곡식 가는 일', want: '동생을 찾기' },
    { name: '원식', from: '빚을 못 갚았다', family: '늙은 어머니', skill: '다리 놓기', want: '어머니를 뵙기' },
    { name: '금례', from: '태어난 관노', family: '남편과 아들', skill: '관청 부엌', want: '아들을 학교에' },
    { name: '두식', from: '도망쳤다 잡혔다', family: '없다', skill: '죄수 감시 보조', want: '낙인을 지우기' },
    { name: '태순', from: '죄로 들어왔다', family: '아들 하나', skill: '배 젓기', want: '아들과 살기' }
  ];
  window.GWANNOW = PEOPLE;
  window.gwanInit = function () {
    if (!G.gwan) G.gwan = { ledger: {}, abuse: 0, freed: 0, runaway: 0, found: 0 };
    var W = G.gwan;
    if (!W.ledger) W.ledger = {};
    if (!Object.keys(W.ledger).length) PEOPLE.forEach(function (p, i) { W.ledger['w' + i] = { id: 'w' + i, name: p.name, from: p.from, family: p.family, skill: p.skill, want: p.want, place: pick(['관청', '성', '역참', '감옥', '창고', '도로', '다리', '관선']), free: 0, abused: 0, ran: 0, met: 0, health: 60 + rnd(35) }; });
    return W;
  };
  window.gwanList = function () { gwanInit(); return Object.keys(G.gwan.ledger).map(function (k) { return G.gwan.ledger[k]; }); };
  window.gwanTalk = function (id) {
    var w = gwanInit().ledger[id];
    if (!w) return { ok: false, msg: '없는 사람' };
    w.met++;
    var line = w.name + ': “' + (w.free ? '이제 내 이름으로 살아요.' : w.from === '태어난 관노' ? '저는 태어날 때부터 여기 있었어요.' : '이곳을 벗어나고 싶소.') + '”';
    if (w.met >= 2) line += ' · ' + w.place + '에서 ' + w.skill + '을(를) 한다 · 바라는 것 · ' + w.want;
    return { ok: true, msg: line, person: w };
  };
  window.gwanBuy = function (id) {
    var w = gwanInit().ledger[id];
    if (!w) return { ok: false, msg: '없는 사람' };
    var price = 70 + rnd(60);
    if (G.gold < price) return { ok: false, msg: '값 ' + price + '금화가 모자란다' };
    gold(-price); w.bought = G.day;
    return { ok: true, msg: w.name + '을(를) 관청 장부에서 샀다 · 이제 해방할 수 있다', price: price };
  };
  window.gwanFree = function (id) {
    var w = gwanInit().ledger[id];
    if (!w) return { ok: false, msg: '없는 사람' };
    if (!w.bought) return { ok: false, msg: '먼저 관청에서 사야 한다' };
    w.free = G.day; G.gwan.freed++;
    return { ok: true, msg: w.name + '을(를) 해방시켰다 · “고맙소. 이 은혜는 잊지 않겠소.”' };
  };
  window.gwanAbuse = function () {
    var W = gwanInit();
    W.abuse += 10;
    var victim = pick(window.gwanList());
    victim.abused++; victim.health = Math.max(0, victim.health - 10);
    return { ok: true, msg: '관리가 관노를 사사로이 부리고 있다 · ' + victim.name + '이(가) 지쳐 있다' };
  };
  window.gwanReportAbuse = function () {
    var W = gwanInit();
    if (W.abuse < 20) return { ok: false, msg: '아직 잡을 것이 없다' };
    if (chance(.55)) { W.abuse = Math.max(0, W.abuse - 20); return { ok: true, msg: '관리를 고발해 파직시켰다' }; }
    return { ok: false, msg: '고발이 묻혔다 · 관리가 나를 미워한다' };
  };
  window.gwanRunaway = function (id) {
    var W = gwanInit(), w = W.ledger[id];
    if (!w) return { ok: false, msg: '없는 사람' };
    w.ran = G.day; W.runaway++;
    return { ok: true, msg: w.name + '이(가) 도망쳤다 · 낙인과 추적이 따른다' };
  };
  window.gwanChase = function (id) {
    var W = gwanInit(), w = W.ledger[id];
    if (!w) return { ok: false, msg: '없는 사람' };
    if (chance(.5)) return { ok: true, msg: '도망친 ' + w.name + '을(를) 잡았다' };
    w.ran = 0; return { ok: false, msg: '놓쳤다 · 어딘가에서 새 이름으로 살 것이다' };
  };
  window.gwanFacts = function () { gwanInit(); return { total: Object.keys(G.gwan.ledger).length, freed: G.gwan.freed, abuse: G.gwan.abuse, runaway: G.gwan.runaway }; };
})();

/* ── 가치관과 배신 ─────────────────────────────── */
(function () {
  var AXES = [
    ['의리', '이익'], ['자비', '냉혹'], ['질서', '자유'], ['신앙', '회의'], ['사람', '목적'], ['명예', '실리']
  ];
  window.VALUE_AXES = AXES;
  window.bondStage = function (m) {
    if (m.betrayed) return '등을 돌릴 준비가 되어 있다';
    if (m.grudge >= 4) return '경고처럼 말한다';
    if (m.grudge >= 2) return '거리를 둔다';
    if (m.grudge >= 1) return '말대꾸가 늘었다';
    if (m.trust < 40) return '요즘 말이 없다';
    return '아무렇지 않다';
  };
  function valText(v) {
    return AXES.map(function (a, i) {
      var n = v[i] || 0;
      return (n >= 1 ? a[0] : a[1]) + (Math.abs(n) >= 2 ? ' 중시' : ' 쪽');
    }).join(' · ');
  }
  window.valText = valText;
  window.bondInit = function () {
    if (!G.bond) G.bond = { members: {}, betrayers: {}, events: 0 };
    if (!G.bond.members) G.bond.members = {};
    return G.bond;
  };
  window.bondOf = function (id, name) {
    bondInit();
    if (!G.bond.members[id]) {
      var s = 0; for (var i = 0; i < id.length; i++) s = (s * 31 + id.charCodeAt(i)) % 9973;
      G.bond.members[id] = {
        id: id, name: name || id, trust: 50, grudge: 0,
        v: AXES.map(function (_, k) { return ((s >> (k * 2)) % 5) - 2; }),
        changed: 0, note: ''
      };
    }
    return G.bond.members[id];
  };
  window.valueShock = function (stance) {
    bondInit();
    var MAP = {
      abandon: [1, 2, 0, 0, 2, 1], kill: [1, 2, 0, 0, 2, 2], loot: [2, 1, -1, 0, 1, 2],
      mercy: [-2, -2, 0, 0, -2, -1], honor: [-1, -1, 1, 0, -1, -2], faith: [0, 0, 1, -2, 0, 0],
      doubt: [1, 1, 0, 0, 1, 1], money: [2, 1, 0, 0, 2, 2]
    };
    var shock = MAP[stance]; if (!shock) return;
    var hit = 0;
    for (var id in G.bond.members) {
      var m = G.bond.members[id], diff = 0;
      for (var i = 0; i < 6; i++) diff += Math.abs((m.v[i] || 0) - shock[i]);
      if (diff >= 3) { m.grudge += (diff >= 7 ? 2 : 1); m.trust = clamp(m.trust - Math.min(10, diff), 0, 100); hit++; }
      else if (diff <= 2) { m.trust = clamp(m.trust + 2 + (m.grudge === 0 ? 2 : 0), 0, 100); if (m.grudge > 0 && chance(.4)) m.grudge--; }
      if (m.grudge >= 3 && !m.betrayed) { m.betrayed = 1; G.bond.events++; toast(m.name + '의 눈빛이 달라졌다 · 배신의 조짐'); }
    }
    if (hit) toast('가치관이 어긋난 동료 ' + hit + '명의 마음이 상했다');
    render();
  };
  ACT.bondView = function (id) {
    bondInit();
    var m = bondOf(id, id);
    modal('<h3>' + m.name + '</h3><p class="lead">믿음 ' + Math.round(m.trust) + ' · 마음의 앙금 ' + m.grudge + '<br>' + valText(m.v) + '</p>' +
      '<div class="small">' + (m.note || '아직 말하지 않은 사정이 있는 것 같다.') + '</div>' +
      '<div class="grid2 mt10"><button class="btn" onclick="closeModal();A(\'bondTalk\',\'' + id + '\')">이야기한다</button><button class="btn gold" onclick="closeModal();A(\'bondPersuade\',\'' + id + '\')">가치관을 붙잡는다</button></div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
  };
  ACT.bondTalk = function (id) {
    var m = bondOf(id, id); m.trust = clamp(m.trust + 6, 0, 100); advance(1);
    toast(m.name + '과(와) 이야기했다 · 믿음 ' + m.trust); render();
  };
  ACT.bondPersuade = function (id) {
    var m = bondOf(id, id);
    var p = .4 + (m.trust / 200);
    if (chance(p)) { m.grudge = Math.max(0, m.grudge - 2); m.trust = clamp(m.trust + 8, 0, 100); toast(m.name + '이(가) 고개를 끄덕였다'); }
    else { m.grudge++; toast(m.name + '이(가) 등을 돌렸다'); }
    render();
  };
  /* 배신자 40명 */
  var REASON = ['돈이 필요해서', '가족이 잡혀 있어서', '두려워서', '원한이 있어서', '질투 때문에', '권력을 원해서', '협박당해서', '신념이 달라서', '사랑하는 사람을 지키려고', '배신당한 뒤로 믿지 못해서'];
  var PRE = ['요즘 말이 줄었다', '물건을 감추고 있다', '밤에 자리를 비운다', '편지를 태운다', '눈을 마주치지 않는다'];
  var AFTER = ['돈을 받고 성문을 열어 주었다', '적에게 우리의 길을 알려 주었다', '식량을 들고 사라졌다', '전투 중에 등을 돌렸다', '거짓 보고로 부대를 위험에 빠뜨렸다'];
  window.BETRAYERS = [];
  for (var i = 0; i < 40; i++) {
    window.BETRAYERS.push({
      id: 'bt' + i, name: ['검은손', '두얼굴', '말바꿈', '숨은칼', '돌아선자', '거짓웃음', '밤눈', '재빛', '한쪽', '돌아온'][i % 10] + ' ' + (i + 1),
      reason: REASON[i % REASON.length], sign: PRE[i % PRE.length], act: AFTER[i % AFTER.length],
      forgive: '용서한 뒤로 그는 조용히 곁에 남았다.', punish: '응징한 뒤로 아무도 그 이름을 부르지 않았다.'
    });
  }
  ACT.betrayEvent = function (id) {
    var m = bondOf(id, id);
    if (!m.betrayed) { toast('아직 배신할 조짐이 없다'); return; }
    var b = pick(BETRAYERS);
    G.bond.events++;
    modal('<h3>배신 · ' + m.name + '</h3><p class="lead">조짐은 있었다. ' + b.sign + '.<br>' + m.name + '이(가) ' + b.act + '.<br><br>이유는 ' + b.reason + '였다.</p>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();A(\'betrayForgive\',\'' + id + '\')">용서한다</button><button class="btn ember" onclick="closeModal();A(\'betrayPunish\',\'' + id + '\')">응징한다</button></div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">나중에</button>');
  };
  ACT.betrayForgive = function (id) {
    var m = bondOf(id, id); m.grudge = 0; m.trust = clamp(m.trust + 10, 0, 100); m.betrayed = 0;
    addRep(placeRepKey(), 2); toast(m.name + '을(를) 용서했다'); achCheck(); render();
  };
  ACT.betrayPunish = function (id) {
    var m = bondOf(id, id); m.grudge = 0; m.trust = 5; m.betrayed = 0; m.punished = 1;
    addRep(placeRepKey(), -2);
    if (G.band) G.band.members.forEach(function (x) { x.morale = clamp(x.morale - 4, 0, 100); });
    toast(m.name + '을(를) 응징했다 · 무리의 사기가 내려갔다'); achCheck(); render();
  };
  /* 가치관 변화 사건 */
  ACT.valueChange = function (id, kind) {
    var m = bondOf(id, id);
    m.changed = 1;
    if (kind === 'loss') { m.v[4] = Math.min(2, m.v[4] + 1); m.trust = clamp(m.trust - 5, 0, 100); m.note = '가족을 잃고 목적을 앞세우게 되었다.'; }
    else if (kind === 'betrayed') { m.v[0] = Math.min(2, m.v[0] + 1); m.note = '한 번 배신당한 뒤로 쉽게 믿지 않는다.'; }
    else if (kind === 'faithlost') { m.v[3] = Math.min(2, m.v[3] + 2); m.note = '신앙을 잃고 회의하게 되었다.'; }
    else if (kind === 'gain') { m.v[1] = Math.min(2, m.v[1] + 1); m.note = '큰 이득 뒤로 냉혹해졌다.'; }
    toast(m.name + '의 가치관이 변했다 · ' + valText(m.v)); render();
  };
  /* 화면 */
  function renderValues(sc) {
    bondInit();
    var ids = Object.keys(G.bond.members);
    if (!ids.length && G.band) G.band.members.forEach(function (m) { bondOf(m.id, m.name); });
    ids = Object.keys(G.bond.members);
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>가치관과 믿음</span></div>' +
      '<div class="small mb6">믿음은 결과의 크기, 가치관은 방향이다. 가치관이 크게 어긋나면 믿음이 높아도 떠난다.</div>' +
      (ids.length ? ids.map(function (id) {
        var m = G.bond.members[id];
        return '<div class="card"><div class="row between"><h3>' + m.name + '</h3><span class="pill ' + (m.betrayed ? 'hot' : '') + '">' + bondStage(m) + '</span></div>' +
          '<div class="small">' + valText(m.v) + '</div>' + (m.note ? '<div class="small">' + m.note + '</div>' : '') +
          '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'bondTalk\',\'' + id + '\')">이야기</button><button class="btn sm" onclick="A(\'bondPersuade\',\'' + id + '\')">붙잡기</button><button class="btn sm ' + (m.betrayed ? 'gold' : 'ghost') + '" onclick="A(\'betrayEvent\',\'' + id + '\')">배신 사건</button></div></div>';
      }).join('') : '<div class="empty">무리에 사람을 들이면 가치관이 보인다</div>') +
      '<button class="btn ghost wide mt10" onclick="go(\'hub\')">기록으로</button></div>';
  }
  VIEWS.values = renderValues;
})();

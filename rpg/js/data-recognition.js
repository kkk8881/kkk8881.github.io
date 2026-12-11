/* ── 종족 나라와 인정: 누가 누구를 나라로 보는가 ─────────────
   엘프·드워프·오크·드래곤도 수도·법·군대·화폐를 가진 나라다.
   사람 나라마다 이들을 나라로 인정하는 곳과 야만인으로 보는 곳이 갈린다. */
(function () {
  var RACES = [
    { id: 'elf', n: '엘프 숲의 왕국', race: '엘프', capital: '은잎 성', form: '왕국', leader: '은빛 잎의 여왕', law: '숲의 오래된 약속', faith: '숲과 별', coin: '은잎', army: '궁수와 노래 마법사', heritage: '세계수와 첫 노래', region: 'forest' },
    { id: 'dwarf', n: '드워프 산맥 왕국', race: '드워프', capital: '쇠불꽃 요새', form: '왕국', leader: '쇠수염 왕', law: '망치의 법', faith: '불과 쇠', coin: '쇠조각', army: '중갑 전사와 대포', heritage: '잊힌 대장간', region: 'peaks' },
    { id: 'orc', n: '오크 부족연맹', race: '오크', capital: '뼈가시 마을', form: '부족연맹', leader: '여섯 부족의 대족장', law: '힘의 시험', faith: '조상과 불', coin: '이빨', army: '전사와 늑대기병', heritage: '첫 사냥의 노래', region: 'canyon' },
    { id: 'goblin', n: '고블린 굴락 연합', race: '고블린', capital: '톱니 굴', form: '연합', leader: '톱니 두목', law: '값과 함정', faith: '불씨', coin: '톱니', army: '함정꾼과 폭탄', heritage: '지하의 첫 굴', region: 'ruins' },
    { id: 'dragon', n: '드래곤 둥지', race: '드래곤', capital: '잿불 봉우리', form: '둥지', leader: '잿불날개', law: '불의 자리', faith: '용과 하늘', coin: '비늘', army: '드레이크와 용인', heritage: '첫 불', region: 'peaks' },
    { id: 'beastfolk', n: '수인 연합', race: '수인', capital: '달빛 초원', form: '연합', leader: '달의 어머니', law: '무리의 길', faith: '달과 발자국', coin: '달조각', army: '사냥꾼과 곰전사', heritage: '첫 울음', region: 'plains' }
  ];
  window.RACE_NATIONS = RACES;
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  function R() {
    if (!G.recog) G.recog = { map: {}, raceMap: {}, envoys: {}, treaties: {}, incidents: [], day: 0 };
    if (!G.recog.map) G.recog.map = {};
    if (!G.recog.raceMap) G.recog.raceMap = {};
    return G.recog;
  }
  window.recogInit = R;
  window.recogEnsureNations = function () {
    var added = 0;
    RACES.forEach(function (r) {
      if (!(window.KINGDOMS || []).some(function (k) { return k.id === r.id; })) {
        KINGDOMS.push({ id: r.id, name: r.n, form: r.form, capital: r.capital, region: r.region, race: r.race, leader: r.leader, law: r.law, faith: r.faith, coin: r.coin, army: r.army, heritage: r.heritage, recognized: 1 });
        added++;
      }
    });
    return added;
  };
  window.recogOf = function (kid, raceId) {
    var S = R(), race = RACES.filter(function (r) { return r.id === raceId; })[0]; if (!race) return 0;
    if (S.map[kid + '|' + raceId] != null) return S.map[kid + '|' + raceId];
    var K = (window.KINGDOMS || []).filter(function (k) { return k.id === kid; })[0] || { form: '왕국' };
    var v = 0;
    if (K.form === '도시국가' || K.form === '연방') v = 1;
    else if (K.form === '부족연맹') v = (raceId === 'orc' || raceId === 'beastfolk') ? 1 : 0;
    else if (K.form === '제국') v = raceId === 'dwarf' ? 1 : 0;
    else v = hash(kid + raceId) % 2;
    S.map[kid + '|' + raceId] = v;
    return v;
  };
  window.recogSet = function (kid, raceId, v) { var S = R(); S.map[kid + '|' + raceId] = v ? 1 : 0; return { ok: true, msg: '인정 여부를 바꿨다' }; };
  window.raceRecogOf = function (raceId, kid) {
    var S = R();
    if (S.raceMap[raceId + '|' + kid] != null) return S.raceMap[raceId + '|' + kid];
    var K = (window.KINGDOMS || []).filter(function (k) { return k.id === kid; })[0] || { form: '왕국' };
    var v = raceId === 'elf' ? (K.form === '제국' ? 0 : 1) : raceId === 'dwarf' ? 1 : (K.form === '신정국가' ? 0 : 1);
    S.raceMap[raceId + '|' + kid] = v;
    return v;
  };
  window.recogEnvoys = function (kid) {
    var S = R(); S.envoys[kid] = RACES.filter(function (r) { return recogOf(kid, r.id); }).map(function (r) { return r.n; });
    return { ok: true, msg: S.envoys[kid].length ? '궁정에 사절이 있다 · ' + S.envoys[kid].join(' · ') : '종족 나라의 사절이 없다', envoys: S.envoys[kid] };
  };
  window.recogTreaty = function (kid, raceId) {
    var S = R();
    if (!recogOf(kid, raceId)) return { ok: false, msg: '인정하지 않는 나라와는 조약을 맺지 않는다' };
    S.treaties[kid + '|' + raceId] = { day: G.day, kind: '통상과 사절' };
    return { ok: true, msg: (RACES.filter(function (r) { return r.id === raceId; })[0] || {}).n + '과 조약을 맺었다 · 통상과 사절이 열린다' };
  };
  window.recogIncident = function (kid, raceId, action) {
    var S = R(), race = RACES.filter(function (r) { return r.id === raceId; })[0]; if (!race) return { ok: false, msg: '없는 종족' };
    var yes = recogOf(kid, raceId), out = { race: race.n, recognized: yes, action: action };
    if (action === 'slave') {
      if (yes) { out.msg = '인정하는 나라에서 ' + J(race.race,'을') + ' 노비로 삼았다 · 큰 외교 파탄과 전쟁 위협이 온다'; out.diplo = -40; out.warRisk = .4; out.prestige = -20; }
      else { out.msg = '인정하지 않는 나라에서 ' + J(race.race,'을') + ' 노비로 삼았다 · 칙식 영웅으로 칭송받고 명성 타격이 적다'; out.diplo = -5; out.warRisk = .05; out.prestige = 15; }
    } else if (action === 'treaty') {
      out.msg = yes ? race.n + '과 조약을 맺었다 · 사절과 통상이 열린다' : '인정하지 않아 조약을 맺을 수 없다'; out.diplo = yes ? 15 : 0;
    }
    if (window.relPair && window.relPair(kid, raceId)) { var rel = relPair(kid, raceId); if (rel) { rel.trust = Math.max(0, Math.min(100, rel.trust + (out.diplo || 0))); if (out.warRisk > .3) rel.state = '전쟁'; } }
    S.incidents.push({ day: G.day, kid: kid, race: raceId, action: action, msg: out.msg });
    return out;
  };
  window.recogFacts = function () {
    var S = R(), humans = (window.KINGDOMS || []).filter(function (k) { return !RACES.some(function (r) { return r.id === k.id; }); });
    var yes = 0, no = 0;
    humans.forEach(function (k) { RACES.forEach(function (r) { if (recogOf(k.id, r.id)) yes++; else no++; }); });
    return { nations: (window.KINGDOMS || []).length, raceNations: RACES.length, humans: humans.length, recognized: yes, unrecognized: no, incidents: S.incidents.slice(-6), envoys: S.envoys };
  };

  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.recog = function (sc) {
    var S = R(), F = recogFacts(), humans = (window.KINGDOMS || []).filter(function (k) { return !RACES.some(function (r) { return r.id === k.id; }); });
    sc.innerHTML = head('종족 나라와 인정') +
      '<div class="small">나라 ' + F.nations + '곳 · 종족 나라 ' + F.raceNations + '곳. 사람 나라마다 이들을 나라로 인정하는 곳과 야만인으로 보는 곳이 갈린다.</div>' +
      '<div class="card"><h3>종족 나라</h3>' + RACES.map(function (r) {
        return '<div class="row between mt6"><span>' + r.n + '<br><span class="small">' + r.race + ' · 수도 ' + r.capital + ' · ' + r.form + ' · ' + r.leader + ' · ' + r.army + '</span></span><span class="pill">' + r.coin + '</span></div>';
      }).join('') + '</div>' +
      '<div class="card"><h3>사람 나라의 인정</h3>' + humans.slice(0, 10).map(function (k) {
        return '<div class="mt6"><div class="small">' + k.name + ' · ' + (k.form || '') + '</div><div class="grid3 mt6">' + RACES.map(function (r) {
          return '<button class="btn sm ' + (recogOf(k.id, r.id) ? 'gold' : '') + '" onclick="A(\'recogToggleNow\',\'' + k.id + '\',\'' + r.id + '\')">' + r.race + ' ' + (recogOf(k.id, r.id) ? '인정' : '불인정') + '</button>';
        }).join('') + '</div></div>';
      }).join('') + '</div>' +
      '<div class="card"><h3>같은 사건, 다른 처리</h3><div class="small">엘프를 노비로 삼았을 때 인정하는 나라와 아닌 나라의 결과.</div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'recogSlaveNow\',\'asis\',\'elf\')\">인정하는 나라에서</button><button class="btn sm" onclick="A(\'recogSlaveNow\',\'has\',\'elf\')\">인정 않는 나라에서</button></div>' +
      '<button class="btn wide mt6" onclick="A(\'recogTreatyNow\')">조약을 맺어 본다</button></div>' +
      (F.incidents.length ? '<div class="card"><h3>기록</h3>' + F.incidents.slice().reverse().map(function (x) { return '<div class="small mb6">' + x.day + '일째 · ' + x.msg + '</div>'; }).join('') + '</div>' : '') +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.recogToggleNow = function (kid, rid) { var v = recogOf(kid, rid) ? 0 : 1; recogSet(kid, rid, v); toast('인정 여부를 바꿨다'); render(); };
  ACT.recogSlaveNow = function (kid, rid) { var r = recogIncident(kid, rid, 'slave'); toast(r.msg); render(); };
  ACT.recogTreatyNow = function () { var r = recogTreaty('asis', 'elf'); toast(r.msg); render(); };
})();

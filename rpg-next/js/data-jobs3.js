/* ── 직업 추가: 노예 사냥꾼 · 현상금 사냥꾼 ───────────── */
(function () {
  var add = {
    slavehunter: { name: '노예 사냥꾼', desc: '도망자와 탈주자를 쫓아 잡는다. 추적과 결박에 능하다.', hp: 10, atk: 3, agi: 3, passive: '추적', skill: '결박' },
    bountyhunter: { name: '현상금 사냥꾼', desc: '현상금이 걸린 표적을 쫓는다. 조사와 매복에 능하다.', atk: 4, agi: 2, passive: '표적', skill: '표적 읽기' }
  };
  for (var id in add) JOBS[id] = Object.assign({ id: id }, add[id]);
  window.EXTRA_TIERS = {
    slavehunter: ['추적꾼', '사냥꾼', '인신 사냥꾼', '사슬의 주인', '사냥의 대가'],
    bountyhunter: ['게시판지기', '추적꾼', '현상금 사냥꾼', '추격의 명수', '명성의 사냥꾼'],
    gladiator: ['모래의 풋내기', '검투사', '투기사', '모래의 주인', '투기왕']
  };
  var SKD = {
    slavehunter: [['흔적 찾기', 'buff', 3, 5, 0], ['추격', 'power', 1.3, 6, 0], ['결박', 'freeze', 1, 10, 1], ['덫 놓기', 'power', 1.8, 14, 2], ['위협', 'buff', 4, 12, 3], ['사슬의 주인', 'pierce', 2.4, 24, 4]],
    bountyhunter: [['표적 읽기', 'buff', 3, 5, 0], ['추적', 'hits', .85, 7, 0], ['매복', 'pierce', 1.9, 12, 1], ['압박', 'freeze', 1, 10, 2], ['포박', 'power', 2.2, 18, 3], ['심문', 'heal', 70, 16, 4]]
  };
  window.EXTRA_SKILLS = SKD;
  var JQ2 = {
    slavehunter: ['탈주자를 쫓아라', 'kill', 'smuggler', 3, '탈주한 자를 쫓는다. 넘길지 풀어 줄지는 내가 정한다.', { gold: 200, exp: 150 }],
    bountyhunter: ['현상금 표적을 잡아라', 'kill', 'bandit', 4, '게시판의 표적을 쫓는다. 진실을 조사해야 한다.', { gold: 240, exp: 180 }]
  };
  for (var j in JQ2) {
    var q = JQ2[j];
    QUESTS['jq_' + j] = { id: 'jq_' + j, name: '[' + JOBS[j].name + '] ' + q[0], giver: JOBS[j].name, type: q[1], target: q[2], count: q[3], desc: q[4], reward: q[5] };
  }
  /* 전용 장면 */
  S('jb_slavehunter', 'plains', '사슬의 값', `
사람을 쫓는 일은 검을 드는 일보다 무겁다.
의뢰인: 살아서 데려오면 값이 두 배요. 다쳐도 되오, 숨만 붙어 있으면.
나: ……아이를 데리고 도망친 사람이라 들었습니다.
의뢰인: 그 아이도 남의 것이오.
나는 사슬을 만지작거렸다. 쇠가 차가웠다.
`, { side: 1, showIf: function () { return G.job && G.job.main === 'slavehunter'; } });
  S('jb_bountyhunter', 'port', '게시판의 진실', `
게시판에는 "사기꾼"이라고 적혀 있었다.
조사해 보니 그자는 상단의 장부를 지키려다 쫓겨난 회계사였다.
나: 이 사람을 잡으면 누가 웃지.
의뢰인: 상단주가 웃겠지.
나는 게시판을 찢지 않고 접어 넣었다.
`, { side: 1, showIf: function () { return G.job && G.job.main === 'bountyhunter'; } });
  /* 전용 의뢰 그림자 — 추적 성공 보정 */
  window.trackerBonus = function () { return (G.job && (G.job.main === 'slavehunter' || G.job.main === 'bountyhunter')) ? .15 : 0; };
})();

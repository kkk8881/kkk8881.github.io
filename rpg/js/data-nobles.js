/* ── 귀족의 종류 · 가문 · 궁정 대우 · 가짜 귀족 ───────────── */
(function () {
  var KINDS = [
    { id: 'oldblood', n: '옛 왕조의 후손', rank: '공작', court: 5, trade: .95, talk: '옛것을 자주 말한다', look: '낡은 문장이 새겨진 반지' },
    { id: 'cadet', n: '황실 방계', rank: '후작', court: 4, trade: 1.0, talk: '황실을 자주 언급한다', look: '금실이 섞인 옷깃' },
    { id: 'conquered', n: '정복당한 옛 왕가', rank: '백작', court: 2, trade: 1.05, talk: '말을 아낀다', look: '지워진 문장 자국' },
    { id: 'immigrant', n: '이민 온 귀족', rank: '자작', court: 2, trade: 1.1, talk: '낯선 억양이 남아 있다', look: '다른 나라 매듭' },
    { id: 'bastard', n: '정통성 시비가 붙는 서자', rank: '남작', court: 1, trade: 1.12, talk: '혈통 이야기를 피한다', look: '문장 없는 망토' },
    { id: 'war', n: '무훈으로 세운 귀족', rank: '백작', court: 3, trade: 1.02, talk: '전투 이야기를 좋아한다', look: '닳은 검집' },
    { id: 'clerk', n: '관료 출신', rank: '남작', court: 3, trade: .97, talk: '숫자를 정확히 말한다', look: '잉크 묻은 소매' },
    { id: 'priest', n: '사제 출신', rank: '백작', court: 4, trade: 1.04, talk: '신의 뜻을 말한다', look: '신전 문양 목걸이' },
    { id: 'merchant', n: '상인 귀족', rank: '자작', court: 2, trade: .9, talk: '값부터 묻는다', look: '값비싼 옷에 어색한 자세' },
    { id: 'merc', n: '용병대장 출신', rank: '남작', court: 1, trade: 1.08, talk: '계약을 강조한다', look: '갑옷 위에 입은 예복' },
    { id: 'rich', n: '번영한 자', rank: '후작', court: 3, trade: 1.0, talk: '자랑이 잦다', look: '새 옷과 새 마차' },
    { id: 'ruined', n: '몰락한 자', rank: '공작', court: 1, trade: 1.15, talk: '옛날 이야기만 한다', look: '기운 옷깃을 꿰맨 자국' },
    { id: 'debt', n: '빚더미', rank: '백작', court: 1, trade: 1.2, talk: '돈 이야기를 돌려 말한다', look: '전당포 표가 붙은 장신구' },
    { id: 'titleonly', n: '작위만 남은 자', rank: '남작', court: 1, trade: 1.18, talk: '영지 이야기를 피한다', look: '문장만 새긴 낡은 인장' },
    { id: 'landonly', n: '영지는 넓고 군대 없는 자', rank: '후작', court: 2, trade: 1.06, talk: '이웃을 걱정한다', look: '흙 묻은 장화' },
    { id: 'armyonly', n: '군대만 있고 세금이 안 걷히는 자', rank: '백작', court: 2, trade: 1.1, talk: '월급 날을 센다', look: '병사와 같은 외투' },
    { id: 'mage', n: '마법사 귀족', rank: '자작', court: 3, trade: 1.05, talk: '별과 탑을 말한다', look: '탑 문양 지팡이' },
    { id: 'otherrace', n: '다른 종족 귀족', rank: '백작', court: 2, trade: 1.03, talk: '고향을 그리워한다', look: '낯선 천과 장신구' },
    { id: 'pirate', n: '바다의 해적 귀족', rank: '남작', court: 1, trade: .92, talk: '바람과 배를 말한다', look: '소금에 절은 옷' },
    { id: 'nomad', n: '유목 귀족', rank: '자작', court: 1, trade: 1.0, talk: '말과 풀을 말한다', look: '가죽 띠' },
    { id: 'holy', n: '성기사단의 대장', rank: '백작', court: 4, trade: 1.06, talk: '맹세를 말한다', look: '성기사단 문장 방패' },
    { id: 'hunter', n: '야수 사냥으로 이름난 자', rank: '남작', court: 2, trade: 1.04, talk: '사냥감을 자랑한다', look: '곰 발톱 목걸이' },
    { id: 'patron', n: '연회와 예술의 후원자', rank: '후작', court: 3, trade: 1.08, talk: '노래와 그림을 말한다', look: '화려한 소매' },
    { id: 'gladiator', n: '검투사를 기르는 자', rank: '자작', court: 1, trade: 1.0, talk: '경기 이야기를 한다', look: '모래 묻은 장갑' },
    { id: 'assassin', n: '암살단과 손잡은 자', rank: '백작', court: 2, trade: 1.12, talk: '말을 흐린다', look: '검은 장갑' },
    { id: 'fake', n: '가짜 귀족', rank: '남작', court: 0, trade: 1.25, talk: '작위를 지나치게 강조한다', look: '새 인장의 번들거림' }
  ];
  window.NOBLE_KINDS = KINDS;
  var NAMES = ['아셀', '베른', '카이', '드로', '에른', '팔크', '가렌', '하스', '이벨', '요른', '쿠르트', '리온', '마르', '노엘', '오스', '펠', '케인', '루', '셀', '토른'];
  var HOUSES = ['은빛매', '검은강', '붉은사슴', '푸른종', '재의집', '눈의문', '바다뱀', '황금수레', '옛불', '돌다리'];
  window.NOBLES = [];
  for (var i = 0; i < 40; i++) {
    var k = KINDS[i % KINDS.length];
    window.NOBLES.push({
      id: 'nb' + i, name: NAMES[i % NAMES.length] + ' ' + HOUSES[i % HOUSES.length] + '가',
      kind: k.id, kindName: k.n, rank: k.rank, house: HOUSES[i % HOUSES.length],
      land: (i * 7) % 40 + 3, tax: (i % 5) * 2 + 1, court: k.court,
      wealth: 40 + (i * 13) % 60, mood: 40 + (i * 17) % 50, fake: k.id === 'fake',
      motto: ['값은 지킨다', '옛것을 잊지 않는다', '빚은 갚는다', '이름을 남긴다', '땅을 지킨다'][i % 5],
      need: ['돈', '혼인', '명예', '정보', '군대'][i % 5]
    });
  }
  window.nobleInit = function () {
    if (!G.noble) G.noble = { known: {}, favor: {}, accused: {}, parties: { old: 0, new: 0 } };
    return G.noble;
  };
  window.nobleById = function (id) { return byId(NOBLES, id); };
  window.nobleCourtLine = function (n) { return '궁정 발언권 ' + n.court + ' · 영지 ' + n.land + ' · 세금 ' + n.tax + ' · 형편 ' + (n.wealth > 70 ? '넉넉함' : n.wealth > 45 ? '보통' : '쪼들림'); };
  ACT.nobleMeet = function (id) {
    nobleInit(); var n = nobleById(id); if (!n) return;
    G.noble.known[id] = 1;
    advance(1);
    var line = n.kindName + ' · ' + n.rank + '<br>' + (byId(KINDS, n.kind) || {}).look + ' · ' + (byId(KINDS, n.kind) || {}).talk +
      '<br>가훈 · ' + n.motto + ' · 바라는 것 · ' + n.need + '<br>' + nobleCourtLine(n);
    modal('<h3>' + n.name + '</h3><p class="lead">' + line + '</p>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();A(\'nobleGift\',\'' + id + '\')">예물을 준다 (100)</button><button class="btn" onclick="closeModal();A(\'nobleAsk\',\'' + id + '\')">청을 넣는다</button></div>' +
      (n.fake ? '<button class="btn ember wide mt6" onclick="closeModal();A(\'nobleAccuse\',\'' + id + '\')">가짜 작위를 고발한다</button>' : '') +
      '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
  };
  ACT.nobleGift = function (id) {
    var n = nobleById(id); if (G.gold < 100) { toast('금화 100이 필요하다'); return; }
    gold(-100); n.mood = clamp(n.mood + 8, 0, 100);
    G.noble.favor[id] = (G.noble.favor[id] || 0) + 1;
    toast(n.name + '이(가) 예물을 받았다 · 호의 ' + G.noble.favor[id]); render();
  };
  ACT.nobleAsk = function (id) {
    var n = nobleById(id); var f = G.noble.favor[id] || 0;
    if (f >= 3) { n.mood = clamp(n.mood + 5, 0, 100); toast('청을 들어주었다 · ' + n.need + '을(를) 원한다'); }
    else toast('아직 나를 믿지 않는다 · 예물이나 공을 쌓아야 한다');
    render();
  };
  ACT.nobleAccuse = function (id) {
    nobleInit(); var n = nobleById(id); if (!n || !n.fake) { toast('고발할 근거가 없다'); return; }
    advance(2);
    var proof = (G.rep && (G.rep[placeRepKey()] || 0) > 10) || G.level > 8;
    if (proof && chance(.7)) {
      n.fake = 0; n.rank = '없음'; n.land = 0; n.wealth = 5; n.mood = 0;
      G.noble.accused[id] = '드러남';
      addRep(placeRepKey(), 3); gold(150);
      toast('위조가 드러났다 · 작위와 영지를 몰수당했다');
      achCheck();
    } else {
      G.noble.accused[id] = '무고';
      addRep(placeRepKey(), -4); n.mood = Math.max(0, n.mood - 20);
      toast('고발이 받아들여지지 않았다 · 평판이 깎였다');
    }
    render();
  };
  function renderNobles(sc) {
    nobleInit();
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>귀족</span></div>' +
      '<div class="small mb6">작위 칸과 별개로, 출신과 형편에 따라 대사·거래·궁정 대우가 다르다.</div>' +
      NOBLES.map(function (n) {
        return '<button class="item" style="width:100%" onclick="A(\'nobleMeet\',\'' + n.id + '\')"><span class="ic">' + (n.fake ? '?' : '◇') + '</span>' +
          '<span class="grow"><span class="nm">' + n.name + ' · ' + n.rank + '</span><span class="ds">' + n.kindName + ' · ' + nobleCourtLine(n) + (G.noble.known[n.id] ? '' : ' · 아직 만나지 않음') + '</span></span></button>';
      }).join('') +
      '<button class="btn ghost wide mt10" onclick="go(\'hub\')">기록으로</button></div>';
  }
  VIEWS.nobles = renderNobles;
})();

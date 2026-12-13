/* ── 몬스터로 산다: 사람과 같은 선택지 ─────────────────────
   고블린·오크·늑대인간·거인·드레이크·슬라임·언데드·정령까지 60종.
   몸과 생활이 사람과 다르고, 세상은 같은 행동도 다르게 받아들인다. */
(function () {
  /* 몬스터 종족마다 어울리는 전신 붓그림 (img/btl/*.png). 순서는 아래 R 목록과 같다. */
  var RACE_ART = [
    'goblin', 'goblin', 'wolf', 'dragon', 'bear', 'dragon', 'slime', 'skeleton', 'golem', 'ghost',
    'ghost', 'ghost', 'golem', 'ghost', 'ghost', 'falcon', 'deer', 'boar', 'raider', 'dragon',
    'dragon', 'dragon', 'dragon', 'dragon', 'goblin', 'goblin', 'goblin', 'dragon', 'raider', 'skeleton',
    'ghost', 'skeleton', 'skeleton', 'skeleton', 'skeleton', 'spider', 'dragon', 'boar', 'spider', 'spider',
    'spider', 'spider', 'treant', 'treant', 'ghost', 'ghost', 'goblin', 'raider', 'raider', 'raider',
    'wolf', 'bear', 'wolf', 'wolf', 'hare', 'dragon', 'falcon', 'dragon', 'ghost', 'spider'
  ];
  var R = [
    ['고블린', '작고 초록', '잡식', '굴', '무리', '조금', '습함', '사냥·함정', ['고블린', '고블린 두목', '함정꾼']],
    ['오크', '크고 근육질', '고기', '동굴', '부족', '조금', '건조', '전사·사냥', ['오크 전사', '주술사', '전쟁두목']],
    ['늑대인간', '털 많은 사람 몸', '고기', '숲', '무리', '적음', '추위 강함', '사냥·추적', ['늑대인간', '달의 사냥꾼', '무리 우두머리']],
    ['뱀인간', '비늘과 긴 몸', '고기', '늪', '홀로', '적음', '더위 강함', '독·잠행', ['뱀인간', '독술사', '늪의 눈']],
    ['거인', '집만 한 몸', '잡식', '산', '가족', '적음', '추위 강함', '힘·운반', ['거인', '산지기', '거인 왕']],
    ['드레이크', '작은 용', '고기', '절벽', '홀로', '조금', '건조', '날기·불', ['드레이크', '화염 드레이크', '용의 후계']],
    ['슬라임', '젤리 같은 몸', '부식물', '동굴', '홀로', '없음', '습함', '녹이기·숨기', ['슬라임', '산성 슬라임', '심연 슬라임']],
    ['언데드', '해골과 살', '없음', '무덤', '무리', '조금', '추위 무관', '죽음·기다림', ['해골', '망령', '리치']],
    ['골렘', '돌과 쇠', '없음', '폐광', '홀로', '없음', '더위 무관', '버티기·파괴', ['돌골렘', '쇠골렘', '고대 골렘']],
    ['불정령', '불꽃 몸', '없음', '화산', '홀로', '없음', '더위 강함', '불·빛', ['불씨', '불정령', '화염 군주']],
    ['물정령', '물결 몸', '없음', '호수', '홀로', '없음', '습함', '물·치유', ['물방울', '물정령', '심해의 손']],
    ['바람정령', '연한 몸', '없음', '절벽', '홀로', '없음', '바람', '속도·비행', ['바람씨', '바람정령', '폭풍의 눈']],
    ['흙정령', '돌가루 몸', '없음', '산', '홀로', '없음', '건조', '방어·땅', ['흙씨', '흙정령', '대지의 심장']],
    ['인어', '물고기 꼬리', '생선', '바다', '무리', '조금', '물', '헤엄·노래', ['인어', '바다 노래꾼', '심해 왕']],
    ['세이렌', '날개와 물고기', '생선', '암초', '무리', '많음', '물', '노래·유혹', ['세이렌', '노래의 여왕', '바다의 목소리']],
    ['하피', '날개 달린 사람', '고기', '절벽', '무리', '조금', '바람', '날기·약탈', ['하피', '폭풍 하피', '둥지 여왕']],
    ['켄타우로스', '사람 상체 말 하체', '풀', '평원', '무리', '많음', '건조', '달리기·궁술', ['켄타우로스', '활잡이', '평원의 왕']],
    ['미노타우로스', '소 머리 사람 몸', '고기', '미궁', '홀로', '조금', '건조', '돌진·미로', ['미노타우로스', '미궁지기', '뿔의 왕']],
    ['사티로스', '염소 다리', '잡식', '숲', '무리', '많음', '온화', '노래·도약', ['사티로스', '숲의 악사', '축제의 주인']],
    ['라미아', '뱀 꼬리', '고기', '사막', '홀로', '많음', '더위', '독·매혹', ['라미아', '모래의 노래', '뱀 여왕']],
    ['메두사', '뱀 머리', '고기', '폐허', '홀로', '많음', '건조', '응시·석화', ['메두사', '저주받은 눈', '돌의 어머니']],
    ['키메라', '여러 짐승', '고기', '산', '홀로', '없음', '건조', '불·독·날개', ['키메라', '삼중 키메라', '산의 재앙']],
    ['와이번', '날개 달린 뱀', '고기', '봉우리', '쌍', '없음', '추위', '독침·비행', ['와이번', '하늘 와이번', '봉우리의 주인']],
    ['히드라', '머리 여럿', '고기', '늪', '홀로', '없음', '습함', '재생·독', ['히드라', '아홉 머리', '늪의 공포']],
    ['트롤', '크고 재생', '고기', '동굴', '홀로', '조금', '추위', '재생·둔기', ['트롤', '동굴 트롤', '재생의 왕']],
    ['오우거', '뚱뚱하고 큰', '고기', '들', '무리', '조금', '건조', '힘·먹기', ['오우거', '오우거 전사', '배고픈 왕']],
    ['임프', '작은 악마', '잡식', '폐허', '무리', '많음', '불', '장난·불', ['임프', '불임프', '작은 군주']],
    ['악마', '뿔과 날개', '영혼', '지옥', '무리', '많음', '불', '계약·불', ['악마', '계약자', '지옥의 왕']],
    ['뱀파이어', '창백한 사람', '피', '성', '홀로', '많음', '밤', '피·밤', ['뱀파이어', '혈족', '밤의 군주']],
    ['리치', '해골 마법사', '없음', '무덤', '홀로', '많음', '추위', '죽음·마법', ['리치', '대리치', '영원한 왕']],
    ['유령', '반투명', '없음', '폐가', '홀로', '조금', '추위', '통과·공포', ['유령', '원한', '집착하는 자']],
    ['구울', '야윈 시체', '고기', '묘지', '무리', '없음', '추위', '물기·병', ['구울', '굶주린 구울', '묘지의 주인']],
    ['좀비', '썩은 몸', '고기', '묘지', '무리', '없음', '추위', '버티기·무리', ['좀비', '썩은 무리', '역병의 왕']],
    ['스켈레톤', '뼈만', '없음', '무덤', '무리', '없음', '추위', '활·칼', ['해골병', '해골 기사', '뼈의 왕']],
    ['미라', '붕대 감은 시체', '없음', '사막 무덤', '홀로', '조금', '건조', '저주·모래', ['미라', '사막의 수호자', '영원한 파라오']],
    ['크라켄', '거대 문어', '고기', '심해', '홀로', '없음', '물', '촉수·배 부수기', ['크라켄', '심해 크라켄', '해구의 왕']],
    ['심해어', '등불과 이빨', '고기', '해구', '무리', '없음', '물', '등불·물기', ['심해어', '등불아귀', '심연의 눈']],
    ['거북인', '등껍질 사람', '풀', '해안', '무리', '많음', '물', '방어·헤엄', ['거북인', '큰 거북', '거북 왕']],
    ['게인', '집게와 껍질', '잡식', '암초', '무리', '조금', '물', '집게·껍질', ['게인', '산호 게', '집게 왕']],
    ['사마귀인', '곤충 몸', '고기', '숲', '홀로', '없음', '건조', '베기·도약', ['사마귀인', '사냥 사마귀', '숲의 낫']],
    ['거미인', '여덟 다리', '고기', '동굴', '무리', '조금', '습함', '거미줄·독', ['거미인', '줄 짜는 자', '거미 여왕']],
    ['딱정벌레인', '단단한 껍질', '잡식', '사막', '무리', '없음', '건조', '껍질·힘', ['딱정벌레인', '갑옷 벌레', '사막의 수레']],
    ['나무인간', '나무 껍질', '물', '숲', '무리', '조금', '온화', '뿌리·회복', ['나무인간', '큰 나무', '숲의 어머니']],
    ['버섯인간', '갓 머리', '부식물', '늪', '무리', '조금', '습함', '포자·독', ['버섯인간', '포자 군주', '늪의 버섯']],
    ['그림자', '빛을 먹는 몸', '없음', '폐허', '홀로', '없음', '밤', '숨기·공포', ['그림자', '그림자 손', '어둠의 주인']],
    ['요정', '작고 빛남', '꿀', '숲', '무리', '많음', '온화', '마법·장난', ['요정', '숲의 요정', '요정 여왕']],
    ['그놈', '작고 수염', '잡식', '동굴', '무리', '많음', '건조', '발명·기계', ['그놈', '발명가', '기계 왕']],
    ['반수인', '짐승 귀', '잡식', '국경', '무리', '많음', '온화', '적응·교섭', ['반수인', '경계 지기', '두 세계의 다리']],
    ['드워프', '작고 단단', '잡식', '산', '씨족', '많음', '추위', '대장·광산', ['드워프', '대장장이', '산의 왕']],
    ['엘프', '길고 날씬', '풀', '숲', '무리', '많음', '온화', '활·마법', ['엘프', '숲의 궁수', '숲의 왕']],
    ['수인 늑대', '늑대 머리', '고기', '숲', '무리', '조금', '추위', '후각·무리', ['수인 늑대', '무리 사냥꾼', '달의 왕']],
    ['수인 곰', '곰 머리', '고기', '설원', '무리', '조금', '추위', '힘·겨울잠', ['수인 곰', '큰 곰', '설원의 왕']],
    ['수인 여우', '여우 귀', '잡식', '들', '무리', '많음', '온화', '꾀·값', ['수인 여우', '꾀쟁이', '여우 상인']],
    ['수인 고양이', '고양이 귀', '고기', '지붕', '홀로', '많음', '온화', '밤눈·민첩', ['수인 고양이', '밤의 발', '지붕의 왕']],
    ['수인 토끼', '긴 귀', '풀', '들', '무리', '조금', '온화', '도망·약초', ['수인 토끼', '빠른 발', '들판의 왕']],
    ['수인 뱀', '비늘과 혀', '고기', '늪', '홀로', '조금', '습함', '독·유연', ['수인 뱀', '혀의 주인', '늪의 왕']],
    ['수인 새', '날개 팔', '잡식', '절벽', '무리', '많음', '바람', '활공·눈', ['수인 새', '하늘 눈', '절벽의 왕']],
    ['용인', '비늘과 뿔', '고기', '용의 둥지', '홀로', '많음', '건조', '숨결·비늘', ['용인', '비늘 기사', '용의 후계']],
    ['정령인', '원소 몸', '없음', '원소계', '홀로', '많음', '원소', '원소·마법', ['정령인', '원소 군주', '정령 왕']],
    ['심연의 것', '형체 없음', '없음', '해구', '홀로', '없음', '추위', '공포·촉수', ['심연의 것', '깊은 눈', '끝의 존재']]
  ].map(function (x, i) {
    return { id: 'mn' + i, n: x[0], body: x[1], diet: x[2], home: x[3], pack: x[4], speech: x[5], climate: x[6], life: x[7], jobs: x[8], art: RACE_ART[i] || 'goblin' };
  });
  window.MONSTER_RACES = R;
  var FIELDS = [
    ['face', '얼굴', ['둥근', '긴', '각진', '짐승', '곤충', '새', '물고기', '가면']],
    ['body', '몸집', ['작음', '보통', '큼', '거대', '가늘', '뚱뚱', '근육', '유연']],
    ['skin', '피부·비늘', ['매끈', '비늘', '털', '껍질', '점액', '돌', '불꽃', '그림자']],
    ['eye', '눈', ['둘', '하나', '셋', '여럿', '붉은', '푸른', '노란', '빛나는']],
    ['horn', '뿔', ['없음', '한 쌍', '외뿔', '굽은', '가지', '수정', '불꽃', '뼈']],
    ['wing', '날개', ['없음', '가죽', '깃', '곤충', '비늘', '그림자', '빛', '작은']],
    ['tail', '꼬리', ['없음', '짧음', '긴', '갈래', '독침', '채찍', '물고기', '불꽃']],
    ['claw', '발톱', ['없음', '짧음', '길고 날카로움', '굽은', '발굽', '물갈퀴', '집게', '손']],
    ['fur', '털·갈기', ['없음', '짧음', '길음', '갈기', '솜털', '비늘', '가시', '이끼']],
    ['pattern', '무늬', ['없음', '줄', '점', '눈 모양', '불꽃', '물결', '별', '상처']],
    ['age', '나이', ['젊음', '중년', '늙음', '아주 늙음', '갓 태어남', '성체', '장로', '영원']],
    ['gender', '성별', ['수컷', '암컷', '중성', '둘 다', '없음', '밝히지 않음']],
    ['voice', '목소리', ['낮음', '높음', '갈라짐', '울림', '속삭임', '짐승 소리', '노래', '없음']],
    ['breath', '숨결', ['없음', '불', '독', '얼음', '번개', '산성', '그림자', '빛']],
    ['teeth', '이빨', ['작음', '송곳', '어금니', '이중', '없음', '부리', '상어', '뾰족']],
    ['ear', '귀', ['사람', '짐승', '긴', '없음', '아가미', '더듬이', '깃', '구멍']],
    ['hand', '손', ['다섯 손가락', '발톱', '집게', '촉수', '없음', '날개 손', '세 손가락', '여러 손']],
    ['posture', '자세', ['선 자세', '숙임', '네 발', '떠 있음', '기어감', '날아다님', '구르기', '엎드림']]
  ];
  window.MONSTER_FIELDS = FIELDS;
  window.MONSTER_EDITOR_COUNT = FIELDS.length + 12; // 사람 편집 12항목 + 몬스터 18항목
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function M() {
    if (!window.G || !G) return null;
    if (!G.monster) G.monster = null;
    return G.monster;
  }
  window.monsterInit = function () { return M(); };
  window.monsterEdit = function (field, value) {
    var m = M(); if (!m) return { ok: false, msg: '몬스터가 아니다' };
    var f = FIELDS.filter(function (x) { return x[0] === field; })[0];
    if (!f) return { ok: false, msg: '그런 항목은 없다' };
    m.look[field] = value;
    return { ok: true, msg: f[1] + '을(를) ' + value + '(으)로 바꿨다' };
  };
  window.monsterReaction = function (place) {
    var m = M(); if (!m) return { ok: true, kind: '사람', mul: 1, text: '사람으로 본다' };
    if (m.n === '용인' || m.n === '거인') return { ok: false, kind: '두려움', mul: 1.5, text: '사람들이 문을 닫고 경비병을 부른다' };
    if (m.n === '고블린' || m.n === '오크') return { ok: false, kind: '경계', mul: 1.3, text: '사람들이 값을 더 부르고 아이를 숨긴다' };
    if (m.n === '언데드' || m.n === '유령') return { ok: false, kind: '공포', mul: 2, text: '사람들이 쫓아내려 한다' };
    return { ok: false, kind: '낯섦', mul: 1.2, text: '사람들이 멀찍이서 본다' };
  };
  window.monsterDay = function () {
    var m = M(); if (!m) return [];
    m.hunger = clamp(m.hunger - (m.diet === '고기' ? 4 : 3), 0, 100);
    m.sleep = clamp(m.sleep - 2, 0, 100);
    if (m.stage === 1 && G.day > 20) { m.stage = 2; return [m.n + '이(가) 성체가 되었다']; }
    if (m.stage === 2 && G.day > 60) { m.stage = 3; return [m.n + '이(가) 장로가 되었다']; }
    return [];
  };
  window.monsterPlayFacts = function () {
    var m = M(); if (!m) return { isMonster: 0, races: R.length, fields: FIELDS.length, editor: 12 + FIELDS.length };
    var rr = R.filter(function (x) { return x.id === m.id; })[0];
    return { isMonster: 1, race: m.n, stage: ['', '유충', '성체', '장로'][m.stage] || '성체', hunger: m.hunger, sleep: m.sleep, look: m.look, races: R.length, fields: FIELDS.length, editor: 12 + FIELDS.length, jobs: rr ? rr.jobs : null };
  };

  /* ── 몬스터 고르기: 종족 60 + 이 세계의 몬스터 160 ─────── */
  function raceArt(r) { return (window.figUrl ? window.figUrl(r.art) : 'img/btl/goblin.png'); }
  function monList() {
    if (!window.MON) return [];
    return Object.keys(MON).map(function (k) { return MON[k]; }).filter(function (m) { return m && !m.hidden && m.name; });
  }
  function blankLook(body) {
    return {
      face: pick(FIELDS[0][2]), body: body || '보통', skin: pick(FIELDS[2][2]), eye: pick(FIELDS[3][2]),
      horn: pick(FIELDS[4][2]), wing: pick(FIELDS[5][2]), tail: pick(FIELDS[6][2]), claw: pick(FIELDS[7][2]),
      fur: pick(FIELDS[8][2]), pattern: pick(FIELDS[9][2]), age: '성체', gender: '밝히지 않음',
      voice: pick(FIELDS[12][2]), breath: pick(FIELDS[13][2]), teeth: pick(FIELDS[14][2]),
      ear: pick(FIELDS[15][2]), hand: pick(FIELDS[16][2]), posture: pick(FIELDS[17][2])
    };
  }
  window.monsterPick = function (id) {
    var r = R.filter(function (x) { return x.id === id; })[0]; if (!r) return { ok: false, msg: '그런 종족이 없다' };
    G.monster = {
      id: r.id, n: r.n, art: r.art, body: r.body, diet: r.diet, home: r.home, pack: r.pack, speech: r.speech, climate: r.climate,
      stage: 2, hunger: 70, sleep: 70, territory: 1, evolution: 0, look: blankLook(r.body)
    };
    G.flags.monster = 1;
    G.race = r.id;
    return { ok: true, msg: r.n + '으로 살아간다 · 먹이 ' + r.diet + ' · 사는 곳 ' + r.home + ' · ' + r.pack + ' · 말 ' + r.speech, race: r };
  };
  /* 이 세계에 실제로 나오는 몬스터로 시작한다 (전투·들판과 같은 붓그림) */
  window.monsterPickMon = function (id) {
    var b = window.MON && MON[id]; if (!b) return { ok: false, msg: '그런 몬스터가 없다' };
    var fam = b.family || '';
    var diet = /언데드|골렘/.test(fam) ? '없음' : /용|마수/.test(fam) ? '고기' : /야수/.test(fam) ? '고기' : '잡식';
    var home = ({ '야수': '숲', '언데드': '무덤', '용': '산', '거인': '산', '고블린': '굴', '마수': '폐허', '오크': '들', '인간': '마을' })[fam] || '들';
    G.monster = {
      id: 'w:' + id, n: b.name, art: b.art || 'goblin', body: b.desc ? String(b.desc).slice(0, 26) : '몸집을 가늠하기 어렵다',
      diet: diet, home: home, pack: /무리/.test(b.group || '') ? '무리' : '홀로',
      speech: fam === '인간' || fam === '오크' || fam === '고블린' ? '조금' : '없음',
      climate: '제 나름', stage: 2, hunger: 70, sleep: 70, territory: 1, evolution: 0, look: blankLook('보통')
    };
    G.flags.monster = 1;
    G.race = 'w:' + id;
    return { ok: true, msg: b.name + '으로 살아간다 · ' + (b.family || '짐승') + ' · ' + b.lv + '단계', mon: b };
  };

  /* 몬스터 모습 한 칸 (그림 + 이름) */
  function pickCard(o, on) {
    return '<button class="mnc' + (on ? ' on' : '') + '" onclick="' + o.act + '">' +
      '<span class="mnfig"><img src="' + o.art + '" alt="" loading="lazy" decoding="async"></span>' +
      '<b>' + esc2(o.name) + '</b><i>' + esc2(o.sub || '') + '</i></button>';
  }
  function esc2(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  VIEWS.monster = function (sc) {
    var m = M();
    if (!window.G || !G) G = freshState('용', 1);
    if (!m) {
      var tab = UI.mnTab || '종족', q = (UI.mnQ || '').trim();
      var races = R.filter(function (r) { return !q || r.n.indexOf(q) >= 0 || r.home.indexOf(q) >= 0; });
      var mons = monList().filter(function (b) { return !q || b.name.indexOf(q) >= 0 || (b.family || '').indexOf(q) >= 0; });
      var h = '<div class="pad" style="padding-bottom:2px"><div class="actline">몬스터로 시작한다</div>' +
        '<h2 style="font-size:20px;color:var(--gold3);margin-top:2px">무엇으로 살아갈까</h2>' +
        '<div class="small">사람과 같은 선택지다. 처음부터 다 고를 수 있고, 고른 몬스터의 붓그림이 들판·전투·캐릭터 창에 그대로 나온다.</div>' +
        '<div class="row mt8" style="gap:6px"><input id="mnq" value="' + esc2(q) + '" placeholder="이름이나 사는 곳으로 찾기" ' +
        'style="flex:1;min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid #5c4433;background:#14100d;color:#f7eddf;font-size:15px" ' +
        'oninput="clearTimeout(window.__mnT);window.__mnT=setTimeout(function(){UI.mnQ=document.getElementById(\'mnq\').value;render()},260)"></div>' +
        '<div class="segrow mt6">' +
        '<button class="pill ' + (tab === '종족' ? 'gold' : '') + '" onclick="UI.mnTab=\'종족\';render()">몬스터 종족 ' + R.length + '</button>' +
        '<button class="pill ' + (tab === '세계' ? 'gold' : '') + '" onclick="UI.mnTab=\'세계\';render()">이 세계의 몬스터 ' + monList().length + '</button>' +
        '</div></div>';
      if (tab === '종족') {
        h += '<div class="pad" style="padding-top:6px"><div class="mngrid">' + races.map(function (r) {
          return pickCard({ art: raceArt(r), name: r.n, sub: r.body + ' · ' + r.home, act: 'A(\'monsterPickNow\',\'' + r.id + '\')' }, false);
        }).join('') + '</div></div>';
      } else {
        h += '<div class="pad" style="padding-top:6px"><div class="small">전투와 들판에 나오는 몬스터 ' + monList().length + '종이다. 이름을 눌러 고른다.</div>' +
          '<div class="mngrid">' + mons.map(function (b) {
            return pickCard({ art: (window.figUrl ? window.figUrl(b.art) : 'img/btl/goblin.png'), name: b.name, sub: (b.family || '짐승') + ' · ' + b.lv + '단계', act: 'A(\'monsterPickMonNow\',\'' + b.id + '\')' }, false);
          }).join('') + '</div></div>';
      }
      if (!races.length && tab === '종족') h += '<div class="pad"><div class="empty">그런 종족이 없다.</div></div>';
      if (!mons.length && tab === '세계') h += '<div class="pad"><div class="empty">그런 몬스터가 없다.</div></div>';
      h += '<div class="pad"><button class="btn ghost wide" onclick="go(\'path\')">사람으로 돌아간다</button></div>';
      sc.innerHTML = h;
      return;
    }
    var F = monsterPlayFacts(), react = monsterReaction();
    var art = window.figUrl ? window.figUrl(m.art) : 'img/btl/goblin.png';
    sc.innerHTML = '<div class="pad" style="padding-bottom:4px"><div class="actline">몬스터로 시작한다</div>' +
      '<h2 style="font-size:20px;color:var(--gold3);margin-top:2px">' + esc2(m.n) + ' · ' + F.stage + '</h2>' +
      '<div class="small">' + esc2(m.body) + '</div></div>' +
      '<div class="mnbig"><img src="' + art + '" alt="" decoding="async"></div>' +
      '<div class="pad"><div class="sechead"><span>이름</span></div>' +
      '<input id="mnname" maxlength="8" value="' + esc2(G.name) + '" style="width:100%;padding:12px;border-radius:10px;border:1px solid #5c4433;background:#120e0b;color:#f7eddf;font-size:18px" ' +
      'onchange="ACT.mnName(this.value)">' +
      '<div class="card mt8"><div class="row between"><b>' + esc2(m.n) + '</b><span class="pill">' + (F.jobs ? F.jobs.length + '가지 일' : '제 몸으로 산다') + '</span></div>' +
      '<div class="small">먹이 ' + esc2(m.diet) + ' · 사는 곳 ' + esc2(m.home) + ' · ' + esc2(m.pack) + ' · 말 ' + esc2(m.speech) + '</div>' +
      '<div class="small">배고픔 ' + Math.round(m.hunger) + ' · 잠 ' + Math.round(m.sleep) + ' · 영역 ' + m.territory + '</div>' +
      '<div class="small">세상의 반응 · ' + react.kind + ' · ' + esc2(react.text) + '</div></div>' +
      '<div class="grid2 mt8"><button class="btn" onclick="UI.v29Browse=0;go(\'monsterlook\')">몸 고치기</button><button class="btn ghost" onclick="ACT.mnAgain()">다른 몬스터</button></div>' +
      '<button class="btn gold wide mt10" onclick="A(\'monsterEnterWorld\')">이 몬스터로 세상에 나간다</button>' +
      '<button class="btn ghost wide mt6" onclick="go(\'path\')">사람으로 돌아간다</button></div>';
  };
  ACT.mnName = function (v) { var s = String(v || '').trim(); if (s) { G.name = s; toast('이름을 ' + s + '(으)로 정했다'); } };
  ACT.monsterPickNow = function (id) { var r = monsterPick(id); toast(r.msg); render(); };
  ACT.monsterPickMonNow = function (id) { var r = monsterPickMon(id); toast(r.msg); render(); };
  ACT.mnAgain = function () { if (G) G.monster = null; UI.mnTab = '종족'; render(); };
  ACT.monsterEditNow = function (f) {
    var m = M(); if (!m) { toast('몬스터가 아니다'); return; }
    var x = FIELDS.filter(function (y) { return y[0] === f; })[0];
    var cur = x[2].indexOf(m.look[f]); var next = x[2][(cur + 1) % x[2].length];
    var r = monsterEdit(f, next); toast(r.msg); render();
  };
  ACT.monsterEnterWorld = function () {
    G.flags.monster = 1;
    if (window.peoplePrefetch) peoplePrefetch();
    G.hp = hpMax(); G.mp = mpMax();
    /* 몬스터는 사람 마을이 아니라 마물 부락에서 눈을 뜬다 */
    var home = (window.MONSTER_HOME) || 'monstertown';
    if (window.REG && REG[home]) G.place = home;
    G.startPost = (REG[home] && REG[home].name) || '뼈울림 굴';
    G.startBgName = G.startBgName || '몬스터';
    try { unlockRegion(home); } catch (e) { }
    if (window.autoSave) autoSave();
    enterStory('mob_01');
  };
})();

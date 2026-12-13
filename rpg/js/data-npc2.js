/* ── 사람의 속마음: 욕구 · 기억 · 판단 · 관계 · 말 · 배움 ─────────
   바깥 인공지능을 부르지 않는다. 손으로 쓴 규칙과 문장 조각만으로
   사람마다 다르게 생각하고 말하고 움직이게 한다. */
(function () {
  var NEEDS = ['배고픔', '잠', '돈', '안전', '명예', '사랑', '복수', '신앙'];
  var NEED_TXT = {
    배고픔: '먹을 것', 잠: '잠', 돈: '돈', 안전: '안전', 명예: '이름', 사랑: '정', 복수: '앙갚음', 신앙: '신'
  };
  var BOND_KEY = '나';

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function chance(p) { return Math.random() < p; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function nowDay() { return (G && G.day) || 1; }
  /* 이름 끝소리에 맞춰 조사를 붙인다 */
  window.josa = function (name, kind) {
    name = String(name || '');
    var last = name.charAt(name.length - 1);
    var c = name.charCodeAt(name.length - 1) - 0xAC00;
    var final = c >= 0 && c < 11172 ? c % 28 : 0;
    /* 끝이 숫자면 읽는 소리로 받침을 정한다: 0·1·3·6·7·8은 받침이 있고 2·4·5·9는 없다 */
    if (!(c >= 0 && c < 11172) && /[0-9]/.test(last)) final = '013678'.indexOf(last) >= 0 ? 1 : 0;
    else if (!(c >= 0 && c < 11172) && /[A-Za-z]/.test(last)) final = 1;
    if (kind === '와') return name + (final ? '과' : '와');
    if (kind === '이') return name + (final ? '이' : '가');
    if (kind === '은') return name + (final ? '은' : '는');
    if (kind === '을') return name + (final ? '을' : '를');
    if (kind === '으로') return name + (final && final !== 8 ? '으로' : '로');
    return name;
  };

  /* ── 마음 만들기 ───────────────────────────── */
  window.mindInit = function (n) {
    if (!n) return null;
    if (n.mind) { if (!n.mind.bonds) n.mind.bonds = {}; return n.mind; }
    var t = n.traits || {};
    var m = {
      needs: {
        배고픔: 15 + rnd(45), 잠: 10 + rnd(40), 돈: clamp(70 - (n.gold || 0) / 5, 5, 95),
        안전: 15 + rnd(35), 명예: 25 + rnd(45), 사랑: 15 + rnd(50), 복수: 0, 신앙: 25 + rnd(45)
      },
      values: {
        충직: (t.인정 === '인정이 많다' ? 70 : 42) + (t.명예 === '명예를 중히 여긴다' ? 15 : 0),
        야심: (t.명예 === '명예를 중히 여긴다' ? 70 : 40) + (t.욕심 === '욕심이 많다' ? 12 : 0),
        탐욕: t.욕심 === '욕심이 많다' ? 80 : 34,
        자비: t.인정 === '인정이 많다' ? 80 : 40,
        복수심: (t.인정 === '냉정하다' ? 66 : 34) + (t.고집 === '고집이 세다' ? 10 : 0),
        신앙: 25 + rnd(55),
        겁: t.겁 === '겁이 많다' ? 80 : 30
      },
      bonds: {}, mem: [], learned: {}, intent: null, said: {},
      lastLines: [], lineCount: 0, goalDay: '', goalSeason: '', goalLife: n.goal || '',
      cheat: 0
    };
    n.mind = m;
    if (n.mem && n.mem.length) n.mem.slice(-4).forEach(function (e) {
      if (e.what.indexOf('모욕') >= 0) m.bonds[BOND_KEY] = { aff: -25, debt: 0 };
    });
    if (!m.bonds[BOND_KEY]) m.bonds[BOND_KEY] = { aff: 0, debt: 0 };
    n.mind.goalLife = n.goal || mindGoal(n);
    return m;
  };

  function mindGoal(n) {
    var m = n.mind || mindInit(n);
    if (n.debt > 60) return '빚을 갚는다';
    if (m.values.야심 > 65) return '이름을 세운다';
    if (m.values.탐욕 > 65) return '재산을 모은다';
    if (m.values.신앙 > 65) return '신전에 드린다';
    if (n.age < 25) return '짝을 찾는다';
    return '조용히 산다';
  }

  /* ── 욕구의 숫자 ───────────────────────────── */
  window.npcNeeds = function (n) {
    var m = mindInit(n); return m.needs;
  };
  window.npcNeedTop = function (n) {
    var m = mindInit(n), best = '배고픔', bv = -1;
    NEEDS.forEach(function (k) { if (m.needs[k] > bv) { bv = m.needs[k]; best = k; } });
    return { need: best, value: Math.round(bv) };
  };
  function needUp(n, h) {
    var m = mindInit(n), nd = m.needs;
    var awake = !(G.hour >= 22 || G.hour < 6);
    nd.배고픔 = clamp(nd.배고픔 + h * (awake ? 2.2 : 0.8), 0, 100);
    nd.잠 = clamp(nd.잠 + h * (awake ? 2.4 : 4.5), 0, 100);
    // 돈: 빚과 지갑
    if ((n.debt || 0) > (n.gold || 0)) nd.돈 = clamp(nd.돈 + h * 1.6, 0, 100);
    else if ((n.gold || 0) > 220) nd.돈 = clamp(nd.돈 - h * 2, 0, 100);
    // 안전: 밤·범죄·전쟁
    var danger = (G.hour >= 20 || G.hour < 6 ? 0.8 : 0) + (G.crime && G.crime.heat > 3 ? 1 : 0);
    if (G.war && G.war.on) danger += 1;
    nd.안전 = clamp(nd.안전 + h * (danger + m.values.겁 / 100), 0, 100);
    // 명예: 단계가 낮고 야심이 크면 쌓인다
    var tier = n.tier || 1;
    nd.명예 = clamp(nd.명예 + h * (m.values.야심 > 60 && tier < 3 ? 0.9 : -0.2), 0, 100);
    // 사랑: 짝이 없으면
    var lover = false;
    for (var b in m.bonds) if (b !== BOND_KEY && m.bonds[b].love) lover = true;
    nd.사랑 = clamp(nd.사랑 + h * (lover ? -2 : 0.5), 0, 100);
    // 복수: 원한의 합
    var grudge = 0;
    for (var k in m.bonds) if (m.bonds[k].aff < -25) grudge += (-m.bonds[k].aff);
    nd.복수 = clamp(grudge / 4, 0, 100);
    // 신앙
    nd.신앙 = clamp(nd.신앙 + h * 0.35, 0, 100);
  }

  /* ── 기억과 인연 ───────────────────────────── */
  window.npcRemember = function (n, kind, who, text, weight) {
    var m = mindInit(n); if (!m) return;
    weight = weight || 1;
    m.mem.push({ day: nowDay(), kind: kind, who: who || '', text: text || '', w: weight });
    if (m.mem.length > 30) m.mem.shift();
    var key = who || BOND_KEY;
    if (!m.bonds[key]) m.bonds[key] = { aff: 0, debt: 0 };
    var b = m.bonds[key];
    if (kind === '도움') b.aff = clamp(b.aff + 12 * weight, -100, 100);
    else if (kind === '선물') b.aff = clamp(b.aff + 10 * weight, -100, 100);
    else if (kind === '모욕') b.aff = clamp(b.aff - 22 * weight, -100, 100);
    else if (kind === '배신') b.aff = clamp(b.aff - 35 * weight, -100, 100);
    else if (kind === '거래') b.aff = clamp(b.aff + 2 * weight, -100, 100);
    else if (kind === '사랑') { b.aff = clamp(b.aff + 16 * weight, -100, 100); b.love = 1; }
    else if (kind === '빚') { b.debt = (b.debt || 0) + (weight || 10); b.aff = clamp(b.aff - 6, -100, 100); }
    if (kind === '모욕' || kind === '배신') b.grudge = (b.grudge || 0) + weight;
  };
  window.npcAff = function (n, who) {
    var m = mindInit(n), b = m.bonds[who || BOND_KEY];
    return b ? b.aff : 0;
  };
  window.npcForget = function (n, days) {
    var m = mindInit(n), keep = [];
    m.mem.forEach(function (e) {
      e.w *= 0.94;
      if (e.w < 0.12) return;            // 잊는다
      keep.push(e);
    });
    m.mem = keep;
    // 인연도 조금씩 옅어진다
    for (var k in m.bonds) {
      var b = m.bonds[k];
      if (b.aff > 0) b.aff = Math.max(0, b.aff - 0.25);
      else if (b.aff < 0) b.aff = Math.min(0, b.aff + 0.12);
    }
  };

  /* ── 판단: 성격·가치관·능력·관계로 갈린다 ───── */
  window.npcDecide = function (n, situation) {
    var m = mindInit(n), nd = m.needs, v = m.values, s = n.stat || {};
    var sit = situation || '평소';
    var best = null, bv = -1, why = '';
    function score(k, w) { var sc = nd[k] * (w || 1); if (sc > bv) { bv = sc; best = k; } }
    if (sit === '습격' || sit === '전쟁') {
      // 겁 많은 자는 도망, 충직한 자는 남고, 야심가는 공을 가로챈다
      if (v.겁 > 60) { m.intent = { act: '도망친다', need: '안전', why: '겁이 나서' }; }
      else if (v.충직 > 65) { m.intent = { act: '끝까지 남는다', need: '명예', why: '맡은 자리를 버릴 수 없어서' }; }
      else if (v.야심 > 65) { m.intent = { act: '공을 가로챈다', need: '명예', why: '이 기회에 이름을 올리려고' }; }
      else if (v.탐욕 > 65) { m.intent = { act: '뇌물을 받는다', need: '돈', why: '어차피 질 싸움이라며' }; }
      else { m.intent = { act: '집을 지킨다', need: '안전', why: '가족이 안에 있어서' }; }
      return m.intent;
    }
    if (sit === '거래' && (s.지혜 || 0) <= 4 && chance(0.35)) {
      m.intent = { act: '값을 깎아 준다', need: '돈', why: '셈이 어두워서' };
      return m.intent;
    }
    if (sit === '소문') {
      if ((s.지혜 || 0) >= 14) { m.intent = { act: '소문의 출처를 캔다', need: '안전', why: '앞뒤가 안 맞아서' }; return m.intent; }
      if (v.겁 > 60) { m.intent = { act: '숨는다', need: '안전', why: '무서워서' }; return m.intent; }
    }
    // 가장 급한 욕구에서 행동을 고른다
    NEEDS.forEach(function (k) { score(k, 1); });
    var top = best;
    if (top === '배고픔') {
      if ((n.gold || 0) >= 3) m.intent = { act: '먹을 것을 산다', need: top, why: '배가 고파서' };
      else if (v.탐욕 > 55 || v.겁 < 45) m.intent = { act: '남의 밭에서 훔친다', need: top, why: '돈이 없어서' };
      else m.intent = { act: '물만 마시고 견딘다', need: top, why: '체면 때문에' };
    } else if (top === '잠') {
      m.intent = { act: '잠자리에 든다', need: top, why: '눈꺼풀이 무거워서' };
    } else if (top === '돈') {
      if (v.야심 > 60) m.intent = { act: '큰일을 찾아 나선다', need: top, why: '한몫 잡으려고' };
      else if (v.탐욕 > 60 && (s.지혜 || 0) < 10) m.intent = { act: '요행을 노린다', need: top, why: '쉬운 돈을 바라서' };
      else m.intent = { act: '품삯을 받고 일한다', need: top, why: '먹고살아야 해서' };
    } else if (top === '안전') {
      if (v.겁 > 60) m.intent = { act: '집 안으로 숨는다', need: top, why: '무서워서' };
      else if (v.충직 > 60) m.intent = { act: '경비를 부른다', need: top, why: '이웃을 지켜야 해서' };
      else m.intent = { act: '주변을 살핀다', need: top, why: '이상한 기운이 돌아서' };
    } else if (top === '명예') {
      m.intent = { act: '공을 세울 일을 찾는다', need: top, why: '이름을 남기려고' };
    } else if (top === '사랑') {
      m.intent = { act: '마음에 둔 사람을 찾아간다', need: top, why: '혼자 있기 싫어서' };
    } else if (top === '복수') {
      if (v.복수심 > 55 && (s.지혜 || 0) < 12) m.intent = { act: '원수를 찾아간다', need: top, why: '가슴이 막혀서' };
      else m.intent = { act: '때를 기다린다', need: top, why: '지금 나서면 손해라서' };
    } else {
      m.intent = { act: '신전에 간다', need: top, why: '마음이 무거워서' };
    }
    return m.intent;
  };

  /* ── 하루와 계절: 시간대별 자리, 일과가 달라진다 ── */
  window.npcSchedule = function (n, hour, season, weather) {
    var m = mindInit(n), h = hour == null ? G.hour : hour;
    var st = season || G.season, w = weather || G.weather;
    var place = '';
    if (h < 5) place = '집';
    else if (h < 7) place = (n.job === '제빵사' || n.job === '주점 주인') ? '부엌' : '집 앞';
    else if (h < 12) place = '일터';
    else if (h < 13) place = '식당';
    else if (h < 18) place = '일터';
    else if (h < 20) place = '장터';
    else if (h < 23) place = '주점';
    else place = '집';
    // 계절: 겨울엔 실내, 여름엔 밭과 부두, 가을엔 창고
    if (st === '겨울' && (place === '일터' || place === '장터')) place = w === '눈' ? '집' : '작업장';
    if (st === '여름' && place === '일터' && (n.job === '농부' || n.job === '어부')) place = n.job === '어부' ? '부두' : '밭';
    if (st === '가을' && place === '일터' && n.job === '농부') place = '창고';
    // 축제(30일째)와 전쟁
    if (G.day % 30 === 0 && h >= 10 && h < 22) place = '축제 거리';
    if (G.war && G.war.on && (n.job === '경비병' || n.job === '경비대장') && h >= 6 && h < 20) place = '성문';
    if (w === '비' || w === '눈') { if (place === '장터') place = '주점'; }
    m.place = place;
    return place;
  };
  window.npcWhere = function (n) { return mindInit(n).place || npcPlace(n); };

  /* ── 손으로 쓴 말 조각 ─────────────────────── */
  var SAY = {
    greetMorning: ['이른데 벌써 나왔소.', '아침 공기가 차오.', '해 뜨기 전에 일이 많소.', '밤새 잠은 잤소?', '아침 장은 아직 조용하오.'],
    greetNoon: ['해가 한가운데 있소.', '점심은 먹었소?', '볕이 따갑소.', '낮일은 끝이 없구려.', '잠깐 앉았다 가시오.'],
    greetEve: ['하루가 저물어 가오.', '해가 넘어가니 시원하오.', '이제 집으로 돌아갈 때요.', '저녁 냄새가 나는군.'],
    greetNight: ['밤에 무슨 일이오?', '이 시간에 다니면 위험하오.', '등불이 흔들리오.', '밤길은 조심하시오.', '낮에 못 한 이야기가 있소?'],
    weather: { '비': ['비가 와서 일이 꼬이오.', '빗물에 길이 무르오.', '우산은 챙겼소?'], '눈': ['눈이 와서 손이 시리오.', '발자국이 남으니 숨을 데가 없소.', '눈길은 미끄러우니 조심하오.'], '안개': ['안개가 짙어 앞이 안 보이오.', '안개 속에서 누가 지나갔소.'], '바람': ['바람이 문을 두드리오.', '바람에 불씨가 날리오.'], '흐림': ['하늘이 무겁소.', '비가 올 것 같소.'] },
    season: { '봄': ['봄바람에 마음이 들뜨오.', '씨 뿌릴 때가 되었소.'], '여름': ['여름 해는 길고 일은 많소.', '땀이 눈에 들어오.', '밭이 목말라 하오.'], '가을': ['거둘 것이 많아 손이 모자라오.', '가을 밤은 찹니다.'], '겨울': ['겨울은 길고 양식은 적소.', '불 앞에만 앉아 있고 싶소.'] },
    moodHigh: ['그래도 오늘은 기분이 좋소.', '웃을 일이 있어 다행이오.', '오늘은 일이 손에 잡히오.'], moodMid: ['그럭저럭 지나가오.', '별일 없으면 좋은 거지.', '하루가 또 갔소.'], moodLow: ['요즘은 숨이 막히오.', '말해 봐야 뭐 하겠소.', '가슴에 돌덩이가 있소.'], moodBad: ['더는 못 견디겠소.', '제발 좀 내버려 두시오.'],
    need: {
      배고픔: ['배가 고파 손이 떨리오.', '오늘은 아직 아무것도 못 먹었소.', '먹을 것부터 구해야 하오.'],
      잠: ['눈이 자꾸 감기오.', '어젯밤에 한숨도 못 잤소.', '잠깐만 눈을 붙이고 싶소.'],
      돈: ['지갑이 비었소.', '빚쟁이가 또 왔소.', '이번 달 셈이 안 맞소.'],
      안전: ['요즘 밤길이 무섭소.', '도적이 늘었다 하오.', '문을 두 번 잠그게 되오.'],
      명예: ['사람들이 내 이름을 모르오.', '한 번쯤 이름을 남기고 싶소.', '이대로 늙기엔 아쉽소.'],
      사랑: ['혼자 있는 밤이 길오.', '누구 하나 마음을 알아줬으면.', '그 사람은 나를 보지 않소.'],
      복수: ['잊을 수가 없소.', '그 일은 아직 끝나지 않았소.', '언젠가 셈을 하겠소.'],
      신앙: ['신전에 가서 무릎을 꿇어야겠소.', '요즘 기도가 짧아졌소.', '신이 나를 버린 것 같소.']
    },
    bondWarm: ['당신 덕에 며칠을 건넜소.', '당신 이야기가 나오면 나는 좋게 말하오.', '우리 사이에 말이 필요하오?'],
    bondCold: ['뭐 볼일이오.', '당신과는 할 말이 없소.', '지난일은 잊지 않았소.'],
    bondGrudge: ['당신이 한 일을 기억하오.', '여기서 얼굴을 보니 좋지 않군.', '값을 치를 때가 올 것이오.'],
    bondLove: ['당신이 오면 하루가 짧아지오.', '이렇게 만나니 좋소.', '손을 잡아도 되겠소?'],
    quirk: ['말끝을 흐리며 ', '손을 비비며 ', '한숨을 쉬며 ', '눈을 피하며 ', '목소리를 낮추며 '],
    wisdomLow: ['내가 알기로는 다 그렇다오.', '어려운 말은 모르겠고.', '남들이 그렇다니 그런 거지.', '고개만 끄덕이면 되는 일이오.'],
    wisdomHigh: ['앞뒤를 따져 봐야 하오.', '그 말에는 숨은 셈이 있소.', '사람 마음은 값보다 먼저 움직이오.', '급하면 손해를 보오.'],
    job: {
      '농부': ['흙이 마르면 곡식이 작아지오.', '거둔 것의 절반은 바쳐야 하오.'],
      '대장장이': ['쇠는 두드릴수록 말을 듣소.', '불을 꺼뜨리면 하루가 날아가오.'],
      '상인': ['싼 곳에서 사서 먼 곳에 팔아야 하오.', '셈이 맞아야 사람도 남소.'],
      '주점 주인': ['술은 사람 이야기를 싣고 오오.', '빚을 술로 갚는 사람도 있소.'],
      '사제': ['사람들은 신보다 먼저 이웃에게 기도하오.', '향을 피우면 마음이 조금 가벼워지오.'],
      '경비병': ['요즘 순찰이 길어졌소.', '성문을 지나려면 이름을 대야 하오.'],
      '어부': ['바다가 화를 내면 배를 내지 않소.', '물때를 놓치면 하루를 버리오.'],
      '약초꾼': ['약초는 아는 사람만 캐야 하오.', '밤에 캐면 값이 더 나가오.']
    },
    rumored: ['요즘 들리는 말이 있는데, ', '어제 주점에서 들은 이야기인데, ', '길에서 들은 말인데, '],
    war: ['전쟁이 나면 장정이 먼저 끌려가오.', '국경에서 연기가 보인다 하오.'],
    festival: ['오늘은 축제라 술이 먼저 팔리오.', '축제 날에는 체면을 잊어도 되오.'],
    cheatLine: ['값은 내가 정하오.', '이 물건은 아무도 안 갖고 있어.', '이건 특별히 아껴 둔 거요.'],
    eventWin: ['오늘은 내가 이겼소.', '이제야 숨을 쉬겠소.'],
    eventLose: ['지는 날은 길게 느껴지오.', '다음엔 다르겠지.']
  };

  function greetFor(h) {
    if (h < 10) return pick(SAY.greetMorning);
    if (h < 17) return pick(SAY.greetNoon);
    if (h < 21) return pick(SAY.greetEve);
    return pick(SAY.greetNight);
  }
  function weatherLine() { var a = SAY.weather[G.weather]; return a ? pick(a) : ''; }
  function seasonLine() { var a = SAY.season[G.season]; return a ? pick(a) : ''; }
  function wiseLine(n) {
    var w = (n.stat && n.stat.지혜) || 0;
    if (w <= 5) return pick(SAY.wisdomLow);
    if (w >= 14) return pick(SAY.wisdomHigh);
    return '';
  }

  /* ── 대사 만들기: 조각을 겹쳐 새 문장을 만든다 ── */
  window.npcTalkDeep = function (id) {
    if (!window.livingInit && !G.live) return { ok: false, msg: '사람을 찾지 못했다' };
    livingInit();
    var n = G.live.npc[id];
    if (!n) return { ok: false, msg: '사람을 찾지 못했다' };
    var m = mindInit(n), h = G.hour, aff = npcAff(n, BOND_KEY);
    G.live.talked = (G.live.talked || 0) + 1;
    n.seen = (n.seen || 0) + 1;
    var place = npcPlace(n), top = npcNeedTop(n);
    var parts = [];
    parts.push(greetFor(h));
    // 관계에 따른 태도
    if (aff <= -35) parts.push(pick(SAY.bondGrudge));
    else if (aff < -10) parts.push(pick(SAY.bondCold));
    else if (aff >= 60) parts.push(pick(SAY.bondLove));
    else if (aff >= 25) parts.push(pick(SAY.bondWarm));
    // 지금 하는 일
    if (place !== '집') parts.push('지금은 ' + place + '에 있소.');
    if (m.intent && m.intent.act && chance(.6)) parts.push(m.intent.act + ' 중이오.');
    // 가장 급한 욕구
    if (top.value >= 55 && SAY.need[top.need]) parts.push(pick(SAY.need[top.need]));
    // 성격·지혜
    var wl = wiseLine(n); if (wl && chance(.55)) parts.push(wl);
    // 최근 기억
    if (m.mem.length) {
      var recent = m.mem[m.mem.length - 1];
      if (recent.who === BOND_KEY && chance(.5)) {
        if (recent.kind === '도움' || recent.kind === '선물') parts.push('전에 ' + recent.text + ' 고맙게 여기고 있소.');
        else if (recent.kind === '모욕') parts.push('전에 ' + recent.text + ' 그 일은 아직 마음에 있소.');
      }
    }
    // 소문
    var rh = G.live.rumHeard || [];
    if (rh.length && chance(.4)) parts.push(pick(SAY.rumored) + rh[rh.length - 1].text + '.');
    // 계절·날씨·축제·전쟁
    if (G.day % 30 === 0 && chance(.6)) parts.push(pick(SAY.festival));
    else if (G.war && G.war.on && chance(.4)) parts.push(pick(SAY.war));
    else if (chance(.5)) parts.push(weatherLine() || seasonLine());
    // 직업 한마디
    var jl = SAY.job[n.job]; if (jl && chance(.35)) parts.push(pick(jl));
    // 기분
    if (n.mood > 70) parts.push(pick(SAY.moodHigh));
    else if (n.mood > 45) { if (chance(.4)) parts.push(pick(SAY.moodMid)); }
    else if (n.mood > 25) parts.push(pick(SAY.moodLow));
    else parts.push(pick(SAY.moodBad));
    // 낮은 지혜의 헛소리
    if ((n.stat.지혜 || 0) <= 3 && chance(.3)) parts.push('내가 알기로는 ' + pick(['달이 가까워지면 값이 오른다', '소금을 먹으면 화를 안 낸다', '북쪽 길은 원래 없다', '귀족은 밤에만 움직인다']) + '.');
    // 같은 말 세 번 금지
    var text = parts.filter(Boolean).join(' ');
    var tries = 0;
    while (tries < 6 && (m.lastLines.indexOf(text) >= 0 || sameOpening(m, text))) {
      parts[0] = greetFor((h + 3 + rnd(6)) % 24);
      parts.push(chance(.5) ? pick(SAY.moodMid) : wiseLine(n));
      text = parts.filter(Boolean).join(' ');
      tries++;
    }
    // 그래도 겹치면 새 문장을 하나 더 붙인다
    if (m.lastLines.indexOf(text) >= 0) {
      text += ' ' + pick(['그 이야기는 여기까지만 하지.', '하여튼 그렇소.', '자네는 어떻게 보오?', '이만 가 봐야겠소.']);
    }
    m.lastLines.push(text); if (m.lastLines.length > 4) m.lastLines.shift();
    m.lineCount++;
    n.lastLine = text;
    npcRemember(n, '대화', BOND_KEY, '나와 이야기했다', 0.3);
    n.mood = clamp(n.mood + 2, 5, 95);
    return { ok: true, npc: n, text: text, place: place, need: top, aff: Math.round(aff) };
  };
  function sameOpening(m, text) {
    var head = text.split(' ').slice(0, 2).join(' ');
    var cnt = 0;
    m.lastLines.forEach(function (l) { if (l.indexOf(head) === 0) cnt++; });
    return cnt >= 2;
  }

  /* ── 모욕·도움·선물: 기억이 거래를 바꾼다 ──── */
  window.npcInsult = function (id) {
    livingInit();
    var n = G.live.npc[id]; if (!n) return { ok: false, msg: '사람을 찾지 못했다' };
    var m = mindInit(n);
    npcRemember(n, '모욕', BOND_KEY, '나에게 모욕을 당했다', 1);
    n.mood = clamp(n.mood - 18, 5, 95);
    m.needs.복수 = clamp(m.needs.복수 + 25, 0, 100);
    var r = pick(['당신… 지금 뭐라고 했소?', '이 자리에서 그런 말을 하다니.', '좋소. 잊지 않겠소.', '나를 우습게 보는군.']);
    return { ok: true, msg: n.name + '의 얼굴이 굳었다. “' + r + '”', aff: Math.round(npcAff(n, BOND_KEY)) };
  };
  window.npcHelp = function (id) {
    livingInit();
    var n = G.live.npc[id]; if (!n) return { ok: false, msg: '사람을 찾지 못했다' };
    var m = mindInit(n);
    npcRemember(n, '도움', BOND_KEY, '나에게 도움을 받았다', 1.2);
    n.mood = clamp(n.mood + 14, 5, 95);
    m.needs.복수 = clamp(m.needs.복수 - 10, 0, 100);
    return { ok: true, msg: josa(n.name,'이') + ' 고개를 숙였다. “이 은혜는 잊지 않겠소.”', aff: Math.round(npcAff(n, BOND_KEY)) };
  };
  window.npcTradeCheck = function (n) {
    var aff = npcAff(n, BOND_KEY);
    if (aff <= -30) return { ok: false, msg: josa(n.name,'이') + ' 손을 저었다. “당신에게는 팔 것이 없소.”', reason: '원한' };
    if ((n.mind && n.mind.bonds[BOND_KEY] && n.mind.bonds[BOND_KEY].debt || 0) > 20 && chance(.5)) {
      return { ok: false, msg: n.name + '이(가) 말했다. “빚부터 갚고 이야기하시오.”', reason: '빚' };
    }
    var mult = 1;
    if (aff < 0) mult += 0.25;
    if (aff > 40) mult -= 0.1;
    if ((n.stat.지혜 || 0) <= 4) mult -= 0.08;
    if ((n.stat.지혜 || 0) >= 14) mult += 0.08;
    return { ok: true, mult: Math.max(0.7, mult), aff: Math.round(aff) };
  };

  /* ── 배움: 소문·경험을 행동에 반영 ─────────── */
  var LEARN = [
    ['밀렵', '밀렵위험', '밀렵이 위험하다'], ['사냥', '사냥위험', '사냥이 위험하다'],
    ['전쟁', '전쟁두려움', '전쟁이 난다'], ['세금', '세금불만', '세금이 오른다'],
    ['역병', '역병두려움', '역병이 돈다'], ['도적', '도적두려움', '도적이 든다']
  ];
  window.npcLearnFromText = function (n, text) {
    var m = mindInit(n); if (!m) return [];
    var got = [];
    LEARN.forEach(function (L) {
      if (text.indexOf(L[0]) >= 0 && !m.learned[L[1]]) { m.learned[L[1]] = 1; got.push(L[2]); }
    });
    return got;
  };
  window.npcActAfterLearn = function (n) {
    var m = mindInit(n);
    if (m.learned.밀렵위험 && n.act && n.act.indexOf('밀렵') >= 0) {
      n.act = '밭일을 하며 때를 기다린다';
      return josa(n.name,'이') + ' 밀렵이 위험하다는 말을 듣고 발길을 돌렸다';
    }
    if (m.learned.도적두려움 && m.intent && m.intent.act.indexOf('나선다') >= 0) {
      m.intent = { act: '집 안을 살핀다', need: '안전', why: '도적이 든다 해서' };
      return josa(n.name,'이') + ' 문을 걸어 잠갔다';
    }
    return '';
  };

  /* ── 사람 사이의 일: 접속 중에만 일어난다 ───── */
  var PAIR_EVENTS = [
    { kind: '다툼', line: function (a, b) { return josa(a,'와') + ' ' + josa(b,'이') + ' 장터에서 말다툼을 벌였다'; }, aff: -18 },
    { kind: '도움', line: function (a, b) { return josa(a,'이') + ' ' + b + '의 짐을 대신 날랐다'; }, aff: 14 },
    { kind: '술자리', line: function (a, b) { return josa(a,'와') + ' ' + josa(b,'이') + ' 주점에서 술잔을 나눴다'; }, aff: 8 },
    { kind: '고백', line: function (a, b) { return josa(a,'이') + ' ' + b + '에게 마음을 고백했다'; }, aff: 22 },
    { kind: '배신', line: function (a, b) { return josa(a,'이') + ' ' + b + '의 셈을 가로챘다'; }, aff: -30 },
    { kind: '거래', line: function (a, b) { return josa(a,'와') + ' ' + josa(b,'이') + ' 물건 값을 흥정했다'; }, aff: 4 },
    { kind: '시기', line: function (a, b) { return josa(a,'이') + ' ' + b + '의 성공을 곱게 보지 않았다'; }, aff: -10 }
  ];
  function pairEvent(list, lines) {
    if (list.length < 2) return;
    var a = pick(list), b = pick(list);
    if (a.id === b.id) return;
    var ev = pick(PAIR_EVENTS);
    // 성격이 사건을 고른다: 겁 많은 자는 다툼을 피하고, 야심가는 배신을 저지른다
    if (a.mind.values.겁 > 65 && ev.kind === '다툼') ev = PAIR_EVENTS[1];
    if (a.mind.values.야심 > 70 && chance(.4)) ev = PAIR_EVENTS[4];
    var ma = mindInit(a), mb = mindInit(b);
    npcRemember(a, ev.aff > 0 ? '도움' : '모욕', b.id, ev.kind, 1);
    npcRemember(b, ev.aff > 0 ? '도움' : '모욕', a.id, ev.kind, 1);
    if (!ma.bonds[b.id]) ma.bonds[b.id] = { aff: 0, debt: 0 };
    if (!mb.bonds[a.id]) mb.bonds[a.id] = { aff: 0, debt: 0 };
    ma.bonds[b.id].aff = clamp(ma.bonds[b.id].aff + ev.aff, -100, 100);
    mb.bonds[a.id].aff = clamp(mb.bonds[a.id].aff + ev.aff, -100, 100);
    if (ev.kind === '고백' && chance(.4)) { ma.bonds[b.id].love = 1; mb.bonds[a.id].love = chance(.6) ? 1 : 0; }
    if (ev.kind === '배신' && chance(.5)) { b.gold = (b.gold || 0) - 10; a.gold = (a.gold || 0) + 10; }
    var line = ev.line(a.name, b.name) + ' · ' + a.name + '의 마음 ' + (ev.aff > 0 ? '조금 풀렸다' : '조금 굳었다');
    lines.push(line);
  }
  window.npcPairEventNow = function () { // 시험용
    var lines = []; var here = npcsIn(G.place); pairEvent(here, lines); return lines[0] || '';
  };

  /* ── 한 시간: 보이는 사람만 자세히 ─────────── */
  window.npcAiTick = function (h) {
    if (!G || !G.live) return [];
    livingInit();
    h = h || 1;
    var here = npcsIn(G.place), lines = [];
    here.slice(0, 40).forEach(function (n) {
      var m = mindInit(n);
      needUp(n, h);
      if (chance(.45)) npcDecide(n);
      m.place = npcSchedule(n);
      if (G.hour % 6 === 0) NPC_AMBIENT(n, lines);
    });
    if (here.length >= 2 && chance(.3)) pairEvent(here, lines);
    // 소문을 들으면 배운다
    var rh = (G.live.rumHeard || []);
    if (rh.length && chance(.5)) {
      var n2 = pick(here); if (n2) {
        npcLearnFromText(n2, rh[rh.length - 1].text);
        var l2 = npcActAfterLearn(n2); if (l2) lines.push(l2);
      }
    }
    if (lines.length) {
      G.live.ambient = (G.live.ambient || []).concat(lines).slice(-30);
      G.live.lastLines = lines;
    }
    return lines;
  };
  function NPC_AMBIENT(n, lines) {
    var m = mindInit(n), a = m.intent ? m.intent.act : '';
    if (!a) return;
    var forms = [
      josa(n.name,'이') + ' ' + a + '.',
      josa(n.name,'은') + ' ' + a + '가며 혼잣말을 했다.',
      n.name + '의 하루가 ' + a + '(으)로 흘러간다.'
    ];
    if (chance(.5)) lines.push(pick(forms));
  }

  /* ── 하루: 기억이 흐려지고 목표를 다시 세운다 ── */
  window.npcAiDay = function () {
    if (!G || !G.live) return [];
    livingInit();
    var lines = [], here = {};
    npcsIn(G.place).forEach(function (n) { here[n.id] = 1; });
    for (var id in G.live.npc) {
      var n = G.live.npc[id]; if (n.gone) continue;
      var m = mindInit(n);
      npcForget(n, 1);
      needUp(n, 8);
      // 하루 목표
      m.goalDay = pick(['돈 열 닢 벌기', '장에 나가기', '빚쟁이 피하기', '이웃 돕기', '술 한 잔', '신전 들르기', '아이 돌보기', '일찍 자기']);
      if (G.day % 30 === 1) m.goalSeason = pick(['겨울 양식 모으기', '집수리', '혼사 준비', '빚 청산', '가게 단장', '먼 길 떠나기']);
      if (!here[id]) {
        // 보이지 않는 사람은 요약만: 지갑과 기분, 배움만
        n.mood = clamp(n.mood + (chance(.5) ? 1 : -1), 5, 95);
        continue;
      }
      npcDecide(n);
      var top = npcNeedTop(n);
      if (m.intent && chance(.22) && lines.length < 8) lines.push(josa(n.name,'이') + ' ' + m.intent.act + '.');
      if (top.value > 85 && chance(.35)) {
        if (top.need === '배고픔') { n.health = clamp((n.health || 60) - 2, 5, 100); lines.push(josa(n.name,'이') + ' 굶주려 얼굴이 상했다'); }
        else if (top.need === '안전') { n.mood = clamp(n.mood - 4, 5, 95); }
        else if (top.need === '돈') { n.debt = (n.debt || 0) + 2; }
      }
      if (m.intent && m.intent.act.indexOf('훔친다') >= 0 && chance(.2)) {
        n.gold += 3; n.mood = clamp(n.mood - 3, 5, 95);
        lines.push(josa(n.name,'이') + ' 남의 밭에서 곡식을 훔쳤다');
      }
      // 배운 것 반영
      var la = npcActAfterLearn(n); if (la) lines.push(la);
      // 목표를 이루면 새 목표
      if (n.debt <= 0 && m.goalLife === '빚을 갚는다') { m.goalLife = mindGoal(n); lines.push(josa(n.name,'이') + ' 빚을 다 갚고 새 목표를 세웠다'); }
    }
    // 마을 밖 소문이 사람을 거쳐 퍼진다
    if ((G.live.rumHeard || []).length && chance(.4)) {
      var hn = pick(npcsIn(G.place));
      if (hn) { npcLearnFromText(hn, G.live.rumHeard[G.live.rumHeard.length - 1].text); }
    }
    if (lines.length) G.live.lastLines = lines;
    return lines;
  };

  /* ── 100명 성능 재기 ───────────────────────── */
  window.npcAiBench = function (count) {
    count = count || 100;
    var temp = [];
    var t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    for (var i = 0; i < count; i++) {
      var n = {
        id: 'b' + i, name: '시험' + i, job: '농부', region: 'village', age: 30, gold: 100, debt: 0,
        traits: { 인정: '인정이 많다', 겁: '겁이 많다', 명예: '명예를 중히 여긴다', 욕심: '욕심이 많다' },
        stat: { 힘: 8, 민첩: 8, 지혜: 3 + (i % 14), 매력: 8, 검술: 4, 궁술: 4, 마법: 2, 설득: 5, 사냥: 5, 지휘: 3, 상술: 6 },
        mood: 50, health: 80, tier: 1, act: '', mem: [], rel: {}, exp: 0
      };
      mindInit(n);
      temp.push(n);
    }
    for (var h = 0; h < 24; h++) {
      for (var j = 0; j < temp.length; j++) {
        var m = mindInit(temp[j]);
        for (var k = 0; k < NEEDS.length; k++) m.needs[NEEDS[k]] = clamp(m.needs[NEEDS[k]] + (Math.random() * 2 - 0.6), 0, 100);
        npcDecide(temp[j]);
        if (h % 6 === 0) npcSchedule(temp[j], h, G.season, G.weather);
      }
    }
    var t1 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    return { n: count, hours: 24, ms: Math.round((t1 - t0) * 100) / 100, perHour: Math.round((t1 - t0) / 24 * 100) / 100 };
  };

  /* ── 화면에서 보는 마음 ───────────────────── */
  window.npcMindText = function (n) {
    var m = mindInit(n), top = npcNeedTop(n);
    var bars = NEEDS.map(function (k) {
      var v = Math.round(m.needs[k]);
      return '<span class="pill ' + (k === top.need ? 'gold' : '') + '">' + NEED_TXT[k] + ' ' + v + '</span>';
    }).join(' ');
    var learn = Object.keys(m.learned).map(function (k) { return { 밀렵위험: '밀렵이 위험함을 안다', 사냥위험: '사냥이 위험함을 안다', 전쟁두려움: '전쟁을 두려워한다', 세금불만: '세금에 불만이 있다', 역병두려움: '역병을 두려워한다', 도적두려움: '도적을 두려워한다' }[k] || k; });
    return {
      bars: bars, top: top,
      intent: m.intent ? m.intent.act + ' (' + m.intent.why + ')' : '아직 정하지 못했다',
      goal: (m.goalLife || n.goal) + (m.goalDay ? ' · 오늘 ' + m.goalDay : '') + (m.goalSeason ? ' · 이번 계절 ' + m.goalSeason : ''),
      aff: Math.round(npcAff(n, BOND_KEY)),
      learn: learn.length ? learn.join(' · ') : '아직 배운 것이 없다',
      mem: (m.mem || []).slice(-4).map(function (e) { return e.day + '일째 ' + e.text; })
    };
  };

  window.npcAiFacts = function () {
    livingInit();
    var total = 0, minds = 0, memTotal = 0, learned = 0, intents = {}, needSum = {};
    NEEDS.forEach(function (k) { needSum[k] = 0; });
    for (var id in G.live.npc) {
      var n = G.live.npc[id]; if (n.gone) continue;
      total++;
      if (n.mind) { minds++; memTotal += n.mind.mem.length; learned += Object.keys(n.mind.learned).length; }
      var m = mindInit(n);
      var top = npcNeedTop(n); intents[top.need] = (intents[top.need] || 0) + 1;
      NEEDS.forEach(function (k) { needSum[k] += m.needs[k]; });
    }
    var avg = {}; NEEDS.forEach(function (k) { avg[k] = total ? Math.round(needSum[k] / total) : 0; });
    return { npcs: total, minds: minds, memories: memTotal, learned: learned, topNeed: intents, avgNeed: avg, bench: npcAiBench(100) };
  };

  /* ── 기존 대화 단추를 깊은 대화로 바꾼다 ───── */
  if (window.ACT) {
    ACT.npcTalk = function (id) {
      var r = npcTalkDeep(id);
      if (!r.ok) { toast(r.msg); return; }
      var n = r.npc, st = window.npcStory ? npcStory(n) : null, mt = npcMindText(n);
      modal('<h3>' + n.name + ' · ' + n.job + '</h3>' + (window.portraitHtml ? portraitHtml(portraitOf(n), n.name) : '') +
        '<p class="lead">' + r.place + ' · ' + npcMoodText(n) + ' · ' + npcWealthText(n) + '</p>' +
        '<p class="lead">“' + esc(r.text) + '”</p>' +
        '<div class="small">마음 · ' + mt.bars + '</div>' +
        '<div class="small">지금 하려는 일 · ' + mt.intent + '</div>' +
        '<div class="small">목표 · ' + mt.goal + '</div>' +
        '<div class="small">나를 보는 마음 · ' + (mt.aff >= 30 ? '가깝다' : mt.aff >= 0 ? '나쁘지 않다' : mt.aff > -30 ? '서먹하다' : '원한이 있다') + ' (' + mt.aff + ') · 배운 것 · ' + mt.learn + '</div>' +
        (st ? '<div class="card"><h3>' + st.title + '</h3><p class="small">' + st.text + '</p><p class="small">' + st.help + '</p></div>' : '') +
        '<div class="grid2 mt10"><button class="btn" onclick="closeModal();A(\'npcBuyPrompt\',\'' + n.id + '\')">물건을 산다</button><button class="btn" onclick="closeModal();A(\'npcHelp\',\'' + n.id + '\')">도와준다</button></div>' +
        '<div class="grid2 mt6"><button class="btn" onclick="closeModal();A(\'npcGiftPrompt\',\'' + n.id + '\')">돈을 준다</button><button class="btn" onclick="closeModal();A(\'npcInsult\',\'' + n.id + '\')">모욕한다</button></div>' +
        '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
      render();
    };
    ACT.npcHelp = function (id) { var r = npcHelp(id); toast(r.msg); closeModal(); render(); };
    ACT.npcInsult = function (id) { var r = npcInsult(id); toast(r.msg); closeModal(); render(); };
    ACT.npcMindOpen = function (id) {
      var n = G.live.npc[id]; if (!n) return;
      var mt = npcMindText(n);
      modal('<h3>' + n.name + '의 속</h3><div class="small">' + mt.bars + '</div><div class="small">하려는 일 · ' + mt.intent + '</div><div class="small">목표 · ' + mt.goal + '</div><div class="small">배운 것 · ' + mt.learn + '</div>' +
        (mt.mem.length ? '<div class="card"><h3>기억</h3>' + mt.mem.map(function (m) { return '<div class="small">' + m + '</div>'; }).join('') + '</div>' : '') +
        '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
    };
  }

  /* ── 가격에 마음 반영 ─────────────────────── */
  if (window.npcBuyFrom) {
    var oldBuy = npcBuyFrom;
    npcBuyFrom = function (id, itemId, n) {
      livingInit();
      var npc = G.live.npc[id]; if (!npc) return { ok: false, msg: '거래할 수 없다' };
      var chk = npcTradeCheck(npc);
      if (!chk.ok) return { ok: false, msg: chk.msg };
      var r = oldBuy(id, itemId, n);
      if (r && r.ok) {
        npcRemember(npc, '거래', BOND_KEY, '나와 거래했다', .5);
        if (chk.mult !== 1) {
          var extra = Math.round((chk.mult - 1) * 10) * n;
          if (extra > 0) { gold(-extra); npc.gold += extra; r.msg += ' · 값이 ' + extra + '금화 올랐다'; }
          else if (extra < 0) { gold(-extra); npc.gold += extra; r.msg += ' · 값을 깎아 주었다'; }
        }
      }
      return r;
    };
  }
})();

/* ── 히로인 1,000명 · 인연 노선 ─────────────────
   HERO_ROWS를 실행 시 펼쳐 문장을 조합한다. (지연 생성)
   인물마다 15장면 · 장면당 대사 10줄 안팎.
   ───────────────────────────────────────────── */
var HEROES = [];
function buildHeroes() {
  if (HEROES.length) return;
  var B = HERO_BANK;
  for (var i = 0; i < HERO_ROWS.length; i++) {
    var r = HERO_ROWS[i];
    var tr = [B.traits[r[5][0]], B.traits[r[5][1]], B.traits[r[5][2]]];
    HEROES.push({
      id: 'h' + ('000' + (i + 1)).slice(-4), name: r[0], age: r[1],
      job: B.jobs[r[2]], home: B.homes[r[3]], homeName: B.homeNames[B.homes[r[3]]],
      tone: B.tones[r[4]], traits: tr, likes: B.likes[r[6][0]] + '·' + B.likes[r[6][1]],
      dislikes: B.dislikes[r[7][0]] + '·' + B.dislikes[r[7][1]],
      past: B.pasts[r[8]], meet: B.meets[r[9]], conflict: B.conflicts[r[10]], deep: r[11]
    });
  }
}
function hFirstLine(h) {
  var t = h.tone, n = h.name, j = h.job;
  var M = {
    '다정한': ['“' + n + '이라고 해요. ' + j + ' 일을 하고 있죠. …혹시 다친 데는 없나요?”', '“' + n + '이에요. ' + h.homeName + '에서 ' + j + '을(를) 해요. 천천히 말해도 돼요.”', '“어서 와요. ' + n + '이에요. ' + j + ' 하는 사람. 따뜻한 것부터 드릴까요?”'],
    '퉁명스러운': ['“' + n + '. ' + j + '. 볼일 있어요?”', '“왜요. ' + n + '인데. ' + j + ' 하는 중이니까 짧게 해요.”', '“' + n + '이야. ' + j + '? 그렇게 티 나요?”'],
    '새침한': ['“' + n + '예요. ' + j + '. 그렇게 빤히 보지 마세요.”', '“' + n + '. ' + j + ' 하는 사람이에요. …뭐, 물어볼 거 있어요?”', '“흥, ' + n + '이에요. ' + j + '쯤은 해요.”'],
    '조용한': ['“…' + n + '. ' + j + '.” 그게 전부였다. 하지만 눈은 말하고 있었다.', '“…' + n + '.” 고개만 끄덕였다. 손에는 ' + j + '의 도구가 들려 있었다.', '“' + h.homeName + '. ' + n + '. …' + j + '.”'],
    '수다스러운': ['“어머, ' + n + '! ' + j + ' 하는 사람이에요! 여기 처음이죠? 아, 그런데 ' + h.past + '라니, 그것부터 얘기해야겠네!”', '“' + n + '이에요! ' + j + '! 아, 이름 외우기 어렵죠? 괜찮아요, 다들 그래요. 저도 ' + h.homeName + ' 사람 이름 다 못 외워요!”'],
    '무뚝뚝한': ['“' + n + '. ' + j + '.” 손을 내밀지도 않았다.', '“' + n + '. 할 말 있어요?”', '“' + j + '. ' + n + '. 끝.”'],
    '익살스러운': ['“' + n + ', ' + j + '. 이름은 외우기 쉽게 지었어요. 값은 따로 받죠.”', '“' + n + '이에요. ' + j + ' 하다 보면 웃을 일이 많아요. 오늘은 당신이 그 일이네요.”'],
    '정중한': ['“' + n + '이라고 합니다. ' + j + '을(를) 맡고 있지요. 폐를 끼쳤다면 사과드립니다.”', '“' + n + '이라 합니다. ' + h.homeName + '에서 ' + j + '으로 살고 있습니다.”'],
    '거침없는': ['“' + n + '! ' + j + '! 어려운 말 말고, 할 일부터 말해요.”', '“' + n + '이야. ' + j + '. 뭐, 도와줄 일 있어?”'],
    '노련한': ['“' + n + '이오. ' + j + '로 밥 벌어 먹고 살지. 세상일은 다 겪어 봤소.”', '“' + n + '. ' + j + '. 허튼소리 말고 앉으시오.”'],
    '수줍은': ['“저, 저는 ' + n + '… ' + j + ' 해요. …잘 부탁드려요.”', '“' + n + '이에요. ' + j + '… 그, 그쪽은요?”'],
    '당찬': ['“' + n + '. ' + j + '. 내 일은 내가 정해요. 그래서, 무슨 일이죠?”', '“' + n + '이야. ' + h.homeName + '에서 ' + j + '을(를) 해. 말해 봐.”']
  };
  return pick(M[t] || M['다정한']);
}
function hDesc(h) {
  return h.homeName + '에서 ' + h.job + '으로 살아가는 ' + h.age + '살. ' + h.tone + ' 말투에, ' + h.traits.join('·') + '.';
}
function hTalk(h) {
  var t = h.tone, lk = h.likes.split('·')[0], ds = h.dislikes.split('·')[0];
  var M = {
    '다정한': '“' + lk + ' 얘기하면 저는 오래 말할 수 있어요. ' + ds + ' 얘기는… 조금 어려워요.”',
    '퉁명스러운': '“' + lk + '? 뭐, 나쁘지 않아. ' + ds + '는 싫어.”',
    '새침한': '“' + lk + ' 정도는 알아요. ' + ds + '는 됐고요.”',
    '조용한': '“' + lk + '.” … “' + ds + '는 싫어.”',
    '수다스러운': '“' + lk + ' 좋아요! 아, ' + ds + '는 정말 싫어요. 저번에도 말했지만—”',
    '무뚝뚝한': '“' + lk + '.” “' + ds + '는 안 돼.”',
    '익살스러운': '“' + lk + '만 주면 웃어요. ' + ds + '는 값이 안 나가요.”',
    '정중한': '“' + lk + '을(를) 좋아합니다. ' + ds + '은(는) 삼가고 있습니다.”',
    '거침없는': '“' + lk + '! 최고야. ' + ds + '? 싫어, 진짜.”',
    '노련한': '“' + lk + '는 사람을 살리지. ' + ds + '는 사람을 망가뜨려.”',
    '수줍은': '“' + lk + '… 좋아해요. ' + ds + '는… 무서워요.”',
    '당찬': '“' + lk + '는 내가 고른 거야. ' + ds + '는 안 봐.”'
  };
  return M[t] || M['다정한'];
}

/* 15장면 구성 */
var BEATS = [
  { t: '첫 만남', k: 'meet' }, { t: '다시 만난 날', k: 'again' }, { t: '말동무', k: 'talk' },
  { t: '작은 부탁', k: 'favor' }, { t: '함께한 하루', k: 'work' }, { t: '오해', k: 'mis' },
  { t: '다툼', k: 'fight' }, { t: '화해', k: 'make' }, { t: '비밀', k: 'secret' },
  { t: '위기', k: 'crisis' }, { t: '고백 전야', k: 'eve' }, { t: '고백', k: 'confess' },
  { t: '연인이 된 날', k: 'lover' }, { t: '시련', k: 'trial' }, { t: '결말', k: 'end' }
];
var PLACES = ['시장', '강가', '성벽 위', '여관', '정원', '숲길', '항구', '신전', '대장간 앞', '들판'];

function hSceneLines(h, i) {
  var b = BEATS[i] || BEATS[0], P = PLACES[(i + h.age) % PLACES.length];
  var lk = h.likes.split('·')[0], ds = h.dislikes.split('·')[0];
  var n = h.name, t = h.tone, past = h.past, meet = h.meet;
  var out = [];
  if (b.k === 'meet') {
    out = [n + '을(를) 처음 만난 것은 ' + h.homeName + '의 ' + P + '에서였다.', meet + '.', hFirstLine(h)];
    out.push('말투는 ' + t + '였고, ' + h.traits[0] + '. 그날 나는 이름을 외웠다.');
  } else if (b.k === 'again') {
    out = ['며칠 뒤 ' + P + '에서 다시 마주쳤다.', '나: “' + n + ' 씨.”', n + ': “기억하고 있었네요.”', '짧은 인사였지만, 걸음이 조금 느려졌다.'];
    out.push(n + ': “' + (h.tone === '무뚝뚝한' ? '…뭐.' : '오늘은 좀 다르네요.') + '”');
  } else if (b.k === 'talk') {
    out = [n + '과(와) ' + P + '에 앉았다.', n + ': “' + past + '.”', '말은 짧았지만 오래 남았다.', '나: “그래서 여기까지 왔구나.”'];
    out.push(n + ': “' + (h.tone === '수다스러운' ? '그 얘기 하면 길어져요! 그래도 들어줄 거죠?' : '…응.') + '”');
  } else if (b.k === 'favor') {
    out = [n + '이(가) 부탁을 했다.', n + ': “' + lk + ' 하나만 구해 줄 수 있어요?”', '나는 ' + P + '까지 걸어가 그것을 구해 왔다.'];
    out.push('돌아오니 ' + n + '이(가) 웃고 있었다. ' + t + ' 얼굴에 어울리지 않는 웃음이었다.');
  } else if (b.k === 'work') {
    out = ['하루 종일 ' + n + '과(와) ' + h.job + ' 일을 도왔다.', n + ': “그렇게 하면 안 돼요. 이렇게.”', '손이 스쳤다. ' + n + '은(는) 아무 말 없이 다시 일을 했다.', '해가 질 때까지 우리는 거의 말하지 않았다. 이상하게 편안했다.'];
  } else if (b.k === 'mis') {
    out = ['소문이 돌았다. ' + n + '이(가) 나를 이용한다는 말이었다.', n + ': “그런 말, 믿었어요?”', '나는 대답하지 못했다.', n + ': “……알겠어요.”', '그날 ' + n + '은 먼저 돌아갔다.'];
  } else if (b.k === 'fight') {
    out = [h.conflict + ' 때문에 우리는 크게 다퉜다.', n + ': “당신은 늘 그렇게 정해 놓고 물어요.”', '나: “아니야, 나는—”', n + ': “됐어요.”', '말이 끊겼다. ' + P + '에 바람만 남았다.'];
  } else if (b.k === 'make') {
    out = ['사흘 뒤, 나는 ' + P + '에서 ' + n + '을(를) 기다렸다.', n + ': “……변명은 듣지 않을 거예요.”', '나: “변명 아니야. 미안해.”', n + '은(는) 한참 뒤에 고개를 끄덕였다.', n + ': “한 번만 더 그러면, 진짜 없어요.”'];
  } else if (b.k === 'secret') {
    out = ['밤에 ' + n + '이(가) ' + P + '에서 혼자 앉아 있었다.', n + ': “' + past + '. …아무한테도 말한 적 없어요.”', '나는 옆에 앉아 아무것도 묻지 않았다.', n + ': “이상하죠. 말 안 하는데 편해요.”'];
  } else if (b.k === 'crisis') {
    out = ['전투가 끝난 뒤 ' + n + '이(가) 보이지 않았다.', '나는 ' + P + '까지 뛰었다.', n + '은(는) 다친 손을 붙잡고 있었다.', n + ': “괜찮아요. …정말로요.”', '나는 그 손을 놓지 않았다.'];
  } else if (b.k === 'eve') {
    out = ['일이 끝나고 ' + n + '과(와) ' + P + '를 걸었다.', n + ': “내일이면 또 싸우겠죠.”', '나: “그럴 거야.”', n + ': “그럼 오늘은 아무 말도 하지 말아요.”', '우리는 오래 걸었다.'];
  } else if (b.k === 'confess') {
    out = ['나는 ' + n + '을(를) 불러 세웠다.', '나: “' + n + '. 나는 너와 있고 싶어.”', n + '은(는) 잠시 아무 말도 하지 않았다.', n + ': “……그 말, 후회하면 안 돼요.”', '나는 고개를 끄덕였다.'];
  } else if (b.k === 'lover') {
    out = [n + '과(와) 손을 잡았다. 손이 조금 떨렸다.', n + ': “이상하네요. 전에는 안 그랬는데.”', '나: “나도.”', '그날 ' + P + '의 불빛은 오래 남았다.'];
  } else if (b.k === 'trial') {
    out = ['전쟁이 길어졌다. ' + n + '은(는) ' + h.homeName + '에 남기로 했다.', n + ': “나는 여기서 기다릴게요. 대신, 꼭 돌아와요.”', '나는 약속했다. 그 약속이 오래 나를 붙잡았다.', '돌아온 날, ' + n + '은(는) 성문 앞에 서 있었다.'];
  } else {
    out = [h.tone === '조용한' ? n + '은(는) 아무 말 없이 손을 내밀었다.' : n + '이(가) 웃으며 말했다. “이제, 어디로 갈까요?”', hEnding(h), '길은 아직 멀었지만, 이제 혼자가 아니었다.'];
  }
  // 인물마다 다른 결: 이름·일·고향·계절이 들어간 줄을 더해 반복을 줄인다
  var v = (parseInt(h.id.slice(1), 10) + i * 3) % 4;
  var seasonLine = ['봄바람이 ' + P + '을(를) 지나갔다.', '여름 볕이 ' + P + '에 내리쬈다.', '가을 잎이 ' + P + '에 쌓였다.', '겨울 숨이 ' + P + '에서 하얗게 풀렸다.'][v];
  out.push(n + '은(는) ' + h.job + ' 일손을 잠시 멈추고 ' + P + ' 쪽을 보았다. ' + seasonLine);
  out.push(n + '은(는) ' + ['웃었다', '고개를 저었다', '한숨을 쉬었다', '손을 내밀었다'][v] + '. ' + h.job + ' 일은 오늘도 ' + ['끝이 없었다', '제자리였다', '조금 나아졌다', '어려웠다'][(v + i) % 4] + '.');
  out.push(n + '의 ' + h.traits[0] + ' 성격이 ' + P + '에서도 그대로 드러났다. ' + ['말보다 손이 먼저 나갔다', '끝까지 웃지 않았다', '한 번 정한 것은 안 바꿨다', '남의 사정을 먼저 물었다'][v] + '.');
  out.push('나: “' + n + ', ' + P + '까지 걸어갈까.” ' + n + ': “' + ['그래요', '좋아요', '…그럽시다', '가요'][v] + '.” ' + h.homeName + '에서의 하루가 조금씩 길어졌다.');
  return out;
}
function hEnding(h) {
  var B = HERO_BANK.endings;
  return B[h.name.length % B.length].replace(/\{name\}/g, h.name);
}
function heroineScene(h, i) {
  var b = BEATS[i], lines = hSceneLines(h, i);
  var P = PLACES[(i + h.age) % PLACES.length];
  var choices;
  if (b.k === 'mis') choices = [{ t: '“믿었어. 그 말은 믿지 않았어.”', love: 2, res: '그 말에 표정이 풀렸다.' }, { t: '아무 말 없이 손을 잡는다', love: 4, res: '손이 따뜻했다.' }, { t: '“네가 그런 사람인 줄 알았어.”', love: -6, res: '표정이 굳었다.' }];
  else if (b.k === 'fight') choices = [{ t: '“내가 잘못했어.”', love: 5, res: '조금 누그러졌다.' }, { t: '“너도 잘못했잖아.”', love: -5, res: '다시 돌아섰다.' }, { t: '조용히 곁에 앉는다', love: 3, res: '한숨이 들렸다.' }];
  else if (b.k === 'confess') choices = [{ t: '“너와 있고 싶어.”', love: 10, res: '고개를 끄덕였다.' }, { t: '농담으로 넘긴다', love: -4, res: '웃음이 흐려졌다.' }];
  else choices = [{ t: '' + P + '로 걷자', love: 5, res: '좋았다.' }, { t: '“' + h.likes.split('·')[0] + ' 하나 사 줄게.”', love: 4, res: '눈이 밝아졌다.' }, { t: '“오늘은 바빠.”', love: -3, res: '고개를 끄덕였다.' }];
  return { title: i + 1 + '장면 · ' + b.t, lines: lines, choices: choices, place: P };
}

/* 히로인 노선 장면 보기 (연애 화면용) */
ACT.loveScene = function (id, i) {
  var h = byId(HEROES, id); if (!h) return;
  var sc = heroineScene(h, i);
  modal('<h3>' + sc.title + '</h3><div class="leader">' + sc.lines.map(function (l) { return '<p class="line" style="font-size:16px">' + l + '</p>'; }).join('') + '</div>' +
    sc.choices.map(function (c, ci) { return '<button class="btn wide mb6" onclick="closeModal();A(\'loveAnswer\',\'' + id + '\',' + i + ',' + ci + ')">' + c.t + '</button>'; }).join('') +
    '<button class="btn ghost wide mt10" onclick="closeModal()">나중에</button>');
};
ACT.loveAnswer = function (id, si, ci) {
  var h = byId(HEROES, id), sc = heroineScene(h, si), c = sc.choices[ci];
  addLove(id, c.love);
  var L = loveRec(id);
  L.route = Math.max(L.route || 0, si + 1);
  if (si === 14 && L.stage >= 4) { G.ending = 'L'; G.flags.loveEnd = id; }
  toast(c.res + ' · 호감도 ' + L.a);
  if (si === 14) { modal('<h3>결말 · ' + h.name + '</h3><p class="lead">' + hEnding(h) + '</p><button class="btn gold wide" onclick="closeModal();go(\'ending\')">이야기의 끝으로</button>'); }
  else render();
};
ACT.confess = function (id) {
  var L = loveRec(id), h = byId(HEROES, id);
  if (!h) { toast('인연을 찾지 못했다'); return; }
  if (L.a < 80) { toast('아직 고백하기 이르다 · 호감도 80 필요'); return; }
  L.stage = 4; L.confessed = 1;
  toast(h.name + '과(와) 연인이 되었다');
  modal('<h3>고백</h3><p class="lead">' + h.name + '이(가) 조용히 고개를 끄덕였다.<br>“그 말, 후회하면 안 돼요.”</p><button class="btn gold wide" onclick="closeModal();render()">손을 잡는다</button>');
};

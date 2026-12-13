/* ── 사람의 말(v31): 직업·성품·개인사·지금 상황에 맞춘 대사 ───────
   마을과 들판에서 마주 앉은 사람이 늘 같은 말을 되풀이하지 않도록,
   그 사람의 일과 성품, 사는 형편, 지금 시각·날씨·계절, 내 종족과
   평판을 함께 읽어 말을 짓는다. 사람마다 고향·살림·걱정거리를
   하나씩 정해 두고, 만날 때마다 조금씩 다른 이야기를 꺼낸다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hh(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function pickN(arr, seed) { return arr[seed % arr.length]; }

  function band() {
    var h = (G && G.hour != null) ? G.hour : 12;
    if (h < 5) return '깊은밤'; if (h < 6.5) return '새벽'; if (h < 11) return '아침';
    if (h < 14) return '낮'; if (h < 18) return '오후'; if (h < 21) return '저녁'; return '밤';
  }
  function weather() { return (G && G.weather) || '맑음'; }
  function season() { return (G && G.season) || '봄'; }
  function placeKind() {
    var p = (G && G.place) || 'plains';
    if (/port|coast|sea|island/.test(p)) return '물가';
    if (/forest|swamp|lake/.test(p)) return '숲';
    if (/mine|cave|dungeon|tomb|ruins|tower|under|ucity|temple/.test(p)) return '땅속';
    if (/capital|fortress|domain|village|town|camp/.test(p)) return '마을';
    return '들판';
  }
  function placeName() { return (window.REG && REG[G.place] && REG[G.place].name) || '이 근처'; }
  /* 내가 어떤 몸인가 */
  function myKind() {
    if (G && G.monster && G.monster.n) return 'monster';
    var r = String((G && (G.race || (G.monster && G.monster.n))) || '');
    if (/엘프/.test(r)) return 'elf';
    if (/드워프/.test(r)) return 'dwarf';
    if (/오크/.test(r)) return 'orc';
    if (/고양이|수인/.test(r)) return 'beast';
    if (/골렘|거인/.test(r)) return 'giant';
    return 'human';
  }
  function repScore() { try { return (window.rumorOf ? rumorOf().score : 0) || 0; } catch (e) { return 0; } }
  function wanted() { try { return !!(G && G.flags && G.flags.wanted); } catch (e) { return false; } }

  /* ── 사람마다 정해지는 개인사 ────────────────── */
  var HOME = ['강 건너 작은 포구', '북쪽 산기슭', '왕도 뒷골목', '남쪽 염전 마을', '숲 가장자리 화전', '국경의 초소 마을', '큰 길가 주막', '바닷가 절벽 아래'];
  var FAMILY = ['어머니와 단 둘이 산다', '아내와 아이 둘이 있다', '형이 성문 경비를 선다', '동생을 먹여 살린다', '가족은 다 흩어졌다', '늙은 아버지를 모신다', '사촌이 상단을 한다', '혼자 산 지 오래다'];
  var WORRY = ['세금이 오른 것', '물건이 안 팔리는 것', '아이의 열이 떨어지지 않는 것', '지붕을 고칠 돈이 없는 것', '들판에 짐승이 는 것', '상단이 값을 후려치는 것', '경비가 자꾸 사람을 세우는 것', '겨울 양식이 모자란 것'];
  var HABIT = ['말할 때 손으로 허공을 긋는다', '자주 뒤를 돌아본다', '웃기 전에 한 번 헛기침을 한다', '이를 드러내고 웃지 않는다', '손님의 신발부터 본다', '말끝을 흐린다'];
  var DREAM = ['언젠가 배 한 척을 사고 싶다', '아이를 글방에 보내고 싶다', '왕도 구경이 소원이다', '칼을 놓고 밭을 일구고 싶다', '내 가게를 내고 싶다', '조용한 곳에 묻히고 싶다'];

  window.SAY31 = window.SAY31 || {};
  SAY31.profile = function (id, p) {
    var s = hh('who|' + (id || '') + '|' + ((p && p.name) || ''));
    return {
      home: pickN(HOME, s),
      family: pickN(FAMILY, s >>> 3),
      worry: pickN(WORRY, s >>> 6),
      habit: pickN(HABIT, s >>> 9),
      dream: pickN(DREAM, s >>> 12),
      years: 1 + (s >>> 15) % 19
    };
  };

  /* ── 직업 갈래 ─────────────────────────────── */
  function cat(role, name) {
    var r = String(role || ''), n = String(name || '');
    if (/도적|강도|산적|raider|thief/i.test(r + n)) return '도적';
    if (/경비|순찰|병사|guard|수문/i.test(r + n)) return '경비';
    if (/행상|상인|merchant|노점|약재|peddler/i.test(r + n)) return '장사';
    if (/사제|순례|신부|pilgrim|priest/i.test(r + n)) return '사제';
    if (/대장장이|smith|수습/i.test(r + n)) return '장인';
    if (/사냥|궁수|hunter|archer/i.test(r + n)) return '사냥';
    if (/여관|주막|inn/i.test(r + n)) return '주막';
    if (/약초|herb/i.test(r + n)) return '약초';
    if (/아이|어린|kid|child/i.test(r + n)) return '아이';
    if (/여행|나그네|traveller|마차/i.test(r + n)) return '길손';
    if (/농부|farm|주민|villager/i.test(r + n)) return '주민';
    return '주민';
  }

  /* 시각과 처지에 따른 첫마디 */
  var OPEN = {
    경비: {
      새벽: ['해 뜨기 전이 가장 조용합니다. 그래서 제일 무섭고요.', '이 시간에 길에 나선 사람은 사연이 있겠지요.'],
      아침: ['성문을 열었습니다. 오늘은 수상한 것은 없나 봅니다.', '아침 검문은 깐깐합니다. 이름만 대고 지나가시오.'],
      낮: ['길은 조용합니다. 다만 들판 쪽은 아직 믿지 못하겠습니다.', '낮에는 사람이 많아 오히려 살피기 어렵습니다.'],
      오후: ['해가 기울면 사람이 줄어듭니다. 그때부터가 일이지요.', '순찰을 두 번 돌았습니다. 발이 아픕니다.'],
      저녁: ['해가 지면 문을 닫습니다. 그 전에 들어가시오.', '저녁 검문에 걸리는 사람은 대개 이유가 있습니다.'],
      밤: ['밤길은 삼가시오. 성문 밖은 우리 손이 닿지 않습니다.', '이 시간에 다니는 사람은 대개 쫓기는 사람입니다.'],
      깊은밤: ['……자는 줄 아시오. 이 시간엔 말을 섞지 않는 게 좋습니다.']
    },
    장사: {
      새벽: ['새벽 시장은 값이 싸지만 물건이 없습니다. 다들 그걸 모르지요.', '짐을 풀자마자 손님이 오면 좋겠는데요.'],
      아침: ['아침 손님은 값을 깎지 않습니다. 서두르니까요.', '오늘 들어온 물건이 괜찮습니다. 한 번 보시오.'],
      낮: ['한낮에는 아무도 값을 안 물어요. 다들 밥 먹으러 가니까.', '이 값이면 나쁘지 않습니다. 어제는 더 비쌌어요.'],
      오후: ['해가 기울면 값을 낮춥니다. 안 팔면 짐이 되니까요.', '오후 손님은 눈이 밝습니다. 그래서 더 조심하지요.'],
      저녁: ['마지막 손님이면 조금 빼 드리겠소. 오늘 장은 접어야 하니.', '해 지기 전에 팔아야 합니다. 밤에는 길이 위험하니까요.'],
      밤: ['밤장은 없습니다. 여기 앉아 장부만 정리합니다.', '이 시간에 오시면 값은 제가 부르는 대로입니다.'],
      깊은밤: ['……문 닫았습니다. 미안하지만 내일 오시오.']
    },
    주민: {
      새벽: ['아직 해가 안 떴는데 벌써 나오셨소?', '부지런하시군요. 이 시간엔 개도 안 움직입니다.'],
      아침: ['아침밥은 먹었소? 이 근처엔 국 한 그릇 하는 집이 있소.', '해가 좋아서 일이 잘 됩니다.'],
      낮: ['한낮에는 그늘이 최고지요. 저 나무 아래가 시원합니다.', '이 마을은 조용합니다. 조용한 게 좋은 거지요.'],
      오후: ['해가 기울면 일손이 풀립니다. 저녁 생각이 나고요.', '오후엔 다들 장터로 몰립니다. 구경하러 가 보시오.'],
      저녁: ['저녁 연기가 좋지요? 이 마을이 살아 있다는 뜻입니다.', '해가 지면 집으로 들어갑니다. 여기선 그게 예의요.'],
      밤: ['밤에 다니는 사람은 드물어요. 문을 걸어 두고 삽니다.', '이 시간엔 불을 낮추고 이야기를 합니다.'],
      깊은밤: ['……쉿. 아이가 자고 있소.']
    },
    길손: {
      새벽: ['해 뜨기 전에 길을 나서면 하루가 길어집니다.', '새벽 길은 조용해서 좋소. 다만 춥지요.'],
      아침: ['어제는 여기서 잤습니다. 오늘은 다음 마을까지 가야지요.', '길에서 만난 사람과 밥을 나누면 하루가 편합니다.'],
      낮: ['이 길은 처음입니다. 지도와 실제가 늘 다르지요.', '한낮에 걷다 보면 물이 제일 아깝습니다.'],
      오후: ['해가 기울기 전에 묵을 곳을 정해야 합니다.', '오후에는 말이 느려집니다. 사람도 그렇고요.'],
      저녁: ['오늘은 여기서 묵습니다. 내일은 어디로 갈지 아직 모르고요.', '여관 값이 오르면 길을 줄입니다. 늘 그렇지요.'],
      밤: ['밤길은 오래 걸어 봤지만 익숙해지지 않습니다.', '이 시간에 만난 사람은 대개 좋은 사람이 아니었습니다.'],
      깊은밤: ['……불 곁에 앉아도 되겠소?']
    },
    사제: {
      새벽: ['이 시간의 기도가 가장 곧게 닿는다고 합니다.', '해가 뜨기 전에 촛불을 밝힙니다.'],
      아침: ['아침 기도는 사람을 붙잡아 두지요. 오늘 하루를 맡기고요.', '신전에는 아침부터 사람이 옵니다.'],
      낮: ['낮에는 말보다 손이 필요합니다. 약을 달이고 상처를 씻기지요.', '빛이 드는 곳은 따뜻합니다. 마음도 그렇고요.'],
      오후: ['오후에는 장례가 많습니다. 해가 지기 전에 묻어야 하니까요.', '사람들은 해가 기울면 신을 찾습니다.'],
      저녁: ['저녁 기도에는 낮보다 많은 이름이 올라갑니다.', '오늘도 몇 사람을 보냈습니다.'],
      밤: ['밤에는 말하지 않고 듣습니다. 그게 이 자리의 일이지요.', '불을 낮추고 앉아 있으면 사람들이 찾아옵니다.'],
      깊은밤: ['……기도 중이었습니다. 무슨 일이오?']
    },
    장인: {
      아침: ['불을 지폈습니다. 쇠는 아침이 제일 잘 붙습니다.', '아침에는 망치 소리가 멀리 갑니다.'],
      낮: ['한낮에는 쇠가 벌겋게 달아오릅니다. 다루기 좋은 때지요.', '오늘은 칼 두 자루를 맡았습니다.'],
      오후: ['해가 기울면 불빛을 봐야 합니다. 그래서 작업을 줄이지요.', '물을 다시 길었습니다. 쇠가 목말라 하니까요.'],
      저녁: ['저녁에는 불을 낮춥니다. 밤새 태우면 장작이 아깝습니다.', '하루 치 일을 마쳤습니다. 팔이 저립니다.'],
      밤: ['밤에는 불을 끄지 않습니다. 다음에 붙이기 쉽게요.', '이 시간에 오면 대개 급한 일이지요.']
    },
    사냥: {
      새벽: ['새벽에 숲에 들어가야 짐승을 만납니다.', '아직 이슬이 있습니다. 발자국이 잘 남는 때지요.'],
      아침: ['오늘은 발자국이 신선합니다. 여기서 얼마 안 갔습니다.', '아침 사냥은 짧게 끝냅니다. 해가 높으면 다 도망가지요.'],
      낮: ['한낮에는 짐승이 그늘에 숨습니다. 저 바위 뒤 같은 데요.', '낮에는 사냥보다 물을 찾는 게 일입니다.'],
      오후: ['해가 기울면 짐승이 물 마시러 나옵니다. 그때가 기회지요.', '오후에는 바람이 바뀝니다. 냄새가 거꾸로 가요.'],
      저녁: ['저녁 숲은 위험합니다. 어둑해지면 내가 짐승이 되니까요.', '해 지기 전에 불을 피워야 합니다.'],
      밤: ['밤 사냥은 하지 않습니다. 사냥감이 아니라 내가 사냥감이 되지요.']
    },
    약초: {
      아침: ['이슬이 마르기 전에 약초를 뜯어야 합니다. 향이 살아 있거든요.', '아침 숲은 냄새가 다릅니다. 약초가 어디 있는지 알려 주지요.'],
      낮: ['양지바른 곳엔 다른 약초가 납니다. 이 근처엔 흔하지요.', '한낮에는 뜯은 약초가 금방 시듭니다.'],
      오후: ['해가 기울면 습한 자리로 옮겨 갑니다. 거기 약초가 좋습니다.', '오늘은 바구니가 절반쯤 찼습니다.'],
      저녁: ['해 지기 전에 약초를 말려야 합니다.', '저녁엔 뿌리를 캡니다. 낮보다 잘 뽑히지요.']
    },
    아이: {
      아침: ['아침밥 먹고 나왔어요!', '오늘은 물레방아 보러 갈 거예요.'],
      낮: ['저기 봐요, 저 새! 잡을 수 있어요?', '어른들은 왜 맨날 일만 해요?'],
      오후: ['술래잡기 할래요? 아저씨도 해요?', '저는 커서 경비병이 될 거예요.'],
      저녁: ['해 지면 들어가야 해요. 엄마가 혼내요.', '저녁밥 뭐 먹는지 알아요?']
    },
    주막: {
      아침: ['아침엔 죽을 끓입니다. 술은 아직 안 팔아요.', '어젯밤 손님이 셋이나 남았습니다.'],
      낮: ['낮엔 국수 한 그릇 드리지요. 값은 싸게 하겠습니다.', '이 시간엔 다들 일하러 나가서 조용합니다.'],
      오후: ['해가 기울면 술 냄새를 맡고 사람이 옵니다.', '자리를 미리 잡아 두시오. 저녁엔 만원입니다.'],
      저녁: ['저녁장은 여기서 시작됩니다. 앉으시오.', '오늘은 고기 굽는 냄새가 좋습니다.'],
      밤: ['밤이 되면 말이 많아지지요. 값은 같습니다.', '이 시간엔 잠자리가 반값입니다. 어차피 비니까요.'],
      깊은밤: ['……아직 안 닫았습니다. 술은 마지막 한 잔까지요.']
    },
    도적: {
      밤: ['……비켜. 오늘은 일이 없다.', '이 길은 내가 지킨다. 지나갈 값은 있지.'],
      낮: ['낮에 이 길을 걷는 사람은 용감하거나 어리석거나 둘 중 하나요.', '주머니가 묵직해 보이는군.'],
      저녁: ['해가 지면 내가 이 길의 주인이 된다.', '값을 내면 다투지 않아. 나도 피곤하거든.']
    }
  };

  /* 날씨·계절·평판·종족에 따른 한마디 */
  function situation() {
    var w = weather(), s = season(), r = repScore(), out = [];
    if (w === '비') out.push(['비', '이 비에 길이 무너지면 며칠 갇히지요.', '비가 오면 값이 오릅니다. 물건이 안 들어오니까요.', '비 맞고 다니면 열이 납니다. 젖은 옷부터 갈아입으시오.']);
    else if (w === '눈') out.push(['눈', '눈이 이만큼 오면 길이 사라집니다. 표식이 없으면 못 가요.', '눈길은 발이 시립니다. 그리고 소리도 죽이지요.', '이 눈이 녹으면 강이 넘칩니다.']);
    else if (w === '안개') out.push(['안개', '안개가 짙습니다. 저기 손잡이 하나 보이시오? 그게 다 보이는 거요.', '안개 낀 날엔 사람을 잘못 알아봅니다. 조심하시오.', '이 안개는 짐승도 헷갈리게 합니다.']);
    else if (w === '바람') out.push(['바람', '바람이 세면 불이 번집니다. 조심하시오.', '바람은 냄새를 같이 밀어냅니다. 짐승이 어디 있는지 알 수 있지요.', '이 바람이면 배는 못 띄웁니다.']);
    else if (w === '흐림') out.push(['흐림', '해가 없으니 시간 감각이 없습니다. 배는 고파도 밤인지 모르지요.', '흐린 날엔 다들 서두르지 않습니다.', '이런 날엔 비가 올지 말지 아무도 모릅니다.']);
    else out.push(['맑음', '해가 좋습니다. 이런 날은 길이 짧게 느껴집니다.', '맑은 날엔 짐승도 나옵니다. 들판이 한산하지요.', '이런 날엔 그림자가 길어서 돌아오는 시간을 압니다.']);

    if (s === '겨울') out.push(['겨울', '겨울 양식이 걱정입니다. 이 동네는 다 그래요.', '손이 얼어 일이 안 됩니다.']);
    else if (s === '여름') out.push(['여름', '여름엔 물이 제일 비쌉니다. 우물이 마르거든요.', '이 더위에 쇠 갑옷은 괴롭습니다.']);
    else if (s === '가을') out.push(['가을', '추수는 끝났는데 값이 안 나옵니다. 상단이 후려쳐요.', '가을 하늘은 도둑도 감동시킨다지요.']);
    else out.push(['봄', '봄이면 진흙길이 됩니다. 수레가 빠지지요.', '봄에는 짐승이 새끼를 칩니다. 건드리면 위험해요.']);

    if (wanted()) out.push(['수배', '……경비병이 당신을 찾고 있소. 나는 아무것도 못 봤소.', '이름을 묻지 않겠소. 그게 서로에게 좋지요.']);
    else if (r >= 10) out.push(['평판', '이 마을 사람들이 당신 이야기를 좋게 합니다. 값도 조금 깎아 드리지요.', '당신 덕에 길이 조용해졌다면서요. 고맙소.']);
    else if (r <= -8) out.push(['평판', '요즘 마을에 당신 이야기가 안 좋습니다. 발길을 조심하시오.', '누군가 당신을 의심하고 있소.']);
    else out.push(['평판', '이 마을은 아직 당신을 모릅니다. 이름을 남기든가 하시오.']);

    var k = myKind();
    if (k === 'monster') out.push(['몸', '……짐승의 몸으로 마을에 들어온 이는 드뭅니다. 무기를 내려놓으시오.', '몸은 달라도 말은 통하는군요.']);
    else if (k === 'elf') out.push(['몸', '엘프군요. 이 마을 사람들은 귀가 뾰족하면 경계부터 합니다. 미안한 얘기지만 사실입니다.', '엘프가 인간 마을을 걷는 걸 보니 세상이 변했소.']);
    else if (k === 'dwarf') out.push(['몸', '드워프 손은 쓸 데가 많지요. 저 대장간에서 일했으면 좋았을 텐데.', '드워프는 쇠 냄새로 사람을 알아본다지요.']);
    else if (k === 'orc') out.push(['몸', '오크가 이 길을 걷는 건 아직 낯섭니다. 하지만 이상한 사람은 아니군요.', '오크는 거인보다 말을 잘 듣는군요.']);
    else if (k === 'giant') out.push(['몸', '몸집이 장난이 아니군요. 문을 넘을 때 부탁드리겠소.', '당신 같은 사람이 지나가면 길이 넓어 보입니다.']);
    return out;
  }

  /* 이 사람의 개인사 */
  function personal(c, p) {
    var out = [];
    if (c === '경비') out.push('고향은 ' + p.home + '. 여기 온 지 ' + p.years + '년이 되었소.');
    else if (c === '장사') out.push('장사한 지 ' + p.years + '년입니다. ' + p.home + '에서 천으로 시작했지요.');
    else if (c === '주민') out.push('여기서 태어났습니다. ' + p.home + '도 다녀 봤지요.');
    else if (c === '길손') out.push('고향은 ' + p.home + '. 길을 나선 지 ' + p.years + '년입니다.');
    else if (c === '사제') out.push(p.home + '에서 기도했고, 이 신전에 온 지 ' + p.years + '년입니다.');
    else if (c === '장인') out.push('아비도 대장장이였습니다. ' + p.home + '에서 불을 배웠지요.');
    else if (c === '사냥') out.push('이 숲에서 태어났습니다. ' + p.home + '에는 한 번도 가 보지 못했소.');
    else out.push('고향은 ' + p.home + '. 여기 산 지 ' + p.years + '년입니다.');
    out.push(p.family + '.');
    out.push('요즘 걱정은 ' + p.worry + '입니다.');
    return out;
  }

  /* ── 말 짓기 ─────────────────────────────── */
  SAY31.line = function (o) {
    o = o || {};
    var c = cat(o.role, o.name);
    var b = band();
    var seed = hh('say|' + (o.id || o.name || '') + '|' + (G ? G.day : 1) + '|' + b);
    var first = pickN((OPEN[c] && OPEN[c][b]) || OPEN.주민[b] || OPEN.주민.낮, seed);
    var sit = situation();
    var pair = pickN(sit, seed >>> 5);
    /* 성품이 있으면 한마디 더 */
    var tline = '';
    var tr = String(o.trait || '');
    if (tr.indexOf('잔소리') >= 0 || tr.indexOf('사려') >= 0) tline = '말이 길어지는 게 흠이지만, 그래도 들어 보겠소?';
    else if (tr.indexOf('검소') >= 0) tline = '값은 정직하게 부릅니다. 흥정은 어렵소.';
    else if (tr.indexOf('의리') >= 0) tline = '도와준 사람은 잊지 않습니다.';
    else if (tr.indexOf('새침') >= 0) tline = '말 걸기 전에 뭘 좀 사시오.';
    else if (tr.indexOf('무뚝뚝') >= 0) tline = '말은 짧은 게 좋습니다.';
    var line = first + ' ' + pickN(pair.slice(1), seed >>> 9);
    return { line: line, pair: pair[0], first: first, second: pickN(pair.slice(1), seed >>> 9), c: c, b: b, seed: seed };
  };

  /* ── 창을 열면 문장을 갈아 끼운다 ───────────── */
  function ctxOf(id, o) {
    var p = null;
    try { p = (UI.v27Ctx && UI.v27Ctx.p) || null; } catch (e) { }
    var head = document.querySelector('.npctalk .npchead h3');
    var title = head ? head.textContent.trim() : '';
    var name = (p && p.name) || (o && o.name) || (UI.npcCtx && UI.npcCtx.name) || '';
    if (!name && title) name = title;
    /* 이름 앞에 붙은 직함(대장장이·경비대장…)을 직업으로 읽는다 */
    var role = title && name && title.indexOf(name) >= 0 ? title.replace(name, '').trim() : '';
    if (!role) role = (o && o.role) || (p && p.job) || 'villager';
    var trait = (p && p.trait) || '';
    return { id: id || '', name: name, role: role, title: title || role, trait: trait };
  }
  function enrich(id, o) {
    var m = document.querySelector('.npctalk'); if (!m) return;
    var c = ctxOf(id, o);
    /* 이미 우리가 손댄 창이면 넘어간다 */
    if (m.getAttribute('data-say31')) return;
    var r = SAY31.line(c);
    var ln = m.querySelector('.npcline');
    if (ln) ln.textContent = '“' + r.line + '”';
    /* 소지품 창(#npcBody)이 있는 창은 그 안에서 개인사를 보여 준다: 두 번 쓰지 않는다 */
    if (m.querySelector('#npcBody')) { m.setAttribute('data-say31', '1'); return; }
    var prof = SAY31.profile(c.id || c.name, { name: c.name });
    var facts = personal(r.c, prof);
    var box = m.querySelector('.v27who') || m.querySelector('.card.tight');
    var html = '<div class="say31" data-say31="1">' +
      '<div class="say31who"><b>' + es(c.name) + '</b><span>' + es(c.title || r.c) + ' · ' + es(placeName()) + '</span></div>' +
      facts.map(function (f) { return '<div class="say31row">' + es(f) + '</div>'; }).join('') +
      '<div class="say31row dim">' + es(prof.habit) + '.</div>' +
      '<div class="say31row dim">바라는 것 · ' + es(prof.dream) + '.</div>' +
      '</div>';
    if (box && box.parentNode) box.parentNode.insertBefore(document.createRange().createContextualFragment(html), box.nextSibling);
    else m.insertAdjacentHTML('beforeend', html);
    m.setAttribute('data-say31', '1');
  }
  if (window.npcOpen) {
    var _open = window.npcOpen;
    window.npcOpen = function (id, o) {
      var r = _open.apply(this, arguments);
      try { setTimeout(function () { try { enrich(id, o); } catch (e) { } }, 0); } catch (e) { }
      return r;
    };
  }

  /* 소지품 창의 「이야기」도 상황에 맞게 */
  if (window.npcBody) {
    var _body = window.npcBody;
    window.npcBody = function (tab) {
      if (tab !== '이야기' || !UI.npcCtx) return _body.apply(this, arguments);
      var c = UI.npcCtx;
      var r = SAY31.line({ id: c.id, name: c.name, role: c.p && c.p.role });
      var prof = SAY31.profile(c.id, { name: c.name });
      var facts = personal(r.c, prof);
      return '<div class="card tight">' +
        '<div class="small">' + facts.slice(0, 2).map(es).join(' ') + '</div>' +
        '<div class="small mt6 dim">' + es(facts[2] || '') + '</div>' +
        '<div class="small mt6 dim">' + es(prof.habit) + '. 바라는 것 · ' + es(prof.dream) + '.</div>' +
        '<div class="small mt6">' + (c.p && c.p.role === 'guard' ? '허리에는 쇠몽둥이, 주머니는 가볍다.' : '허름한 옷차림이지만 주머니는 제법 묵직하다.') + '</div></div>' +
        '<div class="grid2 mt8"><button class="btn ghost sm" onclick="closeModal()">헤어질까</button>' +
        '<button class="btn sm" onclick="ACT.npcTab(\'소지품\')">소지품을 본다</button></div>';
    };
  }
  SAY31.facts = function () {
    return { ready: !!(window.npcOpen), place: placeKind(), band: band(), weather: weather() };
  };
})();

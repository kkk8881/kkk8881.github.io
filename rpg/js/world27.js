/* ── 살아있는 세상 · 다직업 사람 · 세력 교전 · 포로 노역 · 자율 성장 ──
   들판과 마을마다 사냥꾼·요리사·대장장이·약초꾼·나무꾼·광부·행상인·
   모험가·병사가 저마다 일터에서 일하며 돌아다닌다. 단계(레벨)는
   초보부터 장인·정예까지 고루 섞여 있고, 만나면 사연을 털어놓거나
   동료로 받아 주거나, 적국·무법자·원한이 있으면 먼저 덤빈다.
   적국 사람끼리·짐승과 사람이 마주치면 실제로 싸우고, 진 쪽은
   포박되어 광산·벌목장 노역장으로 끌려가 일한다. 이들도 나처럼
   (다만 훨씬 더디게) 배우고 자라 전직한다. */
(function () {
  'use strict';
  var V = window.V27 = window.V27 || {};
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function hh(s) { var x = 2166136261; s = String(s == null ? '' : s); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function rngOf(seed) { var x = (seed || 1) % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  function pick(R, a) { return a[Math.floor(R() * a.length) % a.length]; }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }

  /* ══ 1. 직업 ═════════════════════════════════ */
  var JOBS = [
    { id: 'hunter', n: '사냥꾼', promo: ['사냥꾼', '추적자', '야수 사냥꾼'], src: 'img/btl/ally-archer.png', site: 'hunt', act: '사냥', say: ['발자국이 신선해. 사슴이 방금 지나갔어.', '활시위가 차가워. 손이 굳었나 봐.'] },
    { id: 'cook', n: '요리사', promo: ['요리사', '주방장', '궁정 요리사'], src: 'img/btl/villager-f.png', site: 'pot', act: '요리', say: ['불이 세다. 국이 졸겠어.', '오늘은 고기 값이 올라서 말이지.'] },
    { id: 'smith', n: '대장장이', promo: ['대장장이', '쇠장인', '명장'], src: 'img/btl/smith.png', site: 'forge', act: '대장일', say: ['쇠가 좋은 날이야. 잘 붙어.', '값보다 좋은 쇠를 먼저 봐. 그게 장사의 순서야.'] },
    { id: 'herbalist', n: '약초꾼', promo: ['약초꾼', '약재장인', '약사'], src: 'img/btl/villager-f.png', site: 'herb', act: '약초 캐기', say: ['이 잎은 열을 내려. 다만 많이 먹으면 위험해.', '비 온 뒤에 약초가 좋아.'] },
    { id: 'woodman', n: '나무꾼', promo: ['나무꾼', '벌목장인', '산지기'], src: 'img/btl/villager-m.png', site: 'wood', act: '벌목', say: ['소나무는 진이 많아 도끼가 무거워.', '이 나무, 속이 비었어. 아깝군.'] },
    { id: 'miner', n: '광부', promo: ['광부', '광산장인', '광맥지기'], src: 'img/btl/villager-m.png', site: 'mine', act: '채광', say: ['이 광맥은 아직 살아 있어.', '갱이 무너질 때 소리가 달라. 그걸 먼저 들어.'] },
    { id: 'trader', n: '행상인', promo: ['행상인', '상단원', '거상'], src: 'img/btl/peddler.png', site: 'stall', act: '장사', say: ['싸게 사서 멀리 팔아야 남아.', '이 길은 산적이 잦아. 혼자 다니지 마.'] },
    { id: 'adventurer', n: '모험가', promo: ['모험가', '유랑기사', '전설의 모험가'], src: 'img/btl/ally-guard.png', site: 'roam', act: '모험', say: ['지도에 없는 길을 걸어 봤어. 거기엔 아무도 없더라.', '싸움보다 지도 그리는 게 어려워.'] },
    { id: 'soldier', n: '병사', promo: ['병사', '정예병', '기사'], src: 'img/npc/npc-guard.png', src2: 'img/btl/ally-guard.png', site: 'patrol', act: '순찰', say: ['수상한 것은 없나. 이 길은 우리가 지킨다.', '국경이 요즘 시끄러워.'] },
    { id: 'archer', n: '궁병', promo: ['궁병', '명궁', '신궁'], src: 'img/btl/ally-archer.png', site: 'patrol', act: '순찰', say: ['저기, 나뭇가지가 흔들렸어.', '화살은 아껴야 해. 하나도 헛되이 쏘지 마.'] },
    { id: 'priest', n: '사제', promo: ['사제', '수도사', '대사제'], src: 'img/btl/ally-priest.png', site: 'shrine', act: '기도', say: ['오늘도 무사하길 빌었습니다.', '다친 사람이 있으면 데려오시오.'] },
    { id: 'thief', n: '무법자', promo: ['무법자', '산적', '두목'], src: 'img/btl/raider.png', site: 'roam', act: '노략', say: ['……비켜. 오늘은 일이 없다.', '이 길은 내가 지킨다. 값은 있지.'] }
  ];
  var JOB = {}; JOBS.forEach(function (j) { JOB[j.id] = j; });

  /* ── 마을마다 사는 종족의 얼굴 ─────────────────
     마물 부락·오크 부락·숲 마을·산성·항구에서는 사람 얼굴이 아니라
     그 땅에 사는 종족의 얼굴로 주민과 경비병·장인을 세운다.
     같은 일을 해도 부르는 이름도 그 땅의 말을 따른다. */
  var SKIN = {
    monster: {
      chief: 'img/iso/orc-m.png', smith: 'img/iso/ogre-smith.png', guard: 'img/iso/orc-guard.png', herb: 'img/iso/goblin-vendor.png',
      job: {
        smith: 'img/iso/ogre-smith.png', cook: 'img/iso/orc-f.png', trader: 'img/iso/goblin-vendor.png', herbalist: 'img/iso/goblin-vendor.png',
        soldier: 'img/iso/orc-guard.png', hunter: 'img/iso/orc-m.png', woodman: 'img/iso/orc-m.png', miner: 'img/iso/ogre-smith.png',
        priest: 'img/iso/bone-guard.png', archer: 'img/iso/orc-m.png', thief: 'img/iso/goblin-vendor.png', adventurer: 'img/iso/orc-guard.png'
      },
      word: {
        chief: '족장', smith: '오거 대장장이', cook: '고블린 요리사', trader: '고블린 장사꾼', herbalist: '마물 약초꾼', soldier: '부락 파수꾼',
        hunter: '마물 사냥꾼', woodman: '마물 나무꾼', miner: '마물 광부', priest: '해골 사제', archer: '마물 궁수', thief: '마물 도둑', adventurer: '떠돌이 마물'
      }
    },
    orc: {
      chief: 'img/iso/orc-m.png', smith: 'img/iso/orc-m.png', guard: 'img/iso/orc-guard.png', herb: 'img/iso/orc-f.png',
      job: {
        smith: 'img/iso/orc-m.png', cook: 'img/iso/orc-f.png', trader: 'img/iso/orc-f.png', herbalist: 'img/iso/orc-f.png',
        soldier: 'img/iso/orc-guard.png', hunter: 'img/iso/orc-m.png', woodman: 'img/iso/orc-m.png', miner: 'img/iso/orc-m.png',
        priest: 'img/iso/orc-f.png', archer: 'img/iso/orc-m.png', thief: 'img/iso/goblin-vendor.png', adventurer: 'img/iso/orc-guard.png'
      },
      word: {
        chief: '족장', smith: '오크 대장장이', cook: '오크 요리사', trader: '오크 장사꾼', herbalist: '수인 약초꾼', soldier: '오크 경비병',
        hunter: '오크 사냥꾼', woodman: '오크 나무꾼', miner: '오크 광부', priest: '부족 주술사', archer: '오크 궁수', thief: '부족 도둑', adventurer: '떠돌이 전사'
      }
    },
    elf: {
      chief: 'img/iso/elf-m.png', smith: 'img/iso/elf-m.png', guard: 'img/iso/elf-guard.png', herb: 'img/iso/elf-f.png',
      job: {
        smith: 'img/iso/elf-m.png', cook: 'img/iso/elf-f.png', trader: 'img/iso/elf-f.png', herbalist: 'img/iso/elf-f.png',
        soldier: 'img/iso/elf-guard.png', hunter: 'img/iso/elf-m.png', woodman: 'img/iso/elf-m.png', miner: 'img/iso/elf-m.png',
        priest: 'img/iso/elf-f.png', archer: 'img/iso/elf-m.png', thief: 'img/iso/elf-m.png', adventurer: 'img/iso/elf-guard.png'
      },
      word: {
        chief: '숲의 어른', smith: '잎새 대장장이', cook: '숲의 요리사', trader: '엘프 상인', herbalist: '엘프 약초꾼', soldier: '엘프 순찰병',
        hunter: '엘프 사냥꾼', woodman: '숲지기', miner: '돌지기', priest: '이슬 사도', archer: '숲의 궁수', thief: '그림자 잎', adventurer: '떠돌이 순례자'
      }
    },
    dwarf: {
      chief: 'img/iso/dwarf-m.png', smith: 'img/iso/dwarf-guard.png', guard: 'img/iso/dwarf-guard.png', herb: 'img/iso/dwarf-m.png',
      job: {
        smith: 'img/iso/dwarf-guard.png', cook: 'img/iso/dwarf-m.png', trader: 'img/iso/dwarf-m.png', herbalist: 'img/iso/dwarf-m.png',
        soldier: 'img/iso/dwarf-guard.png', hunter: 'img/iso/dwarf-m.png', woodman: 'img/iso/dwarf-m.png', miner: 'img/iso/dwarf-m.png',
        priest: 'img/iso/dwarf-m.png', archer: 'img/iso/dwarf-m.png', thief: 'img/iso/dwarf-m.png', adventurer: 'img/iso/dwarf-guard.png'
      },
      word: {
        chief: '씨족장', smith: '큰 대장장이', cook: '산성 부엌지기', trader: '쇠붙이 상인', herbalist: '돌약초꾼', soldier: '수문병',
        hunter: '산지기', woodman: '숯굽는 이', miner: '광맥지기', priest: '불과 쇠의 사제', archer: '쇠뇌병', thief: '장물아비', adventurer: '지하 나그네'
      }
    },
    pirate: {
      chief: 'img/iso/pirate-sailor.png', smith: 'img/btl/smith.png', guard: 'img/iso/pirate-sailor.png', herb: 'img/btl/pirate-f.png',
      job: {
        smith: 'img/btl/smith.png', cook: 'img/btl/pirate-f.png', trader: 'img/btl/peddler.png', herbalist: 'img/btl/pirate-f.png',
        soldier: 'img/iso/pirate-sailor.png', hunter: 'img/btl/pirate.png', woodman: 'img/btl/pirate.png', miner: 'img/btl/pirate.png',
        priest: 'img/btl/pirate-f.png', archer: 'img/btl/pirate.png', thief: 'img/btl/raider.png', adventurer: 'img/btl/pirate.png'
      },
      word: {
        chief: '선장', smith: '뱃수리공', cook: '부두 요리사', trader: '밀수 상인', herbalist: '뱃사람 약초꾼', soldier: '항구 파수꾼',
        hunter: '고래잡이', woodman: '판자패는 이', miner: '난파선 터는 이', priest: '뱃사람 신당지기', archer: '돛대 궁수', thief: '장물아비', adventurer: '떠돌이 뱃사람'
      }
    },
    gearhall: {
      chief: 'img/btl/golem.png', smith: 'img/iso/dwarf-m.png', guard: 'img/btl/golem.png', herb: 'img/iso/dwarf-m.png',
      job: {
        smith: 'img/iso/dwarf-m.png', cook: 'img/btl/golem.png', trader: 'img/btl/golem.png', herbalist: 'img/iso/dwarf-m.png',
        soldier: 'img/btl/golem.png', hunter: 'img/btl/golem.png', woodman: 'img/btl/golem.png', miner: 'img/iso/dwarf-m.png',
        priest: 'img/btl/golem.png', archer: 'img/btl/golem.png', thief: 'img/btl/golem.png', adventurer: 'img/btl/golem.png'
      },
      word: {
        chief: '옛 공방의 주인', smith: '되감기 장인', cook: '기름 부엌지기', trader: '부품 장수', herbalist: '톱니 약초꾼', soldier: '무쇠 수호기',
        hunter: '쇠 사냥개', woodman: '톱니 일꾼', miner: '광맥 인형', priest: '톱니 신당지기', archer: '무쇠 궁수', thief: '부품 도둑', adventurer: '되감긴 자'
      }
    },
    blackspire: {
      chief: 'img/btl/raider.png', smith: 'img/iso/orc-m.png', guard: 'img/btl/raider.png', herb: 'img/btl/ghost.png',
      job: {
        smith: 'img/iso/orc-m.png', cook: 'img/iso/orc-f.png', trader: 'img/btl/raider.png', herbalist: 'img/btl/ghost.png',
        soldier: 'img/btl/raider.png', hunter: 'img/btl/raider.png', woodman: 'img/btl/raider.png', miner: 'img/iso/orc-m.png',
        priest: 'img/btl/ghost.png', archer: 'img/btl/raider.png', thief: 'img/btl/raider.png', adventurer: 'img/btl/raider.png'
      },
      word: {
        chief: '탑의 어른', smith: '흑철 장인', cook: '피의 부엌지기', trader: '계약 상인', herbalist: '봉인 약초꾼', soldier: '탑의 파수꾼',
        hunter: '탑 사냥꾼', woodman: '뼈 나무꾼', miner: '봉인 광부', priest: '봉인 사도', archer: '탑의 궁수', thief: '계약 도둑', adventurer: '봉인 순례자'
      }
    }
  };
  function styleHere(place) { return (window.rtStyleOf && rtStyleOf(place || (G && G.place))) || 'human'; }
  function skinOf(place) {
    var pl = place || (G && G.place);
    return SKIN[pl] || SKIN[styleHere(pl)] || null;   /* 잊힌 공방·봉인된 탑은 제 얼굴을 쓴다 */
  }
  function jobSrcOf(jobId, place) {
    var s = skinOf(place), j = JOB[jobId] || JOB.cook;
    return (s && s.job && s.job[jobId]) || j.src;
  }
  function jobWordOf(jobId, place) {
    var s = skinOf(place);
    return (s && s.word && s.word[jobId]) || '';
  }
  function factionHere() {
    var k = (window.KINGDOM_BY_REGION || {})[G && G.place];
    if (k) {
      var list = window.KINGDOMS || [];
      for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === k && list[i].name) return list[i].name;
    }
    return factionFor(G && G.place, 'local');
  }
  V.jobSrcOf = jobSrcOf;

  var NAME_M = ['미르', '루안', '카일', '단', '보리', '아린', '곤', '하람', '도윤', '나래', '시우', '라온', '온', '별', '겨울', '바다', '무진', '산', '돌', '이든', '한결', '가온', '누리', '슬기', '다래', '여울', '초롱', '노을', '보람', '자람', '태오', '웅', '재', '현', '결', '새벽', '한', '담', '빛', '창'];
  var NAME_F = ['세라', '소연', '유리', '수아', '하늘', '은', '아름', '다온', '보라', '노아', '솔', '민', '린', '설', '여름', '구름', '꽃', '잎', '새', '월', '희', '정', '숙', '연', '미르'];
  var TRAITS = ['의협', '과묵', '호전', '온화', '탐욕', '원한', '고집', '낯가림', '명랑', '비관'];
  var TRAIT_W = { 의협: '약한 이를 보면 지나치지 못한다', 과묵: '말수는 적지만 약속은 지킨다', 호전: '싸움을 앞에서 찾는다', 온화: '목소리부터 낮다', 탐욕: '값 이야기에 눈이 밝다', 원한: '아직 잊지 못한 것이 있다', 고집: '자기 길을 꺾지 않는다', 낯가림: '낯선 이를 오래 살핀다', 명랑: '웃음이 먼저 나온다', 비관: '되는 일이 없다고 말한다' };

  /* 사연(개인사): 직업마다 두세 갈래 */
  var BIOS = {
    hunter: ['동생을 늑대에게 잃었다. 활시위를 놓을 때마다 그날을 떠올린다.', '산에서 자라 활로 밥벌이를 한다. 말은 짧지만 한번 잡은 사냥감은 놓지 않는다.', '남의 땅에서 쫓겨나 이 들판에 자리를 잡았다. 짐승보다 사람이 무섭다고 한다.'],
    cook: ['어머니의 국자만 한 세월을 만지다가 이제는 제 손맛을 낸다. 배고픈 이에게는 값을 받지 않는다.', '전쟁터에서 부대의 밥을 하다 돌아왔다. 소금 한 줌이 목숨을 살린다는 것을 안다.', '주방이 좁아 이곳에 나왔다. 언젠가 제 이름을 건 식당을 열고 싶어 한다.'],
    smith: ['아버지의 모루를 이어받았다. 값보다 좋은 쇠를 먼저 본다.', '칼을 만들다 칼에 찔린 이를 묻어 주었다. 그 뒤로 날만 세우지 않는다.', '고향 대장간이 불타 뿔뿔이 흩어졌다. 언젠가 다시 화덕을 세울 셈이다.'],
    herbalist: ['스승이 돌아가신 뒤 약초밭을 물려받았다. 스승의 약노트를 아직 외운다.', '마을에 약이 모자라 열병으로 여럿을 잃었다. 그 뒤로 들에서 살다시피 한다.', '귀가 어두워 사람보다 풀을 잘 듣는다고 웃는다.'],
    woodman: ['큰 나무 하나만 남겨 두고 벌목을 멈춘 사람이다. 이유는 말하지 않는다.', '목재를 팔아 아이 셋을 먹인다. 허리는 이미 늙었다.', '산지기의 허락 없이 벤 일로 하루를 감옥에 있었고, 그 뒤로는 허락을 받고 벤다.'],
    miner: ['갱에 갇혔던 이를 끌어내다 손가락 하나를 잃었다. 그 뒤로 갱 소리를 먼저 듣는다.', '광맥을 찾는 재주가 있어 마을에서도 부른다. 다만 부르는 값이 늘 모자라다.', '아래에서 무언가를 보았다고 말한다. 아무도 믿지 않는다.'],
    trader: ['값을 속인 적이 없다고 말하지만, 모두가 한 번은 의심해 본다.', '상단이 길에서 습격당해 물건을 잃었다. 빚을 갚으려 이 길을 다시 걷는다.', '먼 나라 말을 배워 값 흥정에 쓴다. 노래도 조금 부른다.'],
    adventurer: ['지도에 없는 길을 걸어 봤다. 그 끝에 아무것도 없었다고 한다.', '한때 기사였고 지금은 아무에게도 충성하지 않는다.', '동료를 잃고 혼자 걷는다. 아직 그 이름을 부르지 못한다.'],
    soldier: ['국경에서 두 번 싸웠다. 두 번 다 이겼지만 마을은 타 버렸다.', '아버지도 병사였고, 아들도 병사가 될 것이다.', '검을 씻지 않고 잠든 날이 있다. 아무에게도 말하지 않는다.'],
    archer: ['눈이 좋아 밤에도 맞힌다. 다만 겨누는 순간을 싫어한다.', '숲지기가 되어 국경을 지킨다. 화살은 늘 아껴 쓴다.'],
    priest: ['신은 침묵하지만 사람은 부르짖는다며 이 길을 택했다.', '이단 재판에서 형을 면해 준 은인을 아직 찾는다.', '기도보다 붕대를 더 자주 드는 사제다.'],
    thief: ['가난한 자에게서는 훔치지 않는다고 스스로에게 말한다.', '옛 이름이 있다. 오래전 그 이름으로 불리던 자들을 피해 이곳까지 왔다.', '감옥에서 나온 지 석 달. 손버릇은 아직 그대로다.']
  };

  /* ══ 2. 세력(나라)과 적대 ═════════════════════ */
  var FALLBACK = ['아실 왕국', '카인 공국', '요른 제국', '도로 왕국', '에렌 자유시', '가렌 부족연맹'];
  function kingdomNames() {
    var out = [];
    (window.KINGDOMS || []).forEach(function (k) { if (k && k.name) out.push(k.name); });
    return out.length ? out : FALLBACK;
  }
  function factionFor(place, salt) {
    var list = kingdomNames();
    var i = hh((place || '') + '|' + (salt || '')) % list.length;
    return list[i];
  }
  /* 적국 짝: 나라 목록에서 서로 먼 두 곳을 묶는다 (같은 나라가 되지 않게) */
  function rivalOf(name) {
    var list = kingdomNames();
    var i = list.indexOf(name);
    if (i < 0) return list[0];
    var j = (i + 5 + (i % 3)) % list.length;
    if (j === i) j = (i + 1) % list.length;
    return list[j];
  }
  var NEUTRAL = '자유 용병단';
  function isEnemy(a, b) { if (!a || !b || a === b) return false; return rivalOf(a) === b || rivalOf(b) === a; }

  /* ══ 3. 세상 기억(성장·포로·자유) ════════════ */
  function W() {
    if (!G) return { npcs: {}, mon: {}, captives: {}, home: '' };
    if (!G.world) G.world = {};
    var w = G.world;
    if (!w.npcs) w.npcs = {};
    if (!w.mon) w.mon = {};
    if (!w.captives) w.captives = {};
    if (!w.recruited) w.recruited = {};
    if (!w.freed) w.freed = {};
    if (!w.campFreed) w.campFreed = {};
    if (!w.pending) w.pending = [];
    return w;
  }
  V.world = W;
  /* v32: 다른 파일(동료 영임·수배)이 적국인지 알아볼 수 있게 드러낸다 */
  V.isEnemy = isEnemy; V.rivalOf = rivalOf;
  window.isEnemy = window.isEnemy || isEnemy;

  function lvNeed(lv) { return 14 + lv * 5; }
  function xpAdd(rec, n) {
    rec.xp = (rec.xp || 0) + (n || 0) * 0.35;         /* 나보다 훨씬 더디게 */
    var guard = 0;
    while (rec.xp >= lvNeed(rec.lv || 1) && (rec.lv || 1) < 40 && guard++ < 8) {
      rec.xp -= lvNeed(rec.lv || 1); rec.lv = (rec.lv || 1) + 1;
      rec.up = (rec.up || 0) + 1;
    }
  }
  function tierOf(lv) { return lv >= 10 ? 3 : lv >= 5 ? 2 : 1; }
  function titleOf(jobId, lv) {
    var j = JOB[jobId] || JOB.adventurer;
    return j.promo[tierOf(lv) - 1] || j.n;
  }
  function titleOfP(p) { return (p && p.title) ? p.title : titleOf(p ? p.job : 'adventurer', p ? p.lv : 1); }

  /* 한 사람의 고정된 신상: 같은 자리·같은 이름은 늘 같은 사람 */
  function person(uid, seedKey, o) {
    o = o || {};
    var w = W();
    var rec = w.npcs[uid];
    var R = rngOf(hh(seedKey || uid));
    if (!rec) {
      var jobId = o.job || pick(R, JOBS).id;
      var j = JOB[jobId];
      var fem = R() < .42;
      var nm = pick(R, fem ? NAME_F : NAME_M);
      var lv = o.lv || 1;
      rec = w.npcs[uid] = {
        uid: uid, name: nm, job: jobId, fem: fem ? 1 : 0, lv: lv, xp: 0,
        place: o.place || (G ? G.place : ''), faction: o.faction || NEUTRAL,
        trait: pick(R, TRAITS), bio: pick(R, BIOS[jobId] || BIOS.adventurer),
        home: o.home || '', born: (G ? G.day : 1), saved: 0
      };
      rec.rank = R() < .18 ? 1 : 0;
      if (rec.rank) rec.lv = Math.max(rec.lv, lv + 3);
    } else {
      if (o.lv && rec.lv < o.lv) rec.lv = o.lv;
      if (o.job && rec.job !== o.job) rec.job = o.job;
      if (o.faction) rec.faction = o.faction;
    }
    if (!rec.bio) rec.bio = pick(R, BIOS[rec.job] || BIOS.adventurer);
    if (!rec.trait) rec.trait = pick(R, TRAITS);
    return rec;
  }
  V.person = person;

  /* ══ 4. 일터의 살림(모루·가마솥·좌판·광맥…) ══ */
  var PROP27 = {
    forge: { src: 'img/town/anvil.webp', h: 1.05, n: '모루', solid: .42 },
    furnace: { src: 'img/town/dwarf_furnace.webp', h: 1.9, n: '화덕', solid: .8 },
    fire: { src: 'img/town/orc_bonfire.webp', h: 1.2, n: '모닥불', solid: .5 },
    pot: { src: 'img/town/cauldron.webp', h: .85, n: '가마솥', solid: .35 },
    stall: { src: 'img/town/stall_red.webp', h: 2.1, n: '좌판', solid: 1.0 },
    barrel: { src: 'img/town/barrel.webp', h: .95, n: '통', solid: .35 },
    crate: { src: 'img/town/crate.webp', h: .8, n: '상자', solid: .45 },
    ore: { src: 'img/town/rock_ore.webp', h: 1.35, n: '광맥', solid: .8 },
    stump: { src: 'img/field/stump.webp', h: .55, n: '그루터기' },
    herb: { src: 'img/field/herb.webp', h: .6, n: '약초밭' },
    shrine: { src: 'img/town/elf_shrine.webp', h: 1.9, n: '작은 신당', solid: .6 },
    tent: { src: 'img/town/monster_tent.webp', h: 1.7, n: '막사', solid: .9 },
    guardpost: { src: 'img/town/guardpost.webp', h: 1.7, n: '초소', solid: .6 },
    board: { src: 'img/town/board.webp', h: 1.6, n: '게시판', solid: .4 },
    well: { src: 'img/town/well.webp', h: 1.2, n: '우물', solid: .7 }
  };
  var SITE = {
    /* v32: 들판에는 들판에서 사는 이들만 둔다.
       대장장이·요리사 같은 공방 장인은 마을·성채 안에서만 일한다. */
    stall: { n: '행상인의 좌판', props: [['stall', 0, -0.4], ['barrel', 1.4, 0.5], ['crate', -1.4, 0.4]], job: 'trader', n2: 2 },
    mine: { n: '광산 입구', props: [['ore', 0, 0], ['ore', 1.6, -0.5], ['crate', -1.3, 0.6], ['barrel', 1.2, 0.9]], job: 'miner', n2: 3 },
    wood: { n: '벌목터', props: [['stump', 0, 0], ['stump', 1.5, 0.3], ['crate', -1.3, 0.4]], job: 'woodman', n2: 2 },
    herb: { n: '약초밭', props: [['herb', 0, 0], ['herb', 1.3, 0.4], ['herb', -1.0, 0.8]], job: 'herbalist', n2: 2 },
    hunter: { n: '사냥꾼 야영지', props: [['fire', 0, 0.2], ['crate', -1.4, 0.7], ['stump', 1.5, 0.6]], job: 'hunter', n2: 2 },
    trail: { n: '길손 쉼터', props: [['board', 0, -0.4], ['crate', 1.4, 0.5]], job: 'adventurer', n2: 2 },
    outlaw: { n: '무법자 막사', props: [['tent', 0, -0.4], ['crate', 1.4, 0.5]], job: 'thief', n2: 2 },
    shrine: { n: '작은 신당', props: [['shrine', 0, -0.4], ['board', -1.4, 0.5]], job: 'priest', n2: 1 },
    patrol: { n: '초소', props: [['guardpost', 0, -0.3], ['board', 1.3, 0.3]], job: 'soldier', n2: 3 },
    /* v33: 장인은 모루·가마솥 위에 겹쳐 서지 않는다.
       소품은 일터 자리(중심)에 두고, 일하는 사람은 stand 만큼 비켜 선다. */
    forge: { n: '대장간 자리', props: [['furnace', -1.25, -0.9], ['forge', 0.6, -0.3], ['barrel', 1.8, -0.75]], stand: [-0.2, 0.75], job: 'smith', n2: 2 },
    pot: { n: '모닥불 부엌', props: [['fire', -1.15, -0.1], ['pot', -0.35, -0.45], ['crate', 1.25, -0.2]], stand: [0.6, 0.7], job: 'cook', n2: 2 }
  };

  /* 전투 그림: 사람은 그 사람의 붓그림이 그대로 서게 한다 */
  if (window.btl2 && window.btl2.monFig) {
    var _monFig = window.btl2.monFig;
    window.btl2.monFig = function (art) {
      if (art && String(art).indexOf('img/') === 0) return art;
      return _monFig(art);
    };
  }
  /* 이 사람과 맞붙을 적을 만든다: 이름·그림·단계가 그 사람 그대로 */
  function foeOf(p, opt) {
    if (!p) return 'guard';
    var id = 'v27_' + String(p.uid || p.name).replace(/[^a-z0-9]/gi, '_');
    var base = Math.max(1, p.lv || 1);
    var j = JOB[p.job] || JOB.soldier;
    MON[id] = {
      id: id, name: titleOfP(p) + ' ' + p.name, lv: base,
      hp: 34 + base * 9, atk: 5 + base * 1.6, def: 2 + base * .9, agi: 5 + Math.min(9, base * .4),
      exp: 8 + base * 4, gold: 4 + base * 3, art: j.src || 'img/btl/ally-guard.png',
      family: '인간', rank: '일반', capturable: true,
      moves: [{ n: '겨눈다', t: 'atk', m: 1.0 }, { n: '받아친다', t: 'atk', m: 1.15 }],
      drops: [['potion', 1, 40]], desc: '이 들판에서 만난 사람.'
    };
    return id;
  }
  V.foeOf = foeOf;

  /* ══ 5. 그리기: 일하는 도구와 표식 ═══════════ */
  /* ── 일하는 손: 도구가 어깨·손목에서 크게 돌아 내리친다 (v30) ──
     대장장이 망치는 뒤로 크게 젖혔다가 모루로 내리꽂고, 나무꾼 도끼·광부
     곡괭이는 허리 높이에서 힘차게 내려가며, 요리사 국자는 가마솥을 젓는다. */
  function toolPaint(g, sc, a, pos) {
    var S = window.ISO ? ISO.scale() : 24;
    var k = a.tool || 'axe';
    if (k === 'none') return;
    var act = a.act || null;
    var p = act ? Math.max(0, Math.min(1, act.p == null ? 0 : act.p)) : (0.5 + Math.sin(a.ph || 0) * 0.5);
    var dir = a.dir || 1;
    var S1 = Math.max(1, S * 0.06);
    var handX, handY, ang;
    if (act) {
      /* 치켜들기(-) → 내리치기(+) */
      if (k === 'hammer') {
        /* 자루가 발밑→머리 위→모루로 크게 돈다 */
        if (p < 0.44) { var kw = p / 0.44; ang = 2.95 - kw * 2.75; }
        else if (p < 0.60) { var ks = (p - 0.44) / 0.16; ang = 0.20 + ks * 1.32; }
        else { var kr = (p - 0.60) / 0.40; ang = 1.52 + kr * 0.45; }
        handX = pos.x + dir * S * 0.24; handY = pos.y - S * 0.63;
      } else if (k === 'axe') {
        if (p < 0.52) ang = 3.05 - (p / 0.52) * 2.8;
        else if (p < 0.68) ang = 0.25 + ((p - 0.52) / 0.16) * 1.7;
        else ang = 1.95 - ((p - 0.68) / 0.32) * 0.25;
        handX = pos.x + dir * S * 0.24;
        handY = pos.y - S * 0.6;
      } else if (k === 'pick') {
        if (p < 0.5) ang = 3.05 - (p / 0.5) * 2.85;
        else if (p < 0.66) ang = 0.2 + ((p - 0.5) / 0.16) * 1.8;
        else ang = 2.0 - ((p - 0.66) / 0.34) * 0.25;
        handX = pos.x + dir * S * 0.24;
        handY = pos.y - S * 0.6;
      } else if (k === 'ladle') {
        ang = 1.9 + Math.sin(p * 6.2832) * 0.5;
        handX = pos.x + dir * (S * 0.3 + Math.cos(p * 6.2832) * S * 0.14);
        handY = pos.y - S * (0.86 + Math.sin(p * 12.566) * 0.03);
      } else if (k === 'bow') {
        ang = -0.6 + Math.sin(p * 6.2832) * 0.1;
        handX = pos.x + dir * S * 0.34; handY = pos.y - S * 0.88;
      } else {
        ang = 0.3 + Math.sin(p * 6.2832) * 0.4;
        handX = pos.x + dir * S * 0.3; handY = pos.y - S * 0.86;
      }
    } else {
      ang = dir * (0.30 + Math.sin(a.ph || 0) * 0.62);
      handX = pos.x + dir * S * 0.26; handY = pos.y - S * 0.92;
    }
    /* 자루를 쥔 손: 그림의 손 위에 작은 주먹을 얹어 도구가 떠 보이지 않게 */
    if (act) {
      g.save();
      g.fillStyle = '#b98a63';
      g.beginPath(); g.ellipse(handX, handY, Math.max(2.2, S * .075), Math.max(2, S * .062), 0, 0, 6.2832); g.fill();
      g.strokeStyle = 'rgba(60,38,22,.55)'; g.lineWidth = Math.max(.7, S * .01); g.stroke();
      g.restore();
    }
    g.save();
    g.translate(handX, handY);
    if (dir < 0) g.scale(-1, 1);
    g.rotate(ang);
    var L = S * (k === 'hammer' ? 0.62 : k === 'axe' ? 0.58 : k === 'pick' ? 0.62 : k === 'ladle' ? 0.36 : 0.5);
    /* 자루: 손에서 머리로 가늘어지는 나무 */
    var grad = g.createLinearGradient(0, 0, 0, -L);
    grad.addColorStop(0, '#5a3a22'); grad.addColorStop(.35, '#7d5530'); grad.addColorStop(.75, '#9a6c3e'); grad.addColorStop(1, '#6a4526');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(-S * .032, 0); g.lineTo(S * .032, 0); g.lineTo(S * .022, -L + S * .04); g.lineTo(-S * .022, -L + S * .04); g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(30,18,10,.55)'; g.lineWidth = Math.max(.7, S * .008); g.stroke();
    g.strokeStyle = 'rgba(255,226,180,.22)'; g.lineWidth = Math.max(.6, S * .009);
    g.beginPath(); g.moveTo(-S * .012, -S * .02); g.lineTo(-S * .008, -L + S * .05); g.stroke();
    /* 손잡이 감개 */
    g.strokeStyle = 'rgba(56,38,24,.85)'; g.lineWidth = Math.max(1, S * .012);
    for (var gi = 0; gi < 3; gi++) { g.beginPath(); g.moveTo(-S * .034, -S * .035 - gi * S * .035); g.lineTo(S * .034, -S * .05 - gi * S * .035); g.stroke(); }
    var steel = g.createLinearGradient(-S * .2, -L, S * .2, -L * .7);
    steel.addColorStop(0, '#4d565e'); steel.addColorStop(.42, '#c3ccd2'); steel.addColorStop(.7, '#8b959c'); steel.addColorStop(1, '#424a50');
    if (k === 'hammer') {
      /* 쇠머리: 앞뒤로 두툼하고 위가 반듯한 검은 쇠 */
      g.save();
      g.translate(0, -L);
      var wdt = S * .24, hgt = S * .15;
      var hg = g.createLinearGradient(0, -hgt * .7, 0, hgt * .7);
      hg.addColorStop(0, '#8d979e'); hg.addColorStop(.35, '#5d666d'); hg.addColorStop(.75, '#3a4147'); hg.addColorStop(1, '#242a2f');
      g.fillStyle = hg;
      g.beginPath();
      g.moveTo(-wdt, -hgt * .62); g.lineTo(wdt * .78, -hgt * .72); g.lineTo(wdt, -hgt * .18);
      g.lineTo(wdt, hgt * .55); g.lineTo(wdt * .78, hgt * .72); g.lineTo(-wdt, hgt * .6);
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(12,10,8,.9)'; g.lineWidth = Math.max(.8, S * .01); g.stroke();
      /* 윗면 볕 */
      g.fillStyle = 'rgba(228,236,240,.42)';
      g.beginPath(); g.moveTo(-wdt * .92, -hgt * .55); g.lineTo(wdt * .72, -hgt * .65); g.lineTo(wdt * .86, -hgt * .42); g.lineTo(-wdt * .92, -hgt * .34); g.closePath(); g.fill();
      /* 때린 자리 */
      g.fillStyle = 'rgba(255,246,212,.5)';
      g.beginPath(); g.ellipse(-wdt * .78, 0, S * .035, hgt * .5, 0, 0, 6.2832); g.fill();
      g.restore();
    } else if (k === 'axe') {
      g.fillStyle = steel;
      g.beginPath();
      g.moveTo(0, -L + S * .04); g.quadraticCurveTo(S * .26, -L - S * .08, S * .33, -L + S * .18);
      g.quadraticCurveTo(S * .15, -L + S * .16, 0, -L + S * .14);
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(18,13,8,.85)'; g.lineWidth = Math.max(.8, S * .01); g.stroke();
      g.fillStyle = 'rgba(255,248,224,.4)';
      g.beginPath(); g.moveTo(S * .27, -L - S * .05); g.lineTo(S * .32, -L + S * .16); g.lineTo(S * .28, -L + S * .16); g.closePath(); g.fill();
      g.fillStyle = 'rgba(50,34,18,.8)';
      g.fillRect(-S * .05, -L + S * .02, S * .1, S * .1);
    } else if (k === 'pick') {
      g.strokeStyle = '#aab4bb'; g.lineWidth = Math.max(2, S * .055); g.lineCap = 'round';
      g.beginPath(); g.moveTo(-S * .25, -L + S * .04); g.quadraticCurveTo(0, -L - S * .12, S * .25, -L + S * .04); g.stroke();
      g.strokeStyle = 'rgba(20,14,9,.55)'; g.lineWidth = Math.max(1, S * .018);
      g.beginPath(); g.moveTo(-S * .25, -L + S * .04); g.quadraticCurveTo(0, -L - S * .12, S * .25, -L + S * .04); g.stroke();
      g.fillStyle = 'rgba(255,248,226,.45)';
      g.beginPath(); g.moveTo(-S * .25, -L + S * .04); g.lineTo(0, -L - S * .11); g.lineTo(0, -L - S * .04); g.closePath(); g.fill();
      g.fillStyle = 'rgba(50,34,18,.8)';
      g.fillRect(-S * .045, -L + S * .01, S * .09, S * .1);
    } else if (k === 'ladle') {
      g.fillStyle = '#9aa2a8';
      g.beginPath(); g.ellipse(0, -L, S * .12, S * .075, 0, 0, 6.2832); g.fill();
      g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 1; g.stroke();
    } else if (k === 'bow') {
      g.strokeStyle = 'rgba(70,46,26,.95)'; g.lineWidth = Math.max(1.6, S * .045);
      g.beginPath(); g.arc(S * .06, -L * .52, L * .38, -1.85, 1.1); g.stroke();
      g.strokeStyle = 'rgba(232,220,192,.7)'; g.lineWidth = .9;
      g.beginPath(); g.moveTo(S * .06 + Math.cos(-1.85) * L * .38, -L * .52 + Math.sin(-1.85) * L * .38);
      g.lineTo(S * .06 + Math.cos(1.1) * L * .38, -L * .52 + Math.sin(1.1) * L * .38); g.stroke();
    }
    g.restore();
    /* 내리치는 결: 자루를 따라 짧게 스치는 빛 */
    if (act && (k === 'hammer' || k === 'axe' || k === 'pick') && p > 0.47 && p < 0.63) {
      var tr = 1 - Math.abs((p - 0.55) / 0.08);
      if (tr > 0) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = 'rgba(255,244,210,' + (tr * .20) + ')';
        g.lineWidth = Math.max(1, S * .02);
        g.beginPath(); g.moveTo(handX, handY); g.lineTo(handX + Math.sin(ang) * L * .8 * (dir < 0 ? -1 : 1), handY - Math.cos(ang) * L * .8); g.stroke();
        g.restore();
      }
    }
    /* 일격의 잔결(옛 방식) */
    if (!act && k !== 'bow' && k !== 'ladle') {
      var sw = Math.sin(a.ph || 0);
      var tr2 = Math.max(0, 1 - Math.abs(sw) * 1.5);
      if (tr2 > .18) {
        g.strokeStyle = 'rgba(246,236,208,' + (tr2 * .28) + ')';
        g.lineWidth = Math.max(1, S * .035);
        g.beginPath();
        g.arc(pos.x + (dir) * S * .3, pos.y - S * .92, S * .78, -2.3 + dir * .2, -0.55 + dir * .2);
        g.stroke();
      }
    }
  }
  V.toolPaint = toolPaint;

  /* 사람 그림 캐시: 큰 붓그림을 한 번 줄여 두고 그린다 (화면이 무겁지 않게) */
  var SPR = {};
  function spriteOf(src) {
    if (!src) return null;
    var k = src;
    if (SPR[k]) return SPR[k];
    var im = (window.ISO && ISO.img) ? ISO.img(src) : null;
    if (!im || !im.__ok) return null;
    var H = 84, W = Math.max(6, Math.round(H * im.naturalWidth / im.naturalHeight));
    try {
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var c = cv.getContext('2d');
      c.imageSmoothingEnabled = true;
      try { c.imageSmoothingQuality = 'high'; } catch (e) { }
      c.drawImage(im, 0, 0, W, H);
      SPR[k] = cv;
      return cv;
    } catch (e) { return im; }
  }
  function npcPaint(g, sc, a, pos) {
    var S = window.ISO ? ISO.scale() : 24;
    var im = spriteOf(a.src) || ((window.ISO && ISO.img) ? ISO.img(a.src) : null);
    if (!im) return;
    var hpx = (a.h || 1.7) * S * 1.25;
    var wpx = hpx * (im.width / im.height);
    g.save();
    g.globalAlpha = .34; g.fillStyle = 'rgba(6,5,3,.6)';
    g.beginPath(); g.ellipse(pos.x, pos.y, wpx * .22, hpx * .06, 0, 0, 6.2832); g.fill();
    g.restore();
    var px = pos.x, py = pos.y;
    if (a.recoil > 0) { px -= (a.dir || 1) * hpx * .07 * Math.min(1, a.recoil * 3); }
    if (a.down) {
      g.save();
      g.translate(px, py); g.rotate(a.rot || -1.15);
      g.drawImage(im, -wpx / 2, -hpx, wpx, hpx);
      g.restore();
      return;
    }
    var drawn = 0;
    if (window.MOTION) {
      try {
        MOTION.fig(g, im, {
          src: a.src, x: px, y: py, hpx: hpx, flip: a.dir || 1, alpha: 1,
          ph: a.phase || 0, moving: !!a.moving, running: !!(a.running || (a.moving && (a.spd || 0) > 1.2)),
          lean: (a.lean || 0) + (a.recoil > 0 ? -(a.dir || 1) * 0.18 * Math.min(1, a.recoil * 3) : 0),
          actP: a.actP, t: sc.t
        });
        drawn = 1;
      } catch (e) { }
    }
    if (!drawn) {
      var bob = a.moving ? Math.abs(Math.sin(a.phase || 0)) * hpx * .035 : Math.sin((sc.t || 0) * 1.35 + a.x * 2.1) * .6;
      g.save();
      g.translate(px, py - bob);
      if ((a.dir || 1) < 0) g.scale(-1, 1);
      if (a.moving) g.rotate(Math.sin(a.phase || 0) * .02 * (a.dir || 1));
      g.drawImage(im, -wpx / 2, -hpx, wpx, hpx);
      g.restore();
    }
    /* 전투하는 손의 무기: 휘두르는 동안 크게 돈다 */
    if (a.wpn === 'claw' && !a.bound && !a.down) drawWpn27(g, sc, a, px, py, hpx);
  }
  /* 손에 든 병장기 */
  function drawWpn27(g, sc, a, posx, posy, hpx) {
    var S = window.ISO ? ISO.scale() : 24;
    var k = a.wpn, dir = a.dir || 1;
    var p = 1;
    if (a.swing > 0) p = 1 - Math.min(1, a.swing / .30);
    var ang = -1.1;
    if (k === 'spear') ang = -0.55 + p * 1.0;
    else if (k === 'bow') ang = -0.5;
    else if (k === 'dagger') ang = -0.9 + p * 2.2;
    else if (k === 'claw') ang = -1.2 + p * 2.6;
    else ang = -1.45 + p * 2.9;
    var hx = posx + dir * S * .26, hy = posy - S * .78;
    g.save();
    g.translate(hx, hy);
    if (dir < 0) g.scale(-1, 1);
    g.rotate(ang);
    if (k === 'bow') {
      g.strokeStyle = 'rgba(72,48,28,.95)'; g.lineWidth = Math.max(1.6, S * .045);
      g.beginPath(); g.arc(S * .04, -S * .38, S * .4, -1.9, 1.05); g.stroke();
      g.strokeStyle = 'rgba(230,220,196,.7)'; g.lineWidth = .9;
      g.beginPath(); g.moveTo(S * .04 + Math.cos(-1.9) * S * .4, -S * .38 + Math.sin(-1.9) * S * .4);
      g.lineTo(S * .04 + Math.cos(1.05) * S * .4, -S * .38 + Math.sin(1.05) * S * .4); g.stroke();
    } else if (k === 'claw') {
      g.strokeStyle = '#d8d2c2'; g.lineWidth = Math.max(1.4, S * .035); g.lineCap = 'round';
      for (var ci = 0; ci < 3; ci++) {
        g.beginPath(); g.moveTo(-S * .03 + ci * S * .05, 0); g.lineTo(-S * .10 + ci * S * .07, -S * .34); g.stroke();
      }
    } else {
      var L = k === 'spear' ? S * 1.35 : k === 'dagger' ? S * .42 : S * .82;
      var steel = g.createLinearGradient(-S * .06, 0, S * .06, 0);
      steel.addColorStop(0, '#5b656c'); steel.addColorStop(.45, '#e2e9ec'); steel.addColorStop(1, '#6d777e');
      g.fillStyle = steel;
      g.beginPath();
      if (k === 'spear') {
        g.moveTo(-S * .03, -S * .2); g.lineTo(S * .03, -S * .2); g.lineTo(0, -L); g.closePath();
      } else {
        g.moveTo(-S * .045, -S * .12); g.lineTo(S * .045, -S * .12); g.lineTo(S * .035, -L * .93); g.lineTo(0, -L); g.lineTo(-S * .035, -L * .93); g.closePath();
      }
      g.fill();
      g.strokeStyle = 'rgba(20,14,9,.7)'; g.lineWidth = 1; g.stroke();
      g.fillStyle = '#6b5133';
      g.fillRect(-S * .09, -S * .14, S * .18, S * .05);
      g.fillRect(-S * .035, -S * .10, S * .07, S * .12);
    }
    g.restore();
    /* 검기 호 */
    if (a.swing > .12 && k !== 'bow') {
      var tr = Math.min(1, a.swing / .3);
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = 'rgba(255,246,214,' + (tr * .55) + ')';
      g.lineWidth = Math.max(1.6, S * .055);
      g.beginPath(); g.arc(hx, hy, (k === 'spear' ? S * 1.1 : S * .8), -2.1, 0.8, false); g.stroke();
      g.restore();
    }
  }
  V.npcPaint = npcPaint;

  function markPaint(kind, color) {
    return function (g, sc, it, pos) {
      var S = window.ISO ? ISO.scale() : 24;
      var pulse = .5 + .5 * Math.sin(sc.t * (kind === 'clash' ? 4.2 : 2.6));
      var col = color || (kind === 'clash' ? 'rgba(226,104,66,' : 'rgba(214,178,96,');
      var gr = g.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, S * 2.1);
      gr.addColorStop(0, col + (0.30 + pulse * .16) + ')');
      gr.addColorStop(1, col + '0)');
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(pos.x, pos.y, S * 2.1, S * 2.1 * .55, 0, 0, 6.2832); g.fill();
      g.strokeStyle = col + (0.5 + pulse * .3) + ')'; g.lineWidth = Math.max(1.6, S * .07);
      g.beginPath(); g.ellipse(pos.x, pos.y, S * (1.05 + pulse * .35), S * (.48 + pulse * .16), 0, 0, 6.2832); g.stroke();
      var cy = pos.y - S * 2.05;
      g.save(); g.translate(pos.x, cy);
      g.fillStyle = 'rgba(22,14,10,.88)';
      g.beginPath(); g.arc(0, 0, S * .64, 0, 6.2832); g.fill();
      g.strokeStyle = col + '.95)'; g.lineWidth = Math.max(1.6, S * .07); g.stroke();
      if (kind === 'clash') {
        /* 엇갈린 두 칼 */
        g.strokeStyle = '#f2e6c8'; g.lineWidth = Math.max(2, S * .08); g.lineCap = 'round';
        g.beginPath(); g.moveTo(-S * .3, S * .26); g.lineTo(S * .26, -S * .3);
        g.moveTo(S * .3, S * .28); g.lineTo(-S * .26, -S * .26); g.stroke();
      } else {
        /* 곡괭이와 사슬 */
        g.strokeStyle = '#e8d9b0'; g.lineWidth = Math.max(2, S * .075); g.lineCap = 'round';
        g.beginPath(); g.moveTo(0, S * .34); g.lineTo(0, -S * .34); g.stroke();
        g.beginPath(); g.moveTo(-S * .32, -S * .26); g.quadraticCurveTo(0, -S * .5, S * .32, -S * .26); g.stroke();
        g.strokeStyle = 'rgba(226,180,110,.9)'; g.lineWidth = Math.max(1.4, S * .04);
        g.beginPath(); g.arc(-S * .06, S * .04, S * .14, 0, 6.2832); g.stroke();
        g.beginPath(); g.arc(S * .12, S * .2, S * .14, 0, 6.2832); g.stroke();
      }
      g.restore();
    };
  }

  /* 묶인 사람: 빛이 죽은 몸, 손목의 밧줄, 발목의 사슬 */
  function boundPaint(g, sc, a, pos) {
    var im = window.ISO ? ISO.img(a.src) : null;
    if (!im || !im.__ok) return;
    var S = window.ISO ? ISO.scale() : 24;
    var hpx = (a.h || 1.7) * S * 1.25;
    var wpx = hpx * (im.naturalWidth / im.naturalHeight);
    g.save();
    g.globalAlpha = .32; g.fillStyle = 'rgba(6,5,3,.6)';
    g.beginPath(); g.ellipse(pos.x, pos.y, hpx * .2, hpx * .07, 0, 0, 6.2832); g.fill();
    g.restore();
    try { g.filter = 'saturate(.5) brightness(.84)'; } catch (e) { }
    var bdrawn = 0;
    if (window.MOTION) {
      try {
        MOTION.fig(g, im, { src: a.src, x: pos.x, y: pos.y, hpx: hpx, flip: a.dir || -1, alpha: 1, ph: a.phase || 0, moving: !!a.moving, lean: 0, actP: a.actP, t: sc.t });
        bdrawn = 1;
      } catch (e) { }
    }
    if (!bdrawn) {
      g.save();
      g.translate(pos.x, pos.y - (a.moving ? Math.abs(Math.sin(a.phase || 0)) * hpx * .03 : 0));
      if ((a.dir || -1) < 0) g.scale(-1, 1);
      g.drawImage(im, -wpx / 2, -hpx, wpx, hpx);
      g.restore();
    }
    g.filter = 'none';
    g.strokeStyle = 'rgba(198,172,122,.92)'; g.lineWidth = Math.max(1, S * .035);
    g.beginPath(); g.moveTo(-wpx * .15, -hpx * .52); g.lineTo(wpx * .15, -hpx * .5); g.stroke();
    g.strokeStyle = 'rgba(64,54,44,.95)'; g.lineWidth = Math.max(1.2, S * .045);
    g.beginPath(); g.ellipse(-wpx * .09, -hpx * .06, wpx * .09, hpx * .018, 0, 0, 6.2832); g.stroke();
    g.beginPath(); g.ellipse(wpx * .09, -hpx * .04, wpx * .09, hpx * .018, 0, 0, 6.2832); g.stroke();
  }

  function ropePaint(g, sc, a, pos) {
    var S = window.ISO ? ISO.scale() : 24;
    if (!a.ends || !a.ends.length) return;
    for (var i = 0; i < a.ends.length; i++) {
      var e = a.ends[i];
      if (!e || e.hidden) continue;
      var p2 = window.ISO ? ISO.toScreen(e.x, e.y) : null;
      if (!p2) continue;
      g.strokeStyle = 'rgba(120,92,58,.85)'; g.lineWidth = Math.max(1.2, S * .045);
      g.beginPath();
      g.moveTo(pos.x + (a.dir || 1) * S * .18, pos.y - S * .78);
      g.quadraticCurveTo((pos.x + p2.x) / 2, Math.min(pos.y, p2.y) - S * .42, p2.x, p2.y - S * .78);
      g.stroke();
    }
  }

  /* ══ 6. 들판에 사람과 일터 세우기 ════════════ */
  function freeSpot(sc, x, y, rad) {
    if (x < 3.2 || y < 8.4 || x > sc.W - 3.2 || y > sc.H - 3.2) return false;
    var rd = sc.W * 0.5 + Math.sin(y / sc.H * 3.14) * sc.W * 0.1;
    if (Math.abs(x - rd) < (rad || 1.6)) return false;
    var i;
    if (sc.water) for (i = 0; i < sc.water.length; i++) { var wa = sc.water[i]; if (Math.hypot(wa.x - x, wa.y - y) < wa.r + 2.4) return false; }
    for (i = 0; i < sc.items.length; i++) {
      var it = sc.items[i];
      if (it.gone) continue;
      if ((it.kind === 'gate' || it.kind === 'check' || it.kind === 'raid' || it.kind === 'battle' || it.kind === 'convoy') && Math.hypot(it.x - x, it.y - y) < 4.5) return false;
      if (it.solid && Math.hypot(it.x - x, it.y - y) < 1.6) return false;
    }
    for (i = 0; i < sc.actors.length; i++) {
      var a = sc.actors[i];
      if (a.solid && Math.hypot(a.x - x, a.y - y) < 1.5) return false;
    }
    return true;
  }

  /* 일터·노역장 자리를 숲에서 비워 낸다 (나무·덤불에 가리지 않게) */
  function clearArea(sc, x, y, r) {
    var i;
    for (i = sc.items.length - 1; i >= 0; i--) {
      var it = sc.items[i];
      if (it.gone) continue;
      if (it.kind !== 'tree' && it.kind !== 'stump') continue;
      if (Math.hypot(it.x - x, it.y - y) < r) { it.gone = 1; try { if (window.ISO) ISO.removeItem(it.key); } catch (e) { } }
    }
    for (i = sc.actors.length - 1; i >= 0; i--) {
      var a = sc.actors[i];
      if (a.w27 || a.w27fx) continue;
      if (a.kind !== 'bush' && a.kind !== 'rock' && a.kind !== 'tree') continue;
      if (Math.hypot(a.x - x, a.y - y) < r) a.hidden = 1;
    }
    var placed = [];
    for (i = 0; i < sc.items.length; i++) {
      var m = sc.items[i];
      if (m.gone || m.solid) continue;
      if (Math.hypot(m.x - x, m.y - y) < r * .9) placed.push(m);
    }
    placed.forEach(function (m) { m.gone = 1; try { if (window.ISO) ISO.removeItem(m.key); } catch (e) { } });
  }

  function addProp(sc, key, x, y) {
    var P = PROP27[key]; if (!P) return null;
    var a = {
      kind: 'prop', src: P.src, x: x, y: y, h: P.h, dir: 1, a: 1,
      solid: P.solid || 0, solidR: P.solid ? .55 : 0, w27p: 1,
      /* v32: 소품은 제 발치보다 조금 뒤에 서는 것으로 셈해
         앞에서 일하는 일꾼이 소품에 가려지지 않게 한다 */
      sortDy: -(0.22 + (P.h || 1) * 0.12)
    };
    sc.actors.push(a);
    return a;
  }

  function seedField(sc) {
    var R = rngOf(hh('v27|' + G.place + '|' + (G.day > 0 ? 1 : 0)));
    var r = REG[G.place] || { lv: 3 };
    var regLv = Math.max(1, r.lv || 3);
    var local = factionFor(G.place, 'local');
    var rival = rivalOf(local);
    if (!G.world || !G.world.home) { W().home = local; }
    var sites = ['herb', 'wood', 'stall', 'patrol'];
    if ((r.gathers && (r.gathers.ore || r.gathers.stone)) || /canyon|peaks|ruins|fortress|tomb|rock|mine/.test(G.place)) sites.push('mine');
    if (/forest|swamp|plains|hill|canyon/.test(G.place)) sites.push('hunter');
    if (regLv >= 6) sites.push('outlaw');
    sites.push('trail');
    if (sites.indexOf('patrol') < 0) sites.push('patrol');
    sites = sites.filter(function (v, i) { return sites.indexOf(v) === i; });
    /* 일터 자리 잡기 */
    var placed = [];
    var stationList = [];
    var attempts = 0;
    while (stationList.length < Math.min(7, sites.length) && attempts++ < 220) {
      var kind = sites[stationList.length % sites.length];
      var sx = 8 + R() * (sc.W - 16), sy = 12 + R() * (sc.H - 18);
      if (!freeSpot(sc, sx, sy, 2.6)) continue;
      var far = false;
      for (var p = 0; p < placed.length; p++) if (Math.hypot(placed[p][0] - sx, placed[p][1] - sy) < 6.4) { far = true; break; }
      if (far) continue;
      placed.push([sx, sy]);
      stationList.push({ kind: kind, x: sx, y: sy, S: SITE[kind] });
    }
    var rec = sc.__v27 = sc.__v27 || {};
    rec.field = 1; rec.local = local; rec.rival = rival; rec.stations = stationList;
    rec.npcs = []; rec.fx = []; rec.sites = [];

    /* 일터마다 살림을 놓고 사람을 세운다 */
    /* 단계 고른 분포: 싸우는 이는 땅의 위험을 따르고, 장인·주민은
       초보부터 장인까지 고루 섞인다 (한 들판에 1~3, 4~8, 9+ 가 함께) */
    var lvSeed = rngOf(hh('lv27|' + G.place));
    var lvCount = 0;
    function lvFor(jobId) {
      var combat = /soldier|archer|hunter|adventurer|thief/.test(jobId);
      var t = (lvCount++ * 7 % 10) / 10 + lvSeed() * .35;
      if (t >= 1) t -= 1;
      if (combat) {
        if (t < .3) return cl(Math.round(regLv * .55) + 1, 1, 22);
        if (t < .62) return cl(regLv - 3 + Math.floor(lvSeed() * 5), 2, 24);
        return cl(regLv + 1 + Math.floor(lvSeed() * 4), 3, 26);
      }
      if (t < .42) return 1 + Math.floor(lvSeed() * 3);
      if (t < .78) return 4 + Math.floor(lvSeed() * 5);
      return cl(9 + Math.floor(lvSeed() * 5) + Math.floor(regLv * .18), 9, 24);
    }
    function nextLv(jobId) { return lvFor(jobId); }

    stationList.forEach(function (st, si) {
      var S = st.S;
      clearArea(sc, st.x, st.y, /forest|swamp/.test(G.place) ? 7.6 : 5.2);
      S.props.forEach(function (pr) {
        var a = addProp(sc, pr[0], st.x + pr[1], st.y + pr[2]);
        if (a) rec.sites.push(a);
      });
      var n = S.n2 || 2;
      for (var k = 0; k < n; k++) {
        var ang = (k / n) * 6.2832 + si;
        var ox = st.x + Math.cos(ang) * 1.5, oy = st.y + Math.sin(ang) * 1.4;
        var jobId = S.job;
        if (st.kind === 'patrol') jobId = k === 0 ? 'soldier' : (k === 1 ? 'archer' : 'soldier');
        if (st.kind === 'shrine') jobId = 'priest';
        var uid = 'f|' + G.place + '|' + si + '|' + k;
        var px0 = ox, py0 = oy;
        if (st.kind === 'wood') { px0 = st.x + (k === 0 ? 0.62 : 1.95); py0 = st.y + (k === 0 ? 0.8 : 1.15); }
        else if (st.kind === 'mine') { px0 = st.x + (k === 0 ? 0.8 : -0.6); py0 = st.y + (k === 0 ? 0.9 : 1.2); }
        else if (st.kind === 'hunter') { px0 = st.x + (k === 0 ? 1.25 : -1.0); py0 = st.y + (k === 0 ? 0.95 : 1.25); }
        else if (st.kind === 'trail') { px0 = st.x + (k === 0 ? 1.15 : -0.95); py0 = st.y + (k === 0 ? 0.85 : 1.3); }
        else if (st.kind === 'outlaw') { px0 = st.x + (k === 0 ? 1.35 : -1.15); py0 = st.y + (k === 0 ? 0.85 : 1.15); }
        else if (st.kind === 'stall') { px0 = st.x + (k === 0 ? 1.4 : -0.3); py0 = st.y + (k === 0 ? 0.95 : 1.25); }
        var p = person(uid, uid + '|' + st.kind + '|' + k, {
          job: jobId, lv: nextLv(jobId), place: G.place,
          faction: (st.kind === 'patrol') ? local : (k === n - 1 && R() < .5 ? NEUTRAL : local),
          home: G.place
        });
        /* 무법자는 따로 */
        if (st.kind === 'patrol' && k === 2 && R() < .25) { p.job = 'thief'; p.faction = NEUTRAL; }
        spawnWorker(sc, rec, p, { x: px0, y: py0 }, st, k);
      }
    });

    /* 사냥꾼·모험가는 일터 없이 들판을 돈다 */
    var roamN = 2;
    for (var ri = 0; ri < roamN; ri++) {
      var u2 = 'f|' + G.place + '|r|' + ri;
      var job2 = ri < 2 ? 'hunter' : (ri < 4 ? 'adventurer' : (R() < .5 ? 'hunter' : 'adventurer'));
      var p2 = person(u2, u2, {
        job: job2, lv: nextLv(job2), place: G.place,
        faction: ri === 3 && R() < .35 ? NEUTRAL : local, home: G.place
      });
      var ax = 10 + R() * (sc.W - 20), ay = 14 + R() * (sc.H - 22);
      spawnWorker(sc, rec, p2, { x: ax, y: ay }, null, ri);
    }
    /* 적국 무리: 들판을 가로지르는 병사·약탈자 */
    spawnRivalSquad(sc, rec, rival, local);

    /* 노역장(광산·벌목) */
    seedCamp(sc, rec, local);
    try { growMonsters(sc); } catch (e) { }
    applyPending(sc, rec);
    /* 적국끼리·짐승과 사람의 교전 자리 */
    seedClash(sc, rec, rival, local);
  }

  /* 지난 전투의 결말을 이 들판에 다시 세운다 (전투 화면을 다녀와도 남는다) */
  function applyPending(sc, rec) {
    var w = W();
    if (!w.pending || !w.pending.length) return;
    var keep = [];
    w.pending.forEach(function (q) {
      if (!q || q.place !== G.place) { keep.push(q); return; }
      if (q.kind === 'clash') {
        var camp = rec.camp;
        var added = 0;
        (q.names || []).forEach(function (nm, i) {
          if (!camp) return;
          var cw = addCaptive(sc, camp, { job: q.jobs ? q.jobs[i] : 'soldier', lv: q.lvs ? q.lvs[i] : 3, faction: q.loser, name: nm, place: G.place }, camp.cap.length);
          cw.p.name = nm; added++;
        });
        if (camp && camp.item) camp.item.sub = '포로 ' + camp.cap.length + '명 · 값이나 구출';
        if (added) toast(q.winner + '이(가) ' + q.loser + '을(를) 이겼다 · 포로 ' + added + '명을 노역장으로 끌고 갔다');
        G.flags['v27clashDone|' + G.place + '|' + G.day] = 1;
      } else if (q.kind === 'camp') {
        if (rec.camp && rec.camp.item) rec.camp.item.sub = '포로 0명 · 빈 노역장';
        if (q.freed) toast('노역장의 포로 ' + q.freed + '명을 풀어 주었다');
      }
    });
    w.pending = keep;
  }

  /* 들판의 짐승도 날이 지나면 자라 상위 개체로 진화한다 */
  var MON_CHAIN = { wolf: ['direwolf', 'wolfalpha'], bugbear: ['bugbearchief'] };
  function growMonsters(sc) {
    var w = W();
    if (!w.mon) w.mon = {};
    for (var i = 0; i < sc.items.length; i++) {
      var it = sc.items[i];
      if (!it || it.gone) continue;
      if (it.kind !== 'mob' && it.kind !== 'hunt') continue;
      var base0 = it.id;
      var key = 'm|' + G.place + '|' + base0;
      var m = w.mon[key];
      if (!m) { m = w.mon[key] = { xp: 0, lv: (MON[base0] && MON[base0].lv) || 1, base: base0 }; continue; }
      var preLv = (MON[base0] && MON[base0].lv) || 1;
      var grown = Math.max(0, (m.lv || preLv) - preLv);
      var base = base0;
      var chain = MON_CHAIN[base0];
      if (chain) {
        if (grown >= 8 && chain[1] && window.MON[chain[1]]) base = chain[1];
        else if (grown >= 3 && chain[0] && window.MON[chain[0]]) base = chain[0];
      }
      if (base !== it.id && window.MON[base]) {
        it.id = base;
        it.src = (window.btl2 && btl2.monFig) ? btl2.monFig(MON[base].art) : it.src;
      }
      if (!window.MON[base]) continue;
      var nm = MON[base].name;
      var hh0 = { wolf: 1.05, bear: 1.75, boar: 1.0, deer: 1.6, hare: 0.45, falcon: 0.5, goblin: 1.2, raider: 1.75, skeleton: 1.6, ghost: 1.75, golem: 2.1, dragon: 2.9, treant: 2.7, slime: 0.7, spider: 0.6 }[MON[base].art] || 1.2;
      if (grown >= 4 && !/큰|우두머리/.test(nm)) {
        it.label = (grown >= 9 ? '우두머리 ' : '큰 ') + nm;
        it.h = hh0 * (grown >= 9 ? 1.24 : 1.12);
        it.sub = '몬스터 · ' + Math.max(MON[base].lv, m.lv) + '단계 · ' + (grown >= 9 ? '무리의 우두머리' : '자라난 개체');
        it.grown = grown;
        it.miniCol = 'rgba(214,116,92,.95)';
      } else {
        it.label = nm;
      }
    }
  }

  function spawnWorker(sc, rec, p, home, st, idx) {
    var j = JOB[p.job] || JOB.adventurer;
    var src = j.src;
    if (p.job === 'smith') src = 'img/btl/smith30.png';
    if (j.src2 && tierOf(p.lv) >= 2 && p.job !== 'smith') src = j.src2;
    var a = {
      kind: 'npc', src: src, x: home.x, y: home.y, h: p.fem ? 1.66 : 1.74,
      dir: 1, wander: 0, speed: .58, moving: 0, phase: Math.random() * 6,
      home: { x: home.x, y: home.y }, w27: 1, uid: p.uid, paint: npcPaint
    };
    sc.actors.push(a);
    var it = {
      key: 'w27|' + p.uid, kind: 'npc', id: p.uid, x: home.x, y: home.y, stand: 1.55,
      label: titleOfP(p) + ' ' + p.name + ' · ' + p.lv + '단계', sub: '말을 건다',
      tone: p.faction === rec.rival ? '#ffc0a8' : '#dfe8f2', mini: false, w27: 1, follow: a, h: a.h
    };
    sc.items.push(it);
    var w = {
      p: p, a: a, it: it, st: st, seat: st ? { x: home.x, y: home.y } : null,
      state: st ? 'toWork' : 'roam', t: .6 + Math.random() * 2.2, act: 0, actT: 0, ph: 0,
      tool: toolOf(p.job), dir: home.x < sc.W / 2 ? 1 : -1, prod: 0, home: { x: home.x, y: home.y },
      wp: null, wpT: 0
    };
    rec.npcs.push(w);
    /* 일하는 손놀림 그림(도구) */
    var fx = {
      kind: 'fx', x: home.x, y: home.y + .04, h: .1, dir: a.dir, w27fx: 1, player: null,
      tool: toolOf(p.job), ph: 0, paint: toolPaint, hidden: 1
    };
    sc.actors.push(fx);
    w.fx = fx;
    return w;
  }
  function toolOf(jobId) {
    return ({ hunter: 'bow', cook: 'ladle', smith: 'hammer', herbalist: 'ladle', woodman: 'axe', miner: 'pick', trader: 'none', adventurer: 'axe', soldier: 'none', archer: 'none', priest: 'none', thief: 'axe' })[jobId] || 'axe';
  }

  function spawnRivalSquad(sc, rec, rival, local) {
    var R = rngOf(hh('vsq|' + G.place + '|' + (G.day || 1)));
    var regLv = Math.max(1, (REG[G.place] || {}).lv || 3);
    if (R() < .06) return;
    var n = 2 + (R() < .5 ? 1 : 0);
    var x0 = 8 + R() * (sc.W - 16), y0 = 14 + R() * (sc.H - 20);
    var squad = [];
    for (var i = 0; i < n; i++) {
      var uid = 'f|' + G.place + '|x|' + i;
      var job = i === 0 ? 'soldier' : (i === 1 ? 'archer' : (R() < .5 ? 'soldier' : 'thief'));
      var p = person(uid, uid, { job: job, lv: Math.max(2, Math.round(regLv * .7) + Math.floor(R() * 5)), place: G.place, faction: rival, home: G.place });
      if (!p.squad) p.squad = 1;
      var w = spawnWorker(sc, rec, p, { x: x0 + (i - 1) * .9, y: y0 + (i % 2) * .7 }, null, 10 + i);
      w.rival = 1; w.state = 'march';
      w.wp = { x: 6 + R() * (sc.W - 12), y: 12 + R() * (sc.H - 18) };
      squad.push(w);
    }
    rec.rivalSquad = squad;
    rec.rivalName = rival;
  }

  /* ── 노역장 ─────────────────────────────── */
  function seedCamp(sc, rec, local) {
    var regLv = Math.max(1, (REG[G.place] || {}).lv || 3);
    var mine = /canyon|peaks|ruins|fortress|tomb|rock|mine/.test(G.place) || /광산/.test((REG[G.place] || {}).name || '');
    var wood = !mine && /forest|swamp/.test(G.place);
    var cx = sc.W * .76, cy = sc.H * .68;
    var ok = false;
    for (var t = 0; t < 60; t++) {
      if (freeSpot(sc, cx, cy, 2.2)) { ok = true; break; }
      cx = 6 + Math.random() * (sc.W - 12); cy = 14 + Math.random() * (sc.H - 18);
    }
    if (!ok) { cx = sc.W * .2; cy = sc.H * .7; }
    var camp = rec.camp = { x: cx, y: cy, kind: mine ? '광산' : (wood ? '벌목장' : '성벽 보수장'), guards: [], cap: [], item: null };
    clearArea(sc, cx, cy, /forest|swamp/.test(G.place) ? 8.4 : 6.4);
    var props = mine ? ['ore', 'ore', 'crate', 'barrel'] : (wood ? ['stump', 'stump', 'crate', 'barrel'] : ['ore', 'stump', 'crate', 'barrel']);
    props.forEach(function (k, i) {
      var a = addProp(sc, k, cx + (i - 1.5) * 1.05, cy - .4 + (i % 2) * .8);
      if (a) rec.sites.push(a);
    });
    addProp(sc, 'tent', cx - 2.6, cy - .6);
    addProp(sc, 'board', cx + 2.5, cy - .5);
    /* 감시병 둘 */
    for (var g = 0; g < 2; g++) {
      var uid = 'f|' + G.place + '|g|' + g;
      var p = person(uid, uid, { job: 'soldier', lv: Math.max(3, Math.round(regLv * .6) + g), place: G.place, faction: local, home: G.place });
      var w = spawnWorker(sc, rec, p, { x: cx + (g ? 1.9 : -1.9), y: cy + 1.1 }, null, 20 + g);
      w.campGuard = 1; w.state = 'stand'; w.guardAt = { x: cx + (g ? 1.9 : -1.9), y: cy + 1.1 };
      camp.guards.push(w);
    }
    /* 처음부터 잡혀 있는 포로 2~4명 */
    var R = rngOf(hh('vcap|' + G.place + '|' + (G.day || 1)));
    var n = 2 + Math.floor(R() * 3);
    n = Math.max(0, n - (W().campFreed[G.place] || 0));
    for (var i = 0; i < n; i++) addCaptive(sc, camp, {
      job: pick(R, ['hunter', 'woodman', 'miner', 'trader', 'adventurer', 'herbalist']),
      lv: 1 + Math.floor(R() * 8),
      faction: R() < .5 ? rivalOf(local) : NEUTRAL,
      place: G.place
    }, i);
    var it = {
      key: 'v27camp|' + G.place, kind: 'v27camp', x: cx, y: cy + 2.1, stand: 2.0,
      label: '노역장 · ' + camp.kind, sub: '포로 ' + camp.cap.length + '명 · 값이나 구출',
      tone: '#e8d4b0', miniCol: 'rgba(210,178,120,.95)', w: 1, d: 1
    };
    it.paint = markPaint('camp', 'rgba(210,170,96,');
    sc.items.push(it); camp.item = it;
  }

  function addCaptive(sc, camp, o, idx, at) {
    var uid = 'c|' + G.place + '|' + (camp.cap.length) + '|' + (o.job || 'x');
    var p = person(uid, uid + '|' + (o.name || ''), {
      job: o.job || 'woodman', lv: o.lv || 2, place: G.place,
      faction: o.faction || NEUTRAL, home: o.place || G.place
    });
    if (o.name) p.name = o.name;
    p.captive = 1; p.uid = uid;
    var a = {
      kind: 'npc', src: p.fem ? 'img/btl/villager-f.png' : 'img/btl/villager-m.png', x: (at ? at.x : camp.x + (idx % 3) * .95 - .95), y: (at ? at.y : camp.y + 1.4 + Math.floor(idx / 3) * .8),
      h: p.fem ? 1.64 : 1.72, dir: -1, wander: 0, moving: 0, phase: Math.random() * 6, w27: 1, uid: uid
    };
    a.bound = 1;
    a.paint = boundPaint;
    sc.actors.push(a);
    var w = {
      p: p, a: a, it: null, camp: camp, state: 'work', t: .5, act: 0, actT: 0, ph: 0,
      tool: camp.kind === '광산' ? 'pick' : 'axe', dir: -1, home: { x: a.x, y: a.y }, fx: null
    };
    var fx = {
      kind: 'fx', x: a.x, y: a.y + .04, h: .1, dir: -1, w27fx: 1, tool: w.tool, ph: 0, paint: toolPaint, hidden: 1
    };
    sc.actors.push(fx); w.fx = fx;
    camp.cap.push(w);
    return w;
  }

  /* ── 적국·짐승 교전 ────────────────────────── */
  function seedClash(sc, rec, rival, local) {
    var R = rngOf(hh('vclash|' + G.place + '|' + (G.day || 1)));
    var hour = (G && G.hour !== undefined) ? G.hour : 12;
    if (hour < 6 || hour > 21) return;
    if (G.flags['v27clashDone|' + G.place + '|' + G.day]) return;
    if (R() > .82) return;
    var cx = 12 + R() * (sc.W - 24), cy = 16 + R() * (sc.H - 24);
    for (var t = 0; t < 40 && !freeSpot(sc, cx, cy, 3.2); t++) { cx = 10 + Math.random() * (sc.W - 20); cy = 14 + Math.random() * (sc.H - 22); }
    var mob = null;
    var pool = ((REG[G.place] || {}).mobs || []).filter(function (id) { return MON[id]; });
    if (pool.length && R() < .45) mob = pool[Math.floor(R() * pool.length)];
    var sides = [];
    /* 1) 적국 병사 대 우리 병사  2) 짐승 대 사람 */
    if (mob) {
      var m = MON[mob];
      sides.push(mkSide(sc, rec, 'monster', mob, 2 + Math.floor(R() * 2), cx - 2.6, cy, m.name, 'img/btl/' + (FIG27(m.art) || 'wolf') + '.png'));
      sides.push(mkSide(sc, rec, local, 'soldier', 3, cx + 2.6, cy, local + ' 순찰대', null));
    } else {
      sides.push(mkSide(sc, rec, local, 'soldier', 3, cx - 2.6, cy, local + ' 병사', null));
      sides.push(mkSide(sc, rec, rival, 'soldier', 3, cx + 2.6, cy, rival + ' 병사', null));
    }
    if (!sides[0] || !sides[1]) return;
    var it = {
      key: 'v27clash|' + G.place, kind: 'v27clash', x: cx, y: cy - .2, stand: 2.2,
      label: '교전 중', sub: sides[0].name + ' 대 ' + sides[1].name, tone: '#ffc48a',
      miniCol: 'rgba(255,140,60,.98)', w: 1, d: 1, v27side: [sides[0], sides[1]]
    };
    it.paint = markPaint('clash', 'rgba(226,104,66,');
    sc.items.push(it);
    rec.clash = { x: cx, y: cy, sides: sides, item: it, phase: 'march', t: 0, hit: 0 };
  }
  function FIG27(art) {
    /* v51: 그림표(btl2.monFig)를 그대로 지난다 — 박쥐·뱀·오크가 사람으로 서지 않게 */
    if (window.btl2 && window.btl2.monFig) {
      return String(window.btl2.monFig(art) || '').replace(/^.*\//, '').replace(/\.png$/, '');
    }
    return ({ wolf: 'wolf', fox: 'wolf', deer: 'deer', boar: 'boar', bear: 'bear', goblin: 'goblin', orc: 'goblin', skeleton: 'skeleton', slime: 'slime', spider: 'spider', treant: 'treant', ghost: 'ghost', golem: 'golem', dragon: 'dragon', human: 'raider', bandit: 'raider', knight: 'raider' })[art] || 'raider';
  }
  function mkSide(sc, rec, faction, jobId, n, x, y, name, src) {
    var side = { faction: faction, name: name, units: [], hp: 0, maxHp: 0 };
    for (var i = 0; i < n; i++) {
      var uid = 'f|' + G.place + '|c|' + name + '|' + i;
      var p = person(uid, uid, { job: jobId === 'monster' ? 'adventurer' : jobId, lv: 4 + Math.floor(Math.random() * 8), place: G.place, faction: faction === 'monster' ? NEUTRAL : faction, home: G.place });
      if (jobId === 'monster') {
        p.monId = faction === 'monster' ? null : null;
      }
      var a = {
        kind: 'npc', src: src || (JOB[jobId] ? JOB[jobId].src : 'img/btl/raider.png'),
        x: x + (i - (n - 1) / 2) * 1.0, y: y + (i % 2) * .8, h: 1.76, dir: x < sc.W / 2 ? 1 : -1,
        wander: 0, moving: 0, phase: Math.random() * 6, w27: 1, uid: uid, paint: npcPaint
      };
      if (jobId === 'monster') { a.kind = 'mob'; a.src = src; a.h = 1.2; }
      a.wpn = jobId === 'monster' ? 'claw' : jobId === 'archer' ? 'bow' : jobId === 'thief' ? 'dagger' : (jobId === 'adventurer' || jobId === 'hunter') ? 'spear' : 'sword';
      a.swing = 0; a.recoil = 0;
      sc.actors.push(a);
      var hp = 26 + p.lv * 7;
      side.units.push({ ac: a, p: p, hp: hp, maxHp: hp, down: 0 });
      side.hp += hp; side.maxHp += hp;
    }
    side.id = name;
    return side;
  }

  /* ══ 7. 매 틱: 일하고, 싸우고, 끌려간다 ═══════ */
  function walkTo(a, x, y, sp, dt) {
    var dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy) || .001;
    if (d < .12) { a.moving = 0; return true; }
    var st = Math.min(d, sp * dt);
    a.x += dx / d * st; a.y += dy / d * st;
    a.moving = 1; a.running = sp > 1.2;
    var s = dx - dy;
    if (Math.abs(s) > .06) a.dir = s < 0 ? -1 : 1;
    if (window.GAIT && GAIT.gait(a, st)) {
      var sc0 = window.ISO && ISO.scene();
      if (sc0 && sc0.dust) for (var dq = 0; dq < 2; dq++) sc0.dust.push({ x: a.x + (Math.random() - .5) * .35, y: a.y + (Math.random() - .5) * .25, r: .06 + Math.random() * .1, a: .3, vx: (Math.random() - .5) * .18, vy: (Math.random() - .2) * .14 });
    }
    return false;
  }
  function stand(a) { a.moving = 0; a.phase = (a.phase || 0) + .02; }

  /* 일하는 몸짓: 도구를 든 팔·허리가 크게 젖혔다 내리찍는다 (v30) */
  function actDur(tool) {
    return tool === 'hammer' ? 1.5 : tool === 'axe' ? 1.65 : tool === 'pick' ? 1.35 : tool === 'ladle' ? 1.2 : tool === 'bow' ? 1.5 : 1.4;
  }
  function anvilOf(w, sc) {
    if (w.anvil !== undefined) return w.anvil;
    var best = null, bd = 3.4;
    for (var i = 0; i < sc.actors.length; i++) {
      var a = sc.actors[i];
      var src = String(a.src || '');
      if (!/anvil|furnace|cauldron|stump|rock_ore/i.test(src)) continue;
      var d = Math.hypot(a.x - w.a.x, a.y - w.a.y);
      if (d < bd) { bd = d; best = a; }
    }
    w.anvil = best || null;
    return w.anvil;
  }
  /* 한 번 내리친 자리: 불티·돌가루·나무 부스러기·충격 고리 */
  function workHit(w, sc) {
    var a = w.a, tool = w.tool, dir = a.dir || 1;
    var ax = a.x + dir * 0.5, ay = a.y + 0.08;
    var anvil = (tool === 'hammer' || tool === 'pick' || tool === 'axe') ? anvilOf(w, sc) : null;
    if (anvil) { ax = anvil.x + 0.05; ay = anvil.y; }
    try {
      if (tool === 'hammer') {
        ISO.spark(ax, ay, 0.95, '#fff3cc', 10, 0.8);
        ISO.spark(ax, ay, 0.95, '#ffd070', 14, 1.05);
        ISO.spark(ax, ay, 0.95, '#ff8a2e', 10, 1.3);
        ISO.ring(ax, ay, { r0: .3, r1: 1.7, c: '#ffc46a', a: .75, life: .5, w: 2.8, fast: 11 });
        ISO.ring(ax, ay, { r0: .15, r1: 1.35, c: '#fff3d0', a: .75, life: .3, w: 2.2, fast: 14 });
        ISO.flash(ax, ay, 0.95, 1.05, '#ffd9a0', .34);
        /* v44: 망치질에 화면을 흔들면 눈이 피곤하다 — 불티와 소리만 남긴다 */
        sfx('mace', { gain: .55 });
      } else if (tool === 'axe') {
        ISO.spark(ax, ay, 0.65, '#e8c48a', 8, 0.8);
        ISO.spark(ax, ay, 0.65, '#a87a46', 8, 0.9);
        ISO.spark(ax, ay, 0.7, '#6f4a26', 6, 1.0);
        ISO.ring(ax, ay, { r0: .2, r1: 1.1, c: '#d8b07a', a: .5, life: .34, w: 1.9, fast: 13 });
        ISO.flash(ax, ay, 0.55, 0.55, '#ffd9a0', .18);
        ISO.shakeTree(ax, ay, 6.0);
        sfx('chop', { gain: .5 });
      } else if (tool === 'pick') {
        ISO.spark(ax, ay, 0.6, '#e6e0d0', 9, 0.9);
        ISO.spark(ax, ay, 0.6, '#9a9484', 9, 1.1);
        ISO.spark(ax, ay, 0.6, '#ffd9a0', 4, 0.7);
        ISO.ring(ax, ay, { r0: .2, r1: 1.2, c: '#e0d4bc', a: .55, life: .34, w: 2.0, fast: 13 });
        ISO.flash(ax, ay, 0.55, 0.5, '#f4ead2', .2);
        sfx('pick', { gain: .55 });
      } else if (tool === 'ladle') {
        for (var i = 0; i < 3; i++) sc.dust.push({ x: a.x + dir * .6 + (Math.random() - .5) * .3, y: a.y - .55, r: .18 + Math.random() * .16, a: .26, vx: (Math.random() - .5) * .18, vy: -.5 });
        sfx('cook', { gain: .4 });
      } else if (tool === 'bow') {
        ISO.spark(ax, ay, 0.9, '#dfe8c0', 4, 0.6);
        sfx('arrow', { gain: .4 });
      }
    } catch (e) { }
    for (var dq = 0; dq < 3; dq++) {
      sc.dust.push({ x: a.x + (Math.random() - .5) * .7, y: a.y + (Math.random() - .5) * .4, r: .12 + Math.random() * .18, a: .34, vx: (Math.random() - .5) * .5, vy: (Math.random() - .2) * .2 });
    }
  }
  V.workHit = workHit;
  function workBeat(w, dt, sc) {
    var a = w.a, fx = w.fx;
    if (!w.dur) w.dur = actDur(w.tool);
    w.actT = (w.actT || 0) + dt;
    if (w.actT >= w.dur) { w.actT -= w.dur; w.hitDone = 0; }
    var p = Math.max(0, Math.min(1, w.actT / w.dur));
    a.moving = 0;
    if (w.state === 'stand') { a.actP = null; if (fx) fx.hidden = 1; return; }
    a.actP = p;
    var anv = (w.tool === 'hammer' || w.tool === 'axe' || w.tool === 'pick') ? anvilOf(w, sc) : null;
    if (anv && Math.abs(anv.x - a.x) > 0.2) a.dir = anv.x > a.x ? 1 : -1;
    a.phase = (a.phase || 0) + dt * 1.2;
    if (fx) {
      fx.x = a.x; fx.y = a.y + .04; fx.dir = a.dir || 1;
      fx.ph = p * 6.2832; fx.hidden = (a.cull || a.hidden) ? 1 : 0;
      fx.act = { tool: w.tool, p: p };
    }
    if (!w.hitDone && p >= 0.62) { w.hitDone = 1; workHit(w, sc); xpAdd(w.p, .55); }
    /* 일하는 결실은 조금씩 쌓인다 */
    w.acc = (w.acc || 0) + dt;
    if (w.acc > 2.6) { w.acc = 0; xpAdd(w.p, .25); }
  }
  function idleFx(w) { if (w.fx) w.fx.hidden = 1; }

  function tickField(sc, dt) {
    var R = sc.__v27; if (!R) return;
    var p = sc.party;
    var hour = (G && G.hour !== undefined) ? G.hour : 12;
    var night = hour >= 21 || hour < 5;
    var i, w;

    /* 화면이 버거우면(느린 기기) 가까운 사람부터 그린다 */
    R.fpsT = (R.fpsT || 0) + dt; R.fpsN = (R.fpsN || 0) + 1;
    if (R.fpsT > 2.4) { R.avgDt = R.fpsT / R.fpsN; R.low = R.avgDt > 0.045; R.fpsT = 0; R.fpsN = 0; }
    var cutD = 1e9;
    if (R.low) {
      var ds = [];
      for (i = 0; i < R.npcs.length; i++) { var wi = R.npcs[i]; if (!wi.gone) ds.push(Math.hypot(wi.a.x - p.x, wi.a.y - p.y)); }
      ds.sort(function (a, b) { return a - b; });
      cutD = ds.length > 14 ? ds[14] : 1e9;
    }
    /* 이 들판의 사람들 */
    for (i = 0; i < R.npcs.length; i++) {
      w = R.npcs[i];
      var sp0 = window.ISO ? ISO.toScreen(w.a.x, w.a.y) : null;
      var off = !!sp0 && (sp0.x < -70 || sp0.x > (sc.w || 400) + 70 || sp0.y < -110 || sp0.y > (sc.h || 600) + 90);
      var far = R.low && Math.hypot(w.a.x - p.x, w.a.y - p.y) > cutD + .01;
      w.a.cull = off || far;
      if (!w.gone && !w.a.w27gone) w.a.hidden = w.a.cull ? 1 : 0;
      if (w.fx) w.fx.hidden = (w.a.cull || w.state !== 'work') ? 1 : 0;
      if (w.gone) continue;
      if (w.it) { w.it.x = w.a.x; w.it.y = w.a.y; }
      if (w.state === 'stand') { stand(w.a); idleFx(w); continue; }
      if (w.state === 'march') {
        if (!w.wp) { w.wp = { x: w.a.x + (Math.random() - .5) * 10, y: w.a.y + (Math.random() - .5) * 10 }; }
        var arrived = walkTo(w.a, w.wp.x, w.wp.y, .85, dt);
        if (arrived) { w.wp = null; w.state = 'roam'; w.t = 1 + Math.random() * 3; }
        idleFx(w);
        continue;
      }
      if (w.state === 'toWork') {
        var seat = w.seat || w.home;
        if (walkTo(w.a, seat.x, seat.y, 1.15, dt)) { w.state = 'work'; w.t = .4; }
        idleFx(w);
        continue;
      }
      if (w.state === 'work') {
        if (night && w.st && w.st.kind !== 'patrol' && Math.random() < dt * .04) { w.state = 'rest'; w.t = 4; continue; }
        workBeat(w, dt, sc);
        /* 사냥꾼은 일터에만 있지 않는다: 짐승을 찾아 나선다 */
        if (w.p.job === 'hunter' && Math.random() < dt * .05) {
          var prey = nearestPrey(sc, w.a);
          if (prey) { w.state = 'stalk'; w.prey = prey; w.strike = 0; }
        }
        if (w.p.job === 'adventurer' && Math.random() < dt * .04) {
          var foe = nearestMob(sc, w.a, 16);
          if (foe) { w.state = 'stalk'; w.prey = foe; w.strike = 0; }
        }
        continue;
      }
      if (w.state === 'rest') {
        stand(w.a); idleFx(w);
        w.t -= dt;
        if (w.t <= 0) { w.state = 'work'; w.t = .6; }
        continue;
      }
      if (w.state === 'stalk') {
        var pr = w.prey;
        if (!pr || pr.gone || pr.dead) { w.state = 'toWork'; w.prey = null; continue; }
        if (walkTo(w.a, pr.x, pr.y, 1.5, dt) || Math.hypot(w.a.x - pr.x, w.a.y - pr.y) < 1.5) {
          w.strike = (w.strike || 0) + dt;
          w.a.moving = 1; w.a.phase = Math.abs(Math.sin(w.strike * 6)) * Math.PI;
          if (w.fx) { w.fx.x = w.a.x; w.fx.y = w.a.y + .04; w.fx.ph = w.strike * 6; w.fx.hidden = 0; }
          if (w.strike > .5 && !w.hit1) {
            w.hit1 = 1;
            try { ISO.burst(pr.x, pr.y - .3, '#d8b070', 5, .3); } catch (e) { }
          }
          if (w.strike > 1.6) {
            /* 잡았다: 짐승은 사라지고 전리품이 남는다 */
            try { ISO.burst(pr.x, pr.y, '#c0503a', 6, .3); } catch (e) { }
            pr.gone = 1; try { ISO.removeItem(pr.key); } catch (e) { }
            sc.items.push({
              key: 'loot27|' + Math.round(pr.x * 10) + '|' + Math.round(pr.y * 10), kind: 'loot',
              id: pr.id || 'wolf', x: pr.x, y: pr.y, src: pr.src, h: .7, stand: 1.2, rot: -1.2, alpha: .95,
              label: '전리품', sub: '거둬 간다', tone: '#ffdca8', miniCol: 'rgba(255,190,120,.95)'
            });
            xpAdd(w.p, 7); w.prod = (w.prod || 0) + 1;
            w.prey = null; w.hit1 = 0; w.state = 'toWork';
            if (Math.random() < .3) toast(w.p.name + '이(가) ' + (JOB[w.p.job] ? JOB[w.p.job].n : '사냥꾼') + ' 일을 마쳤다');
          }
          continue;
        }
        idleFx(w);
        continue;
      }
      if (w.state === 'roam') {
        w.t -= dt;
        if (w.t <= 0) { w.wp = { x: cl(w.home.x + (Math.random() - .5) * 16, 4, sc.W - 4), y: cl(w.home.y + (Math.random() - .5) * 16, 10, sc.H - 3) }; w.state = 'march2'; }
        stand(w.a); idleFx(w);
        continue;
      }
      if (w.state === 'march2') {
        if (walkTo(w.a, w.wp.x, w.wp.y, .8, dt)) { w.state = 'roam'; w.t = 1 + Math.random() * 4; }
        idleFx(w);
        continue;
      }
      if (w.state === 'flee') {
        var ff = w.fleeFrom || { x: p.x, y: p.y };
        var dx2 = w.a.x - ff.x, dy2 = w.a.y - ff.y, dd2 = Math.hypot(dx2, dy2) || .01;
        walkTo(w.a, cl(w.a.x + dx2 / dd2 * 3, 3, sc.W - 3), cl(w.a.y + dy2 / dd2 * 3, 9, sc.H - 3), 1.8, dt);
        idleFx(w);
        w.t -= dt; if (w.t <= 0) { w.state = 'roam'; w.t = 2; }
        continue;
      }
    }

    /* 교전 */
    tickClash(sc, R, dt);
    /* 포로단과 노역 */
    tickCamp(sc, R, dt);
    /* 적국 무리의 선공 */
    preempt(sc, R, dt);
    /* 참전한 전투의 결과 */
    settleBattle(sc, R);
  }

  function nearestPrey(sc, a) {
    var best = null, bd = 18;
    for (var i = 0; i < sc.items.length; i++) {
      var it = sc.items[i];
      if (it.gone || (it.kind !== 'hunt' && it.kind !== 'wild')) continue;
      var d = Math.hypot(it.x - a.x, it.y - a.y);
      if (d < bd) { bd = d; best = it; }
    }
    return best;
  }
  function nearestMob(sc, a, r) {
    var best = null, bd = r || 15;
    for (var i = 0; i < sc.items.length; i++) {
      var it = sc.items[i];
      if (it.gone || it.kind !== 'mob') continue;
      var d = Math.hypot(it.x - a.x, it.y - a.y);
      if (d < bd) { bd = d; best = it; }
    }
    return best;
  }

  function tickClash(sc, R, dt) {
    var C = R.clash; if (!C || C.done) return;
    C.t += dt;
    var A = C.sides[0], B = C.sides[1];
    function center(side) {
      var x = 0, y = 0, n = 0;
      side.units.forEach(function (u) { if (u.down) return; x += u.ac.x; y += u.ac.y; n++; });
      if (!n) return { x: C.x, y: C.y };
      return { x: x / n, y: y / n };
    }
    var ca = center(A), cb = center(B);
    var dx = cb.x - ca.x, dy = cb.y - ca.y, d = Math.hypot(dx, dy) || .01;
    function step(side, toward, sp) {
      side.units.forEach(function (u, i) {
        if (u.down) return;
        var tx = toward.x + (i - (side.units.length - 1) / 2) * .9;
        var ty = toward.y + (i % 2 ? .8 : -.8);
        var ax = u.ac.x - tx, ay = u.ac.y - ty, ad = Math.hypot(ax, ay);
        u.ac.swing = Math.max(0, (u.ac.swing || 0) - dt);
        u.ac.recoil = Math.max(0, (u.ac.recoil || 0) - dt);
        if (ad > 1.3) {
          var st = Math.min(ad - 1.15, sp * dt);
          u.ac.x -= ax / ad * st; u.ac.y -= ay / ad * st;
          u.ac.moving = 1;
          u.ac.running = sp > 1.1;
          if (window.GAIT) GAIT.gait(u.ac, st);
          u.ac.dir = u.ac.x < toward.x ? 1 : -1;
        } else {
          u.ac.moving = 0;
          u.ac.dir = u.ac.x < toward.x ? 1 : -1;
        }
      });
    }
    if (C.phase === 'march') {
      if (d > 2.5) { step(A, cb, 1.5); step(B, ca, 1.5); }
      else { C.phase = 'fight'; C.hit = 0; }
    } else if (C.phase === 'fight') {
      step(A, cb, .4); step(B, ca, .4);
      C.hit -= dt;
      if (C.hit <= 0) {
        C.hit = .32 + Math.random() * .26;
        var who = Math.random() < .5 ? A : B, other = who === A ? B : A;
        var unit = who.units.filter(function (u) { return !u.down; })[0];
        var tgt = other.units.filter(function (u) { return !u.down; });
        if (unit && tgt.length) {
          var tu = tgt[Math.floor(Math.random() * tgt.length)];
          tu.hp -= 6 + Math.random() * 9;
          who.hp -= 2;
          /* v30: 칼을 휘두르고, 맞은 몸이 젖혀지며, 불티와 충격 고리가 터진다 */
          try {
            unit.ac.swing = .30; unit.ac.dir = unit.ac.x < tu.ac.x ? 1 : -1;
            tu.ac.recoil = .30;
            var cx = tu.ac.x, cy = tu.ac.y - .1;
            ISO.swipe(cx + (unit.ac.dir || 1) * .1, cy, { r: .62, a0: -2.2, a1: .75, c: '#fff2ce', life: .2 });
            ISO.spark(cx, cy, .75, '#ffe2a8', 6, .7);
            ISO.spark(cx, cy, .7, '#ff8f4a', 4, .9);
            ISO.ring(cx, cy, { r0: .12, r1: 1.0, c: '#ffbf88', a: .6, life: .28, w: 2.0, fast: 15 });
            ISO.flash(cx, cy, .78, .5, '#ffe0b0', .18);
            ISO.shake(.16);
            sfx(Math.random() < .5 ? 'sword' : 'hit', { gain: .28 });
          } catch (e) { }
          if (tu.hp <= 0 && !tu.down) { tu.down = 1; tu.ac.down = 1; tu.ac.rot = -1.15; other.hp -= 8; }
        }
      }
      var la = A.units.filter(function (u) { return !u.down; }).length;
      var lb = B.units.filter(function (u) { return !u.down; }).length;
      if (!la || !lb || C.t > 26) resolveClash(sc, R, C, !lb ? A : (!la ? B : (Math.random() < .5 ? A : B)));
    }
  }
  function resolveClash(sc, R, C, win) {
    C.done = 1;
    var lose = win === C.sides[0] ? C.sides[1] : C.sides[0];
    if (!win || !lose || win === lose) { win = C.sides[0]; lose = C.sides[1]; }
    var taken = 0, fallen = 0, capList = [];
    lose.units.forEach(function (u, i) {
      if (u.down || (u.hp <= 0)) { fallen++; u.ac.down = 1; u.ac.rot = -1.15; return; }
      if (taken < 2 && Math.random() < .75) {
        taken++;
        u.ac.bound = 1; u.ac.down = 0; u.ac.rot = 0;
        capList.push({ name: u.p.name, job: u.p.job, lv: u.p.lv, faction: u.p.faction });
        /* 살아남은 진 쪽은 포박되어 끌려간다 */
        var camp = R.camp;
        if (camp) {
          var cw = addCaptive(sc, camp, { job: u.p.job, lv: u.p.lv, faction: u.p.faction, name: u.p.name, place: G.place }, camp.cap.length, { x: u.ac.x, y: u.ac.y });
          cw.p.name = u.p.name; cw.p.capturedFrom = u.p.faction;
          cw.following = win.units[0] ? win.units[0].ac : null;
          cw.seat = { x: camp.x + (camp.cap.length % 3) * .95 - .95, y: camp.y + 1.4 + Math.floor(camp.cap.length / 3) * .8 };
        }
        u.ac.hidden = 1; u.ac.w27gone = 1;
      } else { fallen++; u.ac.down = 1; u.ac.rot = -1.15; }
    });
    win.units.forEach(function (u) {
      if (u.down) return;
      u.ac.moving = 0; u.ac.down = 0;
      xpAdd(u.p, 14);
      var camp = R.camp;
      if (camp && u === win.units[0]) {
        /* 이긴 우두머리는 직접 끌고 간다 */
        u.ac.moving = 0;
        R.escort = R.escort || [];
        if (R.escort.indexOf(u.ac) < 0) R.escort.push(u.ac);
        u.ac.escortPath = { x: camp.x + 1.2, y: camp.y + 1.6 };
      }
    });
    if (C.item) { C.item.gone = 1; try { ISO.removeItem(C.item.key); } catch (e) { } }
    try { ISO.burst(C.x, C.y, '#ffd9a0', 16, .24); ISO.shake(.6); } catch (e) { }
    toast(win.name + '이(가) ' + lose.name + '을(를) 이겼다' + (taken ? ' · 포로 ' + taken + '명을 끌고 간다' : ' · 쓰러진 자만 남았다'));
    G.flags['v27clash|' + G.place + '|' + G.day] = 1;
    try { if (window.deed) deed('bad', 1); } catch (e) { }
    if (win.units[0] && win.units[0].p) xpAdd(win.units[0].p, 6);
    /* v32: 무법자가 마을 사람을 해쳤으면 그 인물에게도 수배가 붙는다 */
    try { if (window.v32ClashCrime) v32ClashCrime(win, lose, fallen, G.place); } catch (e) { }
  }

  function tickCamp(sc, R, dt) {
    var camp = R.camp; if (!camp) return;
    /* 포로는 묶인 채 일한다 */
    camp.cap.forEach(function (w, i) {
      if (w.freed) return;
      var a = w.a;
      /* 앞선 감시병이 끌고 오는 중이면 그를 따라간다 */
      if (w.following) {
        var lead = w.following;
        walkTo(a, lead.x - .8 - i * .4, lead.y + .6, 1.2, dt);
        idleFx(w);
        return;
      }
      /* 묶인 채 곡괭이·도끼를 내리친다 (v30) */
      if (!w.dur) w.dur = actDur(w.tool);
      w.actT = (w.actT || 0) + dt;
      if (w.actT >= w.dur) { w.actT -= w.dur; w.hitDone = 0; }
      var cpp = Math.max(0, Math.min(1, w.actT / w.dur));
      a.moving = 0; a.actP = cpp;
      if (w.fx) { w.fx.x = a.x; w.fx.y = a.y + .04; w.fx.dir = a.dir || -1; w.fx.ph = cpp * 6.2832; w.fx.act = { tool: w.tool, p: cpp }; w.fx.hidden = (a.cull || a.hidden) ? 1 : 0; }
      if (!w.hitDone && cpp >= 0.62) { w.hitDone = 1; workHit(w, sc); xpAdd(w.p, .3); }
    });
    /* 감시병은 포로 곁에 선다 */
    camp.guards.forEach(function (g) {
      if (g.state === 'stand') { stand(g.a); idleFx(g); }
    });
    /* 이긴 쪽 우두머리가 포로단을 끌고 오는 모습 */
    if (R.escort) {
      R.escort.slice().forEach(function (ac) {
        var goal = ac.escortPath || { x: camp.x + 1.2, y: camp.y + 1.6 };
        var reached = walkTo(ac, goal.x, goal.y, .95, dt);
        if (reached) {
          var idx2 = R.escort.indexOf(ac);
          if (idx2 >= 0) R.escort.splice(idx2, 1);
          ac.escortPath = null;
          camp.cap.forEach(function (cw) {
            if (cw.following === ac) {
              cw.following = null;
              if (cw.seat) { cw.a.x = cw.seat.x; cw.a.y = cw.seat.y; }
              cw.state = 'work'; cw.t = .4;
            }
          });
        }
      });
    }
    /* 묶인 줄 */
    if (!camp.rope) {
      var rope = { kind: 'fx', x: camp.x, y: camp.y + .05, h: .1, w27fx: 1, paint: ropePaint, ends: [], dir: 1 };
      sc.actors.push(rope); camp.rope = rope;
    }
    if (camp.rope) {
      var guard = camp.guards[0] && camp.guards[0].a;
      camp.rope.x = guard ? guard.x : camp.x; camp.rope.y = (guard ? guard.y : camp.y) + .05;
      camp.rope.dir = guard ? guard.dir : 1;
      camp.rope.ends = camp.cap.filter(function (w) {
        return !w.freed && Math.hypot(w.a.x - camp.rope.x, w.a.y - camp.rope.y) < 4.6;
      }).map(function (w) { return w.a; });
    }
    /* 막사·노역 표식 갱신 */
    if (camp.item) camp.item.label = '노역장 · ' + camp.kind;
  }

  /* 적국 사람·무법자·원한을 품은 자가 나를 보고 먼저 덤빈다.
     가까이 오면 붉은 표식을 띄우고 쫓아와 칼을 뽀든다. 오늘 한 번
     겨룬 뒤에도 자리를 뜰 뿐이고, 다시 만나면 또 겨눈다. */
  function preempt(sc, R, dt) {
    if (UI.v27NoPreempt) return;
    if (sc.t < 2.2) return;   /* 들판에 들어선 직후 바로 칼을 뽑지는 않는다 */
    var p = sc.party;
    if (!R.npcs) return;
    var myF = W().home || R.local || '';
    for (var i = 0; i < R.npcs.length; i++) {
      var w = R.npcs[i];
      if (!w.p || w.p.uid !== w.a.uid) continue;
      if (w.gone || w.a.hidden || w.a.down || w.a.w27gone) continue;
      var hostile = false;
      if (w.rival) hostile = true;
      else if (w.p.faction && isEnemy(w.p.faction, myF) && w.p.job !== 'trader' && w.p.job !== 'cook') hostile = true;
      else if (w.p.job === 'thief' && w.p.squad) hostile = true;
      else {
        try {
          var mem = window.memOf ? memOf(w.p.uid) : null;
          if (mem && mem.bad > 0) hostile = true;
        } catch (e) { }
      }
      if (!hostile) { w.a.alert = 0; if (w.it) w.it.alert = 0; continue; }
      var d = Math.hypot(w.a.x - p.x, w.a.y - p.y);
      if ((w.a.__preemptCd && Date.now() < w.a.__preemptCd) || d > 9.2) {
        if (w.a.alert) { w.a.alert = 0; if (w.it) w.it.alert = 0; }
        if (w.engageT) { w.engageT = 0; w.didEngage = 0; if (w.state === 'engage') w.state = 'roam'; }
        continue;
      }
      /* 기척을 느꼈다: 머리 위에 붉은 표식, 발밑에 붉은 테 */
      w.a.alert = 1; if (w.it) w.it.alert = 1;
      if (!w.noted) { w.noted = 1; try { if (window.sfxCry) sfxCry('raider'); } catch (e) { } }
      w.state = 'engage'; w.engageT = (w.engageT || 0) + dt;
      if (d > 1.15) walkTo(w.a, p.x, p.y, 1.7, dt);
      idleFx(w);
      var closer = d <= 1.15;
      if ((closer || w.engageT > 1.4) && !w.didEngage) {
        w.didEngage = 1;
        w.noted = 0;
        w.a.alert = 0; if (w.it) w.it.alert = 0;
        w.a.__preemptCd = Date.now() + 25000;
        var nm = (w.p.faction || '적국') + ' ' + titleOfP(w.p);
        toast(nm + ' ' + w.p.name + ' — 칼을 뽑아 든다');
        try { startBattle(foeOf(w.p), { back: UI.view === 'region' ? 'region' : 'hunt', count: 1, ambush: 1 }); } catch (e) { }
        if (UI.battle) UI.battle.v27 = { uid: w.a.uid, name: w.p.name, from: 'preempt' };
        return;
      }
    }
  }

  /* 참전했던 싸움의 결말을 세상에 남긴다 */
  function settleBattle(sc, R) {
    var B = UI.battle;
    if (!B || !B.done) { return; }
    if (UI.v27Settled === B) return;
    if (!B.v27 && !B.v27clash) return;
    UI.v27Settled = B;
    var ctx = B.v27clash || B.v27;
    if (B.v27camp) {
      var camp = R.camp;
      if (camp && B.won) {
        var alive = camp.cap.filter(function (w) { return !w.freed; });
        alive.forEach(function (w) { freeCaptive(w, 1); });
        toast('감시병을 눕히고 포로 ' + alive.length + '명을 풀어 주었다');
      }
      return;
    }
    /* 나를 겨눈 자와의 결투: 이겼으면 그 자리에서 물러나고,
       졌어도 다시 일어나 또 겨누지 않는다(한동안 멀리 둔다) */
    if (B.v27 && !B.v27clash && R.npcs) {
      for (var pi2 = 0; pi2 < R.npcs.length; pi2++) {
        var pw = R.npcs[pi2];
        if (!pw.p || pw.p.uid !== B.v27.uid) continue;
        pw.a.alert = 0; if (pw.it) pw.it.alert = 0;
        pw.a.__preemptCd = Date.now() + 60000;
        pw.didEngage = 0; pw.engageT = 0;
        if (B.won) {
          pw.gone = 1;
          pw.a.hidden = 1; pw.a.w27gone = 1;
          if (pw.it) pw.it.gone = 1;
          G.flags['v27fought|' + G.place + '|' + G.day + '|' + B.v27.uid] = 1;
          try { ISO.burst(pw.a.x, pw.a.y, '#c0503a', 8, .3); } catch (e) { }
        }
        break;
      }
      return;
    }
    if (B.v27clash && R.clash && !R.clash.done) {
      var C = R.clash;
      var mySide = B.v27clash.side;
      var win = null;
      if (B.won) win = mySide === 0 ? C.sides[0] : C.sides[1];
      else win = mySide === 0 ? C.sides[1] : C.sides[0];
      /* 참전한 쪽의 승패로 판을 마무리한다 */
      C.sides.forEach(function (s) {
        if (s !== win) s.units.forEach(function (u) { if (!u.down) { u.down = 1; u.ac.down = 1; u.ac.rot = -1.15; } });
      });
      resolveClash(sc, R, C, win);
    }
  }

  /* ══ 8. 사람과 마주 앉기 ═══════════════════ */
  function portraitOf(p) {
    var j = JOB[p.job] || JOB.adventurer;
    return jobSrcOf(p.job, (p && p.place) || (G && G.place)) || j.src;
  }
  V.profileOf = function (uid) {
    var w = W().npcs[uid];
    if (w) return w;
    return null;
  };

  V.open = function (uid, o) {
    o = o || {};
    var p0 = V.profileOf(uid);
    var scn = (window.ISO && ISO.scene) ? ISO.scene() : null;
    if (scn && scn.mode === 'town') return V.openTown(uid, o);
    var p = V.profileOf(uid);
    if (!p) return false;
    var j = JOB[p.job] || JOB.adventurer;
    var title = titleOfP(p);
    var tier = tierOf(p.lv);
    var fac = p.faction || NEUTRAL;
    var hostile = isEnemy(fac, W().home || '') || j.id === 'thief';
    var mem = window.memOf ? memOf(uid) : { good: 0, bad: 0, trade: 0, talk: 0 };
    var R = rngOf(hh('say|' + uid + '|' + G.day));
    var line = (j.say && j.say[hh(uid + G.day) % j.say.length]) || '……';
    var nm = p.name;
    var head = '<div class="npchead"><span class="k">' + es(fac) + ' · ' + es(G.place && REG[G.place] ? REG[G.place].name : '들판') + '</span>' +
      '<h3>' + es(title) + ' ' + es(nm) + '</h3>' +
      '<div class="npcline">“' + es(line) + '”</div></div>';
    var facts = '<div class="card tight v27who">' +
      '<div class="v27row"><span>직업</span><b>' + es(title) + ' · ' + p.lv + '단계</b></div>' +
      '<div class="v27row"><span>소속</span><b>' + es(fac) + (hostile ? ' <i class="hot">적대</i>' : '') + '</b></div>' +
      '<div class="v27row"><span>성품</span><b>' + es(p.trait || '알 수 없음') + '</b></div>' +
      '<div class="small mt6">' + es(TRAIT_W[p.trait] || '') + '</div>' +
      '<div class="v27bio mt6">' + es(p.bio || '') + '</div>' +
      '</div>';
    var paid = (G.flags['v27pay|' + uid] || 0);
    var joined = W().recruited[uid];
    var acts = '';
    if (joined) {
      acts = '<div class="card tight"><div class="small">이미 내 무리에 있다.</div></div>';
    } else {
      var r2 = window.V32 ? V32.canJoin(uid, p) : null;
      var tm = r2 ? r2.terms : null;
      var cond = '';
      if (r2) {
        if (r2.ok && r2.how === 'deed') cond = '<div class="small mt6">부탁을 들어주었다 · 청하면 따라온다</div>';
        else if (r2.ok) cond = '<div class="small mt6">고용금 ' + tm.fee + ' · 사흘 품삯 ' + tm.advance + ' · 식량 ' + tm.food + ' 을(를) 내면 따라온다</div>';
        else {
          /* v44: 같은 말이 두 번 찍히지 않게 (why 가 이미 그 말로 시작하면 걷어 낸다) */
          var whyTxt = r2.why || '';
          if (r2.want && r2.want.say) {
            var q = '“' + r2.want.say + '”';
            if (whyTxt.indexOf(q) === 0) whyTxt = whyTxt.slice(q.length).replace(/^\s+/, '');
          }
          cond = (r2.want && r2.want.say ? '<div class="small mt6">“' + es(r2.want.say) + '”</div>' : '') +
            '<div class="small dim">' + es(whyTxt) +
            (r2.lack && r2.lack.length ? ' · ' + es(r2.lack.join(' · ')) : '') +
            (r2.prog ? ' · ' + es(r2.prog) : '') + '</div>';
        }
      }
      var favorBtn = (r2 && r2.want && r2.want.k === 'item' && !r2.ok) ?
        '<button class="btn gold wide sm mt6" onclick="V32.doFavor(\'' + es(uid) + '\')">부탁을 들어준다 · ' + es(itemName(r2.want.id)) + ' ' + r2.want.n + '</button>' : '';
      acts = '<div class="grid2 mt8">' +
        '<button class="btn sm" onclick="V27.talkMore(\'' + es(uid) + '\')">더 이야기한다</button>' +
        '<button class="btn sm" onclick="V27.offer(\'' + es(uid) + '\')">동료로 청한다</button></div>' +
        favorBtn +
        '<div class="grid2 mt6">' +
        (hostile ? '<button class="btn ember sm" onclick="V27.strike(\'' + es(uid) + '\')">먼저 겨눈다</button>' : '<button class="btn ghost sm" onclick="V27.strike(\'' + es(uid) + '\')">칼을 겨눈다</button>') +
        '<button class="btn ghost sm" onclick="V27.hands(\'' + es(uid) + '\',\'villager\',\'' + es(nm) + '\')">소지품 · 손버릇</button></div>' +
        '<button class="btn ghost wide sm mt6" onclick="closeModal()">헤어진다</button>' +
        cond;
    }
    var html = '<div class="npctalk"><div class="v27face"><img src="' + portraitOf(p) + '" alt=""></div>' + head + facts + acts + '</div>';
    modal(html);
    UI.v27Ctx = { uid: uid, p: p, hostile: hostile };
    try { if (window.npcOpen2) { } } catch (e) { }
    return true;
  };

  ACT_V27('talkMore', function (uid) {
    var p = V.profileOf(uid); if (!p) return;
    var j = JOB[p.job] || JOB.adventurer;
    var extra = [
      '이 들판에서 ' + (j.act || '일') + '을(를) 한 지 ' + (1 + (p.lv % 7)) + '해째다.',
      '단계는 ' + p.lv + '. ' + (p.lv >= 10 ? '이 근처에서 나를 모르는 이는 드물다.' : p.lv >= 5 ? '제법 익숙해졌다.' : '아직 배울 것이 많다.'),
      '무리에 들고 싶다면 이름을 먼저 알려 다오.'
    ];
    var t = extra[hh(uid + 'more' + G.day) % extra.length];
    if (window.memOf) { var m = memOf(uid); m.talk = (m.talk || 0) + 1; if (m.talk >= 2) m.good = (m.good || 0) + 1; }
    try { if (window.deed) deed('talk', 1, uid); } catch (e) { }
    V.open(uid);
    try {
      var np = document.querySelector('.npctalk');
      if (np) {
        var d = document.createElement('div');
        d.className = 'v27say';
        d.innerHTML = '“' + es(t) + '”<br><span class="small">' + es(p.bio) + '</span>';
        np.querySelector('.v27who').insertAdjacentElement('afterend', d);
      }
    } catch (e) { }
  });

  function ACT_V27(name, fn) { window.ACT = window.ACT || {}; window.ACT['v27' + name[0].toUpperCase() + name.slice(1)] = fn; window.ACT[name] = window.ACT[name] || fn; V[name] = fn; }

  ACT_V27('offer', function (uid) {
    var p = V.profileOf(uid); if (!p) return;
    var w = W();
    if (w.recruited[uid]) { V.open(uid); return; }
    var j = JOB[p.job] || JOB.adventurer;
    /* v32: 부탁을 들어주었거나 · 숙련에 맞는 고용금과 품삯·식량을 내야 한다 */
    var cond = window.V32 ? V32.canJoin(uid, p) : { ok: true, how: 'deed' };
    if (!cond.ok) {
      toast(cond.why || '아직 따라오지 않는다');
      try { if (window.deed) deed('talk', 1, uid); } catch (e) { }
      return;
    }
    if (cond.how === 'pay') {
      if (!window.V32 || !V32.payHire(uid, p)) return;
      toast((cond.terms ? cond.terms.total : 0) + '금화와 식량을 건넸다 · ' + p.name + '이(가) 고개를 숙인다');
    }
    /* 동료로 세운다 */
    var cid = 'v27_' + uid.replace(/[^a-z0-9]/gi, '_');
    COMPS[cid] = { id: cid, uid: uid, name: p.name, role: titleOfP(p), hp: .55 + Math.min(.5, p.lv * .03), atk: .8 + Math.min(1.2, p.lv * .06), def: .7 + Math.min(.8, p.lv * .05), fig: j.src };
    try { joinComp(cid); } catch (e) { }
    w.recruited[uid] = 1;
    p.joined = 1;
    try { if (window.deed) deed('good', 2, uid); } catch (e) { }
    closeModal();
    toast(titleOfP(p) + ' ' + p.name + '이(가) 무리에 든다');
    try { if (window.sfx) sfx('levelup'); } catch (e) { }
    /* 세상에서 사라진다 */
    var R = window.SCENE && window.SCENE.__v27;
    if (R) {
      R.npcs.forEach(function (x) {
        if (x.p.uid === uid) { x.gone = 1; x.a.hidden = 1; if (x.it) x.it.gone = 1; if (x.fx) x.fx.hidden = 1; }
      });
    }
    render();
  });

  ACT_V27('strike', function (uid) {
    var p = V.profileOf(uid); if (!p) return;
    closeModal();
    try {
      startBattle(foeOf(p), { back: UI.view === 'region' ? 'region' : 'hunt', count: 1 });
    } catch (e) { toast('칼을 뽑았다'); }
    if (UI.battle) UI.battle.v27 = { uid: uid, name: p.name, from: 'strike' };
    try { if (window.npcCaught) { } } catch (e) { }
  });

  /* ══ 9. 교전 자리·노역장과 마주하기 ═════════ */
  V.arrive = function (it) {
    if (!it) return;
    if (it.kind === 'v27clash') { openClash(it); return; }
    if (it.kind === 'v27camp') { openCamp(it); return; }
  };
  function openClash(it) {
    var R = window.SCENE && window.SCENE.__v27;
    var s = it.v27side || (R && R.clash ? R.clash.sides : null);
    if (!s) return;
    var a = s[0], b = s[1];
    var line = '창과 이빨이 부딪친다. 흙먼지가 일고, 누군가 이미 무릎을 꿇었다.';
    if (!a.units[0] || !a.units[0].ac) line = '싸움은 이미 끝났다.';
    modal('<h3>교전 · ' + es(a.name) + ' 대 ' + es(b.name) + '</h3>' +
      '<p class="lead">' + es(line) + '</p>' +
      '<div class="small">어느 편에 붙어도 된다. 가만히 지나가도 된다.</div>' +
      '<div class="v27vs"><span>' + es(a.name) + '</span><b>대</b><span>' + es(b.name) + '</span></div>' +
      '<div class="grid2 mt10">' +
      '<button class="btn gold" onclick="V27.joinClash(0)">' + es(a.name) + ' 편에 선다</button>' +
      '<button class="btn ember" onclick="V27.joinClash(1)">' + es(b.name) + ' 편에 선다</button>' +
      '</div><button class="btn ghost wide mt6" onclick="closeModal()">지나간다</button>');
  }
  V.joinClash = function (side) {
    var R = window.SCENE && window.SCENE.__v27;
    var C = R && R.clash;
    closeModal();
    if (!C || C.done) { toast('싸움은 이미 끝났다'); return; }
    var mine = C.sides[side], other = C.sides[1 - side];
    var foeId = 'guard';
    if (other.units[0] && other.units[0].ac.kind === 'mob') foeId = 'wolf';
    else if (other.units[0]) foeId = foeOf(other.units[0].p);
    try { startBattle(foeId, { back: UI.view === 'region' ? 'region' : 'hunt', count: Math.min(3, other.units.length) }); } catch (e) { return; }
    if (UI.battle) {
      UI.battle.foe.name = other.name;
      UI.battle.foe.shortName = other.name;
      UI.battle.foe.baseName = other.name;
      UI.battle.v27clash = { side: side, x: C.x, y: C.y };
      for (var i = 0; i < Math.min(2, mine.units.length); i++) {
        var u = mine.units[i];
        if (u.down) continue;
        UI.battle.allies.push({ kind: 'guest', id: 'vc' + i, name: u.p.name, hp: u.hp, maxHp: u.maxHp, atk: 10 + u.p.lv, def: 4, fig: JOB[u.p.job] ? JOB[u.p.job].src : 'img/btl/ally-guard.png' });
      }
    }
    var w = W();
    w.pending = (w.pending || []).filter(function (q) { return !(q && q.place === G.place && q.kind === 'clash'); });
    w.pending.push({ kind: 'clash', place: G.place, side: side, winner: mine.name, loser: other.name, names: [], jobs: [], lvs: [] });
    UI.v27ClashPend = w.pending[w.pending.length - 1];
    toast(mine.name + ' 편에 섰다');
  };
  function openCamp(it) {
    var R = window.SCENE && window.SCENE.__v27;
    var camp = R && R.camp;
    if (!camp) return;
    var alive = camp.cap.filter(function (w) { return !w.freed; });
    var rows = alive.map(function (w) {
      var p = w.p, j = JOB[p.job] || JOB.woodman;
      return '<div class="v27cap"><img src="' + j.src + '" alt=""><span><b>' + es(p.name) + '</b><i>' + es(titleOfP(p)) + ' · ' + p.lv + '단계 · ' + es(p.faction || NEUTRAL) + '</i></span></div>';
    }).join('') || '<div class="small">지금은 묶인 자가 없다.</div>';
    var price = alive.reduce(function (s, w) { return s + 10 + w.p.lv * 5; }, 0);
    modal('<h3>노역장 · ' + esc(camp.kind) + '</h3>' +
      '<p class="lead">' + esc(camp.kind === '광산' ? '갱 어귀에서 곡괭이 소리가 멎지 않는다. 사슬이 돌에 부딪친다.' : camp.kind === '벌목장' ? '그루터기 옆에 포박된 이들이 도끼를 든다. 감시병이 말없이 지켜본다.' : '성벽 아래에서 돌을 나른다. 손목에 밧줄이 묶여 있다.') + '</p>' +
      '<div class="v27caps">' + rows + '</div>' +
      '<div class="grid2 mt10">' +
      '<button class="btn gold" onclick="V27.ransom()">몸값을 치른다 · ' + num(price) + '금화</button>' +
      '<button class="btn ember" onclick="V27.rescue()">구출한다</button>' +
      '</div><div class="grid2 mt6"><button class="btn ghost" onclick="V27.freeOne()">한 명만 데려간다</button>' +
      '<button class="btn ghost" onclick="closeModal()">지나간다</button></div>');
  }
  function campOf() { var R = window.SCENE && window.SCENE.__v27; return R && R.camp; }
  V.ransom = function () {
    var camp = campOf(); if (!camp) return;
    var alive = camp.cap.filter(function (w) { return !w.freed; });
    if (!alive.length) { toast('묶인 자가 없다'); return; }
    var price = alive.reduce(function (s, w) { return s + 10 + w.p.lv * 5; }, 0);
    if (G.gold < price) { toast('금화가 모자란다 · ' + num(price)); return; }
    gold(-price);
    alive.forEach(function (w) { freeCaptive(w, 1); });
    bumpFreed(alive.length);
    closeModal();
    toast('몸값 ' + num(price) + '금화를 치렀다 · 포로들이 풀려났다');
    try { if (window.deed) deed('good', 3); } catch (e) { }
    try { if (window.addRep) addRep(placeRepKey(), 2); } catch (e) { }
    camp.item.sub = '포로 0명 · 빈 노역장';
  };
  V.freeOne = function () {
    var camp = campOf(); if (!camp) return;
    var alive = camp.cap.filter(function (w) { return !w.freed; });
    if (!alive.length) { toast('묶인 자가 없다'); return; }
    var w = alive[0];
    var price = 10 + w.p.lv * 5;
    if (G.gold < price) { toast('금화가 모자란다 · ' + num(price)); return; }
    gold(-price);
    freeCaptive(w, 1);
    bumpFreed(1);
    closeModal();
    toast(w.p.name + '을(를) 풀어 주었다 · ' + num(price) + '금화');
  };
  V.rescue = function () {
    var camp = campOf(); if (!camp) return;
    closeModal();
    var g0 = camp.guards[0] && camp.guards[0].p;
    try { startBattle(g0 ? foeOf(g0) : 'guard', { back: UI.view === 'region' ? 'region' : 'hunt', count: Math.max(1, camp.guards.length), raidSide: 'guard' }); } catch (e) { return; }
    if (UI.battle) {
      UI.battle.foe.name = camp.kind + ' 감시병';
      UI.battle.foe.shortName = '감시병';
      UI.battle.v27camp = { x: camp.x, y: camp.y };
    }
    toast('감시병에게 덤벼들었다');
  };
  function bumpFreed(n) {
    var w = W();
    w.campFreed[G.place] = (w.campFreed[G.place] || 0) + (n || 0);
  }

  function freeCaptive(w, good) {
    w.freed = 1; w.following = null;
    if (w.fx) w.fx.hidden = 1;
    w.a.bound = 0; w.a.hidden = 0;
    var camp = w.camp;
    var p = w.p;
    W().freed[p.uid] = 1;
    try { if (window.deed && good) deed('good', 1, p.uid); } catch (e) { }
    /* 풀려난 이는 고맙다며 떠나거나, 함께 가겠다고 한다 */
    try {
      COMPS['v27_' + p.uid.replace(/[^a-z0-9]/gi, '_')] = { id: 'v27_' + p.uid.replace(/[^a-z0-9]/gi, '_'), name: p.name, role: titleOfP(p), hp: .5, atk: .8, def: .7, fig: (JOB[p.job] || JOB.woodman).src };
      if (Math.random() < .5) { joinComp('v27_' + p.uid.replace(/[^a-z0-9]/gi, '_')); W().recruited[p.uid] = 1; toast(p.name + '이(가) 은혜를 갚겠다며 따른다'); }
    } catch (e) { }
    if (camp && camp.item) camp.item.sub = '포로 ' + camp.cap.filter(function (x) { return !x.freed; }).length + '명 · 값이나 구출';
    try { if (window.addRep) addRep(placeRepKey(), 1); } catch (e) { }
    try { if (window.sfx) sfx('quest'); } catch (e) { }
  }

  /* 전투가 끝나면 그 결과를 세상에 남긴다 (전투 화면을 다녀와도 이어진다) */
  if (window.ACT && ACT.bEnd) {
    var _bEnd = ACT.bEnd;
    ACT.bEnd = function () {
      var B = UI.battle;
      try {
        if (B && B.done && B.v27clash) {
          var w = W();
          var pend = UI.v27ClashPend;
          if (pend) {
            var C = (window.SCENE && SCENE.__v27) ? SCENE.__v27.clash : null;
            var mySide = B.v27clash.side;
            var win = B.won ? mySide : 1 - mySide;
            /* 진 쪽에서 살아남은 두 사람을 포로로 잡는다 */
            var losers = [];
            if (C) {
              var loseSide = C.sides[1 - win];
              if (loseSide) losers = loseSide.units.filter(function (u) { return !u.down; }).slice(0, 2);
            }
            if (B.won) { pend.winner = (C ? C.sides[mySide].name : pend.winner); pend.loser = (C ? C.sides[1 - mySide].name : pend.loser); }
            else { pend.winner = (C ? C.sides[1 - mySide].name : pend.winner); pend.loser = (C ? C.sides[mySide].name : pend.loser); }
            losers.forEach(function (u) { pend.names.push(u.p.name); pend.jobs.push(u.p.job); pend.lvs.push(u.p.lv); });
            if (!pend.names.length && !B.won) { pend.names = []; }
            G.flags['v27clashDone|' + G.place + '|' + G.day] = 1;
            try { if (window.deed) deed('good', 2); } catch (e) { }
          }
          UI.v27ClashPend = null;
        } else if (B && B.done && B.v27camp) {
          if (B.won) {
            var camp = (window.SCENE && SCENE.__v27) ? SCENE.__v27.camp : null;
            var nFree = camp ? camp.cap.filter(function (c) { return !c.freed; }).length : 0;
            if (nFree) {
              bumpFreed(nFree);
              W().pending.push({ kind: 'camp', place: G.place, freed: nFree });
            }
          }
        }
      } catch (e) { }
      return _bEnd.apply(this, arguments);
    };
  }

  /* ══ 10. 마을 사람에게 일을 받는다 ══════════ */
  var QTPL27 = [
    { job: ['hunter', 'archer'], type: 'kill', target: 'wolf', n: 2, name: '들늑대를 쫓아라', d: '요즘 들판에 늑대가 늘어 아이들이 길에 나오지 못한다.' },
    { job: ['hunter', 'archer'], type: 'kill', target: 'boar', n: 1, name: '멧돼지를 몰아내라', d: '밭을 다 뒤집어 놓았다. 놈을 잡으면 곡식을 지킬 수 있다.' },
    { job: ['herbalist', 'priest'], type: 'gather', target: 'herb', n: 5, name: '약초를 모아다오', d: '열이 도는 아이들이 있다. 약초가 있어야 한다.' },
    { job: ['cook'], type: 'gather', target: 'berry', n: 5, name: '열매를 따 와 다오', d: '국에 넣을 열매가 떨어졌다. 장에 나가기도 전에 해가 진다.' },
    { job: ['smith'], type: 'gather', target: 'ore', n: 4, name: '광석을 캐 와라', d: '쇠가 모자라 낫을 만들지 못한다. 곧 추수다.' },
    { job: ['miner'], type: 'gather', target: 'stone', n: 6, name: '돌을 나르게', d: '무너진 성벽을 다시 쌓아야 한다.' },
    { job: ['woodman'], type: 'gather', target: 'wood', n: 6, name: '목재를 모아라', d: '지붕을 고칠 나무가 없다. 비가 오면 집이 다 젖는다.' },
    { job: ['trader'], type: 'kill', target: 'bandit', n: 2, name: '산적을 몰아내라', d: '값나가는 짐이 실린 수레가 길에서 멈췄다. 산적을 쫓으면 길이 열린다.' },
    { job: ['soldier', 'archer'], type: 'kill', target: 'goblin', n: 3, name: '들고블린을 쳐라', d: '밤마다 마을 외양간에서 무언가를 훔쳐 간다.' },
    { job: ['adventurer'], type: 'kill', target: 'skeleton', n: 2, name: '무덤가를 살펴라', d: '무덤 너머에서 인기척이 난다. 아무도 가려 하지 않는다.' },
    { job: ['thief'], type: 'gather', target: 'lockpick', n: 2, name: '장물을 팔아라', d: '조용히. 누가 보면 나도 모른다.' }
  ];
  function questFor(p, uid) {
    var R = rngOf(hh('q27|' + uid + '|' + G.day));
    var list = QTPL27.filter(function (q) { return q.job.indexOf(p.job) >= 0; });
    if (!list.length) list = QTPL27.slice(0, 6);
    var t = list[Math.floor(R() * list.length)];
    var lv = Math.max(1, G.level || 1);
    return {
      id: 'v27q|' + uid + '|' + G.day, name: t.name, type: t.type, target: t.target,
      count: Math.max(1, Math.round(t.n * (1 + Math.floor(lv / 8) * .4))),
      n: 0, grade: '보통', reward: { gold: 18 + Math.round(lv * 6), exp: 10 + Math.round(lv * 4) },
      region: G.place, desc: t.d, taken: 1, done: 0, kind: 'npcn', npcId: uid, giver: p.name
    };
  }
  V.townQuest = function (uid) {
    var p = V.profileOf(uid); if (!p) return null;
    var have = null;
    (G.board || []).forEach(function (b) { if (b.kind === 'npcn' && b.npcId === uid && !b.done) have = b; });
    if (have) return have;
    var q = questFor(p, uid);
    G.board = G.board || [];
    G.board.unshift(q);
    return q;
  };
  V.takeQuest = function (uid) {
    var q = V.townQuest(uid);
    if (q) { toast('일을 맡았다 · ' + q.name); try { if (window.sfx) sfx('quest'); } catch (e) { } }
    V.open(uid, { quest: 1 });
  };
  V.claimQuest = function (uid) {
    var p = V.profileOf(uid);
    var q = null;
    (G.board || []).forEach(function (b) { if (b.kind === 'npcn' && b.npcId === uid && b.done) q = b; });
    if (!q) { toast('아직 끝난 일이 없다'); return; }
    try { fx(q.reward || {}); } catch (e) { }
    G.board = (G.board || []).filter(function (b) { return b !== q; });
    try { if (window.deed) deed('good', 2, uid); } catch (e) { }
    try { if (window.addRep) addRep(placeRepKey(), 1); } catch (e) { }
    toast('일을 마쳤다 · ' + (p ? p.name : '') + (q.reward ? ' · 금화 ' + q.reward.gold : ''));
    try { if (window.sfx) sfx('levelup'); } catch (e) { }
    try { G.stats.quests = (G.stats.quests || 0) + 1; } catch (e) { }
    if (p) { xpAdd(p, 20); p.thank = G.day; }
    V.open(uid);
  };

  /* 마을 사람 창고: 마을 사람에게 말을 걸면 사연과 일을 건넨다 */
  V.openTown = function (uid, o) {
    o = o || {};
    var w = W();
    var rawId = uid;
    var rec = w.npcs[uid];
    if (!rec) {
      var pk = 'tp|' + (G.place || '') + '|' + uid;
      rec = w.npcs[pk];
      if (!rec) {
        var R = rngOf(hh('town|' + (G.place || '') + '|' + uid));
        var jobMap = { guard: 'soldier', merchant: 'trader', pilgrim: 'priest', traveller: 'adventurer', raider: 'thief' };
        var jobId = jobMap[o.role] || pick(R, ['herbalist', 'cook', 'woodman', 'smith', 'trader', 'hunter']);
        rec = person(pk, 'town|' + G.place + '|' + uid, {
          job: jobId, lv: 1 + Math.floor(R() * 9), place: G.place,
          faction: factionHere(), home: G.place
        });
        /* 그 땅의 말로 부른다 (마물 부락의 대장장이는 오거 대장장이) */
        var tw = jobWordOf(jobId, G.place);
        if (tw) rec.title = tw;
      }
    }
    uid = rec.uid;
    var p = rec;
    var j = JOB[p.job] || JOB.herbalist;
    var title = titleOfP(p);
    var q = null;
    (G.board || []).forEach(function (b) { if (b.kind === 'npcn' && b.npcId === uid) q = b; });
    var line = (j.say && j.say[hh(uid + 't' + G.day) % j.say.length]) || '오늘은 바람이 좋소.';
    if (p.thank === G.day) line = '일값은 셈이 맞나? 고맙소. 다음에도 부탁하겠소.';
    var about = '<div class="card tight v27who">' +
      '<div class="v27row"><span>직업</span><b>' + es(title) + ' · ' + p.lv + '단계</b></div>' +
      '<div class="v27row"><span>소속</span><b>' + es(p.faction || NEUTRAL) + '</b></div>' +
      '<div class="v27row"><span>성품</span><b>' + es(p.trait) + '</b></div>' +
      '<div class="v27bio mt6">' + es(p.bio) + '</div></div>';
    var body = '';
    if (q && q.done) {
      body = '<div class="card tight"><b>' + es(q.name) + '</b><div class="small">일이 끝났다. 값을 받을 때다.</div></div>' +
        '<button class="btn gold wide mt8" onclick="V27.claimQuest(\'' + es(uid) + '\')">일값을 받는다 · 금화 ' + (q.reward ? q.reward.gold : 0) + '</button>';
    } else if (q) {
      body = '<div class="card tight"><b>' + es(q.name) + '</b><div class="small">' + es(q.desc) + '</div>' +
        '<div class="v27row mt6"><span>진행</span><b>' + (q.n || 0) + ' / ' + q.count + '</b></div></div>' +
        '<button class="btn ghost wide mt8" onclick="closeModal()">알겠다</button>';
    } else {
      var tq = questFor(p, uid);
      body = '<div class="card tight"><b>요즘 이런 일이 있소</b><div class="small">' + es(tq.desc) + '</div>' +
        '<div class="v27row mt6"><span>일</span><b>' + es(tq.name) + '</b></div>' +
        '<div class="v27row"><span>값</span><b>금화 ' + tq.reward.gold + ' · 경험 ' + tq.reward.exp + '</b></div></div>' +
        '<div class="grid2 mt8"><button class="btn gold sm" onclick="V27.takeQuest(\'' + es(uid) + '\')">일을 맡는다</button>' +
        '<button class="btn ghost sm" onclick="closeModal()">사양한다</button></div>';
    }
    p.townNpc = 1;
    modal('<div class="npctalk"><div class="v27face"><img src="' + jobSrcOf(p.job, G.place) + '" alt=""></div>' +
      '<div class="npchead"><span class="k">' + es((REG[G.place] && REG[G.place].name) || '마을') + '</span>' +
      '<h3>' + es(title) + ' ' + es(p.name) + '</h3><div class="npcline">“' + es(line) + '”</div></div>' +
      about + body + '<div class="grid2 mt6">' +
      '<button class="btn ghost sm" onclick="V27.hands(\'' + es(rawId) + '\',\'' + es(o.role || 'villager') + '\',\'' + es(p.name) + '\')">소지품 · 손버릇</button>' +
      '<button class="btn ghost sm" onclick="closeDialog()">헤어진다</button></div></div>');
    UI.v27Ctx = { uid: uid, p: p, town: 1 };
    return true;
  };
  window.closeDialog = function () { try { closeModal(); } catch (e) { } };

  /* 원래 사람 창(소지품 엿보기·소매치기)을 그대로 연다 */
  V.hands = function (uid, role, name) {
    try {
      if (V._origOpen) V._origOpen(uid, { role: role || 'villager', name: name || '', place: G.place, placeName: (REG[G.place] && REG[G.place].name) || '' });
      if (window.ACT && ACT.npcTab) ACT.npcTab('소지품');
    } catch (e) { }
  };

  /* npcOpen 갈아끼우기: 우리가 아는 사람이면 우리 창을 연다 */
  if (window.npcOpen) {
    var _npcOpen = window.npcOpen;
    V._origOpen = _npcOpen;
    window.npcOpen = function (id, o) {
      try {
        o = o || {};
        if (o.name && /아이|어린|마차꾼|강아지/.test(String(o.name))) return _npcOpen(id, o);
        if (id && V.profileOf(id)) { if (V.open(id, o)) return; }
        var scn0 = (window.ISO && ISO.scene) ? ISO.scene() : null;
        if (scn0 && scn0.mode === 'town') { if (V.openTown(id, o)) return; }
      } catch (e) { }
      return _npcOpen(id, o);
    };
  }

  /* ══ 11. 세상이 자란다 (날이 바뀔 때) ════════ */
  function growWorld() {
    var w = W();
    var jobs = JOBS;
    Object.keys(w.npcs).forEach(function (uid) {
      var p = w.npcs[uid];
      if (!p || p.joined) return;
      xpAdd(p, 20);             /* 하루에 조금씩, 나보다 훨씬 더디게 */
    });
    /* 들판 짐승도 조금씩 자란다 */
    Object.keys(w.mon).forEach(function (k) {
      var m = w.mon[k];
      m.xp = (m.xp || 0) + 12;
      if (m.xp >= 30) { m.xp -= 30; m.lv = (m.lv || 1) + 1; }
    });
  }
  if (window.newDay) {
    var _nd = newDay;
    newDay = function () {
      var r = _nd.apply(this, arguments);
      try { growWorld(); } catch (e) { }
      return r;
    };
  }

  /* ══ 12. 들판에 붙이기 ══════════════════════ */
  function attach(sc) {
    if (!sc || sc.__v27) return sc;
    if (sc.mode === 'field') {
      try { seedField(sc); } catch (e) { console && console.error && console.error(e); }
    } else if (sc.mode === 'town') {
      try { seedTownExtra(sc); } catch (e) { console && console.error && console.error(e); }
    }
    var f = sc.onTick;
    sc.onTick = function (s, dt) {
      if (f) { try { f(s, dt); } catch (e) { } }
      try {
        if (s.mode === 'field') tickField(s, dt);
        else if (s.mode === 'town') tickTown(s, dt);
      } catch (e) {
        try { (window.__errs = window.__errs || []).push('v27:' + (e && e.message)); } catch (e2) { }
      }
    };
    return sc;
  }
  if (window.ISO && ISO.mount) {
    var _mount = ISO.mount;
    ISO.mount = function (o) {
      var sc = _mount.apply(ISO, arguments);
      try { attach(sc); } catch (e) { }
      window.SCENE = sc;
      return sc;
    };
  }

  /* 마을에 일감을 주는 사람들: 촌장·대장장이·경비대장
     마물 부락·오크 부락·숲 마을·산성·항구에서는 그 땅의 종족이 선다 */
  function seedTownExtra(sc) {
    var R = rngOf(hh('vt|' + G.place));
    var rec = sc.__v27 = sc.__v27 || {};
    rec.town = 1;
    var SK = skinOf(G.place);
    var spots = [
      { x: 21.2, y: 14.6, key: 'chief', job: 'trader', src: 'villager-m', word: '촌장' },
      { x: 28.6, y: 22.2, key: 'smith', job: 'smith', src: 'smith', word: '대장장이' },
      { x: 23.8, y: 8.2, key: 'guard', job: 'soldier', src: 'ally-guard', word: '경비대장' },
      { x: 15.4, y: 25.6, key: 'herb', job: 'herbalist', src: 'villager-f', word: '약초꾼' }
    ];
    spots.forEach(function (s2, i) {
      var x = s2.x, y = s2.y;
      if (sc.actors.some(function (a) { return Math.hypot(a.x - x, a.y - y) < 1.2; })) return;
      var uid = 't|' + G.place + '|' + i;
      var p = person(uid, uid, { job: s2.job, lv: 3 + i * 2, place: G.place, faction: factionHere(), home: G.place });
      var word = (SK && SK.word && (SK.word[s2.key] || SK.word[s2.job])) || s2.word;
      if (s2.key === 'chief' && window.RTOWN && RTOWN[G.place] && RTOWN[G.place].chief) {
        word = ({ elf: '잎새의 어른', dwarf: '씨족의 어른', pirate: '부두의 어른', orc: '부족의 어른', monster: '부락의 어른',
          free: '마을의 어른', gearhall: '되감긴 어른', blackspire: '봉인의 어른' })[G.place] ||
          ({ elf: '잎새의 어른', dwarf: '씨족의 어른', pirate: '부두의 어른', orc: '부족의 어른', monster: '부락의 어른',
            free: '마을의 어른' })[styleHere(G.place)] || '마을의 어른';
      }
      p.title = word;
      var src = (SK && SK[s2.key]) || ('img/btl/' + s2.src + '.png');
      var a = { kind: 'npc', src: src, x: x, y: y, h: 1.74, dir: 1, wander: 1.6, speed: .35, moving: 0, phase: i, home: { x: x, y: y }, w27: 1, uid: uid, town27: 1, paint: npcPaint };
      sc.actors.push(a);
      var it = {
        key: 'w27t|' + uid, kind: 'npc', id: uid, x: x, y: y, stand: 1.5, src: '',
        label: word + ' ' + p.name, sub: '일을 준다 · 말을 건다', tone: '#f0e2c4', mini: false, w27: 1, follow: a, h: 1.74
      };
      sc.items.push(it);
      if (!rec.npcs) rec.npcs = [];
      rec.npcs.push({ p: p, a: a, it: it, town: 1, state: 'idle', t: 3 });
    });
    /* 마을 일꾼들도 저마다 일한다 */
    var W2 = sc.W || 46, H2 = sc.H || 42;
    var work = [['forge', 'smith', 1], ['pot', 'cook', 1], ['stall', 'trader', 1], ['herb', 'herbalist', 1]];
    work.forEach(function (wk, i) {
      var st = SITE[wk[0]]; if (!st) return;
      var x = 6 + R() * (W2 - 12), y = 8 + R() * (H2 - 16);
      var uid = 't|' + G.place + '|w|' + i;
      var p = person(uid, uid, { job: wk[1], lv: 1 + Math.floor(R() * 7), place: G.place, faction: factionHere() });
      var word = jobWordOf(wk[1], G.place);
      if (word) p.title = word;
      /* v33: 일터 중심에서 비켜 서서 소품과 겹치지 않게 */
      var std = st.stand || [0, 0];
      var ax = cl(x + std[0], 4, W2 - 4), ay = cl(y + std[1], 9, H2 - 3);
      var a = { kind: 'npc', src: jobSrcOf(wk[1], G.place), x: ax, y: ay, h: 1.72, dir: 1, wander: 0, speed: .5, moving: 0, phase: R() * 6, home: { x: ax, y: ay }, w27: 1, uid: uid, town27: 1, paint: npcPaint };
      sc.actors.push(a);
      var it = { key: 'w27t|' + uid, kind: 'npc', id: uid, x: ax, y: ay, stand: 1.5, src: '', label: titleOfP(p) + ' ' + p.name, sub: '말을 건다', tone: '#dfe8f2', mini: false, w27: 1, follow: a, h: 1.72 };
      sc.items.push(it);
      var w = { p: p, a: a, it: it, town: 1, state: 'work', st: { x: ax, y: ay }, t: .5, tool: toolOf(p.job), ph: 0, dir: 1 };
      var fx = { kind: 'fx', x: ax, y: ay + .04, h: .1, dir: 1, w27fx: 1, tool: w.tool, ph: 0, paint: toolPaint, hidden: 0 };
      sc.actors.push(fx); w.fx = fx;
      rec.npcs.push(w);
      st.props.forEach(function (pr, k) { addProp(sc, pr[0], x + pr[1], y + pr[2]); });
    });
  }
  function tickTown(sc, dt) {
    var R = sc.__v27; if (!R || !R.npcs) return;
    R.npcs.forEach(function (w, i) {
      if (w.a.hidden) return;
      if (w.it) { w.it.x = w.a.x; w.it.y = w.a.y; }
      if (w.state === 'work') { workBeat(w, dt, sc); }
      else {
        if (w.fx) w.fx.hidden = 1;
        stand(w.a);
      }
    });
    /* 마을 창고에 쌓인 일감 진행은 questProgress가 맡는다 */
  }

  /* ══ 13. 부르기 쉬운 손잡이 ════════════════ */
  V.grow = function () { try { growWorld(); } catch (e) { } };
  V.facts = function () {
    var w = W();
    var n = Object.keys(w.npcs).length;
    var grown = Object.keys(w.npcs).filter(function (k) { return (w.npcs[k].lv || 1) > 1; }).length;
    return { people: n, grown: grown, freed: Object.keys(w.freed).length };
  };
  V.setHome = function (place) { var w = W(); if (!w.home) w.home = factionFor(place, 'local'); };
  if (G && G.place) V.setHome(G.place);
})();

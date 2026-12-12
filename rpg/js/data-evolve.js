/* ── 진화·전직 계통도: 몬스터 · 짐승 · 새 종족 ───────────────────
   종족·몬스터·짐승마다 기초 개체에서 1차 → 2차 → 3차로 갈라지는
   제 계통을 한곳에 모아 둔다. 갈래마다 오를 조건(단계·숙련·전리품·
   시험)과 오를 때 얻는 능력치·고유 기술·호칭·겉모습이 적혀 있다.
   조건을 채우면 그 자리에서 진화·전직하고, 호칭과 붓그림·기술이
   실제로 바뀐다. */
(function () {
  'use strict';

  var EV = window.EVO = { lines: {}, order: [], byId: {} };

  function N(id, name, p, o) {
    o = o || {};
    return {
      id: id, name: name, p: p || '',
      lv: o.lv || 1, m: o.m || null, item: o.item || null, trial: o.trial || '', quest: o.quest || '',
      b: o.b || {}, sk: o.sk || null, art: o.art || '', add: o.add || '', s: o.s || 1,
      d: o.d || '', kind: o.kind || ''
    };
  }
  function L(key, name, cat, art, nodes, extra) {
    var line = { key: key, name: name, cat: cat, art: art, nodes: nodes, base: nodes[0].id };
    if (extra) for (var k in extra) line[k] = extra[k];
    EV.lines[key] = line;
    EV.order.push(key);
    nodes.forEach(function (x) { x.line = key; EV.byId[x.id] = x; });
    /* 차수: 부모를 따라가며 센다 */
    nodes.forEach(function (x) {
      var t = 1, p = x.p, guard = 0;
      while (p && guard++ < 8) { var q = null; for (var i = 0; i < nodes.length; i++) if (nodes[i].id === p) q = nodes[i]; if (!q) break; t++; p = q.p; }
      x.tier = t;
    });
    return line;
  }
  function kids(line, id) { return line.nodes.filter(function (x) { return x.p === id; }); }
  window.evoKids = kids;

  /* ══ 몬스터: 고블린 ═══════════════════════════ */
  L('goblin', '고블린', 'monster', 'img/btl/goblin.png', [
    N('go1', '고블린', '', { b: { agi: 2 }, add: '', d: '작고 초록빛인 몸. 힘은 약하지만 손이 빠르고 숨는 재주가 있다.', sk: { n: '돌팔매', k: '흙', p: 1.2, mp: 3 } }),
    N('go2a', '고블린 도적', 'go1', { lv: 8, m: ['thief', 18], item: ['w15', 1], b: { atk: 3, agi: 4 }, sk: { n: '뒤에서 찌르기', k: '어둠', p: 1.6, mp: 7 }, add: 'hood:#2c2622', d: '남의 것을 몰래 챙기는 재주를 익혔다. 어둠 속에서 손이 먼저 움직인다.' }),
    N('go2b', '고블린 주술사', 'go1', { lv: 8, m: ['gather', 18], item: ['herb', 4], b: { mp: 12, atk: 2 }, sk: { n: '독 안개', k: '독', p: 1.1, mp: 6, poison: 1 }, add: 'aura:#6aa06a', d: '숲의 독초와 뼈를 섞어 주술을 건다. 부족의 병을 낫게도 하고, 적을 썩게도 한다.' }),
    N('go3a', '그림자 도적', 'go2a', { lv: 18, m: ['thief', 45], trial: '그림자 시험', b: { atk: 6, agi: 7 }, sk: { n: '그림자 베기', k: '어둠', p: 2.2, mp: 14 }, add: 'aura:#5a4a8a|cape:#2c2622|s:1.1', d: '그림자에 몸을 접어 넣는다. 발소리도, 그림자도 남기지 않는다.' }),
    N('go3b', '홉고블린 호위대장', 'go2a', { lv: 18, m: ['combat', 45], trial: '부족 투기', b: { hp: 30, def: 5, atk: 4 }, sk: { n: '부하 부르기', k: '울림', p: 1.2, mp: 12, summon: 1 }, add: 's:1.28|crown:#8a2a2a', d: '고블린 가운데 크게 자란 자. 부족의 창을 모아 지휘한다.' }),
    N('go3c', '고블린 대주술사', 'go2b', { lv: 18, m: ['gather', 45], trial: '조상의 시험', b: { mp: 26, atk: 5 }, sk: { n: '역병 풀기', k: '독', p: 1.9, mp: 18, poison: 1 }, add: 'aura:#8a4aa0|hood:#3a2a4a|s:1.08', d: '부족의 병과 저주를 다스린다. 이름을 부르면 사라진 자도 돌아온다고 한다.' })
  ]);

  /* ══ 오크 ════════════════════════════════════ */
  L('orc', '오크', 'monster', 'img/iso/orc-m.png', [
    N('or1', '오크', '', { b: { hp: 10, atk: 2 }, d: '크고 근육질인 몸. 힘으로 말이 통하고, 약한 자를 얕본다.', sk: { n: '어깨 치기', k: '흙', p: 1.3, mp: 2 } }),
    N('or2a', '오크 전사', 'or1', { lv: 8, m: ['combat', 20], b: { hp: 20, atk: 4, def: 2 }, sk: { n: '함성', k: '울림', p: 1.2, mp: 6, buff: { atk: 3 } }, add: 'cape:#5a3a2a', d: '부족의 도끼를 들었다. 정면에서 맞서는 것이 자랑이다.' }),
    N('or2b', '오크 궁수', 'or1', { lv: 8, m: ['hunt', 20], b: { atk: 3, agi: 4 }, sk: { n: '사냥 화살', k: '바람', p: 1.7, mp: 6 }, add: 'hood:#3f4a2a', d: '힘을 멀리 보내는 법을 배웠다. 부족의 사냥은 이들이 연다.' }),
    N('or3a', '오크 광전사', 'or2a', { lv: 20, m: ['combat', 55], trial: '광기의 시험', b: { hp: 40, atk: 9 }, sk: { n: '광폭한 일격', k: '불', p: 2.6, mp: 16 }, add: 's:1.15|aura:#a04030', d: '아픔을 모르는 자. 피가 뜨거워질수록 도끼가 빨라진다.' }),
    N('or3b', '오크 대장', 'or2a', { lv: 20, m: ['combat', 45], quest: 'clan', b: { hp: 30, def: 7, atk: 5 }, sk: { n: '전장 지휘', k: '울림', p: 1.4, mp: 14, buff: { atk: 5, def: 3 } }, add: 'crown:#8a6a2a|s:1.18', d: '부족의 창을 모아 진을 짠다. 한 번의 함성으로 싸움의 흐름을 바꾼다.' }),
    N('or3c', '오크 명사수', 'or2b', { lv: 20, m: ['hunt', 55], trial: '천 걸음 시험', b: { atk: 8, agi: 7 }, sk: { n: '꿰뚫는 화살', k: '바람', p: 2.5, mp: 15, pierce: 1 }, add: 'hood:#3f4a2a|s:1.1', d: '천 걸음 밖의 눈을 맞힌다. 오크 가운데 가장 조용한 자.' }),
    N('or3d', '오크 사냥대장', 'or2b', { lv: 20, m: ['hunt', 45], quest: 'clan', b: { hp: 24, atk: 6, agi: 5 }, sk: { n: '무리 사냥', k: '바람', p: 1.6, mp: 12, summon: 1 }, add: 'cape:#4a5a2a', d: '사냥꾼을 이끌고 짐승 떼를 몰아넣는다.' })
  ]);

  /* ══ 해골 ════════════════════════════════════ */
  L('skeleton', '해골 병사', 'monster', 'img/btl/skeleton.png', [
    N('sk1', '해골 병사', '', { b: { def: 2 }, d: '뼈만 남은 몸. 아프지도, 배고프지도 않고, 명령을 잊지 않는다.', sk: { n: '녹슨 창', k: '죽음', p: 1.2, mp: 2 } }),
    N('sk2a', '해골 검사', 'sk1', { lv: 8, m: ['combat', 20], b: { atk: 4, def: 3 }, sk: { n: '뼈 검격', k: '죽음', p: 1.6, mp: 6 }, add: 'cape:#3a3a4a', d: '죽은 자의 검을 다시 들었다. 검을 다루던 손버릇이 남아 있다.' }),
    N('sk2b', '해골 궁수', 'sk1', { lv: 8, m: ['hunt', 20], b: { atk: 3, agi: 4 }, sk: { n: '뼈 화살', k: '죽음', p: 1.7, mp: 6 }, add: 'hood:#2a2a34', d: '눈이 없어도 바람으로 맞힌다.' }),
    N('sk2c', '해골 마법사', 'sk1', { lv: 8, m: ['gather', 20], b: { mp: 18, atk: 3 }, sk: { n: '한기', k: '얼음', p: 1.3, mp: 7, freeze: 1 }, add: 'aura:#6a8aa8', d: '무덤의 한기를 모아 쓴다. 뼈 사이로 푸른 불이 흐른다.' }),
    N('sk3a', '죽음의 기사', 'sk2a', { lv: 20, m: ['combat', 55], trial: '무덤의 시험', b: { hp: 40, atk: 9, def: 8 }, sk: { n: '죽음의 일격', k: '죽음', p: 2.6, mp: 18, drain: 1 }, art: 'img/art/ev-deathknight.png', add: 'aura:#6a4a8a|s:1.15', d: '검을 든 채 죽어서도 계속 싸우는 자. 명예를 잊지 않았다.' }),
    N('sk3b', '리치', 'sk2c', { lv: 20, m: ['gather', 55], trial: '영혼의 시험', b: { mp: 40, atk: 8 }, sk: { n: '영혼 거두기', k: '죽음', p: 2.4, mp: 22, drain: 1 }, art: 'img/art/ev-lich.png', add: 'aura:#7aa8c8|crown:#8a8aa0|s:1.05', d: '영혼을 그릇에 담아 오래 산다. 이름을 잊은 자들의 왕.' }),
    N('sk3c', '뼈 사령관', 'sk2b', { lv: 20, m: ['hunt', 45], quest: 'clan', b: { hp: 30, atk: 7, agi: 6 }, sk: { n: '해골 부르기', k: '죽음', p: 1.5, mp: 16, summon: 1 }, add: 's:1.2', d: '무덤에서 일어난 무리를 이끈다. 깃발은 낡은 방패 조각이다.' })
  ]);

  /* ══ 슬라임 ══════════════════════════════════ */
  L('slime', '슬라임', 'monster', 'img/btl/slime.png', [
    N('sl1', '슬라임', '', { b: { hp: 14, def: 2 }, d: '젤리 같은 몸. 칼이 미끄러지고, 무엇이든 녹여 먹는다.', sk: { n: '몸 덮치기', k: '물', p: 1.2, mp: 2 } }),
    N('sl2a', '산성 슬라임', 'sl1', { lv: 8, m: ['gather', 18], item: ['herb', 3], b: { atk: 4, hp: 16 }, sk: { n: '녹이는 물', k: '독', p: 1.6, mp: 7 }, add: 'aura:#8ac04a', d: '무엇이든 녹인다. 갑옷부터 먼저 먹는다.' }),
    N('sl2b', '굳은 슬라임', 'sl1', { lv: 8, m: ['combat', 18], b: { def: 6, hp: 24 }, sk: { n: '몸 굳히기', k: '흙', p: .8, mp: 6, shield: 3 }, add: 'aura:#6a8ac0', d: '몸을 단단히 굳혀 둔기처럼 밀어붙인다.' }),
    N('sl3a', '심연 슬라임', 'sl2a', { lv: 20, m: ['gather', 50], trial: '녹는 시험', b: { atk: 8, hp: 34 }, sk: { n: '심연의 물', k: '독', p: 2.5, mp: 18, poison: 1 }, art: 'img/art/ev-abyssslime.png', add: 'aura:#4a8a8a|s:1.15', d: '바닥 없는 물에서 올라왔다. 닿은 것은 형태를 잃는다.' }),
    N('sl3b', '녹는 왕', 'sl2b', { lv: 20, m: ['combat', 50], trial: '무쇠 시험', b: { hp: 50, def: 10, atk: 6 }, sk: { n: '왕의 무게', k: '흙', p: 2.0, mp: 18 }, add: 'crown:#c0a040|s:1.3', d: '동굴의 물을 삼켜 크게 자란 슬라임. 무쇠도 천천히 먹는다.' })
  ]);

  /* ══ 어린 비룡 ═══════════════════════════════ */
  L('whelp', '어린 비룡', 'monster', 'img/btl/dragon.png', [
    N('wy1', '어린 비룡', '', { b: { hp: 16, atk: 3, agi: 2 }, d: '날개가 아직 몸보다 작다. 나는 것보다 달리는 것이 빠르다.', sk: { n: '작은 숨결', k: '불', p: 1.4, mp: 5 } }),
    N('wy2a', '비룡', 'wy1', { lv: 9, m: ['combat', 22], b: { hp: 26, atk: 5, agi: 4 }, sk: { n: '날개 후려치기', k: '바람', p: 1.7, mp: 8 }, add: 'wings:1|s:1.12', d: '날개가 자랐다. 낮게 날아 덮친다.' }),
    N('wy2b', '화염 비룡', 'wy1', { lv: 9, m: ['gather', 22], b: { atk: 5, mp: 14 }, sk: { n: '불숨결', k: '불', p: 2.0, mp: 10 }, add: 'wings:1|aura:#c06030|s:1.1', d: '숨결에 불이 붙었다. 풀밭에 앉으면 마른 풀이 탄다.' }),
    N('wy3a', '성룡', 'wy2a', { lv: 22, m: ['combat', 60], trial: '하늘의 시험', b: { hp: 60, atk: 11, agi: 7 }, sk: { n: '하늘 내리치기', k: '바람', p: 2.8, mp: 20 }, art: 'img/art/ev-dragon.png', add: 'wings:1|s:1.35|aura:#8a8ad0', d: '다 자란 비룡. 제 하늘을 정하고 그 아래를 지킨다.' }),
    N('wy3b', '폭풍 비룡', 'wy2b', { lv: 22, m: ['gather', 55], trial: '폭풍의 시험', b: { atk: 10, mp: 30, agi: 8 }, sk: { n: '폭풍 숨결', k: '번개', p: 2.7, mp: 22, pierce: 1 }, add: 'wings:1|s:1.28|aura:#6a9ad0', d: '날갯짓마다 구름이 몰린다. 비가 오기 전에 하늘이 어두워진다.' })
  ]);

  /* ══ 임프 ════════════════════════════════════ */
  L('imp', '임프', 'monster', 'img/btl/goblin.png', [
    N('im1', '임프', '', { b: { agi: 3, mp: 8 }, d: '작은 악마. 장난과 불로 사람을 괴롭힌다.', sk: { n: '불티', k: '불', p: 1.2, mp: 3 } }),
    N('im2a', '불임프', 'im1', { lv: 8, m: ['gather', 18], b: { atk: 4, mp: 14 }, sk: { n: '불기둥', k: '불', p: 1.8, mp: 9 }, add: 'aura:#d06a30', d: '몸에서 불이 떨어진다. 밟은 자리는 오래 뜨겁다.' }),
    N('im2b', '교활한 임프', 'im1', { lv: 8, m: ['thief', 18], b: { agi: 6, atk: 3 }, sk: { n: '속삭임', k: '어둠', p: 1.3, mp: 8, fear: 1 }, add: 'hood:#3a2a3a', d: '귀에 대고 속삭여 겁을 심는다. 이름을 알면 부릴 수 있다고 한다.' }),
    N('im3a', '악마', 'im2a', { lv: 20, m: ['gather', 50], trial: '계약의 시험', b: { hp: 40, atk: 9, mp: 28 }, sk: { n: '지옥불', k: '불', p: 2.7, mp: 20 }, art: 'img/art/ev-demon.png', add: 'horns:1|wings:1|s:1.3|aura:#a03030', d: '계약으로 힘을 얻는다. 계약서에는 늘 작은 글씨가 있다.' }),
    N('im3b', '밤의 임프 영주', 'im2b', { lv: 20, m: ['thief', 50], trial: '그림자 시험', b: { atk: 8, agi: 9 }, sk: { n: '밤의 손', k: '어둠', p: 2.4, mp: 18, drain: 1 }, add: 'hood:#2a2a3a|crown:#6a4a8a', d: '밤에만 힘을 낸다. 해가 지면 마을 하나를 값으로 부른다.' })
  ]);

  /* ══ 트롤 ════════════════════════════════════ */
  L('troll', '트롤', 'monster', 'img/btl/golem.png', [
    N('tr1', '트롤', '', { b: { hp: 24, def: 3 }, d: '크고 둔하지만 상처가 빨리 아문다.', sk: { n: '몽둥이', k: '흙', p: 1.4, mp: 2 } }),
    N('tr2a', '동굴 트롤', 'tr1', { lv: 9, m: ['combat', 20], b: { hp: 34, def: 6 }, sk: { n: '돌 던지기', k: '흙', p: 1.8, mp: 6 }, add: 's:1.15', d: '동굴 벽을 등지고 산다. 어둠 속에서도 발소리로 찾는다.' }),
    N('tr2b', '재생 트롤', 'tr1', { lv: 9, m: ['gather', 20], b: { hp: 40, atk: 4 }, sk: { n: '상처 아물기', k: '빛', p: .8, mp: 8, heal: 28 }, add: 'aura:#7aa06a', d: '잘린 팔이 다시 자란다. 불로 지져야 멈춘다.' }),
    N('tr3a', '재생의 왕', 'tr2b', { lv: 22, m: ['gather', 55], trial: '불의 시험', b: { hp: 70, atk: 9, def: 8 }, sk: { n: '왕의 재생', k: '빛', p: 1.0, mp: 20, heal: 45 }, add: 'crown:#8a7a4a|s:1.3|aura:#8ac07a', d: '늪의 물을 다 마셔도 마르지 않는다. 불만이 두렵다.' }),
    N('tr3b', '바위 트롤', 'tr2a', { lv: 22, m: ['combat', 55], trial: '산의 시험', b: { hp: 60, def: 12, atk: 10 }, sk: { n: '산사태', k: '흙', p: 2.6, mp: 16 }, add: 's:1.35', d: '돌을 먹고 자랐다. 몸이 회색으로 굳어 있다.' })
  ]);

  /* ══ 들개 (개과) ═════════════════════════════ */
  L('dog', '들개', 'beast', 'img/btl/wolf.png', [
    N('do1', '들개', '', { b: { agi: 2 }, d: '마을 밖을 떠도는 들개. 사람 냄새를 기억한다.', sk: { n: '물어뜯기', k: '흙', p: 1.2, mp: 2 } }),
    N('do2a', '들늑대', 'do1', { lv: 7, m: ['hunt', 18], b: { atk: 3, agi: 4 }, sk: { n: '목덜미 물기', k: '흙', p: 1.6, mp: 4 }, add: 's:1.1', d: '무리에 섞여 사냥을 배웠다. 이제 혼자서도 사슴을 문다.' }),
    N('do2b', '사냥개', 'do1', { lv: 7, m: ['hunt', 14], item: ['bone', 2], b: { atk: 2, agi: 5 }, sk: { n: '쫓기', k: '바람', p: 1.4, mp: 3 }, add: 'hood:#6a4a2a', d: '사람 손에 길들여졌다. 냄새를 따라 끝까지 간다.' }),
    N('do3a', '우두머리 늑대', 'do2a', { lv: 18, m: ['hunt', 50], trial: '무리 시험', b: { hp: 26, atk: 7, agi: 6 }, sk: { n: '무리 부르기', k: '울림', p: 1.3, mp: 10, summon: 1 }, art: 'img/art/ev-wolfking.png', add: 's:1.22|aura:#a06040', d: '무리의 앞에 선다. 울음 한 번에 사냥이 시작된다.' }),
    N('do3b', '그림자 늑대', 'do2a', { lv: 18, m: ['hunt', 45], trial: '달빛 시험', b: { atk: 6, agi: 9 }, sk: { n: '그림자 도약', k: '어둠', p: 2.2, mp: 12 }, add: 'aura:#4a3a6a|s:1.12|glow:#8a6ad0', d: '달밤에만 모습을 드러낸다. 발자국이 남지 않는다.' }),
    N('do3c', '사냥개 대장', 'do2b', { lv: 18, m: ['hunt', 40], quest: 'pack', b: { hp: 22, atk: 6, agi: 7 }, sk: { n: '추적의 이빨', k: '바람', p: 2.0, mp: 10, pierce: 1 }, add: 's:1.14', d: '사람의 사냥을 이끈다. 도망친 자는 밤을 넘기지 못한다.' })
  ]);

  /* ══ 어린 늑대 ═══════════════════════════════ */
  L('wolf', '어린 늑대', 'beast', 'img/btl/wolf.png', [
    N('wo1', '어린 늑대', '', { b: { agi: 3 }, d: '이빨이 아직 작다. 무리 뒤를 따라다니며 배운다.', sk: { n: '작은 이빨', k: '흙', p: 1.1, mp: 2 } }),
    N('wo2a', '회색 늑대', 'wo1', { lv: 7, m: ['hunt', 18], b: { hp: 12, atk: 4, agi: 4 }, sk: { n: '무리 물기', k: '흙', p: 1.6, mp: 4 }, add: 's:1.15', d: '숲의 회색 늑대. 겨울이 오면 털이 두꺼워진다.' }),
    N('wo2b', '서리 늑대', 'wo1', { lv: 7, m: ['hunt', 18], item: ['fur', 2], b: { atk: 3, agi: 3, mp: 10 }, sk: { n: '서리 숨결', k: '얼음', p: 1.5, mp: 6, freeze: 1 }, add: 'aura:#8ac0e0', d: '봉우리에서 내려온 늑대. 숨결이 얼음처럼 하얗다.' }),
    N('wo3a', '달빛 늑대', 'wo2a', { lv: 18, m: ['hunt', 50], trial: '달빛 시험', b: { hp: 30, atk: 8, agi: 7 }, sk: { n: '달빛 울음', k: '빛', p: 2.3, mp: 14 }, add: 'aura:#c0c8f0|s:1.2', d: '보름달 아래에서만 제 힘을 낸다. 울음이 숲을 밝힌다.' }),
    N('wo3b', '서리 군주', 'wo2b', { lv: 18, m: ['hunt', 45], trial: '눈보라 시험', b: { atk: 7, mp: 24, agi: 6 }, sk: { n: '눈보라', k: '얼음', p: 2.2, mp: 16, freeze: 1 }, add: 'aura:#a0d0f0|s:1.18|glow:#cfe8ff', d: '눈보라를 몰고 다닌다. 지나간 자리는 길이 지워진다.' })
  ]);

  /* ══ 멧돼지 ══════════════════════════════════ */
  L('boar', '새끼 멧돼지', 'beast', 'img/btl/boar.png', [
    N('bo1', '새끼 멧돼지', '', { b: { hp: 10, def: 2 }, d: '줄무늬가 남은 새끼. 겁이 없어서 더 위험하다.', sk: { n: '들이받기', k: '흙', p: 1.2, mp: 2 } }),
    N('bo2a', '멧돼지', 'bo1', { lv: 7, m: ['combat', 16], b: { hp: 20, atk: 4, def: 4 }, sk: { n: '엄니 찌르기', k: '흙', p: 1.7, mp: 4 }, add: 's:1.2', d: '숲 바닥을 뒤집는다. 화가 나면 물러서지 않는다.' }),
    N('bo2b', '엄니 멧돼지', 'bo1', { lv: 7, m: ['hunt', 16], b: { atk: 5, def: 3 }, sk: { n: '돌진', k: '흙', p: 1.8, mp: 5 }, add: 's:1.24|aura:#8a5a3a', d: '엄니가 길게 자랐다. 나무를 뿌리째 뽑는다.' }),
    N('bo3a', '들판의 왕', 'bo2a', { lv: 18, m: ['combat', 50], trial: '들판 시험', b: { hp: 42, atk: 8, def: 7 }, sk: { n: '왕의 들이받기', k: '흙', p: 2.4, mp: 12 }, art: 'img/art/ev-boarking.png', add: 'crown:#c0a060|s:1.3', d: '들판의 풀을 다 먹고 자랐다. 땅이 울리면 다들 비켜선다.' }),
    N('bo3b', '상아 엄니', 'bo2b', { lv: 18, m: ['hunt', 45], trial: '사냥 시험', b: { atk: 9, def: 4, hp: 30 }, sk: { n: '꿰뚫는 엄니', k: '흙', p: 2.5, mp: 12, pierce: 1 }, add: 's:1.26|glow:#e0d0a0', d: '엄니가 상아처럼 하얗다. 값이 나가 사냥꾼이 끊이지 않는다.' })
  ]);

  /* ══ 곰 ══════════════════════════════════════ */
  L('bear', '곰 새끼', 'beast', 'img/btl/bear.png', [
    N('be1', '곰 새끼', '', { b: { hp: 14, def: 3 }, d: '겨울잠에서 막 깬 새끼. 어미 냄새를 찾는다.', sk: { n: '앞발', k: '흙', p: 1.2, mp: 2 } }),
    N('be2a', '큰곰', 'be1', { lv: 8, m: ['combat', 18], b: { hp: 26, atk: 5, def: 4 }, sk: { n: '후려치기', k: '흙', p: 1.8, mp: 5 }, add: 's:1.3', d: '숲에서 가장 큰 몸. 벌집을 통째로 뜯는다.' }),
    N('be2b', '동굴곰', 'be1', { lv: 8, m: ['hunt', 18], b: { hp: 22, atk: 6, def: 3 }, sk: { n: '물어뜯기', k: '흙', p: 1.7, mp: 5 }, add: 's:1.26|aura:#6a5a4a', d: '동굴에서 겨울을 난다. 눈이 어둠에 익었다.' }),
    N('be3a', '곰 대왕', 'be2a', { lv: 20, m: ['combat', 55], trial: '숲의 시험', b: { hp: 60, atk: 10, def: 8 }, sk: { n: '대지 울리기', k: '흙', p: 2.4, mp: 14 }, art: 'img/art/ev-bearking.png', add: 'crown:#a08050|s:1.4', d: '숲의 큰 곰들도 이 앞에서는 고개를 숙인다.' }),
    N('be3b', '설원의 왕', 'be2b', { lv: 20, m: ['hunt', 50], trial: '눈보라 시험', b: { hp: 50, atk: 9, def: 6, mp: 16 }, sk: { n: '얼음 앞발', k: '얼음', p: 2.2, mp: 14, freeze: 1 }, add: 'aura:#b0d8f0|s:1.34', d: '설원을 혼자 걷는다. 발자국 위에 눈이 곧 덮인다.' })
  ]);

  /* ══ 산토끼 ══════════════════════════════════ */
  L('hare', '산토끼', 'beast', 'img/btl/hare.png', [
    N('ha1', '산토끼', '', { b: { agi: 5 }, d: '빠른 다리 하나로 산다. 겁이 많아 하루에 세 번은 도망친다.', sk: { n: '높이 뛰기', k: '바람', p: .9, mp: 2 } }),
    N('ha2a', '큰토끼', 'ha1', { lv: 7, m: ['hunt', 14], b: { hp: 10, agi: 6 }, sk: { n: '발차기', k: '바람', p: 1.4, mp: 4 }, add: 's:1.2', d: '발이 길어졌다. 뒤로 차면 돌도 깨진다.' }),
    N('ha2b', '뿔토끼', 'ha1', { lv: 7, m: ['gather', 14], item: ['herb', 3], b: { atk: 3, agi: 5 }, sk: { n: '뿔 들이받기', k: '흙', p: 1.5, mp: 4 }, add: 'horns:1|s:1.15', d: '이마에 작은 뿔이 돋았다. 약초 냄새를 맡아 뿌리를 파낸다.' }),
    N('ha3a', '들판의 질주자', 'ha2a', { lv: 17, m: ['hunt', 45], trial: '질주 시험', b: { agi: 12, atk: 6 }, sk: { n: '바람 발차기', k: '바람', p: 2.2, mp: 10 }, add: 's:1.25|aura:#c0d0a0', d: '들판을 가로지르는 속도. 사냥개도 따라오지 못한다.' }),
    N('ha3b', '달토끼', 'ha2b', { lv: 17, m: ['gather', 45], trial: '달빛 시험', b: { agi: 9, mp: 18 }, sk: { n: '달빛 약', k: '빛', p: 1.0, mp: 12, heal: 30 }, add: 'aura:#e0d8f0|s:1.18', d: '달이 뜨면 약초가 더 잘 보인다. 다친 이를 낫게 한다.' })
  ]);

  /* ══ 어린 매 ═════════════════════════════════ */
  L('falcon', '어린 매', 'beast', 'img/btl/falcon.png', [
    N('fa1', '어린 매', '', { b: { agi: 4, atk: 2 }, d: '날개가 짧아 아직 낮게만 난다. 눈은 이미 멀리 본다.', sk: { n: '발톱', k: '바람', p: 1.2, mp: 2 } }),
    N('fa2a', '사냥매', 'fa1', { lv: 7, m: ['hunt', 18], b: { atk: 4, agi: 6 }, sk: { n: '급강하', k: '바람', p: 1.8, mp: 5 }, add: 'wings:1', d: '사람 손에서 사냥을 배웠다. 손짓 한 번에 하늘로 오른다.' }),
    N('fa2b', '하늘매', 'fa1', { lv: 7, m: ['hunt', 16], b: { agi: 7, atk: 3 }, sk: { n: '먼 눈', k: '바람', p: 1.3, mp: 4 }, add: 'wings:1|aura:#a0c0e0', d: '절벽 위에 둥지를 튼다. 구름 아래를 다 본다.' }),
    N('fa3a', '폭풍매', 'fa2a', { lv: 18, m: ['hunt', 50], trial: '폭풍 시험', b: { atk: 8, agi: 10 }, sk: { n: '폭풍 강하', k: '번개', p: 2.4, mp: 14, pierce: 1 }, add: 'wings:1|aura:#8ab0e0|s:1.2', d: '폭풍 속에서 날개를 편다. 번개가 먼저 지나간 자리를 뒤따른다.' }),
    N('fa3b', '하늘의 눈', 'fa2b', { lv: 18, m: ['hunt', 45], trial: '절벽 시험', b: { agi: 9, mp: 16, atk: 5 }, sk: { n: '먼 곳 보기', k: '바람', p: 1.6, mp: 12 }, add: 'wings:1|aura:#cfe8ff|s:1.14', d: '하루에 오백 리를 본다고 한다. 사냥꾼이 이 새를 먼저 찾는다.' })
  ]);

  /* ══ 거미 ════════════════════════════════════ */
  L('spider', '거미', 'beast', 'img/btl/spider.png', [
    N('sp1', '거미', '', { b: { agi: 3, atk: 2 }, d: '여덟 다리로 조용히 기어간다. 그물은 아직 작다.', sk: { n: '거미줄', k: '독', p: 1.0, mp: 3 } }),
    N('sp2a', '큰거미', 'sp1', { lv: 7, m: ['combat', 16], b: { hp: 12, atk: 4 }, sk: { n: '독니', k: '독', p: 1.6, mp: 5, poison: 1 }, add: 's:1.2', d: '동굴 천장에 붙어 기다린다.' }),
    N('sp2b', '독거미', 'sp1', { lv: 7, m: ['gather', 16], b: { atk: 5, agi: 5 }, sk: { n: '맹독', k: '독', p: 1.4, mp: 6, poison: 1 }, add: 'aura:#8ac04a', d: '풀숲의 독을 몸에 담았다. 한 번 물리면 사흘을 앓는다.' }),
    N('sp3a', '거미 여왕', 'sp2b', { lv: 18, m: ['gather', 50], trial: '그물 시험', b: { hp: 34, atk: 8, agi: 6 }, sk: { n: '그물 옥죄기', k: '독', p: 2.3, mp: 15, poison: 1 }, art: 'img/art/ev-spiderqueen.png', add: 'crown:#6a4a6a|s:1.3|aura:#a06aa0', d: '동굴 하나를 그물로 덮었다. 새끼들이 그물을 따라 움직인다.' }),
    N('sp3b', '그물 군주', 'sp2a', { lv: 18, m: ['combat', 45], quest: 'pack', b: { hp: 40, atk: 9, def: 5 }, sk: { n: '덫 치기', k: '독', p: 2.0, mp: 13, freeze: 1 }, add: 's:1.32', d: '지나가는 길마다 덫을 놓는다. 숲의 사냥꾼도 이 길은 피한다.' })
  ]);

  /* ══ 수인족 (늑대·여우·매) ═══════════════════ */
  L('beastkin', '어린 수인', 'beastkin', 'img/art/race-beastwolf.png', [
    N('bk1', '어린 수인', '', { b: { agi: 2 }, d: '짐승의 귀와 꼬리를 가진 사람. 아직 어느 쪽도 되지 못했다.', sk: { n: '날카로운 감각', k: '바람', p: 1.1, mp: 3 } }),
    N('bk2a', '늑대 전사', 'bk1', { lv: 8, m: ['combat', 18], b: { hp: 16, atk: 5, agi: 3 }, sk: { n: '늑대 이빨', k: '흙', p: 1.7, mp: 6 }, add: 'cape:#5a4a3a', d: '무리에서 싸우는 법을 배웠다. 이빨과 검을 함께 쓴다.' }),
    N('bk2b', '여우 궁수', 'bk1', { lv: 8, m: ['hunt', 18], b: { atk: 4, agi: 5 }, sk: { n: '속임수 화살', k: '바람', p: 1.6, mp: 6 }, add: 'hood:#8a5a2a', d: '바람을 읽고 쏜다. 한 발로 두 마리를 노린다.', art: 'img/art/race-beastfox.png'}),
    N('bk2c', '매 정찰병', 'bk1', { lv: 8, m: ['hunt', 14], b: { agi: 6, atk: 3 }, sk: { n: '먼 눈', k: '바람', p: 1.3, mp: 5 }, add: 'wings:1|aura:#a8c8e0', d: '날개를 펴고 하늘에서 길을 살핀다. 적의 수를 세어 온다.', art: 'img/art/race-beastbird.png'}),
    N('bk3a', '광포한 늑대왕', 'bk2a', { lv: 20, m: ['combat', 55], trial: '무리 시험', b: { hp: 34, atk: 9, def: 5 }, sk: { n: '광포한 물기', k: '흙', p: 2.6, mp: 14, drain: 1 }, art: 'img/art/ev-wolfking.png', add: 'cape:#7a2a2a|crown:#8a6a3a|s:1.2', d: '무리의 왕. 이빨에 피가 마르지 않는다.' }),
    N('bk3b', '구미호 술사', 'bk2b', { lv: 20, m: ['gather', 50], trial: '아홉 꼬리 시험', b: { mp: 34, atk: 7 }, sk: { n: '꼬리 불꽃', k: '불', p: 2.4, mp: 18 }, art: 'img/art/ev-gumiho.png', add: 'aura:#e0a060|s:1.1', d: '꼬리가 아홉으로 늘었다. 사람을 홀리는 노래를 부른다.' }),
    N('bk3c', '하늘매 명사수', 'bk2c', { lv: 20, m: ['hunt', 55], trial: '절벽 시험', b: { atk: 8, agi: 9 }, sk: { n: '하늘을 가르는 화살', k: '바람', p: 2.5, mp: 15, pierce: 1 }, add: 'wings:1|aura:#cfe8ff|s:1.12', d: '하늘에서 쏜 화살이 땅의 눈을 맞힌다.', art: 'img/art/race-beastbird.png'})
  ]);

  /* ══ 용인족 ══════════════════════════════════ */
  L('dragonkin', '어린 용인', 'dragonkin', 'img/art/race-dragonkin.png', [
    N('dk1', '어린 용인', '', { b: { hp: 12, atk: 2, def: 2 }, d: '비늘이 아직 부드럽다. 숨결에 아주 작은 불티가 섞인다.', sk: { n: '작은 숨결', k: '불', p: 1.2, mp: 4 } }),
    N('dk2a', '비늘 방패병', 'dk1', { lv: 8, m: ['combat', 18], b: { hp: 24, def: 6 }, sk: { n: '비늘 벽', k: '흙', p: .8, mp: 6, shield: 3 }, add: 's:1.12', d: '비늘을 세워 방패로 쓴다. 용인 가운데 가장 단단하다.', art: 'img/art/race-dragonkin.png'}),
    N('dk2b', '화염 숨결 술사', 'dk1', { lv: 8, m: ['gather', 18], b: { atk: 5, mp: 14 }, sk: { n: '화염 숨결', k: '불', p: 1.9, mp: 9 }, add: 'aura:#d06a30', d: '숨결에 불을 붙였다. 돌도 하얗게 달군다.', art: 'img/art/race-dragonkin.png'}),
    N('dk3a', '고룡 기사', 'dk2a', { lv: 20, m: ['combat', 55], trial: '고룡의 시험', b: { hp: 40, atk: 9, def: 10 }, sk: { n: '용의 일격', k: '불', p: 2.2, mp: 16, pierce: 1 }, art: 'img/art/ev-dragonknight.png', add: 's:1.2|aura:#c08040', d: '비늘이 판금처럼 굳었다. 검과 방패가 한 몸이 된다.' }),
    N('dk3b', '적룡 대마법사', 'dk2b', { lv: 20, m: ['gather', 55], trial: '불의 시험', b: { atk: 8, mp: 36 }, sk: { n: '용의 불기둥', k: '불', p: 2.8, mp: 22 }, add: 'aura:#e04a30|wings:1|s:1.12', d: '붉은 용의 피가 끓는다. 비술과 숨결이 한 줄기로 뻗는다.' }),
    N('dk3c', '푸른 용창병', 'dk2a', { lv: 20, m: ['combat', 45], quest: 'clan', b: { hp: 32, atk: 8, def: 6, agi: 4 }, sk: { n: '파도 창', k: '물', p: 2.3, mp: 14 }, add: 'aura:#4a8ac0', d: '물의 비늘을 두른 창병. 파도를 타고 내려온다.', art: 'img/art/race-dragonkin.png'}),
    N('dk3d', '폭풍 용기사', 'dk2b', { lv: 20, m: ['combat', 50], quest: 'clan', b: { atk: 9, agi: 6, hp: 28 }, sk: { n: '번개 숨결', k: '번개', p: 2.5, mp: 18, pierce: 1 }, add: 'wings:1|aura:#7aa0e0', d: '구름을 부르는 숨결. 창 끝에 번개가 맺힌다.', art: 'img/art/race-dragonkin.png'})
  ]);

  /* ══ 어인족 ══════════════════════════════════ */
  L('merfolk', '물가 전사', 'merfolk', 'img/art/race-merfolk.png', [
    N('mf1', '물가 전사', '', { b: { hp: 12, atk: 2, agi: 2 }, d: '물에서 나와 물가를 지키는 이. 오래 마른 곳에서는 힘이 준다.', sk: { n: '물 창', k: '물', p: 1.3, mp: 3 } }),
    N('mf2a', '파도 창병', 'mf1', { lv: 8, m: ['combat', 18], b: { atk: 5, agi: 4 }, sk: { n: '파도 찌르기', k: '물', p: 1.8, mp: 6 }, add: 'aura:#4a8ac0', d: '파도를 등지고 창을 세운다. 물이 함께 밀려온다.', art: 'img/art/race-merfolk.png'}),
    N('mf2b', '심해 주술사', 'mf1', { lv: 8, m: ['gather', 18], b: { mp: 18, atk: 3 }, sk: { n: '소금 물결', k: '물', p: 1.6, mp: 8 }, add: 'aura:#5a9aa0|hood:#2a4a5a', d: '깊은 물의 노래를 부른다. 듣는 이는 물을 마신 듯하다.', art: 'img/art/race-merfolk.png'}),
    N('mf3a', '산호 수호장', 'mf2a', { lv: 20, m: ['combat', 55], trial: '산호 시험', b: { hp: 38, atk: 8, def: 8 }, sk: { n: '산호 벽', k: '물', p: 1.4, mp: 14, shield: 4 }, art: 'img/art/ev-coralguard.png', add: 's:1.18|aura:#d08a8a', d: '산호로 만든 갑옷. 부서져도 바다가 다시 붙여 준다.' }),
    N('mf3b', '심해 군주', 'mf2b', { lv: 20, m: ['gather', 55], trial: '심해 시험', b: { mp: 40, atk: 8 }, sk: { n: '심해의 손', k: '물', p: 2.7, mp: 22 }, art: 'img/art/ev-deeplord.png', add: 'crown:#c0c0a0|s:1.22|aura:#3a6a9a', d: '해구의 것이 이름을 부른다. 물밖에서도 발밑에 물이 고인다.' }),
    N('mf3c', '노래하는 파도', 'mf2b', { lv: 20, m: ['gather', 45], quest: 'song', b: { mp: 32, agi: 6 }, sk: { n: '파도 노래', k: '물', p: 2.0, mp: 16, fear: 1 }, add: 'aura:#a0d0e0', d: '노래로 폭풍을 잠재운다. 배가 이 노래를 들으면 닻을 내린다.', art: 'img/art/race-merfolk.png'})
  ]);

  /* ══ 자동인형 ════════════════════════════════ */
  L('automaton', '낡은 태엽 인형', 'automaton', 'img/btl/golem.png', [
    N('au1', '낡은 태엽 인형', '', { b: { hp: 12, def: 4, agi: 1 }, d: '태엽이 절반만 감겨 있다. 녹슨 팔이 한 번씩 걸린다.', sk: { n: '쇠 주먹', k: '흙', p: 1.3, mp: 2 } }),
    N('au2a', '무쇠 수호기', 'au1', { lv: 8, m: ['combat', 18], b: { hp: 26, def: 8 }, sk: { n: '쇠 방패', k: '흙', p: .9, mp: 6, shield: 3 }, add: 's:1.15', d: '몸 곳곳을 무쇠판으로 덧댔다. 무엇을 지키도록 만들어졌는지는 잊었다.' }),
    N('au2b', '화포 장치', 'au1', { lv: 8, m: ['craft', 18], b: { atk: 6, agi: 2 }, sk: { n: '쇠구슬', k: '불', p: 1.8, mp: 8 }, add: 'aura:#c08050', d: '등에 작은 화포를 달았다. 쏘면 몸이 뒤로 밀린다.' }),
    N('au3a', '고대 거신', 'au2a', { lv: 20, m: ['craft', 55], trial: '거신의 시험', b: { hp: 70, def: 12, atk: 8 }, sk: { n: '거신의 발', k: '흙', p: 2.6, mp: 16 }, art: 'img/art/ev-colossus.png', add: 's:1.45|aura:#a0a0b0', d: '잊힌 시대의 거신. 지금은 다시 움직인다.' }),
    N('au3b', '비술 포대', 'au2b', { lv: 20, m: ['craft', 50], trial: '폭발 시험', b: { atk: 11, mp: 20 }, sk: { n: '비술 포격', k: '번개', p: 2.9, mp: 20, pierce: 1 }, add: 's:1.2|aura:#7a9ad0|glow:#9fd0ff', d: '몸에 새긴 비술로 쇠구슬을 쏜다. 쏜 자리에는 구멍만 남는다.' }),
    N('au3c', '기계 대장로', 'au2b', { lv: 20, m: ['smith', 50], quest: 'craft', b: { hp: 40, def: 8, mp: 16 }, sk: { n: '태엽 되감기', k: '빛', p: 1.0, mp: 12, heal: 40 }, add: 'crown:#c0a060|s:1.12', d: '스스로를 고치며 오래 살았다. 이름을 스스로 지어 붙였다.' })
  ]);

  /* ══ 마인족 ══════════════════════════════════ */
  L('demonkin', '마인 수련생', 'demonkin', 'img/btl/raider.png', [
    N('dn1', '마인 수련생', '', { b: { atk: 2, mp: 8 }, d: '뿔이 담긴 어린 마인. 어둠이 편하고 빛이 아프다.', sk: { n: '어둠 손', k: '어둠', p: 1.3, mp: 4 } }),
    N('dn2a', '암흑 검사', 'dn1', { lv: 8, m: ['combat', 18], b: { atk: 5, agi: 3 }, sk: { n: '어둠 베기', k: '어둠', p: 1.7, mp: 7 }, add: 'hood:#2a2030|cape:#3a2a3a', d: '검을 어둠에 담가 벼렸다. 빼면 빛이 검게 물든다.' }),
    N('dn2b', '혈마법사', 'dn1', { lv: 8, m: ['gather', 18], b: { mp: 18, atk: 4 }, sk: { n: '피의 불꽃', k: '불', p: 1.6, mp: 8, drain: 1 }, add: 'aura:#a02a4a', d: '제 피를 태워 비술을 쓴다. 그 대가를 줄이는 법은 아직 모른다.' }),
    N('dn3a', '심연 기사단장', 'dn2a', { lv: 20, m: ['combat', 55], trial: '심연의 시험', b: { hp: 38, atk: 10, def: 6 }, sk: { n: '심연 일격', k: '어둠', p: 2.7, mp: 18, drain: 1 }, art: 'img/art/ev-abyssknight.png', add: 'crown:#6a4a8a|cape:#2a1a3a|s:1.18|aura:#8a4ad0', d: '심연에서 돌아온 기사단의 우두머리. 그림자 하나로 한 성문을 연다.' }),
    N('dn3b', '마왕의 후예', 'dn2b', { lv: 20, m: ['gather', 55], trial: '왕좌의 시험', b: { hp: 34, atk: 9, mp: 40 }, sk: { n: '왕의 저주', k: '어둠', p: 2.8, mp: 24, fear: 1 }, art: 'img/art/ev-demonheir.png', add: 'horns:1|crown:#c0a060|s:1.24|aura:#a02a6a', d: '피에 옛 왕의 것이 흐른다. 이름을 부르면 먼 곳의 것도 고개를 숙인다.' }),
    N('dn3c', '혈서의 군주', 'dn2b', { lv: 20, m: ['gather', 50], quest: 'blood', b: { atk: 8, mp: 32, hp: 30 }, sk: { n: '혈서', k: '어둠', p: 2.3, mp: 20, drain: 1 }, add: 'aura:#c02a4a|crown:#8a2a3a', d: '계약을 피로 쓴다. 계약서에 적힌 자는 다르게 살게 된다.' })
  ]);
})();

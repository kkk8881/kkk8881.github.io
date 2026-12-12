/* ── 진화·전직 계통도: 인간 · 엘프 · 드워프 ─────────────────────
   사람은 지금 하는 일(직업)에 따라 계통이 갈리고, 엘프·드워프는
   태어난 종족의 길을 따라 1차 → 2차 → 3차로 오른다. 오를 때마다
   호칭·전신 붓그림·능력치·고유 기술이 실제로 바뀐다. */
(function () {
  'use strict';

  var EV = window.EVO = window.EVO || { lines: {}, order: [], byId: {} };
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
    EV.lines[key] = line; EV.order.push(key);
    nodes.forEach(function (x) { x.line = key; EV.byId[x.id] = x; });
    nodes.forEach(function (x) {
      var t = 1, p = x.p, guard = 0;
      while (p && guard++ < 8) { var q = null; for (var i = 0; i < nodes.length; i++) if (nodes[i].id === p) q = nodes[i]; if (!q) break; t++; p = q.p; }
      x.tier = t;
    });
    return line;
  }

  /* ══ 사람: 싸움 계통 ══════════════════════════ */
  L('human_combat', '싸움 계통', 'human', 'img/btl/hero.png', [
    N('hc1', '견습 무사', '', { b: { hp: 8, atk: 2 }, d: '창이나 검을 처음 쥔 사람. 배운 것보다 겪은 것이 많다.', sk: { n: '기본 베기', k: '흙', p: 1.2, mp: 2 } }),
    N('hc2a', '기사', 'hc1', { lv: 9, m: ['combat', 25], item: ['ore', 2], b: { hp: 20, atk: 5, def: 5 }, sk: { n: '방패 밀치기', k: '흙', p: 1.5, mp: 7, shield: 2 }, add: 'plate', d: '서약을 하고 갑옷을 받았다. 이름보다 맹세가 앞선다.' }),
    N('hc2b', '검사', 'hc1', { lv: 9, m: ['combat', 25], b: { atk: 6, agi: 4 }, sk: { n: '연속 베기', k: '바람', p: 1.3, mp: 8, hits: 2 }, add: 'leather', d: '검을 두 번, 세 번 잇는다. 발이 먼저 다음 자리를 안다.' }),
    N('hc2c', '창병', 'hc1', { lv: 9, m: ['combat', 25], item: ['wood', 3], b: { atk: 5, def: 3, agi: 2 }, sk: { n: '관통 찌르기', k: '흙', p: 1.8, mp: 7, pierce: 1 }, add: 'chain', d: '거리를 지키며 찌른다. 가까이 오기 전에 끝난다.' }),
    N('hc3a', '성기사', 'hc2a', { lv: 22, m: ['combat', 60], trial: '서약의 시험', b: { hp: 40, atk: 8, def: 9 }, sk: { n: '빛의 방패', k: '빛', p: 1.2, mp: 18, shield: 4 }, art: 'img/art/ev-paladin.png', add: 'plate|aura:#e0d0a0', d: '빛 앞에 선 기사. 방패 뒤의 사람을 먼저 지킨다.' }),
    N('hc3b', '검성', 'hc2b', { lv: 22, m: ['combat', 60], trial: '천 번의 시험', b: { atk: 12, agi: 7 }, sk: { n: '한 점 베기', k: '바람', p: 2.9, mp: 18, pierce: 1 }, art: 'img/art/ev-swordmaster.png', add: 'leather|aura:#cfe0e8', d: '한 번의 베기로 끝낸다. 칼을 뽑는 소리조차 남기지 않는다.' }),
    N('hc3c', '용창 기사', 'hc2c', { lv: 22, m: ['combat', 55], quest: 'knight', b: { atk: 10, def: 7, hp: 30 }, sk: { n: '용을 꿰는 창', k: '불', p: 2.6, mp: 16, pierce: 1 }, add: 'chain|cape:#7a2a2a', d: '창 하나로 큰 짐승을 세운다. 창끝에 용의 비늘을 박았다.' })
  ]);

  /* ══ 사람: 사냥 계통 ══════════════════════════ */
  L('human_hunt', '사냥 계통', 'human', 'img/btl/ally-archer.png', [
    N('hh1', '사냥꾼', '', { b: { agi: 3, atk: 1 }, d: '숲의 길과 짐승의 습관을 안다.', sk: { n: '조준 사격', k: '바람', p: 1.4, mp: 3 } }),
    N('hh2a', '명사수', 'hh1', { lv: 9, m: ['hunt', 25], item: ['feather', 3], b: { atk: 6, agi: 5 }, sk: { n: '꿰뚫는 화살', k: '바람', p: 1.9, mp: 8, pierce: 1 }, add: 'leather|hood:#4a5a34', d: '백 걸음의 눈을 맞힌다. 바람이 세면 더 멀리 쏜다.' }),
    N('hh2b', '추적자', 'hh1', { lv: 9, m: ['hunt', 20], b: { agi: 5, hp: 10 }, sk: { n: '덫 놓기', k: '흙', p: 1.3, mp: 6, freeze: 1 }, add: 'leather', d: '발자국 하나로 사흘 전 일을 안다. 도망친 짐승도 찾아낸다.' }),
    N('hh3a', '신궁', 'hh2a', { lv: 22, m: ['hunt', 60], trial: '천 걸음 시험', b: { atk: 11, agi: 8 }, sk: { n: '하늘을 긋는 화살', k: '바람', p: 2.8, mp: 18, pierce: 1 }, art: 'img/art/ev-sharpshooter.png', add: 'leather|aura:#cfe8d0', d: '화살 하나로 성문 위의 깃발을 떨어뜨린다.' }),
    N('hh3b', '매의 눈', 'hh2b', { lv: 22, m: ['hunt', 55], quest: 'ranger', b: { agi: 9, hp: 22 }, sk: { n: '숲의 눈', k: '바람', p: 2.2, mp: 16, summon: 1 }, add: 'leather|cape:#3f5840', d: '숲이 이 사람에게 길을 알려 준다. 새들이 먼저 적을 알린다.' })
  ]);

  /* ══ 사람: 그림자 계통 ════════════════════════ */
  L('human_shadow', '그림자 계통', 'human', 'img/btl/peddler.png', [
    N('hs1', '도적', '', { b: { agi: 4 }, d: '남의 것을 조용히 가져오는 재주. 들키면 달린다.', sk: { n: '급습', k: '어둠', p: 1.5, mp: 4 } }),
    N('hs2a', '밤도적', 'hs1', { lv: 9, m: ['thief', 25], b: { atk: 6, agi: 6 }, sk: { n: '뒤에서 찌르기', k: '어둠', p: 2.0, mp: 9 }, add: 'hood', d: '밤에만 일한다. 자물쇠는 소리도 없이 열린다.' }),
    N('hs2b', '자물쇠꾼', 'hs1', { lv: 9, m: ['craft', 20], item: ['ironbar', 2], b: { def: 4, agi: 3, hp: 14 }, sk: { n: '덫 풀기', k: '흙', p: 1.0, mp: 6, shield: 2 }, add: 'leather', d: '어떤 문이든 연다. 대신 연 자리를 흔적 없이 닫아 둔다.' }),
    N('hs3a', '그림자 군주', 'hs2a', { lv: 22, m: ['thief', 60], trial: '그림자 시험', b: { atk: 11, agi: 10 }, sk: { n: '그림자 베기', k: '어둠', p: 2.8, mp: 18 }, art: 'img/art/ev-shadowlord.png', add: 'hood|cape:#221a26|aura:#6a4a9a', d: '이름을 지운 자. 밤의 이름으로 부르면 대답한다.' }),
    N('hs3b', '밤의 왕', 'hs2b', { lv: 22, m: ['thief', 50], quest: 'thieves', b: { hp: 30, agi: 7, def: 6 }, sk: { n: '밤의 손', k: '어둠', p: 2.2, mp: 16, drain: 1 }, add: 'crown:#4a3a6a|hood|aura:#4a3a7a', d: '도둑들의 왕. 성문 열쇠를 목에 걸고 다닌다.' })
  ]);

  /* ══ 사람: 비술 계통 ══════════════════════════ */
  L('human_magic', '비술 계통', 'human', 'img/btl/hero.png', [
    N('hm1', '비술사', '', { b: { mp: 12, atk: 1 }, d: '책에서 배운 비술을 겨우 쓸 수 있다. 손끝이 아직 뜨겁다.', sk: { n: '불꽃씨앗', k: '불', p: 1.4, mp: 4 } }),
    N('hm2a', '대마법사', 'hm1', { lv: 9, m: ['gather', 25], item: ['crystal', 1], b: { mp: 28, atk: 6 }, sk: { n: '화염구', k: '불', p: 2.0, mp: 12 }, add: 'robe|aura:#7d4f9a', d: '비술을 말이 아니라 손짓으로 쓴다. 한 번에 여럿을 태운다.' }),
    N('hm2b', '연금술사', 'hm1', { lv: 9, m: ['craft', 25], item: ['herb', 4], b: { mp: 18, atk: 4 }, sk: { n: '산성 물', k: '독', p: 1.6, mp: 9, poison: 1 }, add: 'robe', d: '재료를 섞어 무엇이든 만든다. 가끔 크게 터진다.' }),
    N('hm3a', '대현자', 'hm2a', { lv: 22, m: ['gather', 60], trial: '별의 시험', b: { mp: 50, atk: 10 }, sk: { n: '별의 불', k: '불', p: 2.9, mp: 24 }, art: 'img/art/ev-sage.png', add: 'robe|aura:#c0a060|s:1.04', d: '별이 도는 법을 읽는다. 이름을 부르면 비술이 스스로 온다.' }),
    N('hm3b', '잿불 대마법사', 'hm2b', { lv: 22, m: ['craft', 55], quest: 'ember', b: { mp: 40, atk: 9 }, sk: { n: '잿불 폭풍', k: '재', p: 2.7, mp: 22 }, art: 'img/art/ev-embersage.png', add: 'robe|aura:#e06a30', d: '잿불의 서를 손에 넣은 자. 태운 자리에서 다시 피어난다.' }),
    N('hm3c', '술의 대가', 'hm2b', { lv: 22, m: ['gather', 50], quest: 'ritual', b: { mp: 34, atk: 7, hp: 20 }, sk: { n: '굴복의 술', k: '어둠', p: 2.0, mp: 18, fear: 1 }, add: 'robe|crown:#6a4a7a', d: '사람과 짐승의 마음을 다스린다. 대가는 늘 누군가 치른다.' })
  ]);

  /* ══ 사람: 믿음 계통 ══════════════════════════ */
  L('human_faith', '믿음 계통', 'human', 'img/btl/ally-priest.png', [
    N('hf1', '사제', '', { b: { mp: 10, def: 1 }, d: '신전에서 기도하는 법을 배웠다. 상처를 싸매는 손이 익었다.', sk: { n: '치유의 빛', k: '빛', p: 0, mp: 6, heal: 30 } }),
    N('hf2a', '대사제', 'hf1', { lv: 9, m: ['gather', 25], item: ['candle', 4], b: { mp: 26, def: 4, hp: 16 }, sk: { n: '정화의 빛', k: '빛', p: 1.0, mp: 12, heal: 45, cure: 1 }, add: 'robe|aura:#e0d0a0', d: '병과 저주를 씻는다. 성전의 문을 여는 열쇠를 쥐었다.' }),
    N('hf2b', '치유사', 'hf1', { lv: 9, m: ['gather', 20], b: { mp: 20, agi: 3 }, sk: { n: '싸매기', k: '빛', p: 0, mp: 8, heal: 40 }, add: 'cloth', d: '어떤 상처든 멈춘다. 피를 보면 손이 먼저 움직인다.' }),
    N('hf3a', '성자', 'hf2a', { lv: 22, m: ['gather', 60], trial: '빛의 시험', b: { mp: 46, def: 8, hp: 30 }, sk: { n: '성광', k: '빛', p: 1.8, mp: 22, heal: 70, cure: 1 }, art: 'img/art/ev-saint.png', add: 'robe|aura:#f0e0b0|s:1.04', d: '빛이 이 사람을 통해 내린다. 다친 자가 이름만 불러도 낫는다.' }),
    N('hf3b', '빛의 수호자', 'hf2b', { lv: 22, m: ['combat', 50], quest: 'guardian', b: { hp: 40, def: 9, mp: 26 }, sk: { n: '수호의 벽', k: '빛', p: 1.2, mp: 18, shield: 5 }, add: 'plate|aura:#e0e0c0', d: '성전의 문 앞에 선다. 지키는 동안은 물러서지 않는다.' }),
    N('hf3c', '노래하는 사제', 'hf2b', { lv: 22, m: ['gather', 45], quest: 'song', b: { mp: 34, agi: 5 }, sk: { n: '용기의 노래', k: '빛', p: 1.0, mp: 14, buff: { atk: 4, def: 3 } }, add: 'cloth|aura:#cfe0e0', d: '노래로 겁먹은 자를 다시 세운다. 목소리가 성벽보다 멀리 간다.' })
  ]);

  /* ══ 사람: 교역 계통 ══════════════════════════ */
  L('human_trade', '교역 계통', 'human', 'img/btl/peddler.png', [
    N('ht1', '행상', '', { b: { agi: 1, mp: 4 }, d: '수레 하나와 장부 하나. 값을 아는 것이 무기다.', sk: { n: '값 깎기', k: '흙', p: 1.0, mp: 4 } }),
    N('ht2a', '대상단주', 'ht1', { lv: 9, m: ['trade', 25], item: ['silk', 2], b: { hp: 16, agi: 3, mp: 12 }, sk: { n: '호위 부르기', k: '울림', p: 1.2, mp: 10, summon: 1 }, add: 'robe|cloak', d: '수레 열 대를 끈다. 길마다 이름을 아는 사람이 있다.' }),
    N('ht2b', '밀수업자', 'ht1', { lv: 9, m: ['trade', 20], b: { agi: 5, atk: 3 }, sk: { n: '숨은 길', k: '어둠', p: 1.4, mp: 8 }, add: 'coat', d: '세금을 내지 않는 길을 안다. 검문에는 늘 웃는 얼굴로 선다.' }),
    N('ht3a', '교역왕', 'ht2a', { lv: 22, m: ['trade', 60], trial: '큰 장의 시험', b: { hp: 30, mp: 26, agi: 5 }, sk: { n: '값의 지배', k: '울림', p: 1.6, mp: 20, buff: { atk: 3, def: 3 } }, art: 'img/art/ev-tradeking.png', add: 'robe|coat|crown:#c0a060', d: '세 나라의 값을 한 손에 쥔다. 이 사람이 고개를 젓으면 배가 멈춘다.' }),
    N('ht3b', '항만의 주인', 'ht2b', { lv: 22, m: ['trade', 55], quest: 'port', b: { agi: 8, atk: 7 }, sk: { n: '뱃길 열기', k: '물', p: 2.0, mp: 16 }, add: 'coat|aura:#6a9ac0', d: '부두 열 곳의 닻을 쥐었다. 밤에도 배가 드나든다.' }),
    N('ht3c', '이야기꾼 상인', 'ht2b', { lv: 22, m: ['trade', 45], quest: 'bard', b: { mp: 28, agi: 6 }, sk: { n: '소문 다루기', k: '울림', p: 1.2, mp: 14, fear: 1 }, add: 'robe', d: '물건보다 이야기를 판다. 그 이야기가 다음 값을 만든다.' })
  ]);

  /* ══ 사람: 장인 계통 ══════════════════════════ */
  L('human_craft', '장인 계통', 'human', 'img/btl/smith.png', [
    N('hr1', '장인 수습', '', { b: { hp: 6, def: 2 }, d: '대장간·부엌·밭에서 손을 익힌다. 만드는 것이 곧 무기다.', sk: { n: '망치 내려치기', k: '흙', p: 1.3, mp: 3 } }),
    N('hr2a', '대장장인', 'hr1', { lv: 9, m: ['smith', 25], item: ['ore', 3], b: { hp: 20, def: 6, atk: 4 }, sk: { n: '쇠 갈기', k: '불', p: 1.7, mp: 8 }, add: 'apron', d: '쇠를 벼려 날을 세운다. 만든 것에 제 이름을 새긴다.' }),
    N('hr2b', '요리의 대가', 'hr1', { lv: 9, m: ['cook', 25], item: ['herb', 5], b: { hp: 22, mp: 10 }, sk: { n: '한 그릇', k: '빛', p: 0, mp: 8, heal: 38 }, add: 'cloth', d: '한 그릇으로 지친 사람을 세운다. 냄새만으로 사람이 모인다.' }),
    N('hr3a', '대장로', 'hr2a', { lv: 22, m: ['smith', 60], trial: '큰 화로의 시험', b: { hp: 40, def: 11, atk: 8 }, sk: { n: '잿불 망치', k: '재', p: 2.5, mp: 16 }, art: 'img/art/ev-forgemaster.png', add: 'apron|aura:#e08a3a', d: '잿불로 벼린 무기는 부러지지 않는다. 왕도 이 사람 앞에서는 기다린다.' }),
    N('hr3b', '들판의 어머니', 'hr2b', { lv: 22, m: ['cook', 50], quest: 'harvest', b: { hp: 34, mp: 20 }, sk: { n: '풍요의 밥상', k: '빛', p: 0, mp: 16, heal: 60, buff: { atk: 2, def: 2 } }, add: 'cloth|aura:#c0e0a0', d: '흉년에도 아무도 굶기지 않았다. 마을이 이 사람 이름으로 노래를 짓는다.' }),
    N('hr3c', '광맥의 눈', 'hr2a', { lv: 22, m: ['mine', 55], quest: 'vein', b: { hp: 30, def: 6, agi: 4 }, sk: { n: '땅울림', k: '흙', p: 2.3, mp: 14 }, add: 'apron|crown:#a08050', d: '땅속의 빛을 본다. 어디를 파면 무엇이 나올지 안다.' })
  ]);

  /* ══ 사람: 바다 계통 (해적) ═══════════════════ */
  L('human_sea', '바다 계통', 'human', 'img/btl/pirate.png', [
    N('hq1', '선원', '', { b: { agi: 2, hp: 6 }, d: '돛을 올리고 밧줄을 당긴다. 폭풍을 세 번 넘겼다.', sk: { n: '곡검 베기', k: '물', p: 1.3, mp: 3 } }),
    N('hq2a', '해적 두목', 'hq1', { lv: 9, m: ['combat', 25], b: { hp: 20, atk: 6, agi: 3 }, sk: { n: '약탈의 일격', k: '물', p: 1.9, mp: 8, drain: 1 }, add: 'coat|hat', d: '배 한 척과 사람 열을 거느린다. 값은 바다가 정한다.' }),
    N('hq2b', '항해사', 'hq1', { lv: 9, m: ['trade', 20], b: { agi: 4, mp: 12 }, sk: { n: '별 읽기', k: '바람', p: 1.2, mp: 8, shield: 2 }, add: 'coat', d: '별과 파도로 자리를 안다. 안개 속에서도 길을 잃지 않는다.' }),
    N('hq3a', '바다의 왕', 'hq2a', { lv: 22, m: ['combat', 60], trial: '폭풍의 시험', b: { hp: 36, atk: 11, agi: 5 }, sk: { n: '닻 내리기', k: '물', p: 2.7, mp: 18 }, art: 'img/art/ev-seaking.png', add: 'coat|hat|crown:#c0a060|aura:#4a7a9a', d: '바다의 이름으로 부르면 배가 모인다. 해적과 상선이 함께 깃발을 든다.' }),
    N('hq3b', '폭풍 선장', 'hq2b', { lv: 22, m: ['trade', 55], quest: 'sea', b: { agi: 8, mp: 26 }, sk: { n: '폭풍 부르기', k: '번개', p: 2.4, mp: 20 }, add: 'coat|aura:#6a8ac0', d: '폭풍 속에서도 웃는다. 선원들은 이 사람을 믿고 배를 띄운다.' })
  ]);

  /* ══ 엘프 ════════════════════════════════════ */
  L('elf', '엘프', 'elf', 'img/iso/elf-m.png', [
    N('el1', '어린 엘프', '', { b: { agi: 3, mp: 6 }, d: '숲에서 태어나 나무의 이름을 먼저 배웠다. 오래 살아 아직 서두르지 않는다.', sk: { n: '숲걸음', k: '바람', p: 1.1, mp: 3 } }),
    N('el2a', '숲지기', 'el1', { lv: 9, m: ['hunt', 25], item: ['herb', 4], b: { atk: 4, agi: 5 }, sk: { n: '잎새 화살', k: '바람', p: 1.7, mp: 7 }, add: 'hood:#3f5840', d: '숲의 경계를 지킨다. 나뭇가지가 길을 열어 준다.' }),
    N('el2b', '달빛 궁수', 'el1', { lv: 9, m: ['hunt', 22], b: { atk: 5, agi: 4, mp: 14 }, sk: { n: '달빛 화살', k: '빛', p: 1.8, mp: 9 }, add: 'aura:#a0b0e0|hood:#3a4a6a', d: '달이 뜨면 숲이 환해진다. 그 빛을 화살에 담는다.' }),
    N('el2c', '결계술사', 'el1', { lv: 9, m: ['gather', 22], b: { mp: 22, def: 3 }, sk: { n: '나무 결계', k: '빛', p: .9, mp: 8, shield: 3 }, add: 'robe|aura:#8ac0a0', d: '나무와 돌에 이름을 새겨 길을 막는다. 숲이 제 발로 성벽이 된다.' }),
    N('el3a', '숲의 수호자', 'el2a', { lv: 22, m: ['hunt', 60], trial: '숲의 시험', b: { hp: 30, atk: 9, agi: 8 }, sk: { n: '숲이여', k: '바람', p: 2.5, mp: 18, summon: 1 }, art: 'img/art/ev-forestwarden.png', add: 'hood:#2f4a30|aura:#7ac07a|cape:#3f5840', d: '숲의 이름으로 싸운다. 나무와 짐승이 함께 나선다.' }),
    N('el3b', '월광 군주', 'el2b', { lv: 22, m: ['hunt', 55], trial: '달빛 시험', b: { atk: 10, agi: 7, mp: 30 }, sk: { n: '월광', k: '빛', p: 2.7, mp: 20 }, art: 'img/art/ev-moonlord.png', add: 'aura:#b0b8f0|crown:#c0c8e0|s:1.06', d: '달빛이 이 사람의 것이 되었다. 밤에 이름을 부르면 달이 대답한다.' }),
    N('el3c', '세계수의 목소리', 'el2c', { lv: 22, m: ['gather', 55], quest: 'tree', b: { mp: 36, def: 7, hp: 26 }, sk: { n: '세계수의 노래', k: '빛', p: 1.2, mp: 20, heal: 55, cure: 1 }, art: 'img/art/ev-worldtree.png', add: 'robe|aura:#a0e0b0', d: '세계수의 뿌리가 이 사람을 통해 말한다. 듣는 자는 오래 산다.' })
  ]);

  /* ══ 드워프 ══════════════════════════════════ */
  L('dwarf', '드워프', 'dwarf', 'img/iso/dwarf-m.png', [
    N('dw1', '어린 드워프', '', { b: { hp: 10, def: 3 }, d: '산속에서 쇠와 돌을 먼저 만졌다. 수염이 자라기 전부터 망치를 들었다.', sk: { n: '망치질', k: '흙', p: 1.3, mp: 2 } }),
    N('dw2a', '대장장이', 'dw1', { lv: 9, m: ['smith', 25], item: ['ore', 3], b: { hp: 20, def: 6, atk: 4 }, sk: { n: '쇠 벼리기', k: '불', p: 1.6, mp: 7 }, add: 'apron', d: '씨족의 무기를 만든다. 만든 무기에 자기 수염 한 올을 넣는다.' }),
    N('dw2b', '방패병', 'dw1', { lv: 9, m: ['combat', 25], b: { hp: 26, def: 8 }, sk: { n: '벽 세우기', k: '흙', p: .8, mp: 6, shield: 4 }, add: 'plate', d: '산문을 지킨다. 이 방패 뒤에서 씨족이 자란다.' }),
    N('dw2c', '광맥 탐색꾼', 'dw1', { lv: 9, m: ['mine', 25], b: { hp: 16, def: 4, agi: 3 }, sk: { n: '곡괭이', k: '흙', p: 1.5, mp: 6 }, add: 'leather', d: '돌 속의 소리를 듣는다. 어디를 파면 쇠가 나올지 안다.' }),
    N('dw3a', '철벽 방패병', 'dw2b', { lv: 22, m: ['combat', 60], trial: '산문의 시험', b: { hp: 50, def: 13, atk: 7 }, sk: { n: '철벽', k: '흙', p: 1.0, mp: 16, shield: 6 }, art: 'img/art/ev-ironshield.png', add: 'plate|aura:#a0a8b8', d: '산문을 백 년 지켰다. 그 앞에서 적은 발을 들이지 못한다.' }),
    N('dw3b', '산의 왕', 'dw2a', { lv: 22, m: ['smith', 60], trial: '큰 화로의 시험', b: { hp: 40, def: 10, atk: 9 }, sk: { n: '산을 두드린다', k: '불', p: 2.6, mp: 18 }, art: 'img/art/ev-mountainking.png', add: 'apron|crown:#c0a040|s:1.06', d: '산 하나를 화로로 쓴다. 씨족의 왕관은 이 사람이 벼린 쇠다.' }),
    N('dw3c', '심맥의 눈', 'dw2c', { lv: 22, m: ['mine', 55], quest: 'vein', b: { hp: 30, def: 7, agi: 6, mp: 16 }, sk: { n: '땅의 눈', k: '흙', p: 2.2, mp: 14 }, add: 'leather|aura:#c0a060', d: '땅속 천 리의 광맥을 본다. 드워프가 가장 아끼는 눈이다.' })
  ]);
})();

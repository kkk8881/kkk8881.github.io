/* ── 비술·사람 동료·이야기 의뢰 ───────────────── */
function SK(id, name, mp, kind, desc, extra) {
  var o = { id: id, name: name, mp: mp, kind: kind, desc: desc };
  if (extra) for (var k in extra) o[k] = extra[k];
  SKILLS[id] = o;
}
SK('spark', '불꽃씨앗', 4, '불', '작은 불꽃을 던진다. 피해 1.4배.', { power: 1.4 });
SK('heal', '치유의 빛', 6, '빛', '체력을 30 회복한다.', { heal: 30 });
SK('frost', '서리 결계', 7, '얼음', '적을 얼려 한 턴 묶는다.', { power: .8, freeze: 1 });
SK('wind', '바람 참격', 9, '바람', '두 번 베어 낸다.', { power: .85, hits: 2 });
SK('shield', '재의 방패', 8, '재', '세 턴 피해를 줄인다.', { shield: 3 });
SK('bolt', '번개 창', 12, '번개', '방어를 무시하는 큰 피해.', { power: 1.8, pierce: 1 });
SK('purify', '정화', 10, '빛', '독과 화상을 씻고 20 회복.', { cure: 1, heal: 20 });
SK('ember', '잿불 일격', 18, '재', '잿불을 터뜨려 큰 피해.', { power: 2.6 });

COMPS = {
  serin: { fig: 'img/btl/villager-f.png', id: 'serin', name: '세린', role: '약초꾼', hp: .55, atk: .9, def: .7, heal: 1, line: '내가 뒤를 볼게!' },
  kyle: { fig: 'img/btl/peddler.png', id: 'kyle', name: '카일', role: '밀수업자', hp: .7, atk: 1.2, def: .8, line: '이봐, 이쪽이야.' },
  damwol: { fig: 'img/btl/ally-priest.png', id: 'damwol', name: '담월', role: '사제', hp: .65, atk: .8, def: 1, heal: 1, line: '빛이 함께하오.' },
  gon: { fig: 'img/btl/smith.png', id: 'gon', name: '곤', role: '대장장이', hp: 1, atk: 1.3, def: 1.4, line: '비켜 봐라, 내가 친다.' },
  arin: { fig: 'img/btl/alchemist.png', id: 'arin', name: '아린', role: '비술사', hp: .5, atk: 1.4, def: .6, line: '계산대로야.' },
  borii: { fig: 'img/btl/villager-m.png', id: 'borii', name: '보리', role: '정보상', hp: .4, atk: .7, def: .5, line: '형, 저쪽이야!' }
};

/* 이야기 의뢰 12가지 */
function Q(id, name, giver, type, target, count, desc, reward) {
  QUESTS[id] = { id: id, name: name, giver: giver, type: type, target: target, count: count, desc: desc, reward: reward };
}
Q('q_herb', '약초를 모아 주게', '세린', 'gather', 'herb', 5, '세린이 상처 약을 만들려 한다.', { gold: 40, exp: 30, item: { potion: 2 } });
Q('q_wolf', '들늑대를 쫓아내', '마을 이장', 'kill', 'wolf', 4, '마을 외곽에 들늑대가 늘었다.', { gold: 60, exp: 40, item: { leather: 2 } });
Q('q_boar', '사냥감을 구해라', '여관 주인', 'hunt', 'boar', 3, '여관 찬간이 비었다.', { gold: 50, exp: 35, item: { bread: 3 } });
Q('q_ore', '쇠를 가져오게', '곤', 'gather', 'ore', 6, '곤이 새 검을 벼리려 한다.', { gold: 90, exp: 60, item: { chain: 2 } });
Q('q_leather', '가죽을 대라', '카일', 'gather', 'leather', 5, '카일이 밀수품을 꾸린다.', { gold: 70, exp: 40, item: { seal: 1 } });
Q('q_bone', '뼛가루를 모아라', '담월', 'gather', 'boneash', 4, '담월이 망자를 달래려 한다.', { gold: 60, exp: 50, item: { potion: 2 } });
Q('q_fish', '생선을 팔아라', '보리', 'gather', 'fish', 6, '보리가 저녁 장사를 한다.', { gold: 55, exp: 30 });
Q('q_ice', '얼음꽃을 구해라', '아린', 'gather', 'iceflower', 3, '아린의 연구에 필요하다.', { gold: 120, exp: 90, item: { mana: 2 } });
Q('q_ash', '재의 가루를 모아라', '곤', 'gather', 'ashdust', 4, '곤이 잿불 검을 벼린다.', { gold: 160, exp: 120 });
Q('q_ashknight', '재의 기사를 베라', '아린', 'kill', 'ashknight', 3, '평야를 막는 재의 기사.', { gold: 200, exp: 150, item: { potion2: 2 } });
Q('q_goat', '산양을 길들여라', '곤', 'tame', 'goat', 1, '산길을 넘으려면 산양이 필요하다.', { gold: 80, exp: 60, item: { c4: 1 } });
Q('q_slave', '노예를 하나 만들어라', '카일', 'slave', '', 1, '카일이 몬스터를 부려 보라고 한다.', { gold: 100, exp: 70, item: { chain: 1 } });

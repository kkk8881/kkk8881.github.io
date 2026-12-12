/* ── 물고기·유물·의뢰·인재·연애·도시·군대·길 ───────────── */

/* ── 물고기 40종 ───────────────────────────── */
function F(id, name, rarity, size, price, spots) { FISH[id] = { id: id, name: name, rarity: rarity, size: size, price: price, spots: spots }; }
F('crucian', '붕어', '흔함', 22, 6, ['village', 'domain']); F('carp', '잉어', '흔함', 45, 10, ['village', 'forest', 'domain']);
F('eel', '민물 장어', '보통', 60, 18, ['forest', 'swamp']); F('catfish', '메기', '보통', 55, 16, ['swamp', 'domain']);
F('swampfish', '늪 물고기', '흔함', 30, 8, ['swamp']); F('ghostfish', '망자 물고기', '희귀', 40, 40, ['tomb', 'tower']);
F('mackerel', '고등어', '흔함', 35, 9, ['port', 'coast']); F('herring', '청어', '흔함', 30, 8, ['port']);
F('seabass', '농어', '보통', 65, 22, ['port', 'coast']); F('tuna', '참치', '귀함', 140, 60, ['port', 'coast']);
F('shark', '상어', '귀함', 220, 90, ['port', 'coast']); F('icefish', '빙어', '보통', 18, 12, ['peaks']);
F('snowtrout', '눈송어', '귀함', 70, 45, ['peaks']); F('blackcarp', '검은 잉어', '희귀', 80, 55, ['lake']);
F('moonfish', '달빛 물고기', '희귀', 50, 65, ['lake', 'coast']); F('lakeeel', '호수 장어', '보통', 75, 25, ['lake']);
F('cavefish', '동굴 물고기', '보통', 28, 15, ['canyon']); F('crab', '바위 게', '흔함', 25, 12, ['coast', 'port']);
F('lobster', '바닷가재', '귀함', 45, 50, ['coast']); F('octopus', '문어', '보통', 55, 28, ['coast', 'port']);
F('squid', '오징어', '흔함', 30, 10, ['port']); F('clam', '조개', '흔함', 12, 5, ['coast']);
F('oyster', '굴', '보통', 15, 14, ['coast']); F('abalone', '전복', '귀함', 20, 48, ['coast']);
F('seaweedfish', '미역 물고기', '보통', 25, 13, ['port']); F('goldfish', '금붕어', '희귀', 15, 35, ['village', 'domain']);
F('koi', '비단 잉어', '귀함', 60, 80, ['capital']); F('sturgeon', '철갑상어', '귀함', 180, 110, ['village', 'domain']);
F('pike', '강꼬치고기', '보통', 70, 26, ['forest', 'swamp']); F('perch', '농어과 민물고기', '흔함', 30, 9, ['forest']);
F('trout', '송어', '보통', 45, 20, ['peaks', 'forest']); F('salmon', '연어', '귀함', 90, 55, ['peaks', 'port']);
F('ray', '가오리', '보통', 80, 30, ['coast']); F('seahorse', '해마', '희귀', 10, 60, ['coast']);
F('anglerfish', '아귀', '희귀', 100, 70, ['port']); F('swordfish', '황새치', '귀함', 200, 100, ['port', 'coast']);
F('mudfish', '미꾸라지', '흔함', 15, 4, ['swamp']); F('ghostcarp', '유령 잉어', '희귀', 65, 75, ['tomb']);
F('ashfish', '재 물고기', '희귀', 40, 85, ['plains']); F('starfish', '불가사리', '보통', 20, 16, ['coast']);

/* ── 유물 40종 ─────────────────────────────── */
function RL(id, name, where, cond, effect, desc) { RELICS.push({ id: id, name: name, where: where, cond: cond, effect: effect, desc: desc }); }
RL('r1', '무진의 검집', 'village', 'flag:prologue', { atk: 1 }, '스승의 검집. 손에 익은 무게.');
RL('r2', '잠든 고양이의 등잔', 'village', 'inn:3', { hp: 5 }, '여관의 오래된 등잔.');
RL('r3', '숲의 첫 잎', 'forest', 'gather:herb:20', { agi: 1 }, '안개 숲의 첫 잎.');
RL('r4', '들개의 이빨 목걸이', 'forest', 'tame:dog', { atk: 1 }, '길든 들개가 물어 온 이빨.');
RL('r5', '무덤의 촛농', 'tomb', 'kill:skeleton:10', { mp: 5 }, '꺼지지 않는 촛농.');
RL('r6', '뼈 대공의 인장', 'tomb', 'kill:bonesir', { def: 2 }, '무덤을 다스리던 인장.');
RL('r7', '탑의 재', 'tower', 'visit:tower', { mp: 5 }, '성탑이 타고 남은 재.');
RL('r8', '항구의 뱃고동', 'port', 'quest:q_fish', { gold: 1 }, '멀리 울리는 뱃고동.');
RL('r9', '밀수업자의 주사위', 'port', 'companion:kyle', { agi: 1 }, '카일이 늘 들고 다니던 주사위.');
RL('r10', '이무기의 비늘', 'port', 'kill:leviathan', { def: 2 }, '이무기의 단단한 비늘.');
RL('r11', '대장간의 첫 망치', 'canyon', 'craft:5', { atk: 1 }, '곤의 첫 망치.');
RL('r12', '골렘의 심장', 'canyon', 'kill:golemking', { hp: 10 }, '아직 따뜻한 돌 심장.');
RL('r13', '산양의 발자국', 'canyon', 'tame:goat', { agi: 1 }, '산길을 아는 발.');
RL('r14', '얼음꽃 화관', 'peaks', 'gather:iceflower:10', { mp: 8 }, '눈 속에서 피어난 화관.');
RL('r15', '서리 여왕의 눈물', 'peaks', 'kill:snowqueen', { mp: 10 }, '얼음이 녹지 않는 눈물.');
RL('r16', '눈여우의 꼬리', 'peaks', 'tame:fox', { agi: 2 }, '따뜻한 꼬리.');
RL('r17', '호수의 달', 'lake', 'kill:lakeeye', { mp: 12 }, '호수 밑에서 건져 올린 달.');
RL('r18', '검은 물의 조약돌', 'lake', 'gather:moonflower:10', { def: 1 }, '검은 물에 닳은 돌.');
RL('r19', '유적의 문자판', 'ruins', 'kill:runegolem', { mp: 8 }, '읽을 수 없는 문자.');
RL('r20', '고대 수호자의 인장', 'ruins', 'visit:ruins', { def: 3 }, '유적을 지키던 인장.');
RL('r21', '늪의 등불', 'swamp', 'kill:bogwitch', { mp: 6 }, '늪에서 흔들리는 불빛.');
RL('r22', '개구리 왕의 노래', 'swamp', 'kill:frogman:10', { hp: 8 }, '물 위에 퍼지는 노래.');
RL('r23', '해안의 조개 피리', 'coast', 'gather:shell:10', { agi: 1 }, '불면 파도가 답한다.');
RL('r24', '난파선의 나침반', 'coast', 'kill:pirate:5', { gold: 2 }, '북쪽을 가리키지 않는다.');
RL('r25', '왕도의 비술등', 'capital', 'visit:capital', { mp: 10 }, '꺼지지 않는 비술등.');
RL('r26', '공주의 서신', 'capital', 'love:arin:40', { mp: 8 }, '아린이 보낸 짧은 편지.');
RL('r27', '평야의 재깃', 'plains', 'kill:ashknight:5', { atk: 2 }, '불에 타지 않은 깃.');
RL('r28', '불씨돌', 'plains', 'gather:emberstone:1', { atk: 2 }, '식지 않는 불씨.');
RL('r29', '신전의 향로', 'temple', 'visit:temple', { hp: 12 }, '천 년의 향이 남았다.');
RL('r30', '잿불의 조각', 'temple', 'flag:shard5', { atk: 3 }, '잿불에서 떨어진 조각.');
RL('r31', '성채의 검은 깃', 'fortress', 'visit:fortress', { def: 3 }, '함락되지 않은 성의 깃.');
RL('r32', '전쟁 군주의 투구', 'fortress', 'kill:warlord', { def: 4 }, '벗겨지지 않는 투구.');
RL('r33', '영지의 첫 돌', 'domain', 'city:founded', { def: 2 }, '성벽의 첫 돌.');
RL('r34', '민심의 방패', 'domain', 'city:mood:90', { hp: 15 }, '사람들이 세운 방패.');
RL('r35', '노예의 사슬 고리', 'tomb', 'slave:1', { atk: 1 }, '부러진 사슬의 고리.');
RL('r36', '충성의 인장', 'domain', 'slave:loyal:90', { def: 2 }, '충성이 새겨진 인장.');
RL('r37', '사냥꾼의 뿔피리', 'forest', 'hunt:20', { agi: 2 }, '사냥의 시작을 알린다.');
RL('r38', '낚시꾼의 등불', 'port', 'fish:20', { mp: 6 }, '밤바다를 밝히던 등불.');
RL('r39', '탑의 기록', 'tower', 'tower:20', { hp: 10 }, '시련의 탑에 새겨진 기록.');
RL('r40', '새벽의 깃', 'temple', 'ending:1', { atk: 4, def: 4 }, '이야기를 마친 자의 깃.');

/* ── 의뢰 게시판 견본 60가지 ────────────────── */
var QTPL = [
  ['사냥', '들늑대를 쫓아라', 'kill', 'wolf', 3, 'village'], ['사냥', '멧돼지가 밭을 망친다', 'kill', 'boar', 3, 'village'],
  ['채집', '약초를 모아라', 'gather', 'herb', 5, 'village'], ['채집', '장작을 패라', 'gather', 'wood', 5, 'village'],
  ['배달', '여관에 고기를 날라라', 'gather', 'meat', 3, 'village'], ['수색', '잃어버린 아이를 찾아라', 'kill', 'wolf', 1, 'village'],
  ['사냥', '숲의 박쥐를 없애라', 'kill', 'bat', 4, 'forest'], ['채집', '달빛꽃을 구해라', 'gather', 'moonflower', 3, 'forest'],
  ['채집', '단단한 목재를 대라', 'gather', 'hardwood', 4, 'forest'], ['토벌', '덩굴 골렘을 베라', 'kill', 'vine', 2, 'forest'],
  ['호위', '상단을 숲길로 호위하라', 'kill', 'mushroomman', 2, 'forest'], ['수색', '숲에서 길을 잃은 사냥꾼', 'gather', 'mandrake', 2, 'forest'],
  ['토벌', '무덤의 해골을 정리하라', 'kill', 'skeleton', 5, 'tomb'], ['채집', '뼛가루를 모아라', 'gather', 'boneash', 4, 'tomb'],
  ['사냥', '무덤 지네를 잡아라', 'kill', 'centipede', 3, 'tomb'], ['수색', '사라진 촛대를 찾아라', 'gather', 'ghostwater', 2, 'tomb'],
  ['토벌', '망자의 그림자를 쫓아라', 'kill', 'wraith', 3, 'tomb'], ['호위', '장례 행렬을 지켜라', 'kill', 'tombcat', 2, 'tomb'],
  ['사냥', '항구의 뱀을 잡아라', 'kill', 'snake', 3, 'port'], ['채집', '소금을 실어라', 'gather', 'salt', 5, 'port'],
  ['배달', '생선을 시장에 날라라', 'gather', 'fish', 4, 'port'], ['토벌', '밀수업자를 잡아라', 'kill', 'smuggler', 3, 'port'],
  ['호위', '밤배를 호위하라', 'kill', 'pirate', 2, 'port'], ['수색', '바다에 빠진 그물을 찾아라', 'gather', 'seaweed', 3, 'port'],
  ['채집', '철광석을 캐라', 'gather', 'ore', 6, 'canyon'], ['토벌', '광석 골렘을 부숴라', 'kill', 'golem', 2, 'canyon'],
  ['사냥', '바위 도마뱀을 잡아라', 'kill', 'lizard', 3, 'canyon'], ['채집', '은광석을 대라', 'gather', 'silver', 3, 'canyon'],
  ['호위', '광부들을 지켜라', 'kill', 'stonewolf', 2, 'canyon'], ['수색', '무너진 갱도를 찾아라', 'gather', 'coal', 4, 'canyon'],
  ['사냥', '서리 늑대를 쫓아라', 'kill', 'frostwolf', 3, 'peaks'], ['채집', '얼음꽃을 구해라', 'gather', 'iceflower', 4, 'peaks'],
  ['토벌', '얼음 정령을 녹여라', 'kill', 'icewisp', 3, 'peaks'], ['수색', '눈에 묻힌 원정대', 'gather', 'snowroot', 3, 'peaks'],
  ['호위', '고갯길 짐꾼을 지켜라', 'kill', 'snowbear', 2, 'peaks'], ['사냥', '눈토끼를 잡아라', 'kill', 'snowhare', 4, 'peaks'],
  ['토벌', '검은 호수의 망자를 쫓아라', 'kill', 'drowned', 3, 'lake'], ['채집', '연꽃을 건져라', 'gather', 'lotus', 3, 'lake'],
  ['수색', '호수 밑의 달을 찾아라', 'gather', 'moontear', 1, 'lake'], ['호위', '밤낚시를 지켜라', 'kill', 'bogserpent', 2, 'lake'],
  ['토벌', '늪의 거머리를 없애라', 'kill', 'leech', 5, 'swamp'], ['채집', '갈대를 베라', 'gather', 'reed', 5, 'swamp'],
  ['수색', '늪에 빠진 수레를 찾아라', 'gather', 'rootwood', 3, 'swamp'], ['사냥', '개구리 인간을 잡아라', 'kill', 'frogman', 3, 'swamp'],
  ['호위', '늪길 안내를 하라', 'kill', 'bogwitch', 1, 'swamp'], ['채집', '독초를 조심히 모아라', 'gather', 'viperleaf', 4, 'swamp'],
  ['사냥', '바위 게를 잡아라', 'kill', 'coastcrab', 4, 'coast'], ['채집', '조개를 주워라', 'gather', 'shell', 6, 'coast'],
  ['토벌', '해적을 쫓아라', 'kill', 'pirate', 3, 'coast'], ['수색', '난파선의 상자를 찾아라', 'gather', 'amber', 2, 'coast'],
  ['호위', '달빛 해안을 순찰하라', 'kill', 'siren', 2, 'coast'], ['채집', '소금바위를 캐라', 'gather', 'saltrock', 4, 'coast'],
  ['토벌', '유적의 파수꾼을 멈춰라', 'kill', 'ruinsentry', 3, 'ruins'], ['채집', '옥을 캐라', 'gather', 'jade', 2, 'ruins'],
  ['수색', '문자판을 찾아라', 'gather', 'rune', 2, 'ruins'], ['토벌', '문자 골렘을 부숴라', 'kill', 'runegolem', 2, 'ruins'],
  ['호위', '학자를 유적으로 모셔라', 'kill', 'gargoyle', 2, 'ruins'], ['사냥', '저주받은 기사를 베라', 'kill', 'cursedknight', 2, 'ruins'],
  ['토벌', '성채 수비병을 물리쳐라', 'kill', 'fortressguard', 3, 'fortress'], ['수색', '검은 성채의 지도를 찾아라', 'gather', 'ironflake', 3, 'fortress'],
  ['토벌', '재의 기사를 베라', 'kill', 'ashknight', 3, 'plains'], ['채집', '재의 가루를 모아라', 'gather', 'ashdust', 4, 'plains'],
  ['사냥', '잿불 사냥개를 쫓아라', 'kill', 'cinderhound', 3, 'plains'], ['수색', '불탄 마을의 유품', 'gather', 'ashstone', 3, 'plains'],
  /* ── 낚시·채석·재료 수집 ── */
  ['낚시', '강에서 붕어를 잡아라', 'gather', 'fish', 6, 'village'],
  ['낚시', '바닷고기를 실어라', 'gather', 'fish', 8, 'port'],
  ['낚시', '호숫가에서 그물을 말려라', 'gather', 'fish', 5, 'lake'],
  ['채석', '성벽 고칠 돌을 캐라', 'gather', 'stone', 8, 'canyon'],
  ['채석', '철광석을 대라', 'gather', 'ore', 6, 'canyon'],
  ['채석', '은광석을 캐라', 'gather', 'silver', 4, 'canyon'],
  ['채집', '열매를 따 모아라', 'gather', 'berry', 8, 'village'],
  ['채집', '버섯을 모아라', 'gather', 'mushroom', 6, 'forest'],
  ['수집', '들늑대 이빨을 모아라', 'gather', 'fang', 4, 'village'],
  ['수집', '멧돼지 가죽을 대라', 'gather', 'leather', 6, 'forest'],
  ['수집', '사슴 뿔을 구해라', 'gather', 'horn', 3, 'peaks'],
  ['수집', '두꺼운 가죽을 모아라', 'gather', 'thickleather', 4, 'forest'],
  ['수집', '곰가죽을 구해라', 'gather', 'bearhide', 3, 'forest'],
  ['수집', '뱀가죽을 벗겨라', 'gather', 'snakeskin', 4, 'swamp'],
  /* ── 직업 보조 임무 (일손 돕기) ── */
  ['일손', '여관 주방을 도와라', 'job', 'cook', 2, 'village'],
  ['일손', '대장간 풀무를 잡아라', 'job', 'smith', 2, 'canyon'],
  ['일손', '광산 채석을 도와라', 'job', 'mine', 2, 'canyon'],
  ['일손', '부두 하역을 도와라', 'job', 'fish', 2, 'port'],
  ['일손', '창고 짐을 옮겨라', 'job', 'gather', 2, 'port'],
  ['일손', '사냥꾼을 따라가라', 'job', 'hunt', 2, 'forest'],
  ['일손', '주방에서 재료를 다듬어라', 'job', 'cook', 3, 'capital'],
  ['일손', '대장간에서 쇠를 벼려라', 'job', 'smith', 3, 'capital'],
  ['일손', '항구에서 그물을 손봐라', 'job', 'fish', 3, 'coast'],
  ['일손', '관청 장부를 정리하라', 'job', 'gather', 2, 'capital']
];

/* ── 인재(등용) ─────────────────────────────── */
OFFICERS = {
  serin: { id: 'serin', name: '세린', role: '약초꾼', gov: 6, war: 3, tech: 5, desc: '사람을 살리는 손. 내정과 회복에 능하다.' },
  kyle: { id: 'kyle', name: '카일', role: '밀수업자', gov: 7, war: 4, tech: 3, desc: '돈이 되는 길을 안다. 시장과 외교에 능하다.' },
  damwol: { id: 'damwol', name: '담월', role: '사제', gov: 5, war: 5, tech: 6, desc: '사람의 마음을 다독인다. 민심과 신전에 능하다.' },
  gon: { id: 'gon', name: '곤', role: '대장장이', gov: 4, war: 6, tech: 9, desc: '쇠를 다루는 손. 병기와 기술에 능하다.' },
  arin: { id: 'arin', name: '아린', role: '비술사', gov: 6, war: 8, tech: 8, desc: '계산과 비술. 군사와 기술 모두 뛰어나다.' },
  borii: { id: 'borii', name: '보리', role: '정보상', gov: 5, war: 3, tech: 4, desc: '소문을 모은다. 정찰과 외교에 능하다.' }
};

/* ── 연애 인물 5명 ──────────────────────────── */
var LOVERS = {
  serin: { id: 'serin', name: '세린', title: '약초꾼', meet: 'village', gift: ['herb', 'moonflower', 'honey', 'herbbread', 'mooncake'], hate: ['weapon', 'bone'], color: '#8fc9a0', desc: '웃음이 많은 약초꾼. 다친 사람을 그냥 지나치지 못한다.' },
  arin: { id: 'arin', name: '아린', title: '왕도 공주', meet: 'capital', gift: ['crystal', 'rune', 'jade', 'moontear', 'book'], hate: ['meat', 'salt'], color: '#9ab8e0', desc: '차가운 말투 뒤에 뜨거운 책임을 감춘 사람.' },
  kyle: { id: 'kyle', name: '카일', title: '밀수업자', meet: 'port', gift: ['goldore', 'amber', 'potion2', 'fish', 'salt'], hate: ['herb', 'bone'], color: '#e0b07a', desc: '능글맞은 입담. 그러나 약속은 지킨다.' },
  damwol: { id: 'damwol', name: '담월', title: '사제', meet: 'tomb', gift: ['boneash', 'incense', 'moonflower', 'silverleaf', 'herb'], hate: ['ashdust', 'fang'], color: '#c8b48f', desc: '낮은 목소리로 오래된 기도를 외는 사람.' },
  yuri: { id: 'yuri', name: '유리', title: '상단 주인', meet: 'capital', gift: ['goldore', 'amber', 'honey', 'crystal', 'cloth'], hate: ['rust', 'bone'], color: '#d09ab0', desc: '웃으면서 값을 세는 상인. 눈은 늘 사람을 본다.' }
};
var LOVE_STAGES = ['낯섦', '말동무', '마음이 열림', '설렘', '연인'];
function loveStage(a) { return a >= 85 ? 4 : a >= 60 ? 3 : a >= 40 ? 2 : a >= 20 ? 1 : 0; }
DATESPOTS = [
  { id: 'market', name: '시장 구경', desc: '값을 깎고 군것질을 한다.', minStage: 1 },
  { id: 'river', name: '강가 산책', desc: '물소리를 들으며 걷는다.', minStage: 1 },
  { id: 'festival', name: '축제 등불', desc: '등불 아래에서 손을 잡는다.', minStage: 2 },
  { id: 'wall', name: '성벽 위 야경', desc: '도시의 불빛을 내려다본다.', minStage: 2 },
  { id: 'inn', name: '여관 저녁', desc: '따뜻한 국 한 그릇.', minStage: 2 },
  { id: 'stars', name: '별 보기', desc: '풀밭에 누워 하늘을 본다.', minStage: 3 },
  { id: 'forge', name: '대장간 불빛', desc: '쇠 두드리는 소리를 듣는다.', minStage: 3 },
  { id: 'temple', name: '신전의 촛불', desc: '조용히 앉아 마음을 나눈다.', minStage: 3 }
];

/* ── 도시·군대·길 ──────────────────────────── */
BUILDINGS = [
  { id: 'wall', name: '성벽', max: 5, desc: '방어력이 오른다.', cost: { stone: 8, wood: 4 }, grow: 1.9, time: 4, effect: '방어' },
  { id: 'market', name: '시장', max: 5, desc: '금화 수입이 는다.', cost: { wood: 6, gold: 40 }, grow: 1.8, time: 3, effect: '금화' },
  { id: 'farm', name: '농장', max: 5, desc: '식량과 곡식을 거둔다.', cost: { wood: 5, gold: 30 }, grow: 1.7, time: 3, effect: '식량' },
  { id: 'mine', name: '광산', max: 5, desc: '광석과 석재를 캔다.', cost: { wood: 6, gold: 40 }, grow: 1.8, time: 4, effect: '광물' },
  { id: 'pasture', name: '목장', max: 4, desc: '가죽과 고기, 동물 자리를 는다.', cost: { wood: 7, gold: 50 }, grow: 1.7, time: 3, effect: '가죽' },
  { id: 'barracks', name: '병영', max: 5, desc: '병력 상한과 훈련도가 오른다.', cost: { stone: 6, wood: 6, gold: 60 }, grow: 1.9, time: 5, effect: '병력' },
  { id: 'temple', name: '신전', max: 3, desc: '민심과 노예 충성도가 오른다.', cost: { stone: 8, gold: 80 }, grow: 2, time: 5, effect: '민심' },
  { id: 'forge', name: '대장간', max: 4, desc: '제작 비용이 줄고 병기를 만든다.', cost: { stone: 5, ore: 6, gold: 60 }, grow: 1.8, time: 4, effect: '기술' },
  { id: 'inn', name: '여관', max: 3, desc: '쉬면 회복되고 인구가 는다.', cost: { wood: 5, gold: 40 }, grow: 1.8, time: 3, effect: '인구' },
  { id: 'house', name: '주민 주택', max: 5, desc: '인구 상한이 오른다.', cost: { wood: 6, stone: 3, gold: 30 }, grow: 1.7, time: 3, effect: '인구' }
];
TROOPS = {
  foot: { id: 'foot', name: '보병', power: 10, cost: { gold: 40, food: 5 }, upkeep: { gold: 2, food: 2 }, desc: '창과 방패로 버틴다.' },
  bow: { id: 'bow', name: '궁병', power: 12, cost: { gold: 55, food: 4 }, upkeep: { gold: 2, food: 2 }, desc: '성벽 아래를 쓸어 버린다.' },
  horse: { id: 'horse', name: '기병', power: 18, cost: { gold: 90, food: 8 }, upkeep: { gold: 4, food: 4 }, desc: '한 번에 밀고 들어간다.' },
  mage: { id: 'mage', name: '비술병', power: 22, cost: { gold: 120, food: 5, ore: 4 }, upkeep: { gold: 5, food: 3 }, desc: '잿불을 다룬다.' }
};
CITIES = {
  frost: { id: 'frost', name: '서리 항구', def: 110, income: { gold: 60, food: 20 }, desc: '얼음 바다의 항구.', region: 'peaks' },
  redrock: { id: 'redrock', name: '붉은 바위 성', def: 210, income: { gold: 90, ore: 12 }, desc: '바위를 깎아 세운 성.', region: 'canyon' },
  ashgate: { id: 'ashgate', name: '재의 관문', def: 340, income: { gold: 140, ashdust: 6 }, desc: '잿불 신전으로 가는 길목.', region: 'plains' }
};
var RANKS = [
  { n: '졸병', merit: 0, men: 0 }, { n: '십장', merit: 30, men: 10 }, { n: '백부장', merit: 90, men: 100 },
  { n: '천부장', merit: 200, men: 1000 }, { n: '부장', merit: 380, men: 3000 }, { n: '대장군', merit: 620, men: 10000 }, { n: '원수', merit: 1000, men: 30000 }
];
var PATHS = {
  lord: { id: 'lord', name: '영지의 길', desc: '잿불 골짜기를 얻어 도시를 키우고 병력을 이끈다.', start: 'a1_01' },
  wander: { id: 'wander', name: '방랑 기사의 길', desc: '영토 없이 떠돌며 의뢰와 명성으로 산다.', start: 'a1_01' },
  soldier: { id: 'soldier', name: '병사·장수의 길', desc: '남의 군영에 들어가 계급을 올린다.', start: 'a1_01' }
};
var GIFTPREF = {};
Object.keys(LOVERS).forEach(function (id) {
  GIFTPREF[id] = { fav: LOVERS[id].gift, hate: LOVERS[id].hate };
});
ACHS = [
  { id: 'first', name: '첫 발', desc: '첫 전투에서 이겼다.', reward: { exp: 10 } },
  { id: 'hunter', name: '사냥꾼', desc: '사냥으로 짐승 10마리를 잡았다.', reward: { gold: 50 } },
  { id: 'gatherer', name: '채집꾼', desc: '채집을 30번 했다.', reward: { gold: 40 } },
  { id: 'fisher', name: '낚시꾼', desc: '물고기를 20마리 낚았다.', reward: { gold: 60 } },
  { id: 'smith', name: '불 앞의 손', desc: '제작을 10번 했다.', reward: { exp: 50 } },
  { id: 'cook', name: '부엌의 손', desc: '요리를 10번 했다.', reward: { exp: 50 } },
  { id: 'tamer', name: '길든 손', desc: '동물을 처음 길들였다.', reward: { exp: 60 } },
  { id: 'slavemaster', name: '굴복시킨 자', desc: '처음으로 몬스터를 노예로 삼았다.', reward: { exp: 80 } },
  { id: 'lord', name: '영주', desc: '잿불 골짜기를 얻었다.', reward: { gold: 100 } },
  { id: 'builder', name: '성벽을 쌓는 자', desc: '건물을 5번 지었다.', reward: { exp: 100 } },
  { id: 'conqueror', name: '정복자', desc: '첫 도시를 점령했다.', reward: { gold: 200 } },
  { id: 'warlord', name: '전쟁의 주인', desc: '세 도시를 모두 점령했다.', reward: { gold: 500 } },
  { id: 'ranker', name: '계급장', desc: '십장이 되었다.', reward: { gold: 50 } },
  { id: 'general', name: '장수', desc: '부장이 되었다.', reward: { gold: 300 } },
  { id: 'wanderer', name: '떠도는 검', desc: '방랑 기사로 명성을 쌓았다.', reward: { gold: 150 } },
  { id: 'level10', name: '10단계', desc: '10단계에 올랐다.', reward: { gold: 30 } },
  { id: 'level20', name: '20단계', desc: '20단계에 올랐다.', reward: { gold: 80 } },
  { id: 'level30', name: '30단계', desc: '30단계에 올랐다.', reward: { gold: 150 } },
  { id: 'bestiary', name: '짐승의 책', desc: '몬스터 도감을 15종 채웠다.', reward: { exp: 200 } },
  { id: 'relic10', name: '유물 수집가', desc: '유물을 10개 찾았다.', reward: { gold: 200 } },
  { id: 'love', name: '마음이 닿다', desc: '누군가와 연인이 되었다.', reward: { gold: 100 } },
  { id: 'tower10', name: '탑의 10층', desc: '시련의 탑 10층을 넘었다.', reward: { gold: 100 } },
  { id: 'ending', name: '이야기의 끝', desc: '한 가지 결말을 보았다.', reward: {} },
  { id: 'ng2', name: '두 번째 이야기', desc: '두 번째 회차를 시작했다.', reward: { gold: 300 } }
];

/* ── 도시 300 · 던전 300 · 지도 ───────────────────── */
var CITYB = {
  pre: ['서리', '붉은', '잿불', '달빛', '검은', '소금', '바위', '안개', '은빛', '별빛', '재의', '푸른', '황금', '고요한', '무너진', '오래된', '끝의', '새벽', '노을', '바람의'],
  suf: ['항구', '성', '마을', '읍', '관문', '요새', '교역소', '수도', '초소', '골짜기', '언덕', '부두', '광산촌', '농장', '숲마을', '폐허', '신전도시', '자유시', '수상도시', '국경성'],
  kind: ['수도', '항구 도시', '광산 도시', '농업 도시', '국경 성채', '사막 교역 도시', '설원 마을', '수상 도시', '폐허 도시', '신전 도시', '자유 도시', '도적 소굴', '어촌', '유목 마을', '광야 초소'],
  rulers: ['왕의 직할', '상단 연합', '자유민 회의', '옛 귀족 가문', '교단', '용병단', '도적 두목', '장로회', '군부', '떠돌이 왕'],
  goods: ['소금', '철', '은', '곡식', '가죽', '생선', '목재', '약초', '술', '천', '말', '도자기', '보석', '재의 가루', '얼음', '꿀'],
  moods: ['사람이 많다', '조용하다', '의심이 많다', '손님이 반갑다', '값이 비싸다', '먼지를 뒤집어쓴다', '노래가 끊이지 않는다', '문이 일찍 닫힌다'],
  rumors: ['북쪽 길에 몬스터가 늘었다', '광맥이 다시 열렸다', '어젯밤 누가 성문을 두드렸다', '세금이 오른다', '항구에 낯선 배가 왔다', '신전의 불이 흔들린다', '아이가 사라졌다', '우물에서 소리가 난다', '귀족이 병력을 모은다', '재가 또 내렸다']
};
var DUNB = {
  pre: ['잊힌', '무너진', '봉인된', '저주받은', '오래된', '검은', '얼어붙은', '불탄', '가라앉은', '숨은', '버려진', '별의', '재의', '달의', '뼈의'],
  suf: ['동굴', '폐광', '유적', '지하 수로', '무너진 성', '봉인된 신전', '얼음 빙굴', '화산 균열', '늪 미로', '저주받은 저택', '해저 동굴', '시련의 탑', '무덤', '광산', '제단'],
  dangers: ['함정이 많다', '물이 찬다', '독기가 돈다', '길이 바뀐다', '불이 난다', '어둡다', '몬스터가 많다', '우두머리가 깨어 있다']
};

function seeded(n) { var x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); }
function makeCities() {
  if (typeof WORLD_CITIES !== 'undefined' && WORLD_CITIES.length) return WORLD_CITIES;
  var out = [];
  var regions = Object.keys(REG).filter(function (r) { return r !== 'domain'; });
  for (var i = 0; i < 300; i++) {
    var r = regions[i % regions.length];
    var pre = CITYB.pre[Math.floor(seeded(i + 1) * CITYB.pre.length)];
    var suf = CITYB.suf[Math.floor(seeded(i + 7) * CITYB.suf.length)];
    var kind = i < 30 ? ['수도', '항구 도시', '광산 도시', '농업 도시', '국경 성채', '사막 교역 도시', '설원 마을', '수상 도시', '폐허 도시', '신전 도시', '자유 도시', '도적 소굴'][i % 12] : CITYB.kind[i % CITYB.kind.length];
    out.push({
      id: 'c' + i, name: pre + ' ' + suf, region: r, regionName: REG[r].name, kind: kind,
      size: 1 + (i % 4), pop: 60 + Math.floor(seeded(i + 13) * 900),
      ruler: CITYB.rulers[i % CITYB.rulers.length], good: CITYB.goods[i % CITYB.goods.length],
      mood: CITYB.moods[i % CITYB.moods.length], rumor: CITYB.rumors[i % CITYB.rumors.length],
      deep: i < 30, desc: ''
    });
  }
  WORLD_CITIES = out; return out;
}
function makeDungeons() {
  if (typeof WORLD_DUNGEONS !== 'undefined' && WORLD_DUNGEONS.length) return WORLD_DUNGEONS;
  var out = [], regions = Object.keys(REG).filter(function (r) { return r !== 'domain'; });
  for (var i = 0; i < 300; i++) {
    var r = regions[i % regions.length];
    var pre = DUNB.pre[Math.floor(seeded(i + 3) * DUNB.pre.length)];
    var suf = DUNB.suf[Math.floor(seeded(i + 11) * DUNB.suf.length)];
    var floors = 3 + (i % 8);
    out.push({
      id: 'd' + i, name: pre + ' ' + suf, region: r, regionName: REG[r].name,
      floors: i % 10 === 0 ? 0 : floors, endless: i % 10 === 0,
      danger: DUNB.dangers[i % DUNB.dangers.length], lv: 2 + (i % 28), deep: i < 30,
      boss: ['bonesir', 'golemking', 'snowqueen', 'lakeeye', 'warlord', 'apostle'][i % 6],
      desc: ''
    });
  }
  WORLD_DUNGEONS = out; return out;
}
var WORLD_CITIES = [], WORLD_DUNGEONS = [];
function cityById(id) { return byId(makeCities(), id); }
function dunById(id) { return byId(makeDungeons(), id); }

/* ── 지도 화면 (지역 묶음 · 지연 표시) ────────────── */
function renderWorld(sc) {
  var tab = UI.worldTab || '지역';
  var region = UI.worldRegion || 'all';
  var page = UI.worldPage || 1, per = 15;
  var cities = makeCities(), duns = makeDungeons();
  var list;
  if (tab === '지역') {
    list = Object.keys(REG).filter(function (r) { return r !== 'domain' || G.city.founded; }).map(function (r) {
      return { id: r, name: REG[r].name, sub: REG[r].sub + ' · ' + REG[r].lv + '단계', go: 'travel', arg: r, locked: !(r === 'village' || G.flags['rg_' + r]) };
    });
  } else if (tab === '도시') {
    list = cities.filter(function (c) { return region === 'all' || c.region === region; }).map(function (c) {
      return { id: c.id, name: c.name, sub: c.kind + ' · ' + c.regionName + ' · 인구 ' + c.pop, go: 'cityInfo', arg: c.id, locked: false };
    });
  } else {
    list = duns.filter(function (d) { return region === 'all' || d.region === region; }).map(function (d) {
      return { id: d.id, name: d.name, sub: (d.endless ? '끝없는 ' : d.floors + '층 ') + '· ' + d.regionName + ' · ' + (d.lv) + '단계', go: 'dunInfo', arg: d.id, locked: false };
    });
  }
  var pages = Math.max(1, Math.ceil(list.length / per));
  page = clamp(page, 1, pages); UI.worldPage = page;
  var slice = list.slice((page - 1) * per, page * per);
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>해무 대륙</span></div>' +
    '<div class="row" style="gap:6px;margin-bottom:8px"><button class="pill ' + (tab === '지역' ? 'gold' : '') + '" onclick="UI.worldTab=\'지역\';UI.worldPage=1;render()">지역</button><button class="pill ' + (tab === '도시' ? 'gold' : '') + '" onclick="UI.worldTab=\'도시\';UI.worldPage=1;render()">도시 ' + cities.length + '</button><button class="pill ' + (tab === '던전' ? 'gold' : '') + '" onclick="UI.worldTab=\'던전\';UI.worldPage=1;render()">던전 ' + duns.length + '</button></div>' +
    (tab !== '지역' ? '<div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:8px"><button class="pill ' + (region === 'all' ? 'gold' : '') + '" style="min-height:32px" onclick="UI.worldRegion=\'all\';UI.worldPage=1;render()">전체</button>' + Object.keys(REG).filter(function (r) { return r !== 'domain'; }).map(function (r) { return '<button class="pill ' + (region === r ? 'gold' : '') + '" style="min-height:32px" onclick="UI.worldRegion=\'' + r + '\';UI.worldPage=1;render()">' + REG[r].name + '</button>'; }).join('') + '</div>' : '') +
    '<div class="small mb6">' + list.length + '곳 · ' + page + ' / ' + pages + '쪽</div>' +
    '<div class="mapgrid">' + slice.map(function (x) {
      return '<button class="region ' + (x.locked ? 'locked' : '') + '" style="background:' + (REGION_ART[x.id] || 'linear-gradient(160deg,#28211a,#100d0a)') + '" onclick="A(\'' + x.go + '\',\'' + x.arg + '\')"><span class="art"></span><span class="shade"></span><span class="rt">' + x.name + '</span><span class="rs">' + x.sub + '</span></button>';
    }).join('') + '</div>' +
    '<div class="row between mt10"><button class="btn" onclick="UI.worldPage=Math.max(1,' + (page - 1) + ');render()">이전</button><button class="btn" onclick="UI.worldPage=Math.min(' + pages + ',' + (page + 1) + ');render()">다음</button></div>' +
    '<div class="small mt10">도시와 던전은 지역 묶음으로 나누어 보여 준다. 처음부터 전부 그리지 않아 휴대폰에서 가볍다.</div></div>';
}
VIEWS.world = renderWorld;

ACT.cityInfo = function (id) {
  var c = cityById(id); if (!c) return;
  modal('<h3>' + c.name + '</h3><p class="lead">' + c.kind + ' · ' + c.regionName + '<br>인구 ' + c.pop + ' · ' + c.ruler + ' · 특산물 ' + c.good + '<br>' + c.mood + '</p>' +
    '<p class="small">소문 · ' + c.rumor + '</p>' +
    '<div class="grid2 mt10"><button class="btn" onclick="closeModal();A(\'cityTrade\',\'' + id + '\')">교역한다</button><button class="btn" onclick="closeModal();A(\'cityRumor\',\'' + id + '\')">소문을 듣는다</button></div>' +
    '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
};
ACT.cityTrade = function (id) {
  var c = cityById(id); if (!c) return;
  var good = c.good;
  var price = Math.round(20 * (1 + (seeded(+id.slice(1) + G.day) - .5) * .4));
  modal('<h3>' + c.name + ' 교역</h3><p class="lead">' + good + ' 시세 · ' + price + '금화</p>' +
    '<button class="btn gold wide" onclick="gold(-' + price + ');addItem(\'grain\',2);closeModal()">' + good + '을(를) 산다</button>' +
    '<button class="btn ghost wide mt10" onclick="closeModal()">그만두기</button>');
};
ACT.cityRumor = function (id) {
  var c = cityById(id); if (!c) return;
  addRep(c.kind.indexOf('항구') >= 0 ? '항구' : c.kind.indexOf('수도') >= 0 ? '왕도' : '마을', 1);
  toast('소문을 들었다 · ' + c.rumor);
  closeModal();
};
ACT.dunInfo = function (id) {
  var d = dunById(id); if (!d) return;
  UI.dungeon = id; UI.dunFloor = 1;
  modal('<h3>' + d.name + '</h3><p class="lead">' + d.regionName + ' · ' + d.lv + '단계 · ' + d.danger + '<br>' + (d.endless ? '끝없이 이어지는 던전' : d.floors + '층') + '</p>' +
    '<button class="btn gold wide" onclick="closeModal();A(\'dunEnter\',\'' + id + '\')">들어간다</button>' +
    '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
};
ACT.dunEnter = function (id) {
  var d = dunById(id); if (!d) return;
  UI.dungeon = id; UI.dunFloor = 1;
  go('dungeon');
};
function renderDungeon(sc) {
  var d = dunById(UI.dungeon); if (!d) { go('world'); return; }
  var f = UI.dunFloor || 1;
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>' + d.name + ' · ' + f + '층</span></div>' +
    '<div class="card"><h3>' + (d.endless ? '끝없는 층' : d.floors + '층 중 ' + f + '층') + '</h3><p class="small">' + d.danger + ' · ' + d.lv + '단계</p>' +
    '<div class="grid2 mt10"><button class="btn ember" onclick="A(\'dunFight\')">앞으로 나아간다</button><button class="btn" onclick="A(\'dunSearch\')">수색한다</button><button class="btn" onclick="A(\'dunGather\')">채집한다</button><button class="btn" onclick="A(\'dunRest\')">숨을 고른다</button></div>' +
    '<button class="btn ghost wide mt10" onclick="A(\'dunLeave\')">던전을 나간다</button></div>' +
    '<div class="small">동물 ' + activeBeastObjs().length + ' · 노예 ' + activeSlaveObjs().length + '와 함께 들어와 있다.</div></div>';
}
VIEWS.dungeon = renderDungeon;
ACT.dunFight = function () {
  var d = dunById(UI.dungeon), f = UI.dunFloor;
  var pool = (REG[d.region].mobs || ['wolf']);
  var mon = pool[Math.floor(seeded(f + d.lv) * pool.length)] || 'wolf';
  if ((!d.endless && f >= d.floors)) mon = d.boss;
  startBattle(mon, { floor: f, mode: 'dungeon', back: 'dungeon', boss: f >= d.floors && !d.endless });
};
ACT.dunSearch = function () {
  var d = dunById(UI.dungeon), f = UI.dunFloor;
  advance(1);
  if (chance(.55)) { addItem(pick(['ore', 'silver', 'leather', 'boneash', 'ashdust', 'potion']), 1); }
  if (chance(.15)) { discoverRelic(pick(RELICS).id); }
  render();
};
ACT.dunGather = function () { ACT.gather('ore'); };
ACT.dunRest = function () { advance(2); G.hp = Math.min(hpMax(), G.hp + 15); G.fatigue = clamp(G.fatigue - 10, 0, 100); toast('숨을 골랐다'); render(); };
ACT.dunLeave = function () { go('world'); };
ACT.dunNext = function () {
  var d = dunById(UI.dungeon);
  if (!d.endless && UI.dunFloor >= d.floors) { toast('던전의 끝이다'); go('world'); return; }
  UI.dunFloor++; go('dungeon');
};

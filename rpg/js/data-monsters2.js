/* ── 마물 계열: 오우거 · 버그베어 · 언데드 · 듀라한 · 개체차 ─────── */
(function () {
  var M2 = [];
  function mm(id, name, lv, hp, atk, def, agi, exp, gold, extra) {
    var o = { id: id, name: name, lv: lv, hp: hp, atk: atk, def: def, agi: agi, exp: exp, gold: gold, moves: [], drops: [], capturable: true, rank: '일반', art: 'demon' };
    if (extra) for (var k in extra) o[k] = extra[k];
    MON[id] = o; M2.push(o); return o;
  }
  var A = ATK, H = HVY, P = PSN, F = FRZ, B = BRN, MG = MAG, D = DFN, S = SUM, HL = HEAL;
  if (!ITEMS.holywater) ITEMS.holywater = { id: 'holywater', name: '성수', kind: '소모품', cat: '성수', price: 25, use: 1, desc: '신전에서 축복한 물. 언데드에 강하다.' };
  if (!ITEMS.bell) ITEMS.bell = { id: 'bell', name: '방울', kind: '도구', cat: '방울', price: 18, desc: '흔들면 소리가 퍼진다. 짐승과 언데드가 싫어한다.' };
  if (!ITEMS.torch) ITEMS.torch = { id: 'torch', name: '횃불', kind: '도구', cat: '횃불', price: 6, desc: '어둠을 밝힌다. 불에 약한 것에 쓴다.' };
  if (!ITEMS.candle) ITEMS.candle = { id: 'candle', name: '초', kind: '생활', cat: '초', price: 4, desc: '작은 빛. 빛에 약한 것에 쓴다.' };
  /* 오우거 계열 */
  mm('ogre', '오우거', 12, 150, 20, 9, 4, 64, 38, { family: '거인', habitat: ['canyon', 'plains'], time: '낮', group: '홀로', weak: ['불'], art: 'demon', moves: [H('몽둥이 내려치기', 1.8), A('발로 차기')], drops: [['meat', 2, 70], ['thickleather', 1, 50]], desc: '키가 집만 하고 몽둥이를 든다. 느리지만 한 번 맞으면 크다.' });
  mm('ogre2h', '두 머리 오우거', 16, 240, 26, 10, 4, 104, 70, { family: '거인', habitat: ['canyon', 'ruins'], time: '밤', group: '홀로', weak: ['소리'], art: 'demon', heads: 2, moves: [H('두 몽둥이 내려치기', 2.0), A('머리로 들이받기', 1.3), { n: '두 머리가 다툰다', t: 'def', m: 0 }], drops: [['meat', 3, 80], ['thickleather', 2, 60], ['bone', 2, 50]], desc: '머리 둘이 서로 티격태격한다. 한 머리만 노리면 몸이 휘청인다.', behavior: '정면 돌격' });
  mm('ogrewar', '오우거 전사', 15, 190, 24, 12, 4, 88, 52, { family: '거인', habitat: ['canyon'], time: '낮', group: '무리', weak: ['불'], art: 'demon', moves: [H('큰 도끼', 1.7), D('몸을 웅크린다')], drops: [['ore', 2, 60], ['thickleather', 1, 50]], desc: '오우거 중에서도 싸움을 배운 자. 방패 대신 몸을 쓴다.' });
  mm('ogrethr', '오우거 투척병', 14, 150, 20, 8, 7, 82, 48, { family: '거인', habitat: ['canyon', 'peaks'], time: '낮', group: '무리', weak: ['불'], art: 'demon', moves: [A('바위 던지기', 1.4), A('돌멩이 뿌리기', .7, )], drops: [['stone', 3, 80]], desc: '멀리서 바위를 던진다. 가까이 가면 약하다.' });
  mm('ogrecook', '오우거 요리사', 12, 140, 16, 8, 4, 60, 34, { family: '거인', habitat: ['canyon'], time: '저녁', group: '무리', weak: ['불'], art: 'demon', moves: [A('국자 내려치기', 1.2), HL('국을 마신다')], drops: [['meat', 3, 80], ['bread', 2, 40]], desc: '부족의 밥을 짓는다. 싸움보다 국을 아낀다.' });
  mm('ogresmith', '오우거 대장장이', 14, 170, 20, 12, 3, 78, 44, { family: '거인', habitat: ['canyon'], time: '낮', group: '무리', weak: ['불'], art: 'demon', moves: [H('큰 망치', 1.8), D('모루 뒤에 숨는다')], drops: [['ore', 3, 70], ['iron', 1, 40]], desc: '오우거의 무기를 만든다. 망치가 무겁다.' });
  mm('ogreelder', '오우거 대장로', 20, 300, 30, 14, 3, 150, 110, { family: '거인', habitat: ['canyon'], time: '밤', group: '무리', weak: ['불', '은'], art: 'demon', rank: '우두머리', moves: [H('지팡이 내려치기', 2.0), { n: '큰 함성', t: 'fear', m: 0 }], drops: [['boneash', 3, 80], ['crystal', 1, 40]], desc: '오우거 무리의 늙은 우두머리. 함성으로 겁을 준다.' });
  mm('swampogre', '늪지 오우거', 13, 170, 19, 10, 5, 74, 42, { family: '거인', habitat: ['swamp'], time: '밤', group: '홀로', weak: ['불'], art: 'demon', moves: [P('진흙 주먹'), H('몸통 박치기', 1.6)], drops: [['viperleaf', 1, 50], ['meat', 2, 60]], desc: '진흙에 몸을 숨기고 기다린다.' });
  mm('frostogre', '서리 오우거', 15, 180, 21, 11, 4, 82, 48, { family: '거인', habitat: ['peaks'], time: '낮', group: '홀로', weak: ['불'], art: 'demon', moves: [F('얼음 몽둥이', 1.4), H('눈덩이 던지기', 1.3)], drops: [['fur', 2, 60], ['salt', 1, 30]], desc: '푸른 살에 얼음 몽둥이. 불을 두려워한다.' });
  /* 곰·야수 계열 */
  mm('bugbear', '버그베어', 9, 96, 17, 6, 12, 52, 28, { family: '야수', habitat: ['forest', 'ruins'], time: '밤', group: '무리', weak: ['불', '소리'], art: 'bear', behavior: '기습', moves: [A('뒤에서 덮치기', 1.5), A('물어뜯기', 1.2), D('숨죽인다')], drops: [['fur', 2, 70], ['meat', 1, 50]], desc: '곰 같은 털에 고블린처럼 사납다. 무리 지어 조용히 뒤에서 덮친다.' });
  mm('bugbearchief', '버그베어 두목', 13, 160, 22, 9, 10, 90, 60, { family: '야수', habitat: ['forest'], time: '밤', group: '무리', weak: ['불'], art: 'bear', rank: '우두머리', behavior: '기습', moves: [H('큰 몽둥이', 1.6), A('무리 부르기', .8)], drops: [['fur', 3, 80], ['bone', 2, 60]], desc: '버그베어 무리를 이끈다. 혼자 두면 부하를 부른다.' });
  mm('cavebear', '동굴 곰', 11, 150, 18, 10, 5, 64, 36, { family: '야수', habitat: ['ruins', 'canyon'], time: '밤', group: '홀로', weak: ['불'], art: 'bear', moves: [H('앞발 후려치기', 1.6), A('물어뜯기', 1.3)], drops: [['fur', 2, 70], ['meat', 3, 80]], desc: '동굴에서 겨울을 난다. 곰 중에서도 사납다.' });
  mm('starvedbear', '굶주린 곰', 10, 170, 21, 8, 6, 66, 34, { family: '야수', habitat: ['peaks', 'forest'], time: '낮', group: '홀로', weak: ['불', '음식'], art: 'bear', moves: [H('굶주린 돌진', 1.8), A('할퀴기', 1.2)], drops: [['meat', 1, 40], ['fur', 1, 50]], desc: '겨울잠에서 일찍 깨어 배가 고프다. 물러서지 않는다.' });
  mm('direwolf', '큰 늑대', 8, 80, 15, 5, 14, 42, 22, { family: '야수', habitat: ['forest', 'peaks', 'plains'], time: '밤', group: '무리', weak: ['불', '소리'], art: 'wolf', moves: [A('무리로 물기', .9, ), A('목덜미 노리기', 1.4)], drops: [['leather', 2, 60], ['meat', 1, 40]], desc: '무리로 몰아 사냥한다. 혼자면 겁이 많다.' });
  mm('wolfalpha', '우두머리 늑대', 12, 130, 21, 7, 15, 76, 44, { family: '야수', habitat: ['forest', 'peaks'], time: '밤', group: '무리', weak: ['불'], art: 'wolf', rank: '우두머리', moves: [A('목덜미 노리기', 1.5), { n: '무리 부르기', t: 'summon', m: 0 }], drops: [['fur', 2, 70], ['fang', 1, 50]], desc: '늑대 무리의 우두머리. 부하를 부른다.' });
  mm('vulture', '대머리수리', 7, 60, 12, 3, 16, 32, 16, { family: '야수', habitat: ['plains', 'canyon', 'ruins'], time: '낮', group: '무리', weak: ['바람'], art: 'bird', moves: [A('부리 쪼기', .9), A('눈을 노린다', 1.2)], drops: [['feather', 2, 70]], desc: '죽은 것 위에 모인다. 살아 있는 것도 노린다.' });
  mm('gianteagle', '거대 독수리', 11, 90, 17, 5, 20, 60, 30, { family: '야수', habitat: ['peaks', 'coast'], time: '낮', group: '쌍', weak: ['바람'], art: 'bird', moves: [A('발톱 낚아채기', 1.5), A('날개 치기', .8)], drops: [['feather', 3, 80], ['meat', 1, 30]], desc: '사람만 한 새. 아이를 낚아채 간다는 말이 있다.' });
  mm('troll', '트롤', 14, 210, 23, 8, 5, 92, 55, { family: '거인', habitat: ['canyon', 'swamp'], time: '밤', group: '홀로', weak: ['불'], art: 'demon', regen: 1, moves: [H('큰 주먹', 1.7), A('물어뜯기', 1.2)], drops: [['bone', 2, 60], ['meat', 2, 50]], desc: '잘린 팔이 다시 붙는다. 불로 지져야 한다.' });
  mm('hillgiant2', '언덕 거인', 18, 280, 28, 12, 3, 130, 90, { family: '거인', habitat: ['plains'], time: '낮', group: '홀로', weak: ['번개'], art: 'demon', moves: [H('바위 던지기', 1.8), H('발로 밟기', 1.6)], drops: [['stone', 3, 80], ['ore', 2, 50]], desc: '집만 한 몸. 작은 종족을 아기처럼 본다.' });
  mm('cavespider', '동굴 거미', 8, 70, 13, 4, 15, 38, 18, { family: '야수', habitat: ['ruins', 'canyon'], time: '밤', group: '무리', weak: ['불'], art: 'bug', moves: [P('독니'), A('거미줄 묶기', .9)], drops: [['silk', 2, 70], ['viperleaf', 1, 30]], desc: '천장에서 내려온다. 거미줄에 걸리면 움직이기 어렵다.' });
  /* 고블린·코볼트 */
  mm('goblin2', '고블린', 5, 44, 9, 3, 12, 22, 12, { family: '고블린', habitat: ['forest', 'ruins'], time: '밤', group: '무리', weak: ['불'], art: 'goblin', moves: [A('독침', .9), A('돌 던지기'), D('숨는다')], drops: [['cloth', 1, 40], ['ore', 1, 30]], desc: '작고 빠르다. 여럿이 몰려온다.' });
  mm('hobgob2', '홉고블린', 9, 90, 15, 7, 8, 44, 24, { family: '고블린', habitat: ['ruins', 'fortress'], time: '낮', group: '무리', weak: ['불'], art: 'goblin', moves: [A('철 창', 1.2), A('부하 부리기', .8)], drops: [['iron', 1, 40], ['leather', 1, 40]], desc: '고블린을 부리는 자. 키가 크고 단단하다.' });
  mm('kobold2', '코볼트', 4, 34, 7, 3, 13, 16, 10, { family: '고블린', habitat: ['ruins', 'canyon'], time: '밤', group: '무리', weak: ['소리'], art: 'lizard', moves: [A('곡괭이', .9), A('덫 놓기'), D('땅을 판다')], drops: [['ore', 1, 50]], desc: '덫을 놓고 도망간다. 용감하지 못하다.' });
  mm('harpy', '하피', 8, 64, 12, 3, 16, 36, 20, { family: '마수', habitat: ['peaks', 'coast'], time: '낮', group: '무리', weak: ['바람'], art: 'bird', moves: [A('발톱', 1.1), { n: '노래로 홀린다', t: 'fear', m: 1 }], drops: [['feather', 2, 60]], desc: '노래로 사람을 홀려 절벽으로 끈다.' });
  mm('centaur', '켄타우로스', 11, 120, 17, 6, 15, 66, 34, { family: '마수', habitat: ['plains'], time: '낮', group: '무리', weak: ['불'], art: 'human', moves: [A('활 쏘기', 1.2), A('발굽 차기', 1.1)], drops: [['leather', 2, 60], ['feather', 1, 30]], desc: '말 몸에 사람 상체. 활을 쏘며 거리를 둔다.' });
  mm('minotaur', '미노타우로스', 15, 190, 23, 9, 7, 88, 50, { family: '마수', habitat: ['ruins'], time: '밤', group: '홀로', weak: ['소리'], art: 'demon', behavior: '정면 돌격', moves: [H('뿔 들이받기', 1.7), A('도끼 휘두르기', 1.4)], drops: [['horn', 2, 60], ['meat', 2, 50]], desc: '미로를 지킨다. 뿔로 정면으로 밀어붙인다.' });
  mm('lizardman', '리자드맨', 7, 70, 13, 5, 10, 34, 18, { family: '마수', habitat: ['swamp'], time: '낮', group: '무리', weak: ['얼음'], art: 'lizard', moves: [A('창 찌르기', 1.2), A('꼬리 치기', .9)], drops: [['snakeskin', 1, 50], ['fish', 1, 30]], desc: '늪에서 창을 든다. 무리로 사냥한다.' });
  mm('slime', '슬라임', 3, 40, 6, 2, 4, 12, 6, { family: '마수', habitat: ['swamp', 'ruins'], time: '밤', group: '홀로', weak: ['불', '소금'], art: 'slime', moves: [P('몸을 던진다'), A('녹이는 몸', .8)], drops: [['herb', 1, 20]], desc: '칼이 잘 듣지 않는다. 불이나 소금에 약하다.' });
  /* 언데드 계열 */
  mm('skel2', '해골 병사', 6, 60, 12, 7, 5, 28, 14, { family: '언데드', habitat: ['tomb', 'ruins'], time: '밤', group: '무리', weak: ['빛', '은', '소리'], art: 'skeleton', moves: [A('녹슨 검', 1.1), D('뼈 방패')], drops: [['bone', 2, 70], ['boneash', 1, 40]], desc: '뼈만 남았는데도 명령을 따른다.' });
  mm('skelarch', '해골 궁수', 7, 50, 12, 4, 9, 32, 16, { family: '언데드', habitat: ['tomb', 'ruins'], time: '밤', group: '무리', weak: ['빛', '은'], art: 'skeleton', moves: [A('뼈 화살', 1.2)], drops: [['bone', 1, 50], ['feather', 1, 30]], desc: '멀리서 뼈 화살을 쏜다.' });
  mm('skelknight', '해골 기사', 12, 140, 20, 11, 6, 72, 40, { family: '언데드', habitat: ['tomb'], time: '밤', group: '홀로', weak: ['빛', '은'], art: 'knight', moves: [H('녹슨 대검', 1.6), D('큰 방패')], drops: [['bone', 3, 70], ['iron', 1, 50]], desc: '녹슨 갑옷 안에 뼈가 있다. 성문을 지키던 자.' });
  mm('zombie', '좀비', 5, 80, 10, 4, 2, 24, 10, { family: '언데드', habitat: ['tomb', 'swamp'], time: '밤', group: '무리', weak: ['불', '빛'], art: 'human', moves: [A('물어뜯기', 1.1), P('썩은 손')], drops: [['boneash', 1, 40]], desc: '느리지만 쓰러져도 다시 일어난다.' });
  mm('ghoul', '구울', 8, 90, 15, 5, 9, 42, 22, { family: '언데드', habitat: ['tomb', 'ruins'], time: '밤', group: '무리', weak: ['빛', '은'], art: 'ghost', moves: [A('할퀴기', 1.2), P('썩은 이빨')], drops: [['bone', 1, 50]], desc: '시체를 먹는다. 산 자의 냄새를 맡는다.' });
  mm('corpseeater', '시체 먹는 것', 10, 110, 17, 6, 7, 54, 26, { family: '언데드', habitat: ['tomb', 'swamp'], time: '밤', group: '홀로', weak: ['빛', '불'], art: 'ghost', moves: [H('몸을 찢는다', 1.4), P('썩은 물')], drops: [['boneash', 2, 50]], desc: '시체 곁에 산다. 살아 있는 것을 구별한다.' });
  mm('wraith2', '망령', 10, 80, 16, 4, 10, 50, 24, { family: '언데드', habitat: ['tomb', 'ruins'], time: '밤', group: '홀로', weak: ['빛', '은'], art: 'ghost', moves: [MG('빙의', 1.3), F('한기')], drops: [['ghostwater', 1, 30]], desc: '벽을 지나간다. 칼이 스쳐 지나간다.' });
  mm('specter', '원혼', 12, 100, 19, 5, 12, 62, 30, { family: '언데드', habitat: ['tomb', 'ruins'], time: '밤', group: '무리', weak: ['빛', '소리'], art: 'ghost', moves: [MG('원한의 비명', 1.4), { n: '벽을 통과한다', t: 'def', m: 0 }], drops: [['ghostwater', 1, 40]], desc: '죽은 자리의 원한이 남았다. 벽을 통과한다.' });
  mm('poltergeist', '비명 지르는 것', 9, 70, 13, 4, 13, 46, 22, { family: '언데드', habitat: ['ruins'], time: '밤', group: '홀로', weak: ['빛', '소리'], art: 'ghost', moves: [{ n: '비명', t: 'fear', m: 1 }, A('물건을 던진다', 1.1)], drops: [['boneash', 1, 30]], desc: '비명으로 사람을 얼어붙게 한다.' });
  mm('banshee', '밴시', 14, 110, 20, 6, 12, 80, 42, { family: '언데드', habitat: ['ruins', 'coast'], time: '밤', group: '홀로', weak: ['빛', '은'], art: 'ghost', moves: [{ n: '죽음의 울음', t: 'fear', m: 1.4 }, MG('한기', 1.2)], drops: [['ghostwater', 2, 50]], desc: '우는 소리로 죽음을 알린다. 그 소리를 들으면 오래 못 산다.' });
  mm('lich', '리치', 22, 330, 34, 16, 9, 220, 180, { family: '언데드', habitat: ['tomb', 'tower'], time: '밤', group: '홀로', weak: ['빛', '은'], art: 'wizard', rank: '우두머리', moves: [MG('죽음의 손길', 1.6), { n: '해골 부르기', t: 'summon', m: 0 }, F('얼음 감옥')], drops: [['ghostwater', 3, 70], ['crystal', 2, 50]], desc: '스스로 언데드가 된 마법사. 목숨을 그릇에 담아 두었다.' });
  mm('deathknight', '사령', 20, 300, 32, 18, 8, 190, 150, { family: '언데드', habitat: ['tomb'], time: '밤', group: '무리', weak: ['빛', '은'], art: 'knight', rank: '우두머리', moves: [H('검은 대검', 1.8), { n: '부하를 부른다', t: 'summon', m: 0 }], drops: [['iron', 3, 60], ['boneash', 3, 60]], desc: '언데드의 장수. 해골 병사를 부린다.' });
  mm('dullahan', '듀라한', 19, 260, 30, 14, 11, 170, 140, { family: '언데드', habitat: ['ruins', 'plains'], time: '밤', group: '홀로', weak: ['은', '빛'], art: 'knight', rank: '우두머리', rule: '문이 열려 있어야 지나간다', moves: [A('등뼈 채찍', 1.5), { n: '이름을 부른다', t: 'fear', m: 1.2 }, H('검은 말 돌진', 1.7)], drops: [['bone', 3, 60], ['ghostwater', 2, 50]], desc: '목 없는 기사가 검은 말을 타고 자기 머리를 팔에 안고 다닌다. 이름을 부르면 그 사람이 곧 죽는다고 한다.' });
  mm('vampire', '뱀파이어', 18, 240, 28, 12, 14, 150, 120, { family: '언데드', habitat: ['ruins', 'fortress'], time: '밤', group: '홀로', weak: ['빛', '은'], art: 'demon', rank: '우두머리', moves: [{ n: '피를 빤다', t: 'drain', m: 1.3 }, MG('눈을 본다', 1.1), A('박쥐로 변한다', .8)], drops: [['ghostwater', 2, 50]], desc: '밤에만 강하다. 은과 빛을 두려워한다.' });
  mm('vampspawn', '뱀파이어 하수인', 10, 100, 16, 5, 12, 54, 24, { family: '언데드', habitat: ['ruins'], time: '밤', group: '무리', weak: ['빛', '은'], art: 'human', moves: [A('물어뜯기', 1.2)], drops: [['ghostwater', 1, 30]], desc: '주인의 피를 받은 자. 명령에 묶여 있다.' });
  mm('mummy', '미라', 13, 160, 19, 10, 3, 76, 44, { family: '언데드', habitat: ['tomb'], time: '밤', group: '홀로', weak: ['불', '빛'], art: 'human', moves: [A('붕대 휘두르기', 1.2), P('저주')], drops: [['cloth', 2, 50]], desc: '저주받은 시체. 붕대에 불이 붙으면 약해진다.' });
  mm('fleshgolem', '살점 골렘', 16, 260, 24, 12, 3, 100, 60, { family: '언데드', habitat: ['tomb'], time: '밤', group: '홀로', weak: ['불'], art: 'golem', moves: [H('살덩이 주먹', 1.7), P('썩은 냄새')], drops: [['boneash', 2, 50]], desc: '시체를 이어 붙였다. 이음매가 약하다.' });
  /* 용·마수 */
  mm('hydra', '히드라', 20, 340, 30, 13, 6, 200, 160, { family: '용', habitat: ['swamp'], time: '낮', group: '홀로', weak: ['불'], art: 'dragon', rank: '우두머리', heads: 3, moves: [A('머리 셋이 문다', .9), H('꼬리 휘두르기', 1.5), P('독 숨결')], drops: [['snakeskin', 3, 60], ['flesh', 2, 50]], desc: '머리를 하나 베면 둘이 난다. 불로 지져야 한다.' });
  mm('wyvern', '와이번', 15, 190, 24, 9, 15, 100, 60, { family: '용', habitat: ['peaks'], time: '낮', group: '쌍', weak: ['바람'], art: 'dragon', moves: [A('꼬리 독침', 1.2), B('불 숨결', 1.3)], drops: [['snakeskin', 2, 60], ['feather', 1, 30]], desc: '날개 달린 뱀. 꼬리에 독이 있다.' });
  mm('chimera', '키메라', 17, 250, 27, 11, 10, 130, 80, { family: '마수', habitat: ['canyon'], time: '밤', group: '홀로', weak: ['번개'], art: 'dragon', heads: 3, moves: [A('사자 머리', 1.4), B('염소 불', 1.2), A('뱀 꼬리', 1.1)], drops: [['thickleather', 2, 60], ['horn', 1, 40]], desc: '사자와 염소와 뱀이 한 몸에 있다.' });
  mm('griffin', '그리핀', 14, 180, 22, 8, 17, 90, 55, { family: '마수', habitat: ['peaks'], time: '낮', group: '쌍', weak: ['바람'], art: 'bird', moves: [A('발톱 낚아채기', 1.4), A('날개 치기', 1.0)], drops: [['feather', 3, 70]], desc: '사자 몸에 독수리 날개. 새끼를 지키면 사나워진다.' });
  mm('manticore', '만티코어', 16, 210, 25, 9, 12, 110, 66, { family: '마수', habitat: ['canyon'], time: '밤', group: '홀로', weak: ['은'], art: 'demon', moves: [A('가시 꼬리', 1.5), P('독 가시')], drops: [['bone', 2, 50], ['viperleaf', 1, 30]], desc: '사람 얼굴에 사자 몸. 꼬리 가시를 쏜다.' });
  mm('basilisk', '바실리스크', 18, 200, 24, 12, 8, 120, 74, { family: '마수', habitat: ['ruins'], time: '밤', group: '홀로', weak: ['은', '소리'], art: 'lizard', moves: [A('눈을 마주친다', 1.3), P('독 숨')], drops: [['snakeskin', 2, 60]], desc: '눈을 마주치면 몸이 굳는다. 은과 소리에 약하다.' });
  mm('salamander', '불도마뱀', 12, 140, 20, 8, 9, 70, 38, { family: '마수', habitat: ['canyon'], time: '낮', group: '무리', weak: ['얼음'], art: 'lizard', moves: [B('불 숨결', 1.4), A('꼬리 휘두르기', 1.1)], drops: [['coal', 2, 50]], desc: '불 속에 산다. 물을 두려워한다.' });
  mm('icewolf', '서리 늑대', 10, 100, 17, 6, 14, 56, 28, { family: '야수', habitat: ['peaks'], time: '밤', group: '무리', weak: ['불'], art: 'wolf', moves: [F('얼음 이빨', 1.3), A('무리로 물기', 1.0)], drops: [['fur', 2, 60]], desc: '눈 속에서 흰 몸을 숨긴다.' });
  mm('roc', '큰 새', 16, 220, 26, 9, 18, 120, 70, { family: '야수', habitat: ['peaks', 'coast'], time: '낮', group: '쌍', weak: ['번개'], art: 'bird', moves: [H('발톱 낚아채기', 1.6), A('날개 바람', 1.0)], drops: [['feather', 4, 80]], desc: '코끼리도 들어 올린다는 새.' });
  mm('giantserpent', '큰 뱀', 13, 170, 22, 8, 11, 80, 44, { family: '야수', habitat: ['swamp', 'forest'], time: '낮', group: '홀로', weak: ['얼음'], art: 'snake', moves: [A('몸을 감는다', 1.4), P('독니')], drops: [['snakeskin', 2, 60]], desc: '몸으로 감아 숨을 막는다.' });
  mm('rockgolem', '바위 골렘', 15, 240, 22, 16, 3, 96, 50, { family: '마수', habitat: ['canyon', 'ruins'], time: '낮', group: '홀로', weak: ['번개'], art: 'golem', moves: [H('돌 주먹', 1.6), D('돌갑옷')], drops: [['stone', 3, 80], ['crystal', 1, 30]], desc: '돌이 스스로 일어났다. 느리지만 단단하다.' });
  mm('necromancer', '강령술사', 16, 150, 22, 8, 8, 110, 90, { family: '인간', habitat: ['tomb'], time: '밤', group: '무리', weak: ['빛'], art: 'wizard', moves: [MG('죽음의 화살', 1.3), { n: '해골 부르기', t: 'summon', m: 0 }, MG('핏값 저주', 1.1)], drops: [['ghostwater', 2, 60], ['bone', 2, 40]], desc: '시체를 모아 부린다. 죽이면 부리던 것이 흩어진다.' });
  mm('wight', '무덤 지기', 11, 120, 18, 8, 7, 60, 30, { family: '언데드', habitat: ['tomb'], time: '밤', group: '홀로', weak: ['빛', '은'], art: 'skeleton', moves: [A('낡은 창', 1.2), F('한기')], drops: [['bone', 2, 50]], desc: '무덤을 지키다 죽은 자. 자기 자리를 지킨다.' });

  /* 같은 종이라도 개체차 */
  var VAR = [
    { id: 'big', name: '큰', mult: { hp: 1.35, atk: 1.2 }, desc: '몸집이 크다' },
    { id: 'sly', name: '약은', mult: { hp: .85, agi: 1.3 }, desc: '눈치가 빠르다' },
    { id: 'scar', name: '흉터 있는', mult: { atk: 1.15, def: .9 }, desc: '싸움을 많이 했다' },
    { id: 'genius', name: '노련한', mult: { atk: 1.1, def: 1.1, hp: 1.1 }, desc: '전투를 읽는다' },
    { id: 'timid', name: '겁 많은', mult: { hp: .8, agi: 1.2 }, desc: '도망칠 곳을 본다' },
    { id: 'mother', name: '새끼를 거느린', alt: { '인간': '패거리를 거느린', '언데드': '시체를 거느린' }, mult: { hp: 1.2, atk: 1.1 }, desc: '새끼를 지킨다' }
  ];
  /* v70: 전장 정보 띠에서 '겁 많은 꿩'처럼 개체차 이름을 보여 주려고 내보낸다 */
  window.VARIANT_NAME = {};
  VAR.forEach(function (v) { window.VARIANT_NAME[v.id] = v.name; });
  window.applyMonsterVariant = function (foe) {
    if (!foe || foe.variant) return foe;
    if (window.applyMonsterVariant.done && foe.variant) return foe;
    if (!chance(.35)) { foe.variant = null; return foe; }
    var v = pick(VAR);
    foe.variant = v.id;
    /* v55: 변이 이름을 붙이기 전의 이름을 남긴다 — 차례 막대처럼 좁은 자리에서는
       이 이름을 쓴다(붙은 이름은 전장 이름표·기록에 그대로 남는다) */
    if (!foe.baseName) foe.baseName = foe.name;
    var vn = (v.alt && v.alt[foe.family]) || (v.alt && v.alt['*']) || v.name;
    foe.name = vn + ' ' + foe.name;
    foe.maxHp = Math.round(foe.maxHp * (v.mult.hp || 1));
    foe.hp = foe.maxHp;
    foe.atk = Math.round(foe.atk * (v.mult.atk || 1));
    foe.def = Math.round(foe.def * (v.mult.def || 1));
    foe.agi = Math.round(foe.agi * (v.mult.agi || 1));
    foe.variantDesc = v.desc;
    if (v.id === 'timid') foe.timid = 1;
    if (v.id === 'mother') foe.protect = 1;
    return foe;
  };
  var oldStart = window.startBattle;
  window.startBattle = function (id, opt) {
    oldStart(id, opt);
    if (UI.battle && UI.battle.foe) {
      applyMonsterVariant(UI.battle.foe);
      var f = UI.battle.foe;
      if (f.weak) f.elemWeak = f.weak;
      if (f.heads) UI.battle.heads = f.heads;
    }
  };
  /* 두 머리: 머리 하나를 무력화하면 행동이 바뀐다 */
  window.headStrike = function () {
    var B = UI.battle; if (!B || B.done || !B.foe.heads) return { ok: false, msg: '머리가 여럿인 상대가 아니다' };
    var e = eff();
    var d = Math.max(4, Math.round((e.atk * 1.1 - B.foe.def * .3) * (0.8 + Math.random() * .4)));
    hurtFoe(d);
    B.headHp = (B.headHp || 30) - d;
    if (B.headHp <= 0 && B.heads > 1) {
      B.heads--;
      B.foe.heads = B.heads;
      B.headHp = 30;
      B.foe.atk = Math.round(B.foe.atk * .7);
      B.foe.agi = Math.round(B.foe.agi * .8);
      B.foe.moves = [ATK('휘청이며 내려치기', 1.1), { n: '머리가 남은 쪽만 노린다', t: 'atk', m: .9 }];
      pushLog('머리 하나가 축 늘어졌다. 몸이 휘청이고 공격이 거칠어졌다.', 'me');
    } else {
      pushLog('머리를 노렸다! ' + d + ' 피해', 'me');
    }
    if (B.foe.hp <= 0) { winBattle(); return { ok: true, down: true }; }
    turnEnd();
    return { ok: true, d: d, heads: B.heads };
  };
  ACT.headStrike = function () { var r = headStrike(); if (!r.ok) toast(r.msg); render(); };
  /* 약점: 은·성수·소리·빛 */
  window.useWeakness = function (kind) {
    var B = UI.battle; if (!B || B.done) return { ok: false, msg: '전투 중이 아니다' };
    var f = B.foe, w = f.elemWeak || [];
    var names = { '은': ['silver', '은'], '성수': ['holywater', '성수'], '소리': ['bell', '방울'], '불': ['torch', '횃불'], '빛': ['candle', '초'] };
    var pair = names[kind] || [];
    if (kind === '은') {
      var hasSilver = false;
      for (var id in G.bag) { if (ITEMS[id] && ITEMS[id].name && ITEMS[id].name.indexOf('은') >= 0) hasSilver = true; }
      if (!hasSilver && !hasItem(pair[0], 1)) return { ok: false, msg: '은으로 된 것이 없다' };
    } else if (pair[0] && !hasItem(pair[0], 1)) return { ok: false, msg: ITEMS[pair[0]] ? ITEMS[pair[0]].name + '이(가) 없다' : '그런 것이 없다' };
    if (w.indexOf(kind) < 0) { pushLog(f.name + '은(는) ' + kind + '에 별로 흔들리지 않는다.', 'sys'); turnEnd(); return { ok: true, weak: false }; }
    var d = Math.round(f.maxHp * .18) + 10;
    hurtFoe(d);
    pushLog(kind + '에 닿자 ' + f.name + '이(가) 움찔 물러섰다! ' + d + ' 피해', 'me');
    if (f.family === '언데드') { B.foeStatus.freeze = 1; pushLog('언데드의 몸이 굳었다.', 'sys'); }
    if (B.foe.hp <= 0) { winBattle(); return { ok: true, weak: true, d: d }; }
    turnEnd();
    return { ok: true, weak: true, d: d };
  };
  ACT.weakA = function (k) { var r = useWeakness(k); if (!r.ok) toast(r.msg); render(); };
  /* 듀라한: 이름을 부르면 죽음 표식 */
  window.dullahanEncounter = function () {
    if (!G.mark) G.mark = {};
    var d = 3 + rnd(5);
    G.mark.death = { day: G.day + d, by: '듀라한', cured: 0 };
    return { ok: true, days: d, msg: '듀라한이 나를 가리키며 이름을 불렀다 · ' + d + '일 안에 죽음이 온다' };
  };
  window.cureDeathMark = function (how) {
    if (!G.mark || !G.mark.death) return { ok: false, msg: '죽음 표식이 없다' };
    var p = { '성수': .75, '사제': .8, '은': .55, '제물': .65 }[how] || .5;
    if (G.mark.death.cured) return { ok: false, msg: '이미 풀었다' };
    if (chance(p)) { G.mark.death.cured = 1; return { ok: true, msg: '죽음 표식이 풀렸다' }; }
    G.mark.death.day = Math.max(G.day + 1, G.mark.death.day - 1);
    return { ok: false, msg: '풀지 못했다 · 남은 날이 줄었다' };
  };
  window.deathMarkCheck = function () {
    if (G.mark && G.mark.death && !G.mark.death.cured && G.day >= G.mark.death.day) {
      G.hp = Math.max(1, Math.round(G.hp * .15));
      G.mark.death = null;
      return { hit: true, msg: '죽음이 왔다 · 정신을 차려 보니 거의 죽어 있었다' };
    }
    return { hit: false };
  };
  /* 강령술: 대가와 역습 */
  window.necromancyInit = function () {
    if (!G.necro) G.necro = { corpses: 0, raised: 0, failed: 0, wanted: 0, madness: 0, minions: [] };
    return G.necro;
  };
  window.gatherCorpse = function () {
    var N = necromancyInit();
    if (G.place !== 'tomb' && G.place !== 'ruins' && G.place !== 'swamp') return { ok: false, msg: '시체를 찾을 곳이 아니다' };
    advance(2);
    if (chance(.6)) { N.corpses++; return { ok: true, msg: '시체 하나를 거두었다' }; }
    return { ok: false, msg: '쓸 만한 시체가 없다' };
  };
  window.raiseDead = function () {
    var N = necromancyInit();
    if (N.corpses <= 0) return { ok: false, msg: '시체가 없다' };
    N.corpses--;
    var risk = 0.25 + N.raised * .02 - (G.magic && G.magic.skill && G.magic.skill['죽음'] ? G.magic.skill['죽음'] * .03 : 0);
    if (chance(risk)) {
      N.failed++; N.madness = clamp(N.madness + 1, 0, 5);
      G.hp = Math.max(1, G.hp - Math.round(hpMax() * .2));
      return { ok: false, backlash: true, msg: '소환한 것이 통제를 벗어나 나를 덮쳤다 · 체력이 크게 줄었다' };
    }
    N.raised++;
    if (!N.minions) N.minions = [];
    N.minions.push({ id: 's' + N.raised, name: '부른 해골 ' + N.raised, hp: 30 });
    if (!G.magic) G.magic = { known: {} };
    if (!G.magic.known) G.magic.known = {};
    return { ok: true, msg: N.minions[N.minions.length - 1].name + '이(가) 일어났다' };
  };
  window.necromancyCaught = function () {
    var N = necromancyInit();
    N.wanted = 1;
    return { ok: true, msg: '강령술이 발각되었다 · 신전과 왕국이 나를 찾는다' };
  };
  window.monsterFacts = function () {
    var fam = {};
    Object.keys(MON).forEach(function (id) { var f = MON[id].family || '기타'; fam[f] = (fam[f] || 0) + 1; });
    return { total: Object.keys(MON).length, families: fam, added: M2.length, variants: VAR.length };
  };
})();

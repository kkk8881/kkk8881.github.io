/* 시험용 확장 자료: 새 지역 1곳 · 인물 3명 · 장면 5개 */
(function(){
  if(!window.REG || REG['mistcape']) return;
  REG['mistcape'] = { id:'mistcape', name:'안개 곶', sub:'지도에 없던 곳', lv:12, art:'coast', mobs:['siren','pirate'], hunts:['duck'], wild:['hawk'], gathers:{herb:[['herb',60],['moonflower',40]]}, nightGathers:{}, shop:['potion','salt'], inn:22, kitchen:1, forge:0, fish:['mackerel'], desc:'지도에 없던 곶. 안개가 걷히면 길이 보인다.' };
  if(window.G) G.flags['rg_mistcape']=1;
  SPEAKERS['곶지기']=1; SPEAKERS['안개손']=1; SPEAKERS['나그네']=1;
  S('mc_01','mistcape','안개 곶',`안개가 걷히자 곶이 나타났다.\n곶지기: 여긴 지도에 없던 곳이오.\n나: 누가 지도를 만들었지.\n곶지기: 잊힌 자들이오.`);
  S('mc_02','mistcape','곶지기의 말',`곶지기: 이 곶에는 이름이 없었소.\n안개손: 이름을 붙이면 길이 생겨.\n나: 그럼 내가 붙이지.`);
  S('mc_03','mistcape','안개손',`안개손이 손을 내밀었다.\n안개손: 값을 치러야 해.\n나: 무엇으로.\n안개손: 기억 하나.`);
  S('mc_04','mistcape','나그네',`나그네: 나도 이 곶을 찾고 있었어.\n나: 왜.\n나그네: 잃어버린 배가 여기 닿았대.`);
  S('mc_05','mistcape','곶의 등불',`곶 끝에 등불이 켜졌다.\n곶지기: 이제 이 곶은 지도에 남을 거요.\n나: 이름은 내가 붙였으니 내가 책임지지.`);
})();

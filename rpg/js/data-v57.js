/* ── v57: 전장 변수(날씨·밤낮) · 병장기 전술 · 채집물 실좌표 ──
   ① ENV: 들판의 날씨(G.weather)와 때(밤낮)가 전장에 이어져 실제 전술 효과를 낸다.
      불·번개·물의 위력, 원거리 사거리, 발놀림, 적의 사격이 날씨와 때에 따라 달라진다.
   ② TIME: 새벽·낮·해질녘·밤 — 밤에는 원거리 사거리가 줄고 은신이 유리하다.
   ③ WEAPON: 방패 벽(피해 경감) · 창 계열의 다가오는 적 견제 반격.
   ④ FIELD: 들판(112m)×지도(360×330) 좌표를 맞추는 값 — 지도 채집물 자리표가
      상징이 아니라 **들판에 실제로 선 채집물 자리**를 가리키게 한다.

   수치는 모두 '몇 %'로 적어 두어 검사가 그대로 확인할 수 있게 했다. */
window.V57D = {
  /* ══ 1. 날씨 — 전장 효과 ═══════════════════════════════════
     fire  불·화상 계열 위력 배수 (적·나 모두)
     bolt  번개 계열, water 물 계열, burn 화상 지속 피해
     rng   내 원거리 사거리에 더하는 칸
     move  한 수에 걷는 칸에 더하는 값
     heroRanged  내가 쏠 때 피해 배수 (시위가 젖는다·화살이 흔들린다)
     foeRanged   적이 쏠 때 피해 배수 (은신·안개로 덜 보인다)
     line  전장 위에 띄우는 짧은 한국어 안내 */
  ENV: {
    '맑음': { k: 'clear', n: '맑음', line: '맑음 · 별다른 영향 없다',
      fire: 1, bolt: 1, water: 1, burn: 1, rng: 0, move: 0, heroRanged: 1, foeRanged: 1 },
    '흐림': { k: 'cloud', n: '흐림', line: '흐림 · 불 −10%',
      fire: .9, bolt: 1, water: 1, burn: .9, rng: 0, move: 0, heroRanged: 1, foeRanged: 1 },
    '비': { k: 'rain', n: '비', line: '비 · 불 −30% · 번개 +25%',
      fire: .7, bolt: 1.25, water: 1.15, burn: .55, rng: 0, move: 0, heroRanged: .96, foeRanged: 1,
      tip: '젖은 것에는 불이 붙지 않는다' },
    '눈': { k: 'snow', n: '눈', line: '눈 · 이동 −1칸 · 사격 −7%',
      fire: .85, bolt: 1, water: .95, burn: .8, rng: 0, move: -1, heroRanged: .93, foeRanged: .93,
      tip: '발이 미끄러워 한 걸음이 짧다' },
    '안개': { k: 'fog', n: '안개', line: '안개 · 원거리 −1칸 · 적 사격 −15%',
      fire: 1, bolt: 1, water: 1, burn: 1, rng: -1, move: 0, heroRanged: .93, foeRanged: .85,
      tip: '서로 잘 보이지 않는다' },
    '바람': { k: 'wind', n: '바람', line: '바람 · 불 +15% · 사격 −8%',
      fire: 1.15, bolt: 1, water: 1, burn: 1.15, rng: 0, move: 0, heroRanged: .92, foeRanged: .92,
      tip: '화살이 바람에 밀린다' }
  },

  /* ══ 2. 때 — 새벽·낮·해질녘·밤 ═════════════════════════════ */
  TIME: {
    dawn: { n: '새벽', line: '새벽 · 사격 −7%', rng: 0, heroRanged: .93, foeRanged: .93 },
    day: { n: '낮', line: '낮 · 별다른 영향 없다', rng: 0, heroRanged: 1, foeRanged: 1 },
    dusk: { n: '해질녘', line: '해질녘 · 사격 −7%', rng: 0, heroRanged: .93, foeRanged: .93 },
    night: { n: '밤', line: '밤 · 원거리 −1칸 · 적 사격 −20%', rng: -1, heroRanged: .96, foeRanged: .8,
      tip: '어둠이 내 몸을 가려 준다' }
  },

  /* 땅속·실내 — 날씨는 닿지 않고 어둠만 남는다 */
  UNDER: { tomb: 1, temple: 1, tower: 1, ruins: 1, dungeon: 1, cave: 1, under: 1, ucity: 1, mine: 1 },

  /* ══ 3. 병장기 전술 ════════════════════════════════════════
     SHIELD: 방패를 든 내가 동료와 나란히 서면 방패 벽 — 받는 피해를 덜어 낸다
     SPEAR : 창 계열을 들면 다가오는 적을 한 번 견제한다(한 수에 한 번) */
  SHIELD: { cut: .18, wallChip: '방패 벽 −18%', line: '방패 벽을 세웠다 · 적의 칼을 방패로 받아 냈다' },
  SPEAR: {
    cats: ['창', '갈래창', '할버드', '도리깨'],
    power: .55,                     /* 견제 반격의 위력 (제 공격의 55%) */
    line: '창을 내질러 다가오는 적을 견제했다',
    chip: '창 견제 준비'
  },

  /* ══ 3-1. 새 그림에 맞춘 키 보정 ═══════════════════════════
     새 붓그림은 밑동 흙·받침까지 함께 그려져 예전(그림이 화면을 꽉 채우던 때)보다
     '물건'이 작게 보인다. 물건이 차지하는 비율만큼 키를 조금씩 올려, 폰에서도
     이름표 없이 알아보게 한다(그림 자체는 손대지 않는다). */
  PROPFIX: {
    tomb: { tombslab: 1.15 },
    ruins: { runeshard: 1.08 },
    fortress: { ironheap: 1.02 },
    temple: { lightstone: .98 },
    hell: { sulfur: 1.02 },
    domain: { wheat: .96 }
  },

  /* ══ 4. 들판 ↔ 지도 좌표 ══════════════════════════════════
     들판은 112m × 112m, 지도는 360 × 330. huntfield 가 지도 좌표를
     (x/360*W, (330-y)/330*H) 로 들판에 옮기므로 그 역을 쓴다. */
  FIELD: {
    W: 112, H: 112, mapW: 360, mapH: 330,
    wood: [0.78, 0.34],   /* huntfield 가 벌목터를 세우는 들판 자리 (W·H 비율) */
    fish: [0.78, 0.22]    /* 어장이 서는 물가 자리 */
  }
};

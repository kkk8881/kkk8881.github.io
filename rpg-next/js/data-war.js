/* ── 전쟁 형태 12가지와 형태별 기술 ───────────────── */
(function () {
  var F = {};
  function wf(id, name, desc, atk, def, allow, deny) { F[id] = { id: id, name: name, desc: desc, atk: atk, def: def, allow: allow, deny: deny }; }
  wf('field', '야전', '평평한 들에서 맞붙는다. 정면 승부에 강하다.', 1.1, 1, ['power', 'hits', 'pierce'], ['shield']);
  wf('siege', '공성전', '성을 오르고 문을 부순다. 공격 기술이 필요하다.', 1.2, .85, ['power', 'pierce', 'hits'], ['heal']);
  wf('defense', '수비전', '성을 지킨다. 버티는 기술이 강하다.', .85, 1.35, ['shield', 'heal', 'cure'], ['pierce']);
  wf('naval', '해전', '배 위에서 싸운다. 발이 흔들린다.', 1, 1, ['power', 'freeze', 'hits'], []);
  wf('raid', '기습', '갑자기 덮친다. 첫 공격이 강하다.', 1.25, .9, ['pierce', 'hits', 'freeze'], ['shield']);
  wf('ambush', '매복', '숨어 있다가 친다. 적이 놀란다.', 1.2, .95, ['pierce', 'freeze', 'hits'], ['heal']);
  wf('trench', '진지전', '참호를 파고 버틴다. 오래 끌수록 유리하다.', .9, 1.3, ['shield', 'power'], ['pierce']);
  wf('retreat', '후퇴전', '물러나며 친다. 발이 빨라야 한다.', .95, 1.1, ['hits', 'freeze', 'heal'], ['shield']);
  wf('mountain', '산악전', '험한 산길. 높은 곳을 잡아야 한다.', 1.15, 1.05, ['power', 'hits'], ['shield']);
  wf('snow', '설원전', '눈과 추위. 오래 싸우기 어렵다.', 1.05, 1, ['power', 'freeze'], ['heal']);
  wf('street', '시가전', '좁은 골목. 활과 비술이 약하다.', 1.1, 1.05, ['pierce', 'hits'], ['freeze']);
  wf('encircle', '포위전', '사방을 막고 조인다. 도망칠 곳이 없다.', 1.15, 1.1, ['power', 'shield'], ['heal']);
  window.WARFORMS = F;
  window.warFormOf = function (b) {
    if (!b) return 'field';
    if (b.mode === 'naval') return 'naval';
    if (b.back === 'city' || b.siege) return 'siege';
    if (b.floor) return 'trench';
    var p = REG[G.place] || {};
    if (G.place === 'peaks') return 'snow';
    if (G.place === 'canyon' || G.place === 'ruins') return 'mountain';
    if (G.place === 'capital' || G.place === 'port') return 'street';
    if (G.place === 'fortress') return 'encircle';
    if (b.mode === 'hunt') return 'ambush';
    if (b.boss) return 'field';
    return 'field';
  };
  /* 기술별 형태 제한 */
  var DENY = {
    'spark': ['snow'], 'heal': ['siege', 'snow', 'ambush'], 'frost': ['street'], 'wind': ['trench'],
    'shield': ['siege', 'raid'], 'bolt': ['defense'], 'purify': ['siege'], 'ember': ['naval']
  };
  window.skillInForm = function (sid, form) {
    var d = DENY[sid];
    if (d && d.indexOf(form) >= 0) return false;
    var f = WARFORMS[form];
    /* 직업 기술은 대부분 형태를 가리지 않는다. 형태별 금지 기술만 막는다. */
    return true;
  };
  window.skillLockReason = function (sid, form) {
    return WARFORMS[form].name + '에서는 쓸 수 없다';
  };
  window.formBonus = function (form, kind) { var f = WARFORMS[form] || WARFORMS.field; return kind === 'atk' ? f.atk : f.def; };
  ACT.pickWarForm = function (form) {
    if (!UI.battle) { toast('전투 중에만 고를 수 있다'); return; }
    UI.battle.form = form;
    toast('전쟁 형태 · ' + WARFORMS[form].name);
    render();
  };
})();

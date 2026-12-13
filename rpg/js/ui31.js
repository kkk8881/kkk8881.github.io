/* ── 화면 정리(v31): 아래 목록을 한눈에 ──────────────────────────
   들판·마을 화면 아래로 길게 늘어지던 목록을 세 줄까지만 보이고
   「더 보기」로 펼치게 한다. 같은 내용을 두 번 알리는 줄은 줄인다. */
(function () {
  'use strict';
  var FOLD = 3;
  function foldSection(sec) {
    var rows = [];
    var n = sec.nextElementSibling;
    while (n && !n.classList.contains('isosec') && !n.classList.contains('isobtns') && !n.classList.contains('isobars')) {
      if (n.classList.contains('isorow')) rows.push(n);
      n = n.nextElementSibling;
    }
    if (rows.length <= FOLD || sec.getAttribute('data-fold')) return;
    sec.setAttribute('data-fold', '1');
    var hidden = rows.slice(FOLD);
    hidden.forEach(function (r) { r.classList.add('v31hide'); });
    var btn = document.createElement('button');
    btn.className = 'v31more';
    btn.type = 'button';
    btn.innerHTML = '나머지 ' + hidden.length + '곳 더 보기';
    btn.onclick = function () {
      var on = btn.getAttribute('data-on') === '1';
      hidden.forEach(function (r) { r.classList.toggle('v31hide', on); });
      btn.setAttribute('data-on', on ? '0' : '1');
      btn.innerHTML = on ? '나머지 ' + hidden.length + '곳 더 보기' : '접기';
    };
    rows[FOLD - 1].insertAdjacentElement('afterend', btn);
  }
  function tidy() {
    var sides = document.querySelectorAll('.isoside');
    Array.prototype.forEach.call(sides, function (side) {
      if (side.getAttribute('data-v31')) return;
      side.setAttribute('data-v31', '1');
      /* 할 일(단추·몸 상태)을 맨 위로 올려 스크롤 없이 보이게 한다 */
      try {
        var sh = side.querySelector('.isosh');
        var btns = side.querySelector('.isobtns');
        var bars = side.querySelector('.isobars');
        var anchor = sh;
        if (bars && anchor) {
          var bsec = bars.previousElementSibling;
          if (bsec && bsec.classList && bsec.classList.contains('isosec')) { anchor.insertAdjacentElement('afterend', bsec); anchor = bsec; }
          anchor.insertAdjacentElement('afterend', bars); anchor = bars;
        }
        if (btns && anchor) { anchor.insertAdjacentElement('afterend', btns); }
      } catch (e) { }
      Array.prototype.forEach.call(side.querySelectorAll('.isosec'), function (sec) {
        try { foldSection(sec); } catch (e) { }
      });
      /* 단추가 겹쳐 길어지면 두 줄로 접는다 */
      Array.prototype.forEach.call(side.querySelectorAll('.isobtns .grid2'), function (g) {
        if (g.children.length > 2) g.classList.add('v31wide');
      });
    });
  }
  if (window.render) {
    var _r = window.render;
    window.render = function () {
      var out = _r.apply(this, arguments);
      try { setTimeout(tidy, 0); } catch (e) { }
      return out;
    };
    window.render.__v31 = 1;
  }
  window.UI31 = { tidy: tidy, fold: FOLD };
})();

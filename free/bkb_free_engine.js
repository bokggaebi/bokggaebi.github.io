/* 복깨비 로더 — ① 첫 화면이면 글자 메뉴탭을 바로 숨김 ② 아이콘 메뉴(bkb_icon.js)는 휴대폰 저장본으로 빠르게 ③ 본체(bkb_free_core.js)는 1분 단위로 새로 받음 */
(function () {
  if (window.__bkbFreeLoader) return; window.__bkbFreeLoader = 1;
  var h = document.head || document.documentElement, d = document.documentElement;
  if (location.pathname === '/') {
    d.classList.add('bkb-icon');
    var st = document.createElement('style'); st.id = 'bkb-hide-nav';
    st.textContent = 'html.bkb-icon div.sticky.top-0>nav{display:none!important}'; h.appendChild(st);
  }
  var ic = document.createElement('script');
  ic.src = 'https://bokggaebi.github.io/free/bkb_icon.js?v=1';
  ic.onerror = function () { d.classList.remove('bkb-icon'); };
  h.appendChild(ic);
  var s = document.createElement('script');
  s.src = 'https://bokggaebi.github.io/free/bkb_free_core.js?t=' + Math.floor(Date.now() / 60000);
  s.async = true; h.appendChild(s);
})();

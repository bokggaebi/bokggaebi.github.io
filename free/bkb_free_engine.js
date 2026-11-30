/* 복깨비 무료사주 로더 — 본체(bkb_free_core.js)를 1분 단위로 새로 받아 와서, 고친 내용이 바로 반영되게 함 */
(function () {
  if (window.__bkbFreeLoader) return; window.__bkbFreeLoader = 1;
  var s = document.createElement('script');
  s.src = 'https://bokggaebi.github.io/free/bkb_free_core.js?t=' + Math.floor(Date.now() / 60000);
  s.async = true;
  (document.head || document.documentElement).appendChild(s);
})();

/* 복깨비 무료사주 연결기 (GTM → 로더 → 이 파일)
 * 무료사주는 이제 별도 사이트(NEW)에서 돌아감.
 * 타이탄의 무료 상품 페이지·카드로 들어오면 새 사이트로 바로 보냄. 타이탄 상품·카드는 지우지 않음.
 */
(function () {
  if (window.__bkbFreeEngine) return; window.__bkbFreeEngine = 1;
  var NEW = 'https://bkb-free.slpluson.workers.dev';
  var MAP = {
    'cmwzrrm9n000207jjljpi18x7': '/p/bangjeon',   // 방전사주 (완성)
    'cmwzrv84l000708l2v9gzmqaq': '/', 'cmwzrses8000607jjm8zqmxpl': '/', 'cmwzrsmmx000207jvbg5jsqkr': '/',
    'cmwzrsugd000707jvara54fc1': '/', 'cmwzrtl5g000b07jjub2bgnyt': '/', 'cmwzrtszs000g07jjw92t6k33': '/',
    'cmwzru0uh000308l2h6fv6aiw': '/', 'cmwzru8oc000l07jjvypfhxx7': '/', 'cmwzrugif000c07jv4gu7d9as': '/'
  };
  function target(path, search) {
    if (/[?&]bkbfree=today/.test(search || '')) return NEW + '/today';
    var m = /^\/f\/([a-z0-9]+)/.exec(path || '');
    if (m && MAP[m[1]]) return NEW + MAP[m[1]];
    return null;
  }
  function cover() {
    try {
      var c = document.createElement('div');
      c.setAttribute('style', 'position:fixed;inset:0;z-index:2147483647;background:#0b1022');
      (document.body || document.documentElement).appendChild(c);
    } catch (e) {}
  }
  function check() {
    var t = target(location.pathname, location.search);
    if (t) { cover(); location.replace(t); return true; }
    return false;
  }
  if (check()) return;
  // 홈 카드 등에서 무료 상품을 누르면 페이지 이동 전에 바로 새 사이트로
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (er) { return; }
    if (u.host !== location.host) return;
    var t = target(u.pathname, u.search);
    if (!t) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    location.href = t;
  }, true);
  // 화면 전환(주소만 바뀌는 이동)도 감시
  var last = location.pathname + location.search;
  setInterval(function () { var u = location.pathname + location.search; if (u !== last) { last = u; check(); } }, 200);
})();

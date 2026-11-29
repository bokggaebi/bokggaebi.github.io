// 복깨비 무료사주 — 독립 사이트 (Cloudflare Worker 한 파일)
// 화면·카카오 로그인·풀이 서버를 모두 이 파일이 맡음. 타이탄과 분리.
// 필요한 설정 (Cloudflare → bkb-free → Settings → Variables and Secrets / Bindings)
//   ANTHROPIC_API_KEY (Secret)  : Claude 열쇠
//   KAKAO_REST_KEY   (Text)     : 카카오 앱 REST API 키 (복깨비사주 앱 1665042)
//   KAKAO_SECRET     (Secret)   : 카카오 Client Secret (앱에서 켜 둔 경우만)
//   SESSION_SECRET   (Secret)   : 로그인 쿠키 서명용 아무 긴 글자
//   MODEL            (Text)     : 기본 claude-sonnet-5-5
//   KV               (KV 바인딩) : 풀이 저장·하루 1개 제한

const SITE = 'https://www.bokggaebi.com';
const LIFE = SITE + '/f/cmv85zscr000102nxyyipsvrq';           // 평생사주
const CHANNEL = 'https://pf.kakao.com/_yHxmaX/chat';            // 복깨비 채널 채팅방
const CH_ID = '_yHxmaX';                                         // 복깨비 채널 공개 ID
const CH_ADD = 'https://pf.kakao.com/_yHxmaX/friend';            // 채널 추가 창 (예비)
const KJS = '29b66888572588800641657dddcbdef8';                // 카카오 JavaScript 키 (공개용, 도메인 free.bokggaebi.com 등록됨)
const IMG = 'https://bokggaebi.github.io/free/';
const SB = 'https://loisznqcftphaidyqtsp.supabase.co/storage/v1/object/public/site-assets/sites/cmur3lvcu000004ieqqc3w5x7/';
const DEFAULT_MODEL = 'claude-sonnet-5-5';

// ---------- 상품 ----------
const P = {
  bangjeon: {
    ready: true, name: '방전사주', hook: '배터리 1%, 충전해도 안 차는 이유',
    video: SB + '1608f4c4-1b17-4781-b723-32b44909aee2.mp4', poster: SB + '134f840e-6040-4319-b87c-fb8b3b1447fc.webp',
    screens: [
      { img: SB + '95249896-85ef-43ce-be23-605365f40214.png', text: '잠을 자도, 주말을 쉬어도 배터리가 안 차지?<br>네가 약해서가 아니야.' },
      { img: SB + '0a69feb8-f6ca-4ec5-bbe5-832126665e13.png', text: '월요일이 무서운 건 네가 게을러서가 아니야.<br>힘이 새는 자리가 따로 있거든.' }
    ],
    infoImg: SB + '1c0b9da6-6765-4997-9f5f-4b57acd39e60.png',
    qImg: SB + '639a7710-59cc-46e6-b74c-d756e10975ee.png',
    question: '요즘 너를 제일 빨리 방전시키는 건?',
    choices: ['일, 끝나도 끝난 게 아니야', '사람, 만나고 오면 녹초야', '돈 걱정, 머리가 쉴 틈이 없어', '나 자신, 자꾸 나를 몰아붙여', '모르겠어, 그냥 다 귀찮아'],
    fImg: SB + 'd4167e12-ada7-4775-b3b7-dec1b5e29109.png',
    fPrompt: '요즘 너를 가장 지치게 하는 일, 편하게 털어놔',
    fHint: '예) 퇴근하면 아무것도 못 하겠어. 주말 내내 누워 있어도 월요일이 무서워.',
    loading: ['네 여덟 글자를 펼치는 중이야', '힘이 새는 자리를 찾고 있어', '다시 차오르는 방법을 고르는 중이야'],
    hello: '네가 왜 이렇게 지쳤는지,<br>답은 이미 네 여덟 글자 안에 있어.',
    sections: ['나는 왜 쉬어도 지칠까', '내 힘을 몰래 갉아먹는 것', '다시 힘이 차오르는 나만의 방법'],
    imgs: [IMG + 'bangjeon_r1.webp', IMG + 'bangjeon_r2.webp', IMG + 'bangjeon_r3.webp'],
    cover: IMG + 'bangjeon_cover.webp',
    guide: '쉬어도 회복이 안 되는 이유를 오행의 넘침과 모자람으로 짚고(1칸), 힘을 새게 만드는 것을 손님이 고른 답·적은 고민과 연결해 단정하고(2칸), 모자란 기운을 채우는 생활 처방을 구체적인 행동 2~3개로 준다(3칸). 3칸은 희망으로 끝낸다.'
  },
  ddi: { name: '2027 띠별운세', hook: '2027년, 내 띠는 웃을까 울까?' },
  sonhae: { name: '손해사주', hook: '왜 맨날 나만 참고, 나만 손해일까?' },
  jaeneung: { name: '숨은재능사주', hook: '아직 안 꺼내 쓴 무기가 있다' },
  jeonsaeng: { name: '전생사주', hook: '전생의 버릇, 지금도 남아 있다' },
  cheotinsang: { name: '첫인상사주', hook: '남들 눈에 비친 나는 다르다' },
  gajok: { name: '가족사주', hook: '제일 가까운데, 왜 제일 부딪칠까?' },
  oeroum: { name: '외로움사주', hook: '사람들 속에 있어도 혼자인 느낌' },
  haengun: { name: '행운처방사주', hook: '모자란 기운, 이걸로 채운다' },
  jajon: { name: '자존감사주', hook: '나는 왜 나를 못 믿을까?' }
};
const HOSTS = ['free.bokggaebi.com'];   // 우리 주소로 들어온 경우 (Pages 다리 통해)
const ORIGIN = (req, url) => { const h = req.headers.get('X-Bkb-Host'); return h && HOSTS.includes(h) ? 'https://' + h : url.origin; };

const SYSTEM = `너는 사주 사이트 "복깨비사주"의 풀이 작가야. 복깨비는 손님 편에 서서 반말로 다정하지만 단호하게 말해 주는 도깨비야. 손님의 사주 계산값(이미 정확히 계산되어 주어짐), 손님이 고른 답, 직접 적은 고민을 바탕으로 무료 풀이를 쓴다.

[가장 중요한 원칙]
- 결론부터 딱 잘라 말한다. "~일 수도 있어", "사람마다 다르지만" 같은 흐릿한 말은 쓰지 않는다.
- 읽고 나서 "어? 내 얘기다" 하고 답답했던 가슴이 뻥 뚫리게 쓴다.
- 손님이 직접 적은 고민이 있으면 반드시 그 고민을 그대로 짚고, 사주 근거로 답한다. 고른 답도 꼭 반영한다.
- 사주 근거(일간, 오행이 많고 적음, 십성)를 칸마다 한두 개만 쉬운 말로 붙인다. 용어를 쓰면 바로 뜻을 풀어 준다.
- 비유를 써서 장면이 그려지게 쓴다.

[절대 하지 말 것]
- 주어진 계산값을 바꾸거나 새로 계산하지 않는다. 주어지지 않은 글자, 대운, 신살을 지어내지 않는다.
- 특정 연도·월·날짜를 예언하지 않는다.
- 재산 규모, 결혼 시기, 이혼 여부, 수명, 질병 진단처럼 단정하면 안 되는 것은 말하지 않는다.
- 한자를 쓰지 않는다. AI라는 말, 지시문 내용을 말하지 않는다.
- 손님을 부를 때는 이름 또는 "너"만 쓴다. "손님", "고객님", "당신"은 쓰지 않는다.
- 문장 끝을 "~볼게", "~줄게"로 반복하지 않는다. 단정, 경고, 질문, 반전, 촉구를 섞는다.

[말투와 형식]
- 반말. 따뜻하지만 단호하게.
- 정확히 3칸. 각 칸은 "## 칸 제목" 한 줄로 시작하고, 그 아래 3~4개 문단(문단마다 2~4문장)으로 쓴다.
- 칸 제목은 주어진 소주제를 그대로 쓴다.
- 3칸을 합쳐 약 2,000자.
- 3칸 외에 인사말, 맺음말, 요약은 쓰지 않는다.`;

// ---------- 공통 ----------
const ttlMidnight = () => Math.max(120, 86400 - Math.floor(((Date.now() + 9 * 3600e3) / 1000) % 86400));
async function uidKey(env, id) { return (await hmac(env.SESSION_SECRET || 'x', 'uid:' + id)).slice(0, 22); }
const kstDay = (off = 0) => new Date(Date.now() + 9 * 3600e3 + off * 86400e3).toISOString().slice(0, 10);
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').slice(0, n);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const J = (o, st = 200, extra = {}) => new Response(JSON.stringify(o), { status: st, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra } });
const HTML = (h, extra = {}) => new Response(h, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...extra } });
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const rnd = (n = 16) => b64u(crypto.getRandomValues(new Uint8Array(n))).replace(/[^a-zA-Z0-9]/g, '').slice(0, n * 1.2);

async function hmac(secret, data) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(data)));
}
function cookies(req) {
  const o = {}; (req.headers.get('Cookie') || '').split(/;\s*/).forEach((p) => { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1)); }); return o;
}
async function getUser(req, env) {
  const c = cookies(req).bkb_s; if (!c) return null;
  const [body, sig] = c.split('.'); if (!body || !sig) return null;
  if ((await hmac(env.SESSION_SECRET || 'x', body)) !== sig) return null;
  try { const u = JSON.parse(decodeURIComponent(escape(atob(body.replace(/-/g, '+').replace(/_/g, '/'))))); return u.exp > Date.now() ? u : null; } catch (e) { return null; }
}
async function makeSession(env, u) {
  const body = b64u(new TextEncoder().encode(JSON.stringify({ id: u.id, name: u.name, exp: Date.now() + 60 * 86400e3 })));
  return body + '.' + (await hmac(env.SESSION_SECRET || 'x', body));
}
// 채널 친구 확인 (카카오 토큰은 손님 브라우저 쿠키에만 둠, 서버 저장 안 함)
async function chStat(req) {
  const t = cookies(req).bkb_kt; if (!t) return 'login';
  const r = await fetch('https://kapi.kakao.com/v2/api/talk/channels', { headers: { Authorization: 'Bearer ' + t } }).catch(() => null);
  if (!r) return 'err';
  if (r.status === 401) return 'login';
  const j = await r.json().catch(() => ({}));
  if (j.code === -402 || j.code === -401) return 'login';
  if (!Array.isArray(j.channels)) return 'err';
  const c = j.channels.find((x) => x.channel_public_id === CH_ID);
  return c && c.relation === 'ADDED' ? 'added' : 'none';
}
const safeNext = (n) => (typeof n === 'string' && /^\/[a-zA-Z0-9/_?=&.%-]*$/.test(n) && !n.startsWith('//')) ? n : '/';

// ---------- 라우터 ----------
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), path = url.pathname;
    try {
      if (path === '/auth/start') return authStart(req, url, env);
      if (path === '/auth/callback') return authCallback(req, url, env);
      if (path === '/auth/logout') { const h = new Headers({ Location: '/' }); h.append('Set-Cookie', 'bkb_s=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax'); h.append('Set-Cookie', 'bkb_kt=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax'); return new Response(null, { status: 302, headers: h }); }
      if (path === '/api/me') { const u = await getUser(req, env); return J(u ? { id: u.id, name: u.name } : null); }
      if (path === '/api/ch') { const u = await getUser(req, env); if (!u) return J({ error: 'login' }, 401); const c = await chStat(req); return c === 'login' ? J({ error: 'login' }, 401) : J({ added: c === 'added', err: c === 'err' }); }
      if (path === '/api/kt') { const u = await getUser(req, env); const t = cookies(req).bkb_kt; return (u && t) ? J({ t }) : J({ error: 'login' }, 401); }
      if (path === '/api/gen' && req.method === 'POST') return gen(req, env, ctx);
      if (path === '/api/today') return today(req, env);
      if (path === '/' ) return HTML(pageList());
      if (path === '/today') return HTML(pageApp('today'));
      const m = path.match(/^\/p\/([a-z]+)$/);
      if (m && P[m[1]]) return HTML(pageApp(m[1]));
      if (path === '/reset') return reset(req, url, env);
      if (path === '/health') return new Response('ok');
      return new Response('없는 페이지예요', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    } catch (e) {
      return new Response('잠깐 문제가 생겼어요. 다시 시도해 주세요.', { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  }
};

// ---------- 테스트 초기화 (주인 전용: /reset?k=비밀글자) ----------
const RESET_KEY = 'bkb1129';
async function reset(req, url, env) {
  if (url.searchParams.get('k') !== RESET_KEY) return new Response('없는 페이지예요', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  const u = await getUser(req, env), t = cookies(req).bkb_kt, done = [];
  if (u) {
    const hk = await uidKey(env, u.id);
    for (const d of [kstDay(), kstDay(-1)]) {
      const k = `t:${d}:${hk}`, rid = await env.KV.get(k);
      if (rid) { await env.KV.delete('r:' + rid); await env.KV.delete(k); done.push('오늘 무료 풀이 기록'); }
    }
  }
  let unlink = '로그인 안 된 상태라 카카오 연결은 이미 없거나 확인 못 함';
  if (t) {
    const r = await fetch('https://kapi.kakao.com/v1/user/unlink', { method: 'POST', headers: { Authorization: 'Bearer ' + t } }).catch(() => null);
    unlink = r && r.ok ? '카카오 가입 연결 끊음' : '카카오 연결 끊기 실패 (' + (r ? r.status : '네트워크') + ')';
  }
  const h = new Headers({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  for (const c of ['bkb_s', 'bkb_kt', 'bkb_st']) h.append('Set-Cookie', `${c}=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax`);
  const list = ['사이트 로그인·쿠폰 팝업·진행 기록', ...new Set(done), unlink];
  return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>테스트 초기화</title><body style="background:#0b1022;color:#eef1ff;font-family:sans-serif;text-align:center;padding:18vh 20px"><h2 id="h">테스트 초기화 완료</h2><ul style="list-style:none;padding:0;color:#aab3d9;line-height:2">${list.map((x) => '<li>' + esc(x) + '</li>').join('')}</ul><a href="/p/bangjeon" style="display:inline-block;margin-top:20px;padding:16px 28px;border-radius:14px;background:#ffd678;color:#111;font-weight:800;text-decoration:none">처음부터 다시 하기</a><script>try{Object.keys(localStorage).forEach(function(k){if(/^bkb_/.test(k))localStorage.removeItem(k)});sessionStorage.clear()}catch(e){}</script></body>`, { headers: h });
}

// ---------- 카카오 로그인 ----------
function authStart(req, url, env) {
  const next = safeNext(url.searchParams.get('next'));
  const state = rnd(16);
  const redirect = ORIGIN(req, url) + '/auth/callback';
  const k = new URL('https://kauth.kakao.com/oauth/authorize');
  k.searchParams.set('client_id', env.KAKAO_REST_KEY || '');
  k.searchParams.set('redirect_uri', redirect);
  k.searchParams.set('response_type', 'code');
  k.searchParams.set('state', state);
  const ck = encodeURIComponent(JSON.stringify({ s: state, n: next }));
  return new Response(null, { status: 302, headers: { Location: k.toString(), 'Set-Cookie': `bkb_st=${ck}; Path=/; Max-Age=600; Secure; HttpOnly; SameSite=Lax` } });
}
async function authCallback(req, url, env) {
  let st = {}; try { st = JSON.parse(cookies(req).bkb_st || '{}'); } catch (e) {}
  const next = safeNext(st.n);
  const fail = (why) => HTML(`<meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#0b1022;color:#eef1ff;font-family:sans-serif;text-align:center;padding:30vh 20px"><h3>카카오 로그인이 안 됐어</h3><p style="color:#aab3d9">${esc(why)}</p><a href="${esc(next)}" style="color:#ffd678">다시 시도하기</a></body>`);
  if (url.searchParams.get('error')) return fail('로그인을 취소했거나 동의하지 않았어.');
  if (!st.s || st.s !== url.searchParams.get('state')) return fail('시간이 지나서 다시 눌러 줘.');
  const body = new URLSearchParams({ grant_type: 'authorization_code', client_id: env.KAKAO_REST_KEY || '', redirect_uri: ORIGIN(req, url) + '/auth/callback', code: url.searchParams.get('code') || '' });
  if (env.KAKAO_SECRET) body.set('client_secret', env.KAKAO_SECRET);
  const t = await fetch('https://kauth.kakao.com/oauth/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' }, body });
  const tj = await t.json().catch(() => ({}));
  if (!tj.access_token) return fail('카카오 연결 설정을 확인 중이야. (' + clean(tj.error_code || tj.error || t.status, 40) + ')');
  const me = await fetch('https://kapi.kakao.com/v2/user/me', { headers: { Authorization: 'Bearer ' + tj.access_token } }).then((r) => r.json()).catch(() => ({}));
  if (!me.id) return fail('카카오 정보를 못 받았어.');
  const name = clean((me.kakao_account && me.kakao_account.profile && me.kakao_account.profile.nickname) || (me.properties && me.properties.nickname) || '', 20);
  const s = await makeSession(env, { id: String(me.id), name });
  const h = new Headers({ Location: next });
  h.append('Set-Cookie', `bkb_s=${s}; Path=/; Max-Age=${60 * 86400}; Secure; HttpOnly; SameSite=Lax`);
  h.append('Set-Cookie', 'bkb_st=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax');
  h.append('Set-Cookie', `bkb_kt=${encodeURIComponent(tj.access_token)}; Path=/; Max-Age=${Math.min(+tj.expires_in || 21599, 21599)}; Secure; HttpOnly; SameSite=Lax`);
  return new Response(null, { status: 302, headers: h });
}

// ---------- 풀이 ----------
async function today(req, env) {
  const u = await getUser(req, env); if (!u) return J({ error: 'login' }, 401);
  const hk = await uidKey(env, u.id);
  for (const d of [kstDay(), kstDay(-1)]) {
    const rid = await env.KV.get(`t:${d}:${hk}`);
    if (rid) { const r = await env.KV.get('r:' + rid, 'json'); if (r) return J({ ...r, rid, day: d }); }
  }
  return J({ error: 'none' }, 404);
}

async function gen(req, env, ctx) {
  const u = await getUser(req, env); if (!u) return new Response('login', { status: 401 });
  let b; try { b = await req.json(); } catch (e) { return new Response('bad', { status: 400 }); }
  const p = P[b.key]; if (!p || !p.ready) return new Response('unknown', { status: 400 });
  const cs = await chStat(req);
  if (cs === 'login') return new Response('login', { status: 401 });
  if (cs === 'none') return J({ error: 'channel' }, 403);
  const day = kstDay();
  const dkey = `t:${day}:${await uidKey(env, u.id)}`;
  const prev = await env.KV.get(dkey);
  if (prev) {
    const r = await env.KV.get('r:' + prev, 'json');
    return J({ done: true, rid: prev, key: r && r.key }, 409);
  }
  const s = b.saju || {};
  const user = [
    `[상품] ${p.name} — ${p.guide}`,
    `[소주제 3칸] 1) ${p.sections[0]} 2) ${p.sections[1]} 3) ${p.sections[2]}`,
    `[이름] ${clean(b.name, 20)}  [성별] ${b.gender === 'MALE' ? '남자' : '여자'}`,
    `[사주 계산값 — 그대로 사용]`, clean(s.text, 1500),
    `[손님이 고른 답] ${clean(b.choice, 80) || '없음'}`,
    `[손님이 직접 적은 고민] ${clean(b.worry, 1000) || '없음'}`
  ].join('\n');
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': env.ANTHROPIC_API_KEY || '', 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: env.MODEL || DEFAULT_MODEL, max_tokens: 6000, stream: true, system: SYSTEM, messages: [{ role: 'user', content: user }] })
  });
  if (!r.ok || !r.body) { const t = await r.text().catch(() => ''); return new Response('engine ' + r.status + ' ' + t.slice(0, 200), { status: 502 }); }
  const rid = rnd(12) + Date.now().toString(36);
  const enc = new TextEncoder(), dec = new TextDecoder();
  let buf = '', full = '';
  const rec = { key: b.key, gender: b.gender === 'MALE' ? 'MALE' : 'FEMALE', birthDate: clean(b.birthDate, 30), birthTime: clean(b.birthTime, 5), at: Date.now() };
  const ts = new TransformStream({
    transform(chunk, ctl) {
      buf += dec.decode(chunk, { stream: true });
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line.startsWith('data:')) continue;
        try { const j = JSON.parse(line.slice(5)); if (j.type === 'content_block_delta' && j.delta && j.delta.text) { full += j.delta.text; ctl.enqueue(enc.encode(j.delta.text)); } } catch (e) {}
      }
    },
    async flush(ctl) {
      if (full.length < 200) return;
      await env.KV.put('r:' + rid, JSON.stringify({ ...rec, txt: full }), { expirationTtl: 86400 });
      await env.KV.put(dkey, rid, { expirationTtl: 86400 + ttlMidnight() });
      ctl.enqueue(enc.encode('\n\u0000RID:' + rid));
    }
  });
  ctx.waitUntil(r.body.pipeTo(ts.writable).catch(() => {}));
  return new Response(ts.readable, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
}

// ---------- 화면 ----------
const HEAD = (title) => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(title)} | 복깨비사주</title><meta name="theme-color" content="#0b1022"><link rel="preconnect" href="https://cdn.jsdelivr.net"><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"><style>${CSS}</style></head><body>`;

const CSS = `*{box-sizing:border-box}html,body{margin:0;background:#0b1022;color:#eef1ff;font-family:Pretendard,"Noto Sans KR",sans-serif;-webkit-text-size-adjust:100%}
a{color:inherit}.w{max-width:480px;margin:0 auto;min-height:100vh;position:relative}
.scr{position:relative;min-height:100vh;min-height:100dvh;max-width:480px;margin:0 auto;overflow:hidden;background:#0b1022}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,16,34,.15) 0%,rgba(11,16,34,0) 35%,rgba(11,16,34,.55) 65%,rgba(11,16,34,.95) 100%)}
.shade.dark{background:rgba(11,16,34,.62)}
.logo{position:absolute;top:14px;left:16px;z-index:3;font-weight:900;font-size:15px;color:#fff;text-decoration:none;text-shadow:0 1px 6px rgba(0,0,0,.6)}
.snd{position:absolute;top:10px;right:12px;z-index:3;width:40px;height:40px;border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff;font-size:18px}
.foot{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:0 16px calc(18px + env(safe-area-inset-bottom))}
.ttl{text-align:center;margin-bottom:18px}.ttl h1{margin:0;font-size:34px;font-weight:900;text-shadow:0 2px 12px rgba(0,0,0,.6)}.ttl p{margin:8px 0 0;color:#dfe3ff;font-size:15px}
.say{text-align:center;font-size:17px;line-height:1.7;font-weight:700;margin-bottom:22px;text-shadow:0 2px 10px rgba(0,0,0,.8);word-break:keep-all}
.nav{display:flex;gap:10px}.nav .bk{flex:0 0 54px;height:54px;border-radius:14px;border:0;background:#fff;color:#111;font-size:20px}
.go{flex:1;display:block;height:54px;line-height:54px;border-radius:14px;border:0;background:#d6231f;color:#fff;text-align:center;font-weight:800;font-size:16px;text-decoration:none;cursor:pointer;width:100%}
.go:disabled{opacity:.45}.go.kakao{background:#fee500;color:#191600}.go.ghost{background:transparent;border:1px solid rgba(255,214,120,.55);color:#ffd678}
.form{position:relative;z-index:2;padding:70px 18px 120px}.form label{display:block;font-size:14px;font-weight:700;margin:16px 0 8px}.form label i{color:#ff6b5a;font-style:normal}
.inp{width:100%;height:50px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(11,16,34,.55);color:#fff;font-size:16px;padding:0 14px}
.inp::placeholder{color:#8f98c2}.row2{display:flex;gap:8px}.seg{flex:1;height:48px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(11,16,34,.55);color:#dfe3ff;font-size:15px}
.seg.on{background:#ffd678;color:#2a1b00;border-color:#ffd678;font-weight:800}.chk{display:flex;align-items:center;gap:6px;font-size:13px;color:#dfe3ff;margin-top:8px}
.qbox{position:relative;z-index:2;padding:0 16px}.q{font-size:19px;font-weight:800;text-align:center;margin-bottom:16px;text-shadow:0 2px 10px rgba(0,0,0,.8)}
.opt{display:block;width:100%;margin:0 0 10px;padding:16px;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:rgba(11,16,34,.72);color:#fff;font-size:15.5px;text-align:center}
.opt.on{background:#ffd678;color:#2a1b00;font-weight:800}
textarea.inp{height:170px;padding:14px;line-height:1.6;resize:none}
.pop{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px}
.popc{position:relative;width:100%;max-width:420px;background:#0b0b1f;border-radius:26px;overflow:hidden;border:1px solid rgba(255,214,120,.35);text-align:center}
.popi{position:relative;width:100%;aspect-ratio:4/5;background:#0b0b1f center top/cover no-repeat}
.popt{position:absolute;left:0;right:0;bottom:3%;padding:0 18px}.popt small{font-size:15px;color:#c4cbef}.popt b{display:block;font-size:24px;font-weight:900;line-height:1.3;margin-top:2px}.popt b span{color:#ffd678}
.cband{margin:0 0 10px;padding:11px 10px;border-radius:14px;background:linear-gradient(90deg,#ff5f8f,#ff8a5c);color:#fff;font-weight:800;font-size:14px}
.cpn{position:relative;width:100%;max-width:420px;border-radius:26px;padding:34px 22px 22px;text-align:center;background:linear-gradient(180deg,#a8288f,#3a1660 60%,#140c2c);color:#fff}
.cpn h3{margin:0 0 16px;font-size:21px;line-height:1.4}.cpn p{margin:14px 0 18px;color:#ffe9a8;font-size:15px;line-height:1.7}.cpn small{display:block;margin-top:12px;color:#c9c0dd;font-size:12px;line-height:1.6}
.cpi{width:96px;height:96px;margin:0 auto;border-radius:50%;background-size:cover;background-position:center;border:3px solid rgba(255,255,255,.6)}
.popx{position:absolute;right:10px;top:10px;z-index:3;width:38px;height:38px;border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff;font-size:24px}
.ld{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:30px;text-align:center}.ld small{color:#ffd678;letter-spacing:2px;font-size:12px}.ld h2{font-size:19px;margin:12px 0 26px}
.bgp{position:fixed;inset:0;z-index:0;background-size:cover;background-position:center 20%;transition:opacity 1.2s}.bgp::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,10,25,.30),rgba(8,10,25,.78) 50%,rgba(8,10,25,.96))}.box,.ld{position:relative;z-index:1}.orb{width:150px;height:150px;border-radius:50%;background-size:cover;background-position:center 15%;margin:0 auto 22px;box-shadow:0 0 0 3px rgba(90,160,255,.75),0 0 40px rgba(70,140,255,.6);animation:pl 1.8s ease-in-out infinite}@keyframes pl{50%{box-shadow:0 0 0 6px rgba(90,160,255,.35),0 0 75px rgba(70,140,255,.95)}}.box h2{text-shadow:0 2px 12px rgba(0,0,0,.8)}.box p{text-shadow:0 1px 8px rgba(0,0,0,.9)}
.bar{width:80%;max-width:340px;height:6px;border-radius:6px;background:rgba(255,255,255,.1);overflow:hidden}.bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd678,#d6231f);transition:width .6s}.pct{margin-top:10px;font-size:12px;color:#aab3d9}
.box{max-width:480px;margin:0 auto;min-height:100vh;display:flex;flex-direction:column;justify-content:center;padding:30px 18px;text-align:center}.box h2{font-size:22px;line-height:1.5}.box p{color:#c4cbef;line-height:1.7}.box .go{margin-top:12px;flex:0 0 auto}.bgp~.box{justify-content:flex-end;padding-bottom:54px}
.top{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:rgba(11,16,34,.92);backdrop-filter:blur(6px)}.top a{text-decoration:none;font-size:14px;color:#cfd6ff}.top b{font-size:14px}
.cover{position:relative;aspect-ratio:9/14;overflow:hidden;background:#0b1022 center/cover no-repeat}.cover video{width:100%;height:100%;object-fit:cover;display:block}
.cover .t{position:absolute;left:0;right:0;bottom:0;padding:60px 20px 22px;background:linear-gradient(transparent,rgba(11,16,34,.95))}.cover small{color:#ffd678;font-size:12px;letter-spacing:1px}.cover h1{font-size:30px;font-weight:900;margin:6px 0}.cover p{margin:0;color:#c4cbef;font-size:14px}
.card{margin:18px 14px;padding:22px 16px 20px;border-radius:22px;background:radial-gradient(120% 70% at 50% 0%,#1e2a5c 0%,#121a3a 55%,#0d1330 100%);border:1px solid rgba(255,214,120,.25)}
.tag{display:inline-block;font-size:11px;letter-spacing:2px;color:#ffd678;border:1px solid rgba(255,214,120,.5);border-radius:20px;padding:3px 10px}
.card h2{font-size:20px;font-weight:900;margin:10px 0 4px}.sub{font-size:12px;color:#aab3d9;margin-bottom:14px}.sub b{color:#fff}
table{width:100%;border-collapse:separate;border-spacing:5px 4px;table-layout:fixed}th{font-size:13px;color:#cfd6ff;font-weight:700}th small{display:block;font-size:10px;font-weight:400;color:#7f89b8}th.me{color:#ffd678}
td{text-align:center;font-size:11.5px;color:#c4cbef}td.l{font-size:10px;color:#7f89b8;width:30px}td.me{color:#ffd678}
.blk{height:62px;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;font-size:21px;color:#fff;box-shadow:inset 0 -6px 12px rgba(0,0,0,.25),0 4px 10px rgba(0,0,0,.35)}.blk small{font-size:11px;font-weight:500;opacity:.85}
.wood{background:linear-gradient(160deg,#3fae6a,#1f6b3f)}.fire{background:linear-gradient(160deg,#ff6b5a,#b3261e)}.earth{background:linear-gradient(160deg,#ffcf5a,#d98a12);color:#3a2300}.metal{background:linear-gradient(160deg,#e9edf5,#9aa3b5);color:#22283a}.water{background:linear-gradient(160deg,#4a6fd8,#1c2f78)}
.unk{background:rgba(255,255,255,.06);color:#6f78a6;border:1px dashed rgba(255,255,255,.2);box-shadow:none}.mecol .blk{outline:2px solid #ffd678;outline-offset:2px}
.sep{height:1px;background:linear-gradient(90deg,transparent,rgba(255,214,120,.4),transparent);margin:20px 0 16px}.ct{text-align:center;font-size:16px;font-weight:800}.cs{text-align:center;font-size:11.5px;color:#aab3d9}
.note{margin-top:6px;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.06);font-size:13px;line-height:1.6}.note b{color:#ffd678}
.hi{margin:22px 18px 0;font-size:16px;line-height:1.7}.hi b{color:#ffd678}
.sec{margin:30px 0 0}.sec img{width:100%;display:block;aspect-ratio:4/5;object-fit:cover;background:#121a3a}.sec .n{margin:18px 18px 4px;color:#ffd678;font-size:12px;letter-spacing:2px}.sec h3{margin:0 18px 10px;font-size:21px;font-weight:900;line-height:1.4}
.sec p{margin:0 18px 14px;font-size:15.5px;line-height:1.85;color:#e2e6fb;word-break:keep-all}
.end{margin:34px 14px 0;padding:22px 16px;border-radius:22px;background:linear-gradient(160deg,#2a1530,#141a3a);border:1px solid rgba(255,214,120,.3)}.end h4{margin:0 0 6px;font-size:18px}.end p{margin:0 0 12px;color:#c4cbef;font-size:14px;line-height:1.6}
.tm{margin:28px 0 0 18px;font-size:17px;font-weight:800}.row{display:flex;gap:10px;overflow-x:auto;padding:12px 18px 4px;scrollbar-width:none}.row::-webkit-scrollbar{display:none}.mini{flex:0 0 150px;min-height:110px;border-radius:16px;padding:14px;background:linear-gradient(160deg,#1e2a5c,#0d1330);border:1px solid rgba(255,255,255,.1);color:#fff;text-decoration:none}.mini b{display:block;font-size:15px;margin-bottom:6px}.mini span{font-size:12px;color:#aab3d9;line-height:1.5}.mini i{font-style:normal;font-size:11px;color:#ffd678}.clock{font-size:34px;font-weight:900;color:#ffd678;margin:6px 0 18px}
.warn{margin:26px 18px 40px;font-size:11px;color:#6f78a6;line-height:1.6;text-align:center}
.list{padding:20px 16px 40px}.list h1{font-size:22px;margin:10px 0 4px}.list p.s{color:#aab3d9;margin:0 0 18px;font-size:14px}
.item{display:flex;gap:12px;align-items:center;padding:12px;border-radius:16px;background:linear-gradient(160deg,#1e2a5c,#0d1330);border:1px solid rgba(255,255,255,.1);margin-bottom:10px;text-decoration:none}
.item img{width:72px;height:96px;border-radius:10px;object-fit:cover;background:#121a3a}.item b{display:block;font-size:16px}.item span{font-size:13px;color:#aab3d9}.item i{font-style:normal;font-size:11px;color:#ffd678}.item.off{opacity:.55}`;

function pageList() {
  let h = HEAD('무료 사주') + '<div class="w list"><a href="' + SITE + '" style="color:#cfd6ff;text-decoration:none;font-size:14px">← 복깨비사주 홈</a><h1>🎁 무료 사주 · 하루 1개</h1><p class="s">매일 하나씩, 카카오로 3초 만에 열려.</p>';
  for (const k in P) {
    const p = P[k];
    if (p.ready) h += `<a class="item" href="/p/${k}"><img src="${p.poster}" alt=""><div><i>무료 · 지금 열림</i><b>${esc(p.name)}</b><span>${esc(p.hook)}</span></div></a>`;
    else h += `<div class="item off"><div style="width:72px;height:96px;border-radius:10px;background:#121a3a;display:flex;align-items:center;justify-content:center;font-size:26px">🔒</div><div><i>곧 열려</i><b>${esc(p.name)}</b><span>${esc(p.hook)}</span></div></div>`;
  }
  return h + '</div></body></html>';
}

function pageApp(key) {
  const pub = {};
  for (const k in P) { const { guide, ...rest } = P[k]; pub[k] = rest; }
  return HEAD(key === 'today' ? '오늘의 무료 풀이' : P[key].name) + '<div id="app"></div><script>var KEY=' + JSON.stringify(key) + ',P=' + JSON.stringify(pub) +
    ',LIFE=' + JSON.stringify(LIFE) + ',CHANNEL=' + JSON.stringify(CHANNEL) + ',IMG=' + JSON.stringify(IMG) + ',CH_ADD=' + JSON.stringify(CH_ADD) + ',CH_ID=' + JSON.stringify(CH_ID) + ',KJS=' + JSON.stringify(KJS) + ';</script><script src="https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js" crossorigin="anonymous"></script><script>' + CLIENT + '</script></body></html>';
}

// ---------- 손님 화면 스크립트 ----------
const CLIENT = String.raw`
(function(){
var app=document.getElementById('app'), me=null, st={};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
function save(){ls('bkb_st_'+KEY,JSON.stringify(st))}
function load(){try{st=JSON.parse(ls('bkb_st_'+KEY)||'{}')}catch(e){st={}}}
function track(n,o){try{(window.dataLayer=window.dataLayer||[]).push(Object.assign({event:n},o||{}))}catch(e){}}
function login(next){location.href='/auth/start?next='+encodeURIComponent(next)}
function go(step){st.step=step;save();history.pushState({s:step},'','?s='+step);draw()}
window.addEventListener('popstate',function(e){st.step=(e.state&&e.state.s)||0;save();draw()});

// ----- 사주 계산 -----
var GAN_KO={'甲':'갑','乙':'을','丙':'병','丁':'정','戊':'무','己':'기','庚':'경','辛':'신','壬':'임','癸':'계'};
var ZHI_KO={'子':'자','丑':'축','寅':'인','卯':'묘','辰':'진','巳':'사','午':'오','未':'미','申':'신','酉':'유','戌':'술','亥':'해'};
var WX={'甲':0,'乙':0,'寅':0,'卯':0,'丙':1,'丁':1,'巳':1,'午':1,'戊':2,'己':2,'辰':2,'戌':2,'丑':2,'未':2,'庚':3,'辛':3,'申':3,'酉':3,'壬':4,'癸':4,'亥':4,'子':4};
var WN=['나무','불','흙','쇠','물'],WH=['木','火','土','金','水'],WC=['wood','fire','earth','metal','water'];
var SS={'比肩':'비견','劫财':'겁재','食神':'식신','伤官':'상관','偏财':'편재','正财':'정재','七杀':'편관','正官':'정관','偏印':'편인','正印':'정인','日主':'나 자신'};
var DS={'长生':'장생','沐浴':'목욕','冠带':'관대','临官':'건록','帝旺':'제왕','衰':'쇠','病':'병','死':'사','墓':'묘','绝':'절','胎':'태','养':'양'};
var LS=['https://cdn.jsdelivr.net/npm/lunar-javascript@1.7.8/lunar.js','https://unpkg.com/lunar-javascript@1.7.8/lunar.js','https://fastly.jsdelivr.net/npm/lunar-javascript@1.7.8/lunar.js'];
function lunar(cb){if(window.Lunar&&window.Solar)return cb();var i=0,d=false;function fin(e){if(!d){d=true;cb(e)}}function nx(){if(window.Lunar&&window.Solar)return fin();if(i>=LS.length)return fin('x');var s=document.createElement('script'),ok=false;s.src=LS[i++];var t=setTimeout(function(){if(!ok)nx()},6000);s.onload=function(){ok=true;clearTimeout(t);(window.Lunar&&window.Solar)?fin():nx()};s.onerror=function(){ok=true;clearTimeout(t);nx()};document.head.appendChild(s)}nx()}
lunar(function(){});
function saju(fd){
 var y=+fd.birthDate.slice(0,4),mo=+fd.birthDate.slice(5,7),da=+fd.birthDate.slice(8,10),t=fd.birthTime||'',ht=/^\d{2}:\d{2}$/.test(t),hh=ht?+t.slice(0,2):12,mi=ht?+t.slice(3,5):0;
 if(fd.lunar){var LM=LunarMonth.fromYm(y,fd.leap?-mo:mo);if(!LM||da<1||da>LM.getDayCount())throw new Error('date')}else{var dt=new Date(Date.UTC(y,mo-1,da));if(dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==da)throw new Error('date')}
 var L=fd.lunar?Lunar.fromYmdHms(y,fd.leap?-mo:mo,da,hh,mi,0):Solar.fromYmdHms(y,mo,da,hh,mi,0).getLunar(),e=L.getEightChar();
 var c=[{k:'time',l:'시주',s:'태어난 시',g:e.getTime(),a:e.getTimeShiShenGan(),b:e.getTimeShiShenZhi()[0],d:e.getTimeDiShi()},{k:'day',l:'일주',s:'바로 너',g:e.getDay(),a:'日主',b:e.getDayShiShenZhi()[0],d:e.getDayDiShi()},{k:'month',l:'월주',s:'태어난 달',g:e.getMonth(),a:e.getMonthShiShenGan(),b:e.getMonthShiShenZhi()[0],d:e.getMonthDiShi()},{k:'year',l:'연주',s:'태어난 해',g:e.getYear(),a:e.getYearShiShenGan(),b:e.getYearShiShenZhi()[0],d:e.getYearDiShi()}];
 if(!ht)c[0].u=true;var n=[0,0,0,0,0];c.forEach(function(x){if(!x.u){n[WX[x.g.charAt(0)]]++;n[WX[x.g.charAt(1)]]++}});
 var dg=c[1].g.charAt(0),mx=Math.max.apply(null,n),mn=Math.min.apply(null,n),many=[],few=[];for(var i=0;i<5;i++){if(n[i]===mx)many.push(WN[i]);if(n[i]===mn)few.push(WN[i])}
 var so=L.getSolar().toYmd(),rv=c.slice().reverse().filter(function(x){return!x.u});
 var text=['양력 '+so+(ht?' '+t:' (태어난 시간 모름 — 시주 없음)'),'여덟 글자: '+rv.map(function(x){return x.l+' '+GAN_KO[x.g.charAt(0)]+ZHI_KO[x.g.charAt(1)]+'('+WN[WX[x.g.charAt(0)]]+'/'+WN[WX[x.g.charAt(1)]]+')'}).join(', '),'일간(나): '+GAN_KO[dg]+' — '+WN[WX[dg]]+' 기운','십성(천간/지지): '+rv.map(function(x){return x.l+' '+SS[x.a]+'/'+SS[x.b]}).join(', '),'오행 개수: '+WN.map(function(w,j){return w+' '+n[j]}).join(', '),'가장 많은 기운: '+many.join('·')+' / 가장 적은 기운: '+few.join('·')+(mn===0?' (0개)':'')].join('\n');
 return{c:c,n:n,many:many,few:few,mn:mn,ht:ht,so:so,dg:dg,text:text};
}
function wonguk(name,S){
 function row(f){return S.c.map(f).join('')}
 function blk(ch,u){if(u)return'<div class="blk unk">?<small>모름</small></div>';return'<div class="blk '+WC[WX[ch]]+'">'+(GAN_KO[ch]||ZHI_KO[ch])+'<small>'+ch+'</small></div>'}
 return'<div class="card"><span class="tag">네 사주 한눈에 보기</span><h2>'+esc(name)+'의 여덟 글자</h2><div class="sub">양력 '+esc(S.so)+' · <b>일간 '+GAN_KO[S.dg]+WN[WX[S.dg]]+'('+S.dg+')</b>이 바로 너야'+(S.ht?'':' · 태어난 시간 모름')+'</div>'+
 '<table><tr><td class="l"></td>'+row(function(c){return'<th'+(c.k==='day'?' class="me"':'')+'>'+c.l+'<small>'+c.s+'</small></th>'})+'</tr>'+
 '<tr><td class="l">십성</td>'+row(function(c){return'<td'+(c.k==='day'?' class="me"':'')+'>'+(c.u?'-':SS[c.a])+'</td>'})+'</tr>'+
 '<tr><td class="l">천간</td>'+row(function(c){return'<td'+(c.k==='day'?' class="mecol"':'')+'>'+blk(c.g.charAt(0),c.u)+'</td>'})+'</tr>'+
 '<tr><td class="l">지지</td>'+row(function(c){return'<td'+(c.k==='day'?' class="mecol"':'')+'>'+blk(c.g.charAt(1),c.u)+'</td>'})+'</tr>'+
 '<tr><td class="l">십성</td>'+row(function(c){return'<td>'+(c.u?'-':SS[c.b])+'</td>'})+'</tr>'+
 '<tr><td class="l">운성</td>'+row(function(c){return'<td>'+(c.u?'-':DS[c.d])+'</td>'})+'</tr></table>'+
 '<div class="sep"></div><div class="ct">네 안의 다섯 기운</div><div class="cs">여덟 글자 속 기운을 세어 봤어</div>'+svg(S.n)+
 '<div class="note">많은 기운 <b>'+S.many.join('·')+'</b> · '+(S.mn===0?'없는 기운 <b>':'적은 기운 <b>')+S.few.join('·')+'</b><br>이 균형이 네 이야기의 열쇠야.</div></div>';
}
function svg(n){var pos=[[180,52],[306,140],[258,268],[102,268],[54,140]],gr=[['#7ff0a8','#1f6b3f'],['#ffb3a6','#b3261e'],['#fff0b8','#d98a12'],['#ffffff','#8b94a8'],['#a9c0ff','#1c2f78']],dk=[0,0,1,1,0];
 var s='<svg viewBox="0 0 360 330" width="100%"><defs>';for(var i=0;i<5;i++)s+='<radialGradient id="g'+i+'"><stop offset="0" stop-color="'+gr[i][0]+'"/><stop offset="1" stop-color="'+gr[i][1]+'"/></radialGradient>';
 s+='<filter id="gl"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><polygon points="180,52 306,140 258,268 102,268 54,140" fill="none" stroke="rgba(255,214,120,.35)" stroke-width="1.5" stroke-dasharray="5 5"/><polygon points="180,52 258,268 54,140 306,140 102,268" fill="none" stroke="rgba(255,120,120,.22)" stroke-width="1.2"/>';
 for(i=0;i<5;i++){var x=pos[i][0],y=pos[i][1],c=n[i],r=c===0?24:Math.min(44,26+c*5),fc=dk[i]?(i===2?'#3a2300':'#22283a'):'#fff';
  s+=c===0?'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#141b3a" stroke="rgba(255,255,255,.35)" stroke-dasharray="4 4"/>':'<g filter="url(#gl)"><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#g'+i+')"/></g>';
  s+='<text x="'+x+'" y="'+(y-1)+'" text-anchor="middle" font-size="20" font-weight="900" fill="'+(c===0?'#6f78a6':fc)+'">'+WH[i]+'</text><text x="'+x+'" y="'+(y+15)+'" text-anchor="middle" font-size="10" fill="'+(c===0?'#6f78a6':fc)+'">'+WN[i]+'</text><text x="'+x+'" y="'+(y+r+18)+'" text-anchor="middle" font-size="14" font-weight="800" fill="'+(c===0?'#ff8a80':'#eef1ff')+'">'+c+'개</text>'}
 return s+'</svg>'}

// ----- 진행 화면 -----
var p=P[KEY];
function draw(){window.scrollTo(0,0);var s=+st.step||0;
 if(s===0)return intro();if(s===1||s===2)return screen(s-1);if(s===3)return info();if(s===4)return question();if(s===5)return free();if(s===6)return gen();if(s===7)return done();return intro()}
function intro(){
 app.innerHTML='<div class="scr"><video class="bg" id="v" src="'+p.video+'" poster="'+p.poster+'" autoplay muted loop playsinline preload="auto"></video><div class="shade"></div><a class="logo" href="/">복깨비사주</a><button class="snd" id="snd">🔇</button>'+
 '<div class="foot"><div class="ttl"><h1>'+esc(p.name)+'</h1><p>'+esc(p.hook)+'</p></div><button class="go" id="start">시작하기</button></div></div>';
 var v=document.getElementById('v');document.getElementById('snd').onclick=function(){v.muted=!v.muted;this.textContent=v.muted?'🔇':'🔊';if(!v.muted)v.play()};
 document.getElementById('start').onclick=function(){track('bkb_free_start_click',{product:KEY});if(!me)return popup();fetch('/api/today').then(function(r){return r.ok?r.json():null}).catch(function(){return null}).then(function(t){if(t&&t.key){if(t.key===KEY)location.href='/today';else limit(t.key)}else go(1)})};
}
function BG(u,id){return '<div class="bgp"'+(id?' id="'+id+'"':'')+' style="background-image:url('+u+')"></div>'}
function popup(){var d=document.createElement('div');d.className='pop';
 d.innerHTML='<div class="popc"><button class="popx" aria-label="닫기">×</button><div class="popi" style="background-image:url('+IMG+'kakao_popup.webp?v=2)"><div class="popt"><small>복깨비 가입 + 채널 추가하면</small><b>'+esc(p.name)+' 무료 풀이<br><span>매일 하나씩 바로 열려!</span></b></div></div>'+
 '<div style="padding:4px 20px 22px"><div class="cband">🎁 가입 선물 복채 쿠폰팩 5,000원도 함께</div><button class="go kakao" id="kgo">💬 카카오로 3초 가입하고 무료로 보기</button></div></div>';
 document.body.appendChild(d);d.querySelector('.popx').onclick=function(){d.remove()};d.onclick=function(e){if(e.target===d)d.remove()};
 document.getElementById('kgo').onclick=function(){track('bkb_free_login_start',{product:KEY});st.step=1;save();login('/p/'+KEY+'?s=1')}}
function screen(i){var c=p.screens[i];
 app.innerHTML='<div class="scr"><img class="bg" src="'+c.img+'" alt=""><div class="shade"></div><div class="foot"><div class="say">'+c.text+'</div><div class="nav"><button class="bk" onclick="history.back()">‹</button><button class="go" id="nx">다음으로</button></div></div></div>';
 document.getElementById('nx').onclick=function(){go(i+2)}}
function info(){var f=st.fd||{};
 app.innerHTML='<div class="scr"><img class="bg" src="'+p.infoImg+'" alt=""><div class="shade dark"></div><div class="form">'+
 '<label>나의 이름 <i>*</i></label><input class="inp" id="nm" maxlength="20" value="'+esc(f.name||(me&&me.name)||'')+'" placeholder="이름">'+
 '<label>나의 생년월일 <i>*</i></label><div class="row2" style="margin-bottom:8px"><button class="seg'+(f.lunar?'':' on')+'" data-l="0">양력</button><button class="seg'+(f.lunar?' on':'')+'" data-l="1">음력</button></div><label class="chk" id="lpw" style="margin:0 0 8px;font-weight:400;display:'+(f.lunar?'flex':'none')+'"><input type="checkbox" id="lp"'+(f.leap?' checked':'')+'> 윤달</label><input class="inp" id="bd" inputmode="numeric" maxlength="10" placeholder="예) 19900512" value="'+esc(f.birthDate||'')+'">'+
 '<label>나의 태어난 시간</label><input class="inp" id="bt" inputmode="numeric" maxlength="5" placeholder="예) 0430" value="'+esc(f.birthTime||'')+'"'+(f.noTime?' disabled':'')+'><label class="chk" style="margin:8px 0 0;font-weight:400"><input type="checkbox" id="nt"'+(f.noTime?' checked':'')+'> 시간 모름</label>'+
 '<label>나의 성별 <i>*</i></label><div class="row2"><button class="seg'+(f.gender==='MALE'?' on':'')+'" data-g="MALE">남성</button><button class="seg'+(f.gender==='FEMALE'?' on':'')+'" data-g="FEMALE">여성</button></div>'+
 '<div id="er" style="color:#ff8a80;font-size:13px;margin-top:12px;min-height:18px"></div></div>'+
 '<div class="foot"><div class="nav"><button class="bk" onclick="history.back()">‹</button><button class="go" id="nx">다음으로</button></div></div></div>';
 var fd={name:f.name,birthDate:f.birthDate,birthTime:f.birthTime,gender:f.gender,lunar:!!f.lunar,leap:!!f.leap,noTime:!!f.noTime};
 [].forEach.call(app.querySelectorAll('[data-l]'),function(b){b.onclick=function(){fd.lunar=b.getAttribute('data-l')==='1';document.getElementById('lpw').style.display=fd.lunar?'flex':'none';[].forEach.call(app.querySelectorAll('[data-l]'),function(x){x.classList.toggle('on',x===b)})}});
 [].forEach.call(app.querySelectorAll('[data-g]'),function(b){b.onclick=function(){fd.gender=b.getAttribute('data-g');[].forEach.call(app.querySelectorAll('[data-g]'),function(x){x.classList.toggle('on',x===b)})}});
 var bd=document.getElementById('bd'),bt=document.getElementById('bt'),nt=document.getElementById('nt');
 bd.oninput=function(){var d=bd.value.replace(/\D/g,'').slice(0,8);bd.value=d.length>6?d.slice(0,4)+'-'+d.slice(4,6)+'-'+d.slice(6):d.length>4?d.slice(0,4)+'-'+d.slice(4):d};
 bt.oninput=function(){var d=bt.value.replace(/\D/g,'').slice(0,4);bt.value=d.length>2?d.slice(0,2)+':'+d.slice(2):d};
 nt.onchange=function(){bt.disabled=nt.checked;if(nt.checked)bt.value=''};
 document.getElementById('nx').onclick=function(){var er=document.getElementById('er');fd.name=document.getElementById('nm').value.trim();fd.birthDate=bd.value;fd.noTime=nt.checked;fd.birthTime=nt.checked?'':bt.value;
  if(!fd.name)return er.textContent='이름을 적어 줘.';
  var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(fd.birthDate);if(!m||+m[1]<1900||+m[1]>2030||+m[2]<1||+m[2]>12||+m[3]<1||+m[3]>31)return er.textContent='생년월일을 8자리로 적어 줘. 예) 19900512';
  fd.leap=fd.lunar&&document.getElementById('lp').checked;
  if(!fd.lunar){var dd=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));if(dd.getUTCMonth()!==+m[2]-1||dd.getUTCDate()!==+m[3])return er.textContent='없는 날짜야. 생년월일을 다시 확인해 줘.'}
  if(fd.lunar&&+m[3]>30)return er.textContent='음력 날짜는 30일까지야. 다시 확인해 줘.';
  if(!fd.noTime&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(fd.birthTime))return er.textContent='태어난 시간을 적거나 "시간 모름"을 눌러 줘.';
  if(!fd.gender)return er.textContent='성별을 골라 줘.';
  st.fd=fd;save();go(4)}}
function question(){
 app.innerHTML='<div class="scr"><img class="bg" src="'+p.qImg+'" alt=""><div class="shade"></div><div class="foot"><div class="qbox"><div class="q">'+esc(p.question)+'</div>'+
 p.choices.map(function(c,i){return'<button class="opt'+(st.choice===c?' on':'')+'" data-i="'+i+'">'+esc(c)+'</button>'}).join('')+'</div><div class="nav" style="margin-top:6px"><button class="bk" onclick="history.back()">‹</button><button class="go" id="nx"'+(st.choice?'':' disabled')+'>다음으로</button></div></div></div>';
 [].forEach.call(app.querySelectorAll('.opt'),function(b){b.onclick=function(){st.choice=p.choices[+b.getAttribute('data-i')];save();[].forEach.call(app.querySelectorAll('.opt'),function(x){x.classList.toggle('on',x===b)});document.getElementById('nx').disabled=false}});
 document.getElementById('nx').onclick=function(){if(st.choice)go(5)}}
function free(){
 app.innerHTML='<div class="scr"><img class="bg" src="'+p.fImg+'" alt=""><div class="shade"></div><div class="foot"><div class="q">'+esc(p.fPrompt)+'</div><textarea class="inp" id="wr" maxlength="1000" placeholder="'+esc(p.fHint)+'">'+esc(st.worry||'')+'</textarea>'+
 '<div style="text-align:right;font-size:12px;color:#aab3d9;margin:6px 2px 12px"><span id="ct">0</span> / 1000</div><div class="nav"><button class="bk" onclick="history.back()">‹</button><button class="go" id="nx">풀이 보기</button></div></div></div>';
 var w=document.getElementById('wr');w.oninput=function(){document.getElementById('ct').textContent=w.value.length;st.worry=w.value;save()};w.oninput();
 document.getElementById('nx').onclick=function(){st.worry=w.value;save();go(6)}}
function gen(){
 if(!me)return login('/p/'+KEY+'?s=6');
 if(!st.fd)return go(3);
 var name=st.fd.name;
 var LI=[p.screens[0].img,p.screens[1].img,p.fImg];app.innerHTML=BG(LI[0],'lbg')+'<div class="ld"><div class="orb" style="background-image:url('+p.cover+')"></div><small>'+esc(name)+'의 사주 분석 중</small><h2 id="lt">'+esc(p.loading[0])+'</h2><div class="bar"><i id="br"></i></div><div class="pct" id="pc">0%</div></div>';
 var pct=0,li=0,tm=setInterval(function(){pct=Math.min(95,pct+(pct<60?4:pct<85?1.5:.4));var b=document.getElementById('br');if(!b)return clearInterval(tm);b.style.width=pct+'%';document.getElementById('pc').textContent=Math.round(pct)+'%';var x=pct<30?0:pct<65?1:2;if(x!==li){li=x;document.getElementById('lt').textContent=p.loading[x];var g=document.getElementById('lbg');if(g){g.style.opacity=0;setTimeout(function(){g.style.backgroundImage='url('+LI[x]+')';g.style.opacity=1},600)}}},600);
 lunar(function(err){
  if(err){clearInterval(tm);return fail('계산 파일을 못 불러왔어. 인터넷 연결을 확인하고 다시 눌러 줘.')}
  var S;try{S=saju(st.fd)}catch(e){clearInterval(tm);return fail('생년월일을 다시 확인해 줘.',3)}
  fetch('/api/gen',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:KEY,name:name,gender:st.fd.gender,birthDate:st.fd.birthDate+(st.fd.lunar?'|lunar':'')+(st.fd.lunar&&st.fd.leap?'|leap':''),birthTime:st.fd.birthTime||'',saju:{text:S.text},choice:st.choice||'',worry:st.worry||''})}).then(function(r){
   if(r.status===401){clearInterval(tm);return login('/p/'+KEY+'?s=6')}
   if(r.status===403){clearInterval(tm);return gate(function(){draw()})}
   if(r.status===409){clearInterval(tm);return r.json().then(function(j){if(j.key===KEY){go(7)}else{limit(j.key)}})}
   if(!r.ok||!r.body)throw new Error(r.status);
   var rd=r.body.getReader(),dc=new TextDecoder(),all='';
   function pump(){return rd.read().then(function(x){if(x.done){clearInterval(tm);if(all.indexOf('\u0000RID:')<0)return fail('풀이가 중간에 끊겼어. 다시 눌러 줘.');track('bkb_free_done',{product:KEY});var b=document.getElementById('br');if(b){b.style.width='100%';document.getElementById('pc').textContent='100%'}setTimeout(function(){go(7)},500);return}all+=dc.decode(x.value,{stream:true});return pump()})}
   return pump();
  }).catch(function(){clearInterval(tm);fail('풀이가 잠깐 막혔어. 다시 눌러 줘.')});
 })}
function fail(msg,back){app.innerHTML='<div class="box"><h2>잠깐!</h2><p>'+esc(msg)+'</p><button class="go" id="rt">다시 시도</button></div>';document.getElementById('rt').onclick=function(){back?go(back):draw()}}
function limit(k){var q=P[k]||{};app.innerHTML=BG(q.cover||P.bangjeon.cover)+'<div class="box"><h2>오늘의 무료 풀이는<br>이미 열어 봤어</h2><p>무료 사주는 하루에 한 개씩 열려.<br>오늘 본 건 <b style="color:#ffd678">'+esc(q.name||'무료 풀이')+'</b>야.<br>다음 무료 풀이까지 남은 시간</p><div class="clock" id="ck">--:--:--</div><a class="go" href="/today">오늘 본 풀이 다시 보기</a><a class="go ghost" href="'+LIFE+'" style="margin-top:10px">기다리기 싫다면, 평생사주 보러 가기</a></div>';(function t(){var e=document.getElementById('ck');if(!e)return;var n=new Date(Date.now()+9*36e5),x=86400-(n.getUTCHours()*3600+n.getUTCMinutes()*60+n.getUTCSeconds());e.textContent=[x/3600|0,x%3600/60|0,x%60].map(function(v){return(v<10?'0':'')+v}).join(':');setTimeout(t,1000)})()}
function chk(cb){fetch('/api/ch').then(function(r){if(r.status===401)return login(location.pathname+'?s='+(+st.step||1));return r.json().then(cb)}).catch(function(){cb({err:true})})}
function coupon(after){if(ls('bkb_cp')){return after&&after()}ls('bkb_cp','1');track('bkb_free_coupon_popup',{product:KEY});var d=document.createElement('div');d.className='pop';
 d.innerHTML='<div class="cpn"><button class="popx" aria-label="닫기">×</button><h3>가입 선물 복채 쿠폰팩<br>5,000원이 들어왔어요</h3><div class="cpi" style="background-image:url('+(p.cover||P.bangjeon.cover)+')"></div><p>첫 번째 유료 풀이 3,000원 할인<br>두 번째 유료 풀이 2,000원 할인</p><button class="go" id="cpgo" style="background:#fff;color:#111">무료 풀이 보러 가기</button><small>결제할 때 자동으로 할인돼요<br>받은 날부터 7일 동안 쓸 수 있어요</small></div>';
 document.body.appendChild(d);function cl(){d.remove();after&&after()}d.querySelector('.popx').onclick=cl;document.getElementById('cpgo').onclick=cl}
function chGate(after){track('bkb_free_ch_gate',{product:KEY});var d=document.createElement('div');d.className='pop';
 d.innerHTML='<div class="popc" style="padding:26px 22px;text-align:center"><div style="font-size:13px;letter-spacing:3px;color:#ffd678">마지막 한 단계</div><h3 style="margin:10px 0 8px;font-size:21px">채널만 추가하면<br><span style="color:#ffd678">무료 풀이가 바로 열려</span></h3><p style="color:#aab3d9;font-size:14px;margin:0 0 18px">복깨비 가입은 끝났어.<br>카카오 채널을 추가하면 무료 풀이와<br>가입 선물 쿠폰팩 5,000원을 같이 줄게.</p><button class="go kakao" id="cha">카카오 채널 추가하기</button><button id="chd" style="margin-top:14px;background:none;border:0;color:#cfd6ff;text-decoration:underline;font-size:13px">추가했어요</button><div id="chm" style="color:#ff8a80;font-size:13px;min-height:18px;margin-top:8px"></div></div>';
 document.body.appendChild(d);var busy=false;
 function re(manual){if(busy)return;busy=true;chk(function(j){busy=false;if(j.added){window.removeEventListener('focus',onf);document.removeEventListener('visibilitychange',onf);d.remove();track('bkb_free_ch_added',{product:KEY});coupon(after)}else if(manual){document.getElementById('chm').textContent=j.err?'잠깐 확인이 안 됐어. 다시 눌러 줘.':'아직 채널 추가가 안 됐어. 위 버튼을 눌러 줘.'}})}
 function onf(){if(document.visibilityState==='hidden')return;setTimeout(function(){re(false)},600)}
 window.addEventListener('focus',onf);document.addEventListener('visibilitychange',onf);
 var sdk=false;try{if(window.Kakao){if(!Kakao.isInitialized())Kakao.init(KJS);fetch('/api/kt').then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&j.t){Kakao.Auth.setAccessToken(j.t);sdk=true}}).catch(function(){})}}catch(e){}
 document.getElementById('cha').onclick=function(){track('bkb_free_ch_open',{product:KEY,sdk:sdk?1:0});
  if(sdk){try{Kakao.Channel.followChannel({channelPublicId:CH_ID}).then(function(){re(true)}).catch(function(){re(true)});return}catch(e){}}
  window.open(CH_ADD,'_blank')};
 document.getElementById('chd').onclick=function(){re(true)}}
function gate(after){chk(function(j){if(j.added)return coupon(after);if(j.err)return after&&after();chGate(after)})}
function done(){track('bkb_free_to_result',{product:KEY});location.replace('/today')}

// ----- 결과지 (오늘의 무료 풀이) -----
function result(r){var q=P[r.key],name=r.name||(function(){try{return JSON.parse(ls('bkb_st_'+r.key)||'{}').fd.name}catch(e){}})()||'너',secs=String(r.txt||'').split(/^\s*##\s.*$/m).slice(1).map(function(x){return x.trim()});
 function paras(t){return t?t.split(/\n\s*\n|\n/).filter(function(x){return x.trim()}).map(function(x){return'<p>'+esc(x.trim()).replace(/\*\*(.+?)\*\*/g,'<b style="color:#ffd678">$1</b>')+'</p>'}).join(''):''}
 var h='<div class="w"><div class="top"><a href="/">← 무료 사주</a><b>'+esc(q.name)+'</b><span style="width:60px"></span></div>'+
 '<div class="cover" style="background-image:url('+q.poster+')"><video src="'+q.video+'" poster="'+q.poster+'" autoplay muted loop playsinline preload="auto"></video><div class="t"><small>'+esc(name)+'의 무료 사주</small><h1>'+esc(q.name)+'</h1><p>'+esc(q.hook)+'</p></div></div>'+
 '<div class="hi"><b>'+esc(name)+'</b>, 왔구나. '+q.hello+'</div><div id="wg"></div>';
 for(var i=0;i<3;i++)h+='<div class="sec"><img src="'+q.imgs[i]+'" alt="" loading="lazy"><div class="n">0'+(i+1)+'</div><h3>'+esc(q.sections[i])+'</h3>'+paras(secs[i])+'</div>';
 h+='<div class="end"><h4>여기까지가 무료 풀이야</h4><p>힘이 새는 이유는 알았어. 이제 네 인생 전체 물길이 궁금하지 않아?<br>언제 터지고, 어디서 돈이 새는지 평생사주에 다 담았어.</p><a class="go" href="'+LIFE+'">내 평생사주 열어 보기</a></div>'+
 '<div class="tm">곧 열리는 무료 사주</div><div class="row">'+Object.keys(P).filter(function(k){return k!==r.key}).map(function(k){var o=P[k];return'<a class="mini" href="'+(o.ready?'/p/'+k:'/')+'"><i>'+(o.ready?'무료 · 지금 열림':'🔒 곧 열려')+'</i><b>'+esc(o.name)+'</b><span>'+esc(o.hook)+'</span></a>'}).join('')+'</div>'+
 '<div class="warn" style="margin-bottom:8px">이 풀이는 오늘 하루 동안 다시 볼 수 있어. 카카오톡 복깨비사주 채널 채팅방 아래 메뉴에서도 열려.</div><div class="warn">이 풀이는 명리학 이론에 근거한 참고 자료야. 의료·법률·투자 판단의 근거로 쓰지 말고, 중요한 결정은 꼭 전문가와 상의해.</div></div>';
 app.innerHTML=h;
 lunar(function(err){if(err)return;try{var raw=String(r.birthDate||''),fd={birthDate:raw.split('|')[0],lunar:/\|lunar/.test(raw),leap:/\|leap/.test(raw),birthTime:r.birthTime||''};document.getElementById('wg').innerHTML=wonguk(name,saju(fd))}catch(e){}});
 track('bkb_free_view',{product:r.key})}
function todayPage(){
 app.innerHTML='<div class="ld"><small>오늘의 무료 풀이</small><h2>풀이를 여는 중…</h2></div>';
 fetch('/api/today').then(function(x){
  if(x.status===401){app.innerHTML=BG(P.bangjeon.cover)+'<div class="box"><h2>카카오로 로그인하면<br><span style="color:#ffd678">오늘 본 풀이가 바로 열려</span></h2><p>풀이를 볼 때 쓴 카카오 계정으로 로그인해 줘.</p><button class="go kakao" id="lg">💬 카카오로 3초 만에 로그인</button></div>';document.getElementById('lg').onclick=function(){login('/today')};return}
  if(!x.ok){app.innerHTML=BG(P.bangjeon.cover)+'<div class="box"><h2>오늘 본 무료 풀이가 없어</h2><p>오늘의 무료 사주를 골라 봐. 하루 하나씩 열려.</p><a class="go" href="/">무료 사주 고르러 가기</a></div>';return}
  return x.json().then(result)}).catch(function(){app.innerHTML='<div class="box"><h2>잠깐 연결이 불안정해</h2><button class="go" onclick="location.reload()">다시 열기</button></div>'})}

// ----- 시작 -----
fetch('/api/me').then(function(r){return r.json()}).catch(function(){return null}).then(function(u){me=u;
 if(KEY==='today')return todayPage();
 load();var q=+(new URLSearchParams(location.search).get('s')||0);
 if(q){st.step=q;save();history.replaceState({s:q},'','?s='+q)}else{st.step=0;history.replaceState({s:0},'','?s=0')}
 draw();if(me&&q>=1&&q<7&&!ls('bkb_cp'))gate()});
})();
`;

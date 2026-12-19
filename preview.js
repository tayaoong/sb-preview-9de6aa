/* 안녕하세요체험단입니다잘부탁드립니다 미리보기판: 서버 없이 브라우저 안에서 API를 흉내 냅니다.
   가입·신청·관리자 변경은 보는 사람의 브라우저(localStorage)에만 저장됩니다. */
(function () {
  const KEY = 'sseobom_preview_v1';
  const pad = (x) => String(x).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => ymd(new Date());
  const DATA = window.__SSEOBOM_DATA__;

  // 내보낸 날로부터 지난 날짜만큼 일정을 밀어서, 언제 열어도 '모집 중'으로 보이게 함
  const shiftDays = Math.round((new Date(today()) - new Date(DATA.exported)) / 86400000);
  const shift = (s) => {
    if (!/^\d{4}-\d{2}-\d{2}/.test(s || '')) return s;
    const d = new Date(s.slice(0, 10)); d.setDate(d.getDate() + shiftDays);
    return ymd(d) + s.slice(10);
  };

  // 데이터 버전: 예시 캠페인이 바뀌면 새로 받되, 보는 사람이 만든 가입·신청·등록 캠페인은 그대로 둠
  const VER = DATA.ver || DATA.exported;
  function load() {
    const base = () => DATA.campaigns.map((c) => ({ ...c, apply_end: shift(c.apply_end), announce_date: shift(c.announce_date), review_end: shift(c.review_end), created_at: shift(c.created_at) }));
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* 새로 시작 */ }
    if (s && s.v === VER) return s;
    if (s && Array.isArray(s.campaigns)) {
      const fresh = base();
      const ids = new Set(fresh.map((c) => c.id));
      const own = s.campaigns.filter((c) => c.id >= 1000 || !ids.has(c.id) && c.owner_id);
      const keepIds = new Set([...ids, ...own.map((c) => c.id)]);
      return { ...s, v: VER, campaigns: [...fresh, ...own], apps: (s.apps || []).filter((a) => keepIds.has(a.campaign_id)) };
    }
    return { v: VER, campaigns: base(), users: [], apps: [], me: null, seq: { u: 1, a: 1, c: 1000 } };
  }
  let S = load();
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));

  const ADMIN = { id: -1, email: 'demo-admin', name: '관리자(미리보기)', role: 'admin', phone: '', address: '', blog_url: '', insta_url: '', youtube_url: '' };
  const me = () => (S.me === -1 ? ADMIN : S.users.find((u) => u.id === S.me) || null);
  const pub = (u) => { if (!u) return null; const { pw, ...rest } = u; return rest; };
  const str = (v, max = 2000) => String(v ?? '').trim().slice(0, max);
  const isUrl = (v) => /^https?:\/\/[^\s]+$/i.test(v);
  const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v);
  const appsOf = (cid) => S.apps.filter((a) => a.campaign_id === cid);
  const isLive = (c) => !c.review_status || c.review_status === 'approved';
  const companyOf = (id) => S.users.find((x) => x.id === id)?.company || '';
  const withCount = (c) => ({ ...c, applicants: appsOf(c.id).length });

  class Fail extends Error { constructor(status, msg) { super(msg); this.status = status; } }
  const fail = (s, m) => { throw new Fail(s, m); };
  const needLogin = () => me() || fail(401, '로그인이 필요합니다.');
  const needAdmin = () => (me()?.role === 'admin' ? me() : fail(403, '관리자만 볼 수 있습니다.'));
  const needOwner = () => { const u = needLogin(); return u.role === 'owner' ? u : fail(403, '광고주 회원 전용 메뉴입니다.'); };

  async function hash(pw) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('sseobom:' + pw));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  }

  const CATEGORIES = ['맛집', '뷰티', '숙박', '제품', '생활', '반려동물', '문화', '체험'];
  const TYPES = ['방문형', '배송형', '기자단'];
  const CHANNELS = ['블로그', '클립', '인스타', '릴스', '유튜브'];
  const COUNTRIES = ['한국', '일본'];
  const FIELDS = ['title', 'brand', 'category', 'type', 'channel', 'region', 'address', 'offer', 'mission', 'keywords', 'recruit_count',
    'apply_end', 'announce_date', 'review_end', 'image', 'hidden', 'intro', 'detail_images', 'visit_days', 'visit_time', 'reserve_info', 'notice', 'country'];

  function readCampaign(b) {
    const c = {
      title: str(b.title, 80), brand: str(b.brand, 40), category: str(b.category), type: str(b.type), channel: str(b.channel),
      country: str(b.country) || '한국', region: str(b.region, 30), address: str(b.address, 120), offer: str(b.offer, 300),
      mission: str(b.mission, 2000), keywords: str(b.keywords, 200),
      recruit_count: Math.max(1, Math.min(999, parseInt(b.recruit_count, 10) || 0)),
      apply_end: str(b.apply_end), announce_date: str(b.announce_date), review_end: str(b.review_end),
      image: str(b.image, 300), hidden: b.hidden ? 1 : 0, intro: str(b.intro, 3000), visit_days: str(b.visit_days, 100),
      visit_time: str(b.visit_time, 100), reserve_info: str(b.reserve_info, 1000), notice: str(b.notice, 3000),
      detail_images: str(b.detail_images, 5000).split(/\r?\n/).map((x) => x.trim()).filter(Boolean).slice(0, 20).join('\n')
    };
    if (!c.title || !c.brand || !c.offer) fail(400, '제목·브랜드·제공 내역은 꼭 입력해 주세요.');
    if (!CATEGORIES.includes(c.category)) fail(400, '카테고리를 골라 주세요.');
    if (!COUNTRIES.includes(c.country)) fail(400, '국가를 골라 주세요.');
    if (!TYPES.includes(c.type)) fail(400, '체험 유형을 골라 주세요.');
    if (c.country === '일본' && !window.PRICE.JP_TYPES.includes(c.type)) fail(400, '일본 체험단은 방문형만 등록할 수 있어요.');
    if (!CHANNELS.includes(c.channel)) fail(400, '채널을 골라 주세요.');
    if (![c.apply_end, c.announce_date, c.review_end].every(isDate)) fail(400, '날짜를 모두 입력해 주세요.');
    if (!(c.apply_end <= c.announce_date && c.announce_date <= c.review_end)) fail(400, '날짜 순서는 모집 마감 ≤ 발표일 ≤ 리뷰 마감이어야 합니다.');
    const okImg = (u) => isUrl(u) || u.startsWith('data:image/');
    if (c.image && !okImg(c.image)) fail(400, '대표 이미지 주소가 올바르지 않습니다.');
    if (c.detail_images && !c.detail_images.split('\n').every(okImg)) fail(400, '상세 이미지 주소가 올바르지 않습니다.');
    return c;
  }

  async function handle(method, url, body) {
    const u = new URL(url, location.href);
    const p = u.pathname.replace(/^.*\/api\//, '/api/');
    const q = u.searchParams;
    const seg = p.split('/').filter(Boolean); // ['api', ...]
    const t = today();

    if (p === '/api/me' && method === 'GET') return { user: pub(me()) };
    if (p === '/api/signup' && method === 'POST' && body.role === 'owner') {
      const email = str(body.email, 120).toLowerCase(), pw = String(body.password || ''), name = str(body.name, 30);
      const company = str(body.company, 40), phone = str(body.phone, 20);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, '이메일 형식을 확인해 주세요.');
      if (pw.length < 8) fail(400, '비밀번호는 8자 이상으로 해 주세요.');
      if (!company) fail(400, '상호명(가게 이름)을 입력해 주세요.');
      if (!name) fail(400, '담당자 이름을 입력해 주세요.');
      if (!phone) fail(400, '연락처를 입력해 주세요. 검수 결과를 알려 드려요.');
      if (!body.agree_terms || !body.agree_privacy) fail(400, '필수 약관에 동의해 주세요.');
      if (S.users.some((x) => x.email === email)) fail(409, '이미 가입된 이메일입니다.');
      const user = { id: S.seq.u++, email, pw: await hash(pw), name, company, phone, address: '', blog_url: '', insta_url: '', youtube_url: '', role: 'owner' };
      S.users.push(user); S.me = user.id; save();
      return { ok: true };
    }
    if (p === '/api/signup' && method === 'POST') {
      const email = str(body.email, 120).toLowerCase(), pw = String(body.password || ''), name = str(body.name, 30);
      const urls = ['blog_url', 'insta_url', 'youtube_url'].map((k) => str(body[k], 300));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, '이메일 형식을 확인해 주세요.');
      if (pw.length < 8) fail(400, '비밀번호는 8자 이상으로 해 주세요.');
      if (!name) fail(400, '이름(닉네임)을 입력해 주세요.');
      if (urls.some((x) => x && !isUrl(x))) fail(400, 'SNS 주소는 https:// 로 시작해야 합니다.');
      if (!urls.some(Boolean)) fail(400, '블로그·인스타·유튜브 중 하나 이상 입력해 주세요.');
      if (!body.agree_terms || !body.agree_privacy) fail(400, '필수 약관에 동의해 주세요.');
      if (S.users.some((x) => x.email === email)) fail(409, '이미 가입된 이메일입니다.');
      const user = { id: S.seq.u++, email, pw: await hash(pw), name, phone: str(body.phone, 20), address: '', blog_url: urls[0], insta_url: urls[1], youtube_url: urls[2], role: 'user' };
      S.users.push(user); S.me = user.id; save();
      return { ok: true };
    }
    if (p === '/api/login' && method === 'POST') {
      const email = str(body.email, 120).toLowerCase();
      const user = S.users.find((x) => x.email === email);
      if (!user || user.pw !== await hash(String(body.password || ''))) fail(401, '이메일 또는 비밀번호가 맞지 않습니다.');
      S.me = user.id; save(); return { ok: true };
    }
    if (p === '/api/logout') { S.me = null; save(); return { ok: true }; }
    if (p === '/api/me' && method === 'PUT') {
      const user = needLogin(); if (user.role === 'admin') return { ok: true };
      const name = str(body.name, 30); if (!name) fail(400, '이름(닉네임)을 입력해 주세요.');
      const urls = ['blog_url', 'insta_url', 'youtube_url'].map((k) => str(body[k], 300));
      if (urls.some((x) => x && !isUrl(x))) fail(400, 'SNS 주소는 https:// 로 시작해야 합니다.');
      if (user.role === 'owner') {
        const company = str(body.company, 40); if (!company) fail(400, '상호명(가게 이름)을 입력해 주세요.');
        Object.assign(user, { name, company, phone: str(body.phone, 20) }); save(); return { ok: true };
      }
      Object.assign(user, { name, phone: str(body.phone, 20), address: str(body.address, 200), blog_url: urls[0], insta_url: urls[1], youtube_url: urls[2] });
      save(); return { ok: true };
    }
    if (p === '/api/me' && method === 'DELETE') {
      const user = needLogin(); if (user.role === 'admin') fail(400, '관리자 계정은 탈퇴할 수 없습니다.');
      if (user.pw !== await hash(String(body.password || ''))) fail(401, '비밀번호가 맞지 않습니다.');
      if (user.role === 'owner') {
        const gone = S.campaigns.filter((c) => c.owner_id === user.id && !isLive(c)).map((c) => c.id);
        S.campaigns = S.campaigns.filter((c) => !gone.includes(c.id)); S.apps = S.apps.filter((a) => !gone.includes(a.campaign_id));
        S.campaigns.forEach((c) => { if (c.owner_id === user.id) c.owner_id = null; });
      }
      S.apps = S.apps.filter((a) => a.user_id !== user.id); S.users = S.users.filter((x) => x.id !== user.id); S.me = null; save();
      return { ok: true };
    }

    // 캠페인 목록
    if (p === '/api/campaigns' && method === 'GET') {
      let list = S.campaigns.filter((c) => !c.hidden && isLive(c));
      const eq = (k, f) => { const v = q.get(k); if (v) list = list.filter((c) => c[f] === v); };
      eq('category', 'category'); eq('type', 'type'); eq('country', 'country');
      if (q.get('channel')) { const chs = q.get('channel').split(','); list = list.filter((c) => chs.includes(c.channel)); }
      if (q.get('region')) { const rs = q.get('region').split(',').filter(Boolean); list = list.filter((c) => rs.some((r) => (c.region || '').startsWith(r))); }
      if (q.get('ids')) { const ids = q.get('ids').split(',').map(Number); list = list.filter((c) => ids.includes(c.id)); }
      if (q.get('q')) { const k = q.get('q'); list = list.filter((c) => [c.title, c.brand, c.region, c.keywords].some((x) => (x || '').includes(k))); }
      const st = q.get('status');
      if (st === 'closed') list = list.filter((c) => c.apply_end < t); else if (st !== 'all') list = list.filter((c) => c.apply_end >= t);
      list = list.map(withCount);
      const so = q.get('sort');
      list.sort(so === 'deadline' ? (a, b) => a.apply_end.localeCompare(b.apply_end) || b.id - a.id : so === 'popular' ? (a, b) => b.applicants - a.applicants : (a, b) => b.id - a.id);
      return { campaigns: list, today: t };
    }
    if (seg[1] === 'campaigns' && seg.length === 3 && method === 'GET') {
      const c = S.campaigns.find((x) => x.id === Number(seg[2]));
      const mineC = !!(c && me() && c.owner_id === me().id);
      if (!c || ((c.hidden || !isLive(c)) && me()?.role !== 'admin' && !mineC)) fail(404, '종료되었거나 없는 캠페인입니다.');
      const m = me() ? S.apps.find((a) => a.campaign_id === c.id && a.user_id === me().id) || null : null;
      const selected = appsOf(c.id).filter((a) => ['selected', 'reviewed'].includes(a.status))
        .map((a) => { const n = S.users.find((x) => x.id === a.user_id)?.name || '회원'; return n.length > 1 ? n[0] + '*'.repeat(n.length - 1) : n; });
      return { campaign: { review_status: 'approved', ...withCount(c) }, mine: m, selected: c.announce_date <= t ? selected : null, today: t, owner_view: mineC };
    }
    if (seg[1] === 'campaigns' && seg[3] === 'apply' && method === 'POST') {
      const user = needLogin();
      const c = S.campaigns.find((x) => x.id === Number(seg[2]));
      if (!c || c.hidden || !isLive(c)) fail(404, '종료되었거나 없는 캠페인입니다.');
      if (user.role === 'owner') fail(400, '광고주 계정으로는 신청할 수 없습니다. 체험단 회원으로 따로 가입해 주세요.');
      if (user.role === 'admin') fail(400, '관리자 계정으로는 신청할 수 없습니다. 위쪽 띠에서 관리자 보기를 끄고 회원으로 신청해 보세요.');
      if (c.apply_end < t) fail(400, '모집이 마감된 캠페인입니다.');
      const sns_url = str(body.sns_url, 300);
      if (!isUrl(sns_url)) fail(400, '활동할 SNS 주소를 https:// 로 시작하게 입력해 주세요.');
      if (!body.agree) fail(400, '유의사항 확인에 체크해 주세요.');
      const phone = str(body.phone, 20) || user.phone, address = str(body.address, 200) || user.address;
      if (!phone) fail(400, '연락처를 입력해 주세요. 선정 안내에 사용됩니다.');
      if (c.type === '배송형' && !address) fail(400, '배송형 캠페인은 받을 주소가 필요합니다.');
      let trip = { start: '', end: '', party: 1, eng: '' };
      if (c.country === '일본') {
        trip = { start: str(body.trip_start), end: str(body.trip_end), party: parseInt(body.party, 10) || 1, eng: str(body.eng_name, 60).toUpperCase() };
        if (!isDate(trip.start) || !isDate(trip.end) || trip.start > trip.end) fail(400, '일본 방문 예정 날짜를 입력해 주세요.');
        if (trip.start < c.announce_date || trip.end > c.review_end) fail(400, `방문 예정일은 선정 발표일(${c.announce_date}) 이후, 리뷰 마감일(${c.review_end}) 이전이어야 합니다.`);
        if (trip.party < 1 || trip.party > 2) fail(400, '방문 인원은 최대 2명입니다.');
        if (!/^[A-Z ]{2,60}$/.test(trip.eng)) fail(400, '현지 예약용 영문 이름을 여권과 같게 입력해 주세요.');
       if (!body.agree_overseas) fail(400, '일본 업체에 예약 정보를 전달하는 데 동의해 주세요.');
      }
      if (S.apps.some((a) => a.campaign_id === c.id && a.user_id === user.id)) fail(409, '이미 신청한 캠페인입니다.');
      user.phone = phone; user.address = address;
      S.apps.push({ id: S.seq.a++, campaign_id: c.id, user_id: user.id, status: 'applied', sns_url, message: str(body.message, 1000), review_url: '',
        created_at: new Date().toISOString().slice(0, 19).replace('T', ' '), trip_start: trip.start, trip_end: trip.end, party: trip.party, eng_name: trip.eng });
      save(); return { ok: true };
    }

    // 내 신청
    if (p === '/api/my/applications' && method === 'GET') {
      const user = needLogin();
      const rows = S.apps.filter((a) => a.user_id === user.id).sort((a, b) => b.id - a.id).map((a) => {
        const c = S.campaigns.find((x) => x.id === a.campaign_id) || {};
        return { ...a, campaign_id: c.id, country: c.country, region: c.region, title: c.title, brand: c.brand, category: c.category, type: c.type,
          channel: c.channel, image: c.image, apply_end: c.apply_end, announce_date: c.announce_date, review_end: c.review_end };
      });
      return { applications: rows, today: t };
    }
    if (seg[1] === 'my' && seg[2] === 'applications' && seg.length === 4 && method === 'DELETE') {
      const user = needLogin();
      const a = S.apps.find((x) => x.id === Number(seg[3]) && x.user_id === user.id) || fail(404, '신청 내역이 없습니다.');
      const c = S.campaigns.find((x) => x.id === a.campaign_id);
      if (a.status !== 'applied' || c.apply_end < t) fail(400, '모집 기간이 끝나 취소할 수 없습니다.');
      S.apps = S.apps.filter((x) => x !== a); save(); return { ok: true };
    }
    if (seg[1] === 'my' && seg[4] === 'review' && method === 'POST') {
      const user = needLogin();
      const a = S.apps.find((x) => x.id === Number(seg[3]) && x.user_id === user.id) || fail(404, '신청 내역이 없습니다.');
      if (!['selected', 'reviewed'].includes(a.status)) fail(400, '선정된 캠페인만 리뷰를 등록할 수 있습니다.');
      const url = str(body.review_url, 300); if (!isUrl(url)) fail(400, '리뷰 주소를 https:// 로 시작하게 입력해 주세요.');
      a.review_url = url; a.status = 'reviewed'; save(); return { ok: true };
    }

    // 1:1 문의 (데모: 이 브라우저에만)
    if (p === '/api/inquiries' && method === 'POST') {
      const email = str(body.email, 120), title = str(body.title, 80), text = str(body.body, 2000);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, '이메일 형식을 확인해 주세요.');
      if (!title || !text) fail(400, '제목과 내용을 적어 주세요.');
      S.inq = S.inq || []; S.inq.unshift({ id: (S.inq[0]?.id || 0) + 1, email, kind: str(body.kind, 30), title, body: text, done: 0, created_at: new Date().toISOString().slice(0, 19).replace('T', ' ') });
      save(); return { ok: true, notice: talkUrl() ? '데모라서 문의가 전달되지 않아요. 카톡 상담으로 남겨 주세요' : '데모라서 문의가 전달되지 않아요' };
    }
    if (p === '/api/admin/inquiries' && method === 'GET') { needAdmin(); return { inquiries: S.inq || [] }; }
    if (seg[1] === 'admin' && seg[2] === 'inquiries' && method === 'PUT') { needAdmin(); const q = (S.inq || []).find((x) => x.id === Number(seg[3])); if (q) q.done = body.done ? 1 : 0; save(); return { ok: true }; }

    // 사진 올리기 (광고주·관리자)
    if (p === '/api/admin/upload') {
      if (!['admin', 'owner'].includes(me()?.role)) fail(403, '광고주·관리자만 사진을 올릴 수 있습니다.');
      const file = body instanceof FormData ? body.get('image') || [...body.values()].find((v) => v instanceof File) : null;
      if (!file) fail(400, '이미지 파일을 골라 주세요.');
      if (file.size > 1.5 * 1024 * 1024) fail(400, '데모에서는 1.5MB 이하 사진만 올릴 수 있어요.');
      const url = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(file); });
      return { url };
    }

    // 광고주 센터 (데모라서 등록하면 바로 게시)
    const counts = (c) => ({ ...withCount(c), review_status: c.review_status || 'approved', reject_reason: c.reject_reason || '',
      price_unit: c.price_unit || 0, price_total: c.price_total || 0, currency: c.currency || 'KRW', pay_status: c.pay_status || 'free',
      selected: appsOf(c.id).filter((a) => ['selected', 'reviewed'].includes(a.status)).length,
      reviewed: appsOf(c.id).filter((a) => a.status === 'reviewed').length });
    const applicantsOf = (c, full) => appsOf(c.id).map((a) => {
      const usr = S.users.find((x) => x.id === a.user_id) || {};
      const picked = full || ['selected', 'reviewed'].includes(a.status);
      return { ...a, name: usr.name, email: full ? usr.email : '', phone: picked ? usr.phone : '', address: picked ? usr.address : '',
        eng_name: picked ? a.eng_name : '', done_reviews: S.apps.filter((x) => x.user_id === a.user_id && x.status === 'reviewed').length };
    });
    if (seg[1] === 'owner') {
      const user = needOwner();
      const own = (id) => S.campaigns.find((x) => x.id === Number(id) && x.owner_id === user.id) || fail(404, '내 캠페인이 아닙니다.');
      if (p === '/api/owner/campaigns' && method === 'GET') return { campaigns: S.campaigns.filter((c) => c.owner_id === user.id).sort((a, b) => b.id - a.id).map(counts), today: t };
      if (p === '/api/owner/campaigns' && method === 'POST') {
        const c = readCampaign({ ...body, hidden: false });
        const q = window.PRICE.quote(c.country, c.type, c.recruit_count, !S.campaigns.some((x) => x.owner_id === user.id));
        if (q.count < q.min) fail(400, `모집 인원은 최소 ${q.min}명부터예요.`);
        const id = S.seq.c++;
        S.campaigns.push({ id, ...c, owner_id: user.id, review_status: 'approved', reject_reason: '', price_unit: q.unit, price_total: q.total, currency: q.currency, pay_status: q.total ? 'paid' : 'free', created_at: new Date().toISOString().slice(0, 19).replace('T', ' ') });
        save(); return { ok: true, id, notice: `데모라서 입금 없이 바로 게시됐어요. 실제로는 광고비${q.total ? ` ${window.PRICE.money(q.total, q.currency)}` : ''} 입금·검수 후 게시돼요` };
      }
      if (seg[2] === 'campaigns' && seg.length === 4) {
        const c = own(seg[3]);
        if (isLive(c)) fail(400, method === 'DELETE' ? '게시 중인 캠페인은 운영팀에 종료 요청해 주세요.' : '게시 중인 캠페인은 직접 수정할 수 없습니다. 운영팀에 수정 요청해 주세요.');
        if (method === 'PUT') { const n = readCampaign({ ...body, hidden: false }); FIELDS.forEach((f) => { c[f] = n[f]; }); c.review_status = 'pending'; c.reject_reason = ''; save(); return { ok: true }; }
        if (method === 'DELETE') { S.campaigns = S.campaigns.filter((x) => x !== c); S.apps = S.apps.filter((a) => a.campaign_id !== c.id); save(); return { ok: true }; }
      }
      if (seg[2] === 'campaigns' && seg[4] === 'applications') { const c = own(seg[3]); return { campaign: counts(c), applications: applicantsOf(c, false) }; }
      if (seg[2] === 'applications' && method === 'PUT') {
        const a = S.apps.find((x) => x.id === Number(seg[3]) && S.campaigns.some((c) => c.id === x.campaign_id && c.owner_id === user.id)) || fail(404, '신청 내역이 없습니다.');
        if (!['applied', 'selected', 'rejected'].includes(body.status)) fail(400, '상태 값이 올바르지 않습니다.');
        a.status = body.status; save(); return { ok: true };
      }
    }

    // 관리자
    if (seg[1] === 'admin') {
      needAdmin();
      if (p === '/api/admin/stats') return {
        users: S.users.filter((u) => u.role === 'user').length, owners: S.users.filter((u) => u.role === 'owner').length,
        pendingCampaigns: S.campaigns.filter((c) => c.review_status === 'pending').length,
        open: S.campaigns.filter((c) => c.apply_end >= t && !c.hidden && isLive(c)).length, applications: S.apps.length,
        pendingReviews: S.apps.filter((a) => a.status === 'selected').length, reviews: S.apps.filter((a) => a.status === 'reviewed').length
      };
      if (p === '/api/admin/campaigns' && method === 'GET') {
        return { campaigns: [...S.campaigns].sort((a, b) => (b.review_status === 'pending') - (a.review_status === 'pending') || b.id - a.id)
          .map((c) => ({ ...counts(c), owner_company: companyOf(c.owner_id), owner_phone: S.users.find((x) => x.id === c.owner_id)?.phone || '' })), today: t };
      }
      if (p === '/api/admin/campaigns' && method === 'POST') {
        const c = readCampaign(body); const id = S.seq.c++;
        S.campaigns.push({ id, ...c, review_status: 'approved', created_at: new Date().toISOString().slice(0, 19).replace('T', ' ') }); save(); return { ok: true, id };
      }
      if (seg[2] === 'campaigns' && seg[4] === 'review' && method === 'PUT') {
        const c = S.campaigns.find((x) => x.id === Number(seg[3])) || fail(404, '종료되었거나 없는 캠페인입니다.');
        if (!['approved', 'rejected', 'pending'].includes(body.status)) fail(400, '검수 상태 값이 올바르지 않습니다.');
        const reason = body.status === 'rejected' ? str(body.reason, 300) : '';
        if (body.status === 'rejected' && !reason) fail(400, '반려 사유를 적어 주세요. 광고주에게 그대로 보여집니다.');
        if (body.status === 'approved' && c.pay_status === 'unpaid' && !body.paid) fail(400, '입금 확인 후 승인할 수 있어요.');
        if (body.paid && c.pay_status === 'unpaid') c.pay_status = 'paid';
        c.review_status = body.status; c.reject_reason = reason; save(); return { ok: true };
      }
      if (seg[2] === 'campaigns' && seg.length === 4) {
        const c = S.campaigns.find((x) => x.id === Number(seg[3])) || fail(404, '종료되었거나 없는 캠페인입니다.');
        if (method === 'PUT') { const n = readCampaign(body); FIELDS.forEach((f) => { c[f] = n[f]; }); save(); return { ok: true }; }
        if (method === 'DELETE') { S.campaigns = S.campaigns.filter((x) => x !== c); S.apps = S.apps.filter((a) => a.campaign_id !== c.id); save(); return { ok: true }; }
      }
      if (seg[2] === 'campaigns' && seg[4] === 'applications') {
        const c = S.campaigns.find((x) => x.id === Number(seg[3])) || fail(404, '종료되었거나 없는 캠페인입니다.');
        return { campaign: counts(c), applications: applicantsOf(c, true) };
      }
      if (seg[2] === 'applications' && method === 'PUT') {
        const a = S.apps.find((x) => x.id === Number(seg[3])) || fail(404, '신청 내역이 없습니다.');
        if (!['applied', 'selected', 'rejected', 'reviewed'].includes(body.status)) fail(400, '상태 값이 올바르지 않습니다.');
        a.status = body.status; save(); return { ok: true };
      }
    }
    fail(404, '미리보기에서는 지원하지 않는 기능입니다.');
  }

  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url;
    if (!/(^|\/)api\//.test(new URL(url, location.href).pathname)) return realFetch(input, init);
    let body = {};
    if (init.body instanceof FormData) body = init.body;
    else if (init.body) { try { body = JSON.parse(init.body); } catch (e) { body = {}; } }
    const method = (init.method || 'GET').toUpperCase();
    // 가입 폼은 FormData로 옴 → 일반 객체로 (업로드는 FormData 그대로)
    if (body instanceof FormData && !/\/upload$/.test(url)) body = Object.fromEntries(body);
    try {
      const data = await handle(method, url, body);
      return new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } });
    } catch (e) {
      const status = e instanceof Fail ? e.status : 500;
      return new Response(JSON.stringify({ error: e.message || '일시적인 오류입니다.' }), { status, headers: { 'Content-Type': 'application/json' } });
    }
  };

  // 위쪽 미리보기 띠
  // 관리자 화면 버튼은 비밀 링크(?admin=코드)로 한 번 연 브라우저에서만 보임.
  // 데모는 가짜 데이터·각자 브라우저 저장이라 실제 보안 장치는 아니고, 광고주에게 관리자 버튼을 안 보이게 하는 용도.
  const ADMIN_FLAG = 'ancheja_demo_admin';
  const ADMIN_HASH = '549fc3c314ae24d5e8d4b3d8092e703968579e77563e9dc48b0ccce2e7789969';
  async function checkAdminLink() {
    const u = new URL(location.href); const code = u.searchParams.get('admin');
    if (code === null) return;
    const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ancheja-admin:' + code)))].map((x) => x.toString(16).padStart(2, '0')).join('');
    if (code === 'off') localStorage.removeItem(ADMIN_FLAG); else if (h === ADMIN_HASH) localStorage.setItem(ADMIN_FLAG, '1');
    u.searchParams.delete('admin'); history.replaceState(null, '', u.pathname + u.search + u.hash);
    document.querySelector('.pv-bar')?.remove(); bar();
  }
  if (S.me === -1 && !localStorage.getItem(ADMIN_FLAG)) { S.me = null; save(); }

  const talkUrl = () => (typeof SITE !== 'undefined' && SITE.kakao) || '';
  function bar() {
    const el = document.createElement('div');
    el.className = 'pv-bar';
    const admin = S.me === -1;
    const canAdmin = localStorage.getItem(ADMIN_FLAG) === '1';
    el.innerHTML = `<span><b>데모 버전</b> 가입·신청·캠페인 등록은 이 브라우저에만 저장돼요</span>
      ${talkUrl() ? `<a class="pv-talk" href="${talkUrl()}" target="_blank" rel="noopener noreferrer">실제 입점 상담</a>` : `<a class="pv-talk" href="#/biz">광고주 안내</a>`}
      ${canAdmin ? `<button type="button">${admin ? '회원 화면으로' : '관리자 화면 보기'}</button>` : ''}`;
    const btn = el.querySelector('button');
    if (btn) btn.onclick = () => {
      S = load(); S.me = admin ? null : -1; save();
      // 주소만 바꾸고(화면 전환 없이) 새로고침 → 로그인 화면이 잠깐 비치지 않게
      history.replaceState(null, '', location.pathname + (admin ? '#/' : '#/admin'));
      location.reload();
    };
    document.body.prepend(el);
  }
  const css = document.createElement('style');
  css.textContent = `.pv-bar{display:flex;align-items:center;justify-content:center;gap:12px;padding:7px 14px;background:#111;color:#fff;font-size:13px;position:relative;z-index:60}
    .pv-bar b{color:#FF4D1F;margin-right:6px}.pv-bar button{border:1px solid rgba(255,255,255,.35);background:none;color:#fff;font:inherit;font-size:12.5px;padding:3px 10px;border-radius:999px;cursor:pointer}
    .pv-bar button:hover{background:rgba(255,255,255,.12)}.pv-talk{color:#fff;background:#FF4D1F;font-weight:700;font-size:12.5px;padding:3px 11px;border-radius:999px;white-space:nowrap}@media(max-width:768px){.pv-bar{font-size:12px;gap:8px}.pv-bar>span{flex:1;min-width:0}}`;
  document.head.appendChild(css);
  const start = () => { bar(); checkAdminLink(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

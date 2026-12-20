// 안녕하세요체험단입니다잘부탁드립니다 - 화면
// ─────────────────────────────────────────────
// 사업자 정보: 실제 운영 전에 채워 주세요. 빈 칸은 화면에 나오지 않습니다.
const SITE = {
  company: '',        // 상호
  ceo: '',            // 대표자
  bizNo: '',          // 사업자등록번호
  mailOrderNo: '',    // 통신판매업 신고번호
  address: '',        // 사업장 주소
  email: '',          // 고객 문의 이메일
  tel: '',            // 고객센터 번호
  privacyOfficer: '', // 개인정보 보호책임자
  kakao: 'https://open.kakao.com/o/sMWLfd2i',         // 카카오톡 오픈채팅 링크 (예: 'https://open.kakao.com/o/xxxx') — 넣으면 '카톡 상담' 버튼이 생겨요
  bank: '토스뱅크 1002-7048-6967',           // 광고비 입금 계좌 (예: '국민 000000-00-000000 예금주 홍길동')
  termsDate: '2026-12-19'
};
// ─────────────────────────────────────────────

const $app = document.getElementById('app');
const state = { user: null, timers: [], observers: [], cleanup: [] };
const CATS = ['맛집', '뷰티', '숙박', '제품', '생활', '반려동물', '문화'];
const ALL_CATS = [...CATS, '체험'];
const JP_CATS = ['맛집', '숙박', '체험'];
const JP_CITIES = ['도쿄', '오사카', '교토', '후쿠오카', '하코네', '야마나시'];
const isJP = (c) => c && c.country === '일본';
const TYPES = ['방문형', '배송형', '기자단'];
const CHANNELS = ['블로그', '클립', '인스타', '릴스', '유튜브'];
// 지역 두 단계: 시·도 → 세부 지역(묶음 이름: 실제 시·군·구 목록)
const REGION_TREE = {
  서울: { '강남·논현': ['강남'], '서초·방배': ['서초'], '잠실·송파': ['송파'], '성수·건대': ['성동', '광진'], '홍대·연남·합정': ['마포'], '신촌·이대': ['서대문'], '이태원·용산': ['용산'], '종로·광화문': ['종로'], '명동·을지로': ['중구'], '여의도·영등포': ['영등포'], '강서·마곡': ['강서'], '관악·동작': ['관악', '동작'], '구로·금천': ['구로', '금천'], '강동·천호': ['강동'], '동대문·성북': ['동대문', '성북', '중랑'], '노원·도봉': ['노원', '도봉', '강북'], '은평·양천': ['은평', '양천'] },
  경기: { '분당·판교': ['분당', '성남'], '수원': ['수원'], '용인': ['용인'], '일산·고양': ['고양', '일산'], '부천': ['부천'], '안양·과천': ['안양', '과천'], '하남·구리': ['하남', '구리'], '김포': ['김포'], '파주': ['파주'], '동탄·화성': ['화성', '동탄'], '평택': ['평택'], '의정부': ['의정부'], '광명': ['광명'], '안산·시흥': ['안산', '시흥'], '남양주': ['남양주'], '가평·양평': ['가평', '양평'] },
  인천: { '송도·연수': ['연수', '송도'], '부평': ['부평'], '구월·남동': ['남동'], '청라·서구': ['서구', '청라'], '영종·중구': ['중구', '영종'], '미추홀': ['미추홀'], '계양': ['계양'], '강화': ['강화'] },
  부산: { '해운대': ['해운대'], '서면': ['부산진', '서면'], '광안리·수영': ['수영', '광안'], '남포·중구': ['중구', '남포'], '기장': ['기장'], '동래': ['동래'], '사하·다대포': ['사하'], '영도': ['영도'] },
  대구: { '동성로·중구': ['중구'], '수성': ['수성'], '동구': ['동구'], '북구': ['북구'], '달서': ['달서'], '달성': ['달성'] },
  대전: { '둔산·서구': ['서구', '둔산'], '유성': ['유성'], '중구': ['중구'], '동구': ['동구'], '대덕': ['대덕'] },
  광주: { '상무·서구': ['서구', '상무'], '충장로·동구': ['동구'], '북구': ['북구'], '광산': ['광산'], '남구': ['남구'] },
  울산: { '남구': ['남구'], '중구': ['중구'], '동구': ['동구'], '북구': ['북구'], '울주': ['울주'] },
  세종: {},
  강원: { '강릉': ['강릉'], '속초·양양': ['속초', '양양'], '춘천': ['춘천'], '원주': ['원주'], '평창': ['평창'], '동해·삼척': ['동해', '삼척'], '홍천': ['홍천'] },
  충북: { '청주': ['청주'], '충주': ['충주'], '제천·단양': ['제천', '단양'] },
  충남: { '천안': ['천안'], '아산': ['아산'], '공주·부여': ['공주', '부여'], '보령·태안': ['보령', '태안'], '서산·당진': ['서산', '당진'] },
  전북: { '전주': ['전주'], '군산': ['군산'], '익산': ['익산'], '남원': ['남원'], '부안·고창': ['부안', '고창'] },
  전남: { '여수': ['여수'], '순천': ['순천'], '목포': ['목포'], '담양': ['담양'], '광양': ['광양'], '나주': ['나주'] },
  경북: { '경주': ['경주'], '포항': ['포항'], '안동': ['안동'], '구미': ['구미'], '영덕·울진': ['영덕', '울진'] },
  경남: { '창원·마산': ['창원', '마산'], '김해': ['김해'], '진주': ['진주'], '통영·거제': ['통영', '거제'], '양산': ['양산'], '남해': ['남해'] },
  제주: { '제주시': ['제주시'], '서귀포': ['서귀포'], '애월·한림': ['애월', '한림'], '성산·구좌': ['성산', '구좌'] },
};
// '서울' 또는 '서울 성수·건대' → 서버로 보낼 앞머리 목록
// 여러 개 고르기: 주소에는 쉼표로 이어서 저장 ('서울 성수·건대,서울 홍대·연남·합정')
const splitList = (v) => String(v || '').split(',').map((x) => x.trim()).filter(Boolean);
const regionPrefixes = (v) => [...new Set(splitList(v).flatMap((one) => {
  const [sido, grp] = one.split(' ');
  const d = grp && REGION_TREE[sido]?.[grp];
  return d ? d.map((x) => `${sido} ${x}`) : [sido];
}))].join(',');
const multiLabel = (list, all, fmt = (x) => x) => !list.length ? all : list.length === 1 ? fmt(list[0]) : `${fmt(list[0])} 외 ${list.length - 1}`;
const regionLabel = (v) => multiLabel(splitList(v), '지역 전체', (x) => x.replace(' ', ' · '));
// 광고주 폼용: 시·도별 시·군·구
const DISTRICTS = Object.fromEntries(Object.entries(REGION_TREE).map(([k, g]) => [k, [...new Set(Object.values(g).flat())]]));
const REGIONS = ['서울', '경기', '인천', '부산', '대구', '대전', '광주', '울산', '세종', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'];
const ST = { applied: '신청완료', selected: '선정', rejected: '미선정', reviewed: '리뷰완료' };
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
const DISCLOSE = '본 포스팅은 안체잘부를 통해 업체로부터 제품(서비스)을 무상으로 제공받아 작성되었습니다.';

// ───────── 도구 ─────────
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (u) => (/^https?:\/\//i.test(u || '') || /^\/uploads\//.test(u || '') || /^data:image\//.test(u || '') ? u : '');
const lines = (s) => String(s || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

async function api(path, opts = {}) {
  const isForm = opts.body instanceof FormData;
  const res = await fetch(path, {
    method: opts.method || 'GET',
    headers: opts.body && !isForm ? { 'Content-Type': 'application/json' } : {},
    body: opts.body ? (isForm ? opts.body : JSON.stringify(opts.body)) : undefined,
    credentials: 'same-origin'
  });
  let data = {};
  try { data = await res.json(); } catch (e) { /* 빈 응답 */ }
  if (!res.ok) throw new Error(data.error || '일시적인 오류입니다. 잠시 후 다시 시도해 주세요.');
  return data;
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), 2000);
}
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg || '복사했습니다'); }
  catch (e) { toast('복사하지 못했습니다. 길게 눌러 직접 복사해 주세요.'); }
}
function d0(s) { return new Date(s + 'T00:00:00'); }
function left(end, today) { return Math.round((d0(end) - d0(today)) / 86400000); }
function md(s) { const d = d0(s); return `${d.getMonth() + 1}.${d.getDate()}(${WEEK[d.getDay()]})`; }
function mdLong(s) { const d = d0(s); return `${d.getMonth() + 1}월 ${d.getDate()}일(${WEEK[d.getDay()]})`; }
function ddayTag(end, today) {
  const n = left(end, today);
  if (n < 0) return '<span class="dday end">마감</span>';
  if (n === 0) return '<span class="dday urgent">오늘 마감</span>';
  if (n <= 2) return `<span class="dday urgent">D-${n}</span>`;
  return `<span class="dday">D-${n}</span>`;
}
function chIcon(ch) {
  if (ch === '블로그') return '<i class="chi blog">B</i>';
  if (ch === '클립') return '<i class="chi clip"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z"/></svg></i>';
  if (ch === '릴스') return '<i class="chi insta"><svg viewBox="0 0 24 24"><path d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 2v2h12V6zm4 5v6l5-3z"/></svg></i>';
  if (ch === '인스타') return '<i class="chi insta"><svg viewBox="0 0 24 24"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8a3 3 0 1 1 0-6 3 3 0 0 1 0 6z"/><circle cx="17.5" cy="6.5" r="1.5"/></svg></i>';
  return '<i class="chi yt"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></i>';
}
function shortRegion(r) { return String(r || '').split(' ').slice(-1)[0]; }
function titleHTML(c) {
  const rg = isJP(c) ? String(c.region || '').split(' ')[0] : shortRegion(c.region);
  return `${c.region ? `<span class="rg">[${esc(rg)}]</span> ` : ''}${esc(c.title)}`;
}
function statusTag(s) { return `<span class="st st-${esc(s)}">${ST[s] || esc(s)}</span>`; }
function go(h) { location.hash = h; }
function hashParams() { const i = location.hash.indexOf('?'); return new URLSearchParams(i >= 0 ? location.hash.slice(i + 1) : ''); }

// ───────── 찜 (이 기기에 저장) ─────────
const likes = {
  get() { try { return JSON.parse(localStorage.getItem('sseobom_likes') || '[]'); } catch (e) { return []; } },
  has(id) { return this.get().includes(Number(id)); },
  toggle(id) {
    id = Number(id);
    const l = this.get();
    const on = !l.includes(id);
    const next = on ? [id, ...l] : l.filter((x) => x !== id);
    localStorage.setItem('sseobom_likes', JSON.stringify(next.slice(0, 100)));
    renderUser();
    return on;
  }
};
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-like]');
  if (!b) return;
  e.preventDefault();
  e.stopPropagation();
  const on = likes.toggle(b.dataset.like);
  $$(`[data-like="${b.dataset.like}"]`).forEach((x) => {
    x.classList.toggle('on', on);
    x.classList.remove('pop');
    void x.offsetWidth;
    if (on) x.classList.add('pop');
  });
  toast(on ? '찜 목록에 담았어요' : '찜을 해제했어요');
});

// ───────── 이미지·등장 효과 ─────────
function wireImgs(root = document) {
  $$('img[data-fade]', root).forEach((img) => {
    const ok = () => img.classList.add('ok');
    if (img.complete && img.naturalWidth) ok(); else img.addEventListener('load', ok, { once: true });
  });
}
function reveal(root = document) {
  const io = new IntersectionObserver((ents) => {
    let i = 0;
    ents.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.style.transitionDelay = `${(i++ % 4) * 70}ms`;
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -40px 0px' });
  $$('.card:not(.in)', root).forEach((c) => io.observe(c));
  state.observers.push(io);
  wireImgs(root);
}

// ───────── 카드 ─────────
function card(c, today) {
  const n = left(c.apply_end, today);
  const ratio = c.recruit_count ? c.applicants / c.recruit_count : 0;
  const img = safeUrl(c.image);
  return `<a class="card" href="#/c/${c.id}"><div class="tk">
    <div class="thumb ${n < 0 ? 'closed' : ''}">
      ${img ? `<img data-fade src="${esc(img.replace('w=1200', 'w=600'))}" alt="" loading="lazy">` : `<div class="noimg">${esc(c.brand)}</div>`}
      ${ddayTag(c.apply_end, today)}
      ${isJP(c) ? '<span class="jp"><i></i>JAPAN</span>' : ''}
      <button class="like ${likes.has(c.id) ? 'on' : ''}" data-like="${c.id}" aria-label="찜하기">${HEART}</button>
    </div>
    <div class="cb">
      <div class="ch-line">${chIcon(c.channel)}${esc(c.channel)} · ${esc(c.type)}</div>
      <div class="ct">${titleHTML(c)}</div>
      <div class="co">${esc(c.offer)}</div>
    </div>
    <div class="tk-stub"><span class="tk-no">체험권 No.${String(c.id).padStart(4, '0')}</span><div class="cc"><span>신청 <b>${c.applicants}</b> / ${c.recruit_count}명</span>${ratio >= 2 ? `<span class="hot">경쟁 ${ratio.toFixed(1)}:1</span>` : ''}</div></div>
  </div></a>`;
}
function skeleton(n) {
  return Array.from({ length: n }, () => '<div class="card sk"><div class="tk"><div class="thumb"></div><div class="cb"><div class="bar-sk"></div><div class="bar-sk s"></div></div><div class="tk-stub"></div></div></div>').join('');
}

// ───────── 헤더 ─────────
function renderUser() {
  const el = $('#hd-user');
  const lc = likes.get().length;
  const searchBtn = '<button class="m-search" id="m-search" aria-label="검색"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>';
  if (!state.user) {
    el.innerHTML = `${searchBtn}<a href="#/help" class="txt owner-lk mini-lk">고객센터</a><a href="#/owner" class="txt owner-lk">광고주 센터</a><a href="#/my?tab=like" class="txt heart-count">찜${lc ? `<em>${lc}</em>` : ''}</a><a href="#/login">로그인</a><a href="#/signup" class="join">회원가입</a>`;
  } else {
    el.innerHTML = `${searchBtn}<a href="#/my?tab=like" class="txt heart-count">찜${lc ? `<em>${lc}</em>` : ''}</a>
      ${state.user.role === 'admin' ? '<a href="#/admin">관리자</a>' : state.user.role === 'owner' ? '<a href="#/owner">광고주 센터</a>' : '<a href="#/my">내 체험</a>'}
      <button id="logout" class="txt">로그아웃</button>`;
    $('#logout').onclick = async () => {
      await api('/api/logout', { method: 'POST' });
      state.user = null;
      renderUser();
      toast('로그아웃되었습니다');
      go('#/');
    };
  }
  $('#m-search').onclick = () => { const f = $('#hd-search'); f.classList.toggle('open'); if (f.classList.contains('open')) $('#hd-q').focus(); };
}

const GNB = [['home', '홈'], ['japan', '일본 체험'], ['|'], ...CATS.map((c) => [c, c]), ['|'], ['기자단', '기자단'], ['deadline', '마감임박']];
function renderGnb() {
  $('#gnb').innerHTML = GNB.map(([k, l]) => (k === '|' ? '<span class="sep"></span>'
    : `<button data-g="${esc(k)}" class="${k === 'deadline' ? 'hot' : k === 'japan' ? 'jp-g' : ''}">${k === 'japan' ? '<i></i>' : ''}${esc(l)}</button>`)).join('') + '<span class="gnb-bar"></span>';
  $$('#gnb [data-g]').forEach((b) => b.onclick = () => {
    const k = b.dataset.g;
    if (k === 'home') go('#/');
    else if (k === '기자단') go('#/list?type=기자단');
    else if (k === 'deadline') go('#/list?sort=deadline');
    else if (k === 'japan') go('#/japan');
    else go(`#/list?cat=${encodeURIComponent(k)}`);
  });
}
function moveBar(container, btn) {
  const bar = $('.gnb-bar', container);
  if (!bar) return;
  if (!btn) { bar.style.width = '0'; return; }
  bar.style.left = `${btn.offsetLeft + 12}px`;
  bar.style.width = `${btn.offsetWidth - 24}px`;
}
function markGnb() {
  const h = location.hash.replace(/\?.*$/, '') || '#/';
  const p = hashParams();
  let key = null;
  if (h === '#/' || h === '') key = 'home';
  else if (h === '#/japan') key = 'japan';
  else if (h === '#/list') key = p.get('cat') || (p.get('type') === '기자단' ? '기자단' : p.get('sort') === 'deadline' ? 'deadline' : null);
  $$('#gnb [data-g]').forEach((b) => b.classList.toggle('on', b.dataset.g === key));
  const on = $('#gnb .on');
  moveBar($('#gnb'), on);
  // 메뉴 줄만 옆으로 밀기 (scrollIntoView는 페이지까지 위아래로 움직여서 쓰지 않음)
  const g = $('#gnb');
  if (on && g.scrollWidth > g.clientWidth) g.scrollTo({ left: on.offsetLeft - (g.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' });
}
window.addEventListener('scroll', () => $('#hd').classList.toggle('scrolled', scrollY > 4), { passive: true });
// 상세 탭이 헤더 바로 밑에 딱 붙도록 실제 헤더 높이를 씀 (1px 틈 사이로 글이 비치는 것 방지)
new ResizeObserver(() => document.documentElement.style.setProperty('--hd-h', `${Math.round($('#hd').getBoundingClientRect().height)}px`)).observe($('#hd'));
window.addEventListener('resize', () => markGnb());
$('#hd-search').onsubmit = (e) => {
  e.preventDefault();
  const q = $('#hd-q').value.trim();
  $('#hd-search').classList.remove('open');
  go(q ? `#/list?q=${encodeURIComponent(q)}` : '#/list');
};

function renderFooter() {
  const f = [
    ['상호', SITE.company], ['대표', SITE.ceo], ['사업자등록번호', SITE.bizNo], ['통신판매업신고', SITE.mailOrderNo],
    ['주소', SITE.address], ['고객센터', SITE.tel], ['이메일', SITE.email], ['개인정보보호책임자', SITE.privacyOfficer]
  ].filter(([, v]) => v);
  $('#ft-info').innerHTML = f.length ? f.map(([k, v]) => `<span>${k} ${esc(v)}</span>`).join('') : '';
}

// ───────── 홈 ─────────
const BANNERS = [
  { img: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1800&q=75&auto=format&fit=crop', lb: 'NEW · 일본 체험단', h: '교토에서 기모노 입고,\n말차까지 체험단으로', p: '현지 예약은 저희가 대신 · 일본어 몰라도 OK', to: '#/japan' },
  { img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1800&q=75&auto=format&fit=crop', lb: '연말 모임', h: '송년회 장소,\n체험단으로 먼저 가보기', p: '서울·경기 맛집 체험 지금 모집 중', to: '#/list?cat=맛집' },
  { img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1800&q=75&auto=format&fit=crop', lb: '겨울 여행', h: '주중 1박 숙박 체험\n이번 주에 마감돼요', p: '전주 부티크 스테이 · 강릉 오션뷰 풀빌라', to: '#/list?cat=숙박' },
  { img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=1800&q=75&auto=format&fit=crop', lb: '뷰티', h: '건조한 겨울 피부엔\n본품 그대로 받아보기', p: '페이스 오일 · 진정 앰플 배송형 체험', to: '#/list?cat=뷰티' }
];
const QI = {
  '맛집': '<path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2.5 1-4 3.5-4 7v3h4"/>',
  '뷰티': '<path d="M9 3h6v4H9zM8 7h8l1 3v10a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V10z"/><path d="M7 13h10"/>',
  '숙박': '<path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/>',
  '제품': '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  '생활': '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  '반려동물': '<circle cx="5.5" cy="10" r="2"/><circle cx="9.5" cy="5.5" r="2"/><circle cx="14.5" cy="5.5" r="2"/><circle cx="18.5" cy="10" r="2"/><path d="M12 11c-3 0-6 4-6 7 0 2 2 3 3.5 2.5S11 20 12 20s1 .9 2.5.5S18 20 18 18c0-3-3-7-6-7z"/>',
  '문화': '<path d="M4 7a2 2 0 0 0 0 4v6h16v-6a2 2 0 0 1 0-4V5H4z"/><path d="M10 5v14" stroke-dasharray="2 2"/>',
  '기자단': '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'
};

async function viewHome() {
  $app.innerHTML = `
    <div class="wrap">
      <section class="banner" id="banner">
        ${BANNERS.map((b, i) => `<a class="slide ${i === 0 ? 'on' : ''}" href="${b.to}">
          <img src="${b.img}" alt="">
          <div class="slide-txt"><span class="lb">${esc(b.lb)}</span><h2>${esc(b.h)}</h2><p>${esc(b.p)}</p></div></a>`).join('')}
        <div class="bn-ctrl"><button data-bn="-1" aria-label="이전"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="m15 6-6 6 6 6"/></svg></button>
          <span><b id="bn-i">1</b> / ${BANNERS.length}</span>
          <button data-bn="1" aria-label="다음"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="m9 6 6 6-6 6"/></svg></button></div>
        <div class="bn-progress" id="bn-pg"></div>
      </section>
      <nav class="quick">${[...CATS, '기자단'].map((c) => `<button data-q="${c}"><span class="qi"><svg viewBox="0 0 24 24">${QI[c]}</svg></span>${c}</button>`).join('')}</nav>

      <section class="sec">
        <div class="sec-hd"><div><h2>오늘·내일 마감<small id="dl-n"></small></h2><p>놓치면 다음 모집까지 기다려야 해요</p></div>
          <div class="arrows"><button data-arr="-1" aria-label="이전">‹</button><button data-arr="1" aria-label="다음">›</button></div></div>
        <div class="row" id="row-dl">${skeleton(4)}</div>
      </section>
      <section class="jp-band">
        <img src="https://images.unsplash.com/photo-1624253321171-1be53e12f5f4?w=1800&q=75&auto=format&fit=crop" alt="" loading="lazy">
        <div class="jp-band-in">
          <span class="lb">JAPAN</span>
          <h2>일본 여행 가는 김에,<br>체험단으로</h2>
          <p>교토 다도부터 하코네 료칸까지. 여행 일정에 맞춰 신청하면 현지 예약은 저희가 대신 잡아 드려요.</p>
          <a class="btn" href="#/japan">일본 체험 전체보기</a>
        </div>
      </section>
      <section class="sec">
        <div class="sec-hd"><div><h2>지금 모집 중인 일본 체험<small id="jp-n"></small></h2><p>항공권만 있으면 됩니다</p></div>
          <div class="arrows"><button data-arr="-1" aria-label="이전">‹</button><button data-arr="1" aria-label="다음">›</button></div></div>
        <div class="row" id="row-jp">${skeleton(4)}</div>
      </section>
      <section class="sec">
        <div class="sec-hd"><div><h2>새로 올라온 체험</h2></div><a class="more" href="#/list">전체보기 ›</a></div>
        <div class="grid" id="grid-new">${skeleton(8)}</div>
      </section>
      <section class="own-band">
        <div><span class="lb">사장님이신가요?</span>
          <h2>우리 가게도 체험단 모집하기</h2>
          <p>캠페인을 직접 올리고, 신청한 블로거·인스타그래머를 보고 직접 골라요. 일본 업체도 한국 손님을 모을 수 있어요.</p></div>
        <div class="own-band-acts"><a class="btn btn-lg" href="#/biz">자세히 보기</a><a class="btn btn-dark btn-lg" href="${state.user?.role === 'owner' ? '#/owner' : '#/signup?type=owner'}">${state.user?.role === 'owner' ? '광고주 센터로' : '광고주로 시작하기'}</a></div>
      </section>
      <section class="sec">
        <div class="sec-hd"><div><h2>집에서 받아보는 배송형</h2><p>방문 없이 택배로 받고, 써보고 리뷰</p></div><a class="more" href="#/list?type=배송형">더보기 ›</a></div>
        <div class="row" id="row-ship">${skeleton(4)}</div>
      </section>
    </div>`;

  $$('.quick [data-q]').forEach((b) => b.onclick = () => go(b.dataset.q === '기자단' ? '#/list?type=기자단' : `#/list?cat=${encodeURIComponent(b.dataset.q)}`));
  startBanner();

  const [dl, nw, ship, jp] = await Promise.all([
    api('/api/campaigns?country=한국&sort=deadline'), api('/api/campaigns?country=한국&sort=new'),
    api('/api/campaigns?country=한국&type=배송형&sort=deadline'), api('/api/campaigns?country=일본&sort=deadline')
  ]);
  if (!$('#row-dl')) return;
  const soon = dl.campaigns.filter((c) => left(c.apply_end, dl.today) <= 3);
  const dlList = (soon.length >= 4 ? soon : dl.campaigns).slice(0, 10);
  $('#dl-n').textContent = soon.length ? `${soon.length}건` : '';
  $('#row-dl').innerHTML = dlList.map((c) => card(c, dl.today)).join('');
  $('#grid-new').innerHTML = nw.campaigns.slice(0, 8).map((c) => card(c, nw.today)).join('') || '<div class="empty"><b>모집 중인 캠페인이 없습니다</b></div>';
  $('#row-ship').innerHTML = ship.campaigns.slice(0, 10).map((c) => card(c, ship.today)).join('');
  $('#row-jp').innerHTML = jp.campaigns.slice(0, 10).map((c) => card(c, jp.today)).join('');
  $('#jp-n').textContent = jp.campaigns.length ? `${jp.campaigns.length}건` : '';
  reveal($app);
  $$('[data-arr]').forEach((b) => b.onclick = () => {
    const row = b.closest('.sec').querySelector('.row');
    row.scrollBy({ left: Number(b.dataset.arr) * row.clientWidth * 0.75 });
  });
}

function startBanner() {
  const slides = $$('#banner .slide');
  const pg = $('#bn-pg');
  let i = 0;
  let timer;
  const show = (n) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('on', k === i));
    $('#bn-i').textContent = i + 1;
    pg.classList.remove('run');
    void pg.offsetWidth;
    pg.classList.add('run');
    clearTimeout(timer);
    timer = setTimeout(() => show(i + 1), 5000);
  };
  $$('[data-bn]').forEach((b) => b.onclick = (e) => { e.preventDefault(); show(i + Number(b.dataset.bn)); });
  const bn = $('#banner');
  let sx = null;
  let sy = 0;
  bn.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  bn.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    // 세로로 내리는 손짓은 배너 넘김으로 치지 않음
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) show(i + (dx < 0 ? 1 : -1));
    sx = null;
  });
  show(0);
  state.cleanup.push(() => clearTimeout(timer));
}

// ───────── 목록 ─────────
async function viewList() {
  const p = hashParams();
  const f = { cat: p.get('cat') || '', type: p.get('type') || '', channel: p.get('channel') || '', region: p.get('region') || '', sort: p.get('sort') || 'new', status: p.get('status') || 'open', q: p.get('q') || '' };
  $('#hd-q').value = f.q;
  let title = '전체 캠페인';
  if (f.q) title = `‘${esc(f.q)}’ 검색 결과`;
  else if (f.cat) title = `${esc(f.cat)} 체험`;
  else if (f.type === '기자단') title = '기자단';
  else if (f.sort === 'deadline') title = '마감 임박';
  else if (f.type) title = `${esc(f.type)} 체험`;
  const set = (k, v) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); go(`#/list?${n}`); };
  $app.innerHTML = `<div class="wrap">
    <div class="list-hd"><h1>${title}<span id="cnt"></span></h1></div>
    <div class="fbar">
      ${['', ...TYPES].map((t) => `<button class="pill ${f.type === t ? 'on' : ''}" data-t="${t}">${t || '전체'}</button>`).join('')}
      <div class="dd dd-pill mp" id="f-ch"><button type="button" class="dd-btn ${f.channel ? 'set' : ''}" aria-haspopup="true" aria-expanded="false" aria-label="채널"><span>${esc(multiLabel(splitList(f.channel), '채널 전체'))}</span>${DD_ARROW}</button>
        <div class="dd-menu mp-menu"><div class="mp-list">${CHANNELS.map((c) => `<button type="button" data-v="${c}">${chIcon(c)}<span>${c}</span>${DD_CHECK}</button>`).join('')}</div>
        <div class="mp-foot"><button type="button" class="btn btn-sm" data-reset>초기화</button><button type="button" class="btn btn-sm btn-dark" data-apply>적용</button></div></div></div>
      <div class="dd dd-pill rg mp" id="f-rg"><button type="button" class="dd-btn ${f.region ? 'set' : ''}" aria-haspopup="true" aria-expanded="false" aria-label="지역"><span>${esc(regionLabel(f.region))}</span>${DD_ARROW}</button>
        <div class="dd-menu rg-menu"><div class="rg-sido">${REGIONS.map((r) => `<button type="button" data-sido="${r}"><span>${r}</span><em></em></button>`).join('')}</div><div class="rg-sub"></div>
        <div class="mp-foot"><button type="button" class="btn btn-sm" data-reset>초기화</button><button type="button" class="btn btn-sm btn-dark" data-apply>적용</button></div></div></div>
      <select id="f-st" aria-label="모집 상태"><option value="open" ${f.status === 'open' ? 'selected' : ''}>모집중</option><option value="closed" ${f.status === 'closed' ? 'selected' : ''}>모집마감</option><option value="all" ${f.status === 'all' ? 'selected' : ''}>전체</option></select>
      <select id="f-so" class="sortsel" aria-label="정렬"><option value="new" ${f.sort === 'new' ? 'selected' : ''}>최신순</option><option value="deadline" ${f.sort === 'deadline' ? 'selected' : ''}>마감임박순</option><option value="popular" ${f.sort === 'popular' ? 'selected' : ''}>신청많은순</option></select>
    </div>
    <div class="grid" id="grid">${skeleton(8)}</div></div>`;
  $$('[data-t]').forEach((b) => b.onclick = () => set('type', b.dataset.t));
  multiPicker($('#f-ch'), splitList(f.channel), (v) => set('channel', v.join(',')));
  regionPicker($('#f-rg'), splitList(f.region), (v) => set('region', v.join(',')));
  $('#f-st').onchange = (e) => set('status', e.target.value === 'open' ? '' : e.target.value);
  $('#f-so').onchange = (e) => set('sort', e.target.value === 'new' ? '' : e.target.value);

  const qs = new URLSearchParams({ category: f.cat, type: f.type, channel: f.channel, region: regionPrefixes(f.region), sort: f.sort, status: f.status, q: f.q, country: f.q ? '' : '한국' });
  const { campaigns, today } = await api('/api/campaigns?' + qs);
  if (!$('#grid')) return;
  $('#cnt').textContent = campaigns.length;
  $('#grid').innerHTML = campaigns.map((c) => card(c, today)).join('')
    || `<div class="empty"><b>조건에 맞는 캠페인이 없습니다</b>필터를 바꾸거나 다른 검색어로 찾아보세요.<br><a class="btn" href="#/list">전체 캠페인 보기</a></div>`;
  reveal($app);
}

// ───────── 일본 체험단 ─────────
async function viewJapan() {
  const p = hashParams();
  const f = { city: p.get('city') || '', cat: p.get('cat') || '', sort: p.get('sort') || 'deadline', status: p.get('status') || 'open' };
  const set = (k, v) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); go(`#/japan?${n}`); };
  const partner = SITE.email ? `<a class="btn btn-dark" href="mailto:${esc(SITE.email)}?subject=${encodeURIComponent('掲載のお問い合わせ')}">掲載のお問い合わせ</a>` : '';
  $app.innerHTML = `<div class="wrap">
    <section class="jp-hero">
      <img src="https://images.unsplash.com/photo-1624253321171-1be53e12f5f4?w=1800&q=75&auto=format&fit=crop" alt="">
      <div class="jp-hero-in">
        <span class="lb">JAPAN</span>
        <h1>일본 여행,<br>체험단으로 더 깊게</h1>
        <p>교토·도쿄·오사카·후쿠오카 현지 업체가 한국 여행자를 기다려요.<br>예약은 저희가 대신, 일본어 몰라도 괜찮아요.</p>
      </div>
    </section>
    <ol class="jp-steps">
      <li><b>여행 일정에 맞춰 신청</b><span>방문 예정일과 인원을 적어 주세요</span></li>
      <li><b>선정되면 현지 예약 대행</b><span>저희가 업체에 직접 예약해 드려요</span></li>
      <li><b>여행 중 무료 체험</b><span>예약자 영문 이름만 말하면 끝</span></li>
      <li><b>인스타·블로그 리뷰</b><span>방문 후 14일 이내 등록</span></li>
    </ol>
    <div class="list-hd"><h1>일본 체험<span id="cnt"></span></h1></div>
    <div class="fbar">
      ${['', ...JP_CITIES].map((c) => `<button class="pill ${f.city === c ? 'on' : ''}" data-city="${c}">${c || '전체 도시'}</button>`).join('')}
      <span class="grow"></span>
      <select id="j-cat" aria-label="종류"><option value="">종류 전체</option>${JP_CATS.map((c) => `<option value="${c}" ${f.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
      <select id="j-st" aria-label="모집 상태"><option value="open" ${f.status === 'open' ? 'selected' : ''}>모집중</option><option value="closed" ${f.status === 'closed' ? 'selected' : ''}>모집마감</option><option value="all" ${f.status === 'all' ? 'selected' : ''}>전체</option></select>
      <select id="j-so" aria-label="정렬"><option value="deadline" ${f.sort === 'deadline' ? 'selected' : ''}>마감임박순</option><option value="new" ${f.sort === 'new' ? 'selected' : ''}>최신순</option><option value="popular" ${f.sort === 'popular' ? 'selected' : ''}>신청많은순</option></select>
    </div>
    <div class="grid" id="grid">${skeleton(8)}</div>
    <section class="jp-partner">
      <div><span class="lb">FOR JAPANESE BUSINESSES</span>
        <h3>日本の飲食店・宿泊施設・体験施設の皆さまへ</h3>
        <p>韓国のインフルエンサーがInstagram・NAVERブログで紹介し、韓国からのお客様をお連れします。</p></div>
      ${partner}
    </section>
  </div>`;
  $$('[data-city]').forEach((b) => b.onclick = () => set('city', b.dataset.city));
  $('#j-cat').onchange = (e) => set('cat', e.target.value);
  $('#j-st').onchange = (e) => set('status', e.target.value === 'open' ? '' : e.target.value);
  $('#j-so').onchange = (e) => set('sort', e.target.value === 'deadline' ? '' : e.target.value);
  const qs = new URLSearchParams({ country: '일본', region: f.city, category: f.cat, sort: f.sort, status: f.status });
  const { campaigns, today } = await api('/api/campaigns?' + qs);
  if (!$('#grid')) return;
  $('#cnt').textContent = campaigns.length;
  $('#grid').innerHTML = campaigns.map((c) => card(c, today)).join('')
    || `<div class="empty"><b>이 도시는 아직 모집 중인 체험이 없습니다</b>다른 도시를 골라 보세요.<br><a class="btn" href="#/japan">전체 도시 보기</a></div>`;
  reveal($app);
}

// ───────── 상세 ─────────
async function viewDetail(id) {
  $app.innerHTML = '<div class="wrap"><div class="dt-top"><div class="gal"><div class="gal-main sk"><div class="thumb" style="height:100%"></div></div></div><div></div></div></div>';
  let data;
  try { data = await api('/api/campaigns/' + id); } catch (e) {
    $app.innerHTML = `<div class="wrap"><div class="empty"><b>${esc(e.message)}</b><a class="btn" href="#/">홈으로</a></div></div>`;
    return;
  }
  const { campaign: c, mine, selected, today, owner_view: ownerView } = data;
  const n = left(c.apply_end, today);
  const open = n >= 0;
  const ratio = c.recruit_count ? c.applicants / c.recruit_count : 0;
  const imgs = [safeUrl(c.image), ...lines(c.detail_images).map(safeUrl)].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
  const detailImgs = lines(c.detail_images).map(safeUrl).filter(Boolean);
  const kws = String(c.keywords || '').split(',').map((s) => s.trim()).filter(Boolean);
  const visit = c.type === '방문형';
  const jp = isJP(c);
  const isAdmin = state.user?.role === 'admin';

  // 진행 단계
  let step = 0;
  if (today > c.review_end) step = 3;
  else if (today >= c.announce_date) step = 2;
  else if (today > c.apply_end) step = 1;

  let action;
  const live = c.review_status === 'approved';
  if (isAdmin) action = `<a class="btn btn-dark btn-lg btn-block" href="#/admin/c/${c.id}">신청자 관리</a>`;
  else if (ownerView) action = live ? `<a class="btn btn-dark btn-lg btn-block" href="#/owner/c/${c.id}">신청자 관리</a>` : `<a class="btn btn-lg btn-block" href="#/owner/edit/${c.id}">내용 고치기</a>`;
  else if (state.user?.role === 'owner') action = `<button class="btn btn-lg btn-block" disabled>광고주 계정은 신청할 수 없어요</button>`;
  else if (mine) action = `<a class="btn btn-lg btn-block" href="#/my">내 체험에서 확인</a>`;
  else if (open) action = `<button class="btn btn-pt btn-lg btn-block" data-apply>체험 신청하기</button>`;
  else action = `<button class="btn btn-lg btn-block" disabled>모집이 마감되었습니다</button>`;
  const myMsg = mine ? {
    applied: `신청 완료 · 선정 발표는 ${mdLong(c.announce_date)}입니다`,
    selected: `선정되었습니다! ${mdLong(c.review_end)}까지 리뷰를 등록해 주세요`,
    reviewed: '리뷰 등록까지 완료된 캠페인입니다',
    rejected: '아쉽게도 이번 캠페인에는 선정되지 않았습니다'
  }[mine.status] : '';

  $app.innerHTML = `<div class="wrap">
    ${!live ? `<div class="rs-banner ${esc(c.review_status)}">${c.review_status === 'rejected'
      ? `<b>반려된 캠페인</b> ${esc(c.reject_reason)} · 광고주님과 관리자만 볼 수 있어요`
      : '<b>검수 대기 중</b> 운영팀 승인 후 사이트에 공개돼요. 지금은 광고주님과 관리자만 볼 수 있어요.'}</div>` : ''}
    <div class="dt-top">
      <div class="gal">
        <div class="gal-main" id="gal-main">${imgs.length ? `<img src="${esc(imgs[0])}" alt="${esc(c.title)}">` : `<div class="thumb" style="height:100%"><div class="noimg">${esc(c.brand)}</div></div>`}</div>
        ${imgs.length > 1 ? `<div class="gal-thumbs">${imgs.map((u, i) => `<button class="${i === 0 ? 'on' : ''}" data-gi="${i}"><img src="${esc(u.replace('w=1200', 'w=200'))}" alt=""></button>`).join('')}</div>` : ''}
      </div>
      <div class="dt-info">
        <div class="tags">${jp ? '<span class="tag jp-tag"><i></i>일본</span>' : ''}<span class="tag pt">${esc(c.type)}</span><span class="tag">${chIcon(c.channel)} ${esc(c.channel)}</span><span class="tag">${esc(c.category)}</span>${c.region ? `<span class="tag">${esc(c.region)}</span>` : ''}</div>
        <h1>${titleHTML(c)}</h1>
        <div class="brandline">${esc(c.brand)}</div>
        <div class="dtk">
          <div class="dtk-top">
            <div class="dtk-hd"><span>체험권</span><em>No.${String(c.id).padStart(4, '0')}</em></div>
            <div class="offer-box"><span>제공내역</span><b>${esc(c.offer)}</b></div>
          </div>
          <div class="dtk-bot">
        <dl class="sched">
          <dt>신청기간</dt><dd>~ ${md(c.apply_end)}${open ? `<em>${n === 0 ? '오늘 마감' : 'D-' + n}</em>` : ''}</dd>
          <dt>선정발표</dt><dd>${md(c.announce_date)}</dd>
          <dt>${jp ? '방문·리뷰' : '리뷰기간'}</dt><dd>${md(c.announce_date)} ~ ${md(c.review_end)}</dd>
          <dt>모집인원</dt><dd>${c.recruit_count}명</dd>
        </dl>
        <div class="countdown ${open ? '' : 'closed'}"><span class="lbl">${open ? '모집 마감까지' : '모집 종료'}</span><span class="t" id="cd">${open ? '' : '다음 모집을 기다려 주세요'}</span></div>
        <div class="apply-stat"><span>신청</span><b>${c.applicants}</b><span>/ ${c.recruit_count}명</span><span class="ratio">경쟁률 <strong>${ratio.toFixed(1)}</strong> : 1</span></div>
        <div class="gauge"><i id="gauge"></i></div>
          </div>
        </div>
        ${myMsg ? `<div class="my-state ${mine.status}">${mine.status === 'selected' || mine.status === 'reviewed' ? '<span class="stamp">당첨</span>' : ''}${myMsg}</div>` : ''}
        <div class="cta" id="cta">
          <button class="btn btn-icon btn-lg like-btn ${likes.has(c.id) ? 'on' : ''}" data-like="${c.id}" aria-label="찜하기">${HEART}</button>
          <button class="btn btn-icon btn-lg" id="share" aria-label="링크 복사"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg></button>
          ${action}
        </div>
      </div>
    </div>

    <div class="dt-tabs"><nav id="dt-nav">
      <button data-to="b-info" class="on">캠페인 정보</button><button data-to="b-mission">리뷰 미션</button>
      ${detailImgs.length ? '<button data-to="b-imgs">상세 이미지</button>' : ''}<button data-to="b-notice">유의사항</button><span class="gnb-bar"></span></nav></div>

    <div class="dt-body">
      <section class="blk" id="b-info">
        <h3>진행 일정</h3>
        <div class="steps"><span class="prog" id="prog"></span>
          ${[['체험단 신청', `~ ${md(c.apply_end)}`], ['선정 발표', md(c.announce_date)], [jp ? '일본 방문 & 리뷰' : '체험 & 리뷰', `~ ${md(c.review_end)}`], ['캠페인 종료', '']].map(([t, d], i) =>
            `<div class="step ${i < step ? 'done' : i === step ? 'now' : ''}"><i></i><b>${t}</b><span>${d}</span></div>`).join('')}
        </div>
      </section>
      <section class="blk">
        <h3>캠페인 정보</h3>
        <dl class="kv">
          <dt>제공내역</dt><dd>${esc(c.offer)}</dd>
          ${c.visit_days ? `<dt>${jp ? '체험 가능 기간' : visit ? '방문 가능 요일' : '진행 요일'}</dt><dd>${esc(c.visit_days)}</dd>` : ''}
          ${c.visit_time ? `<dt>${jp ? '이용 시간' : visit ? '방문 가능 시간' : '진행 시간'}</dt><dd>${esc(c.visit_time)}</dd>` : ''}
          ${c.reserve_info ? `<dt>${visit ? '예약 방법' : '수령 안내'}</dt><dd>${esc(c.reserve_info)}</dd>` : ''}
          ${kws.length ? `<dt>검색 키워드</dt><dd><div class="kw-list" data-noi18n>${kws.map((k) => `<button data-kw="${esc(k)}">${esc(k)}</button>`).join('')}</div><div class="m" style="font-size:13px;color:var(--ink3);margin-top:6px">누르면 복사됩니다. 제목·본문에 자연스럽게 넣어 주세요.</div></dd>` : ''}
          ${c.address ? `<dt>방문 주소</dt><dd>${esc(c.address)} <button class="btn btn-sm mini" id="cp-addr">주소 복사</button>
            <div class="map"><iframe loading="lazy" title="지도" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(c.address)}&z=15&output=embed"></iframe></div>
            <div class="map-links">${jp ? `<a class="btn btn-sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}">구글 지도에서 열기</a>`
              : `<a class="btn btn-sm" target="_blank" rel="noopener" href="https://map.naver.com/p/search/${encodeURIComponent(c.address)}">네이버 지도</a><a class="btn btn-sm" target="_blank" rel="noopener" href="https://map.kakao.com/?q=${encodeURIComponent(c.address)}">카카오맵</a>`}</div></dd>` : ''}
        </dl>
      </section>
      ${jp ? `<section class="blk"><h3>일본 체험, 이렇게 진행돼요</h3>
        <div class="jp-guide">
          <div><b>현지 예약 대행</b><span>선정되면 방문 희망일을 받아 저희가 업체에 직접 예약해요.</span></div>
          <div><b>일본어 몰라도 OK</b><span>예약자 영문 이름만 말하면 돼요. 한국어 안내문도 드려요.</span></div>
          <div><b>비용은 이것만</b><span>항공권·숙소(숙박 캠페인 제외)·현지 교통비는 본인 부담이에요.</span></div>
          <div><b>방문 후 14일 이내 리뷰</b><span>인스타·블로그에 올리고 주소를 등록하면 끝.</span></div>
        </div>
        <p class="jp-yen">제공내역 금액은 현지 가격(엔화) 기준입니다.</p></section>` : ''}
      ${c.intro ? `<section class="blk"><h3>${visit ? '업체 소개' : '제품 소개'}</h3><div class="intro">${esc(c.intro)}</div></section>` : ''}
      <section class="blk" id="b-mission">
        <h3>리뷰 미션</h3>
        <ol class="mission">${lines(c.mission).map((m) => `<li>${esc(m)}</li>`).join('') || '<li>별도 미션 없음</li>'}</ol>
        <div class="disclose"><p>리뷰 첫머리에 아래 문구를 꼭 넣어 주세요 (공정위 표시·광고 지침)</p><q data-noi18n>${DISCLOSE}</q><button class="btn btn-sm" id="cp-dis">문구 복사</button></div>
      </section>
      ${detailImgs.length ? `<section class="blk" id="b-imgs"><h3>상세 이미지</h3><div class="detail-imgs">${detailImgs.map((u) => `<img data-fade src="${esc(u)}" alt="" loading="lazy">`).join('')}</div></section>` : ''}
      ${selected ? `<section class="blk"><h3>선정자 발표 <small style="color:var(--pt)">${selected.length}명</small></h3>${selected.length ? `<div class="winners">${selected.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : '<p class="intro">선정자를 정리하고 있습니다.</p>'}</section>` : ''}
      <section class="blk" id="b-notice">
        <h3>유의사항</h3>
        <ul class="notice">${lines(c.notice).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <ul class="notice common">
          <li>선정 후 연락 없이 리뷰를 등록하지 않으면 이후 캠페인 신청이 제한될 수 있습니다.</li>
          <li>작성한 리뷰는 최소 6개월간 유지해 주세요. 광고주가 2차 활용할 수 있습니다.</li>
          <li>선정 시 이름·연락처·SNS 주소가 진행을 위해 광고주에게 전달됩니다.</li>
        </ul>
      </section>
    </div></div>`;

  // 갤러리
  $$('[data-gi]').forEach((b) => b.onclick = () => {
    const img = $('#gal-main img');
    $$('[data-gi]').forEach((x) => x.classList.toggle('on', x === b));
    img.classList.add('out');
    setTimeout(() => { img.src = imgs[Number(b.dataset.gi)]; img.onload = () => img.classList.remove('out'); }, 220);
  });
  // 카운트다운
  if (open) {
    const end = new Date(c.apply_end + 'T23:59:59');
    const tick = () => {
      const ms = Math.max(0, end - new Date());
      const dd = Math.floor(ms / 86400000), hh = Math.floor(ms / 3600000) % 24, mm = Math.floor(ms / 60000) % 60, ss = Math.floor(ms / 1000) % 60;
      const p2 = (x) => String(x).padStart(2, '0');
      const el = $('#cd');
      if (el) el.innerHTML = `${dd ? `${dd}<i>일</i>` : ''}${p2(hh)}<i>:</i>${p2(mm)}<i>:</i>${p2(ss)}`;
    };
    tick();
    state.timers.push(setInterval(tick, 1000));
  }
  requestAnimationFrame(() => setTimeout(() => {
    $('#gauge').style.width = `${Math.min(100, ratio * 100)}%`;
    $('#prog').style.width = `${(step / 3) * 75}%`;
  }, 150));
  wireImgs($app);

  // 버튼들
  $('#share').onclick = () => copy(location.href, '링크를 복사했습니다');
  $$('[data-kw]').forEach((b) => b.onclick = () => {
    copy(b.dataset.kw, `‘${b.dataset.kw}’ 복사`);
    b.classList.add('copied');
    setTimeout(() => b.classList.remove('copied'), 900);
  });
  const cpa = $('#cp-addr');
  if (cpa) cpa.onclick = () => copy(c.address, '주소를 복사했습니다');
  $('#cp-dis').onclick = () => copy(DISCLOSE, '대가성 문구를 복사했습니다');
  const doApply = () => { if (!state.user) { toast('로그인 후 신청할 수 있어요'); go('#/login?next=' + encodeURIComponent(`#/c/${c.id}`)); return; } openApply(c); };
  $$('[data-apply]').forEach((b) => b.onclick = doApply);

  // 탭 이동·현재 위치 표시
  const nav = $('#dt-nav');
  const tabs = $$('[data-to]', nav);
  const setTab = (b) => { tabs.forEach((x) => x.classList.toggle('on', x === b)); moveBar(nav, b); };
  setTab(tabs[0]);
  tabs.forEach((b) => b.onclick = () => $('#' + b.dataset.to).scrollIntoView({ behavior: 'smooth' }));
  const spy = () => {
    let cur = tabs[0];
    tabs.forEach((b) => { const s = $('#' + b.dataset.to); if (s && s.getBoundingClientRect().top < 200) cur = b; });
    if (!cur.classList.contains('on')) setTab(cur);
  };
  window.addEventListener('scroll', spy, { passive: true });
  state.cleanup.push(() => window.removeEventListener('scroll', spy));

  // 따라오는 신청 바
  const sc = $('#sticky-cta');
  const dday = open ? (n === 0 ? '오늘 마감' : `D-${n}`) : '마감';
  let btn;
  if (isAdmin) btn = `<a class="btn btn-dark" href="#/admin/c/${c.id}">신청자 관리</a>`;
  else if (ownerView) btn = live ? `<a class="btn btn-dark" href="#/owner/c/${c.id}">신청자 관리</a>` : `<a class="btn" href="#/owner">광고주 센터</a>`;
  else if (state.user?.role === 'owner') btn = '<button class="btn" disabled>광고주 계정</button>';
  else if (mine) btn = `<a class="btn" href="#/my">${ST[mine.status]} · 내 체험</a>`;
  else if (open) btn = '<button class="btn btn-pt" data-apply>신청하기</button>';
  else btn = '<button class="btn" disabled>모집 마감</button>';
  sc.innerHTML = `<div class="scta" id="scta"><div class="wrap">
    ${imgs[0] ? `<img class="s-th" src="${esc(imgs[0].replace('w=1200', 'w=120'))}" alt="">` : ''}
    <div class="s-tx"><b>${esc(c.title)}</b><span><em>${dday}</em> · 신청 ${c.applicants}/${c.recruit_count}명</span></div>
    <button class="btn like-btn ${likes.has(c.id) ? 'on' : ''}" data-like="${c.id}" aria-label="찜하기">${HEART}</button>
    ${btn}</div></div>`;
  $$('[data-apply]', sc).forEach((b) => b.onclick = doApply);
  const io = new IntersectionObserver(([en]) => $('#scta')?.classList.toggle('show', !en.isIntersecting && en.boundingClientRect.top < 0));
  io.observe($('#cta'));
  state.observers.push(io);
}

// ───────── 모달 ─────────
function openModal(html, onMount) {
  const root = $('#modal-root');
  root.innerHTML = `<div class="mbg" id="mbg"><div class="modal">${html}</div></div>`;
  const close = () => {
    const bg = $('#mbg');
    if (!bg) return;
    bg.classList.add('closing');
    setTimeout(() => { root.innerHTML = ''; }, 190);
    document.removeEventListener('keydown', onKey);
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  $('#mbg').addEventListener('mousedown', (e) => { if (e.target.id === 'mbg') close(); });
  onMount?.($('.modal', root), close);
  return close;
}

function openApply(c) {
  const u = state.user;
  const def = ['블로그', '클립'].includes(c.channel) ? u.blog_url : ['인스타', '릴스'].includes(c.channel) ? u.insta_url : u.youtube_url;
  openModal(`<form id="ap">
    <h2>체험 신청</h2><p class="sub">${titleHTML(c)}</p>
    <div class="fd"><label>활동할 ${esc(c.channel)} 주소</label><input name="sns_url" type="url" required placeholder="https://" value="${esc(def || '')}"></div>
    <div class="fd"><label>연락처<small>선정 안내 문자를 받을 번호</small></label><input name="phone" type="tel" required placeholder="010-0000-0000" value="${esc(u.phone || '')}"></div>
    ${isJP(c) ? `<div class="grid2">
      <div class="fd"><label>일본 방문 예정일</label><input name="trip_start" type="date" required min="${esc(c.announce_date)}" max="${esc(c.review_end)}"></div>
      <div class="fd"><label>귀국 예정일</label><input name="trip_end" type="date" required min="${esc(c.announce_date)}" max="${esc(c.review_end)}"></div></div>
      <div class="grid2">
      <div class="fd"><label>방문 인원</label><select name="party"><option value="1">1명</option><option value="2" selected>2명 (동반 1명)</option></select></div>
      <div class="fd"><label>예약자 영문 이름<small>여권과 같게</small></label><input name="eng_name" required placeholder="HONG GILDONG" style="text-transform:uppercase" pattern="[A-Za-z ]{2,60}"></div></div>
      <div class="hint-box">항공권을 아직 안 샀다면 선정 발표(${mdLong(c.announce_date)}) 이후에 사는 걸 추천해요.</div>` : ''}
    ${c.type === '배송형' ? `<div class="fd"><label>받는 주소</label><input name="address" required placeholder="도로명 주소 + 상세 주소" value="${esc(u.address || '')}"></div>` : ''}
    <div class="fd"><label>신청 한마디<small>선택</small></label><textarea name="message" maxlength="1000" placeholder="자주 다루는 주제, 이 캠페인과 잘 맞는 이유를 적어 주면 선정에 도움이 됩니다."></textarea></div>
    <label class="chk"><input type="checkbox" name="agree"> ${isJP(c) ? '항공·교통비는 본인 부담이며, 예약 확정 후 노쇼 시 이용이 제한되는 것을 확인했습니다. ' : ''}리뷰 미션과 유의사항을 확인했고, 선정 시 ${mdLong(c.review_end)}까지 리뷰를 등록하겠습니다.</label>
    ${isJP(c) ? `<label class="chk"><input type="checkbox" name="agree_overseas"> [필수] 선정되면 예약을 위해 영문 이름·방문 날짜·인원을 일본 현지 업체(${esc(c.brand)})에 전달하는 데 동의합니다. 예약 확인 후 업체 방침에 따라 보관·파기되며, 동의하지 않으면 일본 체험은 신청할 수 없어요.</label>` : ''}
    <div class="err"></div>
    <div class="modal-acts"><button type="button" class="btn btn-lg" data-x>취소</button><button class="btn btn-pt btn-lg">신청하기</button></div>
  </form>`, (m, close) => {
    $('[data-x]', m).onclick = close;
    $('#ap', m).onsubmit = async (e) => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      fd.agree = !!fd.agree;
      fd.agree_overseas = !!fd.agree_overseas;
      const btn = $('.btn-pt', m);
      btn.disabled = true;
      try {
        await api(`/api/campaigns/${c.id}/apply`, { method: 'POST', body: fd });
        if (fd.phone) state.user.phone = fd.phone;
        if (fd.address) state.user.address = fd.address;
        m.innerHTML = `<div class="done"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34"/><path d="M25 41l10 10 20-21"/></svg>
          <h2>신청 완료</h2><p>선정 발표는 <b>${mdLong(c.announce_date)}</b>입니다.<br>${isJP(c) ? '선정되면 방문 희망일을 확인해 현지 예약을 잡아 드려요.' : '선정되면 문자로 알려드릴게요.'}</p>
          <div class="modal-acts"><a class="btn btn-lg" href="#/my">신청 내역</a><button class="btn btn-dark btn-lg" data-x>확인</button></div></div>`;
        $('[data-x]', m).onclick = () => { close(); viewDetail(c.id); };
      } catch (err) {
        btn.disabled = false;
        $('.err', m).textContent = err.message;
        const f = $('.fd', m);
        f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
      }
    };
  });
}

// ───────── 로그인 · 가입 ─────────
function nextHash() {
  const n = hashParams().get('next') || '#/';
  return n.startsWith('#/') && !/^#\/(login|signup)/.test(n) ? n : '#/';
}
function viewLogin() {
  $app.innerHTML = `<div class="wrap"><form class="auth" id="f">
    <h1>로그인</h1>
    <div class="fd"><label>이메일</label><input name="email" type="email" required autocomplete="email"></div>
    <div class="fd"><label>비밀번호</label><input name="password" type="password" required autocomplete="current-password"></div>
    <div class="err"></div>
    <button class="btn btn-dark btn-lg btn-block">로그인</button>
    <div class="alt">아직 회원이 아니신가요? <a href="#/signup${location.hash.includes('next=') ? '?next=' + encodeURIComponent(nextHash()) : ''}">회원가입</a></div>
    <div class="alt">가게를 체험단으로 알리고 싶으신가요? <a href="#/signup?type=owner${nextHash().startsWith('#/owner') ? '&next=' + encodeURIComponent(nextHash()) : ''}">광고주 회원가입</a></div>
  </form></div>`;
  $('#f').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
      await loadMe();
      toast(`${state.user.name}님 환영합니다`);
      const home = { admin: '#/admin', owner: '#/owner' }[state.user.role];
      go(home && nextHash() === '#/' ? home : nextHash());
    } catch (err) {
      $('.err', e.target).textContent = err.message;
      const f = $('.fd', e.target); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
    }
  };
}

function viewSignup() {
  const owner = hashParams().get('type') === 'owner';
  const nx = hashParams().get('next');
  const sw = (t) => `#/signup${t ? '?type=owner' : ''}${nx ? `${t ? '&' : '?'}next=${encodeURIComponent(nx)}` : ''}`;
  $app.innerHTML = `<div class="wrap"><form class="auth" id="f">
    <h1>${owner ? '광고주 회원가입' : '회원가입'}</h1>
    <div class="seg" role="tablist"><a href="${sw(false)}" class="${owner ? '' : 'on'}" role="tab" aria-selected="${!owner}">체험단 회원</a><a href="${sw(true)}" class="${owner ? 'on' : ''}" role="tab" aria-selected="${owner}">광고주</a></div>
    <p class="seg-sub">${owner ? '우리 가게·제품을 체험단으로 알리고 싶은 사장님<span> · </span><a class="lk" href="#/pricing">요금 보기</a>' : '블로그·인스타·유튜브로 체험하고 리뷰를 남길 분'}</p>
    <input type="hidden" name="role" value="${owner ? 'owner' : 'user'}">
    <div class="fd"><label>이메일</label><input name="email" type="email" required autocomplete="email"></div>
    <div class="fd"><label>비밀번호<small>8자 이상</small></label><input name="password" type="password" minlength="8" required autocomplete="new-password"></div>
    ${owner ? `<div class="fd"><label>상호명<small>가게·브랜드 이름</small></label><input name="company" required maxlength="40" placeholder="예) 성수 브런치하우스"></div>
    <div class="fd"><label>담당자 이름</label><input name="name" required maxlength="30"></div>
    <div class="fd"><label>연락처<small>검수 결과 안내용</small></label><input name="phone" type="tel" required placeholder="010-0000-0000"></div>`
    : `<div class="fd"><label>이름(닉네임)</label><input name="name" required maxlength="30"></div>
    <div class="fd"><label>휴대폰 번호<small>선정 안내용</small></label><input name="phone" type="tel" placeholder="010-0000-0000"></div>
    <div class="fd"><label>블로그</label><input name="blog_url" type="url" placeholder="https://blog.naver.com/아이디"></div>
    <div class="fd"><label>인스타그램</label><input name="insta_url" type="url" placeholder="https://instagram.com/아이디"></div>
    <div class="fd"><label>유튜브</label><input name="youtube_url" type="url" placeholder="https://youtube.com/@채널"><div class="hint">SNS는 하나 이상 입력해 주세요. 나중에 내 정보에서 바꿀 수 있습니다.</div></div>`}
    <div class="agree">
      <label class="all"><input type="checkbox" id="ag-all"> 전체 동의</label>
      <label><input type="checkbox" name="agree_terms" class="ag"> [필수] 이용약관 동의 <a href="#" data-doc="terms">보기</a></label>
      <label><input type="checkbox" name="agree_privacy" class="ag"> [필수] 개인정보 수집·이용 동의 <a href="#" data-doc="privacy">보기</a></label>
    </div>
    <div class="err"></div>
    <button class="btn btn-dark btn-lg btn-block">가입하기</button>
    <div class="alt">이미 회원이신가요? <a href="#/login">로그인</a></div>
  </form></div>`;
  const all = $('#ag-all');
  const ags = $$('.ag');
  all.onchange = () => ags.forEach((a) => { a.checked = all.checked; });
  ags.forEach((a) => a.onchange = () => { all.checked = ags.every((x) => x.checked); });
  $$('[data-doc]').forEach((a) => a.onclick = (e) => {
    e.preventDefault();
    openModal(`<div class="doc" style="margin:0">${DOCS[a.dataset.doc]()}</div><div class="modal-acts"><button class="btn btn-dark btn-lg" data-x>확인</button></div>`,
      (m, close) => { $('[data-x]', m).onclick = close; });
  });
  $('#f').onsubmit = async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target));
    fd.agree_terms = !!fd.agree_terms;
    fd.agree_privacy = !!fd.agree_privacy;
    try {
      await api('/api/signup', { method: 'POST', body: fd });
      await loadMe();
      toast('가입이 완료되었습니다');
      go(owner && nextHash() === '#/' ? '#/owner' : nextHash());
    } catch (err) { $('.err', e.target).textContent = err.message; }
  };
}

// ───────── 내 체험 ─────────
async function viewMy() {
  const tab = hashParams().get('tab') || 'all';
  if (tab !== 'like' && !state.user) { go('#/login?next=' + encodeURIComponent('#/my')); return; }
  let apps = [];
  let today = '';
  const isMember = state.user?.role === 'user';
  if (isMember) ({ applications: apps, today } = await api('/api/my/applications'));
  const count = (s) => apps.filter((a) => (s === 'all' ? true : a.status === s)).length;
  const TABS = isMember
    ? [['all', '전체', count('all')], ['applied', '신청중', count('applied')], ['selected', '선정', count('selected')], ['reviewed', '리뷰완료', count('reviewed')], ['rejected', '미선정', count('rejected')], ['like', '찜', likes.get().length], ['profile', '내 정보']]
    : [['like', '찜', likes.get().length], ...(state.user?.role === 'owner' ? [['profile', '내 정보']] : [])];
  $app.innerHTML = `<div class="wrap">
    <div class="pg-hd"><div><h1>${isMember ? '내 체험' : state.user?.role === 'owner' ? '내 정보' : '찜한 캠페인'}</h1>${state.user ? `<p>${esc(state.user.name)}님</p>` : '<p>찜 목록은 이 기기에 저장됩니다</p>'}</div></div>
    <div class="tabs" id="my-tabs">${TABS.map(([k, l, n]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${l}${n !== undefined ? `<em>${n}</em>` : ''}</button>`).join('')}<span class="gnb-bar"></span></div>
    <div id="my-body"></div></div>`;
  $$('[data-tab]').forEach((b) => b.onclick = () => go(`#/my?tab=${b.dataset.tab}`));
  moveBar($('#my-tabs'), $('#my-tabs .on'));
  const body = $('#my-body');

  if (tab === 'like') {
    const ids = likes.get();
    if (!ids.length) { body.innerHTML = '<div class="empty"><b>찜한 캠페인이 없습니다</b>마음에 드는 캠페인의 하트를 눌러 보세요.<br><a class="btn" href="#/">캠페인 둘러보기</a></div>'; return; }
    const r = await api(`/api/campaigns?status=all&ids=${ids.join(',')}`);
    body.innerHTML = `<div class="grid" style="margin-bottom:90px">${r.campaigns.map((c) => card(c, r.today)).join('')}</div>`;
    reveal(body);
    return;
  }
  if (tab === 'profile') return myProfile(body);

  const list = apps.filter((a) => tab === 'all' || a.status === tab);
  if (!list.length) {
    body.innerHTML = `<div class="empty"><b>${tab === 'all' ? '아직 신청한 체험이 없습니다' : '해당하는 내역이 없습니다'}</b>마감 임박 캠페인부터 둘러보세요.<br><a class="btn" href="#/list?sort=deadline">마감 임박 보기</a></div>`;
    return;
  }
  body.innerHTML = `<div class="mylist">${list.map((a, i) => {
    let extra = '';
    if (a.status === 'selected') extra = `<form class="rv-form" data-id="${a.id}"><input name="review_url" type="url" required placeholder="등록한 리뷰 주소 붙여넣기"><button class="btn btn-pt btn-sm" style="height:36px">리뷰 등록</button></form>`;
    if (a.status === 'reviewed') extra = `<div class="dates" style="margin-top:6px">리뷰 · <a style="color:var(--pt-d);font-weight:600" href="${esc(safeUrl(a.review_url))}" target="_blank" rel="noopener noreferrer">${esc(a.review_url)}</a></div>`;
    const canCancel = a.status === 'applied' && a.apply_end >= today;
    return `<div class="myrow" style="animation-delay:${i * 50}ms">
      <a class="thumb${a.status === 'selected' || a.status === 'reviewed' ? ' stamped' : ''}" href="#/c/${a.campaign_id}">${a.status === 'selected' || a.status === 'reviewed' ? '<span class="stamp sm">당첨</span>' : ''}${safeUrl(a.image) ? `<img data-fade src="${esc(safeUrl(a.image).replace('w=1200', 'w=200'))}" alt="">` : `<div class="noimg" style="font-size:13px">${esc(a.brand)}</div>`}</a>
      <div>${statusTag(a.status)}
        <h4><a href="#/c/${a.campaign_id}">${esc(a.title)}</a></h4>
        ${a.trip_start ? `<div class="dates">일본 방문 ${md(a.trip_start)} ~ ${md(a.trip_end)} · ${a.party}명</div>` : ''}
        <div class="dates">발표 ${md(a.announce_date)} · 리뷰 마감 ${md(a.review_end)}${a.status === 'selected' ? ` <b style="color:var(--pt)">(D-${Math.max(0, left(a.review_end, today))})</b>` : ''}</div>
        ${extra}</div>
      <div class="acts">${canCancel ? `<button class="btn btn-sm danger" data-cancel="${a.id}">신청 취소</button>` : ''}</div></div>`;
  }).join('')}</div>`;
  wireImgs(body);
  $$('[data-cancel]', body).forEach((b) => b.onclick = async () => {
    if (!confirm('신청을 취소할까요?')) return;
    try { await api('/api/my/applications/' + b.dataset.cancel, { method: 'DELETE' }); toast('신청을 취소했습니다'); viewMy(); } catch (err) { toast(err.message); }
  });
  $$('.rv-form', body).forEach((f) => f.onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api(`/api/my/applications/${f.dataset.id}/review`, { method: 'POST', body: { review_url: new FormData(f).get('review_url') } });
      toast('리뷰가 등록되었습니다');
      viewMy();
    } catch (err) { toast(err.message); }
  });
}

function myProfile(body) {
  const u = state.user;
  body.innerHTML = `<form class="panel" id="pf" style="max-width:600px">
    <div class="fd"><label>이메일</label><input value="${esc(u.email)}" disabled></div>
    ${u.role === 'owner' ? `<div class="fd"><label>상호명</label><input name="company" value="${esc(u.company)}" required></div>
    <div class="fd"><label>담당자 이름</label><input name="name" value="${esc(u.name)}" required></div>
    <div class="fd"><label>연락처</label><input name="phone" value="${esc(u.phone)}"></div>`
    : `<div class="fd"><label>이름(닉네임)</label><input name="name" value="${esc(u.name)}" required></div>
    <div class="fd"><label>휴대폰 번호</label><input name="phone" value="${esc(u.phone)}"></div>
    <div class="fd"><label>배송 주소<small>배송형 체험 수령지</small></label><input name="address" value="${esc(u.address)}"></div>
    <div class="fd"><label>블로그</label><input name="blog_url" type="url" value="${esc(u.blog_url)}"></div>
    <div class="fd"><label>인스타그램</label><input name="insta_url" type="url" value="${esc(u.insta_url)}"></div>
    <div class="fd"><label>유튜브</label><input name="youtube_url" type="url" value="${esc(u.youtube_url)}"></div>`}
    <div class="err"></div>
    <div class="acts-row"><button class="btn btn-dark">저장</button><button type="button" class="btn danger" id="bye" style="margin-left:auto">회원 탈퇴</button></div></form>`;
  $('#pf').onsubmit = async (e) => {
    e.preventDefault();
    try { await api('/api/me', { method: 'PUT', body: Object.fromEntries(new FormData(e.target)) }); await loadMe(); toast('저장되었습니다'); }
    catch (err) { $('.err', e.target).textContent = err.message; }
  };
  $('#bye').onclick = () => openModal(`<form id="byef"><h2>회원 탈퇴</h2><p class="sub">신청 내역과 회원 정보가 모두 삭제되며 되돌릴 수 없습니다.</p>
    <div class="fd"><label>비밀번호 확인</label><input name="password" type="password" required></div><div class="err"></div>
    <div class="modal-acts"><button type="button" class="btn btn-lg" data-x>취소</button><button class="btn btn-lg danger">탈퇴하기</button></div></form>`, (m, close) => {
    $('[data-x]', m).onclick = close;
    $('#byef', m).onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api('/api/me', { method: 'DELETE', body: Object.fromEntries(new FormData(e.target)) });
        close(); state.user = null; renderUser(); toast('탈퇴 처리되었습니다'); go('#/');
      } catch (err) { $('.err', m).textContent = err.message; }
    };
  });
}

// ───────── 관리자 · 광고주 센터 (같은 화면 틀, 권한만 다름) ─────────
const MODES = {
  admin: { base: '#/admin', api: '/api/admin', title: '관리자', sub: '캠페인 검수·등록과 신청자 선정' },
  owner: { base: '#/owner', api: '/api/owner', title: '광고주 센터', sub: '우리 가게 체험단 모집과 선정' }
};
const RS = { pending: '검수 대기', approved: '게시 중', rejected: '반려' };
const rsTag = (s) => `<span class="st rs-${esc(s)}">${RS[s] || esc(s)}</span>`;

function guardMode(mode) {
  if (!state.user) { go('#/login?next=' + encodeURIComponent(location.hash)); return true; }
  if (state.user.role !== mode) {
    if (mode === 'owner') toast('광고주 회원으로 가입하면 이용할 수 있어요. 체험단 회원과는 따로 가입해 주세요.');
    else toast('관리자 전용 메뉴입니다');
    go('#/');
    return true;
  }
  return false;
}
function countUp(root) {
  $$('[data-count]', root).forEach((el) => {
    const to = Number(el.dataset.count);
    const t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / 700); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

const PAY = { unpaid: '입금 대기', paid: '입금 완료', free: '무료' };
function payCell(c) {
  if (!c.owner_id && c.pay_status === 'free' && !c.price_unit) return '<span class="m">-</span>';
  if (c.pay_status === 'free') return '<span class="st pay-free">무료</span>';
  return `<b>${PRICE.money(c.price_total, c.currency)}</b><div><span class="st pay-${esc(c.pay_status)}">${PAY[c.pay_status] || ''}</span></div>`;
}
function payNote(list, isAdmin) {
  const due = list.filter((c) => c.pay_status === 'unpaid' && c.review_status !== 'rejected');
  if (!due.length) return '';
  if (isAdmin) return `<div class="pay-note"><b>입금 확인할 캠페인 ${due.length}건</b> 통장에 들어온 걸 확인하고 '입금 확인하고 승인'을 누르면 바로 게시돼요.</div>`;
  const sum = (cur) => due.filter((c) => c.currency === cur).reduce((a, c) => a + c.price_total, 0);
  const amt = ['KRW', 'JPY'].filter((k) => sum(k)).map((k) => PRICE.money(sum(k), k)).join(' + ');
  return `<div class="pay-note"><b>입금하실 광고비 ${amt}</b> ${SITE.bank ? `${esc(SITE.bank)} · 입금자명은 상호명으로 해 주세요.` : '입금 계좌는 운영팀이 문자로 안내해 드려요.'} 입금이 확인되면 검수 후 게시돼요. 금액은 부가세 별도예요.</div>`;
}

// 카톡 상담 버튼 (SITE.kakao가 비어 있으면 고객센터로)
const talkBtn = (cls = 'btn') => SITE.kakao
  ? `<a class="${cls} btn-talk" href="${esc(SITE.kakao)}" target="_blank" rel="noopener noreferrer">카톡으로 입점 상담</a>`
  : `<a class="${cls}" href="#/help">입점 문의하기</a>`;

// ───────── 광고주 안내 (광고주에게 보내는 소개 페이지) ─────────
function viewBiz() {
  const P = PRICE.PRICING.plans, free = PRICE.PRICING.firstFreeCount;
  const from = (k) => { const t = P[k].tiers; return PRICE.money(t[t.length - 1][1], P[k].currency); };
  const start = (k) => PRICE.money(P[k].tiers[0][1], P[k].currency);
  const owner = state.user?.role === 'owner';
  const faq = [
    ['리뷰어는 누가 고르나요?', '사장님이 직접 고르세요. 신청자의 블로그·인스타 주소와 신청 글을 보고 선정 버튼만 누르면 돼요.'],
    ['상담이나 견적을 꼭 받아야 하나요?', '아니요. 모집 인원만 정하면 금액이 바로 나와요. 궁금한 점이 있을 때만 상담하세요.'],
    ['리뷰가 올라왔는지 어떻게 알아요?', '선정된 분이 리뷰를 올리면 주소가 광고주 센터에 모여요. 캠페인마다 리뷰 완료 수도 보여요.'],
    ['리뷰를 안 올리는 사람이 있으면요?', '광고주 센터에서 미등록자를 바로 확인할 수 있어요. 운영팀에 알려 주시면 연락하고, 이후 신청을 막아요.'],
    ['일본 매장도 등록할 수 있나요?', '네. 한국인 여행자를 방문형 체험단으로 모아 드려요. 처음에는 예약 연결을 운영팀이 도와드려요.']
  ];
  $app.innerHTML = `<div class="wrap biz">
    <div class="biz-hd">
      <span class="lb">광고주 안내</span>
      <h1>블로그·인스타 리뷰,<br>체험단으로 모으세요</h1>
      <p>모집 글은 직접 올리고, 리뷰어는 직접 고르고, 비용은 모집 인원만큼만 내요.</p>
      <div class="biz-acts">${talkBtn('btn btn-pt btn-lg')}<a class="btn btn-lg" href="${owner ? '#/owner/new' : '#/signup?type=owner'}">${owner ? '캠페인 등록' : '직접 등록해 보기'}</a></div>
    </div>
    ${free ? `<div class="pay-note"><b>첫 캠페인 ${free}명 무료</b> 처음 올리는 캠페인은 ${free}명까지 광고비를 받지 않아요.</div>` : ''}
    <h2 class="adm-h2">이렇게 진행돼요</h2>
    <ol class="biz-steps">
      <li><b>캠페인 등록</b><span>제공 내용·모집 인원·지역·채널을 적어요. 5분이면 끝나요.</span></li>
      <li><b>신청자 보고 선정</b><span>블로그·인스타 주소를 보고 마음에 드는 분만 골라요.</span></li>
      <li><b>방문·배송 후 리뷰</b><span>선정된 분이 체험하고 정해진 기간 안에 리뷰를 올려요.</span></li>
      <li><b>리뷰 모아보기</b><span>올라온 리뷰 주소를 광고주 센터에서 한 번에 봐요.</span></li>
    </ol>
    <h2 class="adm-h2">다른 곳과 다른 점</h2>
    <ul class="biz-pts">
      <li><b>정찰제</b><span>상담·견적 없이 인원수로 금액이 정해져요. 영업 전화도 없어요.</span></li>
      <li><b>리뷰어 직접 선정</b><span>운영팀이 대신 뽑지 않아요. 우리 가게에 맞는 분을 사장님이 골라요.</span></li>
      <li><b>채널 골라 모집</b><span>블로그, 클립, 인스타, 릴스, 유튜브 중 원하는 채널만 받을 수 있어요.</span></li>
      <li><b>일본 매장도</b><span>한국인 여행자를 손님으로 모을 수 있어요.</span></li>
    </ul>
    <h2 class="adm-h2">요금</h2>
    <div class="tbl-wrap"><table class="price-tbl biz-price"><thead><tr><th>종류</th><th>기본</th><th>많이 모집하면</th></tr></thead><tbody>
      ${[['한국/방문형', '국내 방문형'], ['한국/배송형', '국내 배송형'], ['한국/기자단', '국내 기자단'], ['일본/방문형', '일본 방문형']].map(([k, n]) => `<tr><th>${n}</th><td><b>${start(k)}</b><small>1명당</small></td><td><b>${from(k)}</b><small>1명당</small></td></tr>`).join('')}
    </tbody></table></div>
    <p class="biz-more"><a class="lk" href="#/pricing">인원별 요금 자세히 보기 ›</a> <span>부가세 별도</span></p>
    <h2 class="adm-h2">자주 묻는 질문</h2>
    <div class="faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
    <div class="biz-end"><div><b>궁금한 점은 편하게 물어보세요</b><span>가게 이름과 업종만 알려 주시면 맞는 방식을 안내해 드려요.</span></div>${talkBtn('btn btn-pt btn-lg')}</div>
  </div>`;
}

// ───────── 광고주 요금 ─────────
function viewPricing() {
  const P = PRICE.PRICING.plans;
  const table = (country, rows) => {
    const first = P[`${country}/방문형`];
    return `<div class="tbl price-tbl"><table><thead><tr><th>체험 유형</th>${first.tiers.map(([n], i) => `<th>${i ? `${n}명 이상` : `기본 (최소 ${n}명)`}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([type, note]) => { const p = P[`${country}/${type}`]; return `<tr><th>${type}<small>${note}</small></th>${p.tiers.map(([, price]) => `<td><b>${PRICE.money(price, p.currency)}</b><small>1명당</small></td>`).join('')}</tr>`; }).join('')}</tbody></table></div>`;
  };
  const ex = PRICE.quote('한국', '방문형', 10);
  $app.innerHTML = `<div class="wrap pricing">
    <div class="pg-hd"><div><h1>광고주 요금</h1><p>모집 인원만 정하면 금액이 정해져요. 상담·견적 없이 바로 등록하세요.</p></div><div class="pg-acts">${talkBtn()}<a class="btn btn-pt" href="${state.user?.role === 'owner' ? '#/owner/new' : '#/signup?type=owner'}">${state.user?.role === 'owner' ? '캠페인 등록' : '광고주로 시작하기'}</a></div></div>
    ${PRICE.PRICING.firstFreeCount ? `<div class="pay-note"><b>첫 등록 ${PRICE.PRICING.firstFreeCount}명 무료</b> 처음 올리는 캠페인은 ${PRICE.PRICING.firstFreeCount}명까지 광고비를 받지 않아요. 더 모집하면 ${PRICE.PRICING.firstFreeCount + 1}번째 분부터 요금이 붙어요.</div>` : ''}
    <h2 class="adm-h2">국내 체험단</h2>
    ${table('한국', [['방문형', '매장 방문 후 리뷰'], ['배송형', '제품 받고 리뷰'], ['기자단', '제공 자료로 원고 작성']])}
    <h2 class="adm-h2">일본 체험단</h2>
    ${table('일본', [['방문형', '한국 여행자가 방문 후 리뷰']])}
    <div class="price-ex"><b>예시</b> <span>방문형 10명 모집 → ${PRICE.money(ex.unit, ex.currency)} × 10명</span> = <b>${PRICE.money(ex.total, ex.currency)}</b> <span>부가세 별도</span></div>
    <ul class="price-notes">
      <li>금액은 모두 1명당, 부가세 별도예요. 광고비는 캠페인을 등록할 때 자동으로 계산돼요.</li>
      <li>체험단에게 제공하는 음식·제품·숙박은 광고주가 직접 준비해요.</li>
      <li>등록 → 광고비 입금 → 운영팀 확인 후 게시. 입금은 계좌이체로 받아요.</li>
      <li>모집·선정·리뷰 확인은 광고주 센터에서 직접 할 수 있어요.</li>
    </ul>
  </div>`;
}

async function viewDash(mode) {
  if (guardMode(mode)) return;
  const M = MODES[mode];
  const isAdmin = mode === 'admin';
  const { campaigns, today } = await api(`${M.api}/campaigns`);
  let stats;
  if (isAdmin) {
    const s = await api('/api/admin/stats');
    stats = [['가입 회원', s.users], ['광고주', s.owners], ['검수 대기', s.pendingCampaigns], ['모집중 캠페인', s.open], ['누적 신청', s.applications]];
  } else {
    const sum = (k) => campaigns.reduce((a, c) => a + (c[k] || 0), 0);
    stats = [['내 캠페인', campaigns.length], ['검수 대기', campaigns.filter((c) => c.review_status === 'pending').length],
      ['게시 중', campaigns.filter((c) => c.review_status === 'approved' && c.apply_end >= today).length], ['누적 신청', sum('applicants')], ['리뷰 완료', sum('reviewed')]];
  }
  const empty = !isAdmin && !campaigns.length;
  $app.innerHTML = `<div class="wrap">
    <div class="pg-hd"><div><h1>${M.title}</h1><p>${!isAdmin && state.user.company ? `${esc(state.user.company)} · ` : ''}${M.sub}</p></div><div class="acts-row">${isAdmin ? '' : '<a href="#/pricing" class="btn">요금 보기</a>'}<a href="${M.base}/new" class="btn btn-pt">캠페인 등록</a></div></div>
    <div class="stats">${stats.map(([k, v]) => `<div class="stat"><span>${k}</span><b data-count="${v}">0</b></div>`).join('')}</div>
    ${empty ? `<div class="own-empty">
        <h2>첫 체험단을 모집해 보세요</h2>
        <ol class="own-steps">
          <li><b>캠페인 등록</b><span>제공 내역, 일정, 사진을 올려요</span></li>
          <li><b>광고비 입금</b><span>인원에 맞춰 금액이 자동 계산돼요 · 첫 등록 10명 무료</span></li>
          <li><b>운영팀 검수</b><span>입금 확인 후 보통 1영업일 안에 게시돼요</span></li>
          <li><b>신청자 선정</b><span>블로그·인스타를 보고 직접 골라요</span></li>
          <li><b>리뷰 확인</b><span>올라온 리뷰 주소를 여기서 봐요</span></li>
        </ol>
        <a href="${M.base}/new" class="btn btn-dark btn-lg">캠페인 등록하기</a></div>`
    : `${payNote(campaigns, isAdmin)}<div class="tbl"><table><thead><tr><th>캠페인</th><th>상태</th><th>광고비</th><th>유형</th><th>모집 마감</th><th>신청</th><th>선정</th><th>리뷰</th><th></th></tr></thead>
    <tbody>${campaigns.map((c) => {
      const live = c.review_status === 'approved';
      const acts = [];
      if (isAdmin && c.review_status === 'pending') acts.push(c.pay_status === 'unpaid'
        ? `<button class="btn btn-sm btn-pt" data-approve="${c.id}" data-paid="${esc(PRICE.money(c.price_total, c.currency))}">입금 확인하고 승인</button>`
        : `<button class="btn btn-sm btn-pt" data-approve="${c.id}">승인</button>`, `<button class="btn btn-sm" data-reject="${c.id}">반려</button>`);
      if (live || isAdmin) acts.push(`<a class="btn btn-sm btn-dark" href="${M.base}/c/${c.id}">신청자</a>`);
      if (isAdmin || !live) acts.push(`<a class="btn btn-sm" href="${M.base}/edit/${c.id}">수정</a>`);
      acts.push(`<a class="btn btn-sm" href="#/c/${c.id}">${live ? '보기' : '미리보기'}</a>`);
      return `<tr>
      <td><a href="${live || isAdmin ? `${M.base}/c/${c.id}` : `#/c/${c.id}`}"><b>${esc(c.title)}</b></a>
        <div class="m">${c.country === '일본' ? '<b style="color:#D7263D">일본</b> · ' : ''}${esc(c.brand)} · ${esc(c.category)}${c.hidden ? ' · <b>숨김</b>' : ''}</div>
        ${isAdmin && c.owner_company ? `<div class="m">광고주 ${esc(c.owner_company)}${c.owner_phone ? ` · ${esc(c.owner_phone)}` : ''}</div>` : ''}
        ${c.review_status === 'rejected' && c.reject_reason ? `<div class="m rs-why">반려 사유: ${esc(c.reject_reason)}</div>` : ''}</td>
      <td>${rsTag(c.review_status)}</td>
      <td>${payCell(c)}</td>
      <td>${esc(c.type)}<div class="m">${esc(c.channel)}</div></td>
      <td>${md(c.apply_end)}<div class="m">${c.apply_end < today ? '마감' : left(c.apply_end, today) === 0 ? '오늘 마감' : 'D-' + left(c.apply_end, today)}</div></td>
      <td><b>${c.applicants}</b></td><td>${c.selected} / ${c.recruit_count}</td><td>${c.reviewed}</td>
      <td><div class="acts-row">${acts.join('')}</div></td></tr>`;
    }).join('')}</tbody></table></div>`}
  </div>`;
  countUp($app);
  if (isAdmin) {
    const { inquiries } = await api('/api/admin/inquiries');
    $('.wrap', $app).insertAdjacentHTML('beforeend', `<h2 class="adm-h2">1:1 문의</h2>
      <div class="tbl">${inquiries.length ? `<table><thead><tr><th>문의</th><th>종류</th><th>이메일</th><th>받은 날</th><th></th></tr></thead><tbody>${inquiries.map((q) => `<tr>
        <td><b>${esc(q.title)}</b><div class="m" style="white-space:pre-wrap;max-width:420px">${esc(q.body)}</div></td><td>${esc(q.kind)}</td><td><a class="lk" href="mailto:${esc(q.email)}">${esc(q.email)}</a></td>
        <td>${esc(q.created_at.slice(0, 10))}</td><td>${q.done ? '<span class="st st-reviewed">답변 완료</span>' : `<button class="btn btn-sm" data-qdone="${q.id}">답변 완료로</button>`}</td></tr>`).join('')}</tbody></table>`
      : '<div class="empty"><b>아직 받은 문의가 없습니다</b></div>'}</div>`);
    $$('[data-qdone]').forEach((b) => b.onclick = async () => { await api(`/api/admin/inquiries/${b.dataset.qdone}`, { method: 'PUT', body: { done: true } }); viewDash(mode); });
  }
  $$('[data-approve]').forEach((b) => b.onclick = async () => {
    const paid = b.dataset.paid;
    if (paid && !confirm(`광고비 ${paid} 입금을 확인했나요? 확인하면 바로 사이트에 게시돼요.`)) return;
    try { await api(`/api/admin/campaigns/${b.dataset.approve}/review`, { method: 'PUT', body: { status: 'approved', paid: !!paid } }); toast('승인했습니다. 지금부터 사이트에 보여요'); viewDash(mode); }
    catch (err) { toast(err.message); }
  });
  $$('[data-reject]').forEach((b) => b.onclick = () => openModal(`<form id="rjf"><h2>검수 반려</h2><p class="sub">적은 사유가 광고주 센터에 그대로 보여요.</p>
    <div class="fd"><label>반려 사유</label><textarea name="reason" required maxlength="300" placeholder="예) 대표 사진에 다른 브랜드 로고가 보여요. 사진을 바꿔 다시 요청해 주세요."></textarea></div><div class="err"></div>
    <div class="modal-acts"><button type="button" class="btn btn-lg" data-x>취소</button><button class="btn btn-lg btn-dark">반려하기</button></div></form>`, (m, close) => {
    $('[data-x]', m).onclick = close;
    $('#rjf', m).onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api(`/api/admin/campaigns/${b.dataset.reject}/review`, { method: 'PUT', body: { status: 'rejected', reason: new FormData(e.target).get('reason') } });
        close(); toast('반려했습니다'); viewDash(mode);
      } catch (err) { $('.err', m).textContent = err.message; }
    };
  }));
}

async function viewApplicants(id, mode) {
  if (guardMode(mode)) return;
  const M = MODES[mode];
  const isAdmin = mode === 'admin';
  const { campaign: c, applications } = await api(`${M.api}/campaigns/${id}/applications`);
  const sel = applications.filter((a) => a.status === 'selected' || a.status === 'reviewed').length;
  $app.innerHTML = `<div class="wrap">
    <div class="pg-hd"><div><h1>${esc(c.title)}</h1><p>신청 ${applications.length}명 · 선정 <b style="color:var(--pt)">${sel}</b>/${c.recruit_count}명 · 발표 ${mdLong(c.announce_date)}</p></div>
    <div class="acts-row"><a class="btn" href="${M.base}">목록</a><a class="btn" href="#/c/${c.id}">캠페인 보기</a>${isAdmin ? `<a class="btn btn-dark" href="${M.base}/edit/${c.id}">수정</a>` : ''}</div></div>
    ${!isAdmin ? '<p class="own-note">연락처와 배송 주소는 선정한 분 것만 보여요. 블로그·인스타 주소를 눌러 보고 골라 주세요.</p>' : ''}
    <div class="tbl">${applications.length ? `<table><thead><tr><th>신청자</th><th>활동 채널</th><th>한마디</th><th>상태</th><th>리뷰</th><th>처리</th></tr></thead>
      <tbody>${applications.map((a) => {
        const contact = [a.email, a.phone].filter(Boolean).map(esc).join(' · ');
        return `<tr>
        <td><b>${esc(a.name)}</b>${contact ? `<div class="m">${contact}</div>` : ''}${c.type === '배송형' && a.address ? `<div class="m">${esc(a.address)}</div>` : ''}${a.trip_start ? `<div class="m"><b>방문 ${md(a.trip_start)}~${md(a.trip_end)} · ${a.party}명${a.eng_name ? ` · ${esc(a.eng_name)}` : ''}</b></div>` : ''}<div class="m">리뷰 완료 ${a.done_reviews}건</div></td>
        <td><a class="lk" href="${esc(safeUrl(a.sns_url))}" target="_blank" rel="noopener noreferrer">${esc(a.sns_url)}</a></td>
        <td style="max-width:260px"><span class="m">${esc(a.message) || '-'}</span></td>
        <td>${statusTag(a.status)}</td>
        <td>${a.review_url ? `<a class="lk" href="${esc(safeUrl(a.review_url))}" target="_blank" rel="noopener noreferrer">리뷰 보기</a>` : '<span class="m">-</span>'}</td>
        <td><div class="acts-row">
          ${a.status !== 'selected' && a.status !== 'reviewed' ? `<button class="btn btn-sm btn-pt" data-st="selected" data-id="${a.id}">선정</button>` : ''}
          ${a.status !== 'rejected' && a.status !== 'reviewed' ? `<button class="btn btn-sm" data-st="rejected" data-id="${a.id}">미선정</button>` : ''}
          ${a.status !== 'applied' && (isAdmin || a.status !== 'reviewed') ? `<button class="btn btn-sm" data-st="applied" data-id="${a.id}">되돌리기</button>` : ''}</div></td></tr>`;
      }).join('')}</tbody></table>`
      : '<div class="empty"><b>아직 신청자가 없습니다</b>모집 마감 전까지 신청이 들어오면 여기에 보여요.</div>'}</div></div>`;
  $$('[data-st]').forEach((b) => b.onclick = async () => {
    try { await api(`${M.api}/applications/${b.dataset.id}`, { method: 'PUT', body: { status: b.dataset.st } }); toast('변경되었습니다'); viewApplicants(id, mode); }
    catch (err) { toast(err.message); }
  });
}

async function viewCampaignForm(id, mode) {
  if (guardMode(mode)) return;
  const M = MODES[mode];
  const isAdmin = mode === 'admin';
  let c = { category: '맛집', type: '방문형', channel: '블로그', recruit_count: 5, notice: '', brand: isAdmin ? '' : state.user.company };
  if (id) c = (await api(`${M.api}/campaigns/${id}/applications`)).campaign;
  if (!isAdmin && id && c.review_status === 'approved') {
    $app.innerHTML = `<div class="wrap"><div class="empty"><b>게시 중인 캠페인은 직접 수정할 수 없어요</b>바꿀 내용을 운영팀에 알려 주시면 확인 후 반영해 드려요.<br><a class="btn" href="${M.base}">광고주 센터로</a></div></div>`;
    return;
  }
  const opt = (list, v) => list.map((x) => `<option value="${esc(x)}" ${x === v ? 'selected' : ''}>${x}</option>`).join('');
  $app.innerHTML = `<div class="wrap">
    <div class="pg-hd"><div><h1>${id ? '캠페인 수정' : '캠페인 등록'}</h1>${!isAdmin ? '<p>등록하면 운영팀이 내용을 확인한 뒤(보통 1영업일) 사이트에 올려요.</p>' : ''}</div><a class="btn" href="${M.base}">목록</a></div>
    ${!isAdmin && c.review_status === 'rejected' && c.reject_reason ? `<div class="rs-banner rejected"><b>반려 사유</b> ${esc(c.reject_reason)}<br>고친 뒤 저장하면 다시 검수 요청돼요.</div>` : ''}
    <form class="panel" id="cf">
      <h3>기본 정보</h3>
      <div class="grid2">
        <div class="fd full"><label>캠페인명<small>목록에 [지역]과 함께 표시</small></label><input name="title" required maxlength="80" value="${esc(c.title)}" placeholder="예) 오늘의 브런치"></div>
        <div class="fd"><label>업체·브랜드명</label><input name="brand" required maxlength="40" value="${esc(c.brand)}"></div>
        <div class="fd"><label>국가</label><select name="country">${opt(['한국', '일본'], c.country || '한국')}</select></div>
        <div class="fd"><label>카테고리<small>일본은 맛집·숙박·체험</small></label><select name="category">${opt(ALL_CATS, c.category)}</select></div>
        <div class="fd"><label>유형</label><select name="type">${opt(TYPES, c.type)}</select></div>
        <div class="fd"><label>채널</label><select name="channel">${opt(CHANNELS, c.channel)}</select></div>
        <div class="fd full"><label>제공내역</label><input name="offer" required maxlength="300" value="${esc(c.offer)}" placeholder="예) 브런치 2인 세트 (5만원 상당)"></div>
        <div class="fd"><label>모집 인원</label><input name="recruit_count" type="number" min="1" max="999" required value="${esc(c.recruit_count)}"></div>
        ${isAdmin ? '' : '<div class="fd full"><div class="price-box" id="pbox"></div></div>'}
        <div class="fd"><label>검색 키워드<small>쉼표로 구분</small></label><input name="keywords" value="${esc(c.keywords)}" placeholder="성수맛집, 성수브런치"></div>
      </div>
      <h3>일정</h3>
      <div class="grid2">
        <div class="fd"><label>모집 마감일</label><input name="apply_end" type="date" required value="${esc(c.apply_end)}"></div>
        <div class="fd"><label>선정 발표일</label><input name="announce_date" type="date" required value="${esc(c.announce_date)}"></div>
        <div class="fd"><label>리뷰 마감일</label><input name="review_end" type="date" required value="${esc(c.review_end)}"></div>
      </div>
      <h3>방문·수령 정보</h3>
      <div class="grid2">
        <div class="fd" id="rg-kr"><label>지역<small>시·도와 시·군·구</small></label><div class="rg2"><select id="rg-sido" aria-label="시·도"><option value="">시·도</option>${REGIONS.map((r) => `<option value="${r}" ${String(c.region || '').split(' ')[0] === r ? 'selected' : ''}>${r}</option>`).join('')}</select><select id="rg-gu" aria-label="시·군·구"></select></div></div>
        <div class="fd" id="rg-jp"><label>지역<small>예) 교토 기온</small></label><input id="rg-jp-in" value="${esc(c.region)}" placeholder="교토 기온"></div>
        <input type="hidden" name="region" value="${esc(c.region)}">
        <div class="fd"><label>방문 주소<small>지도에 표시</small></label><input name="address" value="${esc(c.address)}"></div>
        <div class="fd"><label>가능 요일·기간</label><input name="visit_days" value="${esc(c.visit_days)}" placeholder="화~금 (월 휴무) / 선정 후 ~ 2개월"></div>
        <div class="fd"><label>가능 시간</label><input name="visit_time" value="${esc(c.visit_time)}" placeholder="11:00 ~ 20:00"></div>
        <div class="fd full"><label>예약·수령 방법</label><textarea name="reserve_info" placeholder="선정 후 안내 번호로 문자 예약">${esc(c.reserve_info)}</textarea></div>
      </div>
      <h3>상세 내용</h3>
      <div class="fd"><label>업체·제품 소개</label><textarea name="intro" style="min-height:140px">${esc(c.intro)}</textarea></div>
      <div class="fd"><label>리뷰 미션<small>한 줄에 하나씩</small></label><textarea name="mission" style="min-height:140px">${esc(c.mission)}</textarea></div>
      <div class="fd"><label>유의사항<small>한 줄에 하나씩</small></label><textarea name="notice">${esc(c.notice)}</textarea></div>
      <h3>이미지</h3>
      <div class="fd"><label>대표 이미지<small>정사각형 권장 · 5MB 이하</small></label><div class="img-pick" id="pick-main"></div></div>
      <div class="fd"><label>상세 이미지<small>위에서부터 순서대로 길게 이어서 보여집니다 · 최대 20장</small></label><div class="img-pick" id="pick-detail"></div></div>
      <input type="hidden" name="image" value="${esc(c.image)}"><input type="hidden" name="detail_images" value="${esc(c.detail_images)}">
      ${isAdmin ? `<label class="chk"><input type="checkbox" name="hidden" ${c.hidden ? 'checked' : ''}> 목록에서 숨기기</label>` : ''}
      <div class="err"></div>
      <div class="acts-row"><button class="btn btn-pt btn-lg">${isAdmin ? (id ? '저장' : '등록') : (id ? '저장하고 다시 검수 요청' : '검수 요청하기')}</button>${id ? '<button type="button" class="btn btn-lg danger" id="del" style="margin-left:auto">캠페인 삭제</button>' : ''}</div>
    </form></div>`;
  const form = $('#cf');
  const F = form.elements;
  const upload = async (file) => { const fd = new FormData(); fd.append('image', file); return (await api('/api/admin/upload', { method: 'POST', body: fd })).url; };
  const drawPicks = () => {
    const main = F.image.value;
    $('#pick-main').innerHTML = `${main ? `<div class="pv"><img src="${esc(safeUrl(main))}" alt=""><button type="button" data-rm-main>×</button></div>` : ''}
      <label class="upl">${main ? '변경' : '+ 사진'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-up-main></label>`;
    const ds = lines(F.detail_images.value);
    $('#pick-detail').innerHTML = ds.map((u, i) => `<div class="pv"><img src="${esc(safeUrl(u))}" alt=""><button type="button" data-rm="${i}">×</button></div>`).join('')
      + '<label class="upl">+ 사진<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" data-up-detail></label>';
    $('[data-rm-main]', form)?.addEventListener('click', () => { F.image.value = ''; drawPicks(); });
    $$('[data-rm]', form).forEach((b) => b.onclick = () => { const l = lines(F.detail_images.value); l.splice(Number(b.dataset.rm), 1); F.detail_images.value = l.join('\n'); drawPicks(); });
    $('[data-up-main]', form).onchange = async (e) => {
      if (!e.target.files[0]) return;
      try { F.image.value = await upload(e.target.files[0]); drawPicks(); toast('업로드 완료'); } catch (err) { toast(err.message); }
    };
    $('[data-up-detail]', form).onchange = async (e) => {
      const l = lines(F.detail_images.value);
      for (const file of e.target.files) {
        try { l.push(await upload(file)); } catch (err) { toast(err.message); }
      }
      F.detail_images.value = l.slice(0, 20).join('\n');
      drawPicks();
    };
  };
  drawPicks();
  // 광고비: 나라·유형·인원이 바뀌면 바로 다시 계산 (실제 금액은 서버가 같은 표로 다시 계산)
  if (!isAdmin) {
    const paidLock = c.pay_status === 'paid';
    const mine = (await api('/api/owner/campaigns')).campaigns;
    const first = id ? !mine.some((x) => x.id < Number(id)) : !mine.length;
    if (paidLock) ['country', 'type', 'recruit_count'].forEach((n) => { F[n].disabled = true; });
    const drawPrice = () => {
      const q = PRICE.quote(F.country.value, F.type.value, F.recruit_count.value, first);
      F.recruit_count.min = q.min;
      const tiers = PRICE.planOf(F.country.value, F.type.value).tiers;
      $('#pbox').innerHTML = paidLock
        ? `<b>광고비 ${PRICE.money(c.price_total, c.currency)} · 입금 완료</b><span>입금한 캠페인은 인원·유형·나라를 바꿀 수 없어요.</span>`
        : `<div class="pb-row"><span>${esc(F.type.value)} ${q.count}명 × ${PRICE.money(q.unit, q.currency)}</span><b>${q.freeN ? `<s>${PRICE.money(q.unit * q.count, q.currency)}</s> ` : ''}${PRICE.money(q.total, q.currency)}</b></div>
          ${q.freeN ? `<span class="pb-free">첫 캠페인이라 ${q.freeN}명은 무료${q.paidN ? `, ${q.paidN}명만 요금이 붙어요` : '예요'}</span>` : ''}
          <span>${q.count < q.min ? `<em>최소 ${q.min}명부터 모집할 수 있어요.</em> ` : ''}${tiers.map(([n, p], i) => `<span>${i ? `${n}명 이상` : '1명당'} ${PRICE.money(p, q.currency)}</span>`).join(' · ')} · <span>부가세 별도</span> · <a class="lk" href="#/pricing" target="_blank">요금표</a></span>`;
    };
    drawPrice();
    ['country', 'type'].forEach((n) => F[n].addEventListener('change', drawPrice));
    F.recruit_count.addEventListener('input', drawPrice);
  }
  // 지역: 한국은 시·도 → 시·군·구, 일본은 직접 입력
  const curGu = String(c.region || '').split(' ').slice(1).join(' ');
  const drawGu = () => {
    const ds = DISTRICTS[$('#rg-sido').value] || [];
    const list = curGu && !ds.includes(curGu) && $('#rg-sido').value === String(c.region || '').split(' ')[0] ? [...ds, curGu] : ds;
    $('#rg-gu').innerHTML = `<option value="">${ds.length ? '시·군·구' : '전체'}</option>` + list.map((d) => `<option value="${esc(d)}" ${d === curGu ? 'selected' : ''}>${d}</option>`).join('');
    $('#rg-gu').dispatchEvent(new Event('change'));
  };
  const syncCountry = () => {
    const jp = F.country.value === '일본'; $('#rg-kr').hidden = jp; $('#rg-jp').hidden = !jp;
    // 일본은 방문형만: 다른 유형은 숨기고 방문형으로 맞춤
    [...F.type.options].forEach((o) => { o.hidden = o.disabled = jp && !PRICE.JP_TYPES.includes(o.value); });
    if (jp && !PRICE.JP_TYPES.includes(F.type.value)) { F.type.value = PRICE.JP_TYPES[0]; F.type.dispatchEvent(new Event('change')); }
  };
  drawGu(); syncCountry();
  $('#rg-sido').onchange = drawGu;
  F.country.addEventListener('change', syncCountry);
  form.onsubmit = async (e) => {
    e.preventDefault();
    F.region.value = F.country.value === '일본' ? $('#rg-jp-in').value.trim() : [$('#rg-sido').value, $('#rg-sido').value && $('#rg-gu').value].filter(Boolean).join(' ');
    const body = Object.fromEntries(new FormData(form));
    body.hidden = isAdmin ? F.hidden.checked : false;
    try {
      const r = await api(id ? `${M.api}/campaigns/${id}` : `${M.api}/campaigns`, { method: id ? 'PUT' : 'POST', body });
      toast(r.notice || (id ? '저장되었습니다' : '캠페인이 등록되었습니다'));
      go(`#/c/${id || r.id}`);
    } catch (err) { $('.err', form).textContent = err.message; }
  };
  const del = $('#del');
  if (del) del.onclick = async () => {
    if (!confirm('이 캠페인과 신청 내역이 모두 삭제됩니다. 되돌릴 수 없습니다. 삭제할까요?')) return;
    try { await api(`${M.api}/campaigns/${id}`, { method: 'DELETE' }); toast('삭제되었습니다'); go(M.base); }
    catch (err) { toast(err.message); }
  };
}


// ───────── 공지사항 · 고객센터 (작게) ─────────
const NOTICES = [
  { d: '2026-12-19', t: '일본 체험단을 시작했어요', b: '교토·도쿄·오사카·후쿠오카·하코네의 식당, 료칸, 체험 업체와 함께하는 일본 체험단을 열었습니다.\n선정되면 현지 예약은 저희가 대신 잡아 드리고, 현지에서는 예약자 영문 이름만 말씀하시면 됩니다.\n항공권과 현지 교통비는 본인 부담이에요.' },
  { d: '2026-12-19', t: '광고주 센터를 열었어요', b: '가게·브랜드를 운영하는 광고주님이 캠페인을 직접 등록하고 신청자를 고를 수 있는 광고주 센터를 열었습니다.\n등록한 캠페인은 운영팀 검수(보통 1영업일)를 거쳐 사이트에 올라갑니다.' },
  { d: '2026-12-19', t: '리뷰 대가성 문구 표시 기준 안내', b: '공정거래위원회 지침에 따라 리뷰 제목이나 첫머리에 대가를 받았다는 사실을 눈에 띄게 적어야 합니다.\n"체험단", "선물"처럼 애매한 표현만으로는 부족해요. 캠페인 상세에 있는 문구를 복사해 그대로 넣어 주세요.' }
];
const FAQ = [
  ['신청은 몇 개까지 할 수 있나요?', '제한은 없어요. 다만 선정되면 리뷰 마감일까지 꼭 리뷰를 올려야 하니, 일정을 맞출 수 있는 캠페인만 신청해 주세요.'],
  ['선정 결과는 어디서 보나요?', '선정 발표일에 내 체험 화면과 문자로 알려 드려요. 선정되지 않은 경우에도 내 체험에 표시돼요.'],
  ['선정됐는데 사정이 생겨 못 가게 됐어요.', '방문일 전까지 고객센터 1:1 문의로 알려 주세요. 연락 없이 방문하지 않거나 리뷰를 올리지 않으면 이후 신청이 제한될 수 있어요.'],
  ['일본 체험은 항공권도 주나요?', '아니요. 항공권·현지 교통비는 본인 부담이고, 캠페인에 적힌 식사·숙박·체험이 무료로 제공돼요. 항공권은 선정 발표 뒤에 사는 걸 추천해요.'],
  ['리뷰는 언제까지 유지해야 하나요?', '리뷰는 최소 6개월 동안 지우지 말고 유지해 주세요.'],
  ['광고주로 캠페인을 올리려면 어떻게 하나요?', '광고주 회원으로 가입한 뒤 광고주 센터에서 캠페인을 등록하면 돼요. 운영팀 검수를 거쳐 보통 1영업일 안에 게시됩니다.'],
  ['체험단 회원과 광고주 계정을 같이 쓸 수 있나요?', '아니요. 이메일 하나에 한 종류만 가입할 수 있어요. 둘 다 필요하면 다른 이메일로 각각 가입해 주세요.']
];
const ymdDot = (s) => s.replace(/-/g, '.');

function viewNotice(i) {
  if (i != null && NOTICES[i]) {
    const n = NOTICES[i];
    $app.innerHTML = `<div class="wrap"><div class="doc help">
      <p class="help-crumb"><a href="#/notice">공지사항</a></p>
      <h1>${esc(n.t)}</h1><p class="help-date">${ymdDot(n.d)}</p>
      ${lines(n.b).map((l) => `<p>${esc(l)}</p>`).join('')}
      <p><a class="btn" href="#/notice">목록</a></p></div></div>`;
    return;
  }
  $app.innerHTML = `<div class="wrap"><div class="doc help">
    <h1>공지사항</h1>
    <ul class="help-list">${NOTICES.map((n, k) => `<li><a href="#/notice/${k}"><span>${esc(n.t)}</span><em>${ymdDot(n.d)}</em></a></li>`).join('')}</ul>
  </div></div>`;
}

function viewHelp() {
  const u = state.user;
  $app.innerHTML = `<div class="wrap"><div class="doc help">
    <h1>고객센터</h1>
    <p class="help-sub">${SITE.tel ? `전화 ${esc(SITE.tel)} · ` : ''}평일 10:00 ~ 18:00 (점심 12:30 ~ 13:30) · 1:1 문의는 보통 1영업일 안에 답해 드려요.</p>
    <h2>자주 묻는 질문</h2>
    <div class="faq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
    ${SITE.kakao ? `<div class="help-talk"><span>광고주·입점 문의는 카톡이 가장 빨라요.</span>${talkBtn('btn btn-pt')}</div>` : ''}
    <h2>1:1 문의</h2>
    <form id="qf" class="qf">
      <div class="fd"><label>문의 종류</label><select name="kind">${['체험단 신청·선정', '일본 체험', '광고주·캠페인 등록', '계정·기타'].map((k) => `<option value="${k}">${k}</option>`).join('')}</select></div>
      <div class="fd"><label>답변 받을 이메일</label><input name="email" type="email" required value="${esc(u?.email || '')}"></div>
      <div class="fd"><label>제목</label><input name="title" required maxlength="80"></div>
      <div class="fd"><label>내용</label><textarea name="body" required maxlength="2000" placeholder="캠페인 이름이나 신청한 날짜를 적어 주시면 더 빨리 확인할 수 있어요."></textarea></div>
      <div class="err"></div>
      <button class="btn btn-dark btn-lg">문의 보내기</button>
    </form></div></div>`;
  $('#qf').onsubmit = async (e) => {
    e.preventDefault();
    try {
      const r = await api('/api/inquiries', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
      e.target.reset(); toast(r?.notice || '문의가 접수되었습니다. 이메일로 답해 드릴게요');
    } catch (err) { $('.err', e.target).textContent = err.message; }
  };
}

// ───────── 약관·안내 ─────────
const DOCS = {
  terms: () => `<h1>이용약관</h1><div class="date">시행일 ${SITE.termsDate}</div>
    <h2>제1조 (목적)</h2><p>이 약관은 안녕하세요체험단입니다잘부탁드립니다(이하 "회사")이 제공하는 체험단 중개 서비스(이하 "서비스")의 이용 조건과 절차, 회사와 회원의 권리·의무를 정합니다.</p>
    <h2>제2조 (서비스 내용)</h2><p>회사는 광고주가 등록한 체험 캠페인을 회원에게 소개하고, 회원의 신청을 광고주에게 전달하며, 선정·리뷰 등록 과정을 관리합니다. 제공 내역과 체험 진행은 각 광고주의 책임하에 이루어집니다.</p>
    <h2>제3조 (회원의 의무)</h2><ol><li>회원은 선정된 캠페인의 리뷰 미션을 리뷰 마감일까지 이행해야 합니다.</li><li>리뷰에는 대가를 받았다는 사실을 공정거래위원회 「추천·보증 등에 관한 표시·광고 심사지침」에 따라 명확히 밝혀야 합니다.</li><li>타인의 SNS 계정을 도용하거나 허위 정보로 신청해서는 안 됩니다.</li></ol>
    <h2>제4조 (이용 제한)</h2><p>선정 후 정당한 사유 없이 리뷰를 등록하지 않거나, 제공받은 제품·서비스를 되파는 등 부정 이용이 확인되면 회사는 신청 제한 또는 이용 정지를 할 수 있습니다.</p>
    <h2>제5조 (콘텐츠 활용)</h2><p>회원이 작성한 리뷰는 회원에게 저작권이 있으며, 광고주는 캠페인 홍보 목적에 한해 출처를 밝히고 활용할 수 있습니다.</p>
    <h2>제6조 (탈퇴)</h2><p>회원은 언제든지 내 정보 화면에서 탈퇴할 수 있으며, 탈퇴 시 회원 정보와 신청 내역은 즉시 삭제됩니다.</p>`,
  privacy: () => `<h1>개인정보처리방침</h1><div class="date">시행일 ${SITE.termsDate}</div>
    <h2>1. 수집하는 항목과 목적</h2><table><thead><tr><th>항목</th><th>목적</th></tr></thead><tbody>
      <tr><td>이메일, 비밀번호, 이름(닉네임)</td><td>회원 식별, 로그인</td></tr>
      <tr><td>휴대폰 번호</td><td>선정 결과 및 체험 진행 안내</td></tr>
      <tr><td>블로그·인스타그램·유튜브 주소</td><td>캠페인 신청 심사, 리뷰 확인</td></tr>
      <tr><td>배송 주소</td><td>배송형 캠페인 제품 발송</td></tr></tbody></table>
    <h2>2. 보유 기간</h2><p>회원 탈퇴 시 즉시 파기합니다. 단, 관계 법령에 따라 보존해야 하는 정보는 해당 기간 동안 보관합니다.</p>
    <h2>3. 제3자 제공</h2><p>캠페인에 <b>선정된 경우에 한해</b> 체험 진행을 위해 해당 캠페인 광고주에게 이름, 휴대폰 번호, SNS 주소(배송형은 배송 주소 포함)를 제공합니다. 광고주는 캠페인 종료 후 지체 없이 파기해야 합니다.</p><h2>3-1. 국외 이전 (일본 체험)</h2><p>일본 체험에 선정되면, 신청 때 별도로 동의한 경우에 한해 예약을 위해 <b>영문 이름, 방문 날짜, 인원</b>을 해당 캠페인의 일본 현지 업체(캠페인 상세에 표시된 업체)에 이메일 또는 메신저로 전달합니다. 전달받은 업체는 예약 확인과 방문 응대에만 사용하고 방문일이 지나면 파기해야 합니다. 동의하지 않으면 일본 체험은 신청할 수 없지만 한국 체험 이용에는 영향이 없습니다.</p>
    <h2>4. 이용자의 권리</h2><p>회원은 내 정보 화면에서 언제든 정보를 조회·수정하거나 탈퇴할 수 있습니다.</p>
    <h2>5. 개인정보 보호책임자</h2><p>${SITE.privacyOfficer ? esc(SITE.privacyOfficer) : '(운영자 정보 입력 필요)'} ${SITE.email ? ' · ' + esc(SITE.email) : ''}</p>`,
  guide: () => `<h1>체험단 이용 안내</h1><div class="date">처음 이용하시나요?</div>
    <h2>1. 신청</h2><p>원하는 캠페인에서 활동할 SNS 주소와 연락처를 적어 신청합니다. 신청 한마디를 구체적으로 쓰면 선정 확률이 올라갑니다.</p>
    <h2>2. 선정 발표</h2><p>발표일에 내 체험 화면과 문자로 결과를 알려드립니다.</p>
    <h2>3. 체험</h2><p>방문형은 안내된 방법으로 예약 후 방문하고, 배송형은 택배로 제품을 받습니다.</p>
    <h2>4. 리뷰 등록</h2><p>미션에 맞게 리뷰를 올린 뒤, 내 체험 화면에 리뷰 주소를 등록하면 끝입니다. 리뷰 첫머리에 대가성 문구를 꼭 넣어 주세요.</p>`
};
function viewDoc(k) { $app.innerHTML = `<div class="wrap"><div class="doc">${DOCS[k]()}</div></div>`; }

// ───────── 라우터 ─────────
async function loadMe() {
  const { user } = await api('/api/me');
  state.user = user;
  renderUser();
}
function teardown() {
  state.timers.forEach(clearInterval);
  state.observers.forEach((o) => o.disconnect());
  state.cleanup.forEach((f) => f());
  state.timers = []; state.observers = []; state.cleanup = [];
  $('#sticky-cta').innerHTML = '';
  $('#modal-root').innerHTML = '';
}
let lastPath = null;
async function route() {
  teardown();
  const h = location.hash.replace(/\?.*$/, '') || '#/';
  let m;
  // 같은 화면에서 필터만 바뀌면 보던 자리 그대로(맨 위로 스르륵 올라가지 않게)
  const samePage = h === lastPath;
  lastPath = h;
  if (!samePage) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    $app.style.animation = 'none'; void $app.offsetWidth; $app.style.animation = '';
  } else $app.style.minHeight = $app.offsetHeight + 'px';
  markGnb();
  try {
    if (h === '#/' || h === '') return await viewHome();
    if (h === '#/list') return await viewList();
    if (h === '#/japan') return await viewJapan();
    if ((m = h.match(/^#\/c\/(\d+)$/))) return await viewDetail(m[1]);
    if (h === '#/login') return viewLogin();
    if (h === '#/signup') return viewSignup();
    if (h === '#/my') return await viewMy();
    if ((m = h.match(/^#\/(admin|owner)$/))) return await viewDash(m[1]);
    if ((m = h.match(/^#\/(admin|owner)\/new$/))) return await viewCampaignForm(null, m[1]);
    if ((m = h.match(/^#\/(admin|owner)\/edit\/(\d+)$/))) return await viewCampaignForm(m[2], m[1]);
    if ((m = h.match(/^#\/(admin|owner)\/c\/(\d+)$/))) return await viewApplicants(m[2], m[1]);
    if (['#/terms', '#/privacy', '#/guide'].includes(h)) return viewDoc(h.slice(2));
    if (h === '#/notice') return viewNotice(null);
    if ((m = h.match(/^#\/notice\/(\d+)$/))) return viewNotice(Number(m[1]));
    if (h === '#/help') return viewHelp();
    if (h === '#/pricing') return viewPricing();
    if (h === '#/biz') return viewBiz();
    $app.innerHTML = '<div class="wrap"><div class="empty"><b>페이지를 찾을 수 없습니다</b><a class="btn" href="#/">홈으로</a></div></div>';
  } catch (e) {
    $app.innerHTML = `<div class="wrap"><div class="empty"><b>${esc(e.message)}</b><a class="btn" href="#/">홈으로</a></div></div>`;
  } finally {
    requestAnimationFrame(() => { $app.style.minHeight = ''; });
  }
}

// ───────── 고르기 목록: 브라우저 기본 목록 대신 사이트 모양으로 ─────────
const DD_ARROW = '<svg class="dd-ar" width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
const DD_CHECK = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.2l3 3 6-6.4" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function closeDropdowns(except) {
  $$('.dd.open').forEach((d) => { if (d !== except) { d.classList.remove('open'); d.querySelector('.dd-btn').setAttribute('aria-expanded', 'false'); } });
}
// 여러 개 고르기 공통: 열기·닫기, 초기화·적용
function pickerShell(wrap, getSel, onPick, redraw) {
  const btn = wrap.querySelector('.dd-btn');
  wrap.addEventListener('click', (e) => e.stopPropagation());
  btn.onclick = () => {
    const was = wrap.classList.contains('open');
    closeDropdowns();
    if (was) return;
    redraw();
    wrap.classList.remove('right');
    wrap.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
    const r = wrap.querySelector('.dd-menu').getBoundingClientRect();
    if (r.right > window.innerWidth - 8) wrap.classList.add('right');
  };
  wrap.querySelector('[data-apply]').onclick = () => { closeDropdowns(); onPick(getSel()); };
}
function multiPicker(wrap, cur, onPick) {
  let sel = [...cur];
  const draw = () => wrap.querySelectorAll('.mp-list [data-v]').forEach((b) => b.classList.toggle('on', sel.includes(b.dataset.v)));
  wrap.querySelector('.mp-list').onclick = (e) => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    sel = sel.includes(b.dataset.v) ? sel.filter((x) => x !== b.dataset.v) : [...sel, b.dataset.v];
    draw();
  };
  wrap.querySelector('[data-reset]').onclick = () => { sel = []; draw(); };
  pickerShell(wrap, () => sel, onPick, () => { sel = [...cur]; draw(); });
}
function regionPicker(wrap, cur, onPick) {
  const sub = wrap.querySelector('.rg-sub');
  let sel = [...cur];
  let sido = (cur[0] || '서울').split(' ')[0];
  const draw = () => {
    wrap.querySelectorAll('[data-sido]').forEach((b) => {
      const n = sel.filter((v) => v.split(' ')[0] === b.dataset.sido).length;
      b.classList.toggle('on', b.dataset.sido === sido);
      b.querySelector('em').textContent = n ? n : '';
    });
    const groups = Object.keys(REGION_TREE[sido] || {});
    sub.innerHTML = [`<button type="button" data-v="${sido}" class="${sel.includes(sido) ? 'on' : ''}"><span>${sido} 전체</span>${DD_CHECK}</button>`,
      ...groups.map((g) => `<button type="button" data-v="${sido} ${g}" class="${sel.includes(`${sido} ${g}`) ? 'on' : ''}"><span>${g}</span>${DD_CHECK}</button>`)].join('');
  };
  wrap.querySelector('.rg-sido').onclick = (e) => { const b = e.target.closest('[data-sido]'); if (b) { sido = b.dataset.sido; draw(); } };
  sub.onclick = (e) => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    const v = b.dataset.v;
    if (sel.includes(v)) sel = sel.filter((x) => x !== v);
    else if (v === sido) sel = [...sel.filter((x) => x.split(' ')[0] !== sido), v]; // 시·도 전체를 고르면 그 안의 세부 지역은 뺌
    else sel = [...sel.filter((x) => x !== sido), v];
    draw();
  };
  wrap.querySelector('[data-reset]').onclick = () => { sel = []; draw(); };
  pickerShell(wrap, () => sel, onPick, () => { sel = [...cur]; sido = (cur[0] || sido).split(' ')[0]; draw(); });
}
function enhanceSelect(sel) {
  if (sel.dataset.dd) return;
  sel.dataset.dd = '1';
  const wrap = document.createElement('div');
  wrap.className = 'dd' + (sel.closest('.fbar') ? ' dd-pill' : ' dd-field') + (sel.classList.contains('sortsel') ? ' dd-sort' : '');
  sel.parentNode.insertBefore(wrap, sel);
  wrap.appendChild(sel);
  sel.tabIndex = -1;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'dd-btn';
  btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
  if (sel.getAttribute('aria-label')) btn.setAttribute('aria-label', sel.getAttribute('aria-label'));
  const menu = document.createElement('div');
  menu.className = 'dd-menu'; menu.setAttribute('role', 'listbox');
  const draw = () => {
    btn.innerHTML = `<span>${esc(sel.options[sel.selectedIndex]?.text || '')}</span>${DD_ARROW}`;
    menu.innerHTML = [...sel.options].map((o, i) => o.hidden ? '' : `<button type="button" role="option" data-i="${i}" aria-selected="${i === sel.selectedIndex}" class="${i === sel.selectedIndex ? 'on' : ''}"><span>${esc(o.text)}</span>${i === sel.selectedIndex ? DD_CHECK : ''}</button>`).join('');
  };
  draw();
  wrap.append(btn, menu);
  sel.addEventListener('change', draw); // 코드로 값·숨김이 바뀌어도 버튼·목록을 맞춤
  const open = () => {
    draw();
    closeDropdowns(wrap);
    wrap.classList.remove('up', 'right');
    wrap.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
    const r = menu.getBoundingClientRect();
    if (r.right > window.innerWidth - 8) wrap.classList.add('right');
    if (r.bottom > window.innerHeight - 8 && wrap.getBoundingClientRect().top > r.height + 16) wrap.classList.add('up');
    (menu.querySelector('.on') || menu.firstElementChild)?.focus({ preventScroll: true });
  };
  btn.addEventListener('click', (e) => { e.stopPropagation(); if (wrap.classList.contains('open')) closeDropdowns(); else open(); });
  btn.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
  menu.addEventListener('click', (e) => {
    e.stopPropagation();
    const b = e.target.closest('[data-i]');
    if (!b) return;
    const changed = sel.selectedIndex !== +b.dataset.i;
    sel.selectedIndex = +b.dataset.i;
    draw(); closeDropdowns(); btn.focus();
    if (changed) sel.dispatchEvent(new Event('change', { bubbles: true }));
  });
  menu.addEventListener('keydown', (e) => {
    const items = [...menu.children];
    const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[Math.min(items.length - 1, i + 1)].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[Math.max(0, i - 1)].focus(); }
    else if (e.key === 'Escape' || e.key === 'Tab') { e.stopPropagation(); closeDropdowns(); btn.focus(); }
  });
  sel.addEventListener('change', draw);
}
document.addEventListener('click', () => closeDropdowns());
window.addEventListener('resize', () => closeDropdowns());
const ddScan = () => $$('#app select, #modal-root select').forEach(enhanceSelect);
new MutationObserver(ddScan).observe(document.body, { childList: true, subtree: true });

renderGnb();
renderFooter();
window.addEventListener('hashchange', route);
loadMe().catch(() => {}).finally(route);

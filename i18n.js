/* 언어 선택 (한국어·English·日本語)
   화면에 한국어 글이 나올 때마다 i18n-dict.js 번역표에서 찾아 바꿉니다.
   번역표 규칙: # = 숫자, @ = 날짜, % = 아무 글(가게 이름 등, 그 글도 다시 번역 시도)
   번역하지 않을 곳: data-noi18n 이 붙은 요소 안 (리뷰용 한국어 키워드·대가성 문구) */
(function () {
  const LANGS = { ko: '한국어', en: 'English', ja: '日本語' };
  const q = new URLSearchParams(location.search).get('lang');
  if (q && LANGS[q]) localStorage.setItem('lang', q);
  const nav = (navigator.language || 'ko').slice(0, 2);
  const LANG = localStorage.getItem('lang') || (nav === 'ja' ? 'ja' : nav === 'ko' ? 'ko' : 'en');
  window.LANG = LANG;
  document.documentElement.lang = LANG;

  // 언어 고르기 (헤더 구석 + 아래쪽)
  function picker() {
    for (const host of document.querySelectorAll('[data-lang-picker]')) {
      if (host.dataset.ready) continue;
      host.dataset.ready = '1';
      host.setAttribute('data-noi18n', '');
      host.innerHTML = `<button type="button" class="lang-btn" aria-haspopup="true" aria-label="Language">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>
        <span>${LANGS[LANG]}</span></button>
        <div class="lang-menu" role="menu">${Object.entries(LANGS).map(([k, v]) => `<button type="button" role="menuitemradio" aria-checked="${k === LANG}" data-lang="${k}" class="${k === LANG ? 'on' : ''}">${v}</button>`).join('')}</div>`;
      const btn = host.querySelector('.lang-btn');
      btn.onclick = (e) => { e.stopPropagation(); document.querySelectorAll('[data-lang-picker].open').forEach((x) => x !== host && x.classList.remove('open')); host.classList.toggle('open'); };
      host.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => {
        localStorage.setItem('lang', b.dataset.lang);
        const u = new URL(location.href); u.searchParams.delete('lang');
        location.replace(u.pathname + u.search + u.hash); location.reload();
      });
    }
  }
  document.addEventListener('click', () => document.querySelectorAll('[data-lang-picker].open').forEach((x) => x.classList.remove('open')));

  if (LANG === 'ko') { window.tr = (s) => s; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', picker); else picker(); return; }

  const RAW = window.I18N_DICT || {};
  const IDX = LANG === 'en' ? 0 : 1;
  const HAN = /[가-힣]/;
  const W_KO = '일월화수목금토';
  const W = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ja: ['日', '月', '火', '水', '木', '金', '土'] }[LANG];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DATE_SRC = '(\\d{1,2})\\.(\\d{1,2})\\(([일월화수목금토])\\)|(\\d{1,2})월 (\\d{1,2})일\\(([일월화수목금토])\\)';
  const DATE = new RegExp(DATE_SRC, 'g');
  function fmtDate(m) {
    const long = m[4] != null;
    const mo = Number(long ? m[4] : m[1]), d = Number(long ? m[5] : m[2]), w = W[W_KO.indexOf(long ? m[6] : m[3])];
    if (LANG === 'en') return `${MON[mo - 1]} ${d} (${w})`;
    return long ? `${mo}月${d}日(${w})` : `${mo}/${d}(${w})`;
  }

  // 번역표 정리: 정확히 찾는 표 + % 가 든 문형 목록
  const EXACT = new Map();
  const PATTERNS = [];
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const [k, v] of Object.entries(RAW)) {
    const val = Array.isArray(v) ? v[IDX] : v;
    if (val == null) continue;
    if (k.includes('%')) {
      const re = new RegExp('^' + esc(k).replace(/%/g, '(.+?)').replace(/#/g, '(\\d+)').replace(/@/g, '(' + DATE_SRC.replace(/(^|[^\\])\((?!\?)/g, '$1(?:') + ')') + '$');
      const order = [...k.matchAll(/[%#@]/g)].map((x) => x[0]);
      PATTERNS.push({ re, order, val });
    } else EXACT.set(k, val);
  }

  function fill(val, toks) {
    const pools = { '#': [], '@': [], '%': [] };
    toks.forEach(([t, v]) => pools[t].push(v));
    return val.replace(/[#@%]/g, (t) => (pools[t].length ? pools[t].shift() : t));
  }
  const miss = (window.__i18nMiss = new Set());

  function trCore(s) {
    if (!HAN.test(s)) {
      const dd = s.match(/^(\(?)D-(\d+)(\)?)$/);
      if (dd) return dd[1] + (LANG === 'en' ? `${dd[2]} day${dd[2] === '1' ? '' : 's'} left` : `あと${dd[2]}日`) + dd[3];
      return s;
    }
    // 1) 날짜·숫자를 자리표로 바꿔 정확히 찾기
    const toks = [];
    const key = s.replace(DATE, (...m) => { toks.push(['@', fmtDate(m), m.index]); return '\u0002'; })
      .replace(/\d+/g, (x) => { toks.push(['#', x]); return '\u0001'; });
    // 자리표 순서를 원래 순서대로 (날짜를 먼저 뽑았으니 다시 정렬)
    const ordered = [];
    { let di = 0, ni = 0; const ds = toks.filter((t) => t[0] === '@'), ns = toks.filter((t) => t[0] === '#');
      for (const ch of key) { if (ch === '\u0002') ordered.push(ds[di++]); else if (ch === '\u0001') ordered.push(ns[ni++]); } }
    const k = key.replace(/\u0002/g, '@').replace(/\u0001/g, '#');
    if (EXACT.has(k)) return fill(EXACT.get(k), ordered);
    // 2) % 가 든 문형
    for (const p of PATTERNS) {
      const m = s.match(p.re);
      if (!m) continue;
      const vals = [];
      let gi = 1;
      for (const t of p.order) {
        const g = m[gi++];
        if (t === '@') { const dm = g.match(new RegExp('^' + DATE_SRC + '$')); vals.push(['@', dm ? fmtDate(dm) : g]); }
        else vals.push([t, t === '%' ? tr(g) : g]);
      }
      return fill(p.val, vals);
    }
    // 3) 날짜만 있는 글
    if (/^[\s~@\-·]*$/.test(k.replace(/#/g, ''))) return fill(k, ordered);
    // 4) ' · ' 로 이어진 글은 조각마다
    if (s.includes(' · ')) return s.split(' · ').map(tr).join(' · ');
    // 4) 앞뒤 기호 벗기기: [교토], (D-3), · 신청 …
    const w = s.match(/^([\s·\[(/~]+)?(.*?)([\s\])]+)?$/s);
    if (w && (w[1] || w[3]) && w[2]) return (w[1] || '') + tr(w[2]) + (w[3] || '');
    miss.add(k);
    return s;
  }
  const cache = new Map();
  function tr(s) {
    if (s == null) return s;
    const str = String(s);
    // 여러 줄 글(줄바꿈 그대로 보이는 곳)은 통째로 먼저, 없으면 줄마다
    if (/\S\s*\n\s*\S/.test(str)) {
      const whole = str.trim().replace(/\s+/g, ' ');
      const t = trCore(whole);
      if (t !== whole) return t;
      miss.delete(whole.replace(DATE, '@').replace(/\d+/g, '#'));
      return str.split('\n').map((l) => tr(l)).join('\n');
    }
    const m = str.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const core = m[2].replace(/\s+/g, ' ');
    if (!core) return s;
    let out = cache.get(core);
    if (out === undefined) { out = trCore(core); cache.set(core, out); }
    return m[1] + out + m[3];
  }
  window.tr = tr;

  // 화면 바꾸기
  const SKIP = 'script,style,textarea,[data-noi18n],[contenteditable]';
  const done = new WeakMap();
  const doneAttr = new WeakMap();
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  function textNode(n) {
    if (done.get(n) === n.data) return;
    const p = n.parentElement;
    if (!p || p.closest(SKIP)) return;
    if (!HAN.test(n.data) && !/^\s*\(?D-\d+\)?\s*$/.test(n.data)) return;
    const t = tr(n.data);
    if (t !== n.data) n.data = t;
    done.set(n, n.data);
  }
  function element(el) {
    if (el.closest && el.closest(SKIP)) return;
    if (!el.getAttribute) return;
    let seen = doneAttr.get(el);
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (!v || !HAN.test(v) || (seen && seen[a] === v)) continue; // 이미 번역해 둔 값이면 다시 건드리지 않음
      const t = tr(v);
      if (!seen) doneAttr.set(el, (seen = {}));
      seen[a] = t;
      if (t !== v) el.setAttribute(a, t);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return textNode(root);
    if (root.nodeType !== 1) return;
    element(root);
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = it.nextNode())) { if (n.nodeType === 3) textNode(n); else element(n); }
  }
  function start() {
    picker();
    walk(document.body);
    document.title = tr(document.title);
    const md = document.querySelector('meta[name=description]');
    if (md) md.content = tr(md.content);
    new MutationObserver((list) => {
      for (const r of list) {
        if (r.type === 'characterData') textNode(r.target);
        else if (r.type === 'attributes') element(r.target);
        else r.addedNodes.forEach(walk);
      }
      picker();
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    const ti = document.querySelector('title');
    if (ti) new MutationObserver(() => { const t = tr(document.title); if (t !== document.title) document.title = t; }).observe(ti, { childList: true });
  }
  const oc = window.confirm.bind(window), oa = window.alert.bind(window);
  window.confirm = (m) => oc(tr(m));
  window.alert = (m) => oa(tr(m));
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

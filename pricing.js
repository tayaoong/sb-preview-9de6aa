// 광고주 요금표 — 가격을 바꾸려면 이 파일의 숫자만 고치면 됩니다. (서버·화면·데모가 모두 이 파일을 씀)
// 금액은 1명당, 부가세 별도. tiers: [몇 명부터, 1명당 금액]
(function (root) {
  const PRICING = {
    firstFreeCount: 10, // 광고주마다 첫 캠페인은 10명까지 무료 (11번째부터 요금). 없애려면 0
    plans: {
      '한국/방문형': { currency: 'KRW', min: 5, tiers: [[5, 20000], [10, 18000], [30, 15000]] },
      '한국/배송형': { currency: 'KRW', min: 5, tiers: [[5, 20000], [10, 18000], [30, 15000]] },
      '한국/기자단': { currency: 'KRW', min: 5, tiers: [[5, 15000], [10, 13000], [30, 10000]] },
      '일본/방문형': { currency: 'JPY', min: 3, tiers: [[3, 4000], [10, 3500], [30, 3000]] },
      '일본/배송형': { currency: 'JPY', min: 3, tiers: [[3, 4000], [10, 3500], [30, 3000]] },
      '일본/기자단': { currency: 'JPY', min: 3, tiers: [[3, 3000], [10, 2500], [30, 2000]] }
    }
  };
  const planOf = (country, type) => PRICING.plans[`${country === '일본' ? '일본' : '한국'}/${type}`] || PRICING.plans['한국/방문형'];
  // 견적: 인원에 맞는 1명당 금액 × (인원 - 무료 인원). first = 광고주의 첫 캠페인인지
  function quote(country, type, count, first) {
    const p = planOf(country, type);
    const n = Math.max(0, parseInt(count, 10) || 0);
    let unit = p.tiers[0][1];
    for (const [from, price] of p.tiers) if (n >= from) unit = price;
    const freeN = first ? Math.min(n, PRICING.firstFreeCount || 0) : 0;
    return { currency: p.currency, min: p.min, count: n, unit, freeN, paidN: n - freeN, total: unit * (n - freeN), first: !!first };
  }
  // 화면 언어에 맞춰: 한국어 20,000원 · English ₩20,000 · 日本語 20,000ウォン (엔화는 모두 ¥)
  const money = (n, cur) => {
    const v = Number(n).toLocaleString('en-US');
    if (cur === 'JPY') return `¥${v}`;
    const lang = typeof window !== 'undefined' && window.LANG;
    return lang === 'en' ? `₩${v}` : lang === 'ja' ? `${v}ウォン` : `${v}원`;
  };
  const api = { PRICING, planOf, quote, money };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PRICE = api;
})(typeof window !== 'undefined' ? window : globalThis);

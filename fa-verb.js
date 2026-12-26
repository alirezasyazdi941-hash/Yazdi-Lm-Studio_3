/* ابزار صرف فعل: همه‌ی صیغه‌های فعل‌های پرکاربرد را می‌سازد و فعلِ پایان جمله را بازمی‌شناسد */
(function (root) {
  const VERBS = 'رفت:رو آمد:آ خورد:خور دید:بین گفت:گو کرد:کن شد:شو داد:ده زد:زن گرفت:گیر کشید:کش داشت:دار خواند:خوان نوشت:نویس خرید:خر ساخت:ساز برد:بر آورد:آور دانست:دان توانست:توان خواست:خواه بارید:بار بست:بند نشست:نشین خوابید:خواب رسید:رس ماند:مان پرسید:پرس شنید:شنو فروخت:فروش آموخت:آموز دوید:دو ایستاد:ایست کاشت:کار شست:شو پخت:پز یافت:یاب گشت:گرد ریخت:ریز گذاشت:گذار انداخت:انداز شناخت:شناس'.split(' ').map(x => x.split(':'));
  const P = [['م', 'ام'], ['ی', 'ای'], ['', 'است'], ['یم', 'ایم'], ['ید', 'اید'], ['ند', 'اند']];
  const forms = new Map();
  const add = (f, lemma, tense, person, neg) => { const k = f.replace(/\u200c/g, ''); if (!forms.has(k)) forms.set(k, { lemma, tense, person, neg }); };
  for (const [past, pres] of VERBS) {
    const lemma = past + 'ن', pp = past + 'ه', y = /[اآ]$/.test(pres) || pres === 'گو';
    for (let i = 0; i < 6; i++) for (const neg of [false, true]) {
      const e = P[i][0], n = neg ? 'ن' : '', E = i === 2 ? 'د' : e, pe = (y && E ? 'ی' : '') + E;
      const nn = v => neg ? (v.startsWith('آ') ? 'نیا' + v.slice(1) : 'ن' + v) : v;
      add(nn(past) + e, lemma, 'گذشتهٔ ساده', i, neg);
      /* «می‌خواند»: صیغه‌ی مضارع بر گذشته‌ی استمراریِ هم‌شکل مقدم است */
      if (lemma !== 'داشتن') add(n + 'می' + pres + pe, lemma, 'حال (مضارع اخباری)', i, neg);
      else add(n + pres + pe, lemma, 'حال', i, neg);
      add(n + 'می' + past + e, lemma, 'گذشتهٔ استمراری', i, neg);
      const sub = pres === 'آ' ? (neg ? 'نیا' : 'بیا') : (neg ? 'ن' : 'ب') + pres;
      add(sub + pe, lemma, 'مضارع التزامی', i, neg);
      if (i === 1) add(sub, lemma, 'امر', 1, neg);
      add(nn(pp) + ' ' + P[i][1], lemma, 'گذشتهٔ نقلی (ماضی نقلی)', i, neg);
      if (i !== 2) add(nn(pp) + P[i][1], lemma, 'گذشتهٔ نقلی (ماضی نقلی)', i, neg);
      add(nn(pp) + ' بود' + e, lemma, 'گذشتهٔ بعید (ماضی بعید)', i, neg);
      add(n + 'خواه' + (i === 2 ? 'د' : e) + ' ' + past, lemma, 'آینده (مستقبل)', i, neg);
    }
  }
  const key = w => w.replace(/\u200c/g, '');
  /** words: واژه‌های جمله؛ خروجی: {len, text, lemma, tense, person, neg, passive} */
  function find(words) {
    const n = words.length;
    for (const len of [3, 2, 1]) {
      if (len > n) continue;
      const w = words.slice(n - len).map(key);
      let f = forms.get(w.join(' ')) || (w[0] === 'می' || w[0] === 'نمی' ? forms.get(w.join('')) : null);
      /* مجهول: صفت مفعولی + صرفِ شدن */
      if (!f && len > 1 && /ه$/.test(w[0]) && forms.has(w[0].slice(0, -1))) {
        const s = forms.get(w.slice(1).join(' '));
        if (s?.lemma === 'شدن') f = { ...s, lemma: forms.get(w[0].slice(0, -1)).lemma, passive: true };
      }
      if (f) return { ...f, len, text: words.slice(n - len).join(' ') };
    }
    return null;
  }
  const api = { find };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FaVerb = api;
})(typeof window !== 'undefined' ? window : globalThis);

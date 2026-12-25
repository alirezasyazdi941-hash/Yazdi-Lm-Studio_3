/* هیپوکامپ ← مرور فعال: «سؤال بساز» از آخرین فایل (جای‌خالی از خود متن). */
(function (root) {
  const ASK = /^\s*(از (فایل|متن|کتاب) )?(سؤال|سوال|آزمونک|کارت مرور|فلش ?کارت)(‌ها| ها)? ?(از (فایل|متن|کتاب) )?(بساز|بده|طرح کن)\s*[.!]?\s*$/;
  const CLOZE = [/^(.{3,60}?) (عبارت است از .+)$/, /^(.{3,60}?) ((?:یک|روشی|نوعی) .+است\.?)$/, /^(.+?) (?:در سال )([0-9۰-۹]{4})(.+)$/];
  function make(text, max = 10) {
    const out = [];
    for (const s of String(text).split(/(?<=[.!؟])\s+|\n/).map(x => x.trim()).filter(x => x.length > 25 && x.length < 260)) {
      let m;
      if ((m = CLOZE[2].exec(s))) out.push({ q: `${m[1]} در سال …… ${m[3].trim()}`, a: m[2] });
      else if ((m = CLOZE[0].exec(s) || CLOZE[1].exec(s))) out.push({ q: `…… ${m[2]}`, a: m[1] });
      if (out.length >= max) break;
    }
    return out;
  }
  async function handle(q, reader) {
    if (!ASK.test(q)) return null;
    const doc = await reader?.current();
    const cards = doc ? make(doc.pages.map(p => p.text).join('\n')) : [];
    const text = !doc ? 'اول یک فایل پیوست کن.' : !cards.length ? 'در این فایل جمله‌ی تعریفی یا تاریخ‌داری برای ساخت سؤال پیدا نکردم.'
      : `مرور فعال از «${doc.name}» — اول خودت جواب بده:\n\n` + cards.map((c, i) => `${(i + 1).toLocaleString('fa')}) ${c.q}`).join('\n') + '\n\nپاسخ‌ها:\n' + cards.map((c, i) => `${(i + 1).toLocaleString('fa')}) ${c.a}`).join('\n');
    return { text, src: 'مرور', steps: ['ساخت سؤال از متن'] };
  }
  const api = { make, handle, ASK };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Study = api;
})(typeof window !== 'undefined' ? window : globalThis);

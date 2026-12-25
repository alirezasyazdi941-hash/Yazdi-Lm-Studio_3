/* کنترل کیفیت نقل‌قول: متن درهمِ جدول و فرمولِ استخراج‌شده از PDF جواب به حساب نمی‌آید. */
(function (root) {
  /** سهم توکن‌های تک‌حرفی، عددی یا نشانه؛ متن معمولی زیر ۰٫۳ است */
  function junkRatio(text) {
    const t = String(text || '').split(/\s+/).filter(Boolean);
    return t.length ? t.filter(x => x.length === 1 && x !== 'و' || /^[\d۰-۹.,:/+\-−=*()]+$/.test(x)).length / t.length : 0;
  }
  const readable = text => String(text).split(/\s+/).length < 12 || junkRatio(text) <= 0.45;

  /** بندهای ناخوانا را از نقل‌قول حذف می‌کند؛ اگر چیزی نماند null */
  function filter(reply) {
    if (!reply?.text) return reply;
    const blocks = reply.text.split(/(?<=— منبع:[^\n]*)\n\s*\n/);
    const good = blocks.filter(b => readable(b.replace(/— منبع:[^\n]*/g, '')));
    if (good.length === blocks.length) return reply;
    return good.length ? { ...reply, text: good.join('\n\n') } : null;
  }

  const api = { junkRatio, readable, filter };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Quality = api;
})(typeof window !== 'undefined' ? window : globalThis);

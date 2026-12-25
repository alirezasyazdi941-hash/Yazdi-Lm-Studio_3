/* جابه‌جایی بین حالت‌ها و جستجوی عمیق */
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  /* «۲+۲ را حساب کن و بعد وب: منطق» → دو بخش، هر کدام با حالت خودش */
  function split(q) {
    if (/```|^\s*(یاد|به ?خاطر|ابزار|ترجمه)|\nاگر |^\s*اگر /.test(q)) return [q];
    const p = q.split(/\s*(?:؛|(?<=\s)سپس(?=\s)|(?<=\s)و بعدش?(?=\s)|(?<=\s)و همچنین(?=\s))\s*/).filter(x => x.trim().length > 1);
    return p.length ? p.slice(0, 4) : [q];
  }
  const isQuestion = q => q.length > 5 && /[؟?]\s*$|چیست|چیه|کیست|کیه|کجاست|چرا|چگونه|چطور|چه سالی|^\s*(آیا|ایا)|درباره/.test(q) && !/^\s*(مثلا|چرا\s*[؟?]?\s*$)|اسم من|تو /.test(q);
  const LABEL = { اینترنت: '🌐 اینترنت', ریاضی: '➗ ریاضی', منطق: '🧠 منطق', مترجم: '🔤 ترجمه' };
  const join = list => ({
    text: list.map(r => `**${LABEL[r.src] || r.src || 'پاسخ'}**\n${r.text}`).join('\n\n'),
    src: 'ترکیبی', confidence: Math.min(...list.map(r => r.confidence ?? 0.6)),
    steps: list.flatMap(r => r.steps || []), links: list.flatMap(r => r.links || [])
  });
  const api = { split, isQuestion, join };
  if (node) module.exports = api; else root.Modes = api;
})(typeof window !== 'undefined' ? window : globalThis);

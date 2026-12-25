/* پیش‌پیشانی ← «مشاوره: …» چارچوب تصمیم‌گیری. درمان یا تشخیص نیست. */
(function (root) {
  function solve(q) {
    const m = /^\s*مشاوره\s*:\s*([\s\S]+)$/.exec(q);
    if (!m) return null;
    const topic = m[1].trim().replace(/[.؟?!]+$/, '');
    const options = topic.split(/ یا /).map(x => x.trim()).filter(Boolean);
    const table = options.length > 1
      ? options.map((o, i) => `گزینه‌ی ${(i + 1).toLocaleString('fa')}: ${o}\n  سود؟ · هزینه؟ · اگر اشتباه باشد برمی‌گردد؟`).join('\n')
      : 'دست‌کم دو راه بنویس (با «یا» جدا کن) تا کنار هم بسنجیم.';
    return {
      src: 'مشاور', steps: ['چارچوب تصمیم'],
      text: `موضوع: ${topic}\n\n۱) دقیقاً چه چیزی باید عوض شود؟\n۲) علت آن چیست و کدام بخشش دست توست؟\n۳) راه‌ها:\n${table}\n۴) کوچک‌ترین قدمی که همین هفته می‌شود آزمود چیست؟\n\nاین ابزار فکر کردن است، نه جای روان‌شناس یا روان‌پزشک.`
    };
  }
  const api = { solve };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Advisor = api;
})(typeof window !== 'undefined' ? window : globalThis);

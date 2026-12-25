/* قشر کمربندی قدامی (استعاره‌ی مهندسی) ← پایش خطا: نویز OCR، جمله‌ی نامطمئن و صفحه‌ی فهرست. بدون مدل بیرونی. */
(function (root) {
  const KEEP = new Set('if or and not for var let new css js sql html api cpu gpu ram ocr pdf ai ml nlp dfa nfa gcd lcm mod log sin cos tan max min lim xor nand nor bfs dfs'.split(' '));
  const count = (s, re) => (s.match(re) || []).length;
  const persian = s => count(s, /[\u0621-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC]/g) > count(s, /[A-Za-z]/g) * .6;
  const MATH = /[=<>+*^_{}∈≤≥×÷]/;
  const suspect = w => w.length <= 4 && !/^[A-Z]$/.test(w) && !KEEP.has(w.toLowerCase());
  const nearMath = (s, i, n) => MATH.test(s.slice(0, i).trimEnd().slice(-1)) || MATH.test(s.slice(i + n).trimStart().charAt(0));

  /** متن OCR: تکه‌ی لاتین کوتاه و کم‌اطمینان در سطر فارسی حذف می‌شود. words همان data.words تسراکت است. */
  function clean(text, words) {
    const conf = new Map();
    for (const w of words || []) for (const t of String(w.text).match(/[A-Za-z]+/g) || []) conf.set(t, Math.max(w.confidence, conf.get(t) || 0));
    let removed = 0;
    const out = String(text || '').split('\n').map(line => !persian(line) ? line :
      line.replace(/[A-Za-z]+/g, (w, i) => {
        if (!suspect(w) || nearMath(line, i, w.length)) return w;
        const c = conf.get(w);
        if (c === undefined ? w !== 'i' : c >= 80) return w;   // بدون سنجه‌ی اطمینان فقط «i» سرگردان
        removed++; return '';
      }).replace(/[ \t]{2,}/g, ' ').trim()).join('\n');
    return { text: out, removed };
  }

  /** جمله‌ای که چند تکه‌ی نامفهوم دارد در خلاصه نمی‌آید */
  function noisy(s) {
    if (!persian(s)) return false;
    const junk = (s.match(/[A-Za-z]+/g) || []).filter(suspect).length;
    return junk >= 3 && junk / s.split(/\s+/).length > .12;
  }

  /** فهرست مطالب: بیشتر سطرها به شماره‌ی صفحه ختم می‌شوند */
  function isToc(text) {
    const lines = String(text).split('\n').map(l => l.trim()).filter(l => l.length > 3);
    if (lines.length < 6) return false;
    const n = '[0-9۰-۹]', end = new RegExp(`${n}{2,4}[^\\p{L}\\p{N}]{0,3}$`, 'u'), two = new RegExp(`${n}{3}.+${n}{3}`);
    return lines.filter(l => end.test(l) || two.test(l)).length / lines.length >= .5;
  }

  const api = { clean, noisy, isToc, persian };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Monitor = api;
})(typeof window !== 'undefined' ? window : globalThis);

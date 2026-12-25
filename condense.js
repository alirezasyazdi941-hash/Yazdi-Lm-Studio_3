/* فهم گفتمان: خلاصه‌ی پنج‌سطحی از سراسر متن، با حفظ زنجیره‌ی علت و معلول و بازنویسی قاعده‌ای.
   ورودی: {sents:[{text,page,head,i}]} (خروجی Reader.parse). هیچ مدل بیرونی ندارد. */
(function (root) {
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const norm = s => String(s).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ').toLowerCase();
  const words = s => norm(s).split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 2);
  const LEVELS = [null, 'چکیده', 'کوتاه', 'متوسط', 'مفصل', 'کامل'];
  const BUDGET = [null, () => 4, n => Math.max(6, Math.ceil(n * .1)), n => Math.max(10, Math.ceil(n * .25)), n => Math.max(18, Math.ceil(n * .5)), n => n];
  const CAUSE = /زیرا|چون|بنابراین|در نتیجه|از این رو|به همین (دلیل|خاطر)|باعث|موجب|منجر|به دلیل|به علت|سبب|اگر .+(آنگاه|،)|therefore|because|leads? to|results? in/;
  const BACK = /^(بنابراین|در نتیجه|از این رو|به همین (دلیل|خاطر)|زیرا|چون|این (امر|کار|موضوع)? ?(باعث|موجب|سبب)|therefore|thus|because)/;
  const KEY = /هدف|تعریف|عبارت است|نتیج|مزیت|معایب|محدودیت|روش|مرحله|معرفی|پیشنهاد/;

  /** بازنویسی: حذف حشو؛ در سطح‌های کوتاه پرانتز توضیحی هم حذف می‌شود (سرواژه‌ها می‌مانند) */
  function rewrite(text, level) {
    let t = text.replace(/\s+/g, ' ')
      .replace(/(لازم به ذکر است|شایان ذکر است|قابل ذکر است|همان ?طور که (می ?دانیم|گفته شد|اشاره شد)|به طور کلی می ?توان گفت)( که)?[،,]? ?/g, '')
      .replace(/^(همچنین|علاوه بر این|از طرفی|از سوی دیگر)[،,]? /, '')
      .replace(/ ?\( /g, ' (').replace(/ \)/g, ')');
    if (level <= 2) t = t.replace(/ ?\((?![A-Z0-9+\-]{2,10}\))[^()]{12,}\)/g, '');
    if (level === 1 && t.length > 220) t = t.split(/(?<=[؛;])/)[0];
    return t.trim();
  }

  /** جفت‌های «علت ← معلول» که صریح در متن آمده‌اند */
  function chains(sents, max) {
    const out = [];
    for (const s of sents) {
      const t = rewrite(s.text, 3).replace(/[.!]+$/, '');
      let m, pair = null;
      if ((m = /^(?:به (?:دلیل|علت)) (.+?)[،,] (.+)$/.exec(t))) pair = [m[1], m[2]];
      else if ((m = /^اگر (.+?)(?: آنگاه|[،,]) (.+)$/.exec(t))) pair = [m[1], m[2]];
      else if ((m = /^(.+?)[،,؛]? (?:بنابراین|در نتیجه|از این رو)[،,]? (.+)$/.exec(t))) pair = [m[1], m[2]];
      else if ((m = /^(.+?)[،,؛]? (?:زیرا|چون(?: که)?) (.+)$/.exec(t))) pair = [m[2], m[1]];
      else if ((m = /^(.+?) (?:باعث|موجب|منجر به|سبب) (.+?) (?:می[\s\u200c]?شود|می[\s\u200c]?شوند|شد|می[\s\u200c]?گردد)$/.exec(t))) pair = [m[1], m[2]];
      if (pair && pair.every(x => x.length > 3 && x.length < 200)) out.push({ cause: pair[0], effect: pair[1], page: s.page });
      if (out.length >= max) break;
    }
    return out;
  }

  function pick(sents, level) {
    const n = sents.length, budget = Math.min(n, BUDGET[level](n));
    const df = new Map(), tok = sents.map(s => [...new Set(words(s.text))]);
    tok.forEach(t => t.forEach(w => df.set(w, (df.get(w) || 0) + 1)));
    const score = sents.map((s, i) => tok[i].reduce((a, w) => a + Math.log(1 + df.get(w)), 0) / Math.sqrt(tok[i].length + 6)
      * (CAUSE.test(norm(s.text)) ? 1.5 : 1) * (KEY.test(norm(s.text)) ? 1.3 : 1));
    const chosen = new Set(), seen = new Set();
    const add = i => {
      const key = norm(sents[i].text).replace(/[^\p{L}\p{N}]/gu, '');
      if (chosen.has(i) || seen.has(key)) return;
      seen.add(key); chosen.add(i);
      // جمله‌ای که «بنابراین/زیرا» دارد بدون جمله‌ی پیش از خودش بی‌علت است
      if (level > 1 && i > 0 && BACK.test(norm(sents[i].text))) add(i - 1);
    };
    // ۱) پوشش: متن به قطعه‌های برابر تقسیم می‌شود تا میانه و پایان هم سهم داشته باشند
    for (let b = 0; b < budget && chosen.size < budget; b++) {
      let best = -1;
      for (let i = Math.floor(b * n / budget); i < Math.floor((b + 1) * n / budget); i++) if (best < 0 || score[i] > score[best]) best = i;
      if (best >= 0) add(best);
    }
    // ۲) از سطح متوسط، هیچ صفحه‌ای جا نمی‌ماند
    if (level >= 3) {
      const pages = new Set([...chosen].map(i => sents[i].page));
      sents.forEach((s, i) => { if (!pages.has(s.page)) { const best = sents.map((x, j) => j).filter(j => sents[j].page === s.page).sort((a, c) => score[c] - score[a])[0]; add(best); pages.add(s.page); } });
    }
    return [...chosen].sort((a, b) => a - b).map(i => sents[i]);
  }

  function summarize(sents, level = 3, { paged = false } = {}) {
    level = Math.min(5, Math.max(1, level));
    const used = pick(sents, level), at = s => paged ? ` (ص ${fa(s.page)})` : '';
    let body;
    if (level === 1) body = used.map(s => rewrite(s.text, 1).replace(/[.!]+$/, '')).join('؛ ') + '.';
    else {
      const groups = [];
      for (const s of used) {
        const head = s.head || '';
        if (!groups.length || groups.at(-1).head !== head) groups.push({ head, items: [] });
        groups.at(-1).items.push('• ' + rewrite(s.text, level) + at(s));
      }
      body = groups.map(g => (g.head ? `▪️ ${g.head}\n` : '') + g.items.join('\n')).join('\n\n');
    }
    const links = chains(level >= 3 ? sents : used, [0, 3, 5, 10, 25, 60][level]);
    if (links.length) body += '\n\n🔗 زنجیره‌ی علت و معلول:\n' + links.map(l => `• ${l.cause} ⇐ ${l.effect}${at(l)}`).join('\n');
    return { text: body, used, level, label: LEVELS[level] };
  }

  /** سطح از روی درخواست */
  function levelOf(q) {
    const s = norm(q), m = /سطح ([1-5۱-۵])/.exec(s);
    if (m) return +m[1].replace(/[۱-۵]/, d => '۱۲۳۴۵'.indexOf(d) + 1);
    if (/خیلی کوتاه|یک (خط|بند|پاراگراف)|چکیده|خلاصه ترین/.test(s)) return 1;
    if (/کوتاه|مختصر/.test(s)) return 2;
    if (/کامل|جامع/.test(s)) return 5;
    if (/مفصل|با جزئیات|دقیق/.test(s)) return 4;
    return 3;
  }
  const api = { summarize, rewrite, chains, levelOf, LEVELS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Condense = api;
})(typeof window !== 'undefined' ? window : globalThis);

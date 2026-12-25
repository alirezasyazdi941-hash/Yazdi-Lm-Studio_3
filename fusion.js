/* دستیار تلفیق: کتاب، منبع، حافظه‌ی گفتگو و آموخته‌ها را با BM25 و منطق هم‌راستا می‌کند. بدون مدل بیرونی.
   زیردستیارها: فهم (رفع ارجاع) ← بازیاب (BM25 + سه‌حرفی + بازخورد، تلفیق RRF) ← منطق (اثبات) ← داور (پوشش، تکرارزدایی، استناد، خودداری) */
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const S = root.FaSearch || require('./bm25.js');
  const R = () => root.Reader_core || (node ? require('./reader.js') : null);
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const norm = s => String(s || '').normalize('NFKC').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u064B-\u065F\u0654]/g, '').replace(/[\u200c\u200f\uE000-\uF8FF]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const STOP = new Set(norm('از به با در را که و یا این آن اون است هست بود شد شود می کند کنند چیست چیه چی چه چگونه چطور چرا آیا کدام کیست من تو ما یک رو بگو بده توضیح دهید درباره مورد راجع لطفا بیشتر مثال بزن ادامه های ها برای تا هم').split(' '));
  const tok = s => norm(s).replace(/[^\p{L}\p{N} ]/gu, ' ').split(' ').map(w => w.replace(/(هایی|های|ها)$/, '')).filter(w => w.length > 1 && !STOP.has(w));
  const isQ = s => /[؟?]\s*$|چیست|چیه|کیست|چگونه|چطور|چرا|کدام|^\s*(آیا|ایا)|توضیح|تعریف/.test(s);

  /* ---- زیردستیار ۱: فهم ---- */
  const FOLLOW = /^(?:(?:لطفا )?(?:کمی )?(?:بیشتر(?: توضیح)?(?: بده| بگو)?|توضیح بیشتر(?: بده)?|(?:یک )?مثال(?: بزن| بده)?)|(?:درباره|در مورد)(?: ی)? (?:آن|اون|همین|همان)(?: بیشتر)? (?:بگو|توضیح بده)|(?:کاربرد|مزایا|مزیت|معایب|عیب|انواع|تعریف|مثال)(?:ش| اش|یش| آن| اون| ی آن)(?: ?ها)?(?: (?:چیست|چیه|را بگو|رو بگو))?)$/;
  const PRONOUN = /(^| )(آن|اون|همان|همین)(ها)?(?= |$)/;
  const bare = s => norm(s).replace(/[؟?!.]+$/, '').trim();
  function understand(raw, history) {
    const s = bare(raw), users = history.filter(m => m.me).map(m => m.text);
    const follow = FOLLOW.test(s), pronoun = !follow && PRONOUN.test(s) && !/^(این|همین) (متن|فایل|کتاب)/.test(s);
    const yesno = /^(آیا|ایا) /.test(s);
    let topic = '';
    if (follow || pronoun) {
      const prev = [...users].reverse().find(u => !FOLLOW.test(bare(u)) && !PRONOUN.test(bare(u)) && tok(u).length);
      topic = prev ? tok(prev).slice(0, 6).join(' ') : '';
    }
    const aspect = (/(کاربرد|مزایا|مزیت|معایب|عیب|انواع|تعریف|مثال)/.exec(s) || [])[1] || '';
    const query = follow ? `${aspect} ${topic}`.trim() : pronoun ? s.replace(PRONOUN, ' ' + topic) : s;
    return { follow, pronoun, yesno, topic, query, unresolved: (follow || pronoun) && !topic };
  }

  /* ---- زیردستیار ۲: بازیاب ---- */
  const sentences = docs => docs.flatMap(d => String(d.text).replace(/[\uE000-\uF8FF\u25A0-\u25FF]+/g, '\n').split(/(?<=[.!؟?])\s+|\n{1,}/)
    .map(x => x.replace(/\s+/g, ' ').trim()).filter(x => x.length >= 12 && x.length <= 600 && !/[؟?]$/.test(x)).map(text => ({ text, src: d.name, kind: d.kind })));
  const grams = s => { const t = ' ' + norm(s) + ' ', g = new Set(); for (let i = 0; i < t.length - 2; i++) g.add(t.slice(i, i + 3)); return g; };
  const order = scores => S.rank(scores);
  function retrieve(corpus, query, { k = 4, min = .6, exclude = '' } = {}) {
    const words = [...new Set(tok(query))];
    if (!words.length || !corpus.length) return { hits: [], cover: 0 };
    const bm = new S.BM25(corpus.map(c => c.text), tok), first = order(bm.scores(query));
    const qg = grams(query);
    const tri = first.slice(0, 80).map(i => { const g = grams(corpus[i].text); let n = 0; for (const x of qg) if (g.has(x)) n++; return [i, n / qg.size]; }).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    /* بازخورد شبه‌مرتبط: واژه‌های پرتکرارِ پنج نتیجه‌ی اول */
    const tf = new Map();
    for (const i of first.slice(0, 5)) for (const w of new Set(tok(corpus[i].text))) if (!words.includes(w)) tf.set(w, (tf.get(w) || 0) + 1);
    const extra = [...tf].filter(x => x[1] >= 3).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
    const prf = extra.length ? order(bm.scores(query + ' ' + extra.join(' '))) : first;
    const fused = S.rrf([first, tri, prf], [1, .6, .4]);
    /* داور: پوشش، تکرارزدایی، حذف گفته‌های قبلی */
    const said = norm(exclude), picked = [];
    let best = 0;
    for (const [i] of fused) {
      const c = corpus[i], t = new Set(tok(c.text)), cover = words.filter(w => t.has(w)).length / words.length;
      if (cover < min || said && said.includes(norm(c.text))) continue;
      if (picked.some(p => [...t].filter(w => p.set.has(w)).length > t.size * .6)) continue;
      picked.push({ ...c, set: t, cover }); best = Math.max(best, cover);
      if (picked.length >= k) break;
    }
    return { hits: picked.map(({ set, ...h }) => h), cover: best };
  }

  /* ---- هماهنگ‌کننده ---- */
  const KIND = { book: 'کتاب', source: 'منبع', taught: 'آموخته', memory: 'حافظه‌ی گفتگو' };
  /** data: {history (بدون پیام جاری), books:[{name,text}], sources, taught:[{q,a}]} */
  function answer(raw, data, { force = false, fallback = false } = {}) {
    const history = data.history || [], u = understand(raw, history);
    if (u.unresolved) return null;
    const statement = !isQ(raw) && /(است|هست|هستند|اند)[.!]?\s*$/.test(raw);
    if (!force && !fallback && !u.follow && !u.pronoun && !u.yesno && !statement) return null;
    /* جمله‌ی خبری کوتاه: داده‌ای برای استدلال بعدی است، نه پرسش */
    const s = bare(raw);
    if (!force && !fallback && !isQ(raw) && /^.{4,60} (است|هست|هستند|اند)$/.test(s) && s.split(' ').length <= 8 && !/[:=\n.]|^(اگر|یاد|من|نام|اسم|به خاطر|بخاطر)|هم معنی|متضاد|مترادف| من /.test(s))
      return { text: `در حافظه‌ی این گفتگو ثبت شد: «${String(raw).trim()}»`, src: 'دستیار تلفیق', steps: ['فهم: جمله‌ی خبری', 'قابل استفاده به‌عنوان مقدمه برای «آیا …؟»'] };
    if (statement && !force && !u.follow && !u.pronoun) return null;
    const trace = [`فهم: ${u.follow ? 'پیگیری سؤال قبل' : u.pronoun ? 'رفع ارجاع «آن/همان»' : u.yesno ? 'پرسش بله/خیر' : 'پرسش'}${u.topic ? ' — موضوع: ' + u.topic : ''}`];

    /* زیردستیار ۳: منطق — مقدمه‌ها از گفته‌های کاربر و سپس اسناد */
    if (u.yesno) {
      const told = history.filter(m => m.me && !isQ(m.text)).map((m, i) => ({ n: i + 1, text: m.text }));
      const docs = [...(data.sources || []), ...(data.books || [])].map((d, i) => ({ n: i + 1, text: d.text }));
      for (const [label, pages] of [['گفته‌های تو', told], ['اسناد', docs]]) {
        const p = pages.length && R()?.prove(pages, raw, false);
        if (p) return { text: p.text.replace('مقدمه‌ها از خود متن', 'مقدمه‌ها از ' + label), src: 'دستیار تلفیق', steps: [...trace, `منطق: اثبات از ${label}`, ...p.steps] };
      }
      if (!force) return null;
    }

    const corpus = [
      ...sentences((data.books || []).map(d => ({ ...d, kind: 'book' }))),
      ...sentences((data.sources || []).map(d => ({ ...d, kind: 'source' }))),
      ...(data.taught || []).map(t => ({ text: `${t.q}: ${t.a}`, src: t.q, kind: 'taught' })),
      ...sentences(history.filter(m => !m.me && !/حافظه|دستیار|گزارش|گفتگو|خطا|نمی‌دانم/.test(m.src || '')).map((m, i) => ({ name: 'جواب قبلی', kind: 'memory', text: m.text.replace(/^.*(منبع|استدلال).*$/gm, '') })))
    ];
    const last = [...history].reverse().find(m => !m.me)?.text || '';
    const r = retrieve(corpus, u.query, { min: fallback && !u.follow && !u.pronoun ? .75 : .5, exclude: u.follow ? last : '' });
    if (fallback && !u.follow && !u.pronoun && tok(u.query).length < 2) return null;
    if (!r.hits.length) return force ? { text: `در ${fa(corpus.length)} جمله‌ی کتاب‌ها، منابع، آموخته‌ها و حافظه، پاسخ مطمئنی برای «${u.query}» پیدا نکردم و حدس نمی‌زنم.`, src: 'دستیار تلفیق', steps: trace } : null;
    const names = [...new Set(r.hits.map(h => `${KIND[h.kind]}: ${h.src}`))];
    return {
      text: r.hits.map((h, i) => `• ${h.text} [${fa(i + 1)}]`).join('\n') + '\n\n📌 منبع‌ها:\n' + r.hits.map((h, i) => `[${fa(i + 1)}] ${KIND[h.kind]} — ${h.src}`).join('\n'),
      src: 'دستیار تلفیق',
      steps: [...trace, `بازیاب: BM25 + سه‌حرفی + بازخورد، تلفیق RRF روی ${fa(corpus.length)} جمله`, `داور: پوشش ${fa(Math.round(r.cover * 100))}٪ — ${names.join('، ')}`]
    };
  }

  const command = raw => /^\s*تلفیق\s*[:：]\s*([\s\S]+)$/.exec(raw)?.[1];
  const api = { understand, retrieve, answer, command };
  if (node) return void (module.exports = api);

  root.Fusion = api;
  root.AGENTS?.add('root', { id: 'fusion', title: 'دستیار تلفیق', words: ['تلفیق|از همه منابع'], tests: [], children: [] });
  for (const [id, title] of [['fusion-understand', 'فهم و رفع ارجاع'], ['fusion-retrieve', 'بازیاب BM25 و RRF'], ['fusion-logic', 'اثبات‌گر'], ['fusion-judge', 'داور و استناد']]) root.AGENTS?.add('fusion', { id, title, words: [], tests: [], children: [] });
})(typeof window !== 'undefined' ? window : globalThis);

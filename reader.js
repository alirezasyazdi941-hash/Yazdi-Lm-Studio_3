/* دستیار خواننده: خلاصه، موضوع، نکته‌ها، فهرست و پرسش و پاسخ از تمام کتاب یا فایل.
   بدون هیچ مدل بیرونی: استخراج از خود متن، واژه‌نامه‌ها، حل‌کننده‌ها و موتورهای منطق همین پروژه. */
(function (root) {
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const en = s => String(s).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const norm = s => en(String(s).normalize('NFKC')).replace(/[\u064B-\u065F\u0670\u0654]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه').replace(/[\u200c\u200f\u200e]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const STOP = new Set(norm('از به با در را که و یا این آن است هست بود شد شود می شده برای تا هم نیز یک دو بر هر ها های خود دیگر کرد کند کنند دارد دارند باشد باشند چیست چیه چی چه چگونه چطور چرا آیا کدام درباره مورد بگو توضیح بده دهید لطفا من تو متن فایل کتاب مقاله جزوه سند پی دی اف طبق اساس کن the a an of to in on for and or is are was were be been this that these those with by as at from it its we our they their which can has have had not but also such than then into between each other more most used using use what how why when does do did about file book paper text').split(' '));
  const tokens = s => norm(s).replace(/[^\p{L}\p{N} ]/gu, ' ').split(' ').map(w => w.replace(/(هایی|های|ها)$/, '').replace(/^([a-z]{3,})s$/, '$1')).filter(w => w.length > 1 && !STOP.has(w) && !/^\d+$/.test(w));

  /* پرسش فارسی از متن انگلیسی: واژه‌های پرتکرار علمی */
  const GLOSS = Object.entries({ 'الگوریتم': 'algorithm', 'بهینه سازی': 'optimization', 'ازدحام': 'swarm', 'ذرات': 'particle', 'ذره': 'particle', 'سرعت': 'velocity', 'موقعیت': 'position', 'همگرایی': 'convergence', 'اینرسی': 'inertia', 'وزن': 'weight', 'تابع': 'function', 'هدف': 'objective', 'برازش': 'fitness', 'روش': 'method', 'نتیجه': 'result conclusion', 'نتایج': 'results', 'مزیت': 'advantage', 'معایب': 'disadvantage drawback', 'عیب': 'drawback', 'کاربرد': 'application', 'تعریف': 'defined definition', 'پارامتر': 'parameter', 'جمعیت': 'population swarm', 'مسئله': 'problem', 'مساله': 'problem', 'مقایسه': 'comparison compared', 'تکرار': 'iteration', 'جستجو': 'search', 'بهترین': 'best', 'محدودیت': 'constraint limitation', 'شبکه': 'network', 'داده': 'data', 'مدل': 'model' });
  /* واژه‌نامه‌های داخلی پروژه: هم‌معنی، متضاد، فارسی↔انگلیسی */
  const LEX = { syn: new Map(), ant: new Map(), tr: new Map() };
  const link = (map, a, b) => { a = norm(a); b = norm(b); if (a.length > 1 && b.length > 1 && a !== b) (map.get(a) || map.set(a, new Set()).get(a)).add(b); };
  function setLexicon({ syn, ant, en: fe } = {}) {
    for (const [w, groups] of syn?.entries || []) for (const s of groups.join('،').split(/[،,؛]/)) if (s.trim().split(/\s+/).length === 1) { link(LEX.syn, w, s); link(LEX.syn, s, w); }
    for (const [a, b] of ant?.pairs || []) { link(LEX.ant, a, b); link(LEX.ant, b, a); }
    for (const [a, b] of fe?.pairs || []) { link(LEX.tr, a, b); link(LEX.tr, b, a); }
  }
  const look = (map, w) => [...(map.get(norm(w)) || [])];
  const colloq = w => root.FaLex?.normColloq?.(w) || w;
  /** معادل‌های یک واژه‌ی پرسش: خودش، شکل رسمی، ترجمه و هم‌معنی (با وزن کمتر) */
  function variants(w) {
    const out = new Map([[w, 1]]);
    const add = (list, v) => list.flatMap(tokens).forEach(x => out.has(x) || out.set(x, v));
    add([colloq(w)], 1);
    add(look(LEX.tr, w), .8);
    add((GLOSS.find(([k]) => k === w)?.[1] || '').split(' '), .8);
    add(look(LEX.syn, w).slice(0, 6), .4);
    return out;
  }
  const expand = q => {
    const n = norm(q), out = new Map();
    for (const w of tokens(q)) for (const [x, v] of variants(w)) out.set(x, Math.max(v, out.get(x) || 0));
    for (const [k, v] of GLOSS) if (n.includes(k)) for (const x of tokens(v)) out.set(x, Math.max(.8, out.get(x) || 0));
    return out;
  };

  const HEADING = /^(چکیده|خلاصه|مقدمه|پیشگفتار|نتیجه ?گیری.*|جمع ?بندی|منابع|مراجع|فهرست.*|(فصل|بخش|گفتار) .{1,50}|abstract|introduction|conclusions?.*|references|related work|methodology|results.*|(\d{1,2}(\.\d{1,2}){0,3}\.?|[ivx]{1,4}\.) .{3,70})$/;
  const isHeading = l => { const n = norm(l); return n.length >= 3 && n.length <= 80 && HEADING.test(n) && !/[.!?؟:،,;]$/.test(n) && !/^(فصل|بخش) .*(است|شد|می شود)$/.test(n) && (n.match(/\p{L}/gu) || []).length >= 3; };

  /** صفحه‌ها ← جمله‌ها (با شماره صفحه و سرفصل)، بدون سربرگ تکراری و بخش منابع */
  function parse(pages) {
    const M = root.Monitor || (typeof require === 'function' ? require('./monitor.js') : null);
    const toc = new Set(pages.filter(p => M?.isToc(p.text)));
    const skipToc = toc.size < pages.length;
    /* نشانه‌های فهرست (نویسه‌ی خصوصی فونت، مربع‌ها) مرز جمله‌اند، نه متن */
    pages = pages.map(p => ({ ...p, toc: skipToc && toc.has(p), text: p.text.replace(/[\uE000-\uF8FF\u25A0-\u25FF\u2261\u2630\u2022\uFFFD]+/g, '\n\u0001').replace(/[\u0002-\u0008\u000B-\u001F]/g, '') }));
    const count = new Map(), key = l => norm(l).replace(/\d+/g, '#');
    for (const p of pages) for (const k of new Set(p.text.split('\n').map(key))) count.set(k, (count.get(k) || 0) + 1);
    const running = k => pages.length >= 4 && count.get(k) > pages.length * .4;
    const sents = [], heads = [];
    let buf = '', from = null, head = '', refs = false, title = '';
    const flush = () => {
      for (const s of buf.split(/(?<=[.!?؟])\s+(?=\D)/)) {
        const t = s.replace(/\s+/g, ' ').trim();
        const letters = (t.match(/\p{L}/gu) || []).length;
        if (t.length >= 30 && t.length <= 1600 && letters > t.length * .55 && !refs && !M?.noisy(t)) sents.push({ text: t, page: from, head, i: sents.length });
      }
      buf = ''; from = null;
    };
    for (const p of pages) for (const raw of p.toc ? [] : p.text.split('\n')) {
      if (raw.startsWith('\u0001')) flush();
      const l = raw.replace(/\u0001/g, '').trim(), k = key(l);
      if (!l || running(k) || /^[\s\d۰-۹\-–|]+$/.test(l)) continue;
      if (/(\.{4,}|…{2,}|(\. ){4,}).*[\d۰-۹]+\s*$/.test(l)) continue; // سطر فهرست
      if (isHeading(l)) {
        flush(); head = l; refs = /^(\d[\d.]* )?(منابع|مراجع|references)/.test(norm(l));
        if (!refs && !heads.some(h => norm(h.text) === norm(l))) heads.push({ text: l, page: p.n });
        continue;
      }
      if (!title && l.length >= 8 && l.length <= 150 && (l.match(/\p{L}{3,}/gu) || []).length >= 2 && !M?.noisy(l)) title = l;
      if (from === null) from = p.n;
      buf += (/\p{L}-$/u.test(buf) && /^[a-z]/.test(l) ? (buf = buf.slice(0, -1), '') : buf ? ' ' : '') + l;
      if (/[.!?؟]$/.test(l) || buf.length > 1500) flush();
    }
    flush();
    return { sents, heads, title, pages: pages.length };
  }

  const CUE = /هدف|در این (مقاله|پژوهش|تحقیق|کتاب|فصل)|نتایج نشان|نتیجه می|پیشنهاد (می|شده)|معرفی|بنابراین|به طور خلاصه|مهم ترین|in this (paper|work|study|chapter)|we propose|results? (show|indicate)|in conclusion|is proposed|the (aim|goal|objective)|proposed/;

  function weights(sents) {
    const df = new Map();
    for (const s of sents) { s.tok ||= tokens(s.text); for (const w of new Set(s.tok)) df.set(w, (df.get(w) || 0) + 1); }
    return df;
  }
  /** مهم‌ترین جمله‌ها، بدون تکرار، به ترتیب متن */
  function top(sents, df, k) {
    const scored = sents.filter(s => (s.tok ||= tokens(s.text)).length >= 4).map(s => ({ s, v: [...new Set(s.tok)].reduce((a, w) => a + Math.log(1 + df.get(w)), 0) / Math.sqrt(new Set(s.tok).size + 4) * (CUE.test(norm(s.text)) ? 1.4 : 1) })).sort((a, b) => b.v - a.v);
    const out = [];
    for (const { s } of scored) {
      if (out.length >= k) break;
      const set = new Set(s.tok);
      if (!out.some(o => o.tok.filter(w => set.has(w)).length > set.size * .5)) out.push(s);
    }
    return out.sort((a, b) => a.i - b.i);
  }
  const keywords = (sents, k = 8) => {
    const tf = new Map();
    for (const s of sents) for (const w of (s.tok ||= tokens(s.text))) if (w.length > 2) tf.set(w, (tf.get(w) || 0) + 1);
    return [...tf].sort((a, b) => b[1] - a[1]).slice(0, k).map(x => x[0]);
  };
  const cite = (s, paged) => s.text + (paged ? ` (ص ${fa(s.page)})` : '');

  /** تعداد بخش: دلخواه کاربر (۳ تا ۴۰) یا متناسب با فایل (۶ تا ۲۰) */
  const partsFor = (pages, wanted) => wanted ? Math.min(40, Math.max(3, wanted)) : Math.min(20, Math.max(6, Math.ceil(pages / 3)));
  /** خلاصه‌ی سراسر متن: متن به بخش‌های برابر تقسیم می‌شود تا آخر کتاب هم سهم داشته باشد */
  function summary(doc, paged, wanted) {
    const df = weights(doc.sents), parts = Math.max(1, Math.min(partsFor(doc.pages, wanted), Math.ceil(doc.sents.length / 3))), n = doc.sents.length;
    const out = [], used = [];
    for (let i = 0; i < parts; i++) {
      const chunk = doc.sents.slice(Math.floor(i * n / parts), Math.floor((i + 1) * n / parts)), best = top(chunk, df, Math.min(5, Math.max(2, Math.ceil(chunk.length / 3))));
      if (!best.length) continue;
      used.push(...best);
      const a = chunk[0].page, b = chunk.at(-1).page;
      const range = !paged ? '' : a === b ? `صفحه‌ی ${fa(a)}` : `صفحه‌های ${fa(a)} تا ${fa(b)}`;
      out.push(`▪️ بخش ${fa(out.length + 1)}${range ? ' — ' + range : ''}${best[0].head ? ' — ' + best[0].head : ''}\n` + best.map(s => '• ' + cite(s, paged)).join('\n'));
    }
    return { text: out.join('\n\n'), used, parts: out.length >= partsFor(doc.pages, wanted) || doc.sents.length > (out.length + 1) * 3 ? out.length : 0 };
  }
  function topic(doc, paged) {
    const df = weights(doc.sents);
    const abs = doc.sents.filter(s => /^(چکیده|خلاصه|abstract)/.test(norm(s.head)) || /^(abstract|چکیده)\b/.test(norm(s.text))).slice(0, 8);
    const used = top(abs.length >= 2 ? abs : doc.sents.slice(0, Math.max(40, Math.ceil(doc.sents.length * .25))), df, 3);
    if (!used.length) return { text: '', used };
    return { text: (doc.title ? `عنوان (خط اول فایل): ${doc.title}\n\n` : '') + used.map(s => '• ' + cite(s, paged)).join('\n') + `\n\nواژه‌های پرتکرار: ${keywords(doc.sents).join('، ')}`, used };
  }
  /** پاسخ پرسش: BM25 روی جمله‌ها + جمله‌ی بعدی برای کامل‌شدن توضیح */
  function ask(doc, q, paged, min = .34) {
    const words = expand(q);
    if (!words.size) return null;
    const df = weights(doc.sents), N = doc.sents.length, avg = doc.sents.reduce((a, s) => a + s.tok.length, 0) / (N || 1);
    const idf = w => Math.log(1 + (N - (df.get(w) || 0) + .5) / ((df.get(w) || 0) + .5));
    const asked = [...new Set(tokens(q))];
    const hits = doc.sents.map(s => {
      const near = new Set([...(doc.sents[s.i - 1]?.tok || []), ...s.tok, ...(doc.sents[s.i + 1]?.tok || [])]);
      let v = 0;
      for (const [w, k] of words) { const f = s.tok.filter(x => x === w).length; if (f) v += k * idf(w) * f * 2.2 / (f + 1.2 * (.25 + .75 * s.tok.length / avg)); }
      /* هر واژه‌ی پرسش با خودش یا معادل انگلیسی‌اش پیدا شود پوشش حساب است */
      const cover = asked.length ? asked.filter(w => [...variants(w).keys()].some(x => near.has(x))).length / asked.length : 0;
      return { s, v: v * (1 + cover), cover };
    }).filter(h => h.v > 0 && h.cover >= min).sort((a, b) => b.v - a.v);
    const picked = [];
    for (const h of hits.slice(0, 3)) for (const s of [h.s, doc.sents[h.s.i + 1]]) if (s && !picked.includes(s) && picked.length < 5) picked.push(s);
    picked.sort((a, b) => a.i - b.i);
    const used = [...words].filter(([w, k]) => k < 1 && picked.some(s => s.tok.includes(w))).map(x => x[0]);
    return picked.length ? { text: picked.map(s => '• ' + cite(s, paged)).join('\n'), used: picked, cover: hits[0].cover, lex: used.slice(0, 6) } : null;
  }

  const mind = () => (root.DocMind || require('./discourse.js')).use({ norm, tokens, fa });
  const REF = /(این|همین) (متن|فایل|کتاب|مقاله|جزوه|سند|پی ?دی ?اف|pdf)|(متن|فایل|کتاب|مقاله|جزوه) (بالا|قبلی)|(^| )(در|طبق|از روی|بر اساس) (این )?(متن|فایل|کتاب|مقاله|جزوه)( |$)|^از (فایل|کتاب) ?:/;
  const DOC = '(?: (?:این|همین))?(?: (?:کل|تمام))?(?: (?:متن|فایل|کتاب|مقاله|جزوه|سند|پی ?دی ?اف|pdf))?(?: (?:را|رو))?';
  const END = '(?: (?:کن|کنید|بده|بگو|بنویس|بگین|می خوام|میخوام))?(?: لطفا)?$';
  /** نیت پرسش؛ null یعنی ربطی به خواننده ندارد */
  function intent(q) {
    let s = norm(q).replace(/[؟?!.]/g, '').replace(/^لطفا /, '').trim();
    let m, parts;
    const deep = mind().intent(s);
    if (deep) return deep;
    const lv = /^(?:خلاصه|چکیده)(?: ی)? سطح ([1-5])(?: کن| بده)?$/.exec(s);
    if (lv) return { kind: 'summary', level: +lv[1] };
    if (/خلاصه|چکیده|جمع ?بندی/.test(s)) {
      const NUM = { 'سه': 3, 'چهار': 4, 'پنج': 5, 'شش': 6, 'هفت': 7, 'هشت': 8, 'نه': 9, 'ده': 10 };
      s = s.replace(/ ?(?:در|با)? ?(\d{1,2}|سه|چهار|پنج|شش|هفت|هشت|نه|ده) (?:بخش|قسمت|بند)(?: ?ی)?/, (_, x) => { parts = +x || NUM[x]; return ''; })
        .replace(/ (?:کامل|جامع|مفصل)(?: و (?:کامل|جامع|مفصل))?/g, '').replace(/\s+/g, ' ').trim();
    }
    if ((m = new RegExp(`^(?:خلاصه|چکیده)(?: ی)?(?: کن)?${DOC}(?: از)? (?:صفحه ?(?:های)? )(\\d+)(?: (?:تا|الی) (\\d+))?${END}`).exec(s))) return { kind: 'summary', parts, from: +m[1], to: +(m[2] || m[1]) };
    if ((m = new RegExp(`^(?:خلاصه|چکیده)(?: ی)?${DOC} فصل (\\S+)${END}`).exec(s))) return { kind: 'summary', parts, chapter: m[1] };
    if (new RegExp(`^(?:خلاصه|چکیده|جمع ?بندی)(?: ی| اش| اش را)?(?: کن)?${DOC}${END}`).test(s) || /^(?:(?:این|همین) )?(?:کتاب|فایل|متن|جزوه|مقاله|پی ?دی ?اف|pdf)(?: (?:را|رو))? خلاصه(?: اش)?(?: (?:کن|کنید|بده))?(?: لطفا)?$/.test(s)) return { kind: 'summary', parts };
    if (/^موضوع( اصلی)?( این| همین)?( (متن|فایل|کتاب|مقاله|جزوه))?( (چیست|چیه|چی است))?$/.test(s) || /^(این |همین )?(متن|فایل|کتاب|مقاله|جزوه) (درباره|راجع به|در مورد)( ی)? (چیست|چیه|چی|چه (چیزی|موضوعی))( است)?$/.test(s)) return { kind: 'topic' };
    if (new RegExp(`^(?:نکات|نکته های|نکته ها)(?: ی)? ?(?:مهم|کلیدی|اصلی)${DOC}${END}`).test(s)) return { kind: 'points' };
    if (new RegExp(`^(?:فهرست|سرفصل ?(?:ها)?|فصل ?ها)(?: ی)?${DOC}(?: (?:چیست|چیه))?${END}`).test(s)) return { kind: 'outline' };
    /* بیان طبیعی: «خلاصه فایل آخر که ارسال شد» (file-intent.js) */
    const natural = (root.FileIntent || require('./file-intent.js')).detect(s);
    if (natural) return { ...natural, parts };
    if ((m = /^(?:معنی|معنای|مترادف|متضاد|هم ?معنی)(?: ی)? (.+?) (?:در|توی|تو)(?: (?:این|همین))? (?:متن|فایل|کتاب|مقاله|جزوه)(?: (?:چیست|چیه))?$/.exec(s))) return { kind: 'word', word: m[1] };
    if (new RegExp(`^(?:واژه ?نامه|واژگان|لغات|اصطلاحات)(?: ی)?${DOC}${END}`).test(s)) return { kind: 'glossary' };
    if (/(مسئله|مسأله|مساله|تمرین|سوال|سؤال|معادله|تست)(?: ?ها)?(?: ی| یی)?.*(متن|فایل|کتاب|جزوه|صفحه ?\d+).*(حل|جواب)|^(?:این )?(?:فایل|کتاب|جزوه|متن)(?: را| رو)? حل کن|^حل (?:مسئله|تمرین|سوال|سؤال)(?: ?ها)?(?: ی)? (?:این )?(?:متن|فایل|کتاب|جزوه)/.test(s)) {
      const page = /صفحه ?(\d+)/.exec(s);
      return { kind: 'solve', ...(page && { from: +page[1], to: +page[1] }) };
    }
    if (REF.test(s) && /(^| )(آیا|ایا) /.test(s)) return { kind: 'logic' };
    if (REF.test(s)) return { kind: 'ask' };
    return null;
  }

  const ORD = { 'اول': 1, 'دوم': 2, 'سوم': 3, 'چهارم': 4, 'پنجم': 5, 'ششم': 6, 'هفتم': 7, 'هشتم': 8, 'نهم': 9, 'دهم': 10 };
  function chapterPages(pages, ch) {
    const n = +ch || ORD[ch];
    const no = l => { const m = /^فصل (\S+)/.exec(norm(l)); return m ? +m[1] || ORD[m[1]] : 0; };
    let start = null, end = null;
    /* صفحه‌ی فهرست (چند «فصل» در یک صفحه) شروع فصل نیست */
    for (const p of pages) {
      const found = p.text.split('\n').map(x => no(x.trim())).filter(Boolean);
      if (found.length > 2) continue;
      if (start === null && found.includes(n)) start = p.n;
      else if (start !== null && found.some(x => x > n)) { end = p.n - 1; break; }
    }
    return start === null ? null : pages.filter(p => p.n >= start && p.n <= (end === null ? Infinity : Math.max(end, start)));
  }

  /* ---- حل‌کننده‌ها و منطق داخلی ---- */
  const lib = (name, file) => root[name] || (typeof require === 'function' ? require(file) : null);
  const SOLVERS = [
    ['ریاضی دقیق', t => lib('MATHX', './mathx.js').solve(t)],
    ['مسئله‌ی متنی', t => lib('WORDMATH', './wordmath.js').solve(t)],
    ['مسیریاب نیت ← ریاضی', t => { const c = lib('ROUTER', './router.js').command(t); return c && lib('MATHX', './mathx.js').solve(c); }],
    ['استدلال', t => lib('REASON', './reason.js').solve(t)],
    ['شرطی', t => root.COND?.solve(t)]
  ];
  const safe = (f, t) => { try { return f(t); } catch { return null; } };
  function solveAll(pages, paged) {
    const out = []; let tried = 0;
    for (const p of pages) for (const raw of p.text.split('\n')) {
      const t = raw.trim();
      if (t.length < 6 || t.length > 300 || !/[0-9۰-۹{}\[\]→]|->/.test(t) || !/[؟?=]|حساب|حل|چند|بیابید|تعیین|ترکیب|جایگشت|دترمینان|وارون|ب ?م ?م|تجزیه|جدول/.test(t)) continue;
      tried++;
      const q = t.replace(/^(?:مسئله|مساله|تمرین|سوال|سؤال|مثال)?\s*[0-9۰-۹]*\s*[:.)\-]\s*/, '').replace(/\s*(را )?(حساب کنید|بیابید|تعیین کنید)\.?$/, '');
      for (const [name, f] of SOLVERS) {
        const r = safe(f, q);
        if (r?.text) { out.push(`▪️ ${t}${paged ? ` (ص ${fa(p.n)})` : ''}\nحل‌کننده: ${name}\n${r.text}`); break; }
      }
      if (out.length >= 100) return { out, tried };
    }
    return { out, tried };
  }
  /** «آیا …؟»: جمله‌های مرتبط متن مقدمه می‌شوند و موتور منطق اثبات می‌کند */
  function prove(pages, q, paged) {
    const goal = q.slice(q.search(/(آیا|ایا)/)).trim().replace(/[?؟]*$/, '؟');
    const want = new Set(tokens(goal));
    const all = pages.flatMap(p => p.text.split(/(?<=[.!؟?])\s+|\n/).map(s => ({ text: s.trim().replace(/[.!]+$/, ''), page: p.n }))).filter(s => s.text.length > 5 && s.text.length < 140 && !/[؟?]/.test(s.text));
    const picked = [];
    for (let round = 0; round < 2; round++) for (const s of all) {
      if (picked.length >= 10 || picked.includes(s)) continue;
      const t = tokens(s.text);
      if (t.some(w => want.has(w))) { picked.push(s); t.forEach(w => want.add(w)); }
    }
    if (!picked.length) return null;
    const engines = [['منطق عصبی‌نمادین', 'NEUROSYM', './neurosym.js'], ['تجزیه و منطق فارسی', 'FaLogic', './fa-logic.js'], ['منطق محمولات', 'LOGIC', './logic-engine.js']];
    /* اول همه‌ی جمله‌ها، بعد جفت‌ها؛ تا یک جمله‌ی نامفهوم اثبات را خراب نکند */
    const sets = [picked];
    for (let i = 0; i < picked.length; i++) for (let j = i; j < picked.length; j++) sets.push(i === j ? [picked[i]] : [picked[i], picked[j]]);
    for (const set of sets) for (const [name, key, file] of engines) {
      const r = safe(t => lib(key, file).solve(t), set.map(s => s.text).join('. ') + '. ' + goal);
      if (r && /^\*\*(بله|نه)[.،]/.test(r.text)) return { text: `${r.text}\n\nمقدمه‌ها از خود متن:\n` + set.map(s => `• ${s.text}${paged ? ` (ص ${fa(s.page)})` : ''}`).join('\n'), steps: [`موتور: ${name}`, ...(r.steps || [])] };
    }
    return null;
  }
  const entry = w => [['هم‌معنی', look(LEX.syn, w)], ['متضاد', look(LEX.ant, w)], ['ترجمه', look(LEX.tr, w)]].filter(x => x[1].length).map(([k, v]) => `${k}: ${v.slice(0, 5).join('، ')}`);

  /** src: {name, pages:[{n,text}], total, paged} — خروجی پاسخ آماده برای گفتگو */
  function answer(src, q, it = intent(q) || { kind: 'ask' }) {
    const reply = (text, extra) => ({ text, src: 'خواننده', steps: ['دستیار خواننده: ' + src.name], ...extra });
    let pages = src.pages;
    if (it.from) pages = pages.filter(p => p.n >= it.from && p.n <= it.to);
    if (it.chapter) pages = chapterPages(src.pages, it.chapter);
    if (!pages?.length) return reply(src.pages.length ? 'آن صفحه یا فصل را در متن خوانده‌شده پیدا نکردم.' : 'هنوز صفحه‌ای از این فایل خوانده نشده؛ کمی بعد دوباره بپرس.');
    const paged = src.paged;
    const partial = src.total > src.pages.length ? `\n\n⚠️ فقط ${fa(src.pages.length)} صفحه از ${fa(src.total)} صفحه خوانده شده.` : '';
    if (it.kind === 'solve') {
      const all = pages.map(p => p.text).join('\n'), { out, tried } = solveAll(pages, paged);
      if (!out.length) return reply(`در «${src.name}» مسئله‌ای پیدا نکردم که حل‌کننده‌های داخلی قطعی حلش کنند (${fa(tried)} خط بررسی شد).${partial}`);
      return reply(`${fa(out.length)} مورد از ${fa(tried)} خطِ شبیه مسئله در «${src.name}» حل شد:\n\n${out.join('\n\n')}${partial}`, { exam: all });
    }
    if (it.kind === 'logic') {
      const r = prove(pages, q, paged);
      if (r) return reply(r.text + partial, { steps: ['دستیار خواننده: ' + src.name, ...r.steps] });
    }
    if (it.kind === 'word') {
      const info = entry(it.word), found = ask(parse(pages), it.word, paged, .5);
      return reply(`«${it.word}»\n${info.join('\n') || 'در واژه‌نامه‌ی داخلی نیست.'}\n\n${found ? 'کاربرد در «' + src.name + '»:\n' + found.text : 'در متن پیدا نشد.'}${partial}`);
    }
    const doc = parse(pages);
    if (!doc.sents.length) return reply('از این فایل جمله‌ی خوانایی درنیامد (شاید اسکن کم‌کیفیت است).' + partial);
    const latin = (doc.sents.slice(0, 30).map(s => s.text).join('').match(/[a-z]/gi) || []).length > doc.sents.slice(0, 30).map(s => s.text).join('').length * .5;
    const note = latin ? '\n\nمتن فایل انگلیسی است و جمله‌ها به همان زبان آمده‌اند.' : '';
    const done = (title, r) => {
      const at = [...new Set(r.used.map(s => s.page))].sort((a, b) => a - b);
      const source = `📌 منبع: ${src.book ? `کتاب ${fa(src.book)} ` : ''}«${src.name}»` + (paged ? ` — ${fa(src.total)} صفحه؛ جمله‌ها از صفحه‌های: ${at.map(fa).join('، ')}` : '');
      return reply(`${title} «${src.name}»:\n\n${r.text}\n\n${source}${note}${partial}`, { pages: paged ? at.slice(0, 4) : undefined, book: src.book, reader: { book: src.book, parts: r.parts } });
    };
    if (it.kind === 'mind') return reply(`«${src.name}»\n\n${mind().report(doc, q, it.op, { pages, name: src.name, paged })}${partial}`);
    if (it.kind === 'outline') {
      if (!doc.heads.length) return reply('سرفصل مشخصی در متن تشخیص ندادم. بنویس: خلاصه کتاب' + partial);
      return reply(`سرفصل‌های «${src.name}»:\n\n` + doc.heads.slice(0, 60).map(h => '• ' + h.text + (paged ? ` — ص ${fa(h.page)}` : '')).join('\n') + partial);
    }
    if (it.kind === 'summary') {
      if (it.parts) return done('خلاصه‌ی', summary(doc, paged, it.parts));
      const C = lib('Condense', './condense.js'), level = it.level || C.levelOf(q), r = C.summarize(doc.sents, level, { paged });
      const empty = paged ? pages.filter(p => p.text.trim().length < 20).map(p => p.n) : [];
      const out = done(`خلاصه‌ی ${r.label} (سطح ${fa(level)} از ۵)`, r);
      out.reader = { book: src.book, level };
      if (paged) out.text += `\nپوشش: ${fa(new Set(r.used.map(s => s.page)).size)} صفحه از ${fa(pages.length - empty.length)} صفحه‌ی متن‌دار` + (empty.length ? `\n⚠️ ${fa(empty.length)} صفحه متن ندارد (احتمالاً تصویر است)؛ دکمه‌ی OCR را روشن کن.` : '');
      return out;
    }
    if (it.kind === 'glossary') {
      const words = keywords(doc.sents, 60).map(w => [w, entry(w)]).filter(x => x[1].length).slice(0, 20);
      return reply(words.length ? `واژه‌نامه‌ی «${src.name}» (واژه‌های پرتکراری که در واژه‌نامه‌های داخلی هستند):\n\n` + words.map(([w, e]) => `• ${w} — ${e.join(' | ')}`).join('\n') + partial : 'واژه‌های پرتکرار این متن در واژه‌نامه‌ی داخلی نیست.' + partial);
    }
    if (it.kind === 'topic') { const r = topic(doc, paged); return done('موضوع', r.text ? r : summary(doc, paged)); }
    if (it.kind === 'points') { const used = top(doc.sents, weights(doc.sents), 10); return done('نکته‌های مهم', { used, text: used.map(s => '• ' + cite(s, paged)).join('\n') }); }
    const asked = mind().followUp(q.replace(/^\s*از (فایل|کتاب)\s*:/, ''), src.name);
    const r = ask(doc, asked, paged);
    if (r) { const out = done('از متن', r); out.text += mind().monitor(doc, asked, r, src.name, paged); if (r.lex.length) out.steps.push('واژه‌نامه: تطبیق با ' + r.lex.join('، ')); return out; }
    return reply(`جواب این سؤال را در «${src.name}» پیدا نکردم و حدس نمی‌زنم.${partial}\nبا واژه‌های خود متن بپرس، یا برای اینترنت بنویس: وب: ${q}`);
  }

  root.Reader_core = { prove };
  const api = { prove, intent, answer, parse, ask, norm, setLexicon, partsFor };
  if (typeof module !== 'undefined' && module.exports) return void (module.exports = api);

  /* ---- مرورگر: انتخاب سند و مدل بزرگ ---- */
  const store = root.FocusStore.create(root.localStorage);
  let focus = store.load();   // آخرین پیوست: {book: id} یا {name, text}
  const current = async () => {
    await BOOK.ready;
    if (focus?.text) return { name: focus.name, pages: [{ n: 1, text: focus.text }], total: 1, paged: false };
    const b = BOOK.info(focus?.book) || BOOK.info();
    return b ? { name: b.name, book: b.id, total: b.total, paged: true, pages: BOOK.pages(b.id) } : null;
  };
  let loading = null;
  const lexicon = () => loading ||= Promise.all(['syn', 'ant', 'en'].map(k => fetch(`lex-fa-${k}.json`).then(r => r.json()).catch(() => null))).then(([syn, ant, en]) => setLexicon({ syn, ant, en }));
  async function finish(r) {
    const { exam, ...reply } = r;
    if (exam && root.EXAM?.looksLike(exam)) {
      const x = await root.EXAM.run(exam, root.BOOK.passages(), null);
      if (x) return { ...reply, text: x.text, steps: [...reply.steps, ...x.steps] };
    }
    return reply;
  }
  root.Reader = {
    current,
    /** متن کامل برای خواندن: همه‌ی صفحه‌های خوانده‌شده با شماره */
    async fullText(id) {
      await BOOK.ready;
      if (!id) return focus?.text ? { name: focus.name, text: focus.text } : null;
      const b = BOOK.info(id);
      if (!b) return null;
      const pages = BOOK.pages(id);
      return { name: b.name, text: `${b.name} — ${fa(pages.length)} از ${fa(b.total)} صفحه\n\n` + pages.map(p => `──── صفحه‌ی ${fa(p.n)} ────\n${p.text.replace(/[\uE000-\uF8FF]/g, '•')}`).join('\n\n') };
    },
    setBook: id => { focus = { book: id }; store.save(focus); },
    setFile: (name, text) => { focus = { name, text }; store.save(focus); },
    reset: () => { focus = null; store.clear(); },
    /** درخواست‌های صریح درباره‌ی سند: خلاصه، موضوع، «در این فایل …» */
    async handle(q) {
      const it = intent(q), src = it && await current();
      /* درخواست فایل هرگز به برنامه‌ریز نمی‌رود؛ اگر فایلی نیست صریح بگو */
      if (!src) return it && ['summary', 'points', 'topic', 'mind'].includes(it.kind) ? { text: 'فایلی در دسترس ندارم. آن را با دکمه‌ی 📎 دوباره پیوست کن.', src: 'خواننده', steps: ['دستیار خواننده: بدون فایل'] } : null;
      await lexicon();
      /* چهارگزینه‌ای بدون خط محاسباتی هم به EXAM می‌رسد */
      const r = answer(src, q, it), all = src.pages.map(p => p.text).join('\n');
      return finish(it.kind === 'solve' ? { ...r, exam: all } : r);
    },
    /** هر پرسش دیگر، فقط وقتی همین حالا فایلی داده‌ای و جواب محکمی در آن هست؛ وگرنه null تا مسیر عادی (و اینترنت) برود */
    async loose(q) {
      const src = focus && /[؟?]|چیست|چیه|چگونه|چطور|چرا|کدام|توضیح|تعریف/.test(q) && await current();
      if (!src?.pages.length) return null;
      await lexicon();
      const asked = mind().followUp(q, src.name), r = ask(parse(src.pages), asked, src.paged, .6);
      return r ? finish(answer(src, asked, { kind: 'ask' })) : null;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);

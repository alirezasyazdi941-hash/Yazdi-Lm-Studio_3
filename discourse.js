/* مغز فهم سند: سردستیار و دستیارهای قطعه‌بندی، نقشه‌ی معنایی، ارجاع، تناقض، کمبود، حافظه‌ی رویدادی و پایش فهم.
   همه قاعده‌ای و روی دستگاه؛ خروجی‌ها «نشانه» هستند، نه حکم قطعی. */
(function (root) {
  let H; // {norm, tokens, fa} از reader.js
  const fa = n => H.fa(n);
  const uniq = a => [...new Set(a)];
  const inter = (a, b) => [...a].filter(x => b.has(x));
  const at = (s, p) => p ? ` (ص ${fa(s.page)})` : '';

  /* ۱) قطعه‌بندی: سرفصل‌ها؛ در متن بلندِ بی‌سرفصل، افت پیوستگی واژگانی */
  function segment(doc) {
    const segs = [];
    let cur, chapter = '';
    doc.sents.forEach((s, i) => {
      s.tok ||= H.tokens(s.text);
      let cut = !cur || s.head !== cur.head;
      if (!cut && cur.sents.length >= 12) {
        const win = (a, b) => new Set(doc.sents.slice(a, b).flatMap(x => x.tok ||= H.tokens(x.text)));
        cut = cur.sents.length >= 40 || inter(win(i - 5, i), win(i, i + 5)).length < 2;
      }
      if (cut) {
        if (/^(فصل|chapter)/.test(H.norm(s.head))) chapter = s.head;
        segs.push(cur = { n: segs.length + 1, head: s.head, chapter, sents: [] });
      }
      s.seg = cur.n; cur.sents.push(s);
    });
    const df = new Map();
    for (const g of segs) { g.set = new Set(g.sents.flatMap(s => s.tok)); g.set.forEach(w => df.set(w, (df.get(w) || 0) + 1)); }
    for (const g of segs) {
      const tf = new Map();
      for (const s of g.sents) for (const w of s.tok) if (w.length > 2) tf.set(w, (tf.get(w) || 0) + 1);
      g.kw = [...tf].sort((a, b) => b[1] * Math.log(1 + segs.length / df.get(b[0])) - a[1] * Math.log(1 + segs.length / df.get(a[0]))).slice(0, 5).map(x => x[0]);
    }
    return segs;
  }
  const where = (g, p) => [g.chapter !== g.head && g.chapter, g.head || `قطعه‌ی ${fa(g.n)}`].filter(Boolean).join(' › ') + (p ? ` — ص ${fa(g.sents[0].page)}${g.sents.at(-1).page > g.sents[0].page ? ' تا ' + fa(g.sents.at(-1).page) : ''}` : '');

  /* ۲) نقشه‌ی معنایی: پیوند قطعه‌ها با واژه‌های کلیدی مشترک */
  function links(segs) {
    const out = [];
    for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
      const share = inter(new Set(segs[i].kw), segs[j].set).filter(w => segs[j].kw.includes(w));
      if (share.length >= 2) out.push({ a: segs[i], b: segs[j], share });
    }
    return out.sort((x, y) => y.share.length - x.share.length);
  }

  /* ۳) موجودیت و هم‌مرجعی: «این روش»، «محقق مذکور»، «سیستم فوق» */
  const TYPE = 'الگوریتم|روش|مدل|سیستم|سامانه|نظریه|رویکرد|معماری|شبکه|محقق|پژوهشگر|نویسنده|دکتر';
  const NAMED = new RegExp(`(?:^| )(${TYPE}) ([a-z][\\w\\-]*|[\\u0600-\\u06FF]{3,}(?: [a-z][\\w\\-]*)?)`, 'g');
  const ANA = new RegExp(`(?:(?:این|آن|همین) (${TYPE})(?! [a-z]|[\\u0600-\\u06FF])|(${TYPE}) (?:مذکور|فوق|یادشده|مزبور))`, 'g');
  const NOTNAME = /^(های?|است|های|که|را|به|از|در|با|برای|این|آن|مذکور|فوق|یادشده|مزبور|پیشنهادی|مورد|می|نیز|هم|بر|تا|یک)$/;
  const PERSON = /محقق|پژوهشگر|نویسنده|دکتر/;
  const same = (a, b) => a === b || (PERSON.test(a) && PERSON.test(b)) || (/سیستم|سامانه/.test(a) && /سیستم|سامانه/.test(b));
  function corefs(doc) {
    const ents = [], refs = [];
    for (const s of doc.sents) {
      const n = H.norm(s.text);
      const found = [...n.matchAll(NAMED)].filter(m => !NOTNAME.test(m[2])).map(m => ({ type: m[1], name: `${m[1]} ${m[2]}`, s, latin: /[a-z]/.test(m[2]) }));
      for (const m of n.matchAll(ANA)) {
        const type = m[1] || m[2], near = [...ents].reverse().filter(e => same(e.type, type) && s.i - e.s.i <= 15);
        refs.push({ phrase: m[0], s, to: near.find(e => e.latin) || near[0] || null });
      }
      ents.push(...found);
    }
    return { ents, refs };
  }

  /* ۴) تناقض درون‌سندی: دو جمله‌ی هم‌موضوع با نفی، عدد یا جهت مخالف */
  const NEG = /(^| )(نیست|نیستند|نبود|ندارد|ندارند|نداشت|نمی|نشد|نشده|نکرد|نخواهد|not|never|cannot)(?= |$|[.،])/;
  const NEGW = new Set('نیست نیستند نبود ندارد ندارند نداشت نمی نشد نشده نکرد نخواهد not never cannot'.split(' '));
  const OPP = [['افزایش', 'کاهش'], ['بیشتر', 'کمتر'], ['سریع', 'کند'], ['موفق', 'ناموفق'], ['increase', 'decrease'], ['higher', 'lower']];
  const nums = t => uniq(H.norm(t).match(/\d+(?:\.\d+)?/g) || []);
  function contradictions(doc) {
    const items = doc.sents.map(s => ({ s, t: new Set((s.tok ||= H.tokens(s.text)).filter(w => !NEGW.has(w))), neg: NEG.test(H.norm(s.text)), num: nums(s.text) }));
    const index = new Map(), out = [], max = Math.max(20, items.length * .06);
    items.forEach((x, i) => {
      const seen = new Map();
      for (const w of x.t) { const l = index.get(w) || []; if (l.length <= max) for (const j of l) seen.set(j, (seen.get(j) || 0) + 1); l.push(i); index.set(w, l); }
      for (const [j, k] of seen) {
        const y = items[j];
        if (k < 3 || k / (x.t.size + y.t.size - k) < .5) continue;
        const why = x.neg !== y.neg ? 'یکی مثبت و دیگری منفی'
          : OPP.some(([a, b]) => (x.t.has(a) && y.t.has(b) && !x.t.has(b)) || (x.t.has(b) && y.t.has(a) && !x.t.has(a))) ? 'جهت مخالف'
          : x.num.length && y.num.length && k / Math.min(x.t.size, y.t.size) >= .7 && !x.num.some(n => y.num.includes(n)) ? 'عددهای ناسازگار' : '';
        if (why) out.push({ a: y.s, b: x.s, why, score: k });
      }
    });
    return out.sort((a, b) => b.score - a.score).slice(0, 10);
  }

  /* ۵) کمبودها: شکل/جدول/فصلِ ارجاع‌شده که در متن خوانده‌شده نیست */
  function gaps(pages) {
    const all = pages.flatMap(p => p.text.split('\n').map(H.norm)).join('\n'), out = [];
    for (const kind of ['شکل', 'جدول']) {
      const used = uniq([...all.matchAll(new RegExp(`${kind} (\\d+(?:[-.]\\d+)?)`, 'g'))].map(m => m[1]));
      for (const n of used) if (!new RegExp(`(^|\\n)\\s*${kind} ${n.replace('.', '\\.')}(?!\\d)`).test(all)) out.push(`${kind} ${fa(n)} نام برده شده ولی عنوانش پیدا نشد`);
    }
    return out.slice(0, 12);
  }

  const cache = new Map();
  function study(doc) {
    const key = doc.sents.length + '|' + doc.sents[0]?.text + doc.sents.at(-1)?.text;
    if (!cache.has(key)) { const segs = segment(doc); cache.clear(); cache.set(key, { segs, sents: doc.sents, map: links(segs), ...corefs(doc), clash: contradictions(doc) }); }
    return cache.get(key);
  }

  /* ۶) حافظه‌ی رویدادی: چه پرسیده شد و جوابش کجا بود (روی همین دستگاه) */
  const KEY = 'aylm-episodes';
  let ram = [];
  const load = () => { try { return JSON.parse(root.localStorage.getItem(KEY)) || []; } catch { return ram; } };
  function remember(e) { ram = [...load(), e].slice(-100); try { root.localStorage.setItem(KEY, JSON.stringify(ram)); } catch {} }
  /** «این روش …» در پرسش تازه ← آخرین موجودیتی که درباره‌اش حرف زده شد */
  function followUp(q, name) {
    const n = H.norm(q), m = [...n.matchAll(ANA)][0];
    if (!m) return q;
    const type = m[1] || m[2];
    const last = load().reverse().find(e => e.doc === name && e.ent && same(e.ent.split(' ')[0], type));
    return last ? n.replace(m[0], last.ent) : q;
  }
  function locate(segs, q) {
    const w = H.tokens(q).filter(x => !/^(کدام|فصل|بخش|صفحه|کجا|کجای|امده|گفته|بحث|نوشته)$/.test(x));
    return segs.map(g => ({ g, v: w.filter(x => g.set.has(x)).length / (w.length || 1) })).filter(h => h.v >= .5).sort((a, b) => b.v - a.v).slice(0, 3);
  }

  /* ۷) پایش فهم: شواهد هست، یا فقط واژه‌ها شبیه‌اند؟ */
  const NEED = [[/چرا|دلیل|علت/, /زیرا|چون|دلیل|علت|باعث|بنابراین|because|due to|therefore/, 'دلیل'], [/چه زمانی|(^| )کی( |$)|چه سالی/, /\d{3,4}|سال|قرن|تاریخ/, 'زمان'], [/چه کسی|چه کسانی|توسط چه/, /دکتر|محقق|پژوهشگر|توسط|و همکاران|by |et al/, 'نام شخص'], [/(^| )چند( |$)|چقدر|میزان/, /\d/, 'عدد'], [/چگونه|چطور|مراحل/, /ابتدا|سپس|مرحله|با استفاده|از طریق|first|then|by /, 'شیوه یا مراحل']];
  function monitor(doc, q, r, name, paged) {
    const m = study(doc), n = H.norm(q), ev = r.used, text = H.norm(ev.map(s => s.text).join(' '));
    const words = H.tokens(q), core = H.norm(ev.filter(s => words.filter(w => s.tok.includes(w)).length >= words.length / 2).map(s => s.text).join(' '));
    const miss = NEED.filter(([ask, has]) => ask.test(n) && !has.test(core)).map(x => x[2]);
    const refs = m.refs.filter(x => ev.some(s => s.i === x.s.i));
    const open = refs.filter(x => !x.to).length;
    const segs = uniq(ev.map(s => m.sents[s.i]?.seg)).map(i => m.segs[i - 1]).filter(Boolean);
    const clash = m.clash.filter(c => ev.some(s => s.i === c.a.i || s.i === c.b.i));
    const level = miss.length || r.cover < .7 ? '🟡 ناقص: واژه‌ها پیدا شد ولی پاسخ کامل در شواهد دیده نمی‌شود' : clash.length || open ? '🟡 با احتیاط' : '🟢 شواهد در متن هست';
    remember({ doc: name, q, at: segs[0] ? where(segs[0], paged) : '', ent: (m.ents.find(e => n.includes(e.name)) || refs.find(x => x.to)?.to || m.ents.find(e => ev.some(s => s.i === e.s.i)))?.name });
    return ['\n\n🧭 پایش فهم: ' + level,
      miss.length && `کمبود: ${miss.join('، ')}`,
      ...refs.filter(x => x.to).slice(0, 3).map(x => `ارجاع: «${x.phrase}» ← احتمالاً «${x.to.name}»`),
      open && `${fa(open)} ارجاع نامعلوم`,
      segs.length && `جایگاه: ${segs.map(g => where(g, paged)).join(' | ')}`,
      clash.length && '⚠️ درباره‌ی بخشی از این شواهد تناقض احتمالی هست؛ بنویس: تناقض‌های متن'].filter(Boolean).join('\n');
  }

  function intent(s) {
    const D = '(?: (?:این|همین))?(?: (?:متن|فایل|کتاب|مقاله|جزوه|سند))';
    const is = x => new RegExp(`^(?:${x})(?: را)?(?: (?:کن|بده|بگو|نشان بده|پیدا کن))?$`).test(s);
    const op = is(`(?:تحلیل|فهم) عمیق(?:${D})?`) ? 'all' : is(`تناقض(?: ?(?:ها|یاب))?(?: ?ی)?(?:${D})?`) ? 'clash'
      : is(`نقشه(?: ?ی)? (?:معنایی|مفهومی)(?:${D})?`) ? 'map' : is(`(?:ارجاع ها|مرجع ها|موجودیت ها)(?: ?ی)?(?:${D})?`) ? 'refs'
      : is(`قطعه ?بندی(?:${D})?`) ? 'segs' : is(`(?:کمبودها|کمبود ها|ابهام ها)(?: ?ی)?(?:${D})?`) ? 'gaps'
      : is('(?:تاریخچه|سابقه)(?: ?ی)? خواندن') ? 'history' : /^(در )?(کدام (فصل|بخش|صفحه)|کجای (این )?(متن|فایل|کتاب|مقاله|جزوه|سند))/.test(s) ? 'locate' : '';
    return op ? { kind: 'mind', op } : null;
  }
  function report(doc, q, op, { pages, name, paged }) {
    if (op === 'history') { const h = load().filter(e => e.doc === name).slice(-10); return h.length ? h.map(e => `• ${e.q}${e.at ? ' ← ' + e.at : ''}`).join('\n') : 'هنوز پرسشی درباره‌ی این سند ثبت نشده.'; }
    const m = study(doc);
    const part = {
      segs: () => '🧩 قطعه‌ها\n' + m.segs.slice(0, 40).map(g => `• ${where(g, paged)}: ${g.kw.join('، ')}`).join('\n'),
      map: () => '🗺 پیوند موضوع‌ها\n' + (m.map.slice(0, 10).map(l => `• ${where(l.a, paged)} ↔ ${where(l.b, paged)}\n  مشترک: ${l.share.join('، ')}`).join('\n') || 'پیوند روشنی پیدا نشد.'),
      refs: () => '🔗 ارجاع‌ها\n' + (m.refs.slice(0, 15).map(x => `• «${x.phrase}»${at(x.s, paged)} ← ${x.to ? x.to.name : 'نامعلوم'}`).join('\n') || 'ارجاعی از نوع «این روش / سیستم فوق» پیدا نشد.'),
      clash: () => '⚖️ تناقض‌های احتمالی (خودت بررسی کن)\n' + (m.clash.map(c => `• ${c.why}:\n  «${c.a.text}»${at(c.a, paged)}\n  «${c.b.text}»${at(c.b, paged)}`).join('\n') || 'نشانه‌ای پیدا نشد؛ این به معنی نبودن تناقض نیست.'),
      gaps: () => '🕳 کمبودها\n' + ([...gaps(pages), ...m.refs.filter(x => !x.to).slice(0, 8).map(x => `مرجع «${x.phrase}» روشن نیست${at(x.s, paged)}`)].map(x => '• ' + x).join('\n') || 'کمبود آشکاری پیدا نشد.'),
      locate: () => locate(m.segs, q).map(h => '📍 ' + where(h.g, paged)).join('\n') || 'جای این موضوع را در متن پیدا نکردم.'
    };
    return op === 'all' ? ['segs', 'map', 'refs', 'clash', 'gaps'].map(k => part[k]()).join('\n\n') : part[op]();
  }

  const api = { use: h => (H = h, api), intent, report, monitor, followUp, study };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DocMind = api;
})(typeof window !== 'undefined' ? window : globalThis);

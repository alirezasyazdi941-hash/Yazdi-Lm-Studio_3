/* دستیار دستور زبان فارسی (قاعده‌محور)
   «دستور: جمله»  ← نقش کلمه‌ها و ویژگی فعل
   «ویرایش: متن»  ← اصلاح نویسه، نیم‌فاصله، فاصلهٔ نشانه‌ها و هشدار ناهماهنگی نهاد و فعل */
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const Tok = node ? require('./fa-token.js') : root.FaToken, T = node ? require('./tokenizer.js') : root.FaTokenizer;
  const PREP = new Set('از به با در برای بر بدون تا'.split(' '));
  const LINK = /^(است|هست|هستند|هستم|هستی|هستیم|هستید|بود|بودم|بودی|بودیم|بودید|بودند|نیست|نیستم|نیستی|نیستیم|نیستید|نیستند|نبود|نبودند|شد|شدند|می‌شود|می‌شوند|باشد|باشند)$/;
  const LIGHT = /^(ن?می‌?)?ن?(کرد|کن|داد|ده|زد|زن|شد|شو|گرفت|گیر|کشید|کش|خورد|خور|داشت|دار)(م|ی|د|یم|ید|ند)?$/;
  const PARTNER = new Set('تماشا پخش کار بازی فکر صحبت تلاش شروع تمام حل ثبت انجام بررسی استفاده انتخاب محاسبه حرف گوش نشان یاد ادامه توقف پیدا درست آماده اجرا ذخیره حذف تغییر'.split(' '));
  const PERSON = { 'م': 'من (اول‌شخص مفرد)', 'ی': 'تو (دوم‌شخص مفرد)', '': 'او (سوم‌شخص مفرد)', 'د': 'او (سوم‌شخص مفرد)', 'یم': 'ما (اول‌شخص جمع)', 'ید': 'شما (دوم‌شخص جمع)', 'ند': 'آنها (سوم‌شخص جمع)' };
  const PRON = { 'من': 'م', 'تو': 'ی', 'ما': 'یم', 'شما': 'ید', 'آنها': 'ند', 'انها': 'ند', 'ایشان': 'ند' };

  function ending(t) {
    const w = t.text.replace(/\u200c/g, '');
    if (/^(است|هست|نیست)$/.test(w)) return '';
    const past = t.feats.includes('گذشته') || /^ن?(بود|شد|هست|نیست)/.test(w);
    const stem = w.replace(/^ن?می/, '');
    if (past && Tok.PAST.has(stem.replace(/^ن/, ''))) return '';
    return (/(یم|ید|ند|م|ی|د)$/.exec(stem) || [''])[0];
  }
  const join = a => a.map(t => t.text).join(' ');
  const V = node ? require('./fa-verb.js') : root.FaVerb;
  const ADV = new Set('امروز دیروز فردا امشب دیشب هرگز همیشه شاید حتماً گاهی هنوز اکنون الان زود دیر'.split(' '));
  const TRANS = new Set('خوردن دیدن گفتن خواندن نوشتن خریدن ساختن بردن آوردن دانستن خواستن بستن پرسیدن شنیدن فروختن آموختن پختن شستن کاشتن'.split(' '));
  const PRONS = ['من', 'تو', 'او', 'ما', 'شما', 'آنها'];
  const NAMES = ['من (اول‌شخص مفرد)', 'تو (دوم‌شخص مفرد)', 'او (سوم‌شخص مفرد)', 'ما (اول‌شخص جمع)', 'شما (دوم‌شخص جمع)', 'آنها (سوم‌شخص جمع)'];
  function clause(text) {
    const toks = Tok.tokenize(text).filter(t => t.type !== 'نشانه'); if (!toks.length) return null;
    const words = toks.map(t => t.text), out = [];
    const v = V.find(words);
    let body = v ? words.slice(0, -v.len) : words.slice(), verb = v ? v.text : '';
    let link = null;
    const last = body[body.length - 1] || '';
    if (!v && LINK.test(words.at(-1))) {
      link = words.at(-1); body = words.slice(0, -1); verb = link;
    } else if (v && (v.lemma === 'شدن') && !v.passive && !PARTNER.has(last) && last !== 'قبول') link = v.text;
    /* فعل مرکب و مستمر */
    let compound = false, progressive = false;
    if (v && !v.passive && /^(کردن|زدن|دادن|شدن|گرفتن|کشیدن|خوردن|داشتن)$/.test(v.lemma) && (PARTNER.has(last) || last === 'قبول')) { verb = body.pop() + ' ' + verb; compound = true; }
    const d = body.findIndex(w => /^دار(م|ی|د|یم|ید|ند)$|^داشت(م|ی|یم|ید|ند)?$/.test(w));
    if (v && d >= 0 && /^ن?می/.test(v.text)) { verb = body.splice(d, 1)[0] + ' … ' + verb; progressive = true; }
    body = body.reduce((a, w) => (/^(بسیار|خیلی)$/.test(a.at(-1)) ? a.push(a.pop() + ' ' + w) : a.push(w), a), []);
    const adv = body.filter(w => ADV.has(w)); body = body.filter(w => !ADV.has(w));
    const ra = body.indexOf('را'), phrases = [], rest = [];
    let prep = null;
    body.forEach((w, i) => {
      if (i === ra) { prep = null; return; }
      if (PREP.has(w) && body[i + 1] !== 'را') phrases.push(prep = [w]);
      else if (prep && prep.length < 2 && !(ra > i)) prep.push(w);
      else { prep = null; rest.push({ w, i }); }
    });
    const person = v ? v.person : link ? { 'م': 0, 'ی': 1, 'یم': 3, 'ید': 4, 'ند': 5 }[(/(یم|ید|ند|م|ی)$/.exec(link) || [''])[0]] ?? 2 : null;
    let list = rest.map(x => x.w), subject = [], object = [], other = [];
    const third = person === 2 || person === 5, own = PRONS.includes(list[0]) && v?.tense !== 'امر';
    if (ra >= 0) {
      const before = rest.filter(x => x.i < ra).map(x => x.w);
      if (before.length > 1 && (third || own)) subject = [before.shift()];
      object = before; other = rest.filter(x => x.i > ra).map(x => x.w);
    } else if (link) {
      if (list.length > 1) { subject = list.slice(0, -1); other = list.slice(-1); } else other = list;
    } else {
      const trans = v && TRANS.has(v.lemma) && !v.passive && !compound;
      if (own) subject = [list.shift()];
      else if (third && list.length) subject = trans ? (list.length > 1 ? [list.shift()] : []) : list.splice(0);
      if (trans) object = list; else other = list;
    }
    if (subject.length) out.push('نهاد (فاعل): ' + subject.join(' '));
    if (object.length) out.push('مفعول: ' + object.join(' ') + (ra >= 0 ? ' + را' : ''));
    for (const p of phrases) out.push((/^(در|تا)$/.test(p[0]) ? 'متمم/قید: ' : 'متمم: ') + p.join(' '));
    if (adv.length) out.push('قید: ' + adv.join('، '));
    if (other.length) out.push((link ? 'مسند: ' : 'قید/سایر: ') + other.join(' '));
    if (verb) {
      const tense = v ? v.tense + (progressive ? '، مستمر' : '') : /^ن?(بود|شد)/.test(link) ? 'گذشته' : 'حال';
      const neg = v ? v.neg : /^(نیست|نبود|نشد|نمی)/.test(link);
      out.push(`فعل${link ? ' ربطی' : v?.passive ? ' مجهول' : compound ? ' مرکب' : ''}: ${verb} — ${tense}، ${neg ? 'منفی' : 'مثبت'}، ${NAMES[person]}`);
      if (!subject.length && !v?.passive) out.push('نهاد جدا نیامده؛ از شناسهٔ فعل: ' + NAMES[person].split(' ')[0]);
    } else out.push('فعلی تشخیص داده نشد');
    return { lines: out, subject, person };
  }
  const sentences = s => T.clean(s).split(/[.!؟?؛\n]+/).map(x => x.trim()).filter(Boolean);
  const analyze = text => sentences(text).map(s => { const c = clause(s); return c ? `**${s}**\n${c.lines.join('\n')}` : ''; }).filter(Boolean).join('\n\n');

  function edit(text) {
    const changes = [], step = (s, next, label) => { if (next !== s) changes.push(label); return next; };
    let s = text;
    s = step(s, s.replace(/ي|ى/g, 'ی').replace(/ك/g, 'ک'), 'حرف‌های عربی ی و ک');
    s = step(s, s.replace(/(^|\s)(ن?می)[ \t]*(?=(کن|شو|رو|خوان|خور|دان|ده|گیر|زن|ساز|گوی|بین|توان|خواه|آی|رس|مان|کرد|شد|رفت|خواند|خورد|دانست|داد|گرفت|زد|ساخت|گفت|دید|توانست|خواست)(م|ی|د|یم|ید|ند)?(?![\u0621-\u06CC]))/g, '$1$2\u200c'), 'نیم‌فاصلهٔ «می»');
    s = step(s, s.replace(/([\u0621-\u06CC])[ \t]+(ها|های|هایی|تر|ترین)(?![\u0621-\u06CC])/g, '$1\u200c$2'), 'نیم‌فاصلهٔ «ها/تر»');
    s = step(s, s.replace(/[ \t]+([.،؛:!؟?)»])/g, '$1').replace(/([(«])[ \t]+/g, '$1'), 'فاصلهٔ اضافه کنار نشانه');
    s = step(s, s.replace(/([،؛؟!])(?=[\u0621-\u06CC])/g, '$1 ').replace(/([\u0621-\u06CC])\.(?=[\u0621-\u06CC])/g, '$1. '), 'فاصله پس از نشانه');
    s = step(s, s.replace(/([\u0621-\u06CC])\?/g, '$1؟').replace(/([\u0621-\u06CC]),/g, '$1،').replace(/([\u0621-\u06CC]);/g, '$1؛'), 'نشانه‌های فارسی');
    s = step(s, s.replace(/[ \t]{2,}/g, ' '), 'فاصلهٔ تکراری');
    for (const [bad, good] of [['حتمن', 'حتماً'], ['لطفن', 'لطفاً'], ['اصلن', 'اصلاً'], ['واقعن', 'واقعاً'], ['راجب', 'راجع به'], ['ترجیه', 'ترجیح'], ['خاهش', 'خواهش']])
      s = step(s, s.replace(new RegExp(`(^|\\s)${bad}(?=$|[\\s.،!؟])`, 'g'), '$1' + good), 'غلط املایی: ' + bad);
    s = step(s, s.replace(/([\u0621-\u06CC]ه) ی(?= )/g, '$1ٔ'), 'کسره‌ی اضافه پس از «ه»');
    const warnings = [];
    for (const sen of sentences(s)) {
      const c = clause(sen); if (c?.person == null || !c.subject.length) continue;
      const want = PRON[c.subject[0]];
      if (c.subject.length === 1 && want && c.person !== ['م', 'ی', '', 'یم', 'ید', 'ند'].indexOf(want)) warnings.push(`در «${sen}» نهاد «${c.subject[0]}» است؛ شناسهٔ فعل باید «${want}» باشد.`);
    }
    return { text: s, changes, warnings };
  }
  function solve(q) {
    const para = (node ? require('./fa-para.js') : root.FaPara)?.solve(q); if (para) return para;
    const nat = /^\s*(نقش(?:\s?[‌ ]?کلمه[‌ ]?های)?|تجزیه|ویرایش)\s+(?:این )?جمله[‌ ]?(?:ی )?«(.+?)»/.exec(q);
    if (nat) q = (nat[1] === 'ویرایش' ? 'ویرایش: ' : 'دستور: ') + nat[2];
    const m = /^\s*(دستور|دستور زبان|نقش|تجزیه|ویرایش)\s*:\s*([\s\S]+)$/.exec(q); if (!m) return null;
    if (m[1] !== 'ویرایش') return { text: analyze(m[2]) || 'جمله‌ای پیدا نشد.', src: 'دستور زبان', steps: ['جداکردن جمله‌ها', 'تشخیص فعل از پایان جمله', 'نقش گروه‌ها با حرف اضافه و «را»', 'قاعده‌محور است؛ در جملهٔ پیچیده ممکن است خطا کند'] };
    const r = edit(m[2].trim());
    return { text: r.text + (r.warnings.length ? '\n\n⚠️ ' + r.warnings.join('\n⚠️ ') : ''), src: 'دستور زبان', steps: r.changes.length ? r.changes : ['مورد نوشتاری برای اصلاح پیدا نشد'] };
  }
  const api = { analyze, edit, solve, clause };
  if (node) module.exports = api; else root.FaGrammar = api;
})(typeof window !== 'undefined' ? window : globalThis);

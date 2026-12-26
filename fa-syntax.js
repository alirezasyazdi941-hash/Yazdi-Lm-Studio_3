/* زیردستیار «صرف و نحو»: نهاد و گزاره، نقش‌ها، انواع صفت و فعل، مضاف و مضاف‌الیه.
   قاعده و واژگان است؛ کسره‌ی اضافه نوشته نمی‌شود، پس تشخیص «صفت یا مضاف‌الیه» به واژگان تکیه دارد. */
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const V = () => node ? require('./fa-verb.js') : root.FaVerb;
  const R = node ? require('./para-read.js') : root.ParaRead;
  const T = () => node ? require('./fa-token.js') : root.FaToken;
  const set = s => new Set(s.split(' '));
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const bare = w => w.replace(/\u200c/g, '');

  const DEM = set('این آن همین همان چنین چنان'), ASKADJ = set('کدام چه چند چندمین کدامین'), VAGUE = set('هر هیچ همه برخی بعضی فلان دیگر چندین مقداری تعدادی');
  const NUMORD = /^(یک|دو|سه|چهار|پنج|شش|هفت|هشت|نه|ده|بیست|سی|صد|هزار|[\d۰-۹]+)$|^(اولین|دومین|نخستین|آخرین)$|(یکم|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|نهم|دهم)(ین)?$/;
  const BAYANI = set('خوب بد بزرگ کوچک زیبا زشت پیر جوان کوشا تنبل مهم خسته خوشبو مهربان بلند کوتاه گرم سرد گران ارزان سبز سرخ سفید سیاه آبی زرد تازه کهنه نو قدیمی شیرین تلخ ترش شجاع ترسو باهوش آرام شلوغ تمیز کثیف سخت آسان روشن تاریک سنگین سبک دستباف ماهر بیمار سالم ثروتمند فقیر دقیق سریع کند پهن باریک خشک تر');
  const PASTSTEMS = 'سنجید پخت شکست شست خورد دید خواند نوشت ساخت آموخت بافت رفت آمد پوشید خشک‌شد بست گفت شنید ریخت سوخت کاشت'.split(' ');
  const ADV = set('شتابان دوان‌دوان کم‌کم دیروز امروز فردا امشب دیشب هرگز همیشه گاهی هنوز اکنون الان زود دیر بسیار خیلی کاملا ناگهان آهسته سپس پارسال امسال شاید حتما');
  const INTERJ = set('ای کاش آیا');
  const PREP = set('از به با در برای بر تا بدون درباره روی زیر کنار');
  const LINKV = /^(است|هست|هستند|هستم|هستیم|بود|بودند|نیست|نیستند|نبود|نبودند|شد|شدند|می‌شود|می‌شوند|باشد)$/;
  const PARTNER = set('تهیه ترک بازسازی برگزار افتتاح منتشر تخلیه آبیاری کشف تماشا پخش کار بازی فکر صحبت تلاش شروع تمام حل ثبت انجام بررسی استفاده انتخاب محاسبه حرف گوش نشان یاد ادامه توقف پیدا درست آماده اجرا ذخیره حذف تغییر زندگی تخم سخن کمک ورزش مطالعه قطع دریافت پرواز تولید');
  const LIGHT = /^(کردن|زدن|دادن|شدن|گرفتن|کشیدن|خوردن|داشتن|گذاشتن|گفتن)$/;
  const TRANS = set('خوردن دیدن خواندن نوشتن خریدن ساختن بردن آوردن دانستن خواستن بستن پرسیدن شنیدن فروختن کاشتن شستن پختن زدن دادن گرفتن کشیدن آموختن گذاشتن ریختن انداختن شناختن گفتن');
  const INTRANS = set('رفتن آمدن نشستن رسیدن باریدن خوابیدن دویدن ایستادن ماندن شدن مردن افتادن');

  /* ---------- صرف: نوع صفت ---------- */
  function adjType(w) {
    const s = bare(w.replace(/\u200cای$/, ''));
    if (/ترین$/.test(s) && s.length > 4) return 'صفت برترین (عالی)';
    if (/تر$/.test(s) && BAYANI.has(s.slice(0, -2))) return 'صفت برتر (تفضیلی)';
    if (DEM.has(s)) return 'صفت اشاره';
    if (ASKADJ.has(s)) return 'صفت پرسشی';
    if (VAGUE.has(s)) return 'صفت مبهم';
    if (NUMORD.test(s)) return /(ین|یکم|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|نهم|دهم)$/.test(s) ? 'صفت شمارشی (ترتیبی)' : 'صفت شمارشی';
    if (/ه$/.test(s) && PASTSTEMS.includes(s.slice(0, -1))) return 'صفت مفعولی';
    if (/(ید|خت|فت|شت|رد|ند)نی$/.test(s) || /^(خوردنی|دیدنی|خواندنی|ماندنی|شنیدنی)$/.test(s)) return 'صفت لیاقت';
    if (/^(دانا|بینا|شنوا|گویا|توانا|کوشا|خندان|گریان|دوان|روان|آموزگار|ماندگار|سازگار)$/.test(s) || (/نده$/.test(s) && s.length > 4 && s !== 'پرنده' && s !== 'خنده')) return 'صفت فاعلی';
    if (/^(ایرانی|شیرازی|اصفهانی|تهرانی|علمی|ادبی|هنری|آهنین|زرین|سیمین|چوبی|طلایی|خانگی|روزانه|سالانه|مردانه|کودکانه|ملی|شهری|روستایی)$/.test(s)) return 'صفت نسبی';
    if (BAYANI.has(s)) return 'صفت بیانی';
    return '';
  }
  const isAdj = w => !!adjType(w) && !DEM.has(w) && !ASKADJ.has(w) && !VAGUE.has(w) && !NUMORD.test(bare(w));
  const isPre = w => DEM.has(w) || ASKADJ.has(w) || VAGUE.has(w) || NUMORD.test(bare(w)) || /ترین$/.test(bare(w));

  /* ---------- صرف: فعل ---------- */
  function verbInfo(words) {
    const n = words.length; if (!n) return null;
    const last = words[n - 1], pre = /^(بر|باز|فرا|فرو|وا|در)\u200c?(.{3,})$/.exec(last);
    let v = V().find(words), prefixed = false;
    if (!v && pre) { const inner = V().find([pre[2]]); if (inner) v = inner, prefixed = true; }
    if (!v && !LINKV.test(last)) return null;
    const len = v ? v.len : 1;
    const info = { len, text: words.slice(n - len).join(' '), lemma: v ? v.lemma : /ش/.test(last) && !/است/.test(last) ? 'شدن' : 'بودن', passive: !!v?.passive, neg: v ? v.neg : /^(ن|نیست)/.test(last), person: v?.person };
    info.tense = v ? v.tense : /^(است|هست|نیست)/.test(last) ? 'حال (مضارع اخباری)' : /باشد/.test(last) ? 'مضارع التزامی' : /^می/.test(last) ? 'حال (مضارع اخباری)' : 'گذشتهٔ ساده';
    info.link = !info.passive && /^(بودن|شدن)$/.test(info.lemma);
    info.mood = info.tense === 'امر' ? 'امری' : /التزامی/.test(info.tense) ? 'التزامی' : 'اخباری';
    const before = words[n - len - 1];
    if (!info.passive && LIGHT.test(info.lemma) && before && PARTNER.has(before)) info.partner = before, info.full = before + ' ' + info.text, info.link = false;
    /* «بازسازی شد»: اسمِ کنش + شدن = مجهول */
    if (info.partner && info.lemma === 'شدن' && /سازی$|^(ثبت|انجام|بررسی|برگزار|افتتاح|منتشر|تخلیه|تهیه|ترک|کشف|حل|انتخاب|محاسبه|ذخیره|حذف|قطع|تولید)$/.test(info.partner)) info.passive = true;
    /* «داشت … می‌نوشت» */
    if (/^ن?می/.test(info.text) && words.slice(0, n - len).some(x => /^داشت(م|ی|یم|ید|ند)?$/.test(x))) info.tense = 'گذشتهٔ مستمر';
    info.kind = prefixed ? 'پیشوندی' : info.partner ? 'مرکب' : /^(بر|باز|فرا|فرو|وا|در)\u200c?(داشت|گشت|آورد|رسید|افتاد|خواست|خاست)/.test(info.text) ? 'پیشوندی' : 'ساده';
    return info;
  }
  const PRES = { آمدن: 'آ', رفتن: 'رو', خواندن: 'خوان', خوردن: 'خور', دیدن: 'بین', گفتن: 'گو', کردن: 'کن', شدن: 'شو', دادن: 'ده', زدن: 'زن', گرفتن: 'گیر', کشیدن: 'کش', داشتن: 'دار', نوشتن: 'نویس', خریدن: 'خر', ساختن: 'ساز', بردن: 'بر', آوردن: 'آور', دانستن: 'دان', توانستن: 'توان', خواستن: 'خواه', باریدن: 'بار', بستن: 'بند', نشستن: 'نشین', خوابیدن: 'خواب', رسیدن: 'رس', ماندن: 'مان', پرسیدن: 'پرس', شنیدن: 'شنو', فروختن: 'فروش', آموختن: 'آموز', دویدن: 'دو', ایستادن: 'ایست', کاشتن: 'کار', شستن: 'شو', پختن: 'پز', یافتن: 'یاب', گشتن: 'گرد', ریختن: 'ریز', گذاشتن: 'گذار', انداختن: 'انداز', شناختن: 'شناس', بودن: 'باش' };

  /* ---------- نحو ---------- */
  function sentencesOf(text) {
    const parts = R.norm(text).replace(/\s+/g, ' ').match(/[^.!؟?؛]+[.!؟?؛]*/g) || [];
    return parts.map(p => ({ text: p.replace(/[.!؟?؛]+\s*$/, '').trim(), ask: /[؟?]/.test(p) })).filter(p => p.text);
  }
  /* گروه اسمی: پیش‌وابسته‌ها + هسته + وابسته‌های اضافه. اسمِ پس از صفت، گروه تازه است. */
  function chunk(words) {
    const out = []; let g = null;
    for (const w of words) {
      const ez = g && /\u200cی$|[او]ی$/.test(g.words.at(-1));
      const afterAdj = g && g.head && g.words.length > 1 && isAdj(g.words.at(-1)) && !ez && !isAdj(w);
      if (!g || (g.head && !ez && (afterAdj || isPre(w)))) out.push(g = { words: [], head: null });
      /* «… امانت فهرست تازه‌ای»: اسمِ پیش از صفتِ نکره، سرِ گروه تازه است */
      if (/\u200cای$/.test(w) && isAdj(w) && g.words.length > 2 && g.words.at(-1) !== g.head && !isAdj(g.words.at(-1))) { const last = g.words.pop(); out.push(g = { words: [last], head: last }); }
      g.words.push(w);
      if (!g.head && !isPre(w)) g.head = w;
    }
    return out;
  }
  function parse(sen) {
    let w = R.words(sen.text);
    while (w.length && INTERJ.has(w[0])) w = w.slice(1);
    const verb = verbInfo(w);
    const body = verb ? w.slice(0, w.length - verb.len - (verb.partner ? 1 : 0)) : w;
    const out = { sen, words: w, verb, subject: '', object: '', predicative: '', complements: [], adverbs: [], groups: [] };
    let cur = [], mode = 'np', prep = '';
    const runs = [];
    const flush = () => { if (cur.length) runs.push({ mode, prep, words: cur }); cur = []; mode = 'np'; prep = ''; };
    body.forEach((x, i) => {
      const ez = cur.length && /\u200cی$|[او]ی$/.test(cur.at(-1));
      if (ADV.has(x) && !ez) { flush(); out.adverbs.push(x); }
      else if (x === 'را') { mode = 'obj'; flush(); }
      else if (PREP.has(x) && body[i + 1] !== 'را') { flush(); mode = 'pp'; prep = x; }
      else cur.push(x);
    });
    flush();
    /* مسند: آخرین واژه/گروه پیش از فعل ربطی */
    let predRun = null;
    if (verb?.link) {
      const last = runs.filter(r => r.mode === 'np').at(-1) || (runs.some(r => r.mode === 'pp') ? null : runs.at(-1));
      if (last) {
        const groups = chunk(last.words);
        let k = last.words.length - 1;
        if (groups.length > 1 && groups.at(-1).words.length > 1) k = last.words.length - groups.at(-1).words.length;
        out.predicative = last.words.slice(k).join(' ');
        last.words = last.words.slice(0, k); predRun = last;
      } else {
        const pp = runs.find(r => r.mode === 'pp'); if (pp) out.predicative = pp.words[0], pp.words = pp.words.slice(1);
      }
    }
    const nps = [];
    for (const r of runs) {
      if (!r.words.length) continue;
      if (r.mode === 'pp') {
        /* متمم فقط نخستین گروه پس از حرف اضافه است؛ باقی، نقش جدا دارد */
        const g = chunk(r.words); out.complements.push(r.prep + ' ' + g[0].words.join(' ')); out.groups.push(...g);
        nps.push(...g.slice(1).map(x => ({ text: x.words.join(' '), obj: false })));
      }
      else { const g = chunk(r.words); out.groups.push(...g); nps.push(...g.map(x => ({ text: x.words.join(' '), obj: r.mode === 'obj' }))); }
    }
    if (predRun === null && out.predicative) out.groups.push(...chunk(R.words(out.predicative)));
    const marked = nps.filter(x => x.obj);
    if (marked.length) {
      out.object = marked.at(-1).text;
      out.subject = nps.filter(x => x !== marked.at(-1)).map(x => x.text)[0] || '';
    } else if (verb) {
      const trans = TRANS.has(verb.lemma) && !verb.passive && !verb.partner && !verb.link;
      if (verb.tense === 'امر') out.object = nps.map(x => x.text).join(' ');
      else if ((trans || /^(تهیه|ترک|کشف|تخلیه|بررسی)$/.test(verb.partner || '')) && nps.length > 1) out.subject = nps[0].text, out.object = nps.slice(1).map(x => x.text).join(' ');
      else out.subject = nps[0]?.text || '';
    }
    if (out.predicative) out.groups.push(...chunk(R.words(out.predicative)));
    out.predicate = out.subject && sen.text.startsWith(out.subject) ? sen.text.slice(out.subject.length).trim() : sen.text;
    return out;
  }
  /* جفت‌های «هسته + وابسته» */
  function pairs(p) {
    const out = [];
    for (const g of p.groups) {
      const i = g.words.indexOf(g.head); if (i < 0) continue;
      for (const m of g.words.slice(i + 1)) out.push({ head: g.head, dep: m, kind: isAdj(m) ? 'وصفی' : 'اضافی' });
    }
    return out;
  }

  /* ---------- پرسش و پاسخ ---------- */
  const ORD = { اول: 0, نخست: 0, دوم: 1, سوم: 2, چهارم: 3, پنجم: 4, ششم: 5 };
  const isQuestion = q => /نهاد|گزاره|مفعول|مسند|متمم|قید|مضاف|صفت|موصوف|ترکیب|(^| )فعل|مصدر|بن (ماضی|مضارع)|چند (واژه|کلمه|توکن)/.test(q);
  function answer(text, q) {
    if (!isQuestion(q)) return null;
    const list = sentencesOf(text).map(parse);
    const reply = (a, p, note) => ({ text: a ? (p ? `${a}\nشاهد: «${p.sen.text}»` : a) : 'این مورد را در متن با اطمینان پیدا نکردم و حدس نمی‌زنم.', note: a ? note : 'نقش خواسته‌شده پیدا نشد' });
    const quoted = [...q.matchAll(/«([^»]+)»/g)].map(m => m[1].trim());
    const ord = /جمله\u200c?ی? (اول|نخست|دوم|سوم|چهارم|پنجم|ششم|آخر|پایانی)/.exec(q)?.[1];
    let p = ord ? list[ord === 'آخر' || ord === 'پایانی' ? list.length - 1 : ORD[ord]] : null;
    const target = quoted[0];
    const where = t => list.find(x => (' ' + x.words.join(' ') + ' ').includes(' ' + t + ' '));
    const sharing = /(که|با) (مسند|فعل|مفعول|نهاد)\u200c?(ی)? (آن )?«([^»]+)»/.exec(q);
    if (sharing) { const key = { مسند: 'predicative', مفعول: 'object', نهاد: 'subject' }[sharing[2]]; p = list.find(x => key ? x[key].includes(sharing[5]) : (x.verb?.full || x.verb?.text || '').includes(sharing[5])); if (!p) return reply(''); q = q.replace(sharing[0], ''); }
    if (!p && target) p = where(target);
    if (!p && list.length === 1) p = list[0];

    if (/چند (واژه|کلمه|توکن)/.test(q)) {
      if (!p) return reply('');
      const tk = T()?.tokenize(p.sen.text).filter(t => t.type !== 'نشانه');
      const n = R.words(p.sen.text).length;
      return reply(`${fa(n)} واژه`, p, tk ? `توکن‌ساز: ${tk.length} توکن` : undefined);
    }
    if (/چه (نوع|گونه) صفت|نوع صفت/.test(q) && target) {
      let t = adjType(target.split(' ')[0]);
      if (bare(target) === 'چند' && p && !p.sen.ask) t = 'صفت مبهم';
      if (bare(target) === 'چه' && p && !p.sen.ask) t = 'صفت تعجبی';
      return reply(t, p);
    }
    /* «X Y»: Y صفت است یا مضاف‌الیه؟ */
    if (/صفت.*مضاف|مضاف.*صفت/.test(q) && quoted.length && !/کدام اسم/.test(q)) {
      const w = R.words(quoted[0]), dep = w[1] || quoted[1];
      if (dep) return reply(isAdj(dep) ? 'صفت' : 'مضاف‌الیه', p, isAdj(dep) ? `«${dep}» در واژگان صفت‌هاست` : `«${dep}» در واژگان صفت‌ها نیست`);
    }
    if (/صفت\u200c?ِ? ?(کدام|چه) (اسم|واژه|کلمه)/.test(q) && target) {
      const adj = quoted.find(x => !x.includes(' ')) || target;
      for (const s of list) {
        const k = s.words.indexOf(adj);
        for (let j = k - 1; j >= 0; j--) if (!isAdj(s.words[j])) return reply(s.words[j].replace(/\u200cی$/, ''), s);
      }
      return reply('');
    }
    if (/وصفی.*اضافی|اضافی.*وصفی|چه ترکیبی|نوع ترکیب/.test(q) && target) {
      const w = R.words(target); if (w.length < 2) return reply('');
      const kind = isAdj(w[1]) || isPre(w[0]) ? 'وصفی' : 'اضافی';
      return reply(`ترکیب ${kind}`, p, kind === 'وصفی' ? `«${w[1]}» صفت است` : `«${w[1]}» در واژگان صفت‌ها نیست، پس مضاف‌الیه گرفته شد`);
    }
    if (/مضاف|موصوف/.test(q)) {
      let found = target ? (() => { const w = R.words(target); return w.slice(1).map(d => ({ head: w[0], dep: d, kind: isAdj(d) ? 'وصفی' : 'اضافی' })); })() : (p ? pairs(p) : list.flatMap(pairs));
      found = found.filter(x => x.kind === (/موصوف/.test(q) ? 'وصفی' : 'اضافی'));
      if (/مضاف\u200c?الیه|مضافن علیه|مضاف علیه/.test(q) && !/مضاف و /.test(q)) return reply(found.map(x => x.dep).join('، '), p);
      if (/مضاف(?!\u200c?الیه)/.test(q) && !/ و /.test(q)) return reply(found.map(x => x.head).join('، '), p);
      return reply(found.map(x => `${x.head} (مضاف) + ${x.dep} (مضاف‌الیه)`).join('؛ '), p);
    }
    if (/صفت(\u200c?های| های)?( .*)?(کدام|چیست|چه هستند|را (بنویس|بگو|پیدا))/.test(q) || /صفت\u200c?ها/.test(q)) {
      const all = (p ? [p] : list).flatMap(x => x.words).filter(w => isAdj(w) || /ترین$/.test(bare(w)));
      return reply([...new Set(all)].join('، '), p);
    }
    if (/فعل|مصدر|بن (ماضی|مضارع)/.test(q) && !/متمم|مفعول|نهاد|قید|مسند|گزاره/.test(q)) {
      let info = p?.verb;
      if (target && !/جمله/.test(q)) info = verbInfo(R.words(target)) || info;
      if (!info) return reply('');
      if (/مجهول|معلوم/.test(q)) return reply(info.passive ? 'مجهول' : 'معلوم', p);
      if (/لازم|متعدی|گذرا|ناگذر/.test(q)) {
        const t = info.link ? 'لازم (ربطی)' : p?.object ? 'متعدی (گذرا)' : TRANS.has(info.lemma) && !info.partner ? 'متعدی (گذرا)' : INTRANS.has(info.lemma) && !info.partner ? 'لازم (ناگذر)' : '';
        return reply(t, p);
      }
      if (/مرکب|پیشوندی|ساختمان|ساده است/.test(q)) return reply(info.kind, p);
      if (/بن مضارع/.test(q)) return reply(PRES[info.lemma], p);
      if (/بن ماضی/.test(q)) return reply(info.lemma.slice(0, -1), p);
      if (/مصدر/.test(q)) return reply((info.partner ? info.partner + ' ' : '') + info.lemma, p);
      if (/وجه/.test(q)) return reply(info.mood, p);
      if (/زمان/.test(q)) return reply(info.tense, p);
      if (/شخص|شناسه/.test(q)) return reply(['اول‌شخص مفرد', 'دوم‌شخص مفرد', 'سوم‌شخص مفرد', 'اول‌شخص جمع', 'دوم‌شخص جمع', 'سوم‌شخص جمع'][info.person], p);
      return reply(info.full || info.text, p);
    }
    if (!p) return { text: 'بنویس کدام جمله (مثلاً «جمله‌ی دوم»).', note: 'جمله مشخص نیست' };
    if (/گزاره/.test(q) && !/نهاد و گزاره/.test(q)) {
      /* اگر خود پرسش نهاد را گفته، گزاره پس از آن است */
      const given = quoted.find(x => p.sen.text.startsWith(x));
      return reply(given ? p.sen.text.slice(given.length).trim() : p.predicate, p);
    }
    if (/نهاد و گزاره/.test(q)) return reply(`نهاد: ${p.subject || '(محذوف)'} ؛ گزاره: ${p.predicate}`, p);
    if (/مفعول/.test(q) && !/صفت/.test(q)) return reply(p.object, p);
    if (/مسند/.test(q)) return reply(p.predicative, p);
    if (/متمم/.test(q)) return reply(p.complements.join('، '), p);
    if (/قید/.test(q)) return reply(p.adverbs.join('، '), p);
    if (/نهاد/.test(q)) return reply(p.subject || (p.verb ? 'نهاد محذوف است (در شناسه‌ی فعل)' : ''), p);
    return null;
  }
  const api = { answer, parse, sentencesOf, adjType, verbInfo, pairs, isQuestion };
  if (node) module.exports = api; else root.FaSyntax = api;
})(typeof window !== 'undefined' ? window : globalThis);

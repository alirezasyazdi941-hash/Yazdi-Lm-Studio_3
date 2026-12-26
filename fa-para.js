/* سردستیار پاراگراف: «پاراگراف: متن \n پرسش: …»
   نوع پرسش را تشخیص می‌دهد و به زیردستیار همان نوع می‌دهد؛ اگر شاهدی در متن نباشد جواب نمی‌سازد. */
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const R = node ? require('./para-read.js') : root.ParaRead;
  const { stem, words, NUM, PREP, KIN } = R;
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);

  /* واژه‌های پرسشی و «نام خانه‌ی خالی» که لازم نیست در متن باشند */
  const Q = new Set(('و در به از با را که این آن او وی است هست بود شد آیا چه چی کسی کسانی کی کجا چرا چند چندم چقدر چیست کیست کجاست چگونه چطور کدام یا همه یک ' +
    'سال سالی روز روزی رنگ رنگی وسیله وسیله‌ای وسیلهای شغل کاره چهکاره رشته رشتهای موضوع اصلی متن بعد قبل پیش پس چیزی کار کردن شدن بودن داشتن ' +
    'نام عهده منظور جمله آخر سرانجام دست صورت کاری مشغول تحصیل زمان هنگام دلیل علت مکان جا آنها انها برای').split(' '));
  const SYN = [['خطر', 'خطرناک', 'تهدید'], ['داغ', 'گرم'], ['موکول', 'تغییر', 'منتقل'], ['وسیله', 'وسیلهای'], ['زندگی', 'ساکن'], ['خواند', 'خواندن', 'تحصیل'], ['خرید', 'خریدن'], ['پزشک', 'دکتر'], ['ذوب', 'آب'], ['شروع', 'آغاز'], ['تعطیل', 'بسته']];
  const ANTI = [['افزایش', 'کاهش'], ['گرم', 'سرد'], ['موفق', 'ناموفق'], ['باز', 'تعطیل'], ['خوشحال', 'ناراحت'], ['زیاد', 'کم']];
  const has = (set, t) => set.has(t) || SYN.some(g => g.includes(t) && g.some(x => set.has(x)));
  const none = why => ({ text: 'پاسخ این پرسش در متن نیست و حدس نمی‌زنم.', note: why });
  const ok = (a, c) => a ? { text: `${a}\nشاهد: «${c.s}»` } : none('خانه‌ی خواسته‌شده پر نشد');
  const yn = (yes, c) => ok(yes ? 'بله' : 'خیر', c);

  /* فعل‌های سبک شرط لازم نیستند، فقط در امتیاز کمک می‌کنند */
  const LIGHT = /^(رفتن|کردن|دادن|بودن|شدن|توانستن|باشد|باشند|می\u200c?تواند)$/;
  /* واژه‌های پرمحتوای پرسش، با ریشه */
  function asked(qw) {
    const out = [];
    qw.forEach((w, i) => {
      const two = i && R.verbOf([qw[i - 1], w]);
      const v = R.verbOf([w]), t = two?.len === 2 ? two.lemma : v ? v.lemma : stem(w);
      if (two?.len === 2 && out.at(-1) === stem(qw[i - 1])) out.pop();
      if (!Q.has(t) && !Q.has(stem(w)) && !LIGHT.test(t)) out.push(t);
    });
    return out;
  }
  /* بندهای مرتبط به ترتیب امتیاز؛ نام‌های داخل پرسش وزن بیشتر دارند */
  function rank(doc, terms, verb) {
    const names = new Set([...doc.names].flatMap(x => x.split(' ')));
    return doc.clauses.map((c, i) => ({
      c, i,
      score: terms.reduce((a, t) => a + (has(c.terms, t) ? (names.has(t) ? 1.5 : 1) : 0), 0) + (terms.includes(c.subject[0]) ? .5 : 0) + (verb && c.verb?.lemma === verb ? .75 : 0),
      hit: terms.filter(t => has(c.terms, t))
    })).sort((a, b) => b.score - a.score || a.i - b.i);
  }

  const tail = (c, from) => c.w.slice(from, c.verb ? c.verb.start : c.w.length - 1);
  const COMP = /(\S+) از (\S+) (\S+?)\u200c?تر (?:است|بود)/;
  const SCALE = { 'بلند': 'بلند', 'قدبلند': 'بلند', 'کوتاه': '-بلند', 'بزرگ': 'سن', 'مسن': 'سن', 'کوچک': '-سن', 'جوان': '-سن', 'سریع': 'سرعت', 'بلندقد': 'بلند', 'کوتاهقد': '-بلند', 'تند': 'سرعت', 'کند': '-سرعت', 'سنگین': 'وزن', 'سبک': '-وزن', 'گران': 'قیمت', 'ارزان': '-قیمت' };
  const numberValue = w => {
    const unit = { یک: 1, دو: 2, سه: 3, چهار: 4, پنج: 5, شش: 6, هفت: 7, هشت: 8, نه: 9, ده: 10, یازده: 11, دوازده: 12, سیزده: 13, چهارده: 14, پانزده: 15, شانزده: 16, هفده: 17, هجده: 18, نوزده: 19, بیست: 20, سی: 30, چهل: 40, پنجاه: 50, شصت: 60, هفتاد: 70, هشتاد: 80, نود: 90, صد: 100, دویست: 200, سیصد: 300 };
    let total = 0, part = 0;
    for (const x of w) {
      if (x === 'و') continue;
      if (x === 'هزار' || x === 'میلیون') { total += (part || 1) * (x === 'هزار' ? 1e3 : 1e6); part = 0; }
      else part += unit[x] ?? +x.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
    }
    return total + part;
  };

  /* زیردستیار مقایسه: رابطه‌ها (با تعدی) و سن از «X سال دارد» */
  function compare(doc, q, qw) {
    const count = /(\S+?) (بیشتر|کمتر)(?:ی)? (?:دارد|دارند|است)/.exec(q) || /تعداد (\S+) .*?(بیشتر|کمتر)/.exec(q);
    if (count) {
      const noun = stem(count[1]), rows = [];
      for (const c of doc.clauses) for (let i = 1; i < c.w.length; i++) if (stem(c.w[i]) === noun && NUM.test(c.w[i - 1]) && c.subject.length) rows.push({ name: c.subject.join(' '), v: numberValue([c.w[i - 1]]), c });
      if (rows.length >= 2) {
        const sign = count[2] === 'بیشتر' ? 1 : -1;
        if (/آیا/.test(q)) {
          const at = r => { const k = r.name.split(' ').map(x => q.indexOf(x)); return Math.max(...k); };
          const said = rows.filter(r => at(r) >= 0).sort((a, b) => at(a) - at(b));
          return said.length === 2 ? yn((said[0].v - said[1].v) * sign > 0, said[0].c) : none('دو طرف مقایسه روشن نیست');
        }
        rows.sort((a, b) => (b.v - a.v) * sign);
        return rows[0].v === rows[1].v ? none('برابرند') : ok(rows[0].name, rows[0].c);
      }
    }
    const m = /(\S+?)\u200c?(تر|ترین)(?= |$|[؟?،])/.exec(q); if (!m) return null;
    let dim = SCALE[m[1].replace(/\u200c/g, '')] || m[1], flip = 1; if (dim[0] === '-') dim = dim.slice(1), flip = -1;
    const edges = [], age = new Map();
    for (const c of doc.clauses) {
      const r = COMP.exec(c.str);
      if (r) {
        let d = SCALE[r[3].replace(/\u200c/g, '')] || r[3], a = r[1], b = r[2];
        if (d[0] === '-') d = d.slice(1), [a, b] = [b, a];
        if (d === dim) edges.push({ a: stem(a), b: stem(b), c });
      }
      const y = /(?:^| )((?:\S+ )?\S+) سال (?:دارد|داشت|سن دارد)/.exec(c.str);
      if (dim === 'سن' && y && c.subject.length) {
        const n = y[1].split(' ').filter(x => NUM.test(x)); if (n.length) age.set(c.subject.join(' '), { v: numberValue(n), c });
      }
    }
    for (const [a, x] of age) for (const [b, z] of age) if (x.v > z.v) edges.push({ a, b, c: x.c });
    if (!edges.length) return none('رابطه‌ی مقایسه‌ای در متن نیست');
    const above = (x, y, seen = new Set()) => edges.some(e => e.a === x && (e.b === y || (!seen.has(e.b) && seen.add(e.b) && above(e.b, y, seen))));
    const gt = (x, y) => flip > 0 ? above(x, y) : above(y, x);
    const all = [...new Set(edges.flatMap(e => [e.a, e.b]))], said = qw.map(stem).filter(x => all.includes(x)), ev = edges[0].c;
    if (/آیا/.test(q) && said.length >= 2) return gt(said[0], said[1]) ? yn(true, ev) : gt(said[1], said[0]) ? yn(false, ev) : none('ترتیب این دو معلوم نیست');
    const pool = said.length >= 2 ? said : all;
    const best = pool.filter(x => pool.every(y => x === y || gt(x, y)));
    return best.length === 1 ? ok(best[0], edges.find(e => e.a === best[0] || e.b === best[0]).c) : none('ترتیب کامل معلوم نیست');
  }

  /* زیردستیار ترتیب رویداد: «بعد از / قبل از X چه کرد» */
  function order(doc, q, terms) {
    const m = /(بعد|پس|قبل|پیش) از (.+?) (چه |(?:به )?کجا )/.exec(q); if (!m) return null;
    const anchor = asked(words(m[2])); if (!anchor.length) return null;
    const after = /بعد|پس/.test(m[1]);
    const subj = terms.filter(t => !anchor.includes(t));
    const who = subj.filter(t => doc.names.size && [...doc.names].some(n => n.split(' ').includes(t)));
    const list = doc.clauses.filter(c => !who.length || who.some(t => c.terms.has(t) || c.subject.includes(t)) || /^(سپس|بعد|پس|ابتدا|در) /.test(c.str) || c.phrase === '');
    const k = list.findIndex(c => anchor.every(t => has(c.terms, t) && !new RegExp(`(بعد|قبل|پیش|پس) از [^ ]*${t}`).test(c.str)));
    const c = k < 0 ? null : list[k + (after ? 1 : -1)];
    if (!c) return none('رویداد پیش یا پس از آن نیامده');
    if (/کجا/.test(m[3])) return ok(/(?:^| )(?:به|در) (?!سال |نتیجه )(.+?)(?= (?:رفت|رفتند|رسید|رسیدند)|$)/.exec(c.str)?.[1], c);
    let w = c.w.slice();
    if (/^(سپس|بعد|پس|ابتدا)$/.test(w[0])) w = w[1] === 'از' ? w.slice(3) : w.slice(1);
    if (c.phrase && w.join(' ').startsWith(c.phrase)) w = w.slice(c.phrase.split(' ').length);
    return ok(w.join(' '), c);
  }

  function topic(doc) {
    const w = words(doc.sents[0]), out = [];
    for (const x of w) { if (/^(یکی|یک|از|در|به|است|هست|که|را|امروزه)$/.test(x)) { if (out.length) break; continue; } out.push(x); if (out.length === 4) break; }
    const freq = new Map();
    for (const c of doc.clauses) for (const x of new Set(c.w.map(stem))) if (x.length > 1 && !Q.has(x) && !PREP.has(x) && !NUM.test(x) && !R.verbOf([x]) && !/^(اما|زیرا|چون|هر|نیز|اکنون|دلیل)$/.test(x)) freq.set(x, (freq.get(x) || 0) + 1);
    const kw = [...freq].filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
    return ok(out.join(' ') + (kw.length ? ` (واژه‌های پرتکرار: ${kw.join('، ')})` : ''), { s: doc.sents[0] });
  }

  /* زیردستیار علت: همه‌ی جفت‌های «علت ← معلول» متن، و انتخاب نزدیک‌ترین معلول به پرسش */
  function why(doc, terms) {
    const pairs = [];
    doc.clauses.forEach((c, i) => {
      const add = (cause, effect, ev) => cause && pairs.push({ cause, effect, ev, i });
      const inline = /(?:^| )(?:زیرا|چون|چراکه|چرا که) (.+)/.exec(c.s);
      if (inline) add(inline[1], c.s.slice(0, inline.index) || doc.clauses[i - 1]?.s || '', c);
      const head = /^(?:دلیل|علت) ([^،]+)[،:] *(.+?)(?: (?:است|بود))?$/.exec(c.s);
      if (head) add(head[2], head[1] + ' ' + (doc.sents[c.n - 1] || ''), c);
      const because = /(?:به دلیل|به علت|به خاطر|بخاطر) ([^،]+)/.exec(c.s);
      if (because) add(because[1], c.s.replace(because[0], ''), c);
      if (i && /^(بنابراین|در نتیجه|از این رو|به همین دلیل)/.test(c.str)) add(doc.clauses[i - 1].str, c.str, c);
    });
    const score = p => { const set = new Set(words(p.effect).flatMap(x => [stem(x), R.verbOf([x])?.lemma])); return terms.filter(t => has(set, t)).length; };
    const best = pairs.map(p => ({ ...p, n: score(p) })).sort((a, b) => b.n - a.n)[0];
    return best && best.n ? ok(best.cause, best.ev) : none('علت صریحی برای این پرسش نیامده');
  }

  function yesno(doc, q, terms, ranked) {
    const qw = words(q), qv = R.verbOf(qw);
    const qneg = qv ? qv.neg : /(نیست|نبود)/.test(q);
    let flip = false;
    const known = new Set(doc.clauses.flatMap(c => [...c.terms]));
    const t = terms.map(x => {
      if (has(known, x)) return x;
      const pair = ANTI.find(p => p.includes(x)), other = pair?.find(y => y !== x && known.has(y));
      if (other) { flip = !flip; return other; }
      return x;
    });
    /* «با هواپیما؟» وقتی متن برای همان کار «با قطار» گفته */
    const means = /(?:^| )با (\S+)/.exec(q)?.[1];
    if (means && !has(known, stem(means))) {
      const c = doc.clauses.find(c => /(^| )با \S+ (رفت|رفتند|آمد|آمدند|برگشت|برگشتند)( |$)/.test(c.str));
      if (c) return yn(false, c);
    }
    if (t.some(x => !has(known, x))) return none('واژه‌ای از پرسش در متن نیست');
    const [best] = rank(doc, t, qv?.lemma);
    /* فعل پرسش در یک بند و بقیه‌ی واژه‌ها در جای دیگر متن */
    if (qv && !LIGHT.test(qv.lemma) && !/^(بودن|شدن|داشتن)$/.test(qv.lemma)) {
      const same = doc.clauses.filter(c => c.verb?.lemma === qv.lemma && t.filter(x => x !== qv.lemma && has(c.terms, x)).length);
      if (same.length === 1) return yn((same[0].neg === qneg) !== flip, same[0]);
    }
    if (best && best.hit.length >= Math.max(2, t.length - 1) && /خطر|تهدید/.test(q + best.c.str) && t.some(x => /خطر/.test(x))) return yn(!best.c.neg, best.c);
    if (best && best.hit.length === t.length) return yn((best.c.neg === qneg) !== flip, best.c);
    /* نسبت دادن به دیگری: «رضا پرستار است؟» وقتی پرستار بودن از آن کس دیگر است */
    if (qw.at(-1).match(/^است/) && t.length >= 2) {
      const [who, ...what] = t;
      const mine = doc.clauses.find(c => c.cop && c.subject.includes(who));
      const theirs = doc.clauses.find(c => c.cop && !c.subject.includes(who) && what.every(x => c.terms.has(x)));
      if (mine && theirs) return yn(false, mine);
    }
    return none('گزاره‌ی کامل در متن نیست');
  }

  function answer(text, q) {
    const doc = R.read(text); q = R.norm(q).trim();
    const qw = words(q), terms = asked(qw);
    if (!doc.clauses.length) return none('متنی نیست');
    /* نام فقط وقتی متن صریحاً گفته باشد */
    if (/چه نام|نام(ش| او)? چیست|اسم(ش| او)? چیست|چه اسمی/.test(q)) {
      const c = doc.clauses.find(c => /(به نام|نامش|اسمش|نام او|اسم او) /.test(c.str) && terms.filter(t => t !== 'نام' && t !== 'اسم').every(t => has(c.terms, t)));
      return c ? ok(/(?:به نام|نامش|اسمش|نام او|اسم او) (\S+)/.exec(c.str)[1], c) : none('نام او نیامده');
    }
    /* «چه کسی X را از علی گرفت؟» وقتی متن گفته «علی X را به رضا داد» */
    const got = /(?:چه کسی|کی) (?:(\S+) را )?از (\S+) (?:(\S+) (?:را )?)?(گرفت|دریافت کرد|تحویل گرفت|خرید)/.exec(q);
    if (got) {
      const thing = stem(got[1] || got[3] || ''), giver = stem(got[2]), verb = got[4] === 'خرید' ? 'فروختن' : 'دادن';
      const found = doc.clauses.filter(c => c.subject.includes(giver) && c.verb?.lemma === verb && !c.neg && c.w.includes('به') && (!thing || c.w.some(w => stem(w).startsWith(thing))));
      const to = found.length === 1 && found[0].w[found[0].w.indexOf('به') + 1];
      if (to) return ok(to, found[0]);
    }
    /* «او» در جمله‌ی نقل‌شده: اگر پیش از آن دو نامزد باشد، حدس زده نمی‌شود */
    const quoted = /«([^»]{8,})»/.exec(q);
    if (quoted && /«(او|وی)»|به چه کسی|کیست/.test(q)) {
      const k = doc.clauses.findIndex(c => c.s.includes(quoted[1].replace(/[.]$/, '')));
      const before = k > 0 ? doc.clauses.filter(c => c.n === doc.clauses[k].n - 1) : [];
      const who = [...new Set(before.map(c => c.subject.join(' ')).filter(Boolean))];
      return who.length === 1 ? ok(who[0], doc.clauses[k]) : none('مرجع ضمیر یکتا نیست');
    }
    if (/موضوع|درباره\u200c?ی? چیست|ایده\u200c?ی? اصلی/.test(q)) return topic(doc);
    if (/منظور از .?(آنها|آن\u200cها|آنان|ایشان)/.test(q)) {
      const c = doc.clauses.find(c => c.subject.length && /(ان|ها)(\s|$)/.test(c.phrase));
      return c ? ok(c.phrase, c) : none('مرجع جمع روشن نیست');
    }
    const cmp = /(تر|ترین|بیشتر|بیشتری|کمتر|کمتری)(?= |$|[؟?،])/.test(q) && !/چرا/.test(q) && compare(doc, q, qw); if (cmp) return cmp;
    const seq = order(doc, q, terms); if (seq) return seq;
    const ranked = rank(doc, terms, R.verbOf(qw)?.lemma);
    if (/(^| )آیا /.test(q)) return yesno(doc, q, terms, ranked);

    if (/چرا|به چه (دلیل|علت)|علت .* چی|دلیل .* چی/.test(q)) return why(doc, terms);

    /* بیشترِ واژه‌های محتوایی پرسش باید جایی در متن باشند */
    const missing = terms.filter(t => !doc.clauses.some(c => has(c.terms, t)));
    if (!terms.length || missing.length > Math.floor(terms.length / 3)) return none('واژه‌ای از پرسش در متن نیست: ' + missing.join('، '));
    const best = ranked[0];
    if (!best || best.score === 0) return none('بند مرتبطی نیست');
    const near = ranked.filter(r => r.score === best.score);
    const around = [...near, ...ranked.filter(r => r.score >= 1), ...ranked.filter(r => r.i === best.i + 1)];
    const first = f => { for (const r of around) { const a = f(r.c, r); if (a) return ok(a, r.c); } return null; };
    /* بندهای مربوط به فاعلِ پرسیده‌شده، برای خانه‌هایی که در بند دیگری‌اند */
    const about = doc.clauses.filter(c => terms.some(t => c.subject.includes(t)) || best.c === c);
    const inAbout = f => { for (const c of [best.c, ...about]) { const a = f(c); if (a) return ok(a, c); } return null; };

    const prep = /(از|به|با|برای) (?:چه کسی|کی)(?= )/.exec(q);
    if (prep) return first(c => {
      const i = c.w.indexOf(prep[1]); if (i < 0 || !c.w[i + 1]) return '';
      return KIN.has(stem(c.w[i + 1])) ? stem(c.w[i + 1]) : c.w[i + 1];
    }) || none('گیرنده نیامده');

    if (/عهده|مسئولیت/.test(q)) return first(c => /(?:بر عهده\u200c?ی?|به عهده\u200c?ی?|مسئولیت[^،]*? با) (.+?)(?: (?:بود|است))?$/.exec(c.str)?.[1]) || none('مسئول نیامده');
    if (/ساعت چند|چه ساعتی/.test(q)) return inAbout(c => /ساعت (\S+(?: و نیم)?(?: (?:صبح|ظهر|عصر|شب|بعدازظهر))?)/.exec(c.str)?.[1]) || none('ساعتی نیامده');
    if (/از کجا|از چه (?:جایی|شهری)/.test(q)) return first(c => /(?:^| )از (.+?)(?= (?:پرتاب|حرکت|آمد|آمدند|خرید|رفت|رسید|برگشت)|$)/.exec(c.str)?.[1]) || none('مبدأ نیامده');
    const which = /کدام (\S+)/.exec(q)?.[1];
    if (which && !/^(سال|روز|شهر)/.test(which)) return first(c => {
      const k = c.w.findIndex(x => stem(x) === stem(which)); if (k < 0) return '';
      const out = [c.w[k]];
      for (let j = k + 1; j < c.w.length && out.length < 4 && !PREP.has(c.w[j]) && !/^(را|و)$/.test(c.w[j]) && !R.verbOf([c.w[j]]) && !R.COPULA.test(c.w[j]); j++) out.push(c.w[j]);
      return out.length > 1 ? out.join(' ') : '';
    }) || none('نامی برای آن نیامده');
    if (/چه کسی|چه کسانی|(^| )کیست|(^| )کی (است|بود)/.test(q)) {
      /* نهادی که خودِ پرسش نام برده، جواب «چه کسی» نیست */
      const c = near.concat(ranked).find(r => r.score && r.c.subject.length && !r.c.subject.some(x => terms.includes(x)))?.c || best.c;
      const said = c.phrase && words(c.phrase).filter(x => x !== 'و').map(stem).join(' ') === c.subject.join(' ');
      return ok(said ? c.phrase : c.subject.join(c.pair ? ' و ' : ' '), c);
    }
    let m;
    if (/چند |چقدر|چه تعداد|چه مقدار/.test(q)) {
      const noun = /(?:چند|چه تعداد) (\S+)/.exec(q)?.[1], want = noun && stem(noun);
      return inAbout(c => {
        for (let i = 0; i < c.w.length; i++) {
          if (!NUM.test(c.w[i])) continue;
          let j = i; while (NUM.test(c.w[j + 1] || '') || (c.w[j + 1] === 'و' && NUM.test(c.w[j + 2] || ''))) j++;
          if (!want || stem(c.w[j + 1] || '') === want) return c.w.slice(i, j + 1).join(' ') + (noun ? '' : ' ' + (c.w[j + 1] || ''));
          i = j;
        }
      }) || none('عددی برای آن نیامده');
    }
    if (/چه سالی|کدام سال/.test(q)) return inAbout(c => /(?:سال )([\d۰-۹]{3,4})/.exec(c.str)?.[1]) || none('سالی نیامده');
    /* قرارِ تغییرکرده: روزِ تازه ملاک است */
    const moved = /چه روزی|کدام روز/.test(q) && doc.clauses.find(c => /(موکول|منتقل|جابه\u200c?جا) (شد|شده)/.test(c.str));
    if (moved) { const d = /به (?:روز )?(شنبه|یک\u200c?شنبه|دوشنبه|سه\u200c?شنبه|چهارشنبه|پنج\u200c?شنبه|جمعه)/.exec(moved.str)?.[1]; if (d) return ok(d, moved); }
    if (/چه روزی|کدام روز/.test(q)) return inAbout(c => /(شنبه|یک\u200c?شنبه|دوشنبه|سه\u200c?شنبه|چهارشنبه|پنج\u200c?شنبه|جمعه)/.exec(c.str)?.[1]) || none('روزی نیامده');
    if (/چه زمانی|چه وقت|چه موقع|(^| )کی /.test(q)) return first(c => /(سال [\d۰-۹]{3,4}|هر \S+|دیروز|امروز|فردا|صبح|ظهر|عصر|شب|تابستان|زمستان|بهار|پاییز|(?:شنبه|جمعه)|[\d۰-۹]{4})/.exec(c.str)?.[1]) || none('زمانی نیامده');
    if (/رنگ/.test(q)) return inAbout(c => /(?:^| )(آبی|قرمز|سبز|زرد|سفید|سیاه|مشکی|صورتی|نارنجی|بنفش|قهوه\u200cای|خاکستری)(?= |$)/.exec(c.str)?.[1]) || none('رنگی نیامده');
    if (/وسیله|(^| )با چه |چگونه|چطور/.test(q)) return first(c => /(?:^| )با (\S+)/.exec(c.str)?.[1]) || none('وسیله نیامده');
    if (/کجا|چه جایی|چه شهری|کدام شهر/.test(q)) return first(c => {
      for (let i = 0; i < c.w.length; i++) {
        if (!/^(در|به)$/.test(c.w[i]) || /^(سال|نتیجه)$/.test(c.w[i + 1])) continue;
        const out = [];
        for (let j = i + 1; j < (c.verb ? c.verb.start : c.w.length) && !PREP.has(c.w[j]) && c.w[j] !== 'و'; j++) {
          if (out.length && terms.includes(stem(c.w[j]))) break;
          out.push(c.w[j]);
        }
        while (out.length > 1 && /^(زندگی|کار|درس|تحصیل)$/.test(out.at(-1))) out.pop();
        if (out[0] === 'آنجا') continue;
        if (out.length) return out.join(' ');
      }
    }) || none('مکانی نیامده');
    if (/شغل|چه\u200c?کاره|چه کاره/.test(q)) {
      const who = terms[0];
      const c = doc.clauses.find(c => c.cop && !c.neg && c.subject.includes(who) && (terms.length < 2 || terms.every(t => c.subject.includes(t))));
      return c ? ok(c.w.slice(c.at + c.phrase.split(' ').length, -1).join(' '), c) : none('شغلی برای او نیامده');
    }
    /* «چه X …؟»: واژه‌ی پیش از فعل که در پرسش نیست */
    if (/چه |چیست|چی /.test(q)) return first(c => tail(c, c.at + (c.phrase ? c.phrase.split(' ').length : 0)).filter(x => !PREP.has(x) && !terms.includes(stem(x)) && !/^(هر|هم|نیز|خیلی|را)$/.test(x)).join(' ')) || none('چیزی پیدا نشد');
    return none('نوع پرسش شناخته نشد');
  }

  const S = node ? require('./fa-syntax.js') : root.FaSyntax, C = node ? require('./fa-calc.js') : root.FaCalc;
  function solve(q) {
    const m = /^\s*(?:پاراگراف|متن)\s*:\s*([\s\S]+?)(?:(?:^|\s)(?:پرسش|سؤال|سوال)\s*:\s*([\s\S]+))?$/.exec(q);
    if (!m) return null;
    let r;
    let agent = 'فهم متن';
    if (m[2]) {
      const ask = m[2].trim();
      if ((r = S?.answer(m[1], R.norm(ask)))) agent = 'صرف و نحو';
      else if ((r = C?.answer(m[1], ask))) agent = 'ریاضی و منطق';
      else r = answer(m[1], ask);
    }
    else if (!/^\s*پاراگراف/.test(q)) return null;
    else {
      const doc = R.read(m[1]);
      r = { text: `${fa(doc.sents.length)} جمله\n` + doc.sents.map((s, i) => `${fa(i + 1)}. ${s} ← درباره‌ی: ${doc.clauses.find(c => c.n === i)?.subject.join(' ') || '—'}`).join('\n') };
    }
    const { note, ...out } = r;
    return { ...out, src: 'دستیار پاراگراف', steps: ['خواننده: جمله، بند، فاعل و مرجع ضمیر', 'سردستیار: سپردن به زیردستیار «' + agent + '»', note ? 'داور: ' + note : 'داور: پاسخ با شاهد از متن'] };
  }
  const api = { solve, sentences: R.sentences, answer };
  if (node) module.exports = api; else root.FaPara = api;
})(typeof window !== 'undefined' ? window : globalThis);

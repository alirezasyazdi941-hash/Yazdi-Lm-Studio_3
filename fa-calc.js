/* زیردستیار «ریاضی و منطق» روی متن: مقدارها و رویدادها، سپس قیاس و شرطی.
   فقط الگوهای صریح؛ اگر جمله‌ای دارای عدد فهمیده نشود، محاسبه انجام نمی‌شود. */
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const R = node ? require('./para-read.js') : root.ParaRead;
  const V = () => node ? require('./fa-verb.js') : root.FaVerb;
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]).replace('.', '٫');
  const bare = w => w.replace(/\u200c/g, '');
  const UNIT = { یک: 1, دو: 2, سه: 3, چهار: 4, پنج: 5, شش: 6, هفت: 7, هشت: 8, نه: 9, ده: 10, بیست: 20, سی: 30, چهل: 40, پنجاه: 50, صد: 100 };
  const num = w => /^[\d۰-۹]+$/.test(w) ? +w.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)) : Object.hasOwn(UNIT, w) ? UNIT[w] : null;
  const noun = w => bare(w || '').replace(/(هایی|های|ها)$/, '');
  const N = '([\\d۰-۹]+|یک|دو|سه|چهار|پنج|شش|هفت|هشت|نه|ده|بیست|سی|چهل|پنجاه|صد)';

  function quantities(sents) {
    const have = new Map(), events = [], boxes = [], per = [], notes = [];
    let owner = '', unread = 0;
    const put = (who, what, v) => have.set(who + '|' + what, v);
    const get = (who, what) => have.get(who + '|' + what);
    for (const s of sents) {
      let m;
      if ((m = new RegExp(`^در هر (\\S+) ${N} (\\S+)`).exec(s))) { per.push({ box: noun(m[1]), v: num(m[2]), what: noun(m[3]) }); continue; }
      if ((m = new RegExp(`^(\\S+) ${N} (\\S+) (بیشتر|کمتر) از (\\S+) (?:دارد|داشت)`).exec(s)) && get(m[5], noun(m[3])) != null) {
        put(owner = m[1], noun(m[3]), get(m[5], noun(m[3])) + (m[4] === 'بیشتر' ? 1 : -1) * num(m[2])); notes.push(`${m[1]} = ${m[5]} ${m[4] === 'بیشتر' ? '+' : '−'} ${m[2]}`); continue;
      }
      if ((m = /^(\S+) (نصف|دو برابر|سه برابر) (\S+) (\S+) (?:دارد|داشت)/.exec(s)) && get(m[3], noun(m[4])) != null) {
        put(owner = m[1], noun(m[4]), get(m[3], noun(m[4])) * { نصف: .5, 'دو برابر': 2, 'سه برابر': 3 }[m[2]]); notes.push(`${m[1]} = ${m[2]}ِ ${m[3]}`); continue;
      }
      if ((m = new RegExp(`^(\\S+) ${N} (\\S+) (?:دارد|داشت)$`).exec(s))) {
        const who = /^(او|وی)$/.test(m[1]) ? owner : m[1]; put(owner = who, noun(m[3]), num(m[2])); continue;
      }
      if ((m = new RegExp(`^(?:(?:سپس|بعد|بعدا|بعدش|آنگاه|پس از آن) )?(?:(\\S+) )??${N}(?: تا)? (\\S+)(?: دیگر)?(?: را)?(?: (به|از|برای) ([^\\d۰-۹]+?))? (فروخت|خورد|داد|گم کرد|خرید|گرفت|پیدا کرد)$`).exec(s))) {
        const who = !m[1] || /^(او|وی)$/.test(m[1]) ? owner : m[1], what = noun(m[3]), sign = /خرید|گرفت|پیدا/.test(m[6]) ? 1 : -1;
        events.push({ who, what, v: num(m[2]) * sign });
        /* اگر طرفِ دیگر هم موجودی دارد، به همان اندازه جابه‌جا می‌شود */
        const other = m[5] && m[5].split(' ').at(-1);
        if (other && other !== who && get(other, what) != null) events.push({ who: other, what, v: -num(m[2]) * sign });
        continue;
      }
      if (R.words(s).some(w => num(w) != null)) unread++;
    }
    for (const p of per) for (const [k, v] of [...have]) {
      const [who, what] = k.split('|');
      if (what === p.box) { put(who, p.what, (get(who, p.what) || 0) + v * p.v); notes.push(`${fa(v)} × ${fa(p.v)} = ${fa(v * p.v)}`); }
    }
    for (const e of events) {
      const cur = get(e.who, e.what); if (cur == null) { unread++; continue; }
      put(e.who, e.what, cur + e.v); notes.push(`${fa(cur)} ${e.v < 0 ? '−' : '+'} ${fa(Math.abs(e.v))} = ${fa(cur + e.v)}`);
    }
    return { have, notes, unread };
  }

  function math(sents, q) {
    const qn = q.replace(/[؟?]/g, '');
    if (!/چند|چقدر|مجموع|جمع|زوج|فرد|اختلاف|می\u200c?ماند/.test(qn)) return null;
    const { have, notes, unread } = quantities(sents);
    if (!have.size) return null;
    const qw = R.words(qn).map(noun);
    const whats = [...new Set([...have.keys()].map(k => k.split('|')[1]))].filter(w => qw.includes(w));
    if (whats.length !== 1) return null;
    if (unread) return { text: 'بخشی از عددهای متن را نفهمیدم، پس محاسبه نمی‌کنم.', note: 'جمله‌ی عددیِ ناخوانده' };
    const what = whats[0], rows = [...have].filter(([k]) => k.endsWith('|' + what)).map(([k, v]) => ({ who: k.split('|')[0], v }));
    const said = rows.filter(r => qw.includes(r.who) || qw.includes('و' + r.who) || new RegExp(`(^| |،)${r.who}(?= |،|$)`).test(qn));
    const pool = said.length ? said : rows;
    const done = (a, how) => ({ text: `${a}\nمحاسبه: ${[...notes, how].filter(Boolean).join(' ؛ ')}`, note: 'محاسبه از داده‌های متن' });
    const sum = pool.reduce((a, r) => a + r.v, 0), plus = pool.length > 1 ? pool.map(r => fa(r.v)).join(' + ') + ' = ' + fa(sum) : '';
    if (/اختلاف|چند \S+ (بیشتر|کمتر)/.test(qn)) return pool.length === 2 ? done(fa(Math.abs(pool[0].v - pool[1].v)), '') : null;
    if (/زوج|فرد/.test(qn)) {
      if (!Number.isInteger(sum)) return done('خیر؛ عدد صحیح نیست', plus);
      const even = sum % 2 === 0, askEven = /زوج/.test(qn);
      return /آیا/.test(qn) ? done(even === askEven ? 'بله' : 'خیر', plus) : done(even ? 'زوج' : 'فرد', plus);
    }
    if (/مجموع|جمع|روی هم|در کل/.test(qn) || pool.length === 1) return done(fa(sum), plus);
    return null;
  }

  /* زیردستیار حساب‌وکتاب: موجودی، خرید و باقی پول، گروه‌بندی، نسبت سنی */
  const digits = s => s.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/(\d)[٬,](?=\d{3})/g, '$1')
    .replace(/(^| )(یک|دو|سه|چهار|پنج|شش|هفت|هشت|نه|ده)(?= (سال|برابر|هزار) )/g, (x, a, w) => a + UNIT[w]);
  const FRACTION = { 'نصف': .5, 'نیمی': .5, 'یکسوم': 1 / 3, 'یکچهارم': .25, 'دوسوم': 2 / 3, 'سهچهارم': .75, 'یکپنجم': .2 };
  const out = (v, how) => ({ text: `${fa(+v.toFixed(2))}\nمحاسبه: ${how}`, note: 'محاسبه از داده‌های متن' });

  function stock(all, q) {
    let cur = null, unit = '', capacity = null; const how = []; let moves = 0;
    for (const s of all) {
      let m;
      if ((m = /(\d+) (\S+) گنجایش/.exec(s))) { capacity = +m[1]; unit = m[2]; continue; }
      if (capacity != null && cur == null && /پر (بود|شد)/.test(s)) { cur = capacity; how.push(fa(cur)); continue; }
      const down = /(فروخته شد|فروخت|مصرف (شد|کرد|کردند)|خارج شد|برداشته شد|خورده شد|کم شد)/.test(s), up = /(رسید|رسیدند|افزوده شد|اضافه شد|اضافه کرد|وارد شد|آورد|آوردند)/.test(s);
      const part = Object.keys(FRACTION).find(k => bare(s).includes(k));
      if (part && cur != null && down) { const d = cur * FRACTION[part]; how.push(`− ${fa(+d.toFixed(2))}`); cur -= d; moves++; continue; }
      m = /(\d+) (\S+)/.exec(s);
      if (!m) continue;
      if (cur == null && /(داشت|دارد|بود)$/.test(s)) { cur = +m[1]; unit ||= m[2]; how.push(fa(cur)); continue; }
      if (cur != null && (down || up) && (!unit || bare(m[2]) === bare(unit))) { cur += (down ? -1 : 1) * +m[1]; how.push(`${down ? '−' : '+'} ${fa(+m[1])}`); moves++; continue; }
      return null;
    }
    return moves && q.includes(unit) && /اکنون|در پایان|باقی|مانده|می\u200c?ماند|حالا|سرانجام/.test(q) ? out(cur, `${how.join(' ')} = ${fa(+cur.toFixed(2))}`) : null;
  }
  function change(text, q) {
    const n = /(\d+) (\S+) خرید/.exec(text), price = /قیمت هر (\S+) (\d+)/.exec(text), paid = /اسکناس (\d+)|(\d+) (?:هزار )?تومان[^.]*? (?:داد|پرداخت)/.exec(text);
    if (!n || !price || bare(n[2]) !== bare(price[1])) return null;
    const cost = +n[1] * +price[2];
    if (paid && /پس گرفت|باقی|بقیه/.test(q)) { const p = +(paid[1] || paid[2]); return out(p - cost, `${fa(p)} − ${fa(+n[1])} × ${fa(+price[2])}`); }
    return /(پرداخت|هزینه|چقدر شد|مجموع|روی هم|چند \S+ تومان شد)/.test(q) ? out(cost, `${fa(+n[1])} × ${fa(+price[2])}`) : null;
  }
  function groups(text, q) {
    const total = /(\d+) (\S+?)(?: \S+)? (?:حضور داشتند|بودند|هستند)/.exec(text), size = /گروه\u200c?های (\d+) (?:نفره|تایی)/.exec(text), each = /هر گروه (\d+) (\S+)/.exec(text);
    if (!total || !size) return null;
    const g = +total[1] / +size[1]; if (!Number.isInteger(g)) return null;
    if (each && q.includes(each[2])) return out(g * +each[1], `${fa(+total[1])} ÷ ${fa(+size[1])} × ${fa(+each[1])}`);
    return /چند گروه/.test(q) ? out(g, `${fa(+total[1])} ÷ ${fa(+size[1])}`) : null;
  }
  function ages(all, q) {
    if (!/سال|سن/.test(q)) return null;
    const age = new Map(), how = []; let me = '';
    const key = s => bare(s).replace(/(شان|ش)$/, '');
    for (const s of all) {
      let m;
      if ((m = /^(\S+)(?: امسال)? (\d+) سال (?:دارد|داشت|سن دارد)/.exec(s))) { age.set(me = key(m[1]), +m[2]); how.push(`${key(m[1])} = ${fa(+m[2])}`); }
      else if ((m = /^(\S+) (\d+) سال از (\S+) (کوچکتر|بزرگتر)/.exec(bare(s).replace(/(کوچک|بزرگ) تر/g, '$1تر')))) {
        const base = /^(او|وی)$/.test(m[3]) ? age.get(me) : age.get(key(m[3])); if (base == null) return null;
        const v = base + (m[4] === 'بزرگتر' ? 1 : -1) * +m[2]; age.set(key(m[1]), v); how.push(`${key(m[1])} = ${fa(v)}`);
      } else if ((m = /^سن (\S+) (\d+|دو|سه|چهار|پنج) برابر سن (\S+)/.exec(s))) {
        const base = age.get(key(m[3])); if (base == null) return null;
        const v = base * (num(m[2])); age.set(key(m[1]), v); how.push(`${key(m[1])} = ${fa(num(m[2]))} × ${fa(base)}`);
      }
    }
    if (how.length < 2) return null;
    const who = [...age.keys()].filter(k => bare(q).includes(k));
    const first = R.words(bare(q)).map(key).find(w => age.has(w));
    return who.length && first ? out(age.get(first), how.join(' ؛ ')) : null;
  }

  /* کلیدِ گزاره: واژه‌ها با فعلِ صرف‌شده ← مصدر */
  function prop(s) {
    const w = R.words(s).filter(x => !/^(آیا|هم|نیز|پس|آن|گاه|آنگاه|امروز|دیروز|امشب|اکنون|الان|حالا|در)$/.test(x)).map(x => x.replace(/\u200c(اند|است)$/, ''));
    const v = R.verbOf(w), last = w.at(-1);
    const body = v ? w.slice(0, v.start) : /^(است|هستند|نیست|نیستند)$/.test(last) || w.length > 2 ? w.slice(0, -1) : w;
    const verb = v ? (/^(شدن|بودن|کردن)$/.test(v.lemma) ? '' : v.lemma) : /^(است|هستند|نیست|نیستند)$/.test(last) ? '' : last;
    return { terms: [...body.map(R.stem), verb].filter(Boolean), neg: v ? v.neg : /^ن/.test(last) };
  }
  const covers = (a, b) => a.terms.length && a.terms.every(t => b.terms.includes(t));
  const same = (a, b) => covers(a, b) && covers(b, a);

  function logic(sents, q) {
    const q0 = q, at = q.indexOf('آیا'); if (at < 0) return null;
    q = q.slice(at).replace(/^آیا .*?نتیجه گرفت که /, 'آیا ');
    const rules = [], facts = [], alls = [];
    for (const s of sents.map(x => x.replace(/^[^:]*: /, ''))) {
      let m;
      if ((m = /^اگر (.+?)[،,] (.+)$/.exec(s))) rules.push({ if: prop(m[1]), then: prop(m[2]), s });
      else if ((m = /^(?:همه\u200c?ی?|هر) (\S+) (.+)$/.exec(s))) alls.push({ cls: R.stem(m[1]).replace(/^پرندگان$/, 'پرنده').replace(/گان$/, 'ه'), pred: prop(m[2]), s });
      else facts.push({ ...prop(s), s });
    }
    const nones = sents.map(s => ({ s, m: /^هیچ (\S+) (\S+) نیست/.exec(s) })).filter(x => x.m);
    const askN = prop(q.replace(/[؟?]/g, ''));
    for (const x of nones) {
      const a = R.stem(x.m[1].replace(/\u200cای$/, '')), b = R.stem(x.m[2]);
      const member = facts.find(f => f.terms.length === 2 && !f.neg && askN.terms.includes(f.terms[0]) && (f.terms[1] === a || f.terms[1] === b));
      if (member && askN.terms.includes(member.terms[1] === a ? b : a)) return { text: `خیر\nاستدلال: ${x.s} ← ${member.s}`, note: 'استنتاج از مقدمه‌های متن' };
    }
    if (!rules.length && !alls.length) return null;
    const ask = prop(q.replace(/[؟?]/g, ''));
    const say = (yes, why) => ({ text: `${yes}\nاستدلال: ${why.join(' ← ')}`, note: 'استنتاج از مقدمه‌های متن' });
    for (const a of alls) {
      const member = facts.find(f => f.terms.length === 2 && f.terms[1] === a.cls && ask.terms.includes(f.terms[0]) && !f.neg);
      if (member && covers(a.pred, ask)) return say(a.pred.neg === ask.neg ? 'بله' : 'خیر', [a.s, member.s]);
    }
    for (const r of rules) {
      const fact = p => facts.find(f => same(p, f));
      if (covers(ask, r.then) || covers(r.then, ask)) {
        const f = fact(r.if);
        if (f && f.neg === r.if.neg) return say(r.then.neg === ask.neg ? 'بله' : 'خیر', [r.s, f.s]);
        if (f) return say('نمی‌توان نتیجه گرفت', [r.s, f.s, 'نفی مقدم چیزی درباره‌ی تالی نمی‌گوید']);
      }
      if (covers(ask, r.if) || covers(r.if, ask)) {
        const f = fact(r.then);
        if (f && f.neg !== r.then.neg) return say(r.if.neg !== ask.neg ? 'بله' : 'خیر', [r.s, f.s, 'رفع تالی']);
        if (f) return say(/می\u200c?توان/.test(q0) ? 'خیر؛ با قطعیت نمی‌توان' : 'نمی‌توان نتیجه گرفت', [r.s, f.s, 'از درستیِ تالی، مقدم نتیجه نمی‌شود']);
      }
    }
    return null;
  }

  function answer(text, q) {
    const sents = R.sentences(text); q = R.norm(q);
    const all = sents.map(digits), joined = all.join('. '), dq = digits(q);
    const counted = /چند|چقدر|مجموع/.test(q);
    const r = (counted && (change(joined, dq) || groups(joined, dq) || ages(all, dq) || stock(all, dq))) || math(sents, q) || logic(sents, q);
    if (r) return r;
    /* متن شرطی است و استنتاج ممکن نشد: بند شرط را نباید واقعیت گرفت */
    if (/آیا/.test(q) && sents.some(s => /(^| )اگر /.test(s))) return { text: 'از این مقدمه‌ها با اطمینان نتیجه نمی‌گیرم و حدس نمی‌زنم.', note: 'استنتاج ممکن نشد' };
    /* متنِ چندعددی و پرسش محاسباتی: برداشتن یکی از عددها جواب نیست */
    const numeric = all.filter(s => /\d|(^| )(یک|دو|سه|چهار|پنج|شش|هفت|هشت|نه|ده|نصف|برابر)[ \u200c]/.test(s) && /\d|برابر|نصف|چهارم/.test(s)).length;
    if (numeric >= 2 && /مجموع|روی هم|در کل|اکنون|در پایان|باقی|پس گرفت|می\u200c?ماند|چند برابر|اختلاف/.test(q)) return { text: 'این محاسبه را از روی متن با اطمینان نمی‌توانم انجام بدهم و حدس نمی‌زنم.', note: 'الگوی محاسبه شناخته نشد' };
    return null;
  }
  const api = { answer, quantities };
  if (node) module.exports = api; else root.FaCalc = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* زیردستیار «خواننده»: متن ← گزاره‌ها (فاعل، فعل، قطب، مرجع ضمیر، علت، ترتیب) */
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const V = () => node ? require('./fa-verb.js') : root.FaVerb;

  const norm = s => String(s).replace(/ي|ى/g, 'ی').replace(/ك/g, 'ک').replace(/[\u064B-\u065F]/g, '')
    .replace(/(^|\s)(ن?می)[ \t]+(?=\S)/g, '$1$2\u200c').replace(/ +(ها|های|تر|ترین)(?=$|[\s.،؟!])/g, '\u200c$1').replace(/هٔ/g, 'ه\u200cی');
  const sentences = t => norm(t).replace(/\s+/g, ' ').split(/(?<!(?:^| )(?:دکتر|مهندس|استاد|ص))(?:[!؟?؛]+|\.(?![\d۰-۹]))\s*/).map(x => x.trim()).filter(Boolean);
  const words = s => s.replace(/[،,:«»()!؟?.؛]/g, ' ').split(' ').filter(Boolean);

  const set = s => new Set(s.split(' '));
  const KIN = set('پدر مادر برادر خواهر دوست همسر پسر دختر معلم استاد مدیر');
  const PREP = set('از به با در برای بر تا بدون');
  const LEAD = set('دیروز امروز فردا صبح ظهر عصر شب سپس بعد پس بنابراین سرانجام اما ولی همچنین ابتدا اکنون امسال پارسال');
  const STOPSUBJ = set('یکی یک هر خیلی بسیار تا که را هم نیز هرگز همیشه دیگر بالا پایین');
  const NUM = /^([\d۰-۹]+|یک|دو|سه|چهار|پنج|شش|هفت|هشت|نه|ده|یازده|دوازده|سیزده|چهارده|پانزده|شانزده|هفده|هجده|نوزده|بیست|سی|چهل|پنجاه|شصت|هفتاد|هشتاد|نود|صد|دویست|سیصد|هزار|میلیون)$/;
  const ORD = /^(اول|دوم|سوم|چهارم|پنجم|نخست|آخر)$/;
  const TRANS = /^(خوردن|خریدن|خواندن|نوشتن|دیدن|کردن|ساختن|گرفتن|دادن|فروختن|پختن|شستن)$/;
  const COPULA = /^(است|هست|هستند|هستم|هستیم|بود|بودند|نیست|نیستند|نبود|نبودند)$/;

  /* ریشه‌ی واژه: بدون جمع، صفت برتر، اضافه و ضمیر پیوسته‌ی خویشاوندی */
  function stem(w) {
    let s = w.replace(/\u200c(ی|ای)$/, '').replace(/\u200c?(هایی|های|ها|ترین|تر)$/, '').replace(/\u200c(ام|ای|اش)$/, '');
    const kin = /^(.+?)(?:\u200c?)(ش|شان)$/.exec(s);
    if (kin && KIN.has(kin[1])) s = kin[1];
    if (/(ا|و)ی$/.test(s) && s.length > 3 && !/^(برای|جای|چای)$/.test(s)) s = s.slice(0, -1);
    s = s.replace(/\u200c/g, '');
    /* جمعِ «ان»: کارمندان، کشاورزان */
    const pl = /^(کارمند|کشاورز|دانشجو|دانشجوی|پژوهشگر|زنبور|بیمار|کودک|استاد|مدیر|آن|درخت)(?:ی)?ان$/.exec(s);
    if (pl && pl[1] !== 'آن') s = pl[1].replace(/دانشجوی/, 'دانشجو');
    return s;
  }
  /* آخرین فعل بند: طولانی‌ترین صیغه‌ای که در پایان باشد */
  function verbOf(w) {
    for (let end = w.length; end > 0; end--) {
      const v = V().find(w.slice(Math.max(0, end - 3), end));
      if (v) return { ...v, start: end - v.len, end };
    }
    return null;
  }

  function subjectPhrase(w) {
    let i = 0;
    for (;;) {
      if (w[i] === 'بعد' && w[i + 1] === 'از') i += 3;
      else if (w[i] === 'در' && w[i + 1] === 'نتیجه') i += 2;
      else if (w[i] === 'در' && w[i + 1] === 'سال') i += 3;
      else if (w[i] === 'هر') i += 2;
      else if (/^روز/.test(w[i]) && /شنبه|جمعه/.test(w[i + 1] || '')) i += 2;
      else if (LEAD.has(w[i])) i++;
      else break;
    }
    if (!w[i] || PREP.has(w[i]) || V().find([w[i]])) return { phrase: [], at: i };
    if (/^(این|آن|همین)$/.test(w[i]) && w[i + 1]) return { phrase: [w[i + 1]], at: i };
    const out = [w[i]];
    const more = () => {
      const last = out.at(-1), next = w[i + out.length];
      if (!next || PREP.has(next) || STOPSUBJ.has(next) || COPULA.test(next) || NUM.test(next) || LEAD.has(next) || V().find([next])) return false;
      if (next === 'و' && w[i + out.length + 1] && /^(است|هستند)?$/.test('')) return out.length === 1 && /^(هستند|می‌روند|کردند|رفتند|بودند)$/.test(w.at(-1));
      return KIN.has(stem(last)) || /\u200cی$|[او]ی$|ه\u200cی$/.test(last) || ORD.test(next) || (/^(شرکت|آقای|خانم|دکتر|گروه|سازمان|روستای)$/.test(last) && !/^(کوچک|بزرگ|تازه)$/.test(next)) || /^(سطح|گرمایش|آلودگی|انرژی|هوش|شبکه|تغییر)$/.test(last) || (/ها$/.test(last) && /ی$/.test(next));
    };
    while (out.length < 4 && more()) { if (w[i + out.length] === 'و') out.push('و', w[i + out.length + 1]); else out.push(w[i + out.length]); }
    return { phrase: out, at: i };
  }

  /* بندها: «ولی/اما»، «و» پیش از نهاد تازه یا پس از فعل */
  function split(s) {
    const out = [];
    for (const part of s.split(/،? (?=(?:ولی|اما|بنابراین) )|، (?=در نتیجه |در حالی که )/)) {
      const w = words(part); let from = 0;
      for (let i = 1; i < w.length - 1; i++) if (w[i] === 'و' && (COPULA.test(w[i - 1]) || V().find(w.slice(Math.max(0, i - 2), i)))) { out.push(w.slice(from, i)); from = i + 1; }
      out.push(w.slice(from));
    }
    return out.filter(x => x.length);
  }

  function read(text) {
    const sents = sentences(text), clauses = [], names = new Set();
    let last = [], person = [], group = [], place = '';
    sents.forEach((s, n) => split(s).forEach(raw => {
      const w = raw.slice();
      while (/^(ولی|اما|و)$/.test(w[0])) w.shift();
      if (w.slice(0, 3).join(' ') === 'در حالی که') w.splice(0, 3);
      const { phrase, at } = subjectPhrase(w);
      let subject = phrase.map(stem).filter(x => x !== 'و');
      const head = subject[0], first = (phrase[0] || '').replace(/\u200c/g, '');
      /* نهاد محذوف: «سپس صبحانه خورد» — واژه‌ی پیش از فعل مفعول است، نه نهاد */
      /* واژه‌ای که «را» دارد مفعول است */
      const object = phrase.length && last.length && w[at + phrase.length] === 'را';
      const dropped = object || (phrase.length === 1 && last.length && /^(سپس|بعد|پس|ابتدا|سرانجام)$/.test(w[0]) && TRANS.test(V().find(w.slice(at + 1))?.lemma || ''));
      if (object) subject = last;
      else if (/^(او|وی)$/.test(first)) subject = person.length ? person : last;
      else if (/^(آنها|انها|ایشان)$/.test(first)) subject = group.length ? group : last;
      else if (dropped) subject = last;
      else if (phrase.length && KIN.has(head) && /ش(ان)?$/.test(phrase[0])) subject = [...new Set([...subject, ...last.slice(0, 1)])];
      else if (!phrase.length) subject = last;
      if (phrase.includes('و')) group = subject;
      const prev = last;
      if (subject.length) {
        last = subject;
        /* مرجع «او» تنها نام یا خویشاوند است */
        if (subject.length === 1 && (/(است|کرد|خورد|دارد|رفت|خرید|می‌کند|می‌رود)$/.test(w.join(' ')))) { if (!person.length || !/^(پدر|مادر)$/.test(subject[0])) person = subject; }
      }
      const v = verbOf(w), str = w.join(' ');
      const cop = COPULA.test(w.at(-1));
      const c = {
        n, s, w, str, subject, phrase: dropped ? '' : phrase.join(' '), at, pair: phrase.includes('و') || (subject === group && group.length > 1), verb: v, cop,
        neg: v ? v.neg : /(^| )(نیست|نیستند|نبود|نبودند)( |$)/.test(str),
        terms: new Set()
      };
      w.forEach((x, i) => {
        c.terms.add(stem(x));
        /* ضمیر در هر جای بند به مرجعش وصل می‌شود */
        if (/^(او|وی)$/.test(x)) person.forEach(y => c.terms.add(y));
        if (x.replace(/\u200c/g, '') === 'آنها') group.forEach(y => c.terms.add(y));
        const two = i && V().find([w[i - 1], x]), f = two?.len === 2 ? two : V().find([x]);
        if (f) c.terms.add(f.lemma);
      });
      subject.forEach(x => c.terms.add(x));
      if (/(^| )آنجا( |$)/.test(str) && (place || prev[0])) c.terms.add(place || prev[0]);
      const pl = /(?:^| )(?:در|به) (?!سال |نتیجه )(\S+)/.exec(str); if (pl) place = stem(pl[1]);
      if (subject.length) names.add(subject.join(' '));
      clauses.push(c);
    }));
    return { sents, clauses, names };
  }

  const api = { read, norm, sentences, words, stem, verbOf, NUM, COPULA, PREP, KIN };
  if (node) module.exports = api; else root.ParaRead = api;
})(typeof window !== 'undefined' ? window : globalThis);

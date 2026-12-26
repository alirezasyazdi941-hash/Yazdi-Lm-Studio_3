global.window = global; require('./chunks.js'); global.FaToken = require('./fa-token.js'); global.FaTokenizer = require('./tokenizer.js');
const K = global.FaToken, G = require('./grammar.js');
const tk = s => K.tokenize(s), tx = s => tk(s).map(t => t.text), one = (s, w) => tx(s).includes(w);
const P = 'سارا در سال ۱۳۹۸ به شیراز رفت. او در دانشگاه شیراز پزشکی خواند. سارا پنج کتاب خرید زیرا امتحان سختی داشت. برادرش علی مهندس است و در تبریز زندگی می‌کند. علی هرگز به اصفهان نرفته است.';
const ask = (q, re) => { const r = G.solve(`پاراگراف: ${P}\nپرسش: ${q}`)?.text || ''; return re.test(r.split('\n')[0]) || r.split('\n')[0]; };
const T = [
  () => tk('میز و میدان بزرگ است').filter(t => t.pos === 'فعل').length === 0,
  () => one('نشانی https://example.com/a.php است', 'https://example.com/a.php') && one('ایمیل ali@test.ir', 'ali@test.ir'),
  () => one('تاریخ ۱۴۰۵/۱۰/۰۶ ساعت ۱۴:۳۰', '۱۴۰۵/۱۰/۰۶') && one('ساعت ۱۴:۳۰', '۱۴:۳۰'),
  () => one('مدل GPT-4 و Python3', 'GPT-4') && one('مدل Python3', 'Python3'),
  () => { const t = tk('کتابم را دیدی')[0]; return t.lemma === 'کتاب' || t.lemma; },
  () => one('من می روم', 'می‌روم') || one('من می روم', 'میروم') || tx('من می روم').join('|'),
  () => one('آنها آمدند', 'آنها') || tx('آنها آمدند').join('|'),
  () => { const t = tk('نخواهم رفت').filter(t => t.pos === 'فعل'); return (t.length === 1 && t[0].lemma === 'رفت') || JSON.stringify(t.map(x => [x.text, x.lemma])); },
  () => ask('سارا چه سالی به شیراز رفت؟', /۱۳۹۸/),
  () => ask('سارا چه رشته‌ای خواند؟', /پزشکی/),
  () => ask('سارا چند کتاب خرید؟', /پنج/),
  () => ask('چرا سارا کتاب خرید؟', /امتحان سختی داشت/),
  () => ask('علی کجا زندگی می‌کند؟', /تبریز/),
  () => ask('شغل علی چیست؟', /مهندس/),
  () => ask('آیا علی به اصفهان رفته است؟', /^خیر/),
  () => ask('آیا سارا به شیراز رفت؟', /^بله/),
  () => ask('چه کسی به شیراز رفت؟', /سارا/),
  () => ask('سارا کجا پزشکی خواند؟', /دانشگاه شیراز/),
  () => ask('قیمت ماشین سارا چقدر بود؟', /در متن نیست/),
  () => { const r = G.solve('پاراگراف: دکتر. رضایی نمره ۱۷.۵ داد. همه خوشحال شدند.')?.text || ''; return /۲ جمله/.test(r) || r.slice(0, 80); }
];
let ok = 0;
T.forEach((f, i) => { let r; try { r = f(); } catch (e) { r = e.message; } if (r === true) ok++; else console.log('FAIL', i + 1, String(r).slice(0, 90)); });
console.log(ok + '/20'); process.exitCode = ok === 20 ? 0 : 1;

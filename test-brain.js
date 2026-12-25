/* آزمون مغز، دستیار زبان و کنترل کیفیت */
const assert = require('assert'), fs = require('fs');
const Intent = require('./brain-intent.js'), Brain = require('./brain.js'), Lang = require('./expert-lang.js');
const Core = require('./expert-core.js'), Quality = require('./quality.js');

for (const f of ['lex-fa-syn.json', 'lex-fa-ant.json', 'lex-fa-en.json', 'lang-fa.json', 'lang-en.json']) assert.ok(fs.statSync(f).size < 200 * 1024, f + ' بزرگ‌تر از سقف است');

(async () => {
  const loaded = [];
  const load = Brain.packs(n => { loaded.push(n); return JSON.parse(fs.readFileSync(n, 'utf8')); });
  const brain = Brain.create();
  brain.register(Core.help(brain.experts, []));
  brain.register(Lang.create(load));
  brain.register(Core.math({ mathx: require('./mathx.js'), core: require('./engine.js') }));
  brain.register(Core.logic({ assistant: require('./assistant.js') }));
  const ask = q => brain.handle(Intent.analyze(q));

  // ریاضی و راهنما هیچ بستهٔ زبانی را بار نمی‌کنند
  assert.match((await ask('2+2*3')).text, /8/);
  assert.match((await ask('چه کارهایی بلدی ؟')).text, /زبان/);
  assert.deepStrictEqual(loaded, []);

  const cases = [
    ['سلام به انگلیسی', /hello/], ['معنی کتاب به انگلیسی چیست؟', /book/], ['meaning of water', /آب/], ['translate apple to persian', /سیب/],
    ['how do you say خانه in english', /house/], ['املای سپاسگذار', /سپاسگزار/], ['فرق a و an چیست', /an apple/], ['قاعده نیم فاصله', /می‌روم/],
    ['فرق much و many', /much water/], ['check: he go to school', /he goes to school/], ['check: i could of eat a apple', /I could have eat an apple/],
    ['هر انسان فانی است. سقراط انسان است. آیا سقراط فانی است؟', /بله/]
  ];
  for (const [q, re] of cases) { const r = await ask(q); assert.ok(r, q); assert.match(r.text, re, q); }
  for (const q of ['check: does he go to school', 'check: let she go']) assert.match((await ask(q)).text, /خطایی پیدا نکردم/, q);

  for (const [q, re] of [['مترادف رخسار', /چهره/], ['معنی رخسار چیست؟', /عارض/], ['متضاد دانا', /نادان/], ['مخالف شادی چیه', /غم/], ['هم معنی چهره', /رخسار/], ['کردگار یعنی چی', /آفریدگار/]])
    assert.match((await ask(q))?.text || '', re, q);
  assert.strictEqual(await ask('مترادف زغنبوتک'), null);

  // پرسش‌های دیگر به زنجیرهٔ قبلی سپرده می‌شوند
  for (const q of ['پایتخت ایران کجاست', 'درخت چیست', 'کد: پایتون لیست کار', 'وب: منطق فازی', 'معمولاً پرندگان پرواز می‌کنند. پنگوئن پرنده است. آیا پنگوئن پرواز می‌کند؟', 'یک داستان بگو'])
    assert.strictEqual(await ask(q), null, q);

  // خطای یک دستیار بقیه را از کار نمی‌اندازد
  console.warn = () => {};
  const two = Brain.create([
    { id: 'x', title: 'x', bid: () => 0.9, run: () => { throw Error('boom'); } },
    { id: 'y', title: 'y', bid: () => 0.8, run: () => ({ text: 'ok' }) }
  ]);
  assert.strictEqual((await two.handle(Intent.analyze('a'))).text, 'ok');

  const junk = 'x gbest − x i t 3 2 1 3 2 1 4 1 : 2 ذره 2 3 2 1 3 0 : 1 ذره\n— منبع: PSO.pdf';
  const good = 'هر چه کیفیت رشته جواب بالاتر باشد مقدار برازندگی جواب بیشتر است و احتمال مشارکت افزایش می‌یابد\n— منبع: GA.pdf';
  assert.strictEqual(Quality.filter({ text: junk }), null);
  assert.strictEqual(Quality.filter({ text: junk + '\n\n' + good }).text, good);
  console.log('brain: OK');
})();

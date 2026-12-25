/* آزمون حافظه‌ی کاری: ۱۰۰ پیام پیاپی، واقعیت‌ها، کش و پاک‌شدن */
const assert = require('assert'), S = require('./session-memory.js'), CM = require('./conversation-manager.js'), R = require('./reader.js');
const c = CM.create({});
const say = (q, a = 'جواب ' + q) => { c.addUser(q); c.addAssistant({ text: a }); };
say('اسم من علیرضا است'); say('رشته من کامپیوتر است'); say('الگوریتم ژنتیک چیست؟');
for (let i = 4; i <= 100; i++) say(`پرسش شماره ${i} درباره موضوع${i}`);
const ask = q => { c.getMessages().push({ me: 1, text: q }); const r = S.handle(q, c.getMessages()); c.getMessages().pop(); return r?.text; };
assert.strictEqual(S.episodes(c.getMessages()).length, 100);
assert.match(ask('اسم من چیست؟'), /علیرضا/);
assert.match(ask('رشته من چیست؟'), /کامپیوتر/);
assert.match(ask('پیام ۱ چه بود؟'), /علیرضا/);
assert.match(ask('پیام ۱۰۰ چه بود؟'), /موضوع100/);
assert.match(ask('سؤال قبلی ام چه بود؟'), /موضوع100/);
assert.match(ask('درباره ژنتیک چه گفتیم؟'), /پیام ۳/);
assert.match(ask('خلاصه گفتگو'), /۱۰۰ پیام[\s\S]*۵۰\) /);
assert.strictEqual(ask('الگوریتم ژنتیک چیست؟'), undefined);
c.reset();
assert.strictEqual(S.usage(c.getMessages()).turns, 0);
for (const q of ['خلاصه بده از فایل بالا', 'از فایل بالا خلاصه بده', 'یه خلاصه از این کتاب بده', 'خلاصه فایل قبلی را بگو']) assert.strictEqual(R.intent(q)?.kind, 'summary', q);
assert.strictEqual(R.intent('خلاصه گفتگو'), null);

(async () => {
  let t = 0, calls = 0, offline = false;
  const cache = S.createCache({ now: () => t, ttl: 100 });
  const run = S.cached(async () => { calls++; return offline ? { text: 'نشد: قطع', steps: [] } : { text: 'متن', links: [1], steps: [] }; }, cache);
  await run('وب: منطق'); await run('وب: منطق'); assert.strictEqual(calls, 1);
  t = 500; offline = true;
  assert.strictEqual((await run('وب: منطق')).text, 'متن'); assert.strictEqual(calls, 2);
  const small = S.createCache({ maxEntries: 2 }); small.set('a', 1); small.set('b', 2); small.get('a'); small.set('c', 3);
  assert.strictEqual(small.get('b'), null); assert.strictEqual(small.get('a'), 1);
  console.log('session: OK');
})();

/* آزمون لایهٔ گفتگو: نیت‌ها و کنترلر (بدون مرورگر) */
const assert = require('assert');
const I = require('./chat-intents.js');
const C = require('./chat-controller.js');

assert.deepStrictEqual(I.detect('سلام خوبی ؟'), ['howAreYou', 'hello']);
assert.match(I.reply('سلام خوبی ؟').text, /^سلام/);
for (const t of ['سلام!', 'درود جان', 'صبح بخیر', 'ممنونم', 'خداحافظ', 'تو کی هستی؟', 'hi']) assert.ok(I.reply(t), t);
for (const t of ['سلام، 2+2 چند است؟', 'خوبی آب چیست', 'سلامت روان چیست', 'و', '', '👍']) assert.strictEqual(I.reply(t), null, t);

(async () => {
  const shown = [], busy = [];
  const make = steps => C.create({
    steps,
    conversation: { addUser: text => ({ msg: { me: 1, text }, resolved: text, followed: false }), addAssistant: (r, x) => ({ ...r, ...x }) },
    view: { clearHero() {}, bubble: m => shown.push(m) },
    score: r => r, route: () => ({ ids: [] }), sources: async () => ({ sources: [], allSources: [] }),
    openArt() {}, hasAttachments: () => false, onBusy: v => busy.push(v)
  });

  // اولین گامِ جواب‌دهنده برنده است
  let ran = false;
  await make([() => null, () => ({ reply: { text: 'الف' }, finish: 'agent' }), () => { ran = true; }]).send(' پرسش ');
  assert.strictEqual(shown.at(-1).text, 'الف');
  assert.strictEqual(shown.at(-1).ask, 'پرسش');
  assert.strictEqual(ran, false);

  // خطای یک گام کادر پیام را قفل نمی‌کند
  console.error = () => {};
  const bad = make([() => { throw new Error('boom'); }]);
  await bad.send('x');
  assert.match(shown.at(-1).text, /boom/);
  assert.strictEqual(bad.isBusy(), false);
  assert.deepStrictEqual(busy.slice(-2), [true, false]);

  assert.strictEqual(await bad.send('   '), false);
  console.log('chat: OK');
})();

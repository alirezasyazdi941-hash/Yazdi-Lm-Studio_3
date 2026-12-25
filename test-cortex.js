const assert = require('assert'), fs = require('fs');
const R = require('./reader.js'), T = require('./router.js'), A = require('./anatomy.js'), C = require('./cortex.js'), F = require('./focus.js');
(async () => {
  for (const q of ['خلاصه بده از فایل بالا', 'خلاصه فایل اخر که ارسال شد را بده', 'خلاصه آخرین فایلی که فرستادم', 'یه خلاصه از همون pdf آخری بهم بده', 'خلاصه این جزوه رو میدی؟']) {
    assert.equal(R.intent(q)?.kind, 'summary', q);
    assert.equal(T.decompose(q).length, 0, q);
  }
  assert.equal(R.intent('نکات مهم فایل آخر را بگو').kind, 'points');
  assert.notEqual(R.intent('خلاصه گفتگو را بده')?.kind, 'summary');
  assert.notEqual(R.intent('خلاصه نویسی در فایل پایتون چطور است')?.kind, 'summary');

  const files = A.ORGANS.flatMap(o => o.files);
  assert.equal(new Set(files).size, files.length, 'هر فایل فقط یک اندام');
  for (const [, name] of fs.readFileSync('index.html', 'utf8').matchAll(/<script src="([\w-]+)\.js/g)) assert(files.includes(name), 'بدون اندام: ' + name);
  const sw = fs.readFileSync('sw.js', 'utf8');
  for (const name of files) { assert(fs.existsSync(name + '.js'), name); assert(sw.includes(`"${name}.js"`), 'sw: ' + name); }

  const fusion = () => { throw Error('x'); }, reasoning = () => ({ reply: { text: 'ok' }, finish: 'main' });
  const [anatomy, a, b] = C.wire([fusion, reasoning], () => {});
  const ctx = { raw: 'سلام' };
  assert.equal(await anatomy(ctx), null);
  assert.equal(await a(ctx), null);
  const out = await b(ctx);
  assert.equal(out.reply.text, 'ok');
  assert(out.reply.steps.at(-1).includes('ردشده'));
  await assert.rejects(C.wire([function web() { throw Error('net'); }])[1](ctx));
  assert((await anatomy({ raw: 'نقشه مغز' })).reply.text.includes('قلب'));

  const mem = {}, st = F.create({ getItem: k => mem[k], setItem: (k, v) => { mem[k] = v; }, removeItem: k => delete mem[k] });
  st.save({ name: 'a.txt', text: 'سلام' });
  assert.equal(st.load().name, 'a.txt');
  st.clear(); assert.equal(st.load(), null);
  console.log('cortex: OK');
})().catch(e => { console.error(e); process.exit(1); });

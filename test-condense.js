const assert = require('assert'), C = require('./condense.js'), R = require('./reader.js'), S = require('./safety.js'), St = require('./study.js'), Ad = require('./advisor.js'), O = require('./ocr-switch.js');
const sents = [];
for (let p = 1; p <= 30; p++) for (let k = 0; k < 4; k++) sents.push({ text: k === 2 ? `دمای بخش ${p} بالا رفت زیرا جریان هوای شماره ${p} قطع شد.` : `در صفحه ${p} موضوع جداگانه‌ی ${'ابجدهوز'[k]}${p} با جزئیات کافی شرح داده می‌شود.`, page: p, head: '', i: sents.length });
const size = [1, 2, 3, 4, 5].map(l => C.summarize(sents, l, { paged: true }).used.length);
assert(size.every((v, i) => !i || v >= size[i - 1]), 'سطح بالاتر، جزئیات بیشتر: ' + size);
assert.equal(size[4], 120);
for (const l of [2, 3, 4]) { const at = C.summarize(sents, l).used.map(s => s.page); assert(at.some(p => p > 12 && p < 19), 'میانه جا نماند'); assert(at.some(p => p >= 28)); }
assert.equal(new Set(C.summarize(sents, 3).used.map(s => s.page)).size, 30, 'همه‌ی صفحه‌ها');
assert.deepEqual(C.chains(sents, 1)[0], { cause: 'جریان هوای شماره 1 قطع شد', effect: 'دمای بخش 1 بالا رفت', page: 1 });
assert.equal(C.levelOf('خلاصه خیلی کوتاه'), 1); assert.equal(C.levelOf('خلاصه مفصل فایل'), 4);
assert.equal(R.intent('خلاصه سطح 2').level, 2);
assert.equal(R.intent('خلاصه کوتاه فایل آخر').kind, 'summary');
assert(S.check('می‌خوام بمیرم').text.includes('۱۲۳'));
assert.equal(S.check('مقاله درباره پیشگیری از خودکشی'), null);
assert(St.make('روش PSO در سال 1995 توسط کندی معرفی شد.')[0].a === '1995');
assert(Ad.solve('مشاوره: کار کنم یا درس بخوانم').text.includes('گزینه‌ی ۲'));
global.localStorage = undefined; assert.equal(O.on(), false);
console.log('condense: OK');

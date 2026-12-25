/* آزمون دستیار تلفیق */
const assert = require('assert'), F = require('./fusion.js'), M = require('./memory-size.js');
const data = { history: [], books: [{ name: 'PSO.pdf صفحه ۶', text: 'الگوریتم ازدحام ذرات در هر تکرار سرعت و مکان ذره را بروزرسانی می کند. کاربرد الگوریتم ازدحام ذرات در آموزش شبکه عصبی و زمان‌بندی است.' }], sources: [{ name: 'GA.pdf', text: 'الگوریتم ژنتیک از جهش و تقاطع برای تولید نسل تازه استفاده می کند.' }], taught: [] };
const ask = (q, o) => F.answer(q, data, o);
assert.match(ask('تلفیق: الگوریتم ژنتیک چیست؟'.slice(7), { force: true }).text, /جهش[\s\S]*GA\.pdf/);
assert.strictEqual(ask('الگوریتم ژنتیک چیست؟'), null);           // مسیر عادی
data.history = [{ me: 1, text: 'الگوریتم ازدحام ذرات چیست؟' }, { text: 'الگوریتم ازدحام ذرات در هر تکرار سرعت و مکان ذره را بروزرسانی می کند.', src: 'کتاب' }];
assert.match(ask('کاربردش چیست؟').text, /شبکه عصبی/);
assert.doesNotMatch(ask('بیشتر توضیح بده').text, /• الگوریتم ازدحام ذرات در هر تکرار/);
data.history = [{ me: 1, text: 'سقراط انسان است.' }, { text: 'باشد', src: 'گفتگو' }, { me: 1, text: 'هر انسان فانی است.' }, { text: 'باشد', src: 'گفتگو' }];
assert.match(ask('آیا سقراط فانی است؟').text, /^\*\*بله[\s\S]*گفته‌های تو/);
data.history = [];
assert.strictEqual(ask('بیشتر توضیح بده'), null);
assert.strictEqual(ask('قیمت طلا امروز چقدر است؟', { fallback: true }), null);
assert.match(M.format(1048576, true), /۱٫۰۰ مگابایت/);
assert.match(M.format(2048, false), /۲٫۰ کیلوبایت/);
assert.match(ask('سقراط انسان است').text, /ثبت شد/);
assert.strictEqual(ask('گرم متضاد سرد است'), null);
assert.strictEqual(ask('2+2'), null);
console.log('fusion: OK');

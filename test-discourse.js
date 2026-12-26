const assert = require('assert'), R = require('./reader.js');
const src = { name: 't', total: 2, paged: true, pages: [
  { n: 1, text: 'فصل اول: مقدمه\nدر این پژوهش الگوریتم PSO برای بهینه‌سازی تابع هدف معرفی شده است.\nسرعت همگرایی ذرات در فضای جستجوی بزرگ مناسب است.' },
  { n: 2, text: 'فصل دوم: نتایج\nاین الگوریتم به تنظیم پارامتر اینرسی حساسیت زیادی دارد.\nسرعت همگرایی ذرات در فضای جستجوی بزرگ مناسب نیست.' }] };
const run = q => { const it = R.intent(q); assert(it, q); return R.answer(src, q, it).text; };
assert(/مثبت و دیگری منفی/.test(run('تناقض‌های متن')));
assert(/این الگوریتم.*الگوریتم pso/.test(run('ارجاع‌های متن')));
assert(/فصل دوم/.test(run('کدام فصل درباره پارامتر اینرسی است')));
assert(/قطعه‌ها/.test(run('تحلیل عمیق سند')));
assert(/پایش فهم/.test(R.answer(src, 'پارامتر اینرسی الگوریتم چیست', { kind: 'ask' }).text));
console.log('discourse: OK');

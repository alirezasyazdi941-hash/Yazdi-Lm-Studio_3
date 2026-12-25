/* آزمون دستیار خواننده */
const assert = require('assert'), R = require('./reader.js');
for (const [q, k] of [['خلاصه کن', 'summary'], ['خلاصه کتاب', 'summary'], ['این فایل را خلاصه کن', 'summary'], ['خلاصه صفحه ۲ تا ۳', 'summary'], ['خلاصه فصل دوم', 'summary'], ['موضوع اصلی این متن چیست؟', 'topic'], ['این کتاب درباره چیست؟', 'topic'], ['نکات مهم', 'points'], ['فهرست کتاب', 'outline'], ['در این فایل سرعت ذره چیست؟', 'ask']]) assert.strictEqual(R.intent(q)?.kind, k, q);
for (const q of ['سلام', '2+2', 'پایتخت ایران کجاست؟', 'خلاصه کن: علی رفت', 'کتاب ۱', 'موضوع انشا چی باشد بهتر است']) assert.strictEqual(R.intent(q), null, q);

const src = { name: 'PSO.pdf', paged: true, total: 3, pages: [
  { n: 1, text: 'بهینه‌سازی ازدحام ذرات\nچکیده\nدر این مقاله الگوریتم ازدحام ذرات برای حل مسئله‌های بهینه‌سازی معرفی می‌شود.\nهدف الگوریتم یافتن بهترین موقعیت در فضای جستجو با همکاری ذرات است.' },
  { n: 2, text: 'فصل اول\nهر ذره یک سرعت و یک موقعیت دارد که در هر تکرار به‌روز می‌شوند.\nوزن اینرسی میزان حفظ سرعت قبلی ذره را تعیین می‌کند.' },
  { n: 3, text: 'فصل دوم\nنتایج نشان می‌دهد الگوریتم در تابع‌های آزمون سریع همگرا می‌شود.\nعیب اصلی آن گیر افتادن در بهینه‌ی محلی در مسئله‌های چندقله‌ای است.' }] };
const a = q => R.answer(src, q);
assert.match(a('موضوع اصلی این متن چیست؟').text, /ازدحام ذرات[\s\S]*ص ۱/);
assert.match(a('خلاصه کتاب').text, /ص ۳/);
assert.match(a('در این فایل وزن اینرسی چیست؟').text, /حفظ سرعت قبلی[\s\S]*ص ۲|ص ۲/);
assert.match(a('خلاصه فصل دوم').text, /همگرا/);
assert.doesNotMatch(a('خلاصه فصل دوم').text, /وزن اینرسی/);
assert.match(a('خلاصه صفحه ۲').text, /وزن اینرسی/);
assert.match(a('فهرست کتاب').text, /فصل دوم — ص ۳/);
assert.match(a('در این فایل قیمت طلا چقدر است؟').text, /پیدا نکردم/);
assert.match(R.answer({ ...src, total: 10 }, 'خلاصه کن').text, /۳ صفحه از ۱۰/);

const eng = { name: 'e.pdf', paged: true, total: 1, pages: [{ n: 1, text: 'Particle Swarm Optimization\nAbstract\nThis paper proposes particle swarm optimization for continuous problems.\nEach particle updates its velocity and position at every iteration.\nThe inertia weight controls how much of the previous velocity is kept.' }] };
assert.match(R.answer(eng, 'در این فایل وزن اینرسی چیست؟').text, /inertia weight/);
console.log('reader: OK');

/* واژگان، حل‌کننده و منطق */
const fs = require('fs'), J = f => JSON.parse(fs.readFileSync(__dirname + '/' + f));
R.setLexicon({ syn: J('lex-fa-syn.json'), ant: J('lex-fa-ant.json'), en: J('lex-fa-en.json') });
const lab = { name: 'lab.txt', paged: true, total: 1, pages: [{ n: 1, text: 'سقراط انسان است.\nهر انسان فانی است.\nتمرین ۱: ترکیب 10 از 3 را حساب کنید\nهوا در زمستان سرد است و برف در کوهستان می‌بارد.' }] };
const b = q => R.answer(lab, q).text;
assert.match(b('در این متن آیا سقراط فانی است؟'), /^\*\*بله/);
assert.match(b('تمرین‌های این فایل را حل کن'), /120/);
assert.match(b('متضاد سرد در این متن'), /گرم/);
assert.match(b('واژه‌نامه این فایل'), /•/);
console.log('reader tools: OK');

/* خلاصه‌ی کامل، تعداد بخش و پاک‌سازی نشانه‌ها */
const long = { name: 'long.pdf', paged: true, total: 42, book: 1, pages: Array.from({ length: 42 }, (_, i) => ({ n: i + 1, text: `عنوان تکراری\n\uF0D8 در صفحه‌ی شماره ${i} الگوریتم ذرات موضوع ویژه${i} را با جزئیات کامل بررسی می‌کند.\n\uF0D8 ذره‌ها در این مرحله‌ی ${i} سرعت و مکان تازه‌ی خود را محاسبه می‌کنند.` })) };
const sum = q => R.answer(long, q);
assert.strictEqual(sum('خلاصه کتاب').reader.parts, 14);
assert.strictEqual(sum('خلاصه کامل کتاب').reader.parts, 14);
assert.strictEqual(sum('خلاصه کتاب در ۷ بخش').reader.parts, 7);
assert.strictEqual(sum('خلاصه جامع کتاب در شش بخش').reader.parts, 6);
assert.doesNotMatch(sum('خلاصه کتاب').text, /[\uE000-\uF8FF…]/);
assert.match(sum('خلاصه کتاب').text, /📌 منبع: کتاب ۱ «long\.pdf» — ۴۲ صفحه/);
const S = require('./storage.js');
assert(S.match('گزارش حافظه') && S.match('حجم برنامه') && !S.match('حجم کره چقدر است'));
assert.strictEqual(S.measure('اب'), 4);
console.log('summary+storage: OK');

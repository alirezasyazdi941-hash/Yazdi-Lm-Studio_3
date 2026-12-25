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

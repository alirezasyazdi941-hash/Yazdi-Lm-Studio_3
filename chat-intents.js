/* نیت‌های اجتماعی: سلام، احوال‌پرسی، تشکر، خداحافظی، معرفی.
   فقط وقتی «کل پیام» از همین عبارت‌ها ساخته شده باشد جواب می‌دهد؛
   «سلام، ۲+۲ چند است؟» به موتورهای اصلی می‌رود. */
(function (root) {
  const normalize = s => String(s || '')
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[أإآ]/g, 'ا')
    .replace(/[\u200c\u200f\u200e]/g, ' ').replace(/[ً-ْـ]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ').trim().toLowerCase();

  // هر نیت: عبارت‌ها (نرمال‌شده) و جواب. ترتیب آرایه = اولویت جواب.
  const INTENTS = [
    { name: 'howAreYou', en: "I'm fine, thanks. How can I help?", reply: 'ممنون، خوبم و آماده‌ام 🙂 تو چطوری؟ چه کاری برایت انجام بدهم؟',
      phrases: ['خوبی', 'خوبین', 'خوبید', 'خوب هستی', 'خوب هستید', 'حالت خوبه', 'حالت چطوره', 'حال شما چطوره', 'حال شما', 'چطوری', 'چطورین', 'چطورید', 'چطور هستی', 'چه خبر', 'how are you'] },
    { name: 'identity', en: "I'm the Alireza Yazdi LM assistant, running in your browser.", reply: 'من دستیار گفتگوی Alireza Yazdi LM هستم و داخل مرورگر خودت اجرا می‌شوم. در ریاضی، منطق، دستور زبان، کدنویسی و منابعی که اضافه کنی کمک می‌کنم.',
      phrases: ['تو کی هستی', 'تو کیستی', 'کی هستی', 'اسمت چیه', 'اسم تو چیست', 'خودتو معرفی کن', 'خودت را معرفی کن'] },
    { name: 'thanks', en: "You're welcome.", reply: 'خواهش می‌کنم 🌱',
      phrases: ['ممنون', 'ممنونم', 'مرسی', 'متشکرم', 'سپاس', 'دمت گرم', 'thanks', 'thank you'] },
    { name: 'bye', en: 'Goodbye!', reply: 'خداحافظ 👋 هر وقت خواستی برگرد.',
      phrases: ['خداحافظ', 'خدانگهدار', 'بدرود', 'فعلا', 'شب بخیر', 'bye'] },
    { name: 'hello', en: 'Hello! What is on your mind?', reply: 'سلام 👋 چی در ذهنت است؟',
      phrases: ['سلام', 'سلام علیکم', 'درود', 'های', 'صبح بخیر', 'روز بخیر', 'عصر بخیر', 'وقت بخیر', 'hi', 'hello'] }
  ];
  const FILLERS = ['جان', 'جون', 'عزیز', 'دوست من', 'ربات', 'دستیار', 'و'];

  // بلندترین عبارت اول امتحان می‌شود تا «سلام علیکم» پیش از «سلام» بخورد
  const TABLE = [
    ...INTENTS.flatMap(i => i.phrases.map(p => [normalize(p), i.name])),
    ...FILLERS.map(f => [normalize(f), null])
  ].sort((a, b) => b[0].length - a[0].length);

  /** نام نیت‌های پیام، یا آرایهٔ خالی اگر چیز دیگری هم در پیام باشد */
  function detect(text) {
    let rest = normalize(text);
    const found = new Set();
    while (rest) {
      const hit = TABLE.find(([p]) => rest === p || rest.startsWith(p + ' '));
      if (!hit) return [];
      if (hit[1]) found.add(hit[1]);
      rest = rest.slice(hit[0].length).trim();
    }
    return INTENTS.map(i => i.name).filter(n => found.has(n));
  }

  function reply(text) {
    const names = detect(text);
    if (!names.length) return null;
    // «سلام خوبی؟» → سلام + جواب احوال‌پرسی
    const english = !/[\u0600-\u06ff]/.test(text);
    const main = INTENTS.find(i => i.name === names[0])[english ? 'en' : 'reply'];
    const hello = !english && names.includes('hello') && names[0] !== 'hello' && names[0] !== 'bye';
    return { text: (hello ? 'سلام 👋 ' : '') + main, src: 'گفتگو', steps: ['گفتگوی روزمره'], confidence: 0.99 };
  }

  const api = { detect, reply, normalize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ChatIntents = api;
})(typeof window !== 'undefined' ? window : globalThis);

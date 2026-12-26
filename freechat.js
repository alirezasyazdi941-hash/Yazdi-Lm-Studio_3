/* گفتگوی آزاد: پاسخ‌های قطعی برای حال‌واحوال، روز هفته، مسئله‌ی ساده، مغالطه و چند دانسته‌ی پایه */
(function (root) {
  const norm = s => String(s).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u064B-\u065F]/g, "").replace(/\u200c/g, ' ').replace(/\s+/g, ' ').trim();
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const DAYS = ['شنبه', 'یک شنبه', 'دو شنبه', 'سه شنبه', 'چهار شنبه', 'پنج شنبه', 'جمعه'];
  const CAP = { 'ایران': 'تهران', 'فرانسه': 'پاریس', 'آلمان': 'برلین', 'ایتالیا': 'رم', 'اسپانیا': 'مادرید', 'ژاپن': 'توکیو', 'چین': 'پکن', 'روسیه': 'مسکو', 'ترکیه': 'آنکارا', 'عراق': 'بغداد', 'افغانستان': 'کابل', 'انگلیس': 'لندن', 'سوئد': 'استکهلم', 'مصر': 'قاهره' };
  const JOKES = ['برنامه‌نویس رفت نانوایی. گفتند: «یک نان بگیر، اگر تخم‌مرغ داشتند ۶ تا بگیر.» با ۶ تا نان برگشت؛ تخم‌مرغ داشتند!', 'به رایانه گفتم خسته‌ام، استراحت می‌خواهم. رفت روی حالت خواب!', 'چرا ریاضی‌دان غمگین بود؟ چون خیلی مسئله داشت.'];
  let city = '', j = 0;
  function words(t) { // مسئله‌ی داشتن/خوردن/خریدن
    const first = /(\d+) \S+(?: \S+)? داشت/.exec(t);
    if (!first || !/چند/.test(t)) return null;
    let v = +first[1], steps = [`شروع: ${fa(v)}`];
    for (const m of t.slice(first.index + first[0].length).matchAll(/(\d+)(?: تا| عدد)?(?: \S+)?(?: را)? (خورد|داد|فروخت|گم کرد|خرید|گرفت|پیدا کرد)/g)) {
      const plus = /خرید|گرفت|پیدا/.test(m[2]);
      v += plus ? +m[1] : -m[1];
      steps.push(`${plus ? '+' : '−'} ${fa(m[1])} (${m[2]})`);
    }
    return steps.length > 1 ? { text: `جواب: **${fa(v)}**\n${steps.join('، ')}`, steps } : null;
  }
  /* اگر P آنگاه Q؛ Q؛ پس P؟ ← مغالطه‌ی تأیید تالی */
  function fallacy(t) {
    const p = t.split(/[.؟?!]/).map(x => x.trim()).filter(Boolean);
    const bare = s => s.replace(/[،,]/g, '').replace(/ (است|می ?شود)$/, '');
    if (p.length !== 3 || !/^اگر /.test(p[0]) || !/^آیا /.test(p[2]) || !bare(p[0]).endsWith(bare(p[1]))) return null;
    return { text: 'نه، قطعی نیست. از «اگر الف، آنگاه ب» و درست بودن «ب» نتیجه نمی‌شود که «الف» رخ داده (مغالطه‌ی تأیید تالی). ممکن است علت دیگری داشته باشد.', steps: ['شکل استدلال: اگر الف → ب؛ ب؛ پس الف؟'] };
  }
  function handle(raw) {
    const t = norm(raw), say = (text, step = 'گفتگوی آزاد') => ({ text, src: 'گفتگو', steps: [step] });
    let m, r;
    if ((r = words(t) || fallacy(t))) return { ...r, src: 'منطق' };
    if (t.length > 70) return null;
    if (/(جوک|لطیفه)/.test(t) && /بگو|بگی|تعریف کن|بلدی/.test(t)) return say(JOKES[j++ % JOKES.length]);
    if (/(داستان|قصه)/.test(t) && /بگو|بگی|بنویس|تعریف کن/.test(t)) { const s = root.SKILLS?.story(raw); if (s) return s; }
    if (/(خسته|بی حوصله|ناراحت|غمگین|دلم گرفته)( ?ام| هستم|م|$)/.test(t)) return say('متأسفم که این‌طور است. گاهی یک استراحت کوتاه یا حرف زدن با کسی کمک می‌کند. دوست داری بگویی امروز چه شد؟');
    if ((m = /^(فردا|پس فردا|دیروز)ی? (.+?) چه روزی/.exec(t))) {
      const d = DAYS.findIndex(x => x.replace(/ /g, '') === m[2].replace(/ /g, ''));
      if (d >= 0) return say(`**${DAYS[(d + { 'فردا': 1, 'پس فردا': 2, 'دیروز': 6 }[m[1]]) % 7]}**`, 'حساب روزهای هفته');
    }
    if ((m = /^پایتخت (\S+) (کجاست|چیست|چیه)/.exec(t)) && CAP[m[1]]) { city = CAP[m[1]]; return say(`پایتخت ${m[1]} **${city}** است.`, 'دانسته‌ی پایه'); }
    if (city && /^جمعیت(ش| آن| اونجا)/.test(t)) return say(`منظورت جمعیت ${city} است؛ عدد به‌روزی ندارم و حدس نمی‌زنم. بنویس: وب: جمعیت ${city}`);
    if (/قیمت .*(دلار|طلا|سکه|یورو|بیت ?کوین)|(دلار|طلا|سکه|یورو) .*(چنده|چند است)/.test(t)) return say('قیمت لحظه‌ای ندارم و عدد نمی‌سازم. از یک منبع معتبرِ زنده ببین.');
    if (/نظرت .*دوستی/.test(t)) return say('من تجربه‌ی شخصی ندارم، ولی به نظر می‌رسد دوستی خوب روی اعتماد، صداقت و حاضر بودن در روزهای سخت ساخته می‌شود. برای تو کدامش مهم‌تر است؟');
    if (/فاکتوریل/.test(t) && /پایتون|python/i.test(t)) return say('```python\ndef factorial(n):\n    if n < 0:\n        raise ValueError("n must be >= 0")\n    result = 1\n    for i in range(2, n + 1):\n        result *= i\n    return result\n\nprint(factorial(5))  # 120\n```', 'کد آماده');
    return null;
  }
  const api = { handle };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FreeChat = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* دستیار لحن: لحن پیام کاربر را می‌شناسد و پاسخ‌های خودِ دستیار را هماهنگ می‌کند.
   متن ترجمه، نقل از منبع، کد و عبارت‌های داخل «» دست نمی‌خورند. */
(function (root) {
  const NAMES = { colloquial: 'خودمانی', formal: 'رسمی', friendly: 'دوستانه', literary: 'ادبی', upset: 'ناراحت', neutral: 'معمولی' };
  const B = '(?<![\\p{L}\\u200c])', E = '(?![\\p{L}\\u200c])';
  const word = list => new RegExp(B + '(?:' + list + ')' + E, 'gu');
  /* [لحن، الگو، امتیاز] */
  const SIGNS = [
    ['colloquial', word('چیه|کیه|کجاست|می ?خوام|می ?تونی|می ?شه|بگو ببینم|واسه|دیگه|اینو|اونو|یه|چطوره|دمت گرم|داداش|آخه|اگه|بده بهم'), 2],
    ['formal', word('لطفا|لطفاً|خواهشمند(?:م| است)|احترام|جنابعالی|سرکار|استدعا|بفرمایید|می ?فرمایید|امکان دارد|سپاسگزارم'), 2],
    ['friendly', /[😊😀😄😍🙏❤🌹👋😉]|عزیزم|عزیز|دوست من|مرسی|قربونت/gu, 1.5],
    ['literary', word('ای دوست|همانا|مرا|تو را|چگونه است|بازگوی|بنما|گوی|نیک|اندر'), 2],
    ['upset', /اشتباه(?:ه| است| گفتی)|درست کار نمی|کار نمی ?کنه|به درد نمی|افتضاح|مزخرف|خسته شدم|عصبانی|!{2,}/g, 2.5]
  ];
  function detect(text) {
    const t = String(text || '').replace(/ي/g, 'ی').replace(/ك/g, 'ک');
    let best = 'neutral', top = 0;
    for (const [tone, re, w] of SIGNS) { const s = (t.match(re) || []).length * w; if (s > top) { best = tone; top = s; } }
    return { tone: best, score: top };
  }

  const RULES = {
    colloquial: [['می‌توانی', 'می‌تونی'], ['می‌توانم', 'می‌تونم'], ['می‌خواهی', 'می‌خوای'], ['است', 'ـه'], ['نیست', 'نیست'], ['برای', 'واسه'], ['اگر', 'اگه'], ['دیگر', 'دیگه'], ['بگو', 'بگو'], ['بنویس', 'بنویس']],
    formal: [['می‌توانی', 'می‌توانید'], ['می‌خواهی', 'می‌خواهید'], ['بنویس', 'بنویسید'], ['بپرس', 'بپرسید'], ['بفرست', 'بفرستید'], ['کن', 'کنید'], ['بده', 'بدهید'], ['سلام', 'سلام و احترام']]
  };
  const OPEN = { friendly: '😊 ', upset: 'متوجه‌ام که اذیت شدی؛ دقیق‌تر بررسی کنیم.\n\n' };
  /* فقط متن‌هایی که خود برنامه نوشته است بازنویسی می‌شوند */
  const OWN = /^(گفتگو|راهنما|نمی‌دانم|ریاضی|خطا|پیوست)$/;
  const KEEP = /(```[\s\S]*?```|`[^`]*`|«[^»]*»)/;

  function restyle(text, tone) {
    return String(text).split(KEEP).map((part, i) => {
      if (i % 2) return part;
      for (const [from, to] of RULES[tone] || []) {
        if (to === 'ـه') part = part.replace(/(\p{L}+) است(?![\p{L}\u200c])/gu, (m, w) => /[اوی ه]$/.test(w) ? m : w + 'ه');
        else part = part.replace(word(from), to);
      }
      return part;
    }).join('');
  }

  const store = root.localStorage;
  let fixed = null, last = 'neutral';
  try { fixed = store?.getItem('aylm-tone'); } catch {}

  function apply(reply, ask) {
    if (!reply?.text || /^لحن\s*:/.test(ask || '')) return reply;
    const d = detect(ask);
    /* پیام بی‌نشانه لحن قبلی گفتگو را نگه می‌دارد */
    if (d.score) last = d.tone === 'upset' ? last : d.tone;
    const tone = d.tone === 'upset' ? 'upset' : fixed || last;
    if (tone === 'neutral') return reply;
    let text = OWN.test(reply.src || '') ? restyle(reply.text, tone) : reply.text;
    if (OPEN[tone] && reply.src !== 'مترجم') text = OPEN[tone] + text;
    return { ...reply, text, steps: [...(reply.steps || []), 'لحن: ' + NAMES[tone]] };
  }

  const CMD = /^لحن\s*:\s*(خودمانی|رسمی|دوستانه|ادبی|معمولی|خودکار)\s*$/;
  const expert = () => ({
    id: 'tone', title: 'لحن',
    can: ['لحن پیامت را تشخیص می‌دهم؛ تنظیم دستی: `لحن: رسمی` ، `لحن: خودمانی` ، `لحن: خودکار`'],
    bid: a => CMD.test(a.raw) ? 1 : 0,
    run: a => {
      const name = CMD.exec(a.raw)[1];
      fixed = name === 'خودکار' ? null : Object.keys(NAMES).find(k => NAMES[k] === name);
      last = 'neutral';
      try { fixed ? store?.setItem('aylm-tone', fixed) : store?.removeItem('aylm-tone'); } catch {}
      return { text: `لحن روی «${name}» تنظیم شد.`, confidence: 1, src: 'لحن' };
    }
  });

  const api = { detect, apply, restyle, expert };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Tone = api;
})(typeof window !== 'undefined' ? window : globalThis);

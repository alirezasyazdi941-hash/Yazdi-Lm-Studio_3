/* چشم ← نیت خلاصه/نکته از فایل با بیان طبیعی: «خلاصه فایل آخر که ارسال شد را بده».
   ورودی متن نرمال‌شده است. خروجی {kind} یا null. واژه‌ی ناآشنا یعنی درخواست چیز دیگری است. */
(function (root) {
  const DOC = /(^| )(فایل|متن|کتاب|مقاله|جزوه|سند|pdf|پی ?دی ?اف)(ی|ای|یی|م|مو|ه)?( |$)/;
  const FILLER = new Set(('خلاصه چکیده جمع بندی جمعبندی نکات نکته مهم کلیدی اصلی ها های از فایل کتاب متن جزوه مقاله سند pdf پی دی اف ' +
    'کوتاه مختصر خیلی مفصل دقیق با جزئیات ' +
    'بالا قبلی آخر اخر آخرین اخرین این همین آن اون همان همون که را رو ی یه یک بده بگو کن کنید بنویس بهم برام برایم به من ' +
    'می خوام خواهم میخوام میخواهم میدی دی دهی میتونی تونی توانی لطفا کل تمام کامل جامع مفصل ازش شده شد کردم دادم ' +
    'ارسال فرستادم فرستاده فرستادی پیوست آپلود بارگذاری الان تازه و').split(' '));
  const known = w => FILLER.has(w) || FILLER.has(w.replace(/(ای|یی|ی|ش|م|مو|ه)$/, ''));
  function detect(s) {
    const points = /(^| )(نکات|نکته)/.test(s);
    if (!(points || /خلاصه|چکیده|جمع ?بندی/.test(s)) || !DOC.test(s)) return null;
    return s.split(' ').filter(Boolean).every(known) ? { kind: points ? 'points' : 'summary' } : null;
  }
  const api = { detect };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FileIntent = api;
})(typeof window !== 'undefined' ? window : globalThis);

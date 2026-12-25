/* فهم نیت: متن خام ← زبان، متن نرمال و فلگ‌ها. دستیارها فقط همین تحلیل را می‌خوانند. */
(function (root) {
  const normalize = s => String(s || '')
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/\u200c/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

  // هر فلگ یک الگو دارد؛ برای نیت تازه یک سطر اضافه کن
  const FLAGS = {
    help: /(چه|چی) ?(کار(ی|هایی|ا)?|چیزی|چیزهایی) .{0,12}(بلدی|می ?کنی|می ?تونی|می ?توانی)|چی بلدی|قابلیت ?(ها|هات|هایت)|دستیار(ها)?ت? (چی|چه)|what can you do|your (skills|abilities)/,
    translate: /به (انگلیسی|فارسی)|ترجمه|translate|in (english|persian|farsi)|معنی|meaning of|what does .+ mean/,
    spelling: /املا|درست ?نویسی|کدام درست|کدوم درست|which is correct/,
    grammar: /گرامر|قاعده|دستور ?زبان|فرق .+ و .+|grammar|difference between|present|past tense|future tense|article/,
    check: /^(check|correct|fix)( this| my sentence)?\s*:|^(غلط ?گیری|تصحیح)\s*:/,
    command: /^(وب|بخوان|استنتاج|یاد ?بگیر|به خاطر بسپار|بخاطر بسپار|کد|دستور|ویرایش|توکن|پاکسازی|منطق|به منطق|تجزیه( کن)?|ابزار|رفع خطا|ویکی)\s*:/,
    math: /^[\d\s+\-*/^().×÷=?؟%٪]+$|^(ترکیب|جایگشت|ب ?م ?م|ک ?م ?م|دترمینان|وارون|رتبه|حل دستگاه|جدول درستی|اشتراک|اجتماع)\b|\d+ به پیمانه \d+|\d+ ?(درصد|%|٪) ?از/,
    logic: /آیا .+[؟?]?$/,
    complex: /معمولا|باعث|موجب|قبل از|بعد از|شاید|حتما|سپس|بساز/
  };

  function analyze(raw) {
    const text = normalize(raw);
    const fa = (text.match(/[\u0600-\u06ff]/g) || []).length;
    const en = (text.match(/[a-z]/g) || []).length;
    const flags = new Set(Object.keys(FLAGS).filter(k => FLAGS[k].test(text)));
    if (String(raw).split(/[.!؟?\n]+/).filter(x => x.trim()).length > 1) flags.add('multi');
    return { raw: String(raw).trim(), text, lang: en > fa ? 'en' : 'fa', flags };
  }

  const api = { analyze, normalize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BrainIntent = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* روتر مرکزی: همه‌ی بخش‌ها (اندام‌ها) و زیربخش‌ها (فایل‌ها) را می‌شناسد.
   فهرست بخش‌ها از anatomy.js می‌آید، پس فایل تازه بدون ثبت در روتر آزمون را رد می‌کند.
   زیربخشِ «قابل اجرا» را خودش صدا می‌زند؛ بقیه (فایل، وب، ظاهر…) در زنجیره‌ی گفتگو اجرا می‌شوند. */
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const need = (g, f) => root[g] || (node ? require('./' + f + '.js') : null);
  const A = need('Anatomy', 'anatomy'), Mem = need('FastMem', 'fastmem');
  const mem = Mem.create();
  const norm = s => String(s || '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\u200c/g, ' ').toLowerCase().trim();

  /* نشانه‌های هر زیربخش */
  const CUES = {
    router: /برنامه ریز|چند مرحله|وابستگی/, planner: /چند حالت|شمارش|زمان بندی/, 'task-planner': /وظیفه|مرحله به مرحله/, 'agent-executor': /اجرای برنامه|عامل/, advisor: /مشاوره|کدام بهتر|تصمیم/,
    'router-hub': /مسیریاب|روتر|وضعیت سیستم/,
    norm: /نرمال/, 'fa-lex': /محاوره|هم خانواده|صرف/, 'fa-token': /گفتاری|ریشه فعل/, tokenizer: /توکن|پاکسازی/, grammar: /دستور:|دستور زبان|ویرایش:|نقش کلمه/, translator: /ترجمه|به انگلیسی|به فارسی|translate/, 'doc-translate': /ترجمه (سند|فایل|کتاب)/, 'expert-lang': /املا|معنی|مترادف/, scales: /گرم تر|سردتر|مقیاس|شدت/,
    tone: /لحن|رسمی تر|دوستانه/, natural: /منظورم|یعنی چی گفتی/, skills: /داستان|قصه|ابزار بساز/, modes: /و بعد|سپس/, 'chat-intents': /^(سلام|ممنون|مرسی|خداحافظ)/,
    reason: /راستگو|دروغگو|اصل شمول|ترتیب نشستن/, 'fa-logic': /معمولا|باعث|موجب|قبل از|شاید/, 'fa-parse': /تجزیه:|ضمیر|مرجع/, 'logic-lex': /همه|هیچ|بعضی/, 'logic-form': /صورت منطقی/, 'logic-parse': /به منطق:/, 'logic-solve': /سازگار|تناقض/, 'logic-engine': /استنتاج/, 'logic-cond': /اگر .* باشد/, neurosym: /آیا/, evidence: /شواهد|استناد|منبع/, exam: /گزینه|کنکور|[1-4]\)/, 'exam-solvers': /حل تست/, lab: /آزمایشگاه/, quality: /کیفیت متن/,
    mathx: /ماتریس|دترمینان|وارون|ترکیب|جایگشت|ب ?م ?م|ک ?م ?م|پیمانه|باقیمانده|عوامل اول|مقسوم|مضرب|\d\s*[+*/^×÷]\s*\d|درصد/, wordmath: /مجموع اعداد|میانگین|مجموع|تفاضل/,
    coder: /کد|برنامه نویسی|اسکریپت|تابع/, 'coder-lib': /الگوریتم|مرتب سازی|دایکسترا|ژنتیک/, 'code-kit': /جاوا ?اسکریپت|javascript|json|جی ?سون|جسون|html|css|سی اس اس|پای ?تورچ|پارتورچ|pytorch/, 'coder-site': /سایت|فروشگاه|لندینگ|وبلاگ/, 'coder-projects': /پروژه|react|vite|angular|webgl/, 'coder-fix': /رفع خطا|دیباگ|فیکس|بررسی کد/, canvas: /کنواس|پیش نمایش/,
    condense: /خلاصه|چکیده/, discourse: /چرا این طور|علت/, freechat: /گپ|حرف بزنیم/, 'fa-verb': /فعل/, 'para-read': /پاراگراف/, 'fa-syntax': /نهاد|گزاره|مضاف/, 'fa-calc': /چند تا (ماند|دارد)/, 'fa-para': /پاراگراف:|متن:/,
    attach: /پیوست|بارگذاری فایل/, book: /کتاب|صفحه \d/, reader: /بخوان فایل|از فایل/, 'file-intent': /این فایل/, focus: /فایل آخر/, 'ocr-switch': /ocr|اسکن|عکس متن/, sources: /منابع/, 'sources-ui': /تنظیم منابع/, 'chat-files': /ارسال فایل/, 'chat-book': /جزوه/, semantic: /جستجوی معنایی/, bm25: /بازیابی|رتبه بندی/,
    monitor: /خطای خواندن|نویز/,
    memory: /به خاطر بسپار/, 'memory-manager': /لایه حافظه/, 'memory-samples': /نمونه حافظه/, 'idb-store': /indexeddb|پایگاه مرورگر/, 'session-memory': /(پیام|سوال) (اول|آخر|قبلی)|اسم من|چی گفتم/, conversation: /تاریخچه/, 'conversation-manager': /گفتگوی قبلی/, storage: /ذخیره سازی|فضای ذخیره/, 'memory-size': /حجم حافظه/, fusion: /تلفیق|از همه منابع/, learn: /یاد ?بگیر|یاد گرفت/, editor: /ویرایش آموخته/, study: /سوال بساز|مرور فعال/,
    safety: /خود ?کشی|آسیب به خود/,
    'brain-intent': /نیت/, brain: /مغز/, 'expert-core': /راهنما|چه کارهایی/, 'brain-setup': /ثبت دستیار/, agents: /دستیارها|مسیر:/, hybrid: /متضاد|هم ?معنی/, engine: /امروز چندم|تو کی هستی/, assistant: /اثبات|نتیجه می ?شود/, 'model-manager': /مدل بزرگ|model\.bin/, 'chat-controller': /ارسال پیام/, 'chat-steps': /زنجیره پاسخ/,
    fastmem: /حافظه سریع|کش سریع/, anatomy: /نقشه مغز|آناتومی/, cortex: /مسیر مغز/,
    web: /^(وب|بخوان|ویکی)\s*:|اینترنت/, knowledge: /دانسته|چیست/, 'atlas-data': /اطلس/, chunks: /درسنامه/, research: /پژوهش|مقاله/,
    app: /برنامه باز نمی|راه اندازی/, 'chat-view': /حباب|نمایش پیام/, 'chat-chips': /دکمه پیشنهاد/, 'chat-settings': /تنظیمات/, pwa: /نصب برنامه|آفلاین/, 'brain-map': /نقشه زنده/
  };

  /* زیربخش‌های قطعی: [نام سراسری، تابع، کش شود؟] */
  const RUN = {
    mathx: ['MATHX', (M, q) => { const R = need('ROUTER', 'router'), c = R.command(q); return M.solve(c || q); }, true],
    wordmath: ['WORDMATH', (M, q) => M.solve(q), true],
    'coder-fix': ['CODER', (M, q) => M.solve(q), true, 'coder'],
    'code-kit': ['CODER', (M, q) => M.solve(q), true, 'coder'],
    coder: ['CODER', (M, q) => M.solve(q), true],
    'coder-lib': ['CODER', (M, q) => M.solve(q), true, 'coder'],
    'coder-site': ['CODER', (M, q) => M.solve(q), true, 'coder'],
    grammar: ['FaGrammar', (M, q) => M.solve(q), true],
    tokenizer: ['FaTokenizer', (M, q) => M.solve(q), true],
    reason: ['REASON', (M, q) => M.solve(q), true],
    'fa-logic': ['FaLogic', (M, q) => M.solve(q), true],
    assistant: ['ASSISTANT', (M, q) => M.solve(q), false],
    neurosym: ['NEUROSYM', (M, q) => M.solve(q), true],
    advisor: ['Advisor', (M, q) => M.solve(q), false],
    hybrid: ['HYB', (M, q) => M.concept(q), false],
    safety: ['Safety', (M, q) => M.check(q), false]
  };
  const FILE = { MATHX: 'mathx', WORDMATH: 'wordmath', CODER: 'coder', FaGrammar: 'grammar', FaTokenizer: 'tokenizer', REASON: 'reason', FaLogic: 'fa-logic', ASSISTANT: 'assistant', NEUROSYM: 'neurosym', Advisor: 'advisor', HYB: 'hybrid', Safety: 'safety' };

  const modules = () => A.ORGANS.flatMap(o => o.files.map(file => ({ organ: o.id, title: o.title, file, cue: CUES[file], run: !!RUN[file] })));
  const usage = new Map();

  /** رتبه‌بندی زیربخش‌ها؛ برای کد چسبانده‌شده فقط سطر فرمان دیده می‌شود تا واژه‌های داخل کد مسیر را عوض نکنند */
  function route(q) {
    const raw = String(q || ''), cmd = /^\s*(رفع[\s‌]*خطا|دیباگ|فیکس|اصلاح کد|debug|fix|بررسی[\s‌]*کد)\s*(کن)?\s*:/i.test(raw);
    const t = norm(cmd ? raw.slice(0, raw.indexOf(':') + 1) : raw);
    const ranked = modules().map(m => { const x = m.cue?.exec(t); return x ? { ...m, score: x[0].length + (x.index === 0 ? 3 : 0) + (m.run ? 2 : 0) } : null; }).filter(Boolean).sort((a, b) => b.score - a.score);
    const top = ranked[0] || { organ: 'thalamus', title: A.byId('thalamus').title, file: 'chat-steps', score: 0, run: false };
    return { ...top, ranked };
  }
  function observe(q) {
    const r = route(q);
    usage.set(r.organ, (usage.get(r.organ) || 0) + 1);
    return r;
  }
  /** اولین زیربخش قابل‌اجرای مرتبط که جواب بدهد؛ null یعنی زنجیره‌ی اصلی ادامه دهد */
  function dispatch(q) {
    for (const m of route(q).ranked.filter(x => x.run).slice(0, 4)) {
      const [name, fn, cache, file] = RUN[m.file];
      const M = need(name, file || FILE[name]);
      if (!M) continue;
      let out = null;
      try { out = cache ? mem.wrap(m.organ, name + '\n' + q, () => fn(M, q)) : fn(M, q); }
      catch (e) { if (root.console) console.warn('router-hub:', m.file, e); continue; }
      if (out) return { ...out, steps: [...(out.steps || []), `روتر: ${m.title} ← ${m.file}`] };
    }
    return null;
  }
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  function status() {
    const all = modules(), st = new Map(mem.stats().map(s => [s.id, s]));
    const rows = A.ORGANS.map(o => { const s = st.get(o.id), n = all.filter(m => m.organ === o.id); return `• ${o.title}: ${fa(n.length)} زیربخش (${fa(n.filter(m => m.run).length)} اجرای مستقیم) · حافظه ${fa(Math.round(s.bytes / 1024))}/${fa(Math.round(s.budget / 1024))}KB · درخواست ${fa(usage.get(o.id) || 0)}`; });
    return `روتر به ${fa(A.ORGANS.length)} بخش و ${fa(all.length)} زیربخش وصل است.\n` + rows.join('\n');
  }
  /** فرمان‌های صریح؛ پیش از بقیه‌ی گام‌ها، تا متن کدِ چسبانده‌شده را دستیار دیگری نقاپد */
  function handle(raw) {
    const q = String(raw || '');
    observe(q);
    let m;
    if (/^\s*وضعیت سیستم\s*[؟?]?\s*$/.test(q)) return { text: status(), src: 'روتر', steps: ['گزارش روتر'] };
    if ((m = /^\s*مسیریاب\s*:\s*([\s\S]+)$/.exec(q))) { const r = route(m[1]); return { text: `بخش: ${r.title}\nزیربخش: ${r.file}\nنامزدها: ${r.ranked.slice(0, 5).map(x => x.file).join('، ') || '—'}`, src: 'روتر', steps: ['مسیریابی'] }; }
    const C = need('CODER', 'coder');
    return C && C.kind(q) ? dispatch(q) || C.solve(q) : null;
  }
  const api = { route, dispatch, handle, observe, status, modules, CUES, mem };
  if (node) module.exports = api; else root.Hub = api;
})(typeof window !== 'undefined' ? window : globalThis);

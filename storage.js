/* گزارش حجم و منابع: هر چیزی که برنامه روی دستگاه جا می‌گیرد، با اندازه‌گیری واقعی */
(function (root) {
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const size = b => fa(b >= 1048576 ? (b / 1048576).toFixed(2) + ' مگابایت' : b >= 1024 ? (b / 1024).toFixed(1) + ' کیلوبایت' : b + ' بایت');
  /** اندازه‌ی تقریبی داده: Blob و بافر دقیق، متن و شیء به صورت UTF-8 */
  function measure(v) {
    if (v == null) return 0;
    if (typeof Blob !== 'undefined' && v instanceof Blob) return v.size;
    if (v instanceof ArrayBuffer || ArrayBuffer.isView(v)) return v.byteLength;
    if (typeof v === 'string') return new TextEncoder().encode(v).length;
    if (Array.isArray(v)) return v.reduce((a, x) => a + measure(x), 0);
    if (typeof v === 'object') return Object.entries(v).reduce((a, [k, x]) => a + measure(k) + measure(x), 0);
    return 8;
  }
  const GROUPS = [
    ['مدل زبانی خودِ پروژه', f => /alireza-yazdi-mini\./.test(f)],
    ['دانش و واژه‌نامه', f => /^(atlas-data|knowledge|chunks|memory-samples)\.js$|lex|lang-|math-notes/.test(f)],
    ['ظاهر، صفحه و آیکون', f => /\.(html|css|png|webmanifest)$/.test(f)],
    ['کد برنامه', () => true]
  ];
  const ORIGIN = { 'atlas-data.js': 'استخراج از THE AI ATLAS v3', 'alireza-yazdi-mini.bin': 'وزن‌های مدل، آموزش از صفر (README)' };
  const DBS = { 'aylm-book': 'کتاب‌های PDF و متن خوانده‌شده', 'aylm-sources': 'منابع افزوده‌شده', 'aylm-memory': 'حافظه و گفتگو', 'aylm-web': 'صفحه‌های وب خوانده‌شده', 'aylm-tr': 'ترجمه‌ها', 'alireza-yazdi-lm': 'مدل بارگذاری‌شده‌ی کاربر' };
  const total = list => list.reduce((a, x) => a + x[1], 0);

  async function appFiles() {
    const sw = await (await fetch('sw.js')).text();
    const list = JSON.parse('[' + /const FILES = \[([\s\S]*?)\];/.exec(sw)[1].replace(/,\s*$/, '') + ']').filter(f => f !== './').concat('sw.js');
    return Promise.all(list.map(async f => {
      try {
        const r = await fetch(f); if (!r.ok) throw 0;
        const b = await r.blob();
        let from = ORIGIN[f] || '';
        if (/\.json$/.test(f) && b.size < 4e6) from = /"source"\s*:\s*"([^"]+)"/.exec(await b.slice(0, 600).text())?.[1] || from;
        return [f, b.size, from];
      } catch { return [f, 0, 'در دسترس نبود']; }
    }));
  }
  const open = name => new Promise((ok, no) => { const r = indexedDB.open(name); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  function rows(db, store) {
    return new Promise(ok => {
      const out = [], c = db.transaction(store).objectStore(store).openCursor();
      c.onsuccess = () => { const x = c.result; if (!x) return ok(out); out.push([x.key, x.value]); x.continue(); };
      c.onerror = () => ok(out);
    });
  }
  async function databases() {
    const names = indexedDB.databases ? (await indexedDB.databases()).map(d => d.name) : Object.keys(DBS);
    const out = [];
    for (const name of names) {
      try {
        const db = await open(name), items = [];
        let bytes = 0;
        for (const store of db.objectStoreNames) {
          const all = await rows(db, store);
          bytes += all.reduce((a, [, v]) => a + measure(v), 0);
          if (name === 'aylm-sources') for (const [, d] of all) items.push(`${d.name} — ${size(measure(d))}، ${fa(d.chunks?.length || 0)} تکه، دسته: ${d.cat}`);
          if (name === 'aylm-book' && store === 'books') {
            const pages = db.objectStoreNames.contains('pages') ? await rows(db, 'pages') : [];
            for (const [, b] of all) { const own = pages.filter(([, p]) => p.book === b.id); items.push(`کتاب ${fa(b.id)}: ${b.name} — فایل ${size(b.blob?.size || 0)}، متن ${size(measure(own.map(([, p]) => p.text)))}، ${fa(own.length)} از ${fa(b.total)} صفحه`); }
          }
        }
        db.close();
        out.push([name, bytes, items]);
      } catch { out.push([name, 0, ['خوانده نشد']]); }
    }
    return out;
  }
  async function cacheList() {
    const out = [];
    for (const name of await (root.caches?.keys() || [])) {
      const c = await caches.open(name);
      for (const req of await c.keys()) out.push([name, (await (await c.match(req)).blob()).size, req.url]);
    }
    return out;
  }

  async function build() {
    const files = await appFiles(), dbs = await databases(), cached = await cacheList().catch(() => []);
    const local = Object.keys(localStorage).map(k => [k, measure(k) + measure(localStorage.getItem(k))]);
    const out = ['📊 گزارش حجم و منابع', ''];
    let rest = [...files];
    out.push(`۱) خود برنامه: ${size(total(files))} در ${fa(files.length)} فایل`);
    for (const [title, test] of GROUPS) {
      const mine = rest.filter(x => test(x[0])).sort((a, b) => b[1] - a[1]); rest = rest.filter(x => !mine.includes(x));
      out.push('', `▪️ ${title} — ${size(total(mine))}`, ...mine.map(([f, b, from]) => `• ${f} — ${size(b)}${from ? ' (' + from + ')' : ''}`));
    }
    out.push('', `۲) داده‌های تو روی این دستگاه: ${size(total(dbs))}`);
    for (const [name, b, items] of dbs) out.push(`▪️ ${DBS[name] || name} (${name}) — ${size(b)}`, ...items.map(x => '• ' + x));
    out.push('', `۳) تنظیمات مرورگر (localStorage): ${size(total(local))}`, ...local.map(([k, b]) => `• ${k} — ${size(b)}`));
    const cdn = cached.filter(x => !x[2].startsWith(location.origin));
    out.push('', `۴) حافظه‌ی آفلاین (Cache): ${size(total(cached))}؛ نسخه‌ی آفلاین همان فایل‌های بند ۱ است و کتابخانه‌های بیرونی:`, ...(cdn.length ? cdn.map(([, b, u]) => `• ${u} — ${size(b)}`) : ['• کتابخانه‌ی بیرونی‌ای ذخیره نشده']));
    const est = await navigator.storage?.estimate?.().catch(() => null);
    if (est?.usage) out.push('', `کل فضای گزارش‌شده توسط مرورگر: ${size(est.usage)} از سهمیه‌ی ${size(est.quota)}`);
    out.push('', 'اندازه‌ی داده‌های بندهای ۲ و ۳ حجم محتواست؛ سربار داخلی مرورگر در آن نیست. حافظه‌ی RAM هنگام اجرا در این گزارش نیامده.');
    return { text: out.join('\n'), src: 'گزارش', steps: ['اندازه‌گیری روی همین دستگاه'] };
  }
  const match = q => /^\s*(گزارش )?(حجم|حافظه[ی‌ ]*اشغال[‌ ]?شده|فضای اشغال[‌ ]?شده)( (برنامه|حافظه|و منابع))*\s*[؟?]?\s*$|^\s*گزارش (حافظه|منابع)\s*$/.test(q);
  const api = { build, match, measure, size };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Storage_ = api;
})(typeof window !== 'undefined' ? window : globalThis);

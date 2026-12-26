/* حافظه‌ی کاری گفتگو (تا ۱۰۰ پیام کاربر) + کش شبکه.
   رویدادی: خود پیام‌ها به ترتیب شماره. معنایی: واقعیت‌ها و موضوع‌هایی که از همان پیام‌ها استخراج می‌شود.
   هر دو از تاریخچه‌ی گفتگو ساخته می‌شوند، پس با «چت جدید» پاک می‌شوند. */
(function (root) {
  const LIMIT = 300;
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const norm = s => String(s || '').normalize('NFKC').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u064B-\u065F\u0654]/g, '').replace(/[\u200c\u200f]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const STOP = new Set(norm('از به با در را که و یا این آن است هست بود شد چیست چیه چی چه من تو ما یک رو بگو درباره مورد راجع گفتیم گفتی گفتم پرسیدم قبلا کن بده لطفا آیا چگونه چطور چرا کیست').split(' '));
  const tokens = s => norm(s).replace(/[^\p{L}\p{N} ]/gu, ' ').split(' ').map(w => w.replace(/(هایی|های|ها)$/, '')).filter(w => w.length > 1 && !STOP.has(w));
  const bytes = v => new TextEncoder().encode(typeof v === 'string' ? v : JSON.stringify(v) || '').length;
  const clip = (t, n = 160) => { const s = String(t || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };

  /** نوبت‌ها به ترتیب: {n, q, a} — شماره از آغاز گفتگو */
  function episodes(messages) {
    const out = [];
    for (const m of messages) {
      if (m.me) out.push({ n: out.length + 1, q: m.text, a: '' });
      else if (out.length) out.at(-1).a += (out.at(-1).a ? '\n' : '') + (m.text || '');
    }
    return out.slice(-LIMIT);
  }

  const FACT = [
    [/^(?:اسم|نام) من (.+?)(?: است| هست|ه)?$/, m => ['اسم', m[1]]],
    [/^من (.+?) (?:هستم|ام)$/, m => ['من', m[1]]],
    [/^(.{2,30}?) من (.+?)(?: است| هست)$/, m => [m[1], m[2]]],
    [/^یادت (?:باشد|باشه|بماند|بمونه)(?: که)? (.+)$/, m => ['یادداشت', m[1]]]
  ];
  function factOf(text) {
    const s = norm(text).replace(/[.!]+$/, '');
    if (/[؟?]$|چیست|چیه|کیست|کجاست/.test(s) || s.length > 120) return null;
    for (const [re, f] of FACT) { const m = re.exec(s); if (m) { const [key, value] = f(m); return { key, value }; } }
    return null;
  }
  function facts(eps) {
    const map = new Map();
    for (const e of eps) { const f = factOf(e.q); if (f) map.set(f.key === 'یادداشت' ? 'یادداشت ' + e.n : f.key, { ...f, n: e.n }); }
    return [...map.values()];
  }
  function topics(eps, k = 10) {
    const map = new Map();
    for (const e of eps) for (const w of new Set(tokens(e.q))) if (!/^\d+$/.test(w)) (map.get(w) || map.set(w, []).get(w)).push(e.n);
    return [...map].sort((a, b) => b[1].length - a[1].length).slice(0, k);
  }
  function find(eps, text, k = 5) {
    const want = [...new Set(tokens(text))];
    return eps.map(e => { const q = new Set(tokens(e.q)), a = new Set(tokens(e.a)); return { e, v: want.reduce((s, w) => s + (q.has(w) ? 2 : a.has(w) ? 1 : 0), 0) }; })
      .filter(x => x.v).sort((x, y) => y.v - x.v || y.e.n - x.e.n).slice(0, k).map(x => x.e).sort((a, b) => a.n - b.n);
  }

  /** messages شامل پیام جاری است؛ null یعنی سؤال درباره‌ی حافظه نیست */
  function handle(raw, messages) {
    const past = episodes(messages.at(-1)?.me ? messages.slice(0, -1) : messages);
    const ORD = ['اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم', 'هشتم', 'نهم', 'دهم'];
    const s = norm(raw).replace(/[؟?!.]+$/, '').trim().replace(/(پیام|سوال|سؤال) (دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|نهم|دهم)(?= |$)/, (x, a, o) => a + ' ' + (ORD.indexOf(o) + 1));
    const reply = text => ({ text, src: 'حافظه گفتگو', steps: [`حافظه‌ی رویدادی: ${fa(past.length)} پیام`] });
    const show = e => `▪️ پیام ${fa(e.n)}: ${clip(e.q, 200)}\nجواب: ${clip(e.a, 500) || '—'}`;
    let m;
    if ((m = /^(?:(?:جواب|پاسخ|متن) )?(?:پیام|سوال|سؤال)(?: شماره)? (\d+)(?: ?ام| ?م)?(?: من)?(?: (?:چه|چی) (?:بود|گفتی|گفتم|پرسیدم))?$/.exec(s))) {
      const e = past.find(x => x.n === +m[1]);
      return reply(e ? show(e) : `پیام ${fa(+m[1])} در حافظه‌ی این گفتگو نیست (${fa(past.length)} پیام دارم).`);
    }
    if ((m = /^(اولین|آخرین|قبلی ?ترین)? ?(?:پیام|سوال|سؤال)(?: ?ام| من| قبلی(?: ام| من)?| اول(?: من)?)? ?(?:چه|چی) (?:بود|پرسیدم|گفتم)$/.exec(s))) {
      const e = /اول/.test(s) ? past[0] : past.at(-1);
      return reply(e ? show(e) : 'هنوز پیامی پیش از این نداشته‌ایم.');
    }
    if ((m = /^(?:(?:قبلا )?(?:درباره|راجع به|در مورد)(?: ی)? (.+?) (?:چه|چی) (?:گفتیم|گفتی|گفتم|پرسیدم))(?: قبلا)?$/.exec(s))) {
      const hits = find(past, m[1]);
      return reply(hits.length ? `درباره‌ی «${m[1]}»:\n\n${hits.map(show).join('\n\n')}` : `در ${fa(past.length)} پیام قبلی چیزی درباره‌ی «${m[1]}» نیست.`);
    }
    if (/^(خلاصه|فهرست|مرور)(?: ی)? (?:گفتگو|گفت و گو|چت|صحبت ?ها(?: یمان| مون)?)(?: (?:را )?(?:بده|بگو|کن))?$|^(تا حالا )?(چه|چی) (گفتیم|پرسیدم)$/.test(s))
      return reply(past.length ? `گفتگو — ${fa(past.length)} پیام:\n\n` + past.map(e => `${fa(e.n)}) ${clip(e.q, 90)}`).join('\n') : 'گفتگو تازه شروع شده است.');
    if (/^(?:موضوع ?ها(?:ی)? (?:گفتگو|چت)(?: (?:چیست|چیه))?|درباره چه (?:چیزهایی )?(?:حرف زدیم|صحبت کردیم))$/.test(s)) {
      const t = topics(past);
      return reply(t.length ? 'موضوع‌های پرتکرار (شماره‌ی پیام‌ها):\n' + t.map(([w, n]) => `• ${w}: ${n.slice(0, 12).map(fa).join('، ')}`).join('\n') : 'هنوز موضوعی ثبت نشده.');
    }
    if (/^(?:وضعیت حافظه|حافظه کاری)$/.test(s)) return reply(status(messages));
    const known = facts(past);
    if ((m = /^(?:(.{2,30}?) من (?:چیست|چیه|چی بود|چه بود)|من (?:کیستم|کی ام|کی هستم))$/.exec(s))) {
      const key = m[1] === 'نام' ? 'اسم' : m[1] || 'من';
      const f = known.find(x => x.key === key) || (!m[1] && known.find(x => x.key === 'اسم'));
      return f ? reply(`${f.key === 'من' ? 'تو' : f.key + ' تو'}: ${f.value} (گفته‌شده در پیام ${fa(f.n)})`) : null;
    }
    if (/^(?:چه چیزهایی )?(?:از من|درباره من) (?:چه |چی )?(?:می دانی|میدونی|یادت است|یادته)$/.test(s))
      return reply(known.length ? known.map(f => `• ${f.key}: ${f.value} (پیام ${fa(f.n)})`).join('\n') : 'در این گفتگو چیزی درباره‌ی خودت نگفته‌ای.');
    const f = factOf(raw);
    return f ? reply(`در حافظه‌ی این گفتگو ماند: ${f.key === 'یادداشت' || f.key === 'من' ? f.value : f.key + ' = ' + f.value}`) : null;
  }

  /* ---- کش شبکه: LRU با سقف حجم، تاریخ مصرف (TTL) و استفاده از نسخه‌ی کهنه هنگام قطعی ---- */
  function createCache({ maxBytes = 2 * 1048576, maxEntries = 60, ttl = 10 * 60000, now = Date.now } = {}) {
    const map = new Map();
    let used = 0, hits = 0, misses = 0;
    const drop = k => { const x = map.get(k); if (x) { used -= x.size; map.delete(k); } };
    return {
      get(k, stale = false) {
        const x = map.get(k);
        if (!x || !stale && now() - x.at > ttl) { if (!stale) misses++; return null; }
        map.delete(k); map.set(k, x); hits++;
        return x.value;
      },
      set(k, value) {
        const size = bytes(value);
        drop(k);
        if (size > maxBytes) return;
        map.set(k, { value, size, at: now() }); used += size;
        while (used > maxBytes || map.size > maxEntries) drop(map.keys().next().value);
      },
      clear() { map.clear(); used = hits = misses = 0; },
      stats: () => ({ entries: map.size, bytes: used, hits, misses })
    };
  }
  const cache = createCache();
  /** پوشاندن WEB.run: فقط «وب:» و «عمیق:» (بقیه حالت داخلی دارند) */
  function cached(run, c = cache) {
    return async input => {
      if (!/^\s*(وب|عمیق)\s*:/.test(input)) return run(input);
      const key = norm(input), note = (r, t) => ({ ...r, steps: [t, ...(r.steps || [])] });
      const hit = c.get(key);
      if (hit) return note(hit, 'از کش (بدون درخواست شبکه)');
      const r = await run(input);
      if (r.links?.length) c.set(key, r);
      else if (/^نشد:/.test(r.text)) { const old = c.get(key, true); if (old) return note(old, 'شبکه قطع بود؛ نسخه‌ی قبلی از کش'); }
      return r;
    };
  }

  const size = b => fa((b / 1024).toFixed(1)) + ' کیلوبایت';
  function usage(messages) {
    const eps = episodes(messages), c = cache.stats();
    return { turns: eps.length, limit: LIMIT, bytes: bytes(messages), facts: facts(eps).length, cache: c };
  }
  function line(messages) {
    const u = usage(messages);
    return `🧠 حافظه‌ی کاری: ${fa(u.turns)}/${fa(u.limit)} پیام · ${size(u.bytes + u.cache.bytes)}`;
  }
  function status(messages) {
    const u = usage(messages);
    return `حافظه‌ی کاری این گفتگو\n• رویدادی: ${fa(u.turns)} از ${fa(u.limit)} پیام (${size(u.bytes)})\n• معنایی: ${fa(u.facts)} واقعیت ثبت‌شده\n• کش شبکه: ${fa(u.cache.entries)} مورد (${size(u.cache.bytes)})، ${fa(u.cache.hits)} بار استفاده\nبا «چت جدید» همه پاک می‌شود.`;
  }

  const api = { LIMIT, episodes, factOf, handle, createCache, cached, cache, line, status, usage };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SessionMemory = api;
})(typeof window !== 'undefined' ? window : globalThis);

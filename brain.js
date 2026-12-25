/* مغز (مدیر دستیارها).
   هر دستیار: { id, title, can: [توانایی‌ها], bid(a) → 0..1, run(a) → {text, confidence?} | null, children?: [] }
   ۱) همه رأی می‌دهند (ارزان و هم‌زمان، بدون بارگذاری منبع)  ۲) فقط رأی‌های بالا اجرا می‌شوند
   ۳) از میان جواب‌ها، بهترینِ «رأی + اطمینان» انتخاب می‌شود. زیردستیارها با همین قاعده کار می‌کنند. */
(function (root) {
  const MIN_BID = 0.5, MARGIN = 0.25, MAX_RUN = 3;

  /** رأی‌گیری میان چند دستیار و اجرای برگزیده‌ها؛ null یعنی هیچ‌کدام مطمئن نیست */
  async function elect(experts, a) {
    const votes = experts
      .map(e => { try { return { e, bid: e.bid(a) || 0 }; } catch { return { e, bid: 0 }; } })
      .sort((x, y) => y.bid - x.bid);
    const top = votes[0]?.bid || 0;
    if (top < MIN_BID) return null;
    const chosen = votes.filter(v => v.bid >= MIN_BID && top - v.bid <= MARGIN).slice(0, MAX_RUN);
    const answers = await Promise.all(chosen.map(async v => {
      try {
        const out = await v.e.run(a);
        return out && { ...v, out, score: 0.4 * v.bid + 0.6 * (out.confidence ?? 0.7) };
      } catch (err) { console.warn('expert failed:', v.e.id, err); return null; }
    }));
    const best = answers.filter(Boolean).sort((x, y) => y.score - x.score)[0];
    return best ? { ...best, ran: chosen.map(v => ({ id: v.e.id, title: v.e.title, bid: v.bid })) } : null;
  }

  /** دستیاری که خودش زیردستیار دارد: رأیش بیشترین رأی زیردستیارهاست */
  function group({ id, title, can, children }) {
    return {
      id, title, can, children,
      bid: a => Math.max(0, ...children.map(c => c.bid(a) || 0)),
      async run(a) {
        const win = await elect(children, a);
        return win && { ...win.out, path: [win.e.title, ...(win.out.path || [])] };
      }
    };
  }

  function create(experts = []) {
    const list = [...experts];
    async function handle(a) {
      const win = await elect(list, a);
      if (!win) return null;
      const { path = [], ...reply } = win.out;
      const votes = win.ran.map(r => `${r.title} ${Math.round(r.bid * 100)}٪`).join('، ');
      return {
        ...reply,
        src: reply.src || win.e.title,
        steps: ['فلگ‌ها: ' + ([...a.flags].join('، ') || 'هیچ'), 'رأی دستیارها: ' + votes, 'مسیر: ' + [win.e.title, ...path].join(' ← '), ...(reply.steps || [])]
      };
    }
    return { handle, register: e => list.push(e), experts: () => list };
  }

  /** بارگذاری تنبل بستهٔ دانشی: فقط وقتی دستیارش انتخاب شد، و فقط یک بار */
  function packs(fetcher) {
    const cache = new Map();
    return name => {
      if (!cache.has(name)) cache.set(name, Promise.resolve(fetcher(name)).catch(e => { cache.delete(name); throw e; }));
      return cache.get(name);
    };
  }

  const api = { create, group, elect, packs };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Brain = api;
})(typeof window !== 'undefined' ? window : globalThis);

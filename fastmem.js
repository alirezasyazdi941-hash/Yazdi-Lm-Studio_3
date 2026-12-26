/* حافظه‌ی سریع: برای هر بخش یک کش LRU با سهم بایتی.
   سهم = (هزینه‌ی محاسبه × نیاز) × (۱ + سهم آن بخش از درخواست‌ها)؛ هر چند درخواست دوباره تنظیم می‌شود.
   فقط نتیجه‌ی موتورهای قطعی نگه داشته می‌شود؛ حافظه‌ی گفتگو و آموخته‌ها کش نمی‌شوند. */
(function (root) {
  // [هزینه‌ی محاسبه، نیاز به نگه‌داشتن] از ۱ تا ۵
  const PROFILE = {
    vision: [5, 5], heart: [4, 4], language: [3, 5], motor: [3, 4], logic: [4, 3], discourse: [4, 3], memory: [2, 4], thalamus: [2, 4],
    math: [2, 3], frontal: [2, 2], prosody: [1, 2], cingulate: [1, 2], callosum: [1, 1], amygdala: [1, 1], skin: [1, 1]
  };
  const sizeOf = v => 2 * (typeof v === 'string' ? v.length : (JSON.stringify(v) || '').length);

  function create({ total, profile = PROFILE, every = 64 } = {}) {
    total = total || Math.min(16, Math.max(4, (root.navigator?.deviceMemory || 4) * 2)) * 1048576;
    const S = new Map();
    let ops = 0;
    for (const [id, [cost, need]] of Object.entries(profile)) S.set(id, { w: cost * need, map: new Map(), bytes: 0, budget: 0, hits: 0, misses: 0 });
    const trim = s => { for (const [k, e] of s.map) { if (s.bytes <= s.budget) break; s.map.delete(k); s.bytes -= e.n; } };
    function rebalance() {
      const all = [...S.values()], use = all.reduce((a, s) => a + s.hits + s.misses, 0) || 1;
      const score = s => s.w * (1 + 4 * (s.hits + s.misses) / use), sum = all.reduce((a, s) => a + score(s), 0);
      for (const s of all) { s.budget = Math.floor(total * score(s) / sum); trim(s); }
    }
    const sec = id => S.get(id) || S.get('thalamus') || S.values().next().value;
    function get(id, key) {
      const s = sec(id), e = s.map.get(key);
      if (++ops % every === 0) rebalance();
      if (!e) { s.misses++; return undefined; }
      s.hits++; s.map.delete(key); s.map.set(key, e);
      return e.v;
    }
    function set(id, key, v) {
      const s = sec(id), n = sizeOf(key) + sizeOf(v), old = s.map.get(key);
      if (old) { s.map.delete(key); s.bytes -= old.n; }
      if (n > s.budget) return false;
      s.map.set(key, { v, n }); s.bytes += n; trim(s);
      return true;
    }
    /** مقدار کش‌شده، یا اجرای fn و نگه‌داشتن نتیجه‌ی غیرتهی؛ همیشه رونوشت می‌دهد تا کش دست‌کاری نشود */
    function wrap(id, key, fn) {
      let v = get(id, key);
      if (v === undefined) { v = fn(); if (v != null) set(id, key, v); }
      return v && typeof v === 'object' ? structuredClone(v) : v;
    }
    const stats = () => [...S].map(([id, s]) => ({ id, budget: s.budget, bytes: s.bytes, items: s.map.size, hits: s.hits, misses: s.misses }));
    const clear = () => { for (const s of S.values()) s.map.clear(), s.bytes = 0; };
    rebalance();
    return { get, set, wrap, stats, clear, rebalance, total };
  }
  const api = { create, PROFILE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FastMem = api;
})(typeof window !== 'undefined' ? window : globalThis);

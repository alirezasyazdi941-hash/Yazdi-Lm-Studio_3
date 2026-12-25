/* انباره‌ی IndexedDB برای ۶ لایه‌ی حافظه: خواندن از کش، نوشتن هم‌زمان در دیتابیس */
(function (root) {
  const KEYS = () => Object.values(root.MemoryManager.LAYERS).map(l => l.key);
  async function open() {
    try {
      const db = await new Promise((ok, no) => {
        const r = indexedDB.open('aylm-memory', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onsuccess = () => ok(r.result);
        r.onerror = () => no(r.error);
        setTimeout(() => no(Error('timeout')), 4000);
      });
      const cache = new Map();
      await new Promise((ok, no) => {
        const t = db.transaction('kv'), c = t.objectStore('kv').openCursor();
        c.onsuccess = () => { const x = c.result; if (x) { cache.set(x.key, x.value); x.continue(); } };
        t.oncomplete = ok; t.onerror = () => no(t.error);
      });
      const write = (k, v) => {
        const t = db.transaction('kv', 'readwrite'), s = t.objectStore('kv');
        v === undefined ? s.delete(k) : s.put(v, k);
        t.onabort = () => console.warn('memory save failed', k, t.error);
        return new Promise(ok => { t.oncomplete = () => ok(true); t.addEventListener('abort', () => ok(false)); });
      };
      const store = {
        kind: 'indexeddb',
        getItem: k => cache.has(k) ? cache.get(k) : null,
        setItem: (k, v) => { cache.set(k, String(v)); write(k, String(v)); },
        removeItem: k => { cache.delete(k); write(k); }
      };
      // انتقال یک‌باره‌ی حافظه‌های قبلی از localStorage
      if (!cache.has('migrated')) {
        let all = true;
        for (const k of KEYS()) {
          const old = localStorage.getItem(k);
          if (old != null && !cache.has(k)) { cache.set(k, old); if (await write(k, old)) localStorage.removeItem(k); else all = false; }
        }
        if (all) store.setItem('migrated', '1');
      }
      return store;
    } catch (e) {
      console.warn('IndexedDB unavailable, using localStorage', e);
      return localStorage;
    }
  }
  root.IdbStore = { open };
})(window);

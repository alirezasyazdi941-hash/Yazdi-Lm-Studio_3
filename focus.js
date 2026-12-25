/* چشم ← «آخرین فایل» پس از بازکردن دوباره‌ی صفحه هم فراموش نشود. فقط روی همین دستگاه. */
(function (root) {
  const KEY = 'aylm.focus', MAX = 1500000;
  function create(storage) {
    return {
      load() { try { return JSON.parse(storage.getItem(KEY)) || null; } catch { return null; } },
      /** اگر جا نشد، کانون قبلی هم پاک می‌شود تا فایل اشتباه خلاصه نشود */
      save(f) {
        try {
          if (f?.text?.length > MAX) f = { ...f, text: f.text.slice(0, MAX), cut: true };
          storage.setItem(KEY, JSON.stringify(f));
        } catch { try { storage.removeItem(KEY); } catch {} }
      },
      clear() { try { storage.removeItem(KEY); } catch {} }
    };
  }
  const api = { create };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FocusStore = api;
})(typeof window !== 'undefined' ? window : globalThis);

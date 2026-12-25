/* چشم ← کلید روشن/خاموش OCR. پیش‌فرض خاموش: روشن‌کردن، Tesseract را از CDN دانلود می‌کند. */
(function (root) {
  const KEY = 'aylm.ocr';
  const on = () => { try { return root.localStorage.getItem(KEY) === '1'; } catch { return false; } };
  const set = v => { try { root.localStorage.setItem(KEY, v ? '1' : '0'); } catch {} };
  /** آیا OCR باید بسته باشد؟ */
  const blocked = () => !!root.AYLM_RESEARCH && !on();
  function mount(button, turnedOn) {
    const draw = () => { button.textContent = on() ? '👁 OCR روشن' : '👁 OCR خاموش'; button.setAttribute('aria-pressed', String(on())); };
    button.onclick = () => {
      if (!on() && !root.confirm('خواندن متن تصویر و PDF اسکنی روشن شود؟\nابزار متن‌خوان Tesseract (مدل بیرونی، متن‌باز) از اینترنت دانلود می‌شود. تصویرها از گوشی خارج نمی‌شوند.')) return;
      set(!on()); draw(); if (on()) turnedOn?.();
    };
    draw();
  }
  const api = { on, set, blocked, mount };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.OCR = api;
})(typeof window !== 'undefined' ? window : globalThis);

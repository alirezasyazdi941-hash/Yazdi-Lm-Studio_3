/* حجم لمسی حافظه‌ی شش‌لایه و منابع؛ با لمس بین کیلوبایت و مگابایت جابه‌جا می‌شود */
(function (root) {
  const fa = s => String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]).replace('.', '٫');
  let mb = false;
  const format = (b, inMb = mb) => inMb ? fa((b / 1048576).toFixed(b && b < 10486 ? 4 : 2)) + ' مگابایت' : fa((b / 1024).toFixed(1)) + ' کیلوبایت';
  const paint = () => document.querySelectorAll('[data-bytes]').forEach(el => { el.textContent = (el.dataset.label || '') + format(+el.dataset.bytes); });
  function toggle() { mb = !mb; paint(); }
  function chip(label, bytes, cls = 'msize') {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.dataset.bytes = bytes; b.dataset.label = label;
    b.setAttribute('aria-label', 'تغییر واحد حجم'); b.textContent = label + format(bytes); b.onclick = toggle;
    return b;
  }
  /** زیر «حافظه‌های شش‌گانه»: شمار واقعی، نمونه و حجم هر لایه */
  function layers(box, memory) {
    box.textContent = '';
    let total = 0;
    for (const [key, l] of Object.entries(memory.layers)) {
      const list = memory.list(key), bytes = Storage_.measure(JSON.stringify(list)), sample = list.filter(x => x.sample).length;
      total += bytes;
      box.appendChild(chip(`${l.label} ${fa(list.length - sample)}${sample ? ` + ${fa(sample)} نمونه` : ''} · `, bytes));
    }
    box.appendChild(chip('جمع شش لایه · ', total, 'msize total'));
  }
  const api = { format, chip, layers, toggle };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MemSize = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* دستیارهای راهنما، ریاضی و منطق. ریاضی و منطق موتورهای موجود را صدا می‌زنند
   و فقط جواب قطعی را برمی‌گردانند؛ باقی پرسش‌ها به زنجیرهٔ کامل می‌رود. */
(function (root) {
  /** راهنما: فهرست را از خود دستیارهای ثبت‌شده می‌سازد، نه از منابع کاربر */
  function help(listExperts, extra) {
    return {
      id: 'help', title: 'راهنما',
      bid: a => a.flags.has('help') ? 1 : 0,
      run: () => {
        const rows = [...listExperts().filter(e => e.can), ...extra];
        return { text: 'دستیارهای من:\n\n' + rows.map(e => `**${e.title}**\n${e.can.map(c => '• ' + c).join('\n')}`).join('\n\n'), confidence: 1, src: 'راهنما' };
      }
    };
  }

  const math = ({ mathx, core }) => ({
    id: 'math', title: 'ریاضی',
    can: ['حساب و درصد: `(12+8)*3`', 'ترکیب، ماتریس، پیمانه، دستگاه معادله: `ترکیب 10 از 3`'],
    bid: a => a.flags.has('math') && /\d/.test(a.text) ? 0.95 : 0,
    run: a => {
      const r = mathx.solve(a.raw) || core.tryMath(a.raw);
      return r ? { ...r, src: 'ریاضی', confidence: 0.99 } : null;
    }
  });

  const logic = ({ assistant }) => ({
    id: 'logic', title: 'منطق',
    can: ['اثبات: `هر انسان فانی است. سقراط انسان است. آیا سقراط فانی است؟`'],
    // جمله‌های زمانی، علی و وجهی را برنامه‌ریز زنجیرهٔ کامل بهتر می‌فهمد
    bid: a => a.flags.has('logic') && a.flags.has('multi') && !a.flags.has('complex') && !a.flags.has('command') ? 0.8 : 0,
    run: a => {
      const r = assistant.solve(a.raw);
      return r && /^\**(بله|نه[.،\s])/.test(r.text) ? r : null;
    }
  });

  const api = { help, math, logic };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ExpertCore = api;
})(typeof window !== 'undefined' ? window : globalThis);

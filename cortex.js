/* جسم پینه‌ای: گام‌های گفتگو را به اندام‌ها وصل می‌کند.
   ۱) مسیر مغزی در «استدلال» جواب دیده می‌شود. ۲) خطای یک اندام فرعی کل پاسخ را نمی‌اندازد.
   متن جواب را تغییر نمی‌دهد. گام تازه: یک سطر در ROUTES. */
(function (root) {
  const A = typeof module !== 'undefined' && module.exports ? require('./anatomy.js') : root.Anatomy;
  // [اندام، آیا خطایش را می‌شود رد کرد؟]  دستورهای صریح (وب، ترجمه) خطا را نشان می‌دهند
  const ROUTES = {
    hub: ['thalamus'],
    documents: ['language'], paste: ['vision'], greeting: ['prosody'], study: ['memory'], advisor: ['frontal'], recall: ['memory', true], reader: ['vision'], fusion: ['memory', true],
    experts: ['thalamus', true], planner: ['frontal', true], assistants: ['motor'], why: ['logic', true],
    basics: ['heart', true], web: ['heart'], reasoning: ['logic']
  };
  const BY_SRC = { ریاضی: 'math', منطق: 'logic', کدنویسی: 'motor', 'دستیار پاراگراف': 'discourse', مشاور: 'frontal', مترجم: 'language', 'دستور زبان': 'language', 'مترادف و متضاد': 'language', اینترنت: 'heart', 'حافظه گفتگو': 'memory' };
  const MAP = /^\s*(آناتومی|نقشه(?:‌| )?ی? ?(مغز|بدن))\s*[؟?]?\s*$/;

  function wire(steps, log = (...a) => console.warn(...a)) {
    const wired = steps.map(step => {
      const [id, optional] = ROUTES[step.name] || ['thalamus'];
      const organ = A.byId(id);
      return async ctx => {
        let out;
        try { out = await step(ctx); }
        catch (e) {
          if (!optional) throw e;
          log('organ failed:', step.name, e);
          (ctx.skipped ||= []).push(organ.title);
          return null;
        }
        if (!out?.reply) return out;
        const real = A.byId(BY_SRC[out.reply.src]) || organ;
        const path = `مسیر مغز: ${real.title} (${A.SIDES[real.side]})` + (ctx.skipped?.length ? ` — ردشده به‌خاطر خطا: ${ctx.skipped.join('، ')}` : '');
        return { ...out, reply: { ...out.reply, steps: [...(out.reply.steps || []), path] } };
      };
    });
    const anatomy = async ({ raw }) => MAP.test(raw) ? { reply: { text: A.describe() + '\n\nنقشه‌ی زنده: دکمه‌ی 🧠 بالای صفحه', src: 'آناتومی', steps: [] }, finish: 'web' } : null;
    return [anatomy, ...wired];
  }
  const api = { wire, ROUTES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Cortex = api;
})(typeof window !== 'undefined' ? window : globalThis);

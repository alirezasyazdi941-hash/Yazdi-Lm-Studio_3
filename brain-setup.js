/* ثبت دستیارها در مغز. برای دستیار تازه: یک فایل expert-*.js بساز و یک سطر register اضافه کن. */
(function (root) {
  // توانایی‌هایی که هنوز در chat-steps اجرا می‌شوند؛ اینجا فقط معرفی می‌شوند
  const LEGACY = [
    { title: 'کدنویسی', can: ['`کد: مرتب‌سازی سریع` ، `رفع خطا: …`', '`یک سایت فروشگاهی بساز`'] },
    { title: 'دستور زبان فارسی', can: ['`دستور: علی کتاب را خواند` ، `ویرایش: متن`'] },
    { title: 'وب', can: ['`وب: موضوع` ، `بخوان: نشانی`'] },
    { title: 'منابع و کتاب', can: ['PDF یا متن را پیوست کن و از آن بپرس'] },
    { title: 'حافظه', can: ['`یاد بگیر: سؤال = جواب`'] }
  ];

  function create() {
    const load = Brain.packs(async name => {
      const r = await fetch(name);
      if (!r.ok) throw Error(name + ': ' + r.status);
      return r.json();
    });
    const brain = Brain.create();
    brain.register(ExpertCore.help(brain.experts, LEGACY));
    brain.register(ExpertLang.create(load));
    brain.register(Tone.expert());
    brain.register(ExpertCore.math({ mathx: MATHX, core: AYLM }));
    brain.register(ExpertCore.logic({ assistant: ASSISTANT }));
    return brain;
  }

  root.BrainSetup = { create };
})(window);

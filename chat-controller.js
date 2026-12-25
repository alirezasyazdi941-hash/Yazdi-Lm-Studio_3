/* کنترلر: یک پیام را از زنجیرهٔ گام‌ها می‌گذراند، امتیاز می‌دهد، ذخیره و نمایش می‌دهد.
   به DOM وابسته نیست (نمایش از view تزریق می‌شود) و در Node آزمایش می‌شود. */
(function (root) {
  function create({ steps, files, conversation, view, score, route, sources, openArt, hasAttachments, onBusy }) {
    let busy = false;
    const setBusy = v => { busy = v; onBusy?.(v); };

    /** پردازش پایانی هر نوع جواب؛ u پیام کاربر است */
    const FINISH = {
      agent(reply, u) {
        const scored = score(reply, u.text) || reply;
        const r = route(u.text);
        return r.ids.length ? { ...scored, steps: [...(scored.steps || []), 'دستیار: ' + r.path] } : scored;
      },
      web: (reply, u, q) => score(reply, q) || reply,
      main(reply, u, q, followed) {
        if (followed) reply.steps = ['حافظه گفتگو: ' + q, ...(reply.steps || [])];
        return score(reply, u.text) || reply;
      }
    };

    function publish(reply, ask) {
      const msg = conversation.addAssistant(reply, { ask, unknown: reply.unknown });
      view.bubble(msg);
      return msg;
    }

    async function answer(text) {
      view.clearHero();
      const { msg: u, resolved, followed } = conversation.addUser(text);
      view.bubble(u);
      const q = followed ? resolved : text;
      try {
        const natural = typeof Natural !== 'undefined' && Natural.reply(u.text);
        if (natural) { publish(natural, u.text); return; }
        const ctx = { q, raw: u.text, ...(await sources()) };
        for (const step of steps) {
          const out = await step(ctx);
          if (!out) continue;
          let done = FINISH[out.finish](out.reply, u, q, followed);
          if (typeof Natural !== 'undefined') done = Natural.clarify(done);
          publish(typeof Tone === 'undefined' ? done : Tone.apply(done, u.text), u.text);
          if (out.art) openArt(out.reply.art);
          return;
        }
        const none = { text: 'جوابی برای این پیام پیدا نکردم.', src: 'نمی‌دانم', unknown: true };
        publish(typeof Natural === 'undefined' ? none : Natural.clarify(none), u.text);
      } catch (e) {
        // خطا نباید کادر پیام را قفل نگه دارد
        console.error(e);
        publish({ text: 'خطایی پیش آمد: ' + e.message, src: 'خطا', steps: ['پردازش پیام'] }, u.text);
      }
    }

    /** تنها ورودی بیرونی. اگر مشغول باشد یا پیام خالی باشد false برمی‌گرداند. */
    async function send(raw) {
      const text = String(raw || '').trim();
      const withFiles = hasAttachments?.();
      if (busy || (!text && !withFiles)) return false;
      setBusy(true);
      try {
        if (withFiles) await files.send(text);
        else await answer(text);
      } catch (e) {
        console.error(e);
        publish({ text: 'خطایی پیش آمد: ' + e.message, src: 'خطا' }, text);
      } finally { setBusy(false); }
      return true;
    }

    return { send, isBusy: () => busy };
  }

  const api = { create };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ChatController = api;
})(typeof window !== 'undefined' ? window : globalThis);

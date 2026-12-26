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
      let q = followed ? resolved : text;
      try {
        const danger = root.Safety?.check(u.text);
        if (danger) { publish(danger, u.text); return; }
        const natural = typeof Natural !== 'undefined' && Natural.reply(u.text);
        if (natural) { publish(natural, u.text); root.dispatchEvent?.(new CustomEvent('aylm-reply', { detail: natural.text })); return; }
        const src = await sources();
        const f = !followed && typeof Modes !== 'undefined' ? Modes.focus(q) : { text: q };
        const said = f.text === q ? u.text : f.text;
        q = f.text;
        const run = async (part, raw) => {
          const ctx = { q: part, raw, ...src };
          for (const step of steps) {
            const out = await step(ctx);
            if (out) return { out, done: FINISH[out.finish](out.reply, { ...u, text: raw }, part, followed) };
          }
          return { done: { text: 'جوابی برای این پیام پیدا نکردم.', src: 'نمی‌دانم', unknown: true } };
        };
        const M = typeof Modes === 'undefined' ? null : Modes;
        const parts = M ? M.split(q) : [q];
        const results = [];
        for (const part of parts) {
          let r = await run(part, parts.length > 1 ? part : said);
          if (M && r.done.src === 'نمی‌دانم' && M.isQuestion(part)) {
            const w = await run('عمیق: ' + part, 'عمیق: ' + part);
            if (w.done.links?.length) { w.done.steps = ['حالت خودکار: اینترنت', ...(w.done.steps || [])]; r = w; }
          }
          results.push(r);
        }
        let done = results.length > 1 ? M.join(results.map(r => r.done)) : results[0].done;
        if (typeof Natural !== 'undefined') done = Natural.clarify(done);
        if (f.hello && !/^سلام/.test(done.text)) done = { ...done, text: 'سلام 👋 ' + done.text };
        publish(typeof Tone === 'undefined' || done.src === 'اینترنت' ? done : Tone.apply(done, u.text), u.text);
        root.dispatchEvent?.(new CustomEvent('aylm-reply', { detail: done.text }));
        results.forEach(r => r.out?.art && openArt(r.out.reply.art));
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

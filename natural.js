/* گفت‌وگوی طبیعی‌تر: جواب کوتاه و متنوع، هماهنگ با لحن، یادآوری نام، پرسیدن هنگام نفهمیدن.
   به پرسش «آدمی یا ربات؟» همیشه راست می‌گوید. */
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const I = node ? require('./chat-intents.js') : root.ChatIntents;
  const T = node ? require('./tone.js') : root.Tone;
  let store = null, saved = null;
  try { store = root.localStorage; saved = store?.getItem('aylm.name') || null; } catch {}
  const state = { name: saved, formal: false, used: {} };
  const remember = n => { state.name = n; try { n ? store?.setItem('aylm.name', n) : store?.removeItem('aylm.name'); } catch {} };
  /* نرمال‌ساز مشترک «آ» را «ا» می‌کند؛ برای خودِ نام، نویسه‌ی اصلی نگه داشته می‌شود */
  const original = (raw, n) => String(raw).replace(/ي/g, 'ی').replace(/ك/g, 'ک').split(/[^\p{L}\u200c]+/u).find(w => w.replace(/[أإآ]/g, 'ا').replace(/\u200c/g, '') === n.replace(/[أإآ]/g, 'ا')) || n;

  /* از گزینه‌ها یکی که بار قبل نیامده */
  function pick(key, list) {
    let i = Math.floor(Math.random() * list.length);
    if (list.length > 1 && i === state.used[key]) i = (i + 1) % list.length;
    state.used[key] = i;
    return list[i];
  }

  /* [خودمانی، رسمی] */
  const SAY = {
    hello: [['سلام 👋', 'سلام! جانم؟', 'درود 🙂'], ['سلام، در خدمتم.', 'سلام، وقتتان بخیر.']],
    howAreYou: [['خوبم، مرسی. تو چطوری؟', 'روبه‌راهم 🙂 تو چه خبر؟'], ['سپاسگزارم، آماده‌ام. شما خوب هستید؟']],
    thanks: [['خواهش می‌کنم 🌱', 'قابلی نداشت.'], ['خواهش می‌کنم.']],
    bye: [['فعلاً 👋', 'خداحافظ، باز هم سر بزن.'], ['خدانگهدار.']],
    can: [['مثلاً حساب می‌کنم، ترجمه می‌کنم یا کدی را درست می‌کنم. الان چی لازم داری؟', 'از ریاضی و ترجمه تا کدنویسی کمک می‌کنم. روی چی کار می‌کنی؟'],
      ['در ریاضی، ترجمه و کدنویسی کمک می‌کنم. چه کاری لازم دارید؟']],
    unclear: [['منظورت را درست نگرفتم. می‌شود یک جور دیگر بگویی یا یک مثال بزنی؟', 'اینجا گیر کردم. دقیقاً دنبال چی هستی: توضیح، ترجمه یا حساب؟'],
      ['متوجه منظورتان نشدم. ممکن است کمی بیشتر توضیح دهید؟']]
  };
  const say = key => pick(key, SAY[key][state.formal ? 1 : 0]);
  const out = text => ({ text, src: 'گفتگو', steps: ['گفتگوی روزمره'], confidence: 0.99 });

  function reply(raw) {
    const t = I.normalize(raw);
    const tone = T.detect(raw).tone;
    if (tone === 'formal') state.formal = true;
    if (tone === 'colloquial' || tone === 'friendly') state.formal = false;

    if (/(^| )(رباتی|ربات هستی|ادمی|ادم هستی|انسانی|انسان هستی|واقعی هستی|هوش مصنوعی هستی)( |$)|are you (a )?(human|real|bot|robot|ai)/.test(t))
      return out('من آدم نیستم؛ یک دستیار هوش مصنوعی‌ام که داخل همین مرورگر اجرا می‌شود.');

    const named = t.match(/^(?:سلام )?(?:اسم من|اسمم|من اسمم) ([\p{L}]{2,20}?)(?: است| هست|ه)?$/u);
    if (named && !/^(چیه|چیست|چی)$/.test(named[1])) {
      remember(original(raw, named[1]));
      return out(`خوشوقتم ${state.name}! 🙂`);
    }
    if (/^(اسم من|اسمم) (چیه|چیست|چی بود)$/.test(t))
      return out(state.name ? `اسمت ${state.name} است.` : 'هنوز اسمت را نگفته‌ای. چی صدایت کنم؟');

    const fix = t.match(/(?:اشتباه|نه ).*(?:^| )من ([\p{L}]{2,20}?)(?:ا?م| هستم)$/u);
    if (fix) { remember(original(raw, fix[1])); return out(`ببخشید ${state.name}، حق با توست. از این به بعد به همین اسم صدایت می‌کنم.`); }

    const CAN = /(چه کار(هایی|ایی|ی)?|چیکار(ا)?) ?(ها )?(بلدی|می ?کنی|می ?تونی( بکنی)?|می ?توانی( بکنی)?|از دستت بر ?می ?اد)/;
    const asksCan = CAN.test(t);
    /* بقیهٔ پیام باید فقط احوال‌پرسی باشد تا سؤال‌های واقعی نادیده گرفته نشوند */
    const rest = asksCan ? t.replace(CAN, ' ').replace(/بگو ببینم|بگو|ببینم|لطفا|بفرمایید|داداش|رفیق|عزیز|خواهشمندم/g, ' ').replace(/\s+/g, ' ').trim() : t;
    const names = I.detect(rest);
    if (asksCan && rest && !names.length) return null;
    if (names.includes('identity') || (!asksCan && !names.length)) return null;
    if (!/[\u0600-\u06ff]/.test(raw)) return null;

    const parts = [];
    if (names.includes('hello')) parts.push((names.length > 1 || asksCan ? 'سلام' + (state.name ? ` ${state.name}` : '') + '!' : say('hello') + (state.name ? ` ${state.name}` : '')));
    for (const n of ['howAreYou', 'thanks', 'bye']) if (names.includes(n)) parts.push(say(n));
    if (asksCan) parts.push(say('can'));
    return out(parts.join(' '));
  }

  /* جواب «نمی‌دانم» به یک پرسش روشن‌کننده تبدیل می‌شود */
  const clarify = r => r.src === 'نمی‌دانم' ? { ...r, text: say('unclear') } : r;

  const api = { reply, clarify, state, forget: () => remember(null) };
  if (node) module.exports = api; else root.Natural = api;
})(typeof window !== 'undefined' ? window : globalThis);

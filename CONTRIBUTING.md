# راهنمای مشارکت · Contributing

**از چیزی دفاع کن که بتوانی نشانش بدهی.** · *Defend only what you can demonstrate.*

هر مشارکت سه سنگر دارد: **حقیقت** (ادعا بدون آزمون وارد نمی‌شود)، **کاربر** (داده‌اش پیش خودش می‌ماند و در خطر، اول ایمنی)، و **وضوح** (هر ماژول یک اندام و یک کار).
Three lines of defence: truth (no untested claims), the user (local data, safety first), and clarity (one organ, one job).

**جای‌دادن علمی:** تمایل نیم‌کره‌ای را فقط وقتی بنویس که پشتوانه دارد؛ استعاره را استعاره بنام. بعد از تغییر `anatomy.js`، `node gen-map.js` را اجرا کن.
Claim lateralisation only with support, label metaphors, and rerun `node gen-map.js` after editing `anatomy.js`.

**استثنای مدل بیرونی:** تنها Tesseract پشت کلید OCR و خاموش به‌صورت پیش‌فرض. The one external-model exception is opt-in OCR.

## فارسی
### ربات چت با HTML و JavaScript
هسته‌ی ربات سه کار است: پیام را بگیر، به ترتیب از «گام‌ها» بپرس، اولین جواب را نشان بده. این نمونه را در یک فایل `bot.html` ذخیره کنید و در مرورگر باز کنید:

```html
<!doctype html>
<html lang="fa" dir="rtl">
<meta charset="utf-8">
<div id="log"></div>
<form id="f"><input id="q" autocomplete="off"> <button>بفرست</button></form>
<script>
  const steps = [
    q => /سلام/.test(q) ? 'سلام!' : null,
    q => { const m = /^(\d+)\s*\+\s*(\d+)$/.exec(q); return m ? String(+m[1] + +m[2]) : null; }
  ];
  const show = t => { const p = document.createElement('p'); p.textContent = t; log.append(p); };
  f.onsubmit = e => {
    e.preventDefault();
    const text = q.value.trim(); q.value = '';
    if (!text) return;
    show('شما: ' + text);
    let answer = null;
    for (const step of steps) if ((answer = step(text))) break;
    show('ربات: ' + (answer || 'نمی‌دانم.'));
  };
</script>
</html>
```

### ساختار: هر ماژول عضو یک اندام است
فهرست در `anatomy.js` است (توضیح در README). `cortex.js` گام‌های گفتگو را به اندام‌ها وصل می‌کند.

### افزودن قابلیت
1. ماژول کوچک و تک‌کاره بنویسید که هم در مرورگر و هم در Node کار کند.
2. نامش را به اندام درست در `anatomy.js` بیفزایید.
3. اگر گام گفتگو است: در `chat-steps.js` تابع نام‌داری برگردانید که `{ reply, finish }` یا `null` بدهد و همان نام را در `ROUTES` در `cortex.js` ثبت کنید. فقط گام فرعی «قابل ردکردن» باشد.
4. فایل را به `index.html` (با `?v=` تازه) و `FILES` در `sw.js` بیفزایید.
5. آزمون `test-*.js` بنویسید. برای هر اشکال، اول آزمونی که آن را نشان می‌دهد.

### گزارش خطای خواندن
تصویر صفحه (بدون اطلاعات شخصی)، متن خوانده‌شده و متن درست را بفرستید. پیش از تغییر `monitor.js` همان نمونه را به `test-monitor.js` بیفزایید و یک نمونه‌ی سالم هم بگذارید که نباید تغییر کند.

### مفاد مشارکت
- هیچ مدل یا سرویس هوش مصنوعی بیرونی اضافه نشود.
- اگر جواب در منبع نیست، ربات صریح بگوید و حدس نزند.
- جواب مبتنی بر فایل، منبع و صفحه را ذکر کند.
- کتاب یا داده‌ی دارای حق نشر، کلید و اطلاعات شخصی در مخزن قرار نگیرد.
- هر نسخه در README با «تغییر» و «دلیل» ثبت شود و `VERSION` در `sw.js` بالا برود.
- پیش از ارسال: `for f in test*.js; do node "$f"; done`

## English
### A chat bot with HTML and JavaScript
The core loop: take a message, ask a list of steps in order, show the first answer. The single-file example above is a complete working bot; each function in `steps` is one skill.

### Adding a feature
1. Write a small single-purpose module that runs in both the browser and Node.
2. Add it to the right organ in `anatomy.js`.
3. For a chat step: return a named function from `chat-steps.js` that yields `{ reply, finish }` or `null`, and register the name in `ROUTES` in `cortex.js`. Mark only secondary steps as skippable.
4. Add the file to `index.html` (new `?v=`) and to `FILES` in `sw.js`.
5. Add a `test-*.js`; for a bug, write the failing case first.

### Reporting a reading error
Send the page image (no personal data), the extracted text and the correct text. Before editing `monitor.js`, add the case to `test-monitor.js`, plus a clean sample that must stay unchanged.

### Terms of contribution
- No external AI models or AI services.
- If the source has no answer, say so; do not guess.
- File-based answers cite the file and page.
- No copyrighted books or data, keys or personal information in the repository.
- Record every version in the README with change and reason, and bump `VERSION` in `sw.js`.
- Before submitting, run all tests: `for f in test*.js; do node "$f"; done`

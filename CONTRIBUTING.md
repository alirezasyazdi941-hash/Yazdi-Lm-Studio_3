# راهنمای مشارکت · Contributing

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

### ساختار پروژه
| فایل | کار |
|---|---|
| `index.html`، `style.css` | ظاهر و ترتیب بارگذاری اسکریپت‌ها |
| `app.js` | وصل‌کردن ماژول‌ها |
| `chat-controller.js`، `chat-steps.js` | مسیر هر پیام |
| `reader.js`، `book.js` | خواندن کتاب و فایل |
| `mathx.js`، `reason.js`، `fa-logic.js`، `logic-*.js`، `neurosym.js` | حل‌کننده‌ها و منطق |
| `lex-*.json`، `lang-*.json`، `atlas-data.js` | دانش و واژگان |
| `llm-worker.js`، `model-manager.js` | اجرای مدل خودِ پروژه |

### افزودن قابلیت
1. ماژول را بنویسید و مانند بقیه هم در مرورگر و هم در Node قابل استفاده کنید.
2. در `chat-steps.js` گامی اضافه کنید که `{ reply, finish }` یا `null` برگرداند. ترتیب گام‌ها مهم است.
3. نام فایل را به `index.html` (با `?v=` تازه) و فهرست `FILES` در `sw.js` بیفزایید.
4. آزمون `test-*.js` بنویسید.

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
1. Write a module that runs in both the browser and Node, like the existing ones.
2. Add a step in `chat-steps.js` returning `{ reply, finish }` or `null`. Order matters.
3. Add the file to `index.html` (new `?v=`) and to `FILES` in `sw.js`.
4. Add a `test-*.js`.

### Terms of contribution
- No external AI models or AI services.
- If the source has no answer, say so; do not guess.
- File-based answers cite the file and page.
- No copyrighted books or data, keys or personal information in the repository.
- Record every version in the README with change and reason, and bump `VERSION` in `sw.js`.
- Before submitting, run all tests: `for f in test*.js; do node "$f"; done`

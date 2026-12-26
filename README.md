# Alireza Yazdi LM

**دستیار فارسی‌ای که نشان می‌دهد چرا جواب داد.** · *A Persian assistant that shows why it answered.*

نویسنده · Author: Alireza Pourhossein Yazdi · [راهنمای مشارکت · Contributing](CONTRIBUTING.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="map-cinema.svg">
  <img alt="نقشه‌ی مغز: نیم‌کره‌ی چپ در سمت چپ، راست در سمت راست، قلب در پایین" src="map-minimal.svg">
</picture>

تم روشنِ گیت‌هاب نقشه‌ی مینیمال و تم تیره نقشه‌ی سینمایی را نشان می‌دهد. نسخه‌ی تعاملی: دکمه‌ی 🧠 در برنامه (`anatomy.html`).

## دفاعیه · Why this design
- **دانشگاه باید بتواند جواب را بازرسی کند.** جواب فایل‌محور منبع و صفحه دارد و مسیر پاسخ دیده می‌شود.
- **متن تو پیش خودت می‌ماند.** خواندن و خلاصه روی همین دستگاه است. «وب:» فقط با درخواست تو به اینترنت می‌رود.
- **«نمی‌دانم» یک قابلیت است.** نبود منبع با حدس پر نمی‌شود.
- **هر ماژول جای مشخص دارد** و آزمون خودکار بی‌جاماندن اسکریپت را رد می‌کند.

*In short: inspectable answers, local reading, honest abstention, and a tested module map.*

## علم و استعاره · Science versus metaphor
تصور «آدمِ چپ‌مغز یا راست‌مغز» پشتوانه ندارد (Nielsen et al., 2013, *PLOS ONE*). برخی کارکردها **تمایل** نیم‌کره‌ای دارند: نحو و واژه در بیشتر افراد چپ‌غالب‌اند، آهنگ گفتار و بافت اجتماعی سهم راست پررنگی دارند، و ریاضی و حافظه دوطرفه‌اند. «پا = کدنویسی» و «قلب = وب» صریحاً استعاره‌اند. این پروژه مغز را شبیه‌سازی نمی‌کند.

## اندام‌ها · Organs
| اندام | تمایل | کار | ماژول‌ها |
|---|---|---|---|
| قشر کمربندی قدامی | دوطرفه | پایش خطا و اعلام تردید | `monitor` |
| قشر پیش‌پیشانی | دوطرفه | برنامه‌ریزی و تصمیم | `router` `planner` `task-planner` `agent-executor` `advisor` |
| نواحی زبانی (بروکا و ورنیکه) | غالباً چپ | دستور زبان، واژه و ترجمه | `norm` `fa-lex` `fa-token` `tokenizer` `grammar` `translator` `doc-translate` `expert-lang` `scales` |
| گیجگاهی–پیشانی راست | غالباً راست | لحن، کنایه، داستان و رابطه | `tone` `natural` `skills` `modes` `chat-intents` |
| شبکه‌ی پیشانی–آهیانه | غالباً چپ | منطق و اثبات | `reason` `fa-logic` `fa-parse` `logic-lex` `logic-form` `logic-parse` `logic-solve` `logic-engine` `logic-cond` `neurosym` `evidence` `exam` `exam-solvers` `lab` `quality` |
| شیار درون‌آهیانه‌ای | دوطرفه | عدد و ریاضی | `mathx` `wordmath` |
| قشر حرکتی و مخچه (پاها) | دوطرفه | کدنویسی: تبدیل قصد به اجرا | `coder` `coder-lib` `coder-site` `coder-projects` `coder-fix` `canvas` |
| شبکه‌ی فهم گفتمان | دوطرفه | خلاصه و زنجیره‌ی علت | `condense` `discourse` |
| قشر بینایی و ناحیه‌ی خواندن | غالباً چپ | فایل، کتاب، OCR | `attach` `book` `reader` `file-intent` `focus` `ocr-switch` `sources` `sources-ui` `chat-files` `chat-book` `semantic` `bm25` |
| هیپوکامپ | دوطرفه | حافظه و مرور فعال | `memory` `memory-manager` `memory-samples` `idb-store` `session-memory` `conversation` `conversation-manager` `storage` `memory-size` `fusion` `learn` `editor` `study` |
| بادامه | دوطرفه | بازتاب ایمنی | `safety` |
| تالاموس | دوطرفه | رساندن پیام به اندام درست | `brain-intent` `brain` `expert-core` `brain-setup` `agents` `hybrid` `engine` `assistant` `model-manager` `chat-controller` `chat-steps` |
| جسم پینه‌ای | دوطرفه | اتصال دو نیم‌کره | `anatomy` `cortex` |
| قلب و شریان‌ها | خارج از قشر | وب و دانسته‌ها | `web` `knowledge` `atlas-data` `chunks` `research` |
| پوست | خارج از قشر | ظاهر و راه‌اندازی | `app` `chat-view` `chat-chips` `chat-settings` `pwa` `brain-map` |

## خلاصه‌سازی · Summaries
| سطح | بنویس | حجم تقریبی |
|---|---|---|
| ۱ چکیده | خلاصه سطح 1 | ۴ جمله |
| ۲ کوتاه | خلاصه کوتاه | ۱۰٪ |
| ۳ متوسط (پیش‌فرض) | خلاصه کن | ۲۵٪ و هر صفحه‌ی متن‌دار |
| ۴ مفصل | خلاصه مفصل | ۵۰٪ |
| ۵ کامل | خلاصه کامل | همه‌ی جمله‌های خوانا، بدون تکرار |

دکمه‌های «➖ کوتاه‌تر» و «➕ مفصل‌تر» سطح را عوض می‌کنند. جمله‌ی «بنابراین/زیرا» جمله‌ی پیش از خود را هم می‌آورد و علت‌های صریح جدا فهرست می‌شوند. «خلاصه کتاب در ۷ بخش» هم کار می‌کند.
**مرز کار:** بازنویسی قاعده‌ای است (حذف حشو و پرانتز، ادغام)، نه بازنویسی آزادِ یک مدل بزرگ. علت‌های ضمنی کشف نمی‌شوند.

## دستورهای تازه · New commands
`سؤال بساز` (مرور فعال از آخرین فایل) · `مشاوره: … یا …` (چارچوب تصمیم) · `نقشه مغز`

**ایمنی:** واژه‌های آشکار خطر، پیش از هر موتور، شماره‌ی اورژانس نشان می‌دهند. تشخیص واژه‌ای است و کامل نیست؛ این برنامه درمانگر نیست.

## OCR
دکمه‌ی «👁 OCR» پیش‌فرض خاموش است. روشن که شود، Tesseract (یک مدل متن‌خوان بیرونی و متن‌باز) از CDN دانلود می‌شود و صفحه‌های بی‌متنِ کتاب‌ها دوباره خوانده می‌شوند. تصویر از دستگاه خارج نمی‌شود. خطای OCR ممکن است؛ صفحه را تطبیق دهید.

## پایش خطا · Error monitoring
`monitor.js` سه کار می‌کند: تکه‌ی لاتین کوتاه و کم‌اطمینان را از متن فارسیِ OCR برمی‌دارد و تعداد را می‌گوید؛ جمله‌ی نامفهوم و صفحه‌ی فهرست را وارد خلاصه نمی‌کند.
*Drops low-confidence Latin noise from Persian OCR (and reports it), and keeps garbled sentences and contents pages out of summaries.*

**مرزها · Limits:** حروف فارسیِ غلط‌خوانده (مثل «موی» به‌جای «مؤثری») اصلاح نمی‌شود؛ متغیر کوتاه کم‌اطمینان ممکن است حذف شود؛ صفحه‌ی پر از جدولِ عددی ممکن است فهرست شمرده شود. دقت روی مجموعه‌ی برچسب‌خورده هنوز سنجیده نشده است.

## سقف‌ها · Limits
برآورد مهندسی برای گوشی است و زیر بار سنگین آزمایش نشده.

| مورد | قبل | اکنون |
|---|---|---|
| حافظه‌ی کاری (پیام) | ۱۰۰ | ۳۰۰ |
| پیوست در هر پیام | ۴ | ۱۰ |
| اندازه‌ی PDF / فایل دیگر (مگابایت) | ۸۰ / ۲۰ | ۱۵۰ / ۴۰ |
| مسئله‌ی حل‌شده در هر درخواست | ۲۰ | ۱۰۰ |

## اجرا و آزمون · Run and test
GitHub Pages، بدون build. آزمون‌ها: `for f in test*.js; do node "$f"; done` · تصویر نقشه: `node gen-map.js`

## تاریخچه‌ی نسخه‌ها · Version history

### نسخه ۳۸ · v38
| تغییر · Change | دلیل · Reason |
|---|---|
| عبارت حسابی دیگر به دسته‌بند ترکیبیات یا حافظه نمی‌رود · Arithmetic no longer misrouted | «۲۴*۱۷ چند است» جواب C(24,17) می‌داد · It returned C(24,17) |
| بیان‌های غیرمستقیم خطر؛ واژه‌ی «تعریف/آمار» جمله‌ی اول‌شخص را خاموش نمی‌کند · Safety phrasing | چند بیان آشکار بی‌پاسخ می‌ماند · Clear statements were missed |
| پیوند منبع جواب وب نمایش داده می‌شود · Web source links shown | پیش از نمایش حذف می‌شد · Dropped before display |
| درس دستور زبان دیگر پرسش‌های «کدام … را» را نمی‌قاپد · Grammar lessons stop hijacking | |
| سلام یا گلایه‌ی پیش از پرسش جدا می‌شود؛ نام ماندگار و «آ» سالم؛ «پیام سوم» · Greeting, name, ordinals | |
| گیرنده و رویدادهای پاراگراف؛ سطر فهرست از خلاصه حذف؛ متن بسیار بلند مثل فایل · Paragraph, TOC, long paste | |
| مسیر مغز بر اساس موتور پاسخ‌دهنده؛ «undefined» نقشه؛ شماره‌ی نسخه · Trace label, map, version | |

سنجش · Evaluation: `e2e/e2e.py` (۴۵ آزمون تعاملی در کروم): پیش از اصلاح ۲۸، پس از آن ۴۵. این مجموعه آزمون توسعه است. `e2e/holdout.js` (۲۸ مورد دیده‌نشده): نسخه‌ی ۳۷ دوازده، نسخه‌ی ۳۸ در نخستین اجرا ۲۶؛ دو خطای باقی‌مانده (هر دو ایمنی) سپس اصلاح شد. وب با پاسخ شبیه‌سازی‌شده آزموده شده، نه اینترنت واقعی؛ OCR، ترجمه‌ی آنلاین و PDF آزموده نشده‌اند.
*45 browser tests: 28 before, 45 after (development set). Unseen set of 28: 12 on v37, 26 on the first v38 run.*

### نسخه ۳۵ · v35
| تغییر · Change | دلیل · Reason |
|---|---|
| زیردستیار صرف و نحو (fa-syntax.js): نهاد، گزاره، نقش‌ها، صفت، فعل، مضاف‌الیه · Morphology and syntax agent | دستور زبان قبلی «می‌خواند» را گذشته می‌گرفت و صفتِ نهاد را به مفعول می‌چسباند · Tense and role errors |
| زیردستیار ریاضی و منطق روی متن (fa-calc.js) · Arithmetic and deduction agent | پرسش ترکیبی جواب نداشت · Combined questions were unanswered |
| پیام «پاراگراف:» اول به دستیار پاراگراف می‌رسد · Paragraph messages are routed first | ماژول‌های دیگر آن را می‌قاپیدند · Other modules intercepted them |

سنجش · Evaluation: `test-sarf30.js` آزمون توسعه است (۳۰/۳۰). آخرین مجموعه‌ی دیده‌نشده پیش از اصلاح: ۱۵ درست، ۷ «نمی‌دانم»، ۸ غلط از ۳۰.
*Development set 30/30; last unseen set of 30 before fixes: 15 correct, 7 abstained, 8 wrong.*

### نسخه ۳۴ · v34
| تغییر · Change | دلیل · Reason |
|---|---|
| دستیار پاراگراف بازنویسی شد: سردستیار (fa-para.js) و خواننده (para-read.js) · Paragraph comprehension rebuilt | موتور قبلی روی ۳۰ پرسش تازه ۹ پاسخ درست داشت · The previous engine answered 9 of 30 new questions |
| پاراگرافِ دارای «سپس» دیگر دو پیام نمی‌شود · Paragraphs are no longer split | پاسخ در برنامه خراب می‌شد · It broke answers in the app |

سنجش · Evaluation: `test-meaning30.js` آزمون توسعه است (۳۰/۳۰). روی متن‌های دیده‌نشده (۳۰ پرسش) ۱۶ درست، ۱۲ «نمی‌دانم»، ۲ غلط؛ موتور قبلی ۱۱ درست، ۴ غلط. قاعده‌محور است و درک آزاد معنا ندارد.
*Development set 30/30; blind set of 30: 16 correct, 12 abstained, 2 wrong (previous engine: 11 correct, 4 wrong).*

### نسخه ۲۸ · v28
| تغییر · Change | دلیل · Reason |
|---|---|
| دستیار پایش خطا (monitor.js) · Error monitor | نویز لاتین و سطرهای فهرست در خلاصه می‌آمد · OCR noise and contents lines leaked into summaries |
| شکستن سطر در نمای متن · Wrapping text view | متن از لبه‌ی صفحه بریده می‌شد · Text was clipped |

### نسخه ۲۷ · v27
| تغییر · Change | دلیل · Reason |
|---|---|
| خلاصه‌ی پنج‌سطحی از سراسر متن با زنجیره‌ی علت (condense.js) · Five-level causal summaries | خلاصه باید کل سند و «چرا» را برساند · Cover the whole document and the why |
| نقشه‌ی زنده با دو تم؛ حذف نمودار Mermaid · Live two-theme map replaces Mermaid | نمودار ناخوانا و جهت دکمه‌ها گیج‌کننده بود · Unreadable, confusing controls |
| بازچینش علمی اندام‌ها؛ زبان به چپ رفت · Lateralisation corrected, syntax moved left | دقت علمی · Accuracy |
| کلید OCR · OCR switch | صفحه‌های تصویری بی‌صدا جا می‌ماندند · Image pages were silently missed |
| بازتاب ایمنی، مشاور، مرور فعال · Safety reflex, advisor, active recall | مشاوره و مطالعه · Counsel and study |
| سقف‌های تازه · Raised limits | کار طولانی‌تر · Longer sessions |

### نسخه ۲۶ · v26
| تغییر · Change | دلیل · Reason |
|---|---|
| فهم بیان طبیعی خلاصه و نکته (file-intent.js) · Natural summary phrasing | «خلاصه فایل آخر که ارسال شد» گزارش وظیفه برمی‌گرداند · Returned a task report |
| درخواستِ فقط‌خلاصه دیگر برنامه‌ی چندنیتی نیست · Summary-only requests are not planned | برنامه‌ریز جواب واقعی نمی‌داد · No real answer |
| ماندن آخرین فایل پس از بارگذاری دوباره (focus.js) · Last file survives reload | کانون فایل گم می‌شد · Focus was lost |
| نقشه‌ی اندام‌ها و جسم پینه‌ای (anatomy.js، cortex.js) · Organ map and wiring | ماژولاریتی، مسیر قابل‌دیدن، مهار خطای اندام فرعی · Modularity, trace, fault isolation |

### نسخه ۲۵ · v25
| تغییر · Change | دلیل · Reason |
|---|---|
| دستیار تلفیق (fusion.js) با زیردستیارهای فهم، بازیاب، اثبات‌گر و داور؛ دستور «تلفیق: …» · Fusion assistant with sub-agents | هم‌راستایی کتاب، منبع، حافظه، BM25 و منطق · Align retrieval, memory and logic |
| پیگیری سؤال («بیشتر توضیح بده»، «کاربردش چیست») و اثبات از گفته‌های کاربر · Follow-ups and proofs from conversation | فهم پرسش وابسته به گفتگو · Context-dependent prompts |
| BM25 + سه‌حرفی + بازخورد شبه‌مرتبط با RRF · Rank fusion | بازیابی مقاوم‌تر (هنوز ارزیابی کمّی نشده) · More robust retrieval (not yet benchmarked) |
| حجم لمسی هر لایه و هر منبع (memory-size.js)؛ جداکردن داده‌ی نمونه · Touchable sizes; sample records shown apart | شفافیت گزارش · Honest reporting |

### نسخه ۲۴ · v24
| تغییر · Change | دلیل · Reason |
|---|---|
| حافظه‌ی رویدادی و معنایی تا ۱۰۰ پیام (session-memory.js): «پیام ۵ چه بود»، «درباره‌ی X چه گفتیم»، «خلاصه گفتگو»، «اسم من چیست» · Episodic and semantic working memory | پاسخ‌گویی به کل گفتگو · Answer about the whole conversation |
| نمایشگر حافظه‌ی کاری؛ پاک‌شدن با چت جدید · Working-memory meter, cleared on new chat | دیده‌شدن مصرف حافظه · Make usage visible |
| کش LRU با TTL برای «وب:» و «عمیق:»، نسخه‌ی قبلی هنگام قطعی · LRU web cache, stale-if-error | کم‌کردن درخواست شبکه · Fewer network requests |
| صف سریالی پیام‌ها · Serial message queue | پیام‌های پشت‌سرهم به نوبت اجرا شوند · Process messages in order |
| «خلاصه بده از فایل بالا» به خواننده می‌رسد · Natural summary phrasing | به برنامه‌ریز چندنیتی می‌رفت · It went to the planner |

### نسخه ۲۳ · v23
| تغییر · Change | دلیل · Reason |
|---|---|
| خلاصه‌ی کامل در ۶ تا ۲۰ بخش، متناسب با تعداد صفحه؛ «خلاصه کتاب در ۷ بخش» و دکمه‌های ➖ ➕ · Proportional, adjustable multi-section summary | خلاصه‌ی قبلی کوتاه بود · The earlier summary was too short |
| جمله‌ها بریده نمی‌شوند؛ نشانه‌های خراب فونت (▤) پاک می‌شوند · No truncation; broken bullet glyphs removed | متن در گوشی ناخوانا و ناقص دیده می‌شد · Seen broken on the phone |
| دکمه‌ی «📕 متن کامل» · Full-text reader button | خواندن کل فایل با یک لمس · Read the whole file with one tap |
| خط «📌 منبع» با نام فایل و شماره‌ی صفحه‌ها · Exact source line | استناد در کار دانشگاهی · Academic citation |
| «گزارش حافظه» و حجم هر منبع (storage.js) · Storage report | دانستن اینکه چه چیزی چقدر جا گرفته · Show what occupies space |
| CONTRIBUTING.md و این جدول‌ها · Contributor guide and history | مستندسازی پژوهش · Research documentation |

### نسخه ۲۲ · v22
| تغییر · Change | دلیل · Reason |
|---|---|
| دستیار خواننده (reader.js): خلاصه، موضوع، فصل، فهرست، نکته‌ها، پرسش از فایل · Reader assistant | سؤال درباره‌ی PDF از اینترنتِ بی‌ربط جواب می‌گرفت · PDF questions got unrelated web answers |
| جواب خودکار به سؤالِ همراه فایل · Deferred answer to the attached question | سؤال همراه PDF کنار گذاشته می‌شد · It was being dropped |
| واژه‌نامه‌ها، حل‌کننده‌ها و منطق داخلی در خواننده · Lexicons, solvers, logic | تقویت فهم و استدلال بدون مدل بیرونی · Stronger answers without external models |
| حالت پژوهشی (research.js): API، MyMemory، امبدینگ و OCR خاموش · Research mode | پژوهش دانشگاهی بدون مدل بیرونی؛ PDF اسکنی خوانده نمی‌شود · No external models; scanned PDFs are not read |

### نسخه ۲۱ · v21
شماره‌ی کش `sw.js` برابر v21.0 بود؛ فهرست تغییرها در مخزن ثبت نشده است.
The service-worker cache was v21.0; no change list was recorded.

### نسخه ۲۰ · v20
| تغییر · Change | کاربرد · Purpose |
|---|---|
| کتابخانه‌ی چندکتابی · Multi-book library | نگه‌داشتن چند کتاب با شماره · Keep several numbered books |
| ترجمه‌ی کامل سند (doc-translate.js) · Whole-document translation | ترجمه‌ی صفحه‌به‌صفحه و دانلود؛ در حالت پژوهشی خاموش · Page-by-page; off in research mode |

### نسخه‌های پیشین · Earlier versions
دلیل‌ها فقط تا جایی نوشته شده که از مستندات مخزن برمی‌آید. · Purposes are stated only as far as the repository documents them.

| نسخه · Version | تغییر · Change |
|---|---|
| v18 | روتر چندنیتی، کالیبراسیون اطمینان، تقویت تجزیه و منطق فارسی، اصلاح OCR، کانتکست بلندتر، ۶ لایه‌ی حافظه (از test-v18.js) · Multi-intent router, calibration, parser/logic upgrades, longer context, 6-layer memory |
| v16 | آزمون منطق شرطی و شواهد (test-v16.js) · Conditional logic and evidence tests |
| v11 | پروژه‌های کدنویسی، اصلاح خطای نحوی، کنواس · Coding projects, syntax fixes, canvas |
| v10 | دستیار کدنویسی و کنواس · Coding assistant and canvas |
| v9 | دستیار دستور زبان و توکنایزر · Grammar and tokenizer assistants |
| v8 | دستیار وب · Web assistant |
| v7 | توکن فارسی خوانا · Readable Persian tokens |
| v6 | مسیریاب ریاضی و منطق · Math and logic routing |
| v5 | بازیابی معنایی · Semantic retrieval |
| v1–v4, v12–v15, v17, v19 | ثبت نشده · Not recorded |

## حجم فایل‌ها · File sizes
نسخه‌ی ۲۷، بدون README.md: **165 فایل — 6.09 MB**

<details><summary>فهرست کامل · Full list</summary>

| File | Size |
|---|---|
| `alireza-yazdi-mini.bin` | 4.15 MB |
| `chunks.js` | 461.6 KB |
| `lex-fa-syn.json` | 179.9 KB |
| `alireza-yazdi-atlas-train.jsonl` | 105.2 KB |
| `atlas-data.js` | 104.9 KB |
| `neurosym.js` | 95.5 KB |
| `icon-512.png` | 51.5 KB |
| `alireza-yazdi-mini.json` | 49.0 KB |
| `icon-maskable-512.png` | 42.1 KB |
| `fa-lex.js` | 30.6 KB |
| `reader.js` | 29.5 KB |
| `reason.js` | 23.0 KB |
| `fa-logic.js` | 22.0 KB |
| `coder-projects.js` | 20.8 KB |
| `router.js` | 20.7 KB |
| `knowledge.js` | 17.9 KB |
| `coder-site.js` | 17.6 KB |
| `hybrid.js` | 16.9 KB |
| `nader-lex.json` | 16.6 KB |
| `book.js` | 16.2 KB |
| `icon-192.png` | 16.0 KB |
| `fa-parse.js` | 15.6 KB |
| `doc-translate.js` | 14.1 KB |
| `apple-touch-icon.png` | 13.6 KB |
| `test-v18.js` | 13.2 KB |
| `assistant.js` | 12.7 KB |
| `index.html` | 12.4 KB |
| `chat-steps.js` | 12.2 KB |
| `semantic.js` | 11.3 KB |
| `skills.js` | 10.8 KB |
| `web.js` | 10.8 KB |
| `llm-worker.js` | 10.6 KB |
| `logic-parse.js` | 10.3 KB |
| `fusion.js` | 10.0 KB |
| `session-memory.js` | 9.9 KB |
| `engine.js` | 9.8 KB |
| `model-manager.js` | 9.8 KB |
| `mathx.js` | 9.7 KB |
| `coder-fix.js` | 9.5 KB |
| `attach.js` | 9.5 KB |
| `translator.js` | 9.2 KB |
| `evidence.js` | 8.9 KB |
| `canvas.js` | 8.9 KB |
| `exam.js` | 8.6 KB |
| `expert-lang.js` | 8.6 KB |
| `style.css` | 8.5 KB |
| `map-cinema.svg` | 8.5 KB |
| `scales.js` | 8.4 KB |
| `lex-fa-en.json` | 8.4 KB |
| `map-minimal.svg` | 8.4 KB |
| `chat-files.js` | 8.1 KB |
| `grammar.js` | 7.9 KB |
| `agents.js` | 7.9 KB |
| `coder.js` | 7.7 KB |
| `RESEARCH.md` | 7.6 KB |
| `app.js` | 7.6 KB |
| `chat-view.js` | 7.1 KB |
| `storage.js` | 6.9 KB |
| `condense.js` | 6.6 KB |
| `planner.js` | 6.5 KB |
| `anatomy.html` | 6.4 KB |
| `turing.html` | 6.2 KB |
| `learn.js` | 6.1 KB |
| `chat-chips.js` | 6.0 KB |
| `coder-lib.js` | 6.0 KB |
| `logic-engine.js` | 5.9 KB |
| `fa-token.js` | 5.7 KB |
| `memory-manager.js` | 5.5 KB |
| `test-reader.js` | 5.1 KB |
| `sources-ui.js` | 5.0 KB |
| `natural.js` | 4.9 KB |
| `chat-settings.js` | 4.9 KB |
| `tone.js` | 4.9 KB |
| `sources.js` | 4.9 KB |
| `lang-en.json` | 4.6 KB |
| `lex-fa-ant.json` | 4.5 KB |
| `anatomy.js` | 4.4 KB |
| `test-logic.js` | 4.4 KB |
| `test-coder.js` | 4.3 KB |
| `logic-solve.js` | 4.3 KB |
| `chat-controller.js` | 4.3 KB |
| `conversation-manager.js` | 4.3 KB |
| `test-reason.js` | 4.2 KB |
| `chat-intents.js` | 4.0 KB |
| `tokenizer.js` | 4.0 KB |
| `norm.js` | 3.8 KB |
| `test-brain.js` | 3.8 KB |
| `CONTRIBUTING.md` | 3.7 KB |
| `brain-map.js` | 3.7 KB |
| `sw.js` | 3.7 KB |
| `exam-sample-1.txt` | 3.4 KB |
| `test.js` | 3.4 KB |
| `lab.js` | 3.2 KB |
| `test-semantic.js` | 3.2 KB |
| `brain.js` | 3.2 KB |
| `agent-executor.js` | 3.1 KB |
| `logic-lex.js` | 3.1 KB |
| `lang-fa.json` | 3.0 KB |
| `math-notes.json` | 2.9 KB |
| `wordmath.js` | 2.9 KB |
| `test-token.js` | 2.5 KB |
| `brain-intent.js` | 2.5 KB |
| `test-web.js` | 2.4 KB |
| `test-session.js` | 2.4 KB |
| `exam-solvers.js` | 2.4 KB |
| `test-doc-translate.js` | 2.4 KB |
| `test-parser.js` | 2.3 KB |
| `bm25.js` | 2.3 KB |
| `cortex.js` | 2.3 KB |
| `test-cortex.js` | 2.2 KB |
| `bench.js` | 2.2 KB |
| `test-fusion.js` | 2.1 KB |
| `eval-retrieval.js` | 2.1 KB |
| `task-planner.js` | 2.1 KB |
| `idb-store.js` | 2.1 KB |
| `logic-cond.js` | 2.1 KB |
| `expert-core.js` | 2.1 KB |
| `test-sources.js` | 2.0 KB |
| `test-grammar.js` | 2.0 KB |
| `test-condense.js` | 1.9 KB |
| `eval-decoding.js` | 1.9 KB |
| `study.js` | 1.9 KB |
| `test-chat.js` | 1.9 KB |
| `file-intent.js` | 1.8 KB |
| `logic-form.js` | 1.8 KB |
| `memory-size.js` | 1.8 KB |
| `test-hybrid.js` | 1.6 KB |
| `exam-sample-2.txt` | 1.6 KB |
| `test-book.js` | 1.6 KB |
| `chat-book.js` | 1.6 KB |
| `editor.js` | 1.6 KB |
| `safety.js` | 1.5 KB |
| `test-learn.js` | 1.5 KB |
| `modes.js` | 1.4 KB |
| `brain-setup.js` | 1.4 KB |
| `test-agents.js` | 1.4 KB |
| `advisor.js` | 1.3 KB |
| `bench-dev.txt` | 1.3 KB |
| `test-exam.js` | 1.3 KB |
| `quality.js` | 1.3 KB |
| `ocr-switch.js` | 1.2 KB |
| `memory-samples.js` | 1.2 KB |
| `eval-semantic.js` | 1.2 KB |
| `test-router.js` | 1.1 KB |
| `memory.js` | 1.1 KB |
| `.github/workflows/unzip.yml` | 1.1 KB |
| `bench-test.txt` | 1.0 KB |
| `test-scales.js` | 1.0 KB |
| `focus.js` | 1.0 KB |
| `eval-exam.js` | 0.9 KB |
| `test-assistant.js` | 0.9 KB |
| `tool-registry.json` | 0.8 KB |
| `test-planner.js` | 0.8 KB |
| `test-v16.js` | 0.7 KB |
| `server.js` | 0.7 KB |
| `conversation.js` | 0.7 KB |
| `manifest.webmanifest` | 0.7 KB |
| `test-html.js` | 0.6 KB |
| `research.js` | 0.5 KB |
| `package.json` | 0.4 KB |
| `eval-results.txt` | 0.4 KB |
| `pwa.js` | 0.3 KB |
| `eval-decoding-results.txt` | 0.3 KB |
| `gen-map.js` | 0.2 KB |
| `metadata.json` | 0.2 KB |

</details>

## جزئیات فنی · Technical notes
Persian chat assistant by Alireza Pourhossein Yazdi. Flat, static, runs fully in the browser.

- Neuro-symbolic logic (`neurosym.js`): a small neural word tagger turns Persian sentences into facts and rules; a forward-chaining engine (modus ponens / tollens, negation, contradiction, open world) answers with a proof. The tagger is trained on synthetic sentences only, separately from the language model; check the shown parse for free-form wording
- Rule-based math and comparison logic, teachable memory, formula tools with acceptance tests
- Knowledge extracted from THE AI ATLAS v3 (190 entries, `atlas-data.js`)
- Template-based interactive story mode
- In-browser inference for Yazdi LM (`llm-worker.js`, int8 + byte-level BPE)
- Bundled model `alireza-yazdi-mini`: 4.3M params, 4 layers, trained from scratch on atlas Q&A + chat pairs.
  On 60 sampled atlas questions in a phrasing held out of training: 58/60 without a source, 60/60 with the source in the prompt
  (greedy decoding, match = character similarity > 0.8). The facts themselves were in the training set;
  this measures robustness to phrasing, not general knowledge.

Run: GitHub Pages, all files in the repo root (no build, no server). Installable PWA, works offline after the first load.
After editing any app file, bump `VERSION` in `sw.js`.

Tests (Node.js): `node test.js` for the core suite, all suites: `for f in test*.js; do node "$f"; done`

## Hybrid layer (Dec 2026)
- `hybrid.js`: Persian normalizer (آ/ا, می‌شود variants), BM25 + trigram retrieval with fuzzy membership, learnable weight vector (👍/👎), taught synonyms/antonyms, conversation-topic follow-ups, export of taught memory as training data.
- `llm-worker.js`: memory-augmented decoding (mixture of model and retrieved-passage copy distribution).
- Research notes, decisions and results: `RESEARCH.md`. Reproduce: `node eval-retrieval.js`, `node eval-decoding.js 40`, `node test-hybrid.js`.

## Learning from text
`learn.js` turns pasted text into concepts, scales, Q/A pairs or notes; `editor.js` adds add/edit/delete in settings. Test: `node test-learn.js`
`reason.js`: and / or, proof by cases, truth-teller and liar puzzles. Test: `node test-reason.js`
`mathx.js`: exact discrete math and linear algebra. `sources.js` / `sources-ui.js`: user sources (text, PDF, JSON) answered by quotation; `math-notes.json` is a starter note. Test: `node test-sources.js`
Parser: `fa-lex.js` (normalize, verbs), `fa-parse.js` (roles), `fa-logic.js` (first-order logic and proof). Chat: `تجزیه: …`, `منطق: …`. Rule-based. Test: `node test-parser.js`

## Attachments
`attach.js`: images, camera, files and video/audio. External vision models are disabled in research mode; OCR has its own switch (v27). Video/audio are played, not analysed.

## Book reading (scanned PDF)
`book.js`: attach a PDF in chat. Text pages are kept in IndexedDB; scanned pages are read only when the OCR switch is on; answers quote the page and show its image. Reading is resumable. OCR garbles formulas, so check the page image. Do not commit copyrighted books to the repo. Test: `node test-book.js`

## Exam questions
`exam.js`: paste 4-option questions (optional line `پاسخ: n`) for answers with evidence, abstention and a konkur score. Test: `node test-exam.js`

## Manager model and lab
`router.js`: tiny on-device classifier that maps free phrasing to math tools. `lab.js`: `ویکی: موضوع` adds Persian Wikipedia intros (CC BY-SA) to sources; `ساخت داده 2` downloads a math JSONL. Test: `node test-router.js`

## Semantic retrieval (v5)
`semantic.js`: noise cleaning, short overlapping passages, BM25+ with typo and synonym expansion, definition/example intent, proximity, de-duplication, sentence extraction. Used by `sources.js` and `book.js`. Test: `node test-semantic.js`

## Assistant (v6)
`assistant.js` routes exact math, logic commands, and arguments. Arguments are solved by `logic-*.js`, `reason.js` and `fa-logic.js`; disagreeing verdicts are reported, not guessed. Tests: `node test-logic.js`, `node test-assistant.js`

## v7
`fa-token.js`: readable Persian tokens (role, stem, tense, negation), colloquial spelling; used by `logic-lex.js`. Chat: `توکن: …`. Test: `node test-token.js`

## Web assistant (v8)
`web.js`: `وب: …` searches Wikipedia, `بخوان: URL` reads a page (direct, else r.jina.ai after consent), `استنتاج: …` proves yes/no from page sentences the parser fully understands. Page text is data only. Test: `node test-web.js`

## Grammar and tokenizer assistants (v9)
`grammar.js` (`دستور:` `ویرایش:`), `tokenizer.js` (`توکن:` `پاکسازی:`, PDF cleanup used by retrieval). Test: `node test-grammar.js`

## Coding assistant and canvas (v10)
`coder.js` + `coder-site.js` (site generator) + `coder-lib.js` (algorithms), `canvas.js` (sandboxed preview, edit, copy, download). Fixes `وب:` load-order crash. Test: `node test-coder.js`

## v11
`coder-projects.js` (WebGL, Vite, Angular, Python, CSS, JS, WebAssembly), `coder-fix.js` (safe syntax fixes), canvas with per-file typing, error capture, zip. Test: `node test-coder.js`

## Assistant tree
`agents.js`: nested assistants with synonyms, negation and live tests. Chat: `دستیارها`, `مسیر: …`, `آزمایش دستیارها`. Test: `node test-agents.js`

## Chat layer
`app.js` only wires modules. `chat-controller.js` runs one message through the ordered steps in `chat-steps.js` (first non-null answer wins). `chat-intents.js` handles greetings; `chat-view.js` draws messages; `chat-book.js`, `chat-files.js`, `chat-chips.js`, `chat-settings.js` cover the rest. To add a capability, write a step returning `{ reply, finish: 'agent' }` or `null` and place it in the list at the end of `chat-steps.js`. Test: `node test-chat.js`

## Brain and experts
`brain-intent.js` turns a message into language + flags. `brain.js` asks every expert for a bid, runs only the strong ones (and their sub-experts) and keeps the best answer. Experts: `expert-core.js` (help, math, logic), `expert-lang.js` (dictionary, spelling, grammar rules, English checker). Register new ones in `brain-setup.js`. Knowledge packs (`lex-fa-en.json`, `lang-fa.json`, `lang-en.json`) load only when needed; keep each under 200 KB. Anything no expert claims goes to the previous chain in `chat-steps.js`. Test: `node test-brain.js`

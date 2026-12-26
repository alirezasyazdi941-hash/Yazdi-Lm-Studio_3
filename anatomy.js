/* نقشه‌ی بدن: هر فایل دقیقاً عضو یک اندام است (test-cortex.js بررسی می‌کند).
   فایل تازه = یک نام در فهرست اندام خودش. */
(function (root) {
  const SIDES = { left: 'غالباً چپ', right: 'غالباً راست', both: 'دوطرفه', body: 'خارج از قشر' };
  // x,y: جای اندام در نمای بالا (جلو بالاست)؛ چپِ تصویر = نیم‌کره‌ی چپ
  const organ = (id, side, x, y, title, role, science, files) => ({ id, side, x, y, title, role, science, files: files.split(' ') });
  const ORGANS = [
    organ('frontal', 'both', 500, 120, 'قشر پیش‌پیشانی', 'برنامه‌ریزی و تصمیم', 'کارکردهای اجرایی در هر دو نیم‌کره', 'router router-hub planner task-planner agent-executor advisor'),
    organ('language', 'left', 250, 260, 'نواحی زبانی (بروکا و ورنیکه)', 'دستور زبان، واژه و ترجمه', 'پردازش نحو و واژه در بیشتر افراد چپ‌غالب است', 'norm fa-lex fa-token tokenizer grammar translator doc-translate expert-lang scales'),
    organ('prosody', 'right', 750, 260, 'گیجگاهی–پیشانی راست', 'لحن، کنایه، داستان و رابطه', 'آهنگ گفتار و بافت اجتماعی سهم راستِ پررنگی دارد', 'tone natural skills modes chat-intents'),
    organ('logic', 'left', 250, 420, 'شبکه‌ی پیشانی–آهیانه', 'منطق و اثبات', 'استدلال قیاسی شبکه‌ای و اندکی متمایل به چپ است', 'reason fa-logic fa-parse logic-lex logic-form logic-parse logic-solve logic-engine logic-cond neurosym evidence exam exam-solvers lab quality'),
    organ('math', 'both', 750, 420, 'شیار درون‌آهیانه‌ای', 'عدد و ریاضی', 'حس عدد دوطرفه است', 'mathx wordmath'),
    organ('motor', 'both', 500, 340, 'قشر حرکتی و مخچه (پاها)', 'کدنویسی: تبدیل قصد به اجرا', 'استعاره: کد به «حرکت» تشبیه شده است', 'coder coder-lib code-kit coder-site coder-projects coder-fix canvas'),
    organ('discourse', 'both', 750, 580, 'شبکه‌ی فهم گفتمان', 'خلاصه و زنجیره‌ی علت', 'فهم متن بلند هر دو نیم‌کره را درگیر می‌کند', 'condense discourse freechat fa-verb para-read fa-syntax fa-calc fa-para'),
    organ('vision', 'left', 250, 700, 'قشر بینایی و ناحیه‌ی خواندن', 'فایل، کتاب، OCR', 'دیدن دوطرفه و شناخت واژه‌ی نوشتاری چپ‌غالب است', 'attach book reader file-intent focus ocr-switch sources sources-ui chat-files chat-book semantic bm25'),
    organ('cingulate', 'both', 500, 180, 'قشر کمربندی قدامی', 'پایش خطا و اعلام تردید', 'در پایش خطا و تعارض نقش دارد؛ ماژول فقط استعاره‌ای مهندسی از آن است', 'monitor'),
    organ('memory', 'both', 500, 600, 'هیپوکامپ', 'حافظه و مرور فعال', 'ساخت خاطره‌ی تازه به هیپوکامپ وابسته است', 'memory memory-manager fastmem memory-samples idb-store session-memory conversation conversation-manager storage memory-size fusion learn editor study'),
    organ('amygdala', 'both', 500, 500, 'بادامه', 'بازتاب ایمنی', 'در تشخیص تهدید نقش دارد', 'safety'),
    organ('thalamus', 'both', 500, 420, 'تالاموس', 'رساندن پیام به اندام درست', 'ایستگاه تقویت و مسیریابی پیام‌ها', 'brain-intent brain expert-core brain-setup agents hybrid engine assistant model-manager chat-controller chat-steps'),
    organ('callosum', 'both', 500, 230, 'جسم پینه‌ای', 'اتصال دو نیم‌کره', 'دسته‌ی بزرگ رشته‌های میان دو نیم‌کره', 'anatomy cortex'),
    organ('heart', 'body', 500, 900, 'قلب و شریان‌ها', 'وب و دانسته‌ها', 'استعاره: خون‌رسانیِ داده', 'web knowledge atlas-data chunks research'),
    organ('skin', 'body', 180, 900, 'پوست', 'ظاهر و راه‌اندازی', 'استعاره: مرز با کاربر', 'app chat-view chat-chips chat-settings pwa brain-map')
  ];
  const byId = id => ORGANS.find(o => o.id === id);
  const describe = () => ['left', 'right', 'both', 'body'].map(side =>
    `**${SIDES[side]}**\n` + ORGANS.filter(o => o.side === side).map(o => `• ${o.title}: ${o.role}`).join('\n')).join('\n\n');
  const api = { ORGANS, SIDES, byId, describe };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Anatomy = api;
})(typeof window !== 'undefined' ? window : globalThis);

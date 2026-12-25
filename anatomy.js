/* نقشه‌ی بدن: هر فایل دقیقاً عضو یک اندام است (test-cortex.js بررسی می‌کند).
   فایل تازه = یک نام در فهرست اندام خودش. */
(function (root) {
  const organ = (id, side, title, role, files) => ({ id, side, title, role, files: files.split(' ') });
  const ORGANS = [
    organ('eyes', 'چپ', 'چشم‌ها', 'خواندن فایل، کتاب، تصویر و خلاصه', 'attach book reader file-intent focus sources sources-ui chat-files chat-book semantic bm25'),
    organ('logic', 'چپ', 'استدلال', 'ریاضی، منطق، آزمون و اثبات', 'mathx wordmath reason fa-logic fa-parse logic-lex logic-form logic-parse logic-solve logic-engine logic-cond neurosym evidence exam exam-solvers lab quality'),
    organ('plan', 'چپ', 'برنامه‌ریز', 'چندنیتی و وابستگی وظیفه‌ها', 'router planner task-planner agent-executor'),
    organ('legs', 'چپ', 'پاها', 'کدنویسی و کنواس', 'coder coder-lib coder-site coder-projects coder-fix canvas'),
    organ('tongue', 'راست', 'زبان', 'دستور زبان، ترجمه و متن', 'norm fa-lex fa-token tokenizer grammar translator doc-translate expert-lang chat-intents scales'),
    organ('art', 'راست', 'لحن و هنر', 'لحن، گفتار طبیعی، داستان و حالت‌ها', 'tone natural skills modes'),
    organ('heart', 'هر دو', 'قلب', 'وب و حافظه', 'web memory memory-manager memory-samples idb-store session-memory conversation conversation-manager storage memory-size fusion learn editor'),
    organ('knowledge', 'هر دو', 'دانسته‌ها', 'دانش همراه برنامه', 'knowledge atlas-data chunks research'),
    organ('callosum', 'هر دو', 'جسم پینه‌ای', 'اتصال دو نیم‌کره و فرمان خروجی', 'anatomy cortex brain-intent brain expert-core brain-setup agents hybrid engine assistant model-manager chat-controller chat-steps'),
    organ('skin', '—', 'پوسته', 'ظاهر و راه‌اندازی', 'app chat-view chat-chips chat-settings pwa')
  ];
  const byId = id => ORGANS.find(o => o.id === id);
  const describe = () => ['راست', 'چپ', 'هر دو'].map(side =>
    `**${side === 'هر دو' ? 'اتصال و مشترک' : 'نیم‌کره‌ی ' + side}**\n` +
    ORGANS.filter(o => o.side === side).map(o => `• ${o.title}: ${o.role} (${o.files.length.toLocaleString('fa')} ماژول)`).join('\n')).join('\n\n');
  const api = { ORGANS, byId, describe };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Anatomy = api;
})(typeof window !== 'undefined' ? window : globalThis);

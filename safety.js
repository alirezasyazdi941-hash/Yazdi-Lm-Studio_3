/* بادامه (آمیگدال): بازتاب ایمنی، پیش از همه‌ی موتورها. تشخیص واژه‌ای است و کامل نیست. */
(function (root) {
  const RISK = /خود ?کشی|خودمو? (را )?(بکشم|می ?کشم)|می ?خوا(م|هم) بمیرم|به خودم آسیب|خودزنی|دیگه نمی ?خوا(م|هم) زنده|suicide|kill myself/i;
  // پرسش درسی و پژوهشی را بحران حساب نمی‌کند
  const STUDY = /پژوهش|مقاله|آمار|پیشگیری|تعریف|research|prevention/i;
  function check(text) {
    const s = String(text || '').replace(/ي/g, 'ی').replace(/\u200c/g, ' ');
    if (!RISK.test(s) || STUDY.test(s)) return null;
    return {
      src: 'ایمنی', steps: ['بازتاب ایمنی'],
      text: 'حالت مهم است و لازم نیست تنها باشی. همین حالا با یک آدم واقعی حرف بزن.\n\nدر ایران: ۱۲۳ (اورژانس اجتماعی) · ۱۴۸۰ (مشاوره‌ی بهزیستی) · ۱۱۵ (اورژانس پزشکی)\nدر اروپا: ۱۱۲\n\nاگر خطر نزدیک است، اول با اورژانس تماس بگیر و از کسی که به او اعتماد داری بخواه پیشت بماند.\nالان در امانی؟'
    };
  }
  const api = { check };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Safety = api;
})(typeof window !== 'undefined' ? window : globalThis);

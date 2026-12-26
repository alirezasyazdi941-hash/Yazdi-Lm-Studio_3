/* پوست ← نقاشی نقشه‌ی مغز (SVG) از روی anatomy.js. نمای بالا: جلو بالا، چپِ تصویر نیم‌کره‌ی چپ. */
(function (root) {
  const A = typeof module !== 'undefined' && module.exports ? require('./anatomy.js') : root.Anatomy;
  const SHORT = { cingulate: 'پایش خطا', frontal: 'برنامه‌ریزی', language: 'زبان و دستور', prosody: 'لحن و داستان', logic: 'منطق', math: 'ریاضی', motor: 'کدنویسی (پاها)', discourse: 'فهم و خلاصه', vision: 'خواندن', memory: 'حافظه', amygdala: 'ایمنی', thalamus: 'مسیریاب', callosum: 'جسم پینه‌ای', heart: 'قلب: وب و داده', skin: 'پوست: ظاهر' };
  const THEMES = {
    cinema: { bg: '#05060d', brain: '#10132a', edge: '#6d5efc', text: '#eef0ff', nerve: '#38e1ff', blood: '#ff3d6e', left: '#38bdf8', right: '#f472b6', both: '#a78bfa', body: '#fb7185', glow: true },
    minimal: { bg: '#ffffff', brain: '#f6f7f9', edge: '#c9ced8', text: '#171a21', nerve: '#2563eb', blood: '#dc2626', left: '#2563eb', right: '#c2410c', both: '#475569', body: '#be123c', glow: false }
  };
  const curve = (a, b, bend) => `M${a.x} ${a.y} Q${(a.x + b.x) / 2 + bend} ${(a.y + b.y) / 2 - Math.abs(bend) / 3} ${b.x} ${b.y}`;

  function svg(theme = 'cinema') {
    const t = THEMES[theme] || THEMES.cinema, hub = A.byId('thalamus'), heart = A.byId('heart');
    const text = (x, y, s, size = 27, extra = '') => `<text x="${x}" y="${y}" direction="rtl" text-anchor="middle" font-size="${size}" fill="${t.text}" ${extra}>${s}</text>`;
    const others = A.ORGANS.filter(o => !['thalamus', 'heart'].includes(o.id));
    const arteries = A.ORGANS.filter(o => o.id !== 'heart').map(o => `<path class="artery" data-to="${o.id}" d="${curve(heart, o, (o.x - 500) * .9)}"/>`).join('');
    const nerves = others.map(o => `<path class="nerve" data-to="${o.id}" d="${curve(hub, o, (o.x - 500) * .15 + (o.x === 500 ? 70 : 0))}"/>`).join('');
    const nodes = A.ORGANS.map(o => `<g class="organ" data-id="${o.id}" tabindex="0" role="button" aria-label="${o.title}"><circle cx="${o.x}" cy="${o.y}" r="46" fill="transparent"/><circle class="dot" cx="${o.x}" cy="${o.y}" r="20" fill="${t[o.side]}"/>${text(o.x, o.y + 50, SHORT[o.id], 32, `paint-order="stroke" stroke="${t.brain}" stroke-width="7"`)}</g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" direction="ltr" font-family="Vazirmatn,Tahoma,system-ui,sans-serif">
<style>path{fill:none}.nerve{stroke:${t.nerve};stroke-width:3;stroke-dasharray:3 16;stroke-linecap:round;opacity:.75;animation:flow 1.4s linear infinite}
.artery{stroke:${t.blood};stroke-width:2.5;stroke-dasharray:26 60;opacity:.35;animation:flow 3s linear infinite}
.organ{cursor:pointer;outline:none}.organ .dot{${t.glow ? 'filter:drop-shadow(0 0 12px currentColor) drop-shadow(0 0 6px ' + t.edge + ');' : ''}}.organ:focus .dot,.organ.on .dot{stroke:${t.text};stroke-width:7}
.on-path{stroke-width:8!important;opacity:1!important}@keyframes flow{to{stroke-dashoffset:-172}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<rect width="1000" height="1000" fill="${t.bg}"/>
<path d="M490 40C300 20 70 170 70 420S270 820 490 800Z M510 40C700 20 930 170 930 420S730 820 510 800Z" style="fill:${t.brain};stroke:${t.edge};stroke-width:3"/>
${arteries}${nerves}${nodes}
${text(190, 75, 'نیم‌کره‌ی چپ', 32, 'font-weight="bold"')}${text(810, 75, 'نیم‌کره‌ی راست', 32, 'font-weight="bold"')}${text(500, 30, '▲ جلو', 22)}
</svg>`;
  }
  const api = { svg, THEMES, SHORT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BrainMap = api;
})(typeof window !== 'undefined' ? window : globalThis);

// node test-fixlong5.js — ۵ تست رفع خطا روی فایل‌های بلند
const assert = require('assert'), cp = require('child_process');
const F = require('./coder-fix.js'), C = require('./coder.js');
const N = 150, seq = Array.from({ length: N }, (_, i) => i);
const tests = [], test = (n, f) => tests.push([n, f]);

test('JavaScript: غلط تایپی، پرانتز و «}» جاافتاده در میانه', () => {
  let src = seq.map(i => `function f${i}(a, b) {\n  const list = [a, b, ${i}];\n  let sum = 0;\n  for (let k = 0; k < list.length; k++) {\n    sum += list[k];\n  }\n  return Math.max(sum, (a + b) * 2);\n}\n`).join('\n');
  const lines = src.split('\n');
  const edit = (i, a, b) => { let n = 0; for (let k = 0; k < lines.length; k++) if (lines[k].includes(a) && n++ === i) { lines[k] = lines[k].replace(a, b); return; } throw Error('inject'); };
  edit(3, 'return', 'retrun'); edit(20, 'function', 'funtion'); edit(40, 'list.length', 'list.lenght');
  edit(55, '(a + b) * 2);', '(a + b) * 2;'); edit(0, 'const list = [a, b, 70];', 'const list = [a, b, 70;'); edit(90, 'k++) {', 'k++ {');
  // حذف «}» پایانی تابع‌های ۱۰۰ و ۱۲۰ و «}» حلقه‌ی تابع ۱۳۰
  for (const [fn, brace] of [[130, '  }'], [120, '}'], [100, '}']]) { const at = lines.findIndex(l => l.startsWith(`function f${fn}(`)); const k = lines.findIndex((l, j) => j > at && l === brace); lines.splice(k, 1); }
  const broken = lines.join('\n'); assert.throws(() => new Function(broken));
  const r = F.fix(broken);
  const got = new Function(r.code + `\nreturn [${seq.map(i => `f${i}(1, 2)`)}];`)();
  assert.deepEqual(got, seq.map(i => Math.max(3 + i, 6)));
});
test('JSON: ویرگول اضافه/جاافتاده، تک‌نقل‌قول، کلید بی‌نقل‌قول، توضیح و براکت', () => {
  const data = { users: seq.map(i => ({ id: i, name: 'کاربر ' + i, active: i % 2 === 0, tags: ['a', 'b'], note: null, url: 'http://x.ir/' + i })) };
  let s = JSON.stringify(data, null, 2);
  let n = 0; s = s.replace(/"name": "([^"]*)"/g, (m, v) => ++n % 9 === 0 ? `name: '${v}'` : m);
  n = 0; s = s.replace(/"active": false/g, m => ++n % 7 === 0 ? '"active": False' : m);
  n = 0; s = s.replace(/"note": null/g, m => ++n % 11 === 0 ? '"note": None' : m);
  n = 0; s = s.replace(/"b"\n/g, m => ++n % 13 === 0 ? '"b",\n' : m);
  n = 0; s = s.replace(/("id": \d+),/g, (m, a) => ++n % 17 === 0 ? a + ' // شناسه' : m);
  n = 0; s = s.replace(/\n    },\n/g, m => ++n === 30 ? '\n    ,\n' : m);   // «}» جاافتاده
  s = s.replace(/\n  \]\n}$/, '');                                            // انتهای بریده
  assert.throws(() => JSON.parse(s));
  const r = F.fix(s); assert.equal(r.lang, 'json');
  assert.deepEqual(JSON.parse(r.code), data);
});
test('HTML: تگ بسته‌نشده و اضافه در ۱۵۰ بخش', () => {
  const body = seq.map(i => `  <section id="s${i}">\n    <h2>عنوان ${i}</h2>\n    <div class="card">\n      <p><span>متن ${i}</span></p>\n      <ul>\n        <li>الف</li>\n        <li>ب</li>\n      </ul>\n    </div>\n  </section>`);
  for (let i = 5; i < N; i += 10) body[i] = body[i].replace('    </div>\n', '');
  for (let i = 7; i < N; i += 15) body[i] = body[i].replace('</span>', '');
  for (let i = 9; i < N; i += 25) body[i] = body[i].replace('</h2>', '</h2></b>');
  const r = F.fix(`<html>\n<head><title>x</title></head>\n<body>\n${body.join('\n')}\n`);
  assert.equal(r.lang, 'html');
  for (const t of ['html', 'body', 'section', 'div', 'span', 'ul', 'h2', 'b']) assert.equal((r.code.match(new RegExp(`<${t}[\\s>]`, 'g')) || []).length, (r.code.match(new RegExp(`</${t}>`, 'g')) || []).length, t);
  assert(/<!doctype/i.test(r.code) && r.code.includes('viewport')); seq.forEach(i => assert(r.code.includes(`متن ${i}<`), 'متن ' + i));
});
test('CSS: «;» و «}» جاافتاده در ۱۵۰ قاعده', () => {
  const rules = seq.map(i => `.item-${i} {\n  margin: ${i}px;\n  color: #333;\n  padding: 4px;\n}`);
  for (let i = 4; i < N; i += 8) rules[i] = rules[i].replace('color: #333;', 'color: #333');
  for (let i = 11; i < N; i += 20) rules[i] = rules[i].replace('\n}', '');
  rules[60] = rules[60].replace('4px;\n}', '4px;\n}\n}');
  const r = F.fix(rules.join('\n\n')); assert.equal(r.lang, 'css');
  let depth = 0; for (const c of r.code) { if (c === '{') depth++; if (c === '}') depth--; assert(depth >= 0 && depth <= 1, 'قاعده‌ی تودرتو'); }
  assert.equal(depth, 0); assert.equal((r.code.match(/\{\s*margin: \d+px;\s*color: #333;\s*padding: 4px;\s*\}/g) || []).length, N);
});
test('PyTorch: دونقطه، پرانتز و غلط تایپی در ۱۵۰ کلاس؛ از مسیر «رفع خطا:»', () => {
  const cls = seq.map(i => `class Block${i}(nn.Module):\n    def __init__(self, dim=${i + 1}):\n        super().__init__()\n        self.fc = nn.Linear(dim, dim)\n        self.act = nn.ReLU()\n\n    def forward(self, x):\n        if x is None:\n            return None\n        return self.act(self.fc(x))\n`);
  for (let i = 2; i < N; i += 9) cls[i] = cls[i].replace('def forward(self, x):', 'def forward(self, x)');
  for (let i = 3; i < N; i += 11) cls[i] = cls[i].replace('nn.Linear(dim, dim)', 'nn.Linear(dim, dim');
  for (let i = 5; i < N; i += 13) cls[i] = cls[i].replace('return None', 'retrun null');
  for (let i = 6; i < N; i += 17) cls[i] = cls[i].replace('if x is None:', 'if x is None');
  const r = C.solve('رفع خطا:\nimport torch\nfrom torch import nn\n\n' + cls.join('\n'));
  assert.equal(r.art.lang, 'py'); assert(r.art.code.split('\n').length > 1400);
  cp.execFileSync('python3', ['-c', 'import ast,sys; ast.parse(sys.stdin.read())'], { input: r.art.code, stdio: 'pipe' });
  assert(!/retrun|null/.test(r.art.code));
});
let f = 0; for (const [n, fn] of tests) try { const t = Date.now(); fn(); console.log('✓', n, `(${Date.now() - t}ms)`); } catch (e) { f++; console.log('✗', n, '→', String(e.message).slice(0, 300)); }
console.log(`\n${tests.length - f}/${tests.length} passed`); process.exit(f ? 1 : 0);

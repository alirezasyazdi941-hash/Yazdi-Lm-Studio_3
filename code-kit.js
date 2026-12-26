/* کتابخانه‌ی کد: JavaScript، JSON، HTML، CSS، PyTorch. هر قطعه: زبان، نام، کلیدها، کد. */
(function (root) {
  const L = [];
  const add = (lang, name, keys, code) => L.push({ lang, name, keys, code: code.trim() + '\n' });
  const js = (n, k, c) => add('js', n, k, c), json = (n, k, c) => add('json', n, k, c), html = (n, k, c) => add('html', n, k, c), css = (n, k, c) => add('css', n, k, c), pt = (n, k, c) => add('pytorch', n, k, c);

  js('مرتب‌سازی سریع', /سریع|quick/i, `
function quickSort(a) {
  if (a.length <= 1) return a;
  const p = a[a.length >> 1];
  return [...quickSort(a.filter(x => x < p)), ...a.filter(x => x === p), ...quickSort(a.filter(x => x > p))];
}`);
  js('مرتب‌سازی ادغامی', /ادغام|merge ?sort/i, `
function mergeSort(a) {
  if (a.length <= 1) return a;
  const m = a.length >> 1, l = mergeSort(a.slice(0, m)), r = mergeSort(a.slice(m)), out = [];
  let i = 0, j = 0;
  while (i < l.length && j < r.length) out.push(l[i] <= r[j] ? l[i++] : r[j++]);
  return out.concat(l.slice(i), r.slice(j));
}`);
  js('جستجوی دودویی', /دودویی|باینری|binary/i, `
function binarySearch(a, x) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] === x) return mid;
    if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}`);
  js('جستجوی سطح اول BFS', /bfs|سطح[\s‌]*اول/i, `
function bfs(graph, start) {
  const seen = new Set([start]), queue = [start];
  for (let i = 0; i < queue.length; i++)
    for (const next of graph[queue[i]] || [])
      if (!seen.has(next)) { seen.add(next); queue.push(next); }
  return queue;
}`);
  js('دایکسترا', /دایکسترا|dijkstra/i, `
function dijkstra(graph, start) {
  const dist = { [start]: 0 }, done = new Set();
  for (;;) {
    let u = null;
    for (const k in dist) if (!done.has(k) && (u === null || dist[k] < dist[u])) u = k;
    if (u === null) return dist;
    done.add(u);
    for (const [v, w] of Object.entries(graph[u] || {}))
      if (!(v in dist) || dist[u] + w < dist[v]) dist[v] = dist[u] + w;
  }
}`);
  js('فیبوناچی', /فیبوناچی|fibonacci/i, `
function fibonacci(n) {
  let a = 0n, b = 1n;
  while (n-- > 0) [a, b] = [b, a + b];
  return a;
}`);
  js('دیبانس و تروتل', /دیبانس|تروتل|debounce|throttle/i, `
function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}
function throttle(fn, ms) {
  let last = 0;
  return (...args) => { const now = Date.now(); if (now - last >= ms) { last = now; fn(...args); } };
}`);
  js('حافظه‌ی نهان LRU', /lru|کش|حافظه[\s‌]*نهان/i, `
class LRU {
  constructor(limit) { this.limit = limit; this.map = new Map(); }
  get(k) {
    if (!this.map.has(k)) return undefined;
    const v = this.map.get(k);
    this.map.delete(k); this.map.set(k, v);
    return v;
  }
  set(k, v) {
    this.map.delete(k); this.map.set(k, v);
    if (this.map.size > this.limit) this.map.delete(this.map.keys().next().value);
  }
}`);
  js('fetch با تلاش دوباره', /fetch|درخواست|retry|تلاش/i, `
async function fetchJSON(url, { retries = 3, timeout = 8000 } = {}) {
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(timeout) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch (e) {
      if (i >= retries) throw e;
      await new Promise(r => setTimeout(r, 2 ** i * 500));
    }
  }
}`);
  js('رویدادپخش‌کن', /رویداد|event|emitter/i, `
class Emitter {
  #events = new Map();
  on(name, fn) { (this.#events.get(name) || this.#events.set(name, new Set()).get(name)).add(fn); return () => this.#events.get(name).delete(fn); }
  emit(name, data) { for (const fn of this.#events.get(name) || []) fn(data); }
}`);

  json('package.json', /package|پکیج/i, `
{
  "name": "my-app",
  "version": "1.0.0",
  "type": "module",
  "scripts": { "start": "node index.js", "test": "node --test" }
}`);
  json('manifest وب‌اپ', /manifest|مانیفست|pwa/i, `
{
  "name": "برنامه‌ی من",
  "short_name": "برنامه",
  "start_url": "./",
  "display": "standalone",
  "dir": "rtl",
  "lang": "fa",
  "icons": [{ "src": "icon-192.png", "sizes": "192x192", "type": "image/png" }]
}`);
  json('JSON Schema', /schema|اسکیما|اعتبارسنج/i, `
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["id", "name"],
  "properties": {
    "id": { "type": "integer", "minimum": 1 },
    "name": { "type": "string", "minLength": 1 }
  },
  "additionalProperties": false
}`);
  json('تنظیمات برنامه', /config|تنظیم/i, `
{
  "theme": "dark",
  "language": "fa",
  "memory": { "limitMB": 8, "sections": ["math", "code", "language"] }
}`);

  const page = body => `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>صفحه</title>
</head>
<body>
${body}
</body>
</html>`;
  html('اسکلت صفحه‌ی راست‌چین', /اسکلت|پایه|boilerplate|صفحه[‌ ]?ی? خالی/i, page('  <main>\n    <h1>سلام</h1>\n  </main>'));
  html('فرم', /فرم|form/i, page('  <form>\n    <label>نام <input name="name" required></label>\n    <label>ایمیل <input type="email" name="email" required></label>\n    <button type="submit">ارسال</button>\n  </form>'));
  html('جدول', /جدول|table/i, page('  <table>\n    <caption>نمره‌ها</caption>\n    <thead><tr><th scope="col">نام</th><th scope="col">نمره</th></tr></thead>\n    <tbody><tr><td>سارا</td><td>19</td></tr></tbody>\n  </table>'));
  html('پنجره‌ی گفتگو', /dialog|مودال|پنجره/i, page('  <button onclick="d.showModal()">باز کن</button>\n  <dialog id="d">\n    <p>سلام</p>\n    <form method="dialog"><button>بستن</button></form>\n  </dialog>'));
  html('ناوبری', /ناوبری|منو|nav/i, page('  <header>\n    <nav>\n      <ul>\n        <li><a href="#home">خانه</a></li>\n        <li><a href="#about">درباره</a></li>\n      </ul>\n    </nav>\n  </header>'));

  css('ریست پایه', /ریست|reset|پایه/i, `
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; line-height: 1.7; font-family: system-ui, sans-serif; }
img, video { max-width: 100%; display: block; }`);
  css('وسط‌چین', /وسط|center|flex/i, `
.center {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100dvh;
}`);
  css('شبکه‌ی واکنش‌گرا', /شبکه|grid|گرید|واکنش/i, `
.grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(min(16rem, 100%), 1fr));
}`);
  css('حالت تیره', /تیره|dark|تم/i, `
:root { --bg: #ffffff; --fg: #111111; }
@media (prefers-color-scheme: dark) {
  :root { --bg: #111111; --fg: #eeeeee; }
}
body { background: var(--bg); color: var(--fg); }`);
  css('چرخنده‌ی بارگذاری', /چرخ|spinner|loading|لودر|بارگذاری/i, `
.spinner {
  width: 2rem;
  aspect-ratio: 1;
  border: 4px solid #ccc;
  border-top-color: #333;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }`);

  pt('حلقه‌ی آموزش', /حلقه|آموزش|train/i, `
import torch
from torch import nn


def train(model, loader, epochs=5, lr=1e-3, device=None):
    device = device or ("cuda" if torch.cuda.is_available() else "cpu")
    model.to(device)
    opt = torch.optim.AdamW(model.parameters(), lr=lr)
    loss_fn = nn.CrossEntropyLoss()
    for epoch in range(epochs):
        model.train()
        total, count = 0.0, 0
        for x, y in loader:
            x, y = x.to(device), y.to(device)
            opt.zero_grad(set_to_none=True)
            loss = loss_fn(model(x), y)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            opt.step()
            total += loss.item() * len(y)
            count += len(y)
        print(f"epoch {epoch + 1}: loss={total / count:.4f}")`);
  pt('ارزیابی مدل', /ارزیابی|دقت|eval|accuracy/i, `
import torch


@torch.no_grad()
def evaluate(model, loader, device="cpu"):
    model.eval()
    correct, count = 0, 0
    for x, y in loader:
        pred = model(x.to(device)).argmax(dim=-1)
        correct += (pred == y.to(device)).sum().item()
        count += len(y)
    return correct / count`);
  pt('Dataset و DataLoader', /dataset|دیتاست|dataloader|داده/i, `
import torch
from torch.utils.data import Dataset, DataLoader


class PairDataset(Dataset):
    def __init__(self, x, y):
        self.x = torch.as_tensor(x, dtype=torch.float32)
        self.y = torch.as_tensor(y, dtype=torch.long)

    def __len__(self):
        return len(self.y)

    def __getitem__(self, i):
        return self.x[i], self.y[i]


loader = DataLoader(PairDataset([[0.0, 1.0], [1.0, 0.0]], [1, 0]), batch_size=2, shuffle=True)`);
  pt('شبکه‌ی MLP', /mlp|پرسپترون|شبکه[‌ ]?ی? عصبی/i, `
from torch import nn


class MLP(nn.Module):
    def __init__(self, in_dim, hidden, out_dim, dropout=0.1):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_dim, hidden),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(hidden, out_dim),
        )

    def forward(self, x):
        return self.net(x)`);
  pt('شبکه‌ی کانولوشنی CNN', /cnn|کانولوشن|پیچشی|تصویر/i, `
from torch import nn


class SmallCNN(nn.Module):
    def __init__(self, classes=10):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.AdaptiveAvgPool2d(1),
        )
        self.head = nn.Linear(32, classes)

    def forward(self, x):
        return self.head(self.features(x).flatten(1))`);
  pt('LSTM', /lstm|بازگشتی|دنباله/i, `
from torch import nn


class LSTMClassifier(nn.Module):
    def __init__(self, vocab, dim=128, classes=2):
        super().__init__()
        self.emb = nn.Embedding(vocab, dim, padding_idx=0)
        self.lstm = nn.LSTM(dim, dim, batch_first=True)
        self.head = nn.Linear(dim, classes)

    def forward(self, ids):
        _, (h, _) = self.lstm(self.emb(ids))
        return self.head(h[-1])`);
  pt('ترنسفورمر', /ترنسفورمر|transformer|توجه|attention/i, `
import torch
from torch import nn


class TextTransformer(nn.Module):
    def __init__(self, vocab, dim=128, heads=4, layers=2, max_len=256, classes=2):
        super().__init__()
        self.tok = nn.Embedding(vocab, dim, padding_idx=0)
        self.pos = nn.Embedding(max_len, dim)
        layer = nn.TransformerEncoderLayer(dim, heads, dim * 4, batch_first=True)
        self.enc = nn.TransformerEncoder(layer, layers)
        self.head = nn.Linear(dim, classes)

    def forward(self, ids):
        pos = torch.arange(ids.size(1), device=ids.device)
        pad = ids == 0
        h = self.enc(self.tok(ids) + self.pos(pos), src_key_padding_mask=pad)
        keep = (~pad).unsqueeze(-1)
        return self.head((h * keep).sum(1) / keep.sum(1).clamp(min=1))`);
  pt('ذخیره و بارگذاری', /ذخیره|بارگذاری|checkpoint|save|load/i, `
import torch


def save(path, model, opt, epoch):
    torch.save({"model": model.state_dict(), "opt": opt.state_dict(), "epoch": epoch}, path)


def load(path, model, opt=None):
    ckpt = torch.load(path, map_location="cpu", weights_only=True)
    model.load_state_dict(ckpt["model"])
    if opt is not None:
        opt.load_state_dict(ckpt["opt"])
    return ckpt["epoch"]`);

  const LANGS = {
    pytorch: /پای ?تورچ|پارتورچ|py ?torch|\btorch\b/i,
    json: /جی ?سون|جسون|\bjson\b/i,
    html: /اچ ?تی ?ام ?ال|\bhtml\b/i,
    css: /سی ?اس ?اس|\bcss\b/i,
    js: /جاوا[\s‌]*اسکریپت|javascript|\bjs\b|(^|\s)جی ?اس(?=\s|$)/i
  };
  const LABEL = { js: 'جاوااسکریپت', json: 'JSON', html: 'HTML', css: 'CSS', pytorch: 'PyTorch' };
  const langOf = q => Object.keys(LANGS).find(k => LANGS[k].test(q)) || null;
  /* خود نام زبان نباید کلید موضوع شود (مثلاً «تم» یا «load») */
  const find = q => { const lang = langOf(q); if (!lang) return null; const rest = String(q).replace(LANGS[lang], ' '); return L.find(x => x.lang === lang && x.keys.test(rest)) || null; };
  const list = lang => L.filter(x => !lang || x.lang === lang).map(x => x.name);
  const api = { find, list, langOf, LABEL, all: L };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CodeKit = api;
})(typeof window !== 'undefined' ? window : globalThis);

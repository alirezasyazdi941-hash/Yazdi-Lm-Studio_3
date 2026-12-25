/* ۱۰۰ نمونه برای هر لایه؛ فقط یک بار اضافه می‌شود و با sample:true علامت دارد */
(function (root) {
  const fa = n => n.toLocaleString('fa-IR', { useGrouping: false });
  const make = {
    conversation: n => ({ role: n % 2 ? 'user' : 'assistant', [n % 2 ? 'q' : 'text']: n % 2 ? `مربع ${fa((n + 1) / 2)} چند است؟` : `مربع ${fa(n / 2)} برابر ${fa((n / 2) ** 2)} است.` }),
    knowledge: n => ({ q: `مربع ${fa(n)}`, a: fa(n * n) }),
    episodic: n => ({ type: 'sample', q: `رویداد نمونه ${fa(n)}` }),
    semantic: n => ({ subject: fa(2 * n), relation: 'دو برابرِ', object: fa(n) }),
    preferences: n => ({ key: 'sample.' + n, value: n }),
    tools: n => ({ name: 'sample-tool-' + n, runs: 1, okRuns: 1, avgMs: 0 })
  };
  function seed(mm, store) {
    if (store.getItem('seeded')) return;
    const data = {};
    for (const [layer, f] of Object.entries(make))
      data[layer] = [...Array.from({ length: 100 }, (_, i) => ({ ...f(i + 1), id: `sample-${layer}-${i + 1}`, at: Date.now(), sample: true })), ...mm.list(layer)];
    mm.importAll(data);
    store.setItem('seeded', '1');
  }
  root.MemorySamples = { seed };
})(window);

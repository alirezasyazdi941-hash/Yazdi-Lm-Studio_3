/* تصویرهای README را از روی brain-map.js می‌سازد: node gen-map.js */
const fs = require('fs'), M = require('./brain-map.js');
for (const t of ['cinema', 'minimal']) fs.writeFileSync(`map-${t}.svg`, M.svg(t));

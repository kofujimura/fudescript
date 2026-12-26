// node render.cjs  -> draws picture.js to picture.png, and keeps a copy of both in history/
const fs = require('fs'), zlib = require('zlib'), { render } = require('./fude.js');
const code = fs.readFileSync('picture.js', 'utf8'), bytes = Buffer.byteLength(code);
if (bytes > 50000) { console.error(`picture.js is ${bytes} bytes; the limit is 50000`); process.exit(1); }
const { rgb, size: [w, h] } = render(code);
const chunk = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), n = Buffer.alloc(4), c = Buffer.alloc(4); n.writeUInt32BE(data.length); c.writeUInt32BE(zlib.crc32(b)); return Buffer.concat([n, b, c]); };
const head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2;
const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) Buffer.from(rgb.buffer, rgb.byteOffset + y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1);
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
fs.writeFileSync('picture.png', png); fs.mkdirSync('history', { recursive: true });
const n = String(fs.readdirSync('history').filter(f => f.endsWith('.js')).length + 1).padStart(3, '0');
fs.writeFileSync(`history/${n}.js`, code); fs.writeFileSync(`history/${n}.png`, png); console.log(`picture.png drawn (${bytes} bytes, attempt ${n})`);

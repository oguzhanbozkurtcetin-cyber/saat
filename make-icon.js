// 180x180 apple-touch-icon üretir (bağımlılık yok): node make-icon.js
const fs = require('fs'), zlib = require('zlib');
const N = 180, px = Buffer.alloc(N * (N * 4 + 1));
const crc = b => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
// segment uzaklığı
const seg = (x, y, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy); };
const cx = 90, cy = 98;
for (let y = 0; y < N; y++) {
  px[y * (N * 4 + 1)] = 0;
  for (let x = 0; x < N; x++) {
    const r = Math.hypot(x - cx, y - cy);
    // kenar yumuşatma için kapsama değeri
    const cov = d => Math.max(0, Math.min(1, 0.5 - d));
    let a = Math.max(cov(Math.abs(r - 58) - 6),           // halka
      cov(seg(x, y, cx, cy, cx, cy - 40) - 4),           // ibre
      cov(r - 7),                                        // merkez
      cov(seg(x, y, cx, 28, cx, 36) - 5),                // sap
      cov(seg(x, y, cx - 14, 24, cx + 14, 24) - 6));     // düğme
    const o = y * (N * 4 + 1) + 1 + x * 4;
    px[o] = 255 * a + 0; px[o + 1] = 159 * a; px[o + 2] = 10 * a; px[o + 3] = 255;
  }
}
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(N, 0); ihdr.writeUInt32BE(N, 4); ihdr[8] = 8; ihdr[9] = 6;
fs.writeFileSync(__dirname + '/icon-180.png', Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(px)), chunk('IEND', Buffer.alloc(0))]));
console.log('icon-180.png yazıldı');

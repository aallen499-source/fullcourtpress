// Checks lib/qr.js module by module against Python's qrcode package (run
// with that installed): every version 1 to 6 and every mask, for a few
// team page addresses. Usage: node scripts/test-qr.mjs
import { execFileSync } from 'node:child_process';
import { qrMatrix, qrVersion } from '../lib/qr.js';

const texts = ['https://recruitgrid.app/team/a', 'https://recruitgrid.app/team/sample-elite-17u', 'https://recruitgrid.app/team/nevada-select-basketball-club-17u-girls-red-2', 'HELLO'];
const ref = JSON.parse(execFileSync('python3', [new URL('./qr-ref.py', import.meta.url).pathname, JSON.stringify(texts)], { maxBuffer: 1 << 26 }).toString());
let ok = 0;
let bad = 0;
for (const [key, rows] of Object.entries(ref)) {
  const [t, v, mask] = key.split('|');
  if (Number(v) < qrVersion(t)) continue;
  const mine = qrMatrix(t, { version: Number(v), mask: Number(mask) }).map((r) => r.map((c) => (c ? '1' : '0')).join(''));
  if (JSON.stringify(mine) === JSON.stringify(rows)) ok += 1;
  else { bad += 1; if (bad < 4) console.log('DIFF', key); }
}
console.log(`${ok} match, ${bad} differ`);
process.exit(bad ? 1 : 0);

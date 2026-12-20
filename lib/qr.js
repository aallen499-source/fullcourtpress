// A small QR code maker for the team page's printable sheet (Dec 19 2026).
// Byte mode, error correction level M, versions 1 to 6 (up to 106
// characters), which covers https://recruitgrid.app/team/<slug>. Written
// here rather than added as a package; scripts/test-qr.mjs checks it module
// by module against a reference encoder.
//
// qrMatrix(text) -> boolean[][] (true = dark), rows first. qrSvg(text) ->
// an <svg> string with the 4-module quiet zone.

// Level M, versions 1..6: error correction codewords per block and the
// data codewords in each block.
const TABLE = [
  null,
  { ec: 10, blocks: [16] },
  { ec: 16, blocks: [28] },
  { ec: 26, blocks: [44] },
  { ec: 18, blocks: [32, 32] },
  { ec: 24, blocks: [43, 43] },
  { ec: 16, blocks: [27, 27, 27, 27] },
];
const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];
const M_FORMAT_BITS = 0; // level M

function gfMul(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i -= 1) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

function rsDivisor(degree) {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i += 1) {
    for (let j = 0; j < degree; j += 1) {
      result[j] = gfMul(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = gfMul(root, 0x02);
  }
  return result;
}

function rsRemainder(data, divisor) {
  const result = new Array(divisor.length).fill(0);
  for (const b of data) {
    const factor = b ^ result.shift();
    result.push(0);
    divisor.forEach((coef, i) => { result[i] ^= gfMul(coef, factor); });
  }
  return result;
}

function utf8(text) {
  return Array.from(new TextEncoder().encode(String(text)));
}

/** The codewords (data + error correction, interleaved) for one version. */
function codewords(bytes, version) {
  const { ec, blocks } = TABLE[version];
  const capacity = blocks.reduce((a, b) => a + b, 0);
  const bits = [];
  const put = (val, len) => { for (let i = len - 1; i >= 0; i -= 1) bits.push((val >>> i) & 1); };
  put(0b0100, 4);
  put(bytes.length, 8);
  bytes.forEach((b) => put(b, 8));
  put(0, Math.min(4, capacity * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  for (let pad = 0xec; bits.length < capacity * 8; pad ^= 0xec ^ 0x11) put(pad, 8);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));

  const divisor = rsDivisor(ec);
  const dataBlocks = [];
  const ecBlocks = [];
  let k = 0;
  for (const len of blocks) {
    const d = data.slice(k, k + len);
    k += len;
    dataBlocks.push(d);
    ecBlocks.push(rsRemainder(d, divisor));
  }
  const out = [];
  const longest = Math.max(...blocks);
  for (let i = 0; i < longest; i += 1) dataBlocks.forEach((d) => { if (i < d.length) out.push(d[i]); });
  for (let i = 0; i < ec; i += 1) ecBlocks.forEach((e) => out.push(e[i]));
  return out;
}

const MASKS = [
  (x, y) => (x + y) % 2 === 0,
  (x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

function build(version, words, mask) {
  const size = version * 4 + 17;
  const m = Array.from({ length: size }, () => new Array(size).fill(false));
  const fn = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (x, y, dark) => { m[y][x] = dark; fn[y][x] = true; };

  for (let i = 0; i < size; i += 1) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || y < 0 || x >= size || y >= size) continue;
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        set(x, y, d !== 2 && d !== 4);
      }
    }
  }
  const pos = ALIGN[version];
  for (let i = 0; i < pos.length; i += 1) {
    for (let j = 0; j < pos.length; j += 1) {
      const last = pos.length - 1;
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) set(pos[i] + dx, pos[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }
  }

  const drawFormat = (msk) => {
    const data = (M_FORMAT_BITS << 3) | msk;
    let rem = data;
    for (let i = 0; i < 10; i += 1) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bits = ((data << 10) | rem) ^ 0x5412;
    const bit = (i) => ((bits >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i += 1) set(8, i, bit(i));
    set(8, 7, bit(6));
    set(8, 8, bit(7));
    set(7, 8, bit(8));
    for (let i = 9; i < 15; i += 1) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i += 1) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i += 1) set(8, size - 15 + i, bit(i));
    set(8, size - 8, true);
  };
  drawFormat(0);

  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert += 1) {
      for (let j = 0; j < 2; j += 1) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!fn[y][x] && i < words.length * 8) {
          m[y][x] = ((words[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0;
          i += 1;
        }
      }
    }
  }

  const f = MASKS[mask];
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) if (!fn[y][x] && f(x, y)) m[y][x] = !m[y][x];
  drawFormat(mask);
  return m;
}

function penalty(m) {
  const size = m.length;
  let p = 0;
  const runs = (line) => {
    let s = 0;
    let run = 1;
    for (let i = 1; i <= line.length; i += 1) {
      if (i < line.length && line[i] === line[i - 1]) run += 1;
      else { if (run >= 5) s += 3 + (run - 5); run = 1; }
    }
    return s;
  };
  const finderLike = (line) => {
    let s = 0;
    const a = [true, false, true, true, true, false, true];
    for (let i = 0; i + 7 <= line.length; i += 1) {
      if (!a.every((v, k) => line[i + k] === v)) continue;
      const before = i >= 4 && [1, 2, 3, 4].every((k) => !line[i - k]);
      const after = i + 11 <= line.length && [7, 8, 9, 10].every((k) => !line[i + k]);
      const edgeBefore = i < 4 && line.slice(0, i).every((v) => !v);
      const edgeAfter = i + 11 > line.length && line.slice(i + 7).every((v) => !v);
      if (before || after || edgeBefore || edgeAfter) s += 40;
    }
    return s;
  };
  for (let y = 0; y < size; y += 1) { p += runs(m[y]); p += finderLike(m[y]); }
  for (let x = 0; x < size; x += 1) { const col = m.map((r) => r[x]); p += runs(col); p += finderLike(col); }
  for (let y = 0; y + 1 < size; y += 1) {
    for (let x = 0; x + 1 < size; x += 1) {
      const c = m[y][x];
      if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3;
    }
  }
  const dark = m.reduce((a, r) => a + r.filter(Boolean).length, 0);
  p += Math.floor(Math.abs((dark * 20) / (size * size) - 10)) * 10;
  return p;
}

/** Smallest version that fits, or throws if the text is over 106 bytes. */
export function qrVersion(text) {
  const n = utf8(text).length;
  for (let v = 1; v <= 6; v += 1) {
    const cap = TABLE[v].blocks.reduce((a, b) => a + b, 0) * 8;
    if (4 + 8 + n * 8 <= cap) return v;
  }
  throw new Error('Too long for this QR maker (106 characters at most).');
}

export function qrMatrix(text, { version, mask } = {}) {
  const v = version || qrVersion(text);
  const words = codewords(utf8(text), v);
  if (mask !== undefined) return build(v, words, mask);
  let best = null;
  let bestScore = Infinity;
  for (let k = 0; k < 8; k += 1) {
    const mm = build(v, words, k);
    const s = penalty(mm);
    if (s < bestScore) { best = mm; bestScore = s; }
  }
  return best;
}

export function qrSvg(text, { size = 240, color = '#17181a' } = {}) {
  const m = qrMatrix(text);
  const n = m.length + 8;
  let d = '';
  m.forEach((row, y) => row.forEach((dark, x) => { if (dark) d += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${size}" height="${size}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="${color}"/></svg>`;
}

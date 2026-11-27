// Render og.png (1200×630) from copy.json. Run with any node_modules that has sharp:
//   NODE_PATH=/path/to/node_modules node og.mjs
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const sharp = require('sharp');
const copy = JSON.parse(fs.readFileSync(new URL('./copy.json', import.meta.url)));
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

const words = copy.h1.split(' '); const lines = []; let cur = '';
for (const w of words) { if ((cur + ' ' + w).trim().length > 15) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
lines.push(cur.trim());

const secs = ['sound','paper','table','bricks','books','woods','warm','oven','sweets','feet','foam','do'].map(k => copy.sections[k].title);
const AMBER = '#e9b949', INK = '#1c241d', PAPER = '#f4efe1', MUTED = '#5f6657', GREEN = '#1f3327';

// a music-box strip: ruled paper with a tune punched into it
const tune = [3,7,5,9,6,2,8,4,10,6,3,7,1,5,9,4,8,6,11,2,7,5];
const strip = (() => {
  const W = 560, H = 250, rows = 12; let g = `<rect width="${W}" height="${H}" fill="#fffdf7" stroke="${INK}" stroke-width="3"/>`;
  for (let r = 1; r < rows; r++) g += `<line x1="0" x2="${W}" y1="${r*H/rows}" y2="${r*H/rows}" stroke="#d9d2bb" stroke-width="1.5"/>`;
  for (let c = 1; c < 23; c++) g += `<line y1="0" y2="${H}" x1="${c*W/23}" x2="${c*W/23}" stroke="#ece4d0" stroke-width="1"/>`;
  tune.forEach((n, i) => { g += `<circle cx="${(i+1)*W/23}" cy="${n*H/rows}" r="7.5" fill="${GREEN}"/>`; });
  return `<g transform="translate(700 150) rotate(-9)">${g}</g>`;
})();

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="${PAPER}"/>
  <rect y="618" width="1200" height="12" fill="${GREEN}"/>
  ${strip}
  <text x="60" y="92" font-family="Helvetica, Arial" font-size="22" letter-spacing="3" fill="${MUTED}">A SHOPPING LOOKBOOK</text>
  ${lines.map((l, i) => `<rect x="52" y="${176 + i * 84}" width="${Math.min(700, l.length * 37 + 20)}" height="30" fill="${AMBER}"/>
  <text x="60" y="${200 + i * 84}" font-family="Georgia, serif" font-weight="bold" font-size="70" fill="${INK}">${esc(l)}</text>`).join('')}
  <text x="60" y="${226 + lines.length * 84}" font-family="Helvetica, Arial" font-size="27" fill="${INK}">Gifts for a ten-year-old, nearly all under $75</text>
  ${secs.map((s, i) => `<text x="${60 + (i % 4) * 280}" y="${498 + Math.floor(i / 4) * 30}" font-family="Menlo, monospace" font-size="19" fill="${MUTED}">${esc(s)}</text>`).join('')}
  <text x="60" y="600" font-family="Helvetica, Arial" font-size="22" fill="${MUTED}">drewhoover.com/ten-year-old-gift-lookbook</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile(new URL('./og.png', import.meta.url).pathname);
console.log('wrote og.png');

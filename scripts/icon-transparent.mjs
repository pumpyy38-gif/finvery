import sharp from "sharp";
import fs from "node:fs";

const SRC = "public/brand/icon.png";
const BACKUP = "public/brand/icon-white-bg.png";
if (!fs.existsSync(BACKUP)) fs.copyFileSync(SRC, BACKUP);

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const W = width;
const isWhite = (i) => data[i] > 238 && data[i + 1] > 238 && data[i + 2] > 238;

const visited = new Uint8Array(W * height);
const stack = [];
const push = (x, y) => {
  const idx = y * W + x;
  if (visited[idx]) return;
  if (!isWhite(idx * 4)) return;
  visited[idx] = 1;
  stack.push(idx);
};
for (let x = 0; x < W; x++) { push(x, 0); push(x, height - 1); }
for (let y = 0; y < height; y++) { push(0, y); push(W - 1, y); }
while (stack.length) {
  const idx = stack.pop();
  const x = idx % W;
  const y = (idx - x) / W;
  if (x > 0) push(x - 1, y);
  if (x < W - 1) push(x + 1, y);
  if (y > 0) push(x, y - 1);
  if (y < height - 1) push(x, y + 1);
}
let cut = 0;
for (let idx = 0; idx < W * height; idx++) {
  if (!visited[idx]) continue;
  data[idx * 4 + 3] = 0;
  cut++;
}
await sharp(data, { raw: { width, height, channels: 4 } }).png({ compressionLevel: 9 }).toFile(SRC);
const m = await sharp(SRC).metadata();
console.log("icon:", m.width + "x" + m.height, "alpha:", m.hasAlpha, "cut:", cut);

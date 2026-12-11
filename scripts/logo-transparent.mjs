import sharp from "sharp";
import fs from "node:fs";

const SRC = "public/brand/logo.png";
const BACKUP = "public/brand/logo-white-bg.png";

if (!fs.existsSync(BACKUP)) fs.copyFileSync(SRC, BACKUP);

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const W = width;

const isWhite = (i) => data[i] > 238 && data[i + 1] > 238 && data[i + 2] > 238;

// заливка от краёв: убираем только внешний белый фон, не трогая белое внутри иконки
const visited = new Uint8Array(W * height);
const queue = [];
const push = (x, y) => {
  const idx = y * W + x;
  if (visited[idx]) return;
  const i = idx * 4;
  if (!isWhite(i)) return;
  visited[idx] = 1;
  queue.push(idx);
};

for (let x = 0; x < W; x++) {
  push(x, 0);
  push(x, height - 1);
}
for (let y = 0; y < height; y++) {
  push(0, y);
  push(W - 1, y);
}

while (queue.length) {
  const idx = queue.pop();
  const x = idx % W;
  const y = (idx - x) / W;
  if (x > 0) push(x - 1, y);
  if (x < W - 1) push(x + 1, y);
  if (y > 0) push(x, y - 1);
  if (y < height - 1) push(x, y + 1);
}

let removed = 0;
for (let idx = 0; idx < W * height; idx++) {
  if (!visited[idx]) continue;
  const i = idx * 4;
  data[i + 3] = 0;
  removed++;
}

// мягкий край: полупрозрачность для почти-белых пикселей рядом с вырезанной областью
for (let y = 0; y < height; y++) {
  for (let x = 0; x < W; x++) {
    const idx = y * W + x;
    if (visited[idx]) continue;
    const i = idx * 4;
    if (!isWhite(i)) continue;
    const nearCut =
      (x > 0 && visited[idx - 1]) ||
      (x < W - 1 && visited[idx + 1]) ||
      (y > 0 && visited[idx - W]) ||
      (y < height - 1 && visited[idx + W]);
    if (nearCut) data[i + 3] = 128;
  }
}

const trimmed = await sharp(data, { raw: { width, height, channels: 4 } })
  .png({ compressionLevel: 9 })
  .trim({ threshold: 1 })
  .toBuffer();

await sharp(trimmed).toFile(SRC);
const after = await sharp(SRC).metadata();
console.log("готово:", after.width + "x" + after.height, "alpha:", after.hasAlpha, "вырезано пикселей:", removed);

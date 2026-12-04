// 원본 이미지(raw-images) → public/images 최적화
// 사용법: npm run img
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const RAW = 'raw-images';
const OUT = 'public/images';

// 시공실적 : 큰 이미지(1600) + 썸네일(640)
async function portfolio() {
  const list = JSON.parse(await fs.readFile(`${RAW}/portfolio.json`, 'utf8'));
  await fs.mkdir(`${OUT}/portfolio`, { recursive: true });

  for (const { id } of list) {
    const src = `${RAW}/portfolio/${id}.jpg`;
    await sharp(src).rotate().resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 80 }).toFile(`${OUT}/portfolio/${id}.webp`);
    await sharp(src).rotate().resize({ width: 640, withoutEnlargement: true })
      .webp({ quality: 72 }).toFile(`${OUT}/portfolio/${id}_s.webp`);
  }
  console.log(`portfolio : ${list.length}장`);
}

// 로고 : 흰 배경 png → 투명 png (컬러 / 화이트) + 파비콘
// 흰색을 알파로 빼는 방식이라 글자 가장자리도 깨끗하게 남음
async function logo() {
  const src = sharp(`${RAW}/logo-origin.png`).flatten({ background: '#fff' });
  const { data, info } = await src.raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const color = Buffer.alloc(w * h * 4);
  const white = Buffer.alloc(w * h * 4);

  for (let p = 0; p < w * h; p++) {
    const r = data[p * 3], g = data[p * 3 + 1], b = data[p * 3 + 2];
    // 거의 흰색(배경 노이즈)은 완전 투명
    let a = Math.max(255 - r, 255 - g, 255 - b) / 255;
    if (a < 0.06) a = 0;
    const o = p * 4;
    if (a > 0) {
      for (let c = 0; c < 3; c++) {
        const v = data[p * 3 + c];
        color[o + c] = Math.max(0, Math.min(255, Math.round(255 - (255 - v) / a)));
      }
    }
    color[o + 3] = Math.round(a * 255);

    // 화이트 버전 : 회색 글자만 흰색으로, 초록 심볼은 그대로
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    // 글자색(#555 정도)은 알파가 0.65 근처라 반투명해짐 → 그만큼 키워서 불투명하게
    if (sat < 40) {
      white[o] = white[o + 1] = white[o + 2] = 255;
      white[o + 3] = Math.round(Math.min(1, a / 0.65) * 255);
    } else {
      white[o] = color[o]; white[o + 1] = color[o + 1]; white[o + 2] = color[o + 2];
      white[o + 3] = color[o + 3];
    }
  }

  await fs.mkdir(`${OUT}/common`, { recursive: true });
  const raw = { raw: { width: w, height: h, channels: 4 } };
  const colorBuf = await sharp(color, raw).trim().png().toBuffer({ resolveWithObject: true });
  await sharp(colorBuf.data).png({ compressionLevel: 9 }).toFile(`${OUT}/common/logo.png`);
  await sharp(white, raw).trim().png({ compressionLevel: 9 }).toFile(`${OUT}/common/logo-white.png`);

  // 파비콘 : 심볼 부분만 (왼쪽에서 투명한 세로줄이 처음 나오는 곳까지)
  const { data: t, info: ti } = await sharp(colorBuf.data).raw().toBuffer({ resolveWithObject: true });
  let cut = ti.width;
  for (let x = 0; x < ti.width; x++) {
    let empty = true;
    for (let y = 0; y < ti.height && empty; y++) if (t[(y * ti.width + x) * 4 + 3] > 10) empty = false;
    if (empty && x > ti.width * 0.15) { cut = x; break; }
  }
  await sharp(colorBuf.data).extract({ left: 0, top: 0, width: cut, height: ti.height })
    .resize(64, 64, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png().toFile(`${OUT}/common/favicon.png`);

  console.log(`logo : ${ti.width}x${ti.height}, symbol ${cut}px`);
}

const only = process.argv[2];
if (only !== 'logo') await portfolio();
await logo();

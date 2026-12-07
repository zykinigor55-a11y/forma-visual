import {ASSETS, LIGHT} from './forma-photo-studio-r4-contract.js';

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const aspect = (format, source) => {
  if (format === 'auto') return source.width / source.height;
  const [w, h] = format.split(':').map(Number);
  return w / h;
};
export const canvas = (w, h) => {
  const node = document.createElement('canvas');
  node.width = Math.max(1, Math.round(w));
  node.height = Math.max(1, Math.round(h));
  return node;
};
export const encode = (node, type = 'image/png', quality) => new Promise((resolve, reject) => {
  node.toBlob(blob => blob ? resolve(blob) : reject(Error('Не удалось сохранить изображение.')), type, quality);
});
export const dataUrl = blob => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(Error('Не удалось прочитать файл.'));
  reader.readAsDataURL(blob);
});
export async function bitmap(blob) {
  if (!blob || !['image/png', 'image/jpeg', 'image/webp'].includes(blob.type) || blob.size > 35 * 1024 ** 2) {
    throw Error('Поддерживаются PNG, JPEG и WebP до 35 МБ.');
  }
  const img = await createImageBitmap(blob).catch(() => { throw Error('Изображение не прочиталось.'); });
  if (img.width * img.height > 32e6) {
    img.close();
    throw Error('Фото должно содержать не более 32 мегапикселей.');
  }
  return img;
}
export const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

export function cropRect(img, camera) {
  const ratio = aspect(camera.format, img);
  const factor = clamp(camera.zoom * camera.lens / 35, 1, 12);
  const w = Math.min(img.width, img.height * ratio) / factor;
  const h = w / ratio;
  return {w, h, x: clamp(camera.aimX * img.width - w / 2, 0, img.width - w), y: clamp(camera.aimY * img.height - h / 2, 0, img.height - h)};
}
export function renderCrop(img, camera, max = 4096, inputRect = null) {
  const r = inputRect || cropRect(img, camera);
  const scale = Math.min(1, max / Math.max(r.w, r.h));
  const out = canvas(r.w * scale, r.h * scale);
  const ctx = out.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  if (!camera.vertical) ctx.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, out.width, out.height);
  else {
    // Restrict the 2D keystone transform to pixels inside the prepared crop.
    const skew = camera.vertical / 100;
    const top = 1 - Math.abs(skew);
    for (let y = 0; y < out.height; y++) {
      const t = y / Math.max(1, out.height - 1);
      const fraction = top + Math.abs(skew) * (skew > 0 ? t : 1 - t);
      const width = r.w * fraction;
      ctx.drawImage(img, r.x + (r.w - width) / 2, r.y + t * Math.max(0, r.h - r.h / out.height), width, r.h / out.height, 0, y, out.width, 1);
    }
  }
  return out;
}

export function localTone(light, locks) {
  const [b, c, warmth] = LIGHT[locks.lighting ? 'keep' : light.preset][2];
  const kelvin = locks.color ? 0 : (5600 - light.temperature) / 9000;
  const strength = locks.lighting ? 0 : (light.intensity - 50) / 280;
  const ev = locks.color ? 0 : light.exposure;
  const contrast = locks.color ? 0 : light.contrast / 130;
  const total = warmth + kelvin;
  return {
    filter: `brightness(${Math.max(.15, (b + strength) * 2 ** ev)}) contrast(${c + contrast})`,
    tint: total < 0 ? '#6394df' : '#e3ad72',
    tintOpacity: Math.min(.22, Math.abs(total) * .37)
  };
}
export function objectRegion(o, ratio) {
  const asset = ASSETS[o.kind];
  const radians = o.rotation * Math.PI / 180;
  const h = o.screenHeight;
  const width = h * (o.widthScale ?? 1) * asset[4] * (.65 + .35 * Math.abs(Math.cos(radians))) / ratio;
  return {left: clamp(o.x - width * .68 - o.margin, 0, 1), right: clamp(o.x + width * .68 + o.margin, 0, 1),
    top: clamp(o.y - h * 1.10 - o.margin, 0, 1), bottom: clamp(o.y + o.margin + h * .12, 0, 1), width};
}
export function objectProxy(ctx, o, frame, active, index) {
  const region = objectRegion(o, frame.w / frame.h);
  const x = frame.x + o.x * frame.w, y = frame.y + o.y * frame.h;
  const h = o.screenHeight * frame.h, w = region.width * frame.w;
  const color = active ? '#ffdb9e' : '#b9e3d7';
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = active ? '#ffdb9e55' : '#b9e3d744';
  ctx.lineWidth = active ? 2 : 1;
  ctx.setLineDash([5, 4]);
  ctx.strokeRect(frame.x + region.left * frame.w, frame.y + region.top * frame.h, (region.right - region.left) * frame.w, (region.bottom - region.top) * frame.h);
  ctx.setLineDash([]);
  ctx.translate(x, y);
  if (o.action !== 'remove') {
    if (ASSETS[o.kind][1] === 'Люди') {
      const body = offset => {
        ctx.beginPath();
        ctx.ellipse(offset, -h * .88, h * .098, h * .11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(offset - h * .16, -h * .74);
        ctx.lineTo(offset + h * .16, -h * .74);
        ctx.lineTo(offset + h * .13, -h * .38);
        ctx.lineTo(offset + h * .12, 0);
        ctx.lineTo(offset + h * .035, 0);
        ctx.lineTo(offset, -h * .36);
        ctx.lineTo(offset - h * .05, 0);
        ctx.lineTo(offset - h * .13, 0);
        ctx.lineTo(offset - h * .11, -h * .4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };
      if (o.kind === 'couple') { body(-h * .16); body(h * .16); } else body(0);
    } else if (ASSETS[o.kind][1] === 'Животные') {
      const side = Math.cos(o.rotation * Math.PI / 180) < 0 ? -1 : 1;
      ctx.save();
      ctx.scale(side, 1);
      ctx.beginPath();
      ctx.moveTo(-w * .48, -h * .62);
      ctx.lineTo(-w * .29, -h * .47);
      ctx.lineTo(w * .18, -h * .51);
      ctx.lineTo(w * .30, -h * .92);
      ctx.lineTo(w * .42, -h * .87);
      ctx.lineTo(w * .52, -h * .72);
      ctx.lineTo(w * .34, -h * .58);
      ctx.lineTo(w * .25, 0);
      ctx.lineTo(w * .18, 0);
      ctx.lineTo(w * .13, -h * .3);
      ctx.lineTo(-w * .22, -h * .3);
      ctx.lineTo(-w * .28, 0);
      ctx.lineTo(-w * .34, 0);
      ctx.lineTo(-w * .30, -h * .37);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (ASSETS[o.kind][1] === 'Автомобили') {
      ctx.beginPath();
      ctx.moveTo(-w * .5, -h * .15);
      ctx.lineTo(-w * .46, -h * .57);
      ctx.lineTo(-w * .25, -h * .66);
      ctx.lineTo(-w * .11, -h * .92);
      ctx.lineTo(w * .25, -h * .92);
      ctx.lineTo(w * .38, -h * .61);
      ctx.lineTo(w * .5, -h * .55);
      ctx.lineTo(w * .5, -h * .15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (const wheel of [-w * .29, w * .29]) {
        ctx.beginPath();
        ctx.arc(wheel, -h * .13, h * .13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      ctx.fillRect(-w / 2, -h, w, h);
      ctx.strokeRect(-w / 2, -h, w, h);
      ctx.beginPath();
      ctx.moveTo(-w / 2, 0);
      ctx.lineTo(w / 2, -h);
      ctx.stroke();
    }
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  if (active && o.action !== 'remove') {
    const angle = (o.rotation + (ASSETS[o.kind][1] === 'Люди' ? o.gaze : 0)) * Math.PI / 180;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(22 * Math.sin(angle), -13 * Math.cos(angle));
    ctx.stroke();
  }
  ctx.font = '600 11px system-ui';
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 5;
  ctx.fillText(index + ' · ' + ASSETS[o.kind][0], 7, -5);
  ctx.restore();
}
export async function makeMask(img, r) {
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const node = canvas(img.width * scale, img.height * scale), c = node.getContext('2d');
  c.fillStyle = '#000';
  c.fillRect(0, 0, node.width, node.height);
  c.clearRect(Math.round(r.left * node.width), Math.round(r.top * node.height), Math.round((r.right - r.left) * node.width), Math.round((r.bottom - r.top) * node.height));
  return encode(node);
}
export async function composite(base, ai, region) {
  const ratioError = Math.abs(Math.log((base.width / base.height) / (ai.width / ai.height)));
  if (ratioError > .024) throw Error('AI вернул другой формат. Проверьте полный ответ в истории, композит не применён.');
  const x = Math.floor(region.left * base.width), y = Math.floor(region.top * base.height);
  const w = Math.ceil(region.right * base.width) - x, h = Math.ceil(region.bottom * base.height) - y;
  const out = canvas(base.width, base.height), c = out.getContext('2d');
  const tile = canvas(w, h), t = tile.getContext('2d');
  const feather = Math.max(1, Math.min(Math.round(Math.min(base.width, base.height) * .012), Math.floor(w / 7), Math.floor(h / 7)));
  t.drawImage(ai, x * ai.width / base.width, y * ai.height / base.height, w * ai.width / base.width, h * ai.height / base.height, 0, 0, w, h);
  t.globalCompositeOperation = 'destination-in';
  for (const [horizontal, length] of [[true, w], [false, h]]) {
    const gradient = t.createLinearGradient(0, 0, horizontal ? length : 0, horizontal ? 0 : length);
    gradient.addColorStop(0, 'transparent');
    gradient.addColorStop(feather / length, 'white');
    gradient.addColorStop(1 - feather / length, 'white');
    gradient.addColorStop(1, 'transparent');
    t.fillStyle = gradient;
    t.fillRect(0, 0, w, h);
  }
  c.drawImage(base, 0, 0);
  c.drawImage(tile, x, y);
  return encode(out);
}

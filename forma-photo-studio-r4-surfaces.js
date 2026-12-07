import {canvas, encode} from './forma-photo-studio-r4-imaging.js';

import {SURFACES} from './forma-photo-studio-r4-contract.js';

export function newSurface(kind = 'path') {
  return {kind, material: Object.keys(SURFACES[kind].materials)[0], points: [], protection: [],
    width: 7, taper: 40, grain: 16, reflection: 45, edge: 'soft', brush: 6};
}
export function surfaceReady(surface) {
  if (!surface || surface.points.length < (surface.kind === 'path' ? 2 : 3)) return false;
  const [first, ...rest] = surface.points;
  if (surface.kind === 'path') return rest.some(p => Math.hypot(p.x - first.x, p.y - first.y) > .004);
  const last = rest.find(p => Math.hypot(p.x - first.x, p.y - first.y) > .004);
  return !!last && rest.some(p => Math.abs((last.x - first.x) * (p.y - first.y) - (last.y - first.y) * (p.x - first.x)) > .00002);
}
function stroke(ctx, points, size, w, h) {
  if (!points.length) return;
  const r = size * Math.min(w, h) / 200;
  ctx.beginPath();
  ctx.arc(points[0].x * w, points[0].y * h, r, 0, Math.PI * 2);
  ctx.fill();
  if (points.length === 1) return;
  ctx.lineWidth = r * 2;
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.beginPath();
  points.forEach((p, i) => i ? ctx.lineTo(p.x * w, p.y * h) : ctx.moveTo(p.x * w, p.y * h));
  ctx.stroke();
}
function roadway(ctx, points, surface, w, h) {
  const min = Math.min(...points.map(p => p.y)), max = Math.max(...points.map(p => p.y));
  const path = points.map(p => ({x: p.x * w, y: p.y * h, r: surface.width * Math.min(w, h) / 200 *
    (1 - surface.taper / 100 * (max - p.y) / Math.max(.13, max - min))}));
  path.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    if (!i) return;
    const a = path[i - 1], d = Math.hypot(p.x - a.x, p.y - a.y);
    if (!d) return;
    const x = (a.y - p.y) / d, y = (p.x - a.x) / d;
    ctx.beginPath();
    ctx.moveTo(a.x + x * a.r, a.y + y * a.r);
    ctx.lineTo(p.x + x * p.r, p.y + y * p.r);
    ctx.lineTo(p.x - x * p.r, p.y - y * p.r);
    ctx.lineTo(a.x - x * a.r, a.y - y * a.r);
    ctx.closePath();
    ctx.fill();
  });
}
function paint(ctx, surface, w, h) {
  const points = surface.points;
  if (points.length) {
    if (surface.kind === 'path') roadway(ctx, points, surface, w, h);
    else if (points.length >= 3) {
      ctx.beginPath();
      points.forEach((p, i) => i ? ctx.lineTo(p.x * w, p.y * h) : ctx.moveTo(p.x * w, p.y * h));
      ctx.closePath();
      ctx.fill('evenodd');
    }
  }
  ctx.globalCompositeOperation = 'destination-out';
  for (const brush of surface.protection) stroke(ctx, brush.points, brush.width, w, h);
  ctx.globalCompositeOperation = 'source-over';
}
let previewCanvas;
export function surfacePreview(target, surface, box, drawing) {
  if (!surface) return;
  const limiter = Math.min(1, 900 / Math.max(box.w, box.h));
  const w = Math.max(1, Math.round(box.w * limiter)), h = Math.max(1, Math.round(box.h * limiter));
  if (!previewCanvas || previewCanvas.width !== w || previewCanvas.height !== h) previewCanvas = canvas(w, h);
  const overlay = previewCanvas, ctx = overlay.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = {path: '#ddbea0', gravel: '#c6c5a5', water: '#80c5e9'}[surface.kind];
  ctx.strokeStyle = ctx.fillStyle;
  paint(ctx, surface, overlay.width, overlay.height);
  target.save();
  target.globalAlpha = .47;
  target.drawImage(overlay, box.x, box.y, box.w, box.h);
  target.globalAlpha = 1;
  if (drawing !== 'surface') { target.restore(); return; }
  const points = surface.points;
  target.strokeStyle = '#ffedc8';
  target.lineWidth = 1.2;
  target.setLineDash([4, 5]);
  target.beginPath();
  points.forEach((p, i) => i ? target.lineTo(box.x + p.x * box.w, box.y + p.y * box.h) : target.moveTo(box.x + p.x * box.w, box.y + p.y * box.h));
  if (surface.kind !== 'path' && points.length >= 3) target.closePath();
  target.stroke();
  target.restore();
}
export async function surfaceMask(image, surface) {
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const mask = canvas(image.width * scale, image.height * scale);
  const alpha = canvas(mask.width, mask.height);
  paint(alpha.getContext('2d'), surface, alpha.width, alpha.height);
  const ctx = mask.getContext('2d', {willReadFrequently: true});
  ctx.fillRect(0, 0, mask.width, mask.height);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.drawImage(alpha, 0, 0);
  const {data} = ctx.getImageData(0, 0, mask.width, mask.height);
  if (!data.some((v, i) => i % 4 === 3 && v < 128)) throw Error('Маска пуста. Проверьте контур и защитную кисть.');
  return encode(mask);
}
export async function compositeSurface(base, result, surface) {
  if (Math.abs(Math.log((base.width / base.height) / (result.width / result.height))) > .024) {
    throw Error('AI вернул другой формат. Композит не применён.');
  }
  const out = canvas(base.width, base.height);
  const pad = surface.kind === 'path' ? Math.min(out.width, out.height) * surface.width / 200 + 1 : 1;
  const xs = surface.points.map(p => p.x * out.width), ys = surface.points.map(p => p.y * out.height);
  const x = Math.max(0, Math.floor(Math.min(...xs) - pad)), y = Math.max(0, Math.floor(Math.min(...ys) - pad));
  const w = Math.min(out.width, Math.ceil(Math.max(...xs) + pad)) - x;
  const h = Math.min(out.height, Math.ceil(Math.max(...ys) + pad)) - y;
  const alpha = canvas(w, h), layer = canvas(w, h);
  const mask = alpha.getContext('2d');
  mask.translate(-x, -y);
  paint(mask, surface, out.width, out.height);
  const ctx = layer.getContext('2d');
  ctx.drawImage(result, -x, -y, out.width, out.height);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(alpha, 0, 0);
  const dst = out.getContext('2d');
  dst.drawImage(base, 0, 0);
  dst.drawImage(layer, x, y);
  return encode(out);
}

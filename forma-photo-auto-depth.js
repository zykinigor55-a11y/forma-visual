import {canvas, encode} from './forma-photo-studio-r4-imaging.js';

let worker;
let nextId = 0;
export async function estimatePhotoDepth(image, progress) {
  const scale = Math.min(1, 768 / Math.max(image.width, image.height));
  const input = canvas(image.width * scale, image.height * scale);
  const ctx = input.getContext('2d', {willReadFrequently: true});
  ctx.drawImage(image, 0, 0, input.width, input.height);
  const {data} = ctx.getImageData(0, 0, input.width, input.height);
  const id = ++nextId;
  worker ??= new Worker(new URL('./forma-photo-auto-depth-worker.js', import.meta.url), {type: 'module'});
  const result = await new Promise((resolve, reject) => {
    const current = worker;
    const cleanup = () => {
      clearTimeout(timer);
      current.removeEventListener('message', onMessage);
      current.removeEventListener('error', onError);
    };
    const fail = () => {
      cleanup();
      current.terminate();
      worker = null;
      reject(Error('Глубина не рассчиталась. Проверьте подключение и повторите или выберите кадрирование.'));
    };
    const onError = event => {
      event.preventDefault();
      fail();
    };
    const onMessage = ({data}) => {
      if (data.id !== id) return;
      if (data.error) { fail(); return; }
      if (!data.depth) { progress(data); return; }
      cleanup();
      resolve(data);
    };
    const timer = setTimeout(fail, 150000);
    current.addEventListener('message', onMessage);
    current.addEventListener('error', onError);
    current.postMessage({id, pixels: data.buffer, width: input.width, height: input.height}, [data.buffer]);
  });
  const depth = canvas(result.width, result.height), c = depth.getContext('2d');
  const output = c.createImageData(depth.width, depth.height), values = new Uint8Array(result.depth);
  if (values.length !== depth.width * depth.height) throw Error('Модель вернула неполную карту глубины.');
  for (let i = 0; i < values.length; i++) {
    output.data[i * 4] = output.data[i * 4 + 1] = output.data[i * 4 + 2] = values[i];
    output.data[i * 4 + 3] = 255;
  }
  c.putImageData(output, 0, 0);
  return encode(depth);
}

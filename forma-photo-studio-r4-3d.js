import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {aspect, canvas, clamp, encode} from './forma-photo-studio-r4-imaging.js';

const DEG = Math.PI / 180;
function graphics() {
  const renderer = new T.WebGLRenderer({alpha: false, antialias: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x252723);
  renderer.outputColorSpace = T.SRGBColorSpace;
  return renderer;
}
function viewport(renderer, ratio, limit) {
  const w = Math.max(1, Math.round(limit * Math.min(1, ratio)));
  const h = Math.max(1, Math.round(limit * Math.min(1, 1 / ratio)));
  renderer.setSize(w, h, false);
  return {w, h};
}
function lens(camera, values, ratio) {
  camera.aspect = ratio;
  camera.fov = 2 * Math.atan(36 / Math.max(ratio, 1) / (2 * values.lens)) / DEG;
  camera.zoom = values.zoom;
  camera.updateProjectionMatrix();
  if (values.vertical) {
    const angles = new T.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
    const correction = angles.x * values.vertical / 25;
    angles.x -= correction;
    camera.quaternion.setFromEuler(angles);
    camera.projectionMatrix.elements[9] -= Math.tan(correction) * camera.projectionMatrix.elements[5];
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
}
function free(scene) {
  const disposed = new Set();
  const dispose = value => {
    if (value && !disposed.has(value)) { disposed.add(value); value.dispose(); }
  };
  scene.traverse(node => {
    dispose(node.geometry);
    for (const material of [node.material].flat().filter(Boolean)) {
      for (const value of Object.values(material)) if (value?.isTexture) dispose(value);
      dispose(material);
    }
  });
}
function contours(depth) {
  const dst = canvas(depth.width, depth.height), provider = dst.getContext('2d');
  provider.drawImage(depth, 0, 0);
  const src = provider.getImageData(0, 0, dst.width, dst.height);
  const result = provider.createImageData(dst.width, dst.height);
  for (let y = 0; y < dst.height; y++) {
    for (let x = 0; x < dst.width; x++) {
      const p = (y * dst.width + x) * 4;
      const dx = x + 1 < dst.width ? Math.abs(src.data[p] - src.data[p + 4]) : 0;
      const dy = y + 1 < dst.height ? Math.abs(src.data[p] - src.data[p + dst.width * 4]) : 0;
      const edge = clamp((Math.max(dx, dy) - 3) * 38, 0, 255);
      result.data[p] = result.data[p + 1] = result.data[p + 2] = edge;
      result.data[p + 3] = 255;
    }
  }
  provider.putImageData(result, 0, 0);
  return dst;
}
export async function openCad(blob) {
  if (blob.size > 75 * 1024 ** 2) throw Error('Модель GLB должна быть меньше 75 МБ.');
  const bytes = await blob.arrayBuffer();
  if (new DataView(bytes).byteLength < 12 || new DataView(bytes).getUint32(0, true) !== 0x46546c67) throw Error('Нужен автономный файл GLB.');
  const gltf = await new GLTFLoader().parseAsync(bytes, '');
  const model = gltf.scene;
  const bounds = new T.Box3().setFromObject(model);
  if (bounds.isEmpty()) { free(model); throw Error('В GLB нет видимой геометрии.'); }
  const center = bounds.getCenter(new T.Vector3());
  const size = bounds.getSize(new T.Vector3());
  const radius = Math.max(1, size.length() / 2);
  const ground = bounds.min.y;
  const scene = new T.Scene();
  scene.add(model, new T.HemisphereLight(0xe7edfd, 0xa49b89, 2.1));
  const sun = new T.DirectionalLight(0xfff3e3, 2);
  sun.position.set(3, 6, 4);
  scene.add(sun);
  const camera = new T.PerspectiveCamera(45, 1, .05, radius * 16 + 30);
  const renderer = graphics();
  let current;
  function render(values, image, limit = 1260) {
    const ratio = aspect(values.format, image);
    const dims = viewport(renderer, ratio, limit);
    const radial = radius * (2.45 + 1.25 * (values.positionY - .65));
    const angle = (values.yaw + (values.positionX - .5) * 150) * DEG;
    const target = new T.Vector3(center.x + (values.aimX - .5) * size.x, center.y + (.5 - values.aimY) * size.y, center.z);
    camera.position.set(center.x + Math.sin(angle) * radial, ground + values.height, center.z + Math.cos(angle) * radial);
    camera.lookAt(target);
    camera.rotateX(values.pitch * DEG);
    lens(camera, values, ratio);
    renderer.render(scene, camera);
    current = dims;
    return renderer.domElement;
  }
  async function capture(values, image) {
    const technical = await encode(render(values, image, 1600), 'image/jpeg', .93);
    const depthMaterial = new T.ShaderMaterial({
      uniforms: {span: {value: Math.max(1, radius * 3)}, nearGuide: {value: Math.max(0, camera.position.distanceTo(center) - radius * 1.35)}},
      vertexShader: 'varying float z; void main(){vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform float span, nearGuide; varying float z; void main(){float d=clamp(1.-(z-nearGuide)/span,0.035,1.);gl_FragColor=vec4(vec3(d),1.);}'
    });
    const depth = canvas(current.w, current.h);
    try {
      renderer.setClearColor(0x000000);
      scene.overrideMaterial = depthMaterial;
      renderer.render(scene, camera);
      depth.getContext('2d').drawImage(renderer.domElement, 0, 0);
    } finally {
      scene.overrideMaterial = null;
      renderer.setClearColor(0x252723);
      depthMaterial.dispose();
      renderer.render(scene, camera);
    }
    return {technical, depth: await encode(depth), contours: await encode(contours(depth))};
  }
  return {render, capture, dispose() { free(scene); renderer.dispose(); renderer.forceContextLoss(); }};
}
export function openDepth(image, depthImage) {
  if (Math.abs(Math.log((image.width / image.height) / (depthImage.width / depthImage.height))) > .04) throw Error('Карта глубины должна совпадать по формату с фотографией.');
  const cols = 120, rows = clamp(Math.round(cols * image.height / image.width), 42, 145);
  const map = canvas(cols, rows), ctx = map.getContext('2d', {willReadFrequently: true});
  ctx.drawImage(depthImage, 0, 0, cols, rows);
  const {data} = ctx.getImageData(0, 0, cols, rows);
  const vertices = [], uv = [], indices = [], depth = [];
  const halfWidth = 36 / (2 * 35), halfHeight = halfWidth * image.height / image.width;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const id = i + j * cols, x = i / (cols - 1), y = j / (rows - 1);
      const value = data[id * 4] / 255;
      const z = 1 / (.21 + value * .79);
      depth.push(value);
      vertices.push((2 * x - 1) * z * halfWidth, (1 - 2 * y) * z * halfHeight, -z);
      uv.push(x, 1 - y);
    }
  }
  const link = (a, b, c) => {
    if (Math.max(depth[a], depth[b], depth[c]) - Math.min(depth[a], depth[b], depth[c]) < .17) indices.push(a, b, c);
  };
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const p = i + j * cols;
      link(p, p + cols, p + 1);
      link(p + 1, p + cols, p + cols + 1);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  const textureCanvas = canvas(Math.min(2048, image.width), Math.round(Math.min(2048, image.width) * image.height / image.width));
  textureCanvas.getContext('2d').drawImage(image, 0, 0, textureCanvas.width, textureCanvas.height);
  const texture = new T.CanvasTexture(textureCanvas);
  texture.colorSpace = T.SRGBColorSpace;
  const scene = new T.Scene();
  scene.add(new T.Mesh(geometry, new T.MeshBasicMaterial({map: texture, side: T.DoubleSide})));
  const grid = canvas(24, 24), guide = grid.getContext('2d');
  guide.fillStyle = '#292d31';
  guide.fillRect(0, 0, 24, 24);
  guide.fillStyle = '#3b4044';
  guide.fillRect(0, 0, 12, 12);
  guide.fillRect(12, 12, 12, 12);
  const backdrop = new T.CanvasTexture(grid);
  backdrop.colorSpace = T.SRGBColorSpace;
  backdrop.wrapS = backdrop.wrapT = T.RepeatWrapping;
  backdrop.repeat.set(32, 22);
  scene.background = backdrop;
  const camera = new T.PerspectiveCamera(45, 1, .06, 10);
  const renderer = graphics();
  return {
    render(values, source, limit = 1260) {
      const ratio = aspect(values.format, source);
      viewport(renderer, ratio, limit);
      const yaw = clamp(values.yaw, -20, 20) * DEG;
      camera.position.set(.55 * Math.sin(yaw) + (values.positionX - .5) * .22, clamp((values.height - 1.6) * .075, -.16, .16), .12 * (values.positionY - .65));
      camera.lookAt((values.aimX - .5) * 1.1, (.5 - values.aimY) * .65, -2.6);
      camera.rotateX(clamp(values.pitch, -12, 12) * DEG);
      lens(camera, values, ratio);
      renderer.render(scene, camera);
      return renderer.domElement;
    },
    dispose() { free(scene); backdrop.dispose(); renderer.dispose(); renderer.forceContextLoss(); }
  };
}

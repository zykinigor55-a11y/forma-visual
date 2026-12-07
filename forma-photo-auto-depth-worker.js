import {env, pipeline, RawImage} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';

env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;

let estimator;
self.addEventListener('message', async ({data: {id, pixels, width, height}}) => {
  try {
    estimator ??= pipeline('depth-estimation', 'onnx-community/depth-anything-v2-small', {
      revision: '4472b7362082ad9968fee890ca0f1e5aca36b93d',
      device: 'wasm',
      dtype: 'q8',
      progress_callback: ({status, file, progress}) => {
        if (status === 'progress' && file?.endsWith('.onnx')) self.postMessage({id, progress: Math.round(progress)});
      }
    }).catch(error => { estimator = null; throw error; });
    const estimate = await estimator;
    self.postMessage({id, analyzing: true});
    const {depth} = await estimate(new RawImage(new Uint8Array(pixels), width, height, 4));
    const gray = depth.data;
    self.postMessage({id, depth: gray.buffer, width: depth.width, height: depth.height}, [gray.buffer]);
  } catch (error) {
    self.postMessage({id, error: String(error?.message || error)});
  }
});

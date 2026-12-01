import {handleCadVision} from './cad-cloudflare-handler.mjs';
export default {async fetch(request,env){return await handleCadVision(request,env)||new Response('Not found',{status:404});}};

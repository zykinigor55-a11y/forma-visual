import {FABRICS,sampleFabric,generateFabricData} from './fabrics-v9.mjs';
import {buildTextileBlock} from './banana-textiles-v9.mjs';
import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import crypto from 'node:crypto';
const root=process.argv[2]||'/tmp/forma-fabric-v9';fs.mkdirSync(root,{recursive:true});
const assert=(v,m)=>{if(!v)throw Error(m)};
const crcTable=Array.from({length:256},(_,i)=>{let x=i;for(let j=0;j<8;j++)x=x&1?0xedb88320^(x>>>1):x>>>1;return x>>>0;});
function chunk(name,data){const type=Buffer.from(name),payload=Buffer.concat([type,data]);let crc=0xffffffff;for(const b of payload)crc=crcTable[(crc^b)&255]^(crc>>>8);const a=Buffer.alloc(4),b=Buffer.alloc(4);a.writeUInt32BE(data.length);b.writeUInt32BE((crc^0xffffffff)>>>0);return Buffer.concat([a,payload,b]);}
function png(dest,rgba,n){const ih=Buffer.alloc(13);ih.writeUInt32BE(n,0);ih.writeUInt32BE(n,4);ih[8]=8;ih[9]=6;const raw=Buffer.alloc((n*4+1)*n);for(let y=0;y<n;y++){// GPU data rows are bottom-up; standard PNG top-down.
 Buffer.from(rgba.buffer,rgba.byteOffset+(n-y-1)*n*4,n*4).copy(raw,y*(n*4+1)+1);
 }fs.writeFileSync(dest,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw,{level:6})),chunk('IEND',Buffer.alloc(0))]));}
const report={},seen=new Set();
for(const id of Object.keys(FABRICS)){
 let maxPeriodError=0;
 for(let i=0;i<257;i++){const u=(i*.6180339887498949)%1,v=(i*.414213562373095)%1;const a=sampleFabric(id,u,v);for(const [du,dv] of [[1,0],[0,1],[-1,1]]){const b=sampleFabric(id,u+du,v+dv);for(const key of Object.keys(a))maxPeriodError=Math.max(maxPeriodError,Math.abs(a[key]-b[key]));}}
 assert(maxPeriodError<1e-8,id+' nonperiodic');
 const n=1024,p=generateFabricData(id,n),dir=path.join(root,id);fs.mkdirSync(dir,{recursive:true});
 const seam={};
 for(const key of ['color','normal','roughness','height','opacity']){
  const d=p[key];let e=0,inside=0,count=0;
  for(let y=0;y<n;y++)for(let k=0;k<3;k++){e+=Math.abs(d[(y*n)*4+k]-d[(y*n+n-1)*4+k]);e+=Math.abs(d[y*4+k]-d[((n-1)*n+y)*4+k]);}
  for(let y=0;y<n;y+=4)for(let x=0;x<n-1;x+=4)for(let k=0;k<3;k++){const i=(y*n+x)*4+k;inside+=Math.abs(d[i]-d[i+4]);inside+=Math.abs(d[i]-d[(((y+1)%n)*n+x)*4+k]);count+=2;}
  const edgeMean=e/(6*n),interiorMean=inside/count;seam[key]={edgeMean,interiorMean};
  // Adjacent edge texels need not be identical; periodic continuity and derivative checks are meaningful.
  assert(edgeMean<=Math.max(4,interiorMean*3.5),id+' suspicious edge '+key);
  png(path.join(dir,key+'.png'),d,n);
 }
 // Material-only opaque swatch for the image editor; alpha stays separate in PBR maps.
 const rgb=FABRICS[id].color.slice(1).match(/../g).map(v=>parseInt(v,16));
 const swatch=new Uint8Array(p.color.length);
 for(let k=0;k<swatch.length;k+=4){
   for(let j=0;j<3;j++)swatch[k+j]=Math.round(rgb[j]*p.color[k+j]/255);
   swatch[k+3]=255;
 }
 png(path.join(dir,'banana-swatch.png'),swatch,n);
 const digest=crypto.createHash('sha256').update(p.normal).digest('hex');assert(!seen.has(digest),id+' repeated normal');seen.add(digest);
 report[id]={size:n,tileMeters:p.tileMeters,meanOpacity:p.meanOpacity,maxPeriodError,seam,normalSHA256:digest};
 console.log(id,JSON.stringify({meanOpacity:p.meanOpacity,maxPeriodError}));
}
assert(report.denseVoile.meanOpacity>report.voile.meanOpacity&&report.voile.meanOpacity>report.mesh.meanOpacity,'Incorrect sheer density ordering');
fs.writeFileSync(path.join(root,'proof.json'),JSON.stringify(report,null,2));
fs.writeFileSync(path.join(root,'README.txt'),'10 periodic fabric sets, each 1024 x 1024, 50 mm square repeat. color.png is neutral sRGB albedo with opacity in alpha; multiply by profile color. normal, roughness, height, opacity are non-color data. Standard PNG orientation. Procedural maps, not scanned textiles. Height normalized; use material-specific relief in millimeters. No baked lighting. For Blender use Repeat image extension and UV scale 20 repeats/m. For WebGL use RepeatWrapping and mipmaps. Actual visual quality still requires viewing.');
const promptLibrary={};
for(const id of Object.keys(FABRICS)){
 const params=FABRICS[id].sheer?{system:'sheer',sheerFabric:id}:{system:'both',drapeFabric:id,sheerFabric:'voile'};
 promptLibrary[id]=buildTextileBlock(params);
 assert(promptLibrary[id].prompt.includes('preserve'),'missing geometry guard');
}
fs.writeFileSync(path.join(root,'banana-prompts.json'),JSON.stringify(promptLibrary,null,2));
fs.mkdirSync(path.join(root,'curtain-web-v9'),{recursive:true});
for(const file of ['fabrics-v9.mjs','banana-textiles-v9.mjs','forma-curtains-v9.mjs'])
 fs.copyFileSync(new URL('./'+file,import.meta.url),path.join(root,'curtain-web-v9',file));
fs.mkdirSync(path.join(root,'curtain-web'),{recursive:true});
fs.copyFileSync(new URL('../curtain-web/fabrics-v7.mjs',import.meta.url),path.join(root,'curtain-web','fabrics-v7.mjs'));
console.log('VERIFIED',Object.keys(report).length,'fabric sets and prompt blocks');

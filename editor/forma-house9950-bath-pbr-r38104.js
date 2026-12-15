// R38.104 · bath-only PBR helpers. Source archives: ambientCG CC0.
// 4K master maps on host; 2K tablet / mobile maps for GPU memory. One texture per channel per surface.
export function bathBronze(T){
 const m=new T.MeshPhysicalMaterial({color:0x87705b,metalness:.95,roughness:.34,envMapIntensity:2.7,anisotropy:.45,anisotropyRotation:Math.PI/2,clearcoat:.10,clearcoatRoughness:.35});
 const size=256,cv=document.createElement('canvas');cv.width=cv.height=size;const c=cv.getContext('2d'),im=c.createImageData(size,size);
 let seed=38199;for(let x=0;x<size;x++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const shade=190+(seed%44);for(let y=0;y<size;y++){const p=(y*size+x)*4;im.data[p]=im.data[p+1]=im.data[p+2]=shade;im.data[p+3]=255;}}c.putImageData(im,0,0);
 const tex=new T.CanvasTexture(cv);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(2,1);m.roughnessMap=tex;m.roughness=.39;m.name='PVD brushed bronze · satin';return m;
}
const sharedCache=new Map();
export function bathStonePack(T,portable,onStatus=()=>{}){
 const loader=new T.TextureLoader(),res=portable?'2K':'4K',root='./bath-pbr-r38100/',cache=sharedCache;
 function get(id,channel){const key=id+res+channel;if(!cache.has(key)){cache.set(key,loader.loadAsync(root+id+'_'+res+'_'+channel+'.jpg').then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=channel==='Color'?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=portable?4:8;if(channel==='Color'){const im=t.image,cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const c=cv.getContext('2d');c.drawImage(im,0,0);c.fillStyle=id==='Marble018'?'rgba(220,210,194,.59)':'rgba(232,222,205,.38)';c.fillRect(0,0,cv.width,cv.height);t.image=cv;t.needsUpdate=true;}return t;}));}return cache.get(key);}
 async function apply(id,materials,{roughness=.8,normal=.3,color=0xffffff}={}){
  try{const [albedo,nrm,rough]=await Promise.all(['Color','NormalGL','Roughness'].map(c=>get(id,c)));for(const m of materials){m.map=albedo;m.normalMap=nrm;m.roughnessMap=rough;m.roughness=roughness;m.normalScale.set(normal,normal);m.color.setHex(color);m.needsUpdate=true;}onStatus(id,'ready '+res);}
  catch(e){onStatus(id,'PBR missing — install R38.100 assets');console.warn('Bath PBR '+id,e);}
 }
 return {apply,res};
}

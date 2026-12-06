/* WALK 08 photographic floor maps. Identical crop/orientation for all channels. */
(function(){
'use strict';
const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function atlas(T,maps,raw,hash){
 if(!maps?.map?.image)return null;
 const W=512,H=96,sz=1024,keys=['map','normalMap','roughnessMap'],src={},out={};
 for(const k of keys){if(!maps[k]?.image)continue;let c=make(sz,sz);c.getContext('2d').drawImage(maps[k].image,0,0,sz,sz);src[k]=c}
 const d=src.map.getContext('2d').getImageData(0,0,sz,sz).data;let dx=0,dy=0;
 for(let y=8;y<1016;y+=8)for(let x=8;x<1016;x+=8){let p=(y*sz+x)*4;dx+=Math.abs(d[p]-d[p+32]);dy+=Math.abs(d[p]-d[p+sz*32])}
 if(dx>dy)for(const k of Object.keys(src)){const c=make(sz,sz),g=c.getContext('2d');g.translate(sz,0);g.rotate(Math.PI/2);g.drawImage(src[k],0,0);if(k==='normalMap'){g.setTransform(1,0,0,1,0,0);const im=g.getImageData(0,0,sz,sz);for(let p=0;p<im.data.length;p+=4){const x=im.data[p],y=im.data[p+1];im.data[p]=y;im.data[p+1]=255-x}g.putImageData(im,0,0)}src[k]=c}
 for(const k of Object.keys(src))out[k]=make(W*4,H*3);
 for(let i=0;i<12;i++){let cw=720,ch=Math.round(cw*raw.width/raw.len),x=Math.floor(hash(i,1,raw.seed)*(sz-cw)),y=Math.floor(hash(i,2,raw.seed)*(sz-ch));
 for(const k of Object.keys(src)){let c=make(W,H),g=c.getContext('2d');g.drawImage(src[k],x,y,cw,ch,0,0,W,H);
 if(k==='map'){let im=g.getImageData(0,0,W,H),d=im.data,avg=[0,0,0],target=[151,130,106];for(let p=0;p<d.length;p+=4)for(let j=0;j<3;j++)avg[j]+=d[p+j];avg=avg.map(v=>v/(d.length/4));for(let p=0;p<d.length;p+=4)for(let j=0;j<3;j++)d[p+j]=Math.max(0,Math.min(255,target[j]+(d[p+j]-avg[j])*1.13));g.putImageData(im,0,0)}
 out[k].getContext('2d').drawImage(c,i%4*W,Math.floor(i/4)*H)
 }}
 const result={canvas:out.map};for(const k of ['normalMap','roughnessMap'])if(out[k]){const t=new T.CanvasTexture(out[k]);t.colorSpace=T.NoColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;result[k]=t}
 return result
}
window.FormaLabFloor={atlas};
})();
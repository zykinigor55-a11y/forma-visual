/* Software 3D stays off the UI thread. Same depth-tested rasterizer as the viewer. */
self.window=self;
importScripts('forma-timber-view-review.js?v=1');
let textures=[];
self.onmessage=event=>{
 const m=event.data;
 if(m.type==='texture'){textures[m.index]=m.data;return}
 if(m.type!=='frame')return;
 const a=new Float32Array(m.buffer),triangles=[];
 for(let k=0;k<a.length;k+=24)triangles.push({p:[[a[k],a[k+1],a[k+2]],[a[k+3],a[k+4],a[k+5]],[a[k+6],a[k+7],a[k+8]]],uv:[[a[k+9],a[k+10]],[a[k+11],a[k+12]],[a[k+13],a[k+14]]],color:[a[k+15],a[k+16],a[k+17]],light:a[k+18],kind:a[k+19],tint:[a[k+20],a[k+21],a[k+22]],highlight:a[k+23]===1});
 const pixels=self.FormaTimberRaster(triangles,m.width,m.height,textures);
 self.postMessage({key:m.key,width:m.width,height:m.height,pixels:pixels.buffer},[pixels.buffer]);
};

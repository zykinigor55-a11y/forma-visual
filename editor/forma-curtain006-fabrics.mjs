const OLD=Object.freeze({
  "linen": {
    "name": "Лён натуральный",
    "color": "#c7b49a",
    "roughness": 0.84,
    "sheen": 0.42,
    "sheenRoughness": 0.79,
    "normalStrength": 0.15,
    "transmission": 0.04,
    "yarn": 46,
    "foldScale": 1,
    "physics": {
      "mass": 0.19,
      "tension": 30,
      "compression": 22,
      "shear": 14,
      "bending": 0.3
    },
    "sheer": false
  },
  "softLinen": {
    "name": "Лён мягкий",
    "color": "#ded0ba",
    "roughness": 0.78,
    "sheen": 0.53,
    "sheenRoughness": 0.74,
    "normalStrength": 0.12,
    "transmission": 0.06,
    "yarn": 55,
    "foldScale": 0.8,
    "physics": {
      "mass": 0.15,
      "tension": 24,
      "compression": 17,
      "shear": 11,
      "bending": 0.18
    },
    "sheer": false
  },
  "cotton": {
    "name": "Хлопок",
    "color": "#d5c8b5",
    "roughness": 0.74,
    "sheen": 0.28,
    "sheenRoughness": 0.65,
    "normalStrength": 0.09,
    "transmission": 0.035,
    "yarn": 72,
    "foldScale": 0.65,
    "physics": {
      "mass": 0.17,
      "tension": 33,
      "compression": 25,
      "shear": 17,
      "bending": 0.24
    },
    "sheer": false
  },
  "wool": {
    "name": "Шерсть",
    "color": "#9d9789",
    "roughness": 0.91,
    "sheen": 0.72,
    "sheenRoughness": 0.88,
    "normalStrength": 0.19,
    "transmission": 0.025,
    "yarn": 34,
    "foldScale": 1.5,
    "physics": {
      "mass": 0.28,
      "tension": 27,
      "compression": 20,
      "shear": 13,
      "bending": 0.43
    },
    "sheer": false
  },
  "velvet": {
    "name": "Бархат",
    "color": "#555b5b",
    "roughness": 0.68,
    "sheen": 0.92,
    "sheenRoughness": 0.48,
    "normalStrength": 0.05,
    "transmission": 0.015,
    "yarn": 95,
    "foldScale": 0.42,
    "physics": {
      "mass": 0.32,
      "tension": 25,
      "compression": 18,
      "shear": 12,
      "bending": 0.21
    },
    "sheer": false
  },
  "silk": {
    "name": "Шёлк матовый",
    "color": "#ddd1c4",
    "roughness": 0.4,
    "sheen": 0.35,
    "sheenRoughness": 0.43,
    "normalStrength": 0.055,
    "transmission": 0.1,
    "yarn": 100,
    "foldScale": 0.35,
    "physics": {
      "mass": 0.075,
      "tension": 32,
      "compression": 21,
      "shear": 10,
      "bending": 0.07
    },
    "sheer": false
  },
  "blackout": {
    "name": "Блэкаут",
    "color": "#a49e92",
    "roughness": 0.87,
    "sheen": 0.16,
    "sheenRoughness": 0.82,
    "normalStrength": 0.07,
    "transmission": 0,
    "yarn": 67,
    "foldScale": 0.8,
    "physics": {
      "mass": 0.38,
      "tension": 42,
      "compression": 30,
      "shear": 20,
      "bending": 0.65
    },
    "sheer": false
  },
  "voile": {
    "name": "Тюль вуаль",
    "color": "#f5f0e6",
    "roughness": 0.79,
    "sheen": 0.18,
    "sheenRoughness": 0.77,
    "normalStrength": 0.08,
    "transmission": 0.48,
    "yarn": 63,
    "foldScale": 0.72,
    "physics": {
      "mass": 0.055,
      "tension": 30,
      "compression": 22,
      "shear": 14,
      "bending": 0.055
    },
    "sheer": true
  },
  "denseVoile": {
    "name": "Тюль плотный",
    "color": "#eee9e0",
    "roughness": 0.81,
    "sheen": 0.25,
    "sheenRoughness": 0.8,
    "normalStrength": 0.13,
    "transmission": 0.29,
    "yarn": 78,
    "foldScale": 0.85,
    "physics": {
      "mass": 0.09,
      "tension": 34,
      "compression": 24,
      "shear": 16,
      "bending": 0.1
    },
    "sheer": true
  },
  "mesh": {
    "name": "Тюль сетка",
    "color": "#f3f0e9",
    "roughness": 0.7,
    "sheen": 0.13,
    "sheenRoughness": 0.65,
    "normalStrength": 0.1,
    "transmission": 0.67,
    "yarn": 36,
    "foldScale": 0.6,
    "physics": {
      "mass": 0.04,
      "tension": 25,
      "compression": 18,
      "shear": 10,
      "bending": 0.035
    },
    "sheer": true
  }
});


// FORMA textile engine V9. All coordinates periodic over a 50 mm physical tile.
// No baked shadows, no atlas gutters, no photo lighting. Artistic profiles, not measured scans.
const details={
 linen:{warp:46,weft:38,kind:'plain',width:.40,slub:.24,fuzz:.09,relief:.22,variation:.085},
 softLinen:{warp:56,weft:48,kind:'plain',width:.43,slub:.14,fuzz:.15,relief:.15,variation:.055},
 cotton:{warp:72,weft:68,kind:'twill',width:.43,slub:.04,fuzz:.055,relief:.11,variation:.038},
 wool:{warp:36,weft:32,kind:'twill',width:.48,slub:.20,fuzz:.37,relief:.18,variation:.08},
 velvet:{warp:96,weft:86,kind:'pile',width:.47,slub:.04,fuzz:.80,relief:.055,variation:.045},
 silk:{warp:100,weft:90,kind:'satin',width:.45,slub:.035,fuzz:.015,relief:.045,variation:.032},
 blackout:{warp:68,weft:64,kind:'plain',width:.49,slub:.035,fuzz:.035,relief:.075,variation:.028},
 voile:{warp:64,weft:58,kind:'plain',width:.25,slub:.07,fuzz:.025,relief:.12,variation:.035},
 denseVoile:{warp:78,weft:72,kind:'plain',width:.35,slub:.055,fuzz:.04,relief:.13,variation:.04},
 mesh:{warp:36,weft:32,kind:'mesh',width:.14,slub:.04,fuzz:.015,relief:.15,variation:.035}
};
const finish={
 linen:{fiber:.20,twist:3,anisotropy:.08,anisoRotation:Math.PI/2,roughness:.86,sheen:.40,relief:.14},
 softLinen:{fiber:.22,twist:4,anisotropy:.08,anisoRotation:Math.PI/2,roughness:.82,sheen:.48,relief:.105},
 cotton:{fiber:.11,twist:4,anisotropy:.12,anisoRotation:Math.PI/4,roughness:.76,sheen:.30,relief:.085},
 wool:{fiber:.37,twist:3,anisotropy:.04,anisoRotation:0,roughness:.91,sheen:.75,relief:.14},
 velvet:{fiber:.65,twist:3,anisotropy:.38,anisoRotation:Math.PI/2,roughness:.74,sheen:.88,relief:.065},
 silk:{fiber:.075,twist:4,anisotropy:.58,anisoRotation:Math.PI/2,roughness:.43,sheen:.27,relief:.032},
 blackout:{fiber:.055,twist:3,anisotropy:0,anisoRotation:0,roughness:.88,sheen:.15,relief:.052},
 voile:{fiber:.09,twist:3,anisotropy:.06,anisoRotation:0,roughness:.79,sheen:.21,relief:.075},
 denseVoile:{fiber:.10,twist:3,anisotropy:.06,anisoRotation:0,roughness:.82,sheen:.27,relief:.085},
 mesh:{fiber:.07,twist:3,anisotropy:.04,anisoRotation:0,roughness:.72,sheen:.15,relief:.09}
};
export const FABRICS=Object.freeze(Object.fromEntries(Object.entries(OLD).map(([id,f])=>[id,Object.freeze({...f,...details[id],...finish[id],normalStrength:id==='velvet'?.38:id==='silk'?.48:.72,tileMeters:.05})])));
const mod=(x,n)=>((x%n)+n)%n,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
function hash(x,y,seed){let h=Math.imul(x+seed*13,374761393)^Math.imul(y+seed*7,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;}
function noise(u,v,n,seed){
 const x=mod(u,1)*n,y=mod(v,1)*n,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
 const s=a*a*(3-2*a),t=b*b*(3-2*b),h=(dx,dy)=>hash(mod(i+dx,n),mod(j+dy,n),seed);
 return mix(mix(h(0,0),h(1,0),s),mix(h(0,1),h(1,1),s),t);
}
export function sampleFabric(id,u,v){
 const f=FABRICS[id];if(!f)throw Error('Unknown fabric '+id);
 u=mod(u,1);v=mod(v,1);
 const seed=Object.keys(FABRICS).indexOf(id)+11;
 const slow=noise(u,v,8,seed)-.5, fine=noise(u,v,128,seed+3)-.5;
 const tau=2*Math.PI;
 const macroW=noise(u,v,15,seed+13)-.5,macroF=noise(u,v,19,seed+14)-.5;
 // Periodic slub, strand-specific variation and gentle thread drift.
 const X=u*f.warp+(noise(u,v,12,seed+4)-.5)*f.slub*.9+macroW*f.slub*.55;
 const Y=v*f.weft+(noise(u,v,12,seed+5)-.5)*f.slub*.9+macroF*f.slub*.55;
 const ix=Math.floor(X),iy=Math.floor(Y),wx=mod(ix,f.warp),wy=mod(iy,f.weft);
 const tx=mod(X,1)-.5,ty=mod(Y,1)-.5;
 const sw=hash(wx,0,seed)-.5,sh=hash(0,wy,seed+2)-.5;
 const widthW=f.width*(1+f.slub*(sw+(noise(u,v,20,seed+6)-.5)));
 const widthF=f.width*(1+f.slub*(sh+(noise(u,v,20,seed+7)-.5)));
 const coverW=1-smooth(widthW*.84,widthW*1.08,Math.abs(tx));
 const coverF=1-smooth(widthF*.84,widthF*1.08,Math.abs(ty));
 const cylW=Math.sqrt(Math.max(0,1-(tx/Math.max(widthW,.01))**2))*coverW;
 const cylF=Math.sqrt(Math.max(0,1-(ty/Math.max(widthF,.01))**2))*coverF;
 // Interlacing remains periodic even at the last/first strand.
 // Plain weave alternates over/under; twill and satin use periodic cell phase.
 let over;
 if(f.kind==='twill')over=mod(wx+wy,4)<2?.85:.15;
 else if(f.kind==='satin')over=mod(wx+2*wy,5)<4?.91:.09;
 else over=(wx+wy)%2===0?.86:.14;
 const crossing=coverW*coverF;
 const warpH=cylW*(1-.48*crossing*(1-over));
 const weftH=cylF*(1-.48*crossing*over);
 // Twisted microfilaments inside each yarn, modulated by seamless noise.
 const strandW=Math.sin(tau*(f.twist*X+Math.round(f.weft/3)*v+.32*noise(u,v,48,seed+16)));
 const strandF=Math.sin(tau*(f.twist*Y-Math.round(f.warp/3)*u+.32*noise(u,v,48,seed+17)));
 const filament=(strandW*coverW*(1-crossing*(1-over))+strandF*coverF*(1-crossing*over))*.5;
 const fuzz=noise(u,v,192,seed+8)-.5;
 const fibers=fuzz*f.fuzz;
 let height=clamp(.13+.65*Math.max(warpH,weftH)+.10*Math.min(warpH,weftH)+.065*fine+.16*fibers+f.fiber*.24*filament);
 if(f.kind==='pile'){
  const pileDir=Math.sin(tau*(128*u+16*v+.65*noise(u,v,24,seed+20)));
  height=clamp(.50+.12*noise(u,v,96,seed+9)+.18*noise(u,v,192,seed+10)+.06*pileDir+.10*slow);
 }
 const coverage=1-(1-coverW)*(1-coverF);
 // Coverage opacity is independent of the color / normal maps.
 const opacity=f.sheer?mix(id==='mesh'?.025:id==='denseVoile'?.23:.065,id==='mesh'?.88:.97,coverage):1;
 const strand=sw*coverW*(1-coverF*.6)+sh*coverF*(1-coverW*.6);
 const value=clamp(.96+f.variation*(slow+strand+.28*fine)+f.fiber*.06*filament+.025*fibers-.035*(1-coverage),.82,1);
 const rough=clamp(f.roughness+.055*slow+.07*fibers+.025*filament+(f.kind==='pile'?.035*fine:0),.25,.98);
 return {height,opacity,value,rough};
}
export function generateFabricData(id,n=512){
 if(![256,512,1024,2048].includes(n))throw Error('Unsupported resolution');
 const f=FABRICS[id],h=new Float32Array(n*n),a=new Float32Array(n*n),v=new Float32Array(n*n),r=new Float32Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,s=sampleFabric(id,(x+.5)/n,(y+.5)/n);h[i]=s.height;a[i]=s.opacity;v[i]=s.value;r[i]=s.rough;
 }
 const color=new Uint8Array(n*n*4),normal=new Uint8Array(n*n*4),roughness=new Uint8Array(n*n*4),height=new Uint8Array(n*n*4),opacity=new Uint8Array(n*n*4);
 const at=(x,y)=>h[mod(y,n)*n+mod(x,n)],q=x=>Math.round(clamp(x)*255);
 // Derivative in physical units. Relief profile is an approximate height in millimetres.
 const d=(f.relief/1000)*n/f.tileMeters/2;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,j=i*4;
  const dx=(at(x+1,y)-at(x-1,y))*d,dy=(at(x,y+1)-at(x,y-1))*d,z=Math.hypot(dx,dy,1);
  const c=q(v[i]),alpha=q(a[i]),rr=q(r[i]),hh=q(h[i]);
  color.set([c,c,c,alpha],j);normal.set([q(.5-.5*dx/z),q(.5-.5*dy/z),q(.5+.5/z),255],j);
  roughness.set([rr,rr,rr,255],j);height.set([hh,hh,hh,255],j);opacity.set([alpha,alpha,alpha,255],j);
 }
 return {color,normal,roughness,height,opacity,width:n,heightPixels:n,tileMeters:f.tileMeters,meanOpacity:a.reduce((s,t)=>s+t,0)/a.length};
}
export function fabricMaps(THREE,id,resolution=512){
 const p=generateFabricData(id,resolution);
 const make=(data,srgb=false)=>{
  const t=new THREE.DataTexture(data,resolution,resolution,THREE.RGBAFormat,THREE.UnsignedByteType);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;
  t.generateMipmaps=true;t.anisotropy=4;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.needsUpdate=true;return t;
 };
 return {map:make(p.color,true),normalMap:make(p.normal),roughnessMap:make(p.roughness)};
}

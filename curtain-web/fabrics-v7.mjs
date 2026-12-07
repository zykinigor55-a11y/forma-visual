// Material profiles: artistic starting points, not measured textile laboratory data.
export const FABRICS=Object.freeze({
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

export const DRAPES=Object.keys(FABRICS).filter(k=>!FABRICS[k].sheer);
export const SHEERS=Object.keys(FABRICS).filter(k=>FABRICS[k].sheer);
export const PRESETS=Object.freeze({
 reference:{drapeFabric:'linen',sheerFabric:'voile',mount:'niche',bottom:'pool',drapeLeftOpen:1,drapeRightOpen:1,led:false},
 cotton:{drapeFabric:'cotton',sheerFabric:'denseVoile',mount:'niche',bottom:'touch',led:true},
 velvet:{drapeFabric:'velvet',sheerFabric:'voile',mount:'niche',bottom:'pool',led:true},
 country:{drapeFabric:'wool',sheerFabric:'voile',mount:'rod',bottom:'touch',led:false},
 silk:{drapeFabric:'silk',sheerFabric:'mesh',mount:'niche',bottom:'float',led:false},
 blinds:{system:'blinds',mount:'rod',blindType:'wood',led:false}
});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Neutral, seamless microtexture at 5 cm repeat scale. Per-material different weave/pile,
// no scene rendering, no external texture downloads. Linear normals, sRGB color.
export function fabricMaps(THREE,id,resolution=256){
 const f=FABRICS[id];if(!f)throw Error('Unknown fabric '+id);
 const n=resolution,h=new Float32Array(n*n),a=new Float32Array(n*n);
 const tau=Math.PI*2,idx=(x,y)=>((y+n)%n)*n+(x+n)%n;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/n,v=(y+.5)/n,slub=.09*Math.sin(tau*5*v)+.05*Math.cos(tau*7*u);
  const warp=Math.pow(.5+.5*Math.cos(tau*(f.yarn*u+slub)),id==='mesh'?5:2);
  const weft=Math.pow(.5+.5*Math.cos(tau*(f.yarn*v+.07*Math.sin(tau*7*u))),id==='mesh'?5:2);
  const pile=.5+.5*Math.sin(tau*(37*u+29*v)+1.6*Math.sin(tau*(13*u-17*v)));
  const crossing=.5+.5*Math.cos(tau*(Math.round(f.yarn/2)*u+Math.round(f.yarn/2)*v));
  h[idx(x,y)]=id==='velvet'?.68*pile+.1*warp:id==='wool'?.42*pile+.48*Math.max(warp,weft):.45*Math.max(warp,weft)+.43*warp*weft+.08*crossing;
  a[idx(x,y)]=f.sheer?clamp((id==='mesh'?.035:id==='denseVoile'?.32:.13)+.76*Math.max(warp,weft),.02,.98):1;
 }
 const color=new Uint8Array(n*n*4),normal=new Uint8Array(n*n*4),rough=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const p=idx(x,y),i=p*4;
  const light=clamp(1-(id==='velvet'?.14:.09)*(1-h[p]),0,1)*255;
  color.set([light,light,light,a[p]*255],i);
  const dx=(h[idx(x+1,y)]-h[idx(x-1,y)])*.55,dy=(h[idx(x,y+1)]-h[idx(x,y-1)])*.55,len=Math.hypot(dx,dy,1);
  normal.set([(0.5-.5*dx/len)*255,(.5-.5*dy/len)*255,(.5+.5/len)*255,255],i);
  const r=clamp(f.roughness+.06*(h[p]-.5),0,1)*255;rough.set([r,r,r,255],i);
 }
 const make=(data,srgb=false)=>{
  const t=new THREE.DataTexture(data,n,n,THREE.RGBAFormat,THREE.UnsignedByteType);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;
  t.generateMipmaps=true;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.needsUpdate=true;return t;
 };
 return {map:make(color,true),normalMap:make(normal),roughnessMap:make(rough)};
}

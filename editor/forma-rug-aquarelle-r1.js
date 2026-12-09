// R38.7: palette sampled from approved generated rug. Separate wool fiber and height maps.
const palette='c3b19b c0ac95 bca78e b9a48a b9a38a bda890 c7b5a0 cfbfac c2b09b b3a18b aa9984 a4947f cab8a1 c1ad95 c2ae96 c8b59f c5b29b ccbaa5 d3c2af c4b39f b6a48f b5a490 b5a590 b4a38f cdbaa4 cab8a2 cbb9a4 cebda8 d5c5b2 d5c5b3 d4c4b2 bbaa96 b4a38f b8a691 b9a791 c0ae99 ccb9a3 d5c4b1 d2c1ad d5c5b2 cfbeab cbbaa5 c7b5a0 b4a089 ae9880 b19b82 b7a28a bdaa94 b1a08a b4a38e baa893 beaa93 c3b09a c2af98 bfaa92 bda78e c1ad95 c9b7a2 cbbaa6 cab9a6 ab9b86 a79681 a2917c a4927b af9d86 beaa93 c6b39c d1c0ac d4c4b2 d4c5b3 d1c1ae c9b8a4 aa9985 ae9d87 b6a58f bba994 c0ae99 cdbca8 d4c4b1 d2c2af cebeaa cab9a6 c4b29f c2b09c ac9b85 bdad99 cab9a6 cdbca9 d1c1ae d4c4b2 cebdaa c5b39e c2af9a baa892 b9a691 b8a691'.split(' ');
const APPROVED_COLOR='data:image/webp;base64,UklGRmAEAABXRUJQVlA4IFQEAACwJQCdASrAAIYAPt1iqU+rpaQiKZYMaXAbiWlpizANUOeVAScx45/PWknmD/f8a/9T2e4Rq64FaOaZdtn5v7Z/qwVygrYqIA410QgPDCH8akQpVhl1eek0HXqBhZvDL3bXm1YYi1F4WvVgH2oMhh3jY6HI4fVtkSO2rSm0mo/zWGW/zzdEDjSi4BVKGAwGptiPNtE0+oU94J7Zvp0jZTCpOgBTfwZciUFECqu+BzoiTuc8qQPHik9mLsrVAvsCvKB+ggddK3VoikSvz3H03aH1aIlJhmvTD0Vazk7eejOw20FSAq9o9ocuGnxQyoufK2A9/V0hVswOQJBKfwBtUT+qECJQFgFjdtH0HGqjGk8lSZ7F+ZqPy0dzw8fJ/F+J9Stw6dqA3iZ6STeiW9RU8+9B6CiW/MXoAP7D8xAWLEQo+JW0KfLtIhVGBaLj1TVrN7M6AWu2aY86Ruom3+ojVq9AnKW5F3i/sfVb2BLENXelAQ+zS25sTnUq5M6O6IwhgZMoWUhNMJVyrycF4uGbJ87gk+ltDP+vao2qRbMxp4qiJg2b7Nqq/qQ1GmHFpxZT97P2AAGwb9ndOzzLMw983v8QC99SQvzWTPgatQHM2dqSVzn1HTlREc+vMpONOg59qxmHLL5h81wRX+b1ieul8oJIj09IbR/x12EsBuoIS4A2i4x3tPAgR5iFDMML90jCOWPPIom/fL/12w6hX6fVo7kAcuRT0LhEcfut1hDgSlcJdOeQoLjJVWrm0HPqSTR0ccgrq0Rf1B8z2dkb7hAD0kbgAVvGbPitrQbOg4YLatBNVdRralqpqX6lonA0DWMMU6z3r5GnztvxE96LGhxljbkdKy2ww9g0PxpgZvxRSAQPe7ETtN3pZgWkH4yaqeNpIjzYubnBXZf1kemWR+9srzcHef1ffN6YCTej5mheN4LcoB7cfjvS8EiixluZ0BQcZ4i5d6pxXKOFqMOiCOkY3wNofMLgec/y4MvSDD1XMf6e4GgbR7c6Miux6gNvVP05XP+fDqiDRSi4aS5mJNzhDZCzo95pvuTBePJ3hZIw+CqsuNLdHX00XKpiG6shSjoY9XdtBhS5YfX0MrbaulbZggJ/b7du2vJQV9H6gxEMGazwHtFnjgyLT1hmSy9frmhPxtbHp8/CE/oRuua8+0PazseECMuCejW/J4WT6GGMM8s4DhDbt/atyQuBNV2ZCWQWckYuwItnbqQPEO4g3lXdMtZdb9WULrAN6MUS5WXd4UEYFrIJypCJAfCbP56NyZQyB7PZdU1VMR4y0NM7wQ4H1sRAgEGJPHx4uBqJ0UWP+2B5XEv666JPWxG/EeEepWiWdJdAa6ie+g20GWzP3GIUQdqS5PzwL2zgkCksx2WoayoxN3PsTT2XNG3/KkPiVf9tmGwlBRAgD/Py3QPdr5nMTgZ3l7xqyKl7vCKmUKcy31+AESxMcyOz9jKxEiV3ZBn/C87vhQAA';
let cache={};
function maps(T,mobile){
 const key=mobile?'m':'d';if(cache[key])return cache[key];
 let seed=91817;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const w=mobile?1024:2048,h=Math.round(w*1.6/2.3),col=canvas(w,h),c=col.getContext('2d'),sm=canvas(12,8),sc=sm.getContext('2d');palette.forEach((v,i)=>{sc.fillStyle='#'+v;sc.fillRect(i%12,Math.floor(i/12),1,1)});c.imageSmoothingQuality='high';c.drawImage(sm,0,0,w,h);
 const b=canvas(256,256),bc=b.getContext('2d'),f=canvas(256,256),fc=f.getContext('2d');bc.fillStyle='#777';bc.fillRect(0,0,256,256);
 for(let i=0;i<24000;i++){let x=rand()*256,y=rand()*256,a=rand()*6.283,l=1+rand()*3,v=90+Math.floor(rand()*150);for(const q of [bc,fc]){q.strokeStyle=q===bc?'rgb('+v+','+v+','+v+')':v>165?'rgba(255,249,233,.17)':'rgba(80,63,46,.13)';q.lineWidth=.6+rand();q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+Math.cos(a+.9)*l,y+Math.sin(a+.9)*l,x+Math.cos(a)*l*1.7,y+Math.sin(a)*l*1.7);q.stroke();}}
 c.fillStyle=c.createPattern(f,'repeat');c.fillRect(0,0,w,h);
 const mk=(can,srgb=false)=>{const t=new T.CanvasTexture(can);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;return t};
 const bump=mk(b);bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(12,8.35);
 const d=canvas(128,96),dc=d.getContext('2d'),im=dc.createImageData(128,96);
 for(let y=0;y<96;y++)for(let x=0;x<128;x++){let i=(y*128+x)*4,v=Math.round(104+24*Math.sin(x*.31)*Math.cos(y*.25)+17*Math.sin(x*1.11+y*.6)+20*(rand()-.5));im.data.set([v,v,v,255],i)}dc.putImageData(im,0,0);
 const result={color:mk(col,true),bump,disp:mk(d)};cache[key]=result;
 const image=new Image();image.onload=()=>{c.clearRect(0,0,w,h);c.drawImage(image,0,0,w,h);c.fillStyle=c.createPattern(f,'repeat');c.fillRect(0,0,w,h);result.color.needsUpdate=true;};image.src=APPROVED_COLOR;
 return result;
}
export function buildAquarelle(T,RoundedBoxGeometry,{mobile=false,width=2.3,depth=1.6}={}){
 const w=width,d=depth,g=new T.Group();g.name='FORMA AQUARELLE';let tx=maps(T,mobile);
 const edge=new T.MeshStandardMaterial({color:0xc2b19d,roughness:.96,bumpMap:tx.bump,bumpScale:.0018});
 const base=new T.Mesh(new RoundedBoxGeometry(w,.012,d,3,.004),edge);base.position.y=.006;base.receiveShadow=true;g.add(base);
 const top=new T.Mesh(new T.PlaneGeometry(w-.006,d-.006,mobile?56:112,mobile?40:80),new T.MeshPhysicalMaterial({color:0xffffff,map:tx.color,bumpMap:tx.bump,bumpScale:.0026,displacementMap:tx.disp,displacementScale:.004,displacementBias:-.0016,roughness:.95,metalness:0,sheen:.65,sheenColor:new T.Color(0xece3d6),sheenRoughness:.85}));top.rotation.x=-Math.PI/2;top.position.y=.0125;top.receiveShadow=true;g.add(top);
 g.userData={modelId:'forma-aquarelle',widthMm:Math.round(w*1000),depthMm:Math.round(d*1000),pileMm:12,bumpMm:2.6,displacementMm:4,source:'approved generated print (compact WebP) + procedural wool microstructure'};return g;
}

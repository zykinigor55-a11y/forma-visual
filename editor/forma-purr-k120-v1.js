/* FORMA_PURR_K120_V1 · reconstructed from product photos; not manufacturer CAD. */
(function(G){
'use strict';
const KEY='purr-k120-folding',D=1.2,H=.75,E=.4,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const is=a=>a&&(a.modelId===KEY||a.key===KEY);
const progress=a=>clamp(Number(a.purrOpen)||0,0,1);
const width=a=>D+(Number(a.purrExtension)||E)*progress(a);
function xy(a,p){const t=(a.rotation||0)*Math.PI/180,c=Math.cos(t),s=Math.sin(t);return {x:a.a.x+p.x*c-p.z*s,z:a.a.z+p.x*s+p.z*c}}
function local(a,p){const t=(a.rotation||0)*Math.PI/180,c=Math.cos(t),s=Math.sin(t),x=p.x-a.a.x,z=p.z-a.a.z;return{x:x*c+z*s,z:-x*s+z*c}}
function outline(a,n=48){const e=width(a)-D;return Array.from({length:n},(_,i)=>{const t=2*Math.PI*i/n,c=Math.cos(t);return xy(a,{x:D/2*c+Math.sign(c)*e/2,z:D/2*Math.sin(t)})})}
function wood(T,tint){const c=document.createElement('canvas');c.width=512;c.height=512;const ctx=c.getContext('2d'),im=ctx.createImageData(512,512);const col=new T.Color(tint||'#74513b');for(let y=0;y<512;y++)for(let x=0;x<512;x++){const q=(y+3.1*Math.sin(x*.027)+1.4*Math.sin(x*.065+y*.012)),f=.86+.075*Math.sin(q*.44)+.055*Math.sin(q*1.72)+.025*Math.sin(q*3.9+x*.08)+.02*Math.sin(x*.8+y*2.7);const i=(y*512+x)*4;const p=col.clone().multiplyScalar(f).convertLinearToSRGB();im.data[i]=clamp(p.r*255,0,255);im.data[i+1]=clamp(p.g*255,0,255);im.data[i+2]=clamp(p.b*255,0,255);im.data[i+3]=255}ctx.putImageData(im,0,0);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;return new T.MeshStandardMaterial({map,roughness:.48,metalness:0})}
function mesh(T,geo,mat,parent,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
function build(T,a={}){
const g=new T.Group();g.name='PURR_K120_PARAMETRIC';const e=clamp(Number(a.purrExtension)||E,.3,.6),mat=wood(T,a.purrTint),edge=mat.clone();const core=new T.MeshStandardMaterial({color:0x493121,roughness:.7}),metal=new T.MeshStandardMaterial({color:0x484441,metalness:.7,roughness:.42});
const base=mesh(T,new T.CylinderGeometry(.267,.27,.016,96),mat,g,0,.008,0);base.name='Base plate';
const support=mesh(T,new T.CylinderGeometry(.208,.208,.693,80),core,g,0,.3625,0);support.name='Central pedestal core';
for(let i=0;i<42;i++){const t=2*Math.PI*i/42,r=.214;const rib=mesh(T,new T.BoxGeometry(.012,.69,.031),edge,g,r*Math.cos(t),.363,r*Math.sin(t));rib.rotation.y=-t;rib.name='Vertical oak fluting '+i}
mesh(T,new T.CylinderGeometry(.22,.208,.022,80),mat,g,0,.703,0);
for(const z of [-.14,.14])mesh(T,new T.BoxGeometry(.72,.025,.023),metal,g,0,.707,z).name='Visual slide rail';
const top=new T.Group();g.add(top);
function half(sign){const sh=new T.Shape();sh.moveTo(sign*.0006,-.6);for(let i=0;i<=96;i++){const t=-Math.PI/2+i*Math.PI/96;sh.lineTo(sign*.6*Math.cos(t),.6*Math.sin(t))}sh.lineTo(sign*.0006,-.6);sh.closePath();const geo=new T.ExtrudeGeometry(sh,{depth:.021,bevelEnabled:true,bevelThickness:.001,bevelSize:.001,bevelSegments:2,steps:1,curveSegments:48});geo.rotateX(-Math.PI/2);const pos=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/1.2+.5,pos.getZ(i)/1.2+.5);uv.needsUpdate=true;const m=mesh(T,geo,mat,top,0,H-.022,0);m.name=sign<0?'Left sliding tabletop':'Right sliding tabletop';return m}
const l=half(-1),r=half(1),leaf=mesh(T,new T.BoxGeometry(e-.002,.022,D-.002),mat,top,0,H-.011,0);leaf.name='Central extension leaf';
function pose(p){p=clamp(p,0,1);const gap=e*p;l.position.x=-gap/2;r.position.x=gap/2;leaf.scale.x=Math.max(.001,p);leaf.position.y=H-.011-.09*(1-Math.min(1,p*2));leaf.visible=p>.015;g.userData.purrProgress=p}
g.userData.purrPose=pose;pose(progress(a));return g
}
// Surface anchors stay in local metres. The centre of a serving piece is moved with its panel.
function remapX(x,oldP,newP,extension=E){const delta=(newP-oldP)*extension/2;if(Math.abs(x)<.012)return x;return x+Math.sign(x)*delta}
function seatSlots(a,n,gap=.035){const count=clamp(Math.round(n)||4,2,8),R=.6+.575/2+gap,ext=is(a)?(width(a)-D)/2:0,w=is(a)?1.2:a.width,l=is(a)?1.2:a.length;return Array.from({length:count},(_,i)=>{const t=2*Math.PI*i/count,cs=Math.cos(t),sn=Math.sin(t);return {x:(is(a)?R:w/2+.2875+gap)*cs+Math.sign(cs)*ext,z:(is(a)?R:l/2+.2875+gap)*sn,rotation:Math.atan2(-cs,-sn)*180/Math.PI}})}
function linked(arch,a){return arch.filter(v=>v.type==='chair'&&v.seatAnchor?.id===a.id)}
function sync(arch){for(const c of arch){if(c.type!=='chair'||!c.seatAnchor)continue;const b=c.seatAnchor,t=arch.find(v=>v.id===b.id);if(!t||t.type!=='dining'){delete c.seatAnchor;continue}const p=seatSlots(t,b.count,b.gap)[b.slot];if(!p){delete c.seatAnchor;continue}c.a=xy(t,p);c.b={...c.a};c.rotation=((t.rotation||0)+p.rotation+360)%360;c.mount=0}}
function setProgress(arch,a,p){const old=progress(a),ext=Number(a.purrExtension)||E;p=clamp(p,0,1);for(const d of arch){if(d.decorAnchor?.id!==a.id||!Array.isArray(d.decorAnchor.point))continue;const k=d.decorAnchor.point;const x=remapX(k[0],old,p,ext);const z=k[2];const reach=Math.sqrt(Math.max(0,.6*.6-z*z))+ext*p/2;const margin=Math.min(.25,Math.max(d.width||.06,d.length||.06)/2);k[0]=clamp(x,-Math.max(0,reach-margin),Math.max(0,reach-margin));d.a=xy(a,{x:k[0],z});d.b={...d.a}}
a.purrOpen=p;a.width=width(a);a.length=D;a.height=H;sync(arch)}
G.FormaPurr={KEY,D,H,E,is,progress,width,xy,local,outline,build,remapX,seatSlots,linked,sync,setProgress};
})(globalThis);

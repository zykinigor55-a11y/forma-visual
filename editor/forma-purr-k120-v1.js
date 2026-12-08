/* FORMA_PURR_K120_V1 · reconstructed from product photos; not manufacturer CAD. */
(function(G){
'use strict';
const KEY='purr-k120-folding',D=1.2,H=.75,E=.4,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const is=a=>a&&(a.modelId===KEY||a.key===KEY);
const diameter=a=>clamp(Number(a?.purrDiameter)||D,.9,1.2);
const progress=a=>clamp(Number(a.purrOpen)||0,0,1);
const slide=p=>clamp(p/.68,0,1);
const width=a=>diameter(a)+clamp(Number(a.purrExtension)||E,.3,.6)*slide(progress(a));
function xy(a,p){const t=(a.rotation||0)*Math.PI/180,c=Math.cos(t),s=Math.sin(t);return {x:a.a.x+p.x*c-p.z*s,z:a.a.z+p.x*s+p.z*c}}
function local(a,p){const t=(a.rotation||0)*Math.PI/180,c=Math.cos(t),s=Math.sin(t),x=p.x-a.a.x,z=p.z-a.a.z;return{x:x*c+z*s,z:-x*s+z*c}}
function outline(a,n=48){const d=diameter(a),e=width(a)-d;return Array.from({length:n},(_,i)=>{const t=2*Math.PI*i/n,c=Math.cos(t);return xy(a,{x:d/2*c+Math.sign(c)*e/2,z:d/2*Math.sin(t)})})}
function wood(T,tint){const c=document.createElement('canvas');c.width=512;c.height=512;const ctx=c.getContext('2d'),im=ctx.createImageData(512,512);const col=new T.Color(tint||'#74513b');for(let y=0;y<512;y++)for(let x=0;x<512;x++){const q=(y+3.1*Math.sin(x*.027)+1.4*Math.sin(x*.065+y*.012)),f=.86+.075*Math.sin(q*.44)+.055*Math.sin(q*1.72)+.025*Math.sin(q*3.9+x*.08)+.02*Math.sin(x*.8+y*2.7);const i=(y*512+x)*4;const p=col.clone().multiplyScalar(f).convertLinearToSRGB();im.data[i]=clamp(p.r*255,0,255);im.data[i+1]=clamp(p.g*255,0,255);im.data[i+2]=clamp(p.b*255,0,255);im.data[i+3]=255}ctx.putImageData(im,0,0);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;return new T.MeshStandardMaterial({map,roughness:.48,metalness:0})}
function mesh(T,geo,mat,parent,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
function build(T,a={}){
const g=new T.Group(),d=diameter(a),radius=d/2,baseScale=.82+.18*(d-.9)/.3;g.name='PURR_K'+Math.round(d*100)+'_PARAMETRIC';const e=clamp(Number(a.purrExtension)||E,.3,.6),mat=wood(T,a.purrTint),edge=mat.clone();edge.map=mat.map.clone();edge.map.center.set(.5,.5);edge.map.rotation=Math.PI/2;edge.map.needsUpdate=true;const core=new T.MeshStandardMaterial({color:0x493121,roughness:.7}),metal=new T.MeshStandardMaterial({color:0x484441,metalness:.7,roughness:.42});
const footProfile=[[0,0],[.263,0],[.269,.002],[.271,.005],[.271,.011],[.267,.015],[0,.015]].map(p=>new T.Vector2(...p));const base=mesh(T,new T.LatheGeometry(footProfile,128),mat,g);base.name='Round bevelled base plate';
const support=mesh(T,new T.CylinderGeometry(.208,.208,.693,80),core,g,0,.3625,0);support.name='Central pedestal core';
for(let i=0;i<38;i++){const t=2*Math.PI*i/38,r=.211;const sh=new T.Shape();const w=.032,h=.012,b=.0015;sh.moveTo(-w/2+b,-h/2);sh.lineTo(w/2-b,-h/2);sh.quadraticCurveTo(w/2,-h/2,w/2,-h/2+b);sh.lineTo(w/2,h/2-b);sh.quadraticCurveTo(w/2,h/2,w/2-b,h/2);sh.lineTo(-w/2+b,h/2);sh.quadraticCurveTo(-w/2,h/2,-w/2,h/2-b);sh.lineTo(-w/2,-h/2+b);sh.quadraticCurveTo(-w/2,-h/2,-w/2+b,-h/2);const geo=new T.ExtrudeGeometry(sh,{depth:.677,bevelEnabled:false,curveSegments:3});geo.rotateX(-Math.PI/2);const pos=geo.attributes.position,uv=geo.attributes.uv;for(let j=0;j<pos.count;j++)uv.setXY(j,pos.getY(j)/.677,pos.getX(j)/.032+.5);uv.needsUpdate=true;const rib=mesh(T,geo,edge,g,r*Math.cos(t),.018,r*Math.sin(t));rib.rotation.y=-t+Math.PI/2;rib.name='Vertical oak stave '+i}
mesh(T,new T.CylinderGeometry(.22,.208,.022,80),mat,g,0,.703,0);
for(const z of [-.14,.14])mesh(T,new T.BoxGeometry(.72,.025,.023),metal,g,0,.707,z).name='Visual slide rail';
for(const part of g.children){part.position.x*=baseScale;part.position.z*=baseScale;part.scale.x*=baseScale;part.scale.z*=baseScale;}const top=new T.Group();g.add(top);
function half(sign){const sh=new T.Shape();sh.moveTo(sign*.0006,-radius);for(let i=0;i<=96;i++){const t=-Math.PI/2+i*Math.PI/96;sh.lineTo(sign*radius*Math.cos(t),radius*Math.sin(t))}sh.lineTo(sign*.0006,-radius);sh.closePath();const geo=new T.ExtrudeGeometry(sh,{depth:.021,bevelEnabled:true,bevelThickness:.001,bevelSize:.001,bevelSegments:2,steps:1,curveSegments:48});geo.rotateX(-Math.PI/2);const pos=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/d+.5,pos.getZ(i)/d+.5);uv.needsUpdate=true;const m=mesh(T,geo,mat,top,0,H-.022,0);m.name=sign<0?'Left sliding tabletop':'Right sliding tabletop';return m}
const l=half(-1),r=half(1);const leafGroup=new T.Group();leafGroup.name='Rigid two-piece central leaf';top.add(leafGroup);for(const side of [-1,1]){const sh=new T.Shape();const x=e/2-.0015,z=d/4-.0007;sh.moveTo(-x+.001,-z);sh.lineTo(x-.001,-z);sh.lineTo(x,-z+.001);sh.lineTo(x,z-.001);sh.lineTo(x-.001,z);sh.lineTo(-x+.001,z);sh.lineTo(-x,z-.001);sh.lineTo(-x,-z+.001);sh.closePath();const geo=new T.ExtrudeGeometry(sh,{depth:.021,bevelEnabled:true,bevelThickness:.0005,bevelSize:.0005,bevelSegments:2});geo.rotateX(-Math.PI/2);const pos=geo.attributes.position,uv=geo.attributes.uv;for(let j=0;j<pos.count;j++)uv.setXY(j,pos.getX(j)/d+.5,(pos.getZ(j)+side*d/4)/d+.5);uv.needsUpdate=true;const m=mesh(T,geo,mat,leafGroup,0,-.0215,side*d/4);m.name=side<0?'Extension leaf A':'Extension leaf B'}
const runners=[];for(const z of [-.14,.14])for(const side of [-1,1]){const m=mesh(T,new T.BoxGeometry(.36*baseScale,.012,.014),metal,g,side*.16*baseScale,.708,z*baseScale);m.name='Telescopic runner';runners.push({m,side})}
function pose(p){p=clamp(p,0,1);const gap=e*slide(p),lift=clamp((p-.68)/.32,0,1);l.position.x=-gap/2;r.position.x=gap/2;for(const o of runners)o.m.position.x=o.side*(.16*baseScale+gap/2);leafGroup.position.y=H-.0005-.075*(1-lift);leafGroup.visible=p>.68;g.userData.purrProgress=p}
g.userData.purrPose=pose;pose(progress(a));return g
}
// Surface anchors stay in local metres. The centre of a serving piece is moved with its panel.
function remapX(x,oldP,newP,extension=E){const delta=(slide(newP)-slide(oldP))*extension/2;if(Math.abs(x)<.012)return x;return x+Math.sign(x)*delta}
function seatSlots(a,n,gap){
 const count=clamp(Math.round(n)||4,2,8),purr=is(a);
 // Tuck OLEANDRO seat under the tabletop by 130 mm rather than leaving a gap.
 // Keep a minimum 20 mm between adjacent chair envelopes for dense groups.
 const g=Number.isFinite(gap)?gap:(purr?-.13:.035),minR=.60/(2*Math.sin(Math.PI/count));
 const d=diameter(a),radius=Math.max(d/2+.575/2+g,minR),ext=purr?(width(a)-d)/2:0,w=purr?d:a.width,l=purr?d:a.length;
 return Array.from({length:count},(_,i)=>{const t=2*Math.PI*i/count,cs=Math.cos(t),sn=Math.sin(t);return {x:(purr?radius:w/2+.2875+g)*cs+(Math.abs(cs)<1e-7?0:Math.sign(cs)*ext),z:(purr?radius:l/2+.2875+g)*sn,rotation:Math.atan2(cs,-sn)*180/Math.PI}})
}
function linked(arch,a){return arch.filter(v=>v.type==='chair'&&v.seatAnchor?.id===a.id)}
function sync(arch){for(const c of arch){if(c.type!=='chair'||!c.seatAnchor)continue;const b=c.seatAnchor,t=arch.find(v=>v.id===b.id);if(!t||t.type!=='dining'){delete c.seatAnchor;continue}if(is(t)&&b.gap===.035)b.gap=-.13;const p=seatSlots(t,b.count,b.gap)[b.slot];if(!p){delete c.seatAnchor;continue}c.a=xy(t,p);c.b={...c.a};c.rotation=((t.rotation||0)+p.rotation+360)%360;c.mount=0}}
function setProgress(arch,a,p){const old=progress(a),ext=Number(a.purrExtension)||E;p=clamp(p,0,1);for(const d of arch){if(d.decorAnchor?.id!==a.id||!Array.isArray(d.decorAnchor.point))continue;const k=d.decorAnchor.point;const x=remapX(k[0],old,p,ext);const z=k[2];const reach=Math.sqrt(Math.max(0,(diameter(a)/2)**2-z*z))+ext*slide(p)/2;const margin=Math.min(.25,Math.max(d.width||.06,d.length||.06)/2);k[0]=clamp(x,-Math.max(0,reach-margin),Math.max(0,reach-margin));d.a=xy(a,{x:k[0],z});d.b={...d.a}}
a.purrOpen=p;a.width=width(a);a.length=diameter(a);a.height=H;sync(arch)}
G.FormaPurr={KEY,D,H,E,diameter,is,progress,slide,width,xy,local,outline,build,remapX,seatSlots,linked,sync,setProgress};
})(globalThis);

/* Oak moss R22. Per-tree vertex tint; no source geometry or shared maps modified. */
export function oakMossAmountR22(o){
 const n=Number(o?.oak?.moss);return o?.oak?.moss!=null&&Number.isFinite(n)?Math.max(0,Math.min(100,n)):(/^cedar-r(?:19-oak|20-frame)-/.test(o?.id||'')?80:0);
}
export function applyOakMossR22(T,g,o){
 const strength=oakMossAmountR22(o)/100,frame=/^cedar-r(?:19-oak|20-frame)-/.test(o.id||'');
 if(!g.userData?.nativeOakR68)return;
 const dark=new T.Color('#939684'),green=new T.Color('#748b45'),gold=new T.Color('#9c9a59'),seed=(o.x||0)*.31+(o.y||0)*.73;
 g.traverse(n=>{
  if(!n.isMesh||n.isInstancedMesh||!/^Oak R68 matte longitudinal bark/.test(n.name||''))return;
  const mats=Array.isArray(n.material)?n.material:[n.material];
  if(frame)for(const m of mats){if(m?.color){m.color.multiply(dark);m.roughness=.96;m.envMapIntensity=.12;}}
  const p=n.geometry?.attributes?.position,c=n.geometry?.attributes?.color;
  if(!p||!c||strength===0)return;
  for(let i=0;i<c.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   // Broad irregular moss colonies, concentrated on root flare and shaded sides.
   const angle=Math.atan2(z,x),side=.60+.40*Math.cos(angle+seed);
   const colony=.50+.25*Math.sin(x*4.8+z*3.2+y*2.2+seed)+.15*Math.sin(x*10.1-z*8.9+y*4.3)+.10*Math.sin(z*21.3+y*15.7);
   const reach=Math.max(0,1-Math.max(0,y)/(1.0+strength*4.8));
   const mask=T.MathUtils.smoothstep(colony,.72-strength*.48,.95-strength*.20)*reach*side*strength;
   const t=green.clone().lerp(gold,.23*(.5+.5*Math.sin(x*12+y*8+z*9)));
   c.setXYZ(i,c.getX(i)*(1-mask+mask*t.r),c.getY(i)*(1-mask+mask*t.g),c.getZ(i)*(1-mask+mask*t.b));
  }
  c.needsUpdate=true;
 });
 g.userData.oakMossR22=strength*100;
}

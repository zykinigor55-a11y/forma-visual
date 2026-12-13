// FORMA original procedural juniper. Meter units. No external geometry or textures.
// All LODs share a deterministic skeleton and spray endpoints.
export const JUNIPERS={
 'juniper-blue-chip':{name:'Blue Chip',height:.30,width:1.55,seed:147,shape:'creeping',colors:['#415f58','#55776d','#6d8b81','#78938b']},
 'juniper-mint-julep':{name:'Mint Julep',height:1.15,width:1.95,seed:827,shape:'spreading',colors:['#344e35','#496747','#5e7952','#73865b']},
 'juniper-blue-arrow':{name:'Blue Arrow',height:2.55,width:.65,seed:491,shape:'column',colors:['#395751','#526f66','#678379','#78968b']}
};
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export function createJuniperR1(T,id,level=0,variant=0){
 const cfg=JUNIPERS[id];if(!cfg)throw Error('Unknown juniper '+id);
 level=Math.max(0,Math.min(3,level|0));const R=rng(cfg.seed+variant*739),J=rng(cfg.seed+variant*739+418);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0),tau=Math.PI*2;
 const wood={p:[],c:[],i:[]},leaf={p:[],c:[],i:[]};
 const bark=new T.Color('#655748'),palette=cfg.colors.map(c=>new T.Color(c));
 function vertex(g,p,c){const i=g.p.length/3;g.p.push(p.x,p.y,p.z);g.c.push(c.r,c.g,c.b);return i}
 function tube(a,b,r0,r1,sides=5){const d=b.clone().sub(a);if(d.lengthSq()<1e-10)return;d.normalize();const x=V().crossVectors(d,Math.abs(d.y)>.9?V(1,0,0):up).normalize(),y=V().crossVectors(d,x),k=wood.p.length/3;for(let j=0;j<2;j++)for(let n=0;n<sides;n++){const q=n*tau/sides,p=(j?b:a).clone().addScaledVector(x,Math.cos(q)*(j?r1:r0)).addScaledVector(y,Math.sin(q)*(j?r1:r0));vertex(wood,p,bark.clone().multiplyScalar(.82+.18*Math.cos(q)))}for(let n=0;n<sides;n++){const m=(n+1)%sides;wood.i.push(k+n,k+m,k+sides+n,k+m,k+sides+m,k+sides+n)}}
 function needle(p,d,L,w,c){d=d.clone().normalize();const side=V().crossVectors(d,Math.abs(d.y)>.95?V(1,0,0):up).normalize(),normal=V().crossVectors(side,d).normalize(),k=leaf.p.length/3;vertex(leaf,p,c.clone().multiplyScalar(.72));vertex(leaf,p.clone().addScaledVector(d,L*.43).addScaledVector(side,w),c);vertex(leaf,p.clone().addScaledVector(d,L*.43).addScaledVector(side,-w),c);vertex(leaf,p.clone().addScaledVector(d,L*.55).addScaledVector(normal,w*.85),c.clone().multiplyScalar(1.09));vertex(leaf,p.clone().addScaledVector(d,L).addScaledVector(normal,-w*.22),c);leaf.i.push(k,k+1,k+3,k,k+3,k+2,k+1,k+4,k+3,k+3,k+4,k+2)}
 const sprays=[];
 function addSpray(a,b,size){sprays.push({a,b,size,seed:Math.floor(R()*2147483647),tone:R()});}
 function branch(a,b,phase,scale){const delta=b.clone().sub(a),nodes=9;let prev=a;for(let k=1;k<=nodes;k++){const t=k/nodes,p=a.clone().addScaledVector(delta,t);p.y+=Math.sin(t*Math.PI)*scale*.14;p.x+=Math.sin(t*Math.PI*2+phase)*Math.sin(t*Math.PI)*scale*.055;p.z+=Math.cos(t*Math.PI*2+phase)*Math.sin(t*Math.PI)*scale*.055;
  if(level<3)tube(prev,p,Math.max(.001,scale*.018*(1-(k-1)/nodes)),Math.max(.0007,scale*.018*(1-t)),level===0?5:3);prev=p;
  const dir=delta.clone().normalize(),side=V().crossVectors(dir,Math.abs(dir.y)>.95?V(1,0,0):up).normalize();
  for(let n=0;n<3;n++){const sign=n===0?-1:n===1?1:(R()>.5?1:-1),length=scale*(.18+.19*R())*(.45+.55*Math.sin(t*Math.PI*.85));const tip=p.clone().addScaledVector(side,sign*length*(n===2?.35:1)).addScaledVector(dir,length*(.40+.33*R())).addScaledVector(up,length*(.15+.38*R()));if(cfg.shape==='column'){const maxR=cfg.width*.52*Math.max(.13,Math.pow(1-Math.max(0,tip.y)/cfg.height,.65));const rr=Math.hypot(tip.x,tip.z);if(rr>maxR){tip.x*=maxR/rr;tip.z*=maxR/rr;}}else if(cfg.shape==='creeping')tip.y=Math.min(cfg.height*.96,Math.max(.025,tip.y));else tip.y=Math.min(cfg.height*.96,Math.max(.03,tip.y));
   addSpray(p,tip,scale);}}
 }
 if(cfg.shape==='column'){
  tube(V(0,0,0),V(0,cfg.height,0),.035,.004,6);
  for(let i=0;i<34;i++){const t=(i+1)/35,ang=i*2.399963+(R()-.5)*.35,rad=cfg.width*.42*Math.pow(1-t,.58)*(.75+.25*R()),a=V(0,cfg.height*t*.91,0),b=V(Math.cos(ang)*rad,Math.min(cfg.height*.99,cfg.height*t+.19+.24*R()),Math.sin(ang)*rad);branch(a,b,ang,.34+.10*R());}
 }else{
  const count=cfg.shape==='creeping'?17:20;for(let i=0;i<count;i++){const ang=i*2.399963+(R()-.5)*.42,rad=cfg.width*.48*(.5+.5*R()),a=V(0,.035+R()*.05,0),b=V(Math.cos(ang)*rad,cfg.shape==='creeping'?cfg.height*(.30+.55*R()):cfg.height*(.38+.53*R()),Math.sin(ang)*rad);branch(a,b,ang,rad*.86);}
 }
 const pairs=[9,4,2,1][level];
 for(let si=0;si<sprays.length;si++){const spray=sprays[si];if(level===3&&si%5!==0||level===2&&si%2!==0)continue;const {a,b,size,seed,tone}=spray,r=rng(seed),dir=b.clone().sub(a);if(dir.lengthSq()<1e-8)continue;const len=dir.length();dir.normalize();const axis=V().crossVectors(dir,Math.abs(dir.y)>.93?V(1,0,0):up).normalize(),other=V().crossVectors(dir,axis).normalize();if(level<2)tube(a,b,.0018,.0005,3);
  const c=palette[Math.min(palette.length-1,Math.floor(tone*palette.length))];
  for(let k=0;k<pairs;k++){const t=(k+.5)/pairs,p=a.clone().lerp(b,t),phi=k*2.399963+r()*.45,rad=axis.clone().multiplyScalar(Math.cos(phi)).addScaledVector(other,Math.sin(phi));for(const sign of [-1,1]){const d=dir.clone().multiplyScalar(.80).addScaledVector(rad,sign*(.42+.2*r())).normalize();const L=Math.min(level===3?.16:level===2?.12:.09,Math.max(.011,len*(.17+.09*r())*([1,1.45,2.6,3.8][level])))*(1-.24*t),w=L*([.085,.14,.22,.30][level]);needle(p,d,L,w,c.clone().multiplyScalar(.90+.18*r()));}}
  needle(b,dir,Math.min(.055,len*.22),Math.min(.008,len*.035),c);
 }
 function mesh(g,rough,side){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(g.p,3));geo.setAttribute('color',new T.Float32BufferAttribute(g.c,3));geo.setIndex(g.i);geo.computeVertexNormals();geo.computeBoundingSphere();const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:rough,metalness:0,side}));m.castShadow=true;m.receiveShadow=true;return m;}
 const group=new T.Group();group.name=id+' LOD '+level;group.add(mesh(wood,.96,T.DoubleSide),mesh(leaf,.87,T.DoubleSide));group.userData={species:id,level,triangles:(wood.i.length+leaf.i.length)/3};return group;
}

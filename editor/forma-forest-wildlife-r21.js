/* FORMA R21 forest wildlife. Licensed source GLBs; no generated proxy figures. */
const base='https://vinish-models.pages.dev/';
const credits='https://vinish.dev/free-3d-models/';
export const wildlifeAssets=Object.freeze([
 ['creature-forest-squirrel','Белка рыжая','Sciurus vulgaris',.23,'rabbits-mice-and-squirrels/red-squirrel','rabbits-mice-and-squirrels','Sit','🐿️','Пушистый хвост · сидячая поза'],
 ['creature-forest-robin','Зарянка','Erithacus rubecula',.12,'birds/robin','birds','Idle','🐦','Рыжая грудка · сложенные крылья'],
 ['creature-forest-sparrow','Воробей домовый','Passer domesticus',.12,'birds/house-sparrow','birds','Idle','🐦','Естественный размер · сидячая поза'],
 ['creature-forest-swallowtail','Махаон','Papilio machaon',.035,'butterflies/swallowtail-butterfly','butterflies-and-moths','Fly','🦋','Жёлтые крылья · в полёте'],
 ['creature-forest-peacock','Павлиний глаз','Aglais io',.025,'butterflies/peacock-butterfly','butterflies-and-moths','Fly','🦋','Бордовые крылья · глазчатый рисунок']
].map(([id,name,species,height,path,page,pose,emoji,notes])=>Object.freeze({id,name,species,height,pose,emoji,notes,group:'animals',nativeGLB:base+path+'.glb',modelPath:base+path+'.glb',preview:base+path+'.webp',source:credits+page,license:'CC BY 4.0',author:'vinish.dev',wildlife:true})));
export function seedWildlifeR21(doc,extra,key,cameras){
 const rev=key+':wildlife-r21';if(localStorage.getItem(rev)==='1')return false;
 const W=doc.site.width,H=doc.site.height,rows=[
 ['squirrel','03',.23,3.6,-1.15,0,70,true],
 ['robin','01',.12,3.4,1.25,0,140,true],
 ['sparrow','02',.12,4.0,-1.5,0,55,true],
 ['swallowtail','04',.035,2.15,-.65,.72,35,false],
 ['peacock','04',.025,2.5,-.85,.55,120,false],
 ['sparrow','10',.12,4.5,1.3,0,95,true]
 ];
 const added=[];for(const [sp,shot,height,d,side,lift,rotation,perch] of rows){
 const id='cedar-r21-'+sp+'-'+shot;if(extra.some(o=>o.id===id))continue;
 const c=cameras.find(o=>o.id==='cedar-editorial-'+shot);if(!c)continue;
 const x=c.position[0]+W/2,y=c.position[2]+H/2,dx=c.target[0]-c.position[0],dy=c.target[2]-c.position[2],L=Math.hypot(dx,dy)||1,fx=dx/L,fy=dy/L;
 added.push({id,type:'creature-forest-'+sp,x:Math.max(.5,Math.min(W-.5,x+fx*d-fy*side)),y:Math.max(.5,Math.min(H-.5,y+fy*d+fx*side)),height,rotation,lift,perch,shot:'cedar-editorial-'+shot});
 }
 if(added.length){const old=localStorage.getItem(key);if(old)localStorage.setItem(key+':backup-before-r21',old);extra.push(...added);localStorage.setItem(key,JSON.stringify(extra));}
 localStorage.setItem(rev,'1');return Boolean(added.length);
}
// Find a real supporting branch by ray casting against the generated oak wood;
// never put a perched animal in empty air. If no usable support, leave it on ground.
export function perchWildlifeR21(T,root,origin,ground,shot){
 const candidates=[];root.updateMatrixWorld(true);
 for(const g of root.children){if(!/^object:(?:cedar-r19-oak-|cedar-r20-frame-)/.test(g.userData?.key||''))continue;
 if(Math.hypot(g.position.x-origin.x,g.position.z-origin.z)>7)continue;
 g.traverse(n=>{if(!n.isMesh||n.isInstancedMesh||n.userData?.selectionProxy)return;const mats=Array.isArray(n.material)?n.material:[n.material];if(mats.some(m=>m?.vertexColors&&m.normalMap))candidates.push(n);});
 }
 if(!candidates.length)return null;
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);ray.near=0;ray.far=4.8;
 let best=null,score=Infinity;
 for(let j=0;j<18;j++){const angle=j*2.39996,r=j===0?0:.30*Math.sqrt(j);const x=origin.x+Math.cos(angle)*r,z=origin.z+Math.sin(angle)*r;
 ray.set(new T.Vector3(x,ground+5.0,z),down);
 for(const hit of ray.intersectObjects(candidates,false)){const y=hit.point.y-ground;if(y<1.25||y>4.2)continue;
 const n=hit.face?.normal?.clone().transformDirection(hit.object.matrixWorld);if(!n||n.y<.45)continue;
 const cost=r*1.4+Math.abs(y-2.1)*.6;if(cost<score){score=cost;best=hit.point.clone();}break;}
 }
 return best;
}

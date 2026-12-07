// Rectangular ceiling module for a room aligned to the window's local coordinates.
// Owns only its own ceiling slab. Does not boolean or mutate unrelated scene meshes.
export function createCeilingPocket(THREE,{width=6,depth=5.5,centerZ=-2.4,height=2.84,thickness=.18,material}={}){
 const root=new THREE.Group();root.name='FORMA rectangular ceiling';
 const mat=material||new THREE.MeshStandardMaterial({color:0xf1eee8,roughness:.85});
 const owned=!material; const cuts=new Map(); let id=0;
 const xmin=-width/2,xmax=width/2,zmin=centerZ-depth/2,zmax=centerZ+depth/2;
 const EPS=1e-6;
 function slab(x0,x1,z0,z1){
  if(x1-x0<EPS||z1-z0<EPS)return;
  const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,thickness,z1-z0),mat);
  m.position.set((x0+x1)/2,height+thickness/2,(z0+z1)/2);m.receiveShadow=true;m.castShadow=true;root.add(m);
 }
 function rebuild(){
  for(const o of [...root.children]){root.remove(o);o.geometry.dispose();}
  const xs=[xmin,xmax],zs=[zmin,zmax];
  for(const c of cuts.values()){xs.push(c.x0,c.x1);zs.push(c.z0,c.z1);}
  const X=[...new Set(xs)].sort((a,b)=>a-b),Z=[...new Set(zs)].sort((a,b)=>a-b);
  for(let i=1;i<X.length;i++)for(let j=1;j<Z.length;j++){
   const x=(X[i-1]+X[i])/2,z=(Z[j-1]+Z[j])/2;
   if(![...cuts.values()].some(c=>x>c.x0-EPS&&x<c.x1+EPS&&z>c.z0-EPS&&z<c.z1+EPS))slab(X[i-1],X[i],Z[j-1],Z[j]);
  }
 }
 function createCeilingOpening(opening){
  if(!opening||Math.abs(opening.ceilingY-height)>.001)throw Error('Ceiling height mismatch');
  const cx=opening.centerX||0;
  const c={x0:cx-opening.width/2,x1:cx+opening.width/2,z0:opening.centerZ-opening.depth/2,z1:opening.centerZ+opening.depth/2};
  if(c.x0<xmin-EPS||c.x1>xmax+EPS||c.z0<zmin-EPS||c.z1>zmax+EPS)throw Error('Niche outside ceiling bounds');
  const token=++id;cuts.set(token,c);rebuild();return token;
 }
 function restoreCeilingOpening(token){if(cuts.delete(token))rebuild();}
 rebuild();
 return {root,createCeilingOpening,restoreCeilingOpening,get openings(){return cuts.size},dispose(){for(const o of root.children)o.geometry.dispose();root.clear();cuts.clear();if(owned)mat.dispose();root.removeFromParent();}};
}

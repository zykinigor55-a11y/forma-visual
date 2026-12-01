/* Imported house V5: source V14 mesh templates, original roof plane clipping. */
(()=>{'use strict';
const eps=1e-7;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function clip(poly,fn){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=fn(a),db=fn(b),ia=da>=-eps,ib=db>=-eps;if(ia)out.push(a);if(ia!==ib){const t=da/(da-db);out.push(a.map((v,j)=>v+(b[j]-v)*t))}}return out}
function rebuild(project,pack){
 const spec=project.meta?.repairV14;if(!spec||spec.applied)return project;
 if(pack.type!=='lafet'||!pack.corner?.v||!pack.plain?.v||!pack.jamb?.v||pack.pitch!==.333)throw Error('Исходные шаблоны V14 не подтверждены');
 const segs=spec.segments;if(!Array.isArray(segs)||segs.length<1||segs.length>1000)throw Error('Неверное описание венцов');
 const bins=new Map(),stats={corner:0,jamb:0,end:0,plain:0,segments:0,faces:0};
 function roofY(x,z){let h=Infinity,best=-Infinity;for(let p of spec.planes||[])if(x>=p.x0-.025&&x<=p.x1+.025&&z>=p.z0-.025&&z<=p.z1+.025)best=Math.max(best,p.a*x+p.b*z+p.c);return Number.isFinite(best)?best-.055:h}
 function bin(id,end,cut){let k=id+'|'+end+'|'+cut,g=bins.get(k);if(!g){g={id,group:end?'timber_end':cut?'timber_cut':'cedar',detail:'approved-timber-template',textureKind:end?5:cut?7:4,vs:[],fs:[],uv:[],keys:new Map()};bins.set(k,g)}return g}
 function addTri(id,end,tri,cut=false){const [a,b,c]=tri,u=b.slice(0,3).map((v,i)=>v-a[i]),v=c.slice(0,3).map((x,i)=>x-a[i]);if(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])<1e-9)return;let g=bin(id,end,cut);let ids=tri.map(p=>{let key=p.map(v=>Math.round(v*100000)).join(',');let i=g.keys.get(key);if(i===undefined){i=g.vs.length;g.keys.set(key,i);g.vs.push(p.slice(0,3));g.uv.push(p.slice(3,5))}return i});if(new Set(ids).size===3){g.fs.push(ids);stats.faces++}}
 for(let s of segs){let [id,axis,l,r,center,width,y0,y1,base,left,right]=s;
  if(![l,r,center,width,y0,y1,base].every(Number.isFinite)||![0,2].includes(axis)||r-l<=eps||width<=0||y1<=y0)throw Error('Некорректный венец '+id);
  const sx=width/pack.width,sy=spec.pitch/pack.pitch,cy=base+.1685*sy,side=2-axis;
  let distance=e=>e[0]==='corner'?e[1]+.32*sx:e[0]==='jamb'?.255*sx:.18*sx;
  let dl=distance(left),dr=distance(right),L=r-l,k=Math.min(1,L*.93/(dl+dr));dl*=k;dr*=k;
  function emit(role,from,to,a,b){if(to-from<eps||Math.abs(b-a)<eps)return;
   const t=pack[role==='end'?'plain':role];stats[role]++;
   for(let i=0;i<t.f.length;i++){let f=t.f[i],q=f.map(j=>[...t.v[j],...t.uv[j]]);q=clip(clip(q,p=>p[0]-from),p=>to-p[0]);if(q.length<3)continue;
    const endFace=!!t.end[i]&&q.every(p=>Math.abs(p[0]-from)<.001||Math.abs(p[0]-to)<.001);
    // Do not retain internal cap at a splice.
    if(endFace){let real=q.every(p=>{let v=a+(p[0]-from)/(to-from)*(b-a);return Math.abs(v-l)<.002||Math.abs(v-r)<.002});if(!real)continue}
    q=q.map(p=>{let xyz=[0,cy+p[1]*sy,0];xyz[axis]=a+(p[0]-from)/(to-from)*(b-a);xyz[side]=center+p[2]*sx;return [...xyz,p[3],p[4]]});
    q=clip(clip(q,p=>p[1]-y0),p=>y1-p[1]);if(q.length<3)continue;
    // Source roof is never moved. Trim only wood above the actual roof envelope.
    q=clip(q,p=>{let h=roofY(p[0],p[2]);return Number.isFinite(h)?h-p[1]:100});if(q.length<3)continue;
    if((b<a)!==(axis===2))q.reverse();
    if(project.meta?.customWoodTextures&&endFace)q=q.map(p=>[...p.slice(0,3),clamp(.5+(p[side]-center)/width*.9,.01,.99),clamp(.5+(p[1]-cy)/(spec.pitch*1.14)*.9,.01,.99)]);
    for(let j=1;j<q.length-1;j++){let tri=[q[0],q[j],q[j+1]],a=tri[1].map((v,i)=>v-tri[0][i]),b=tri[2].map((v,i)=>v-tri[0][i]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],L=Math.hypot(...n)||1,cut=!!project.meta?.customWoodTextures&&!endFace&&['corner','jamb'].includes(role)&&Math.abs(n[axis])/L>.16&&Math.abs(n[axis])/L<.985;if(cut){let angle=Math.atan2(n[side],n[axis]),k=Math.abs(Math.cos(angle)),z0=tri.reduce((t,v)=>t+v[side],0)/3,ax0=tri.reduce((t,v)=>t+v[axis],0)/3;tri=tri.map(v=>[...v.slice(0,3),clamp(.5+(v[side]-center)/width*.78+(v[axis]-ax0)*Math.sin(angle)/width*.35,.01,.99),clamp(.5+(v[1]-cy)/(spec.pitch*1.14)*.9,.01,.99)])}addTri(id,endFace,tri,cut)}
   }
  }
  function edge(e,d,start,sign){let role=e[0];if(role==='corner'){let ext=d*e[1]/(e[1]+.32*sx),mid=start+sign*ext;emit('corner',-.43,0,start,mid);emit('corner',0,.32,mid,start+sign*d)}
   else if(role==='jamb')emit('jamb',-.255,0,start+sign*d,start);
   else emit('end',1.72,1.9,start+sign*d,start)}
  edge(left,dl,l,1);edge(right,dr,r,-1);emit('plain',.41,1.74,l+dl,r-dr);stats.segments++;
 }
 let parts=[...bins.values()].map(({keys,...p})=>p).filter(p=>p.fs.length);
 if(parts.length<1)throw Error('Шаблоны не собраны');
 const result={...project,parts:[...project.parts.filter(p=>!p.id.startsWith('wall-')),...parts],meta:{...project.meta,repairV14:{...spec,applied:true,stats},approvedLafetTextures:pack.textures}};
 if(result.parts.reduce((n,p)=>n+p.vs.length,0)>750000||result.parts.reduce((n,p)=>n+p.fs.length,0)>1000000)throw Error('Модель превышает лимит геометрии; исходный файл не изменён');
 return result
}
function textures(project){let t=project.meta?.customWoodTextures||project.meta?.approvedLafetTextures;if(t){window.FormaTimberLibrary??={state:{textures:{},packs:{}}};Object.assign(window.FormaTimberLibrary.state.textures,{4:t.cedar,5:t.endgrain,...(t.cut?{7:t.cut}:{})})}
 if(!project.meta?.customWoodTextures||project.meta?.bakedUV)return;
 // Keep vertex coordinates and topology unchanged. Use metric UVs rather than stretched template UVs.
 for(let p of project.parts){let isWall=p.id.startsWith('wall-'),isPost=p.id.startsWith('post-'),wood=p.group==='cedar'||p.group==='log_cedar'||p.group==='timber_end'||p.group==='timber_cut';if(!wood||!p.vs.length)continue;
 let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let v of p.vs)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],v[i]);hi[i]=Math.max(hi[i],v[i])}
 let a=hi[0]-lo[0]>=hi[2]-lo[2]?0:2,side=2-a,center=(lo[side]+hi[side])/2,pitch=project.meta.repairV14?.pitch||.4;
 if(p.group==='timber_end'||p.textureKind===5){p.textureKind=5;continue}
 if(p.group==='timber_cut'){p.textureKind=7;p.atlasShade=.98;continue}p.textureKind=4;
 if(isPost){let x=(lo[0]+hi[0])/2,z=(lo[2]+hi[2])/2,R=(hi[0]-lo[0]+hi[2]-lo[2])/4;p.uv=p.vs.map(v=>[(v[1]-lo[1])/2.4,Math.atan2(v[2]-z,v[0]-x)*R/.8]);}
 else if(isWall){p.uv=p.vs.map(v=>[v[a]/2.4+v[1]*.19+(Number(p.id.split('-').at(-1))||0)*.173,v[1]/.8]);}
 else if(!p.uv||p.uv.length!==p.vs.length)p.uv=p.vs.map(v=>[v[a]/2.4,v[1]/.8+v[side]/.8]);
 // Existing beams use their original axial coordinates where present.
 }
}
async function apply(project){if(project.meta?.repairV14&&!project.meta.repairV14.applied){const r=await fetch('assets/timber/editor-library/FORMA_LAFET_V14_APPROVED_PACK.json');if(!r.ok)throw Error('Не удалось загрузить оригинальный пакет V14: '+r.status);project=rebuild(project,await r.json())}textures(project);return project}
window.FormaImportV14={apply,rebuild};
})();
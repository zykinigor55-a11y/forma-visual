
const clamp=(v,a,b,d)=>v==null||v===''||!Number.isFinite(Number(v))?d:Math.max(a,Math.min(b,Number(v)));
export function winterWaterSettingsR308(p={},kind='river'){
 const sea=kind==='sea',lake=kind==='lake';
 return {airTemp:clamp(p.airTemp,-35,10,-8),waterTemp:clamp(p.waterTemp,-3,12,sea?-1:0),salinity:clamp(p.salinity,0,40,sea?35:0),iceCoverage:clamp(p.iceCoverage,0,100,sea?0:lake?55:30),iceThickness:clamp(p.iceThickness,.02,.65,.12),slush:clamp(p.slush,0,100,sea?15:20),rockIce:clamp(p.rockIce,0,100,35),iceSnow:clamp(p.iceSnow,0,100,45),fullFreeze:lake&&p.fullFreeze===true};
}
export function winterWaterStateR308(p,kind,season){
 const w=winterWaterSettingsR308(p,kind),active=season==='winter',freezingPoint=-.054*w.salinity,cold=w.airTemp<0&&w.waterTemp<=freezingPoint+.05,full=active&&cold&&kind==='lake'&&w.fullFreeze,ice=active&&cold?(full?1:w.iceCoverage/100):0;
 return {...w,active,freezingPoint,cold,full,ice,slush:active&&cold&&!full?w.slush/100:0,icing:active&&w.airTemp<0?w.rockIce/100:0,iceSnow:active&&cold?w.iceSnow:0};
}
export function winterEffectiveWaterR308(r,kind,season){
 const s=winterWaterStateR308(r,kind,season);if(!s.active)return r;
 const atten=s.full?0:Math.max(.18,1-s.ice*(kind==='sea'?0:.8));
 return {...r,...(kind==='river'?{flow:r.flow*atten,ripple:r.ripple*atten,riverFoam:r.riverFoam*atten,lilies:0,lilyFlowers:0,irises:0}:{waves:r.waves*atten,speed:r.speed*atten,foam:r.foam*atten})};
}
export function winterWaterDistanceR308(p,kind,x,y){if(kind==='river'){const n=p.nearest(x,y);return n?n.half-n.distance:-Infinity;}return p.signed(x,y);}
const noise=(x,y)=>.5+.23*Math.sin(x*2.17+y*.73)+.17*Math.sin(x*.61-y*2.83)+.1*Math.cos(x*4.3+y*2.1);
export function winterSnowFactorR308(p,kind,x,y){const d=winterWaterDistanceR308(p,kind,x,y);if(d>=0)return 0;const r=p.r,s=kind==='sea'?.45+(r.waves||0)*.026:kind==='river'?.18+(r.flow||0)*.007:.2+(r.waves||0)*.008;return Math.max(0,Math.min(1,(-d-s*(.7+.3*noise(x,y)))/.65));}
export function winterIceAtR308(p,kind,s,x,y){
 const d=winterWaterDistanceR308(p,kind,x,y);if(!s.ice)return false;if(kind==='sea'){const surf=(p.r.waves||0)/100;return d<=-.04&&d>=-(.35+.95*s.ice)*(1-.45*surf)*(.75+.35*noise(x,y));}if(d<0)return false;if(s.full)return true;
 const n=kind==='river'?p.nearest(x,y):null,max=kind==='sea'?3:kind==='river'?Math.min(2.8,(n?.half||1)*.78):5;
 return d<max*s.ice*(.65+.7*noise(x,y));
}
export function addWinterWaterR308(T,g,water,p,kind,{pos,width,height,season,terrainAt}){
 const s=winterWaterStateR308(p.r,kind,season);if(!s.active||!water)return;
 water.material.color.set(kind==='sea'?'#385563':kind==='river'?'#465a60':'#4b626c');water.material.roughness=Math.max(.19,water.material.roughness);if(s.full)water.visible=false;
 // Near-parcel irregular continuous ice patches, bounded geometry; never cover an open marine horizon.
 const step=Math.max(.16,Math.max(width,height)/250),vs=[],colors=[],indices=[];const top=p.r.level+.035+s.iceThickness*.22;
 const color=new T.Color(),add=(x,y,h,c)=>{const q=pos(x,y);const base=kind==='sea'&&typeof terrainAt==='function'?terrainAt(q.x,q.z)-p.r.level:0;vs.push(q.x,h+base,q.z);color.set(c);colors.push(color.r,color.g,color.b);};
 if(s.ice){for(let x=0;x<width-step;x+=step)for(let y=0;y<height-step;y+=step){
 const corners=[[x,y],[x+step,y],[x+step,y+step],[x,y+step]];if(!corners.every(q=>winterIceAtR308(p,kind,s,q[0],q[1])))continue;
 const i=vs.length/3,white=noise(x,y)<s.iceSnow/100,c=white?'#cbd4d9':'#91a9b0';for(const q of corners)add(q[0],q[1],top+.018*noise(...q),c);indices.push(i,i+2,i+1,i,i+3,i+2);
 for(let k=0;k<4;k++){const a=corners[k],b=corners[(k+1)%4],nx=(a[0]+b[0])/2+(k===1?step:k===3?-step:0),ny=(a[1]+b[1])/2+(k===2?step:k===0?-step:0);if(winterIceAtR308(p,kind,s,nx,ny))continue;const j=vs.length/3;add(...a,top,'#889fa9');add(...b,top,'#889fa9');add(...b,top-s.iceThickness,'#617d8a');add(...a,top-s.iceThickness,'#617d8a');indices.push(j,j+1,j+2,j,j+2,j+3);}
 }}
 if(indices.length){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();const mesh=new T.Mesh(geo,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.55,clearcoat:.22,side:T.DoubleSide}));mesh.name='winter-water-ice-r308';mesh.receiveShadow=true;mesh.userData.formaWeatherPreview=true;g.add(mesh);}
 if(s.full){ // Fill small gaps at polygon boundary, with the exact original water footprint.
 const m=new T.Mesh(water.geometry.clone(),new T.MeshPhysicalMaterial({color:'#abbec8',roughness:.58,clearcoat:.24,side:T.DoubleSide}));m.position.copy(water.position);m.position.y+=.025;m.name='winter-lake-full-ice-r308';m.receiveShadow=true;g.add(m);
 }
 if(s.slush){const samples=[],limit=kind==='sea'?Math.max(.20,.65-(p.r.waves||0)*.004):2.4;for(let x=.1;x<width;x+=.32)for(let y=.1;y<height;y+=.32){const d=winterWaterDistanceR308(p,kind,x,y);if(d>.04&&d<limit&&!winterIceAtR308(p,kind,s,x,y)&&noise(x*3.1,y*2.3)<s.slush*(kind==='sea'?.28:.68)&&samples.length<650)samples.push({x,y});}
 if(samples.length){const m=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:'#b9ccd2',roughness:.74}),samples.length),o=new T.Object3D();samples.forEach((v,i)=>{const q=pos(v.x,v.y),n=noise(v.x,v.y);o.position.set(q.x,p.r.level+.035,q.z);if(kind==='sea')o.scale.set(.045+n*.085,.012+n*.018,.04+n*.07);else o.scale.set(.08+n*.16,.025+n*.026,.07+n*.12);o.rotation.set(0,i*2.399,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);});m.instanceMatrix.needsUpdate=true;m.name='winter-water-slush-r308';g.add(m);}}
 if(s.icing){g.traverse(m=>{if(!m.isInstancedMesh||!/^forma-shore-stones/.test(m.name)||!m.instanceColor)return;const c=new T.Color(),ice=new T.Color('#bbcbd1'),matrix=new T.Matrix4(),v=new T.Vector3(),origin=pos(0,0);for(let i=0;i<m.count;i++){m.getMatrixAt(i,matrix);v.setFromMatrixPosition(matrix);const d=winterWaterDistanceR308(p,kind,v.x-origin.x,v.z-origin.z);if(d> -2.4&&d<.2&&noise(v.x,v.z)<s.icing){m.getColorAt(i,c);m.setColorAt(i,c.lerp(ice,.62));}}m.instanceColor.needsUpdate=true;});}
}
export function winterWaterPromptR308(input){if((input?.atmosphere?.season||input?.liveAtmosphere?.season)!=='winter')return '';const out=[];for(const o of [...(input?.rivers||[]),...(input?.basins||[])]){const kind=o.type==='river'||o.river?'river':o.type==='sea'||o.basin?.kind==='sea'?'sea':'lake',r=o.river||o.basin||o,s=winterWaterStateR308(r,kind,'winter'),e=winterEffectiveWaterR308(r,kind,'winter');out.push(kind.toUpperCase()+' '+o.id+' air '+s.airTemp+' C, water '+s.waterTemp+' C, salinity '+s.salinity+' ppt; effective ice '+Math.round(s.ice*100)+'%, thickness '+s.iceThickness+' m, slush '+Math.round(s.slush*100)+'%, rock icing '+Math.round(s.icing*100)+'%, snow on ice '+s.iceSnow+'%. '+(s.full?'Fully frozen lake, continuous ice, no moving water, waves, foam or reflections of open water.':kind==='sea'?'Open cold steel-grey marine water, authored winter wave strength '+e.waves+'%, foam '+e.foam+'%; keep all incoming wave faces, crests and troughs LIQUID and free of ice and snow. Sea ice means ONLY a narrow attached land-side ice glaze at the existing shoreline and around exposed coastal rocks. Slush means small wet loose fragments immediately against the shoreline in calm pockets, never long white bands, sheets or snow on the crests or offshore. Snow on ice applies ONLY to the fixed shore ice, never waves. White wave foam is thin transient wet lace, never thick granular snow, never a continuous snow blanket.':kind==='river'?'Open flowing central channel, winter current '+e.flow+'%, edge ice only, no ocean waves; dormant dry reeds, no green lily pads or iris flowers.':'Open lake water with selected marginal ice, no coastal surf.')+' Snow must be absent from liquid water and active wave run-up; exposed dark wet beach, snow only above wash zone. Distinguish translucent blue-grey ice, granular snow and white liquid foam. No extra plants, stones or changed shoreline.');}return out.length?'WINTER WATER OVERRIDE: temperature/ice/season settings override all summer wave, vegetation and snow guidance. '+out.join(' | '):'';}

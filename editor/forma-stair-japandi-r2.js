// FORMA Japandi stairs R2 — round timber rails and actual RectAreaLight per tread.
// Initialise RectAreaLightUniformsLib once in the host WebGL renderer. Area lights have no built-in shadow maps.
export const STAIR_JAPANDI={baluster:.025,newel:.050,pitch:.105,railWidth:.048,railHeight:.048,guardHeight:1,kelvin:2700,lumensPerMeter:160,dimmer:65};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function kelvinColor(T,k){let t=clamp(k,1000,40000)/100,r,g,b;if(t<=66){r=255;g=99.4708025861*Math.log(t)-161.1195681661;b=t<=19?0:138.5177312231*Math.log(t-10)-305.0447927307;}else{r=329.698727446*Math.pow(t-60,-.1332047592);g=288.1221695283*Math.pow(t-60,-.0755148492);b=255;}return new T.Color().setRGB(clamp(r,0,255)/255,clamp(g,0,255)/255,clamp(b,0,255)/255,T.SRGBColorSpace);}
export function linearStep(T,{parent,box,edge,top,dir,z,width,thickness=.035,on=true,onMat,offMat,housing,settings=STAIR_JAPANDI}){
 const span=width-.070,zz=z+width/2,x=edge-dir*.010,y=top-thickness;
 const shell=box(parent,x,y-.002,zz,.010,.004,span,housing);shell.name='Алюминиевый профиль COB под носиком';
 const diffuser=box(parent,x,y-.0045,zz,.007,.001,span,on?onMat:offMat);diffuser.name='Опаловый рассеиватель';diffuser.userData.stairLED=true;
 const light=new T.RectAreaLight(kelvinColor(T,settings.kelvin),0,span,.007);
 light.position.set(x,y-.006,zz);light.lookAt(x-dir*.045,y-.155,zz);light.name='FORMA LED — реальный линейный светильник';light.userData={stairLED:true,span,fixtureType:'linear-COB',kelvin:settings.kelvin,lumensPerMeter:settings.lumensPerMeter};parent.add(light);
 const entry={diffuser,light,span};toggleLinear([entry],on,onMat,offMat,settings,T);return entry;
}
export function toggleLinear(entries,on,onMat,offMat,settings=STAIR_JAPANDI,T){
 const gain=clamp(Number(settings.dimmer),0,100)/100,flux=clamp(Number(settings.lumensPerMeter),0,600),k=clamp(Number(settings.kelvin),2200,4000);
 const color=kelvinColor(T,k);onMat.emissive.copy(color);onMat.color.copy(color).lerp(new T.Color(0xffffff),.55);onMat.emissiveIntensity=on?gain*1.6:0;
 for(const e of entries){e.diffuser.material=on&&gain>0?onMat:offMat;e.light.color.copy(color);e.light.power=on?flux*e.span*gain:0;e.light.visible=on&&gain>0&&flux>0;e.light.userData.kelvin=k;e.light.userData.lumensPerMeter=flux;e.light.userData.dimmer=gain;}
}
function roundedPath(T,points,radius=.035){
 const pts=points.map(p=>new T.Vector3(...p)),path=new T.CurvePath();let last=pts[0];
 for(let i=1;i<pts.length-1;i++){const p=pts[i],a=pts[i-1].clone().sub(p),b=pts[i+1].clone().sub(p),la=a.length(),lb=b.length();if(la<1e-5||lb<1e-5)continue;a.normalize();b.normalize();
 if(a.dot(b)<-.9999){if(last.distanceTo(p)>1e-5)path.add(new T.LineCurve3(last,p));last=p;continue;}
 const d=Math.min(radius,la*.32,lb*.32),start=p.clone().addScaledVector(a,d),end=p.clone().addScaledVector(b,d);
 if(last.distanceTo(start)>1e-5)path.add(new T.LineCurve3(last,start));path.add(new T.QuadraticBezierCurve3(start,p,end));last=end;
 }const end=pts.at(-1);if(last.distanceTo(end)>1e-5)path.add(new T.LineCurve3(last,end));return path;
}
export function timberRail(T,{parent,points,material,width=.048,height=width,name='Круглый дубовый поручень'}){
 const radius=width/2,path=roundedPath(T,points,Math.max(.035,radius*1.6)),length=path.getLength(),g=new T.TubeGeometry(path,Math.max(32,Math.ceil(length/.018)),radius,20,false);
 const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*length/1.2,uv.getY(i)*Math.PI*width/.32);uv.needsUpdate=true;
 const m=new T.Mesh(g,material);m.name=name;parent.add(m);
 for(const p of [points[0],points.at(-1)]){const cap=new T.Mesh(new T.SphereGeometry(radius,20,12),material);cap.position.set(...p);cap.name='Скруглённый торец поручня';parent.add(cap);}return m;
}
export function timberGuard(T,{parent,points,bases,material}){
 timberRail(T,{parent,points,material});const o=STAIR_JAPANDI;
 for(let j=0;j<points.length-1;j++){const A=points[j],B=points[j+1],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[2]-A[2])/o.pitch));for(let i=0;i<=n;i++){if(j>0&&i===0)continue;const t=i/n,x=A[0]+(B[0]-A[0])*t,z=A[2]+(B[2]-A[2])*t,top=A[1]+(B[1]-A[1])*t-.004,base=bases[j](x,z),key=i===0||i===n||i%16===0,r=(key?o.newel:o.baluster)/2,h=top-base+.004;if(h<.06)continue;
 const g=new T.CylinderGeometry(r,r,h,20,1),uv=g.attributes.uv,norm=g.attributes.normal;for(let k=0;k<uv.count;k++){if(Math.abs(norm.getY(k))<.5)uv.setXY(k,uv.getY(k)*h/1.2,uv.getX(k)*Math.PI*2*r/.32);}uv.needsUpdate=true;
 const p=new T.Mesh(g,material);p.position.set(x,(top+base-.004)/2,z);p.name=key?'Круглая дубовая опорная стойка Ø50':'Цилиндрическая дубовая балясина Ø25';parent.add(p);
 }}}

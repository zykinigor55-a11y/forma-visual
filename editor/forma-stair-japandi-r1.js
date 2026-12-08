// Reusable FORMA Japandi stair components. Units metres.
export const STAIR_JAPANDI={baluster:.032,newel:.055,pitch:.105,railWidth:.052,railHeight:.048,guardHeight:1,kelvin:2700};
export function linearStep(T,{parent,box,edge,top,dir,z,width,tread,rise,thickness=.035,on,onMat,offMat,housing}){
 const span=width-.070,zz=z+width/2,x=edge-dir*.008,y=top-thickness-.003;
 box(parent,x,y+.001,zz,.010,.008,span,housing).name='Скрытый профиль COB';
 const diffuser=box(parent,x,y-.003,zz,.007,.002,span,on?onMat:offMat);diffuser.name='Опаловый рассеиватель 2700 K';diffuser.userData.stairLED=true;
 function wash(positions,kind){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex([0,2,1,1,2,3]);geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));geo.computeVertexNormals();
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{gain:{value:on?1:0},kind:{value:kind}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 vUv;uniform float gain;uniform float kind;void main(){float end=smoothstep(0.0,0.045,vUv.x)*smoothstep(0.0,0.045,1.0-vUv.x);float fade=kind<0.5?exp(-2.6*vUv.y):exp(-3.2*vUv.y);gl_FragColor=vec4(1.0,0.77,0.50,end*fade*gain*(kind<0.5?0.34:0.14));}'});
 const m=new T.Mesh(geo,mat);m.name='Равномерная линейная засветка';m.userData.stairLED=true;m.renderOrder=2;parent.add(m);return m;}
 const z0=z+.035,z1=z+width-.035,xx=edge-dir*.0018,y0=top-thickness-.006,y1=top-rise+.002,xa=edge-dir*.004,xb=edge-dir*(tread-.020);
 return {diffuser,washes:[wash([xx,y0,z0,xx,y0,z1,xx,y1,z0,xx,y1,z1],0),wash([xa,y1,z0,xa,y1,z1,xb,y1,z0,xb,y1,z1],1)]};}
export function toggleLinear(entries,on,onMat,offMat){for(const e of entries){e.diffuser.material=on?onMat:offMat;for(const m of e.washes)m.material.uniforms.gain.value=on?1:0;}}
export function timberRail(T,{parent,points,material,width=.052,height=.048,name='Непрерывный дубовый поручень'}){
 const vertices=[],uvs=[],indices=[],arc=[0];for(let i=1;i<points.length;i++)arc.push(arc[i-1]+new T.Vector3(...points[i]).distanceTo(new T.Vector3(...points[i-1])));
 const horizontal=(a,b)=>new T.Vector3(b[0]-a[0],0,b[2]-a[2]).normalize();
 const c=.003,w=width/2,h=height/2,section=[[-w+c,-h],[w-c,-h],[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c]];
 for(let i=0;i<points.length;i++){const p=points[i],a=horizontal(points[Math.max(0,i-1)],p),b=horizontal(p,points[Math.min(points.length-1,i+1)]);if(i===0)a.copy(b);if(i===points.length-1)b.copy(a);const na=new T.Vector3(-a.z,0,a.x),nb=new T.Vector3(-b.z,0,b.x),m=na.clone().add(nb).normalize(),scale=1/Math.max(.5,m.dot(na));for(let j=0;j<section.length;j++){const [w,h]=section[j];vertices.push(p[0]+m.x*w*scale,p[1]+h,p[2]+m.z*w*scale);uvs.push(arc[i]/1.2,j/section.length*.25)}}
 const N=section.length;for(let i=0;i<points.length-1;i++)for(let j=0;j<N;j++){const a=i*N+j,b=i*N+(j+1)%N,c=b+N,d=a+N;indices.push(a,b,c,a,c,d)}for(let j=1;j<N-1;j++){indices.push(0,j+1,j);let o=(points.length-1)*N;indices.push(o,o+j,o+j+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(indices);const f=g.toNonIndexed();g.dispose();f.computeVertexNormals();const m=new T.Mesh(f,material);m.name=name;parent.add(m);return m;}
export function timberGuard(T,{parent,box,points,bases,material}){
 timberRail(T,{parent,points,material});const o=STAIR_JAPANDI;
 for(let j=0;j<points.length-1;j++){const A=points[j],B=points[j+1],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[2]-A[2])/o.pitch));for(let i=0;i<=n;i++){if(j>0&&i===0)continue;const t=i/n,x=A[0]+(B[0]-A[0])*t,z=A[2]+(B[2]-A[2])*t,top=A[1]+(B[1]-A[1])*t-.009,base=bases[j](x,z),key=i===0||i===n||i%16===0,w=key?o.newel:o.baluster;if(top-base<.06)continue;const p=box(parent,x,(top+base-.004)/2,z,w,top-base+.004,w,material);p.name=key?'Дубовая опора':'Дубовая балясина';const g=p.geometry,ps=g.attributes.position,no=g.attributes.normal,uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,ps.getY(k)/1.2+.5,(Math.abs(no.getX(k))>.5?ps.getZ(k):ps.getX(k))/.25+.5);uv.needsUpdate=true;}}}

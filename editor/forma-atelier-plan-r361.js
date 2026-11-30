/* FORMA ATELIER 04 — metric working plan. Drawn from the same document as 3D. */
const TAU=Math.PI*2,finite=Number.isFinite;
const seedOf=s=>Array.from(String(s||'')).reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,1);
const rand=(s,k)=>{let x=Math.sin((s%100003)*.027+k*78.233)*43758.5453;return x-Math.floor(x)};
const colors={pine:['#acb79a','#657b61'],spruce:['#a2b29f','#526e5d'],birch:['#d4d9ba','#81936d'],oak:['#b0bd96','#667950'],maple:['#c4cba1','#79875c'],willow:['#c8cfaa','#8a9870'],sakura:['#d9b9bd','#a38283'],apple:['#c4cbaa','#79875f'],rowan:['#b9c4a1','#718360'],juniper:['#a8b9a7','#637e70'],'willow-nana':['#bcc9ad','#778d70'],'thuja-globe':['#99ad98','#56735f'],boxwood:['#a9b79a','#647d58'],hydrangea:['#d0d4b6','#859473'],barberry:['#c8a4a0','#986f6b'],lavender:['#c3bbcc','#8d839e']};
export function atelierPlant(c,x,y,r,entry,item={},options={}){
 if(!finite(x)||!finite(y)||!finite(r)||r<=0)return;
 const id=entry?.id||item.catalogId||'',shape=entry?.shape||'',seed=seedOf(item.id||id),shr=entry?.group==='shrubs';
 const [base,ink]=colors[id]||colors[shape]||['#bcc7a7','#74866a'];
 const fine=r>=10,detail=r>=23,conifer=/conifer|pine/.test(shape)||/spruce|fir|thuja|juniper/.test(id),willow=id==='willow',pine=/pine/.test(id),lobed=/oak|maple/.test(id),flower=/sakura|hydrangea|spirea|apple/.test(id),clipped=/boxwood|thuja-globe|willow-nana/.test(id);
 const n=conifer&&!clipped&&!pine?90:72,angles=Array.from({length:n},(_,i)=>i*TAU/n);
 const radial=a=>{if(clipped)return .975+.025*Math.sin(a*13+seed);if(pine)return .79+.13*Math.sin(a*5+seed)+.07*Math.cos(a*9+1);if(conifer)return .83+.13*Math.cos(a*15)+.035*Math.cos(a*30);if(lobed)return .9+.08*Math.cos(a*9+seed)+.025*Math.sin(a*18);return .88+.075*Math.sin(a*7+seed)+.045*Math.cos(a*13);};
 c.save();c.translate(x,y);c.scale(r,r);
 function outline(){c.beginPath();angles.forEach((a,i)=>{const rr=radial(a),xx=Math.cos(a)*rr,yy=Math.sin(a)*rr;i?c.lineTo(xx,yy):c.moveTo(xx,yy)});c.closePath()}
 if(options.shadow!==false&&r>6){c.save();c.translate(.13,.17);c.fillStyle='#3c51351b';outline();c.fill();c.restore()}
 outline();c.fillStyle=base;c.fill();c.strokeStyle=ink;c.lineWidth=Math.max(.45,Math.min(1.05,r*.035))/r;c.stroke();
 if(fine){c.save();outline();c.clip();
 const clusters=clipped?46:pine?18:conifer?28:willow?24:32;
 for(let i=0;i<clusters;i++){const a=i*2.399+seed*.0001,d=Math.sqrt(rand(seed,i*3+1))*.8,xx=Math.cos(a)*d,yy=Math.sin(a)*d,rr=(pine?.19:clipped?.12:.15)+rand(seed,i*3+2)*.09;
 c.beginPath();for(let k=0;k<14;k++){const b=k*TAU/14,R=rr*(1+.13*Math.sin(b*5+i));const X=xx+Math.cos(b)*R,Y=yy+Math.sin(b)*R;k?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath();c.fillStyle=i%3===0?'#f5f0d84a':i%3===1?'#526e4931':'#82976b39';c.fill();c.strokeStyle=ink+'56';c.lineWidth=.45/r;c.stroke();}
 if(detail||options.print){c.strokeStyle=ink+'88';c.lineWidth=.55/r;for(let i=0;i<(conifer?16:9);i++){let a=i*TAU/(conifer?16:9)+rand(seed,i)*.18,rr=radial(a)*.85;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(Math.cos(a+.12)*rr*.45,Math.sin(a+.12)*rr*.45,Math.cos(a)*rr,Math.sin(a)*rr);c.stroke();for(let j=1;j<=4;j++){let u=j/5,xx=Math.cos(a)*rr*u,yy=Math.sin(a)*rr*u;for(let sign of [-1,1]){let b=a+sign*(conifer?.8:.65),len=(1-u)*.23+.045;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+Math.cos(b)*len,yy+Math.sin(b)*len);c.stroke()}}}
 if(willow){for(let j=0;j<30;j++){let a=j*TAU/30;c.beginPath();c.moveTo(Math.cos(a)*.2,Math.sin(a)*.2);c.quadraticCurveTo(Math.cos(a+.2)*.55,Math.sin(a+.2)*.55,Math.cos(a)*.94,Math.sin(a)*.94);c.stroke()}}
 }
 if(flower||id==='rowan'){for(let j=0;j<(detail?42:20);j++){let a=j*2.399,d=Math.sqrt(rand(seed,j+200))*.84;c.beginPath();c.arc(Math.cos(a)*d,Math.sin(a)*d,flower?.05:.032,0,TAU);c.fillStyle=id==='rowan'?'#a87960bb':id==='sakura'?'#f4e4dbdd':'#f7f2dcdc';c.fill()}}
 c.restore();}
 c.beginPath();c.arc(0,0,Math.min(.12,1.65/r),0,TAU);c.fillStyle=ink;c.fill();c.restore();
}
const pointIn=(p,pts)=>{let hit=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){let a=pts[i],b=pts[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit}return hit};
const segDist=(p,a,b)=>{let dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/Math.max(.000001,dx*dx+dy*dy)));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)};
const boxPts=(o,w,h)=>{let a=(o.rotation||0)*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y])=>({x:o.x+x*cs-y*sn,y:o.y+x*sn+y*cs}))};
const area=pts=>Math.abs(pts.reduce((a,p,i)=>{let b=pts[(i+1)%pts.length];return a+p.x*b.y-b.x*p.y},0))/2;
const fmt=n=>Number(n).toLocaleString('ru-RU',{maximumFractionDigits:2});
const surface={lawns:['#e0e5d3','#b5bca0'],fills:['#d8cbb7','#a99a83'],pavers:['#d9d6ce','#99978c'],ponds:['#b5ccd0','#78979c'],pools:['#b1ccd2','#668990']};
export function createAtelierPlan(source){
 const canvas=document.createElement('canvas');canvas.id='formaAtelierPlanR361';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;pointer-events:none;display:none;z-index:1;';source.after(canvas);
 const c=canvas.getContext('2d');if(!c)throw Error('Canvas 2D unavailable');
 let shapes=[],signature='',last=0,visible=false;
 function hide(){visible=false;canvas.style.display='none';signature='';shapes=[]}
 function hit(e){if(!visible)return undefined;const r=canvas.getBoundingClientRect(),p={x:e.clientX-r.left,y:e.clientY-r.top};for(let i=shapes.length-1;i>=0;i--){let s=shapes[i];if(s.kind==='circle'?Math.hypot(p.x-s.x,p.y-s.y)<=s.r:s.kind==='line'?s.pts.slice(1).some((b,j)=>segDist(p,s.pts[j],b)<=s.r):pointIn(p,s.pts)&&!(s.holes||[]).some(h=>pointIn(p,h)))return s.key}return undefined}
 function draw(opts){
 const {doc:d,project,catalog,pavingSegments,poolFootprint,extras=[],draft=[],selected,revision,theme='dark',houses=[],projections=[],extraMeta=[],force=false}=opts;
 const W=source.clientWidth,H=source.clientHeight;if(!W||!H||!d?.site)return false;
 const p0=project(0,0),px=project(1,0),py=project(0,1),scale=Math.hypot(px.x-p0.x,px.y-p0.y);
 if(!finite(scale)||scale<=0)return false;
 const sig=[W,H,p0.x.toFixed(2),p0.y.toFixed(2),px.x.toFixed(2),py.y.toFixed(2),revision,selected,theme,draft.length,draft.at(-1)?.x,draft.at(-1)?.y,opts.tool].join('|');
 canvas.style.left=source.offsetLeft+'px';canvas.style.top=source.offsetTop+'px';canvas.style.width=W+'px';canvas.style.height=H+'px';canvas.style.display='block';visible=true;
 if(!force&&sig===signature&&performance.now()-last<800)return true;
 const ratio=Math.min(devicePixelRatio||1,1.75);if(canvas.width!==Math.round(W*ratio)||canvas.height!==Math.round(H*ratio)){canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio)}
 c.setTransform(ratio,0,0,ratio,0,0);c.fillStyle='#f5f2ea';c.fillRect(0,0,W,H);shapes=[];signature=sig;last=performance.now();
 const P=p=>project(p.x,p.y),poly=(pts,fill,ink,width=.9,holes=[])=>{if(!pts?.length)return;c.beginPath();const trace=pp=>{pp.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath()};trace(pts.map(P));for(let h of holes)trace(h.map(P));if(fill){c.fillStyle=fill;c.fill('evenodd')}if(ink){c.strokeStyle=ink;c.lineWidth=width;c.stroke()}};
 const line=(pts,ink='#777d70',width=1,dash=[])=>{if(pts.length<2)return;c.beginPath();pts.map(P).forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.strokeStyle=ink;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([])};
 const circ=(x,y,r,fill,stroke,width=1)=>{c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}};
 const label=(s,x,y,sz=10,ink='#49534a')=>{c.font='500 '+sz+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.fillText(s,x,y)};
 const dim=(a,b,offset=14)=>{let A=P(a),B=P(b),dx=B.x-A.x,dy=B.y-A.y,len=Math.hypot(dx,dy);if(len<19)return;let nx=-dy/len,ny=dx/len,X=A.x+nx*offset,Y=A.y+ny*offset,U=B.x+nx*offset,V=B.y+ny*offset;c.strokeStyle='#858b7c';c.lineWidth=.65;c.beginPath();c.moveTo(A.x,A.y);c.lineTo(X+nx*4,Y+ny*4);c.moveTo(B.x,B.y);c.lineTo(U+nx*4,V+ny*4);c.moveTo(X,Y);c.lineTo(U,V);for(const [x,y] of [[X,Y],[U,V]]){c.moveTo(x-3*(dx/len+nx),y-3*(dy/len+ny));c.lineTo(x+3*(dx/len+nx),y+3*(dy/len+ny))}c.stroke();c.save();c.translate((X+U)/2,(Y+V)/2);let ang=Math.atan2(dy,dx);if(ang>Math.PI/2)ang-=Math.PI;if(ang< -Math.PI/2)ang+=Math.PI;c.rotate(ang);let s=fmt(Math.hypot(a.x-b.x,a.y-b.y))+' м';c.font='10px Arial';let w=c.measureText(s).width;c.fillStyle='#f5f2ea';c.fillRect(-w/2-3,-6,w+6,12);label(s,0,0,10);c.restore()};
 const pickPoly=(key,pts,holes=[])=>shapes.push({key,kind:'poly',pts:pts.map(P),holes:holes.map(h=>h.map(P))});
 const pickLine=(key,pts,r=6)=>shapes.push({key,kind:'line',pts:pts.map(P),r});
 const pickCircle=(key,p,r)=>shapes.push({key,kind:'circle',x:p.x,y:p.y,r:Math.max(6,r)});
 const boundary=d.site.boundary?.length>=3?d.site.boundary:[{x:0,y:0},{x:d.site.width,y:0},{x:d.site.width,y:d.site.height},{x:0,y:d.site.height}];
 poly(boundary,'#e7e9dc','#7e8875',1);
 c.save();c.beginPath();boundary.map(P).forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.clip();
 const grid=[1,2,5,10,20,50,100].find(v=>v*scale>=27)||200;for(let x=0;x<=d.site.width;x+=grid)line([{x,y:0},{x,y:d.site.height}],'#d6dacb',.55);for(let y=0;y<=d.site.height;y+=grid)line([{x:0,y},{x:d.site.width,y}],'#d6dacb',.55);
 function drawSurface(o,e){const key='object:'+o.id,[fill,ink]=surface[e.group];if(e.group==='pavers'){for(const seg of pavingSegments(o,Math.max(.25,(o.points?.length||1)/500))){if(!seg.polygon?.length)continue;poly(seg.polygon,fill,ink);pickPoly(key,seg.polygon);if(scale>=8){c.save();c.beginPath();seg.polygon.map(P).forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.clip();const coords=seg.polygon.map(P),minX=Math.min(...coords.map(p=>p.x)),maxX=Math.max(...coords.map(p=>p.x)),minY=Math.min(...coords.map(p=>p.y)),maxY=Math.max(...coords.map(p=>p.y)),step=Math.max(5,scale*.6);c.strokeStyle='#a5a29865';c.lineWidth=.45;c.beginPath();for(let x=minX;x<maxX;x+=step){c.moveTo(x,minY);c.lineTo(x,maxY)}for(let y=minY;y<maxY;y+=step){c.moveTo(minX,y);c.lineTo(maxX,y)}c.stroke();c.restore()}}}
 else if(o.points?.length>=2){if(o.geometry==='strip'){line(o.points,fill,Math.max(1,(o.width||1)*scale));pickLine(key,o.points,(o.width||1)*scale/2)}else{poly(o.points,fill,ink,.75,o.holes||[]);pickPoly(key,o.points,o.holes||[])}}
 }
 for(const o of d.objects){const e=catalog(o.catalogId);if(e&&['lawns','fills','pavers','ponds'].includes(e.group))drawSurface(o,e)}
 for(let i=0;i<extras.length;i++){let o=extras[i],q=extraMeta[i];if(q?.polygon?.length>=3){poly(q.polygon,'#b2cbd0','#78979c',1);pickPoly('extra:'+o.id,q.polygon)}}
 for(const o of d.objects){const e=catalog(o.catalogId);if(e?.group==='pools'){const pts=poolFootprint(o);poly(pts,'#a9c6cb','#688b91',1.4);pickPoly('object:'+o.id,pts);const center=P(o);label('≈',center.x,center.y,13,'#658a90')}}
 for(let i=0;i<houses.length;i++){let b=houses[i],key=i?'building:'+b.id:'house:main',pts=boxPts(b,b.width,b.height),p=P(b),img=projections[i];poly(pts.map(p=>({x:p.x+.15,y:p.y+.2})),'#53604c24',null);if(img){c.save();c.translate(p.x,p.y);c.rotate((b.rotation||0)*Math.PI/180);c.drawImage(img,-b.width*scale/2,-b.height*scale/2,b.width*scale,b.height*scale);c.restore()}else{poly(pts,'#d7d1c5','#666b62',1.2);if(b.roof!=='flat'&&!b.modelKey){let a={x:(pts[0].x+pts[3].x)/2,y:(pts[0].y+pts[3].y)/2},z={x:(pts[1].x+pts[2].x)/2,y:(pts[1].y+pts[2].y)/2};line([a,z],'#929184',.8)}if(scale*b.width>40)label(b.modelKey?'КОНТУР*':'ДОМ',p.x,p.y,9)}pickPoly(key,pts)}
 for(const o of d.objects){const e=catalog(o.catalogId);if(!e||!['trees','shrubs','boulders','lights'].includes(e.group))continue;const p=P(o),r=Math.max(.7,(Number(o.diameter)||e.diameter||1)*scale/2),key='object:'+o.id;
 if(e.group==='trees'||e.group==='shrubs'){atelierPlant(c,p.x,p.y,r,e,o);pickCircle(key,p,r)}
 else if(e.group==='lights'){const z=Math.max(4,r);c.save();c.translate(p.x,p.y);c.rotate((o.rotation||0)*Math.PI/180);c.strokeStyle='#947748';c.fillStyle='#f5e6b8';c.lineWidth=1;if(/square|post|deck|lantern/.test(e.id)){c.fillRect(-z,-z,z*2,z*2);c.strokeRect(-z,-z,z*2,z*2)}else if(e.id==='linear'){c.fillRect(-z*1.6,-z*.45,z*3.2,z*.9);c.strokeRect(-z*1.6,-z*.45,z*3.2,z*.9)}else if(/spot/.test(e.id)){c.beginPath();c.moveTo(-z,-z);c.lineTo(z,0);c.lineTo(-z,z);c.closePath();c.fill();c.stroke()}else{circ(0,0,z,'#f5e6b8','#947748');if(e.id==='globe')circ(0,0,z*.5,null,'#947748',.65)}c.restore();pickCircle(key,p,z)}
 else {circ(p.x,p.y,r,'#bcbab0','#86867d');pickCircle(key,p,r)}}
 for(let i=0;i<extras.length;i++){let o=extras[i],q=extraMeta[i],key='extra:'+o.id;if(q?.polygon?.length>=3)continue;if(o.type==='fence'){let pts=q?.points||o.points||[];if(pts.length>1){line(pts,'#656963',2);pickLine(key,pts,6)}continue}if(!finite(o.x)||!finite(o.y))continue;let p=P(o),r=Math.max(5,(Number(o.width)||.5)*scale/2);if(q?.engineering){c.strokeStyle='#587b82';c.fillStyle='#e5eef0';if(q.shape==='square'){c.fillRect(p.x-r,p.y-r,r*2,r*2);c.strokeRect(p.x-r,p.y-r,r*2,r*2)}else circ(p.x,p.y,r,'#e5eef0','#587b82');label(q.code||'И',p.x,p.y,Math.max(8,Math.min(13,r*1.4)),'#426872');pickCircle(key,p,r)}else if(o.type==='wall-light'){circ(p.x,p.y,5,'#f4e3ae','#947748');label('Б',p.x,p.y,7,'#82673b');pickCircle(key,p,6)}else{let pts=boxPts(o,Number(o.width)||1,Number(o.depth)||Number(o.height)||1);poly(pts,'#cec7b9','#8b8578',.8);pickPoly(key,pts)}}
 c.restore();poly(boundary,null,'#5b6858',1.4);
 let sign=Math.sign(boundary.reduce((v,p,i)=>{let q=boundary[(i+1)%boundary.length];return v+p.x*q.y-q.x*p.y},0))||1;for(let i=0;i<boundary.length;i++)dim(boundary[i],boundary[(i+1)%boundary.length],-sign*15);
 if(selected){for(const sh of shapes.filter(v=>v.key===selected)){c.strokeStyle='#aa7740';c.lineWidth=1.8;c.setLineDash([4,3]);if(sh.kind==='circle'){circ(sh.x,sh.y,sh.r+3,null,'#aa7740',1.8)}else{c.beginPath();sh.pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));if(sh.kind==='poly')c.closePath();c.stroke()}c.setLineDash([])}const b=houses.find((v,i)=>(i?'building:'+v.id:'house:main')===selected);if(b){let pts=boxPts(b,b.width,b.height);dim(pts[0],pts[1],-12);dim(pts[1],pts[2],-12)}const o=d.objects.find(o=>'object:'+o.id===selected);if(o&&finite(o.x)&&finite(o.y)&&finite(o.diameter)){let p=P(o);label('Ø '+fmt(o.diameter)+' м',p.x,p.y+Math.max(8,o.diameter*scale/2)+13,10,'#8e6233')}}
 if(draft.length){line(draft,'#b07d41',1.8,[5,3]);draft.forEach((p,i)=>{let q=P(p);circ(q.x,q.y,3,'#f5f2ea','#a67944',1.3);if(i>0)dim(draft[i-1],p,11)})}
 c.fillStyle='#f5f2eae8';c.fillRect(10,H-42,Math.min(W-20,230),32);c.textAlign='left';c.textBaseline='alphabetic';c.font='600 10px Arial';c.fillStyle='#596457';c.fillText('ГЕНПЛАН  ·  '+fmt(area(boundary))+' м²',17,H-26);let meter=[.5,1,2,5,10,20,50].filter(v=>v*scale<90).at(-1)||.5;c.strokeStyle='#647064';c.lineWidth=1.2;c.beginPath();c.moveTo(17,H-16);c.lineTo(17+meter*scale,H-16);c.moveTo(17,H-19);c.lineTo(17,H-13);c.moveTo(17+meter*scale,H-19);c.lineTo(17+meter*scale,H-13);c.stroke();c.font='9px Arial';c.fillText(fmt(meter)+' м',22+meter*scale,H-13);
 return true;
 }
 return {draw,hide,hit,get visible(){return visible}};
}

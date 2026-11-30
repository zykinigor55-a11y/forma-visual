/* FORMA / architectural kinetic drawing. Pure Canvas2D, no network or 3D engine. */
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const rect=(x,y,w,d,z=0)=>[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];
const footprint=[[-10,-6],[10,-6],[10,1],[-3,1],[-3,6],[-10,6]];
const roof=[[-10.65,-6.65],[10.65,-6.65],[10.65,1.65],[-2.35,1.65],[-2.35,6.65],[-10.65,6.65]];
const trees=[[-12,-7,1.3,3.8], [12.6,-8,1.5,4.5],[12.7,-3,1.25,3.9],[13,3,1.4,4.1],[-12,3.5,1.2,3.7],[-8,9.2,1.15,3.2],[-5,9.3,1,3]];
const ring=(x,y,r,z,n=32,seed=0)=>Array.from({length:n},(_,k)=>{const a=k*2*Math.PI/n,rr=r*(1+.045*Math.sin(k*2.7+seed));return[x+Math.cos(a)*rr,y+Math.sin(a)*rr,z]});
export function mountLandscapeKinetic(host,openPhoto){
 if(!host||host.dataset.ready)return;host.dataset.ready='1';
 host.innerHTML='<div class="flk-copy"><small>ПРОЕКТНАЯ СТУДИЯ</small><h2>Ландшафтная<br>архитектура</h2><p>От генерального плана до пространственной модели.</p><div class="flk-actions"><a href="forma-landscape-3d.html?v=351">Открыть редактор <span aria-hidden="true">↗</span></a><button type="button" class="flk-photo">Благоустройство фотографии <span aria-hidden="true">↗</span></button></div></div><div class="flk-visual"><div class="flk-tools" aria-hidden="true"><span data-flk="build">Строения</span><span data-flk="surface">Поверхности</span><span data-flk="water">Вода</span><span data-flk="plant">Озеленение</span><span data-flk="light">Освещение</span><span data-flk="furniture">Уличная мебель</span><span data-flk="2d">2D</span><span data-flk="3d">3D</span></div><canvas aria-hidden="true"></canvas><div class="flk-meta"><span class="flk-phase">АРХИТЕКТУРНЫЙ ПЛАН</span><span class="flk-track"><i></i></span><button class="flk-pause" type="button" aria-label="Приостановить анимацию">Ⅱ</button></div></div>';
 const style=document.createElement('style');style.textContent=`
 .flk-card{display:grid;grid-template-columns:minmax(220px,.9fr) minmax(0,1.65fr);align-items:center;gap:clamp(18px,3vw,44px);padding:clamp(20px,3vw,42px);margin:0 0 26px;border:1px solid #84765e80;border-radius:14px;background:linear-gradient(116deg,#2b2c2e,#222427);overflow:hidden;isolation:isolate}
 .flk-copy small{font-size:9px;letter-spacing:.2em;color:#b1a28a}.flk-copy h2{font-size:clamp(25px,3.4vw,44px)!important;font-weight:400!important;line-height:1.08;letter-spacing:-.045em;margin:18px 0 12px!important;color:#e7d9c0!important}.flk-copy p{font-size:13px;line-height:1.7;color:#b4b4ad;max-width:300px;margin:0 0 22px}.flk-actions{display:flex;flex-direction:column;gap:0;max-width:310px}.flk-actions a,.flk-actions button{display:flex;justify-content:space-between;align-items:center;gap:12px;color:#d6c19b!important;text-decoration:none;border:0;border-top:1px solid #756b5966;background:transparent;padding:13px 0;text-align:left;font-size:13px!important;cursor:pointer}.flk-actions span{font-size:17px}.flk-actions a:hover,.flk-actions button:hover{color:#fff0d2!important}.flk-actions a:focus-visible,.flk-actions button:focus-visible,.flk-pause:focus-visible{outline:1px solid #b8a47e;outline-offset:3px}
 .flk-tools{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:5px;font-size:9px;color:#a49c8e}.flk-tools span{padding:5px 6px;border:1px solid #74664f44;border-radius:4px;transition:background .2s,color .2s}.flk-tools span.active{color:#e1d0ae;border-color:#b8a27b;background:#bba47d18}:root[data-forma-theme=light] .flk-tools span.active{color:#645238}.flk-visual{min-width:0}.flk-visual canvas{width:100%;aspect-ratio:1.65;display:block}.flk-meta{display:flex;align-items:center;gap:12px;color:#a79a84;font-size:9px;letter-spacing:.12em}.flk-track{flex:1;height:1px;background:#74664f55}.flk-track i{display:block;width:0;height:1px;background:#c6b18e}.flk-pause{background:none;color:#c3b294;border:0;padding:5px;cursor:pointer;font-size:12px!important}
 :root[data-forma-theme=light] .flk-card{background:linear-gradient(115deg,#f6f4ef,#e9e8e1);border-color:#b8ac96}:root[data-forma-theme=light] .flk-copy h2{color:#37332d!important}:root[data-forma-theme=light] .flk-copy p{color:#67645e}:root[data-forma-theme=light] .flk-copy small,:root[data-forma-theme=light] .flk-meta{color:#786b56}:root[data-forma-theme=light] .flk-actions a,:root[data-forma-theme=light] .flk-actions button{color:#685437!important}
 @media(max-width:720px){.flk-card{grid-template-columns:1fr;padding:18px;gap:12px}.flk-visual{grid-row:1}.flk-copy h2 br{display:none}.flk-copy h2{font-size:28px!important;margin:10px 0!important}.flk-copy p{margin-bottom:14px}.flk-visual canvas{aspect-ratio:1.45}.flk-actions{max-width:none}.flk-meta{font-size:8px}}
 `;document.head.append(style);
 host.querySelector('.flk-photo').addEventListener('click',openPhoto);
 const canvas=host.querySelector('canvas'),g=canvas.getContext('2d'),phase=host.querySelector('.flk-phase'),track=host.querySelector('.flk-track i'),pause=host.querySelector('.flk-pause');
 if(!g)return;
 let time=0,last=0,raf=0,visible=false,paused=false,drawLast=0,videoReady=false,videoFailed=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(seconds){
 const W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
 const d=Math.min(devicePixelRatio||1,1.75),cw=Math.round(W*d),ch=Math.round(H*d);
 if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
 const t=seconds%30,reverse=t>=25, raw=reverse?25*(1-smooth((t-25)/5)):t;
 const knots=[[0,0],[3,2.5],[5,4.2],[8,7.4],[11,7.4],[14,7.4],[16,7.4],[20,12],[25,17]];
 let q=0;for(let i=1;i<knots.length;i++)if(raw<=knots[i][0]){let [a,b]=knots[i-1],[c,d]=knots[i];q=b+(d-b)*(raw-a)/(c-a);break;}
 const surfaceT=smooth((raw-5)/3),plantT=smooth((raw-8)/3),furnishT=smooth((raw-11)/3),dimT=smooth((raw-14)/2);
 const tool=raw<5?'build':raw<7?'surface':raw<8?'water':raw<10.4?'plant':raw<11?'light':raw<13.55?'2d':raw<14?'furniture':raw<16?'2d':'3d';
 for(const el of host.querySelectorAll('[data-flk]'))el.classList.toggle('active',el.dataset.flk===tool);
 const turn=smooth((q-7.4)/3.5),a=-.58*turn+.12*smooth((q-12)/4)*turn,tilt=.91*turn,S=Math.min(W/38,H/29),rise=smooth((q-7.9)/3),Z=3.45*rise;
 const light=document.documentElement.dataset.formaTheme==='light',ink=light?'111,91,61':'214,193,156';
 const P=([x,y,z=0])=>[W*.48+(x*Math.cos(a)-y*Math.sin(a))*S,H*.52+((x*Math.sin(a)+y*Math.cos(a))*Math.cos(tilt)-z*Math.sin(tilt))*S];
 function path(ps,o=.65,w=.65,closed=false,fill=0,progress=1){if(o<=.001||progress<=0)return;let p=ps.map(P);if(closed)p.push(p[0]);g.beginPath();g.moveTo(...p[0]);if(progress>=.999){for(let i=1;i<p.length;i++)g.lineTo(...p[i]);if(closed)g.closePath();if(fill){g.fillStyle='rgba('+ink+','+fill+')';g.fill()}}else{let ls=p.slice(1).map((v,i)=>Math.hypot(v[0]-p[i][0],v[1]-p[i][1])),left=ls.reduce((a,b)=>a+b,0)*progress;for(let i=1;i<p.length&&left>0;i++){let r=Math.min(1,left/(ls[i-1]||1));g.lineTo(p[i-1][0]+(p[i][0]-p[i-1][0])*r,p[i-1][1]+(p[i][1]-p[i-1][1])*r);left-=ls[i-1]}}g.strokeStyle='rgba('+ink+','+o+')';g.lineWidth=w;g.lineJoin='round';g.stroke()}
 function dot(x,y,z,r,o){const p=P([x,y,z]);g.beginPath();g.arc(p[0],p[1],r,0,6.283);g.fillStyle='rgba('+ink+','+o+')';g.fill()}
 function txt(s,x,y,z=0,o=.65){if(o<=.01)return;const p=P([x,y,z]);g.font='8px Arial';g.textAlign='center';g.fillStyle='rgba('+ink+','+o+')';g.fillText(s,...p)}
 function box(x,y,w,h,base=0,high=.6,o=.55){let p=rect(x,y,w,h,base*rise),v=rect(x,y,w,h,(base+high)*rise);path(p,o*.45,.45,true);path(v,o,.65,true,.018*o);if(rise>.01)for(let i=0;i<4;i++)path([p[i],v[i]],o*.65,.45)}
 function rounded(x,y,w,h,r,z,o){let pts=[];for(let [cx,cy,start] of [[x+w-r,y+r,-Math.PI/2],[x+w-r,y+h-r,0],[x+r,y+h-r,Math.PI/2],[x+r,y+r,Math.PI]])for(let j=0;j<=5;j++){let a=start+j*Math.PI/10;pts.push([cx+r*Math.cos(a),cy+r*Math.sin(a),z*rise])}path(pts,o,.55,true,.012*o)}
 for(let x=-15;x<=15;x++)for(let y=-11;y<=11;y++){let wave=Math.exp(-Math.pow((x-(-19+38*clamp(q/2)))/3,2))*(1-smooth((q-1.4)/.6));dot(x,y,wave*.14,.43+wave*.45,.075+wave*.5)}
 const boundary=smooth(q/1.4);path(rect(-15,-11,30,22),.72,.85,true,0,boundary);path(rect(-14.7,-10.7,29.4,21.4),.24,.45,true,0,boundary);
 const plan=smooth((q-.7)/1.6);path(footprint,.95,1.05,true,0,plan);
 path([[-9.8,-5.8],[9.8,-5.8],[9.8,.8],[-3.2,.8],[-3.2,5.8],[-9.8,5.8]],.64,.55,true,0,plan);
 const room=smooth((q-1.6)/1.3);
 const partitions=[[[-3,-6],[-3,-1]],[[-3,.2],[-3,1]],[[-10,-1],[-5,-1]],[[-4,-1],[-3,-1]],[[-7,1],[-7,4]],[[-7,5],[-7,6]],[[4,-6],[4,-4]]];
 for(let p of partitions){path(p,.72*room,.8);if(rise>.01){path(p.map(v=>[...v,Z*.76]),.45*room,.55);for(let v of p)path([[...v,0],[...v,Z*.76]],.34*room,.45)}}
 for(let [x,y] of [[-5,-1],[-3,-1],[-7,4]]){let a=Array.from({length:12},(_,i)=>[x+Math.cos(i*Math.PI/22),y+Math.sin(i*Math.PI/22),0]);path(a,.4*room*(1-rise*.4),.45)}
 const f=furnishT;let o=.76*smooth((raw-11)/.55);
 if(f>.001){
 box(-1.9,-4.85,4.8,1.15,0,.46,o);box(-1.9,-3.7,1.15,2.5,0,.46,o);rounded(-1.8,-4.75,4.6,.94,.18,.48,o);box(-2,-4.96,4.9,.22,.46,.33,o);box(-2,-4.75,.23,3.55,.46,.33,o);
 for(let i=0;i<4;i++)rounded(-1.51+i*1.05,-4.71,.94,.81,.1,.59,o);
 rounded(-.15,-2.7,2.25,1.1,.22,.42,o);box(-.15,-2.7,2.25,1.1,0,.38,o*.7);path(ring(2.7,-1.7,.48,.44*rise),o,.55,true);rounded(-2,-.9,1.1,.92,.2,.48,o);box(-2,-.9,1.1,.92,0,.42,o*.75);
 path(rect(-2.2,-4,5.5,4.6),o*.27,.45,true);
 o=.76*smooth((raw-11.65)/.55);box(4.4,-2.65,3.6,1.55,0,.76,o);rounded(4.4,-2.65,3.6,1.55,.12,.77,o);
 for(let i=0;i<3;i++)for(let y of [-3.45,-.87]){box(4.55+i*1.13,y,.67,.67,0,.46,o);rounded(4.55+i*1.13,y,.67,.67,.15,.51,o)}
 box(3.55,-2.2,.66,.67,0,.46,o);box(8.15,-2.2,.66,.67,0,.46,o);
 o=.76*smooth((raw-12.15)/.55);box(4.3,-5.8,5.3,.62,0,.9,o);for(let i=0;i<6;i++)path([[4.5+i*.78,-5.8,.9*rise],[4.5+i*.78,-5.18,.9*rise]],o*.65,.45);
 box(4.8,-4.75,3.55,.78,0,.91,o);for(let i=0;i<4;i++)path(ring(5.2+(i%2)*.3,-4.55+Math.floor(i/2)*.3,.12,.92*rise,20),o,.45,true);
 o=.76*smooth((raw-12.65)/.55);box(-9,-5.55,2.7,3.3,0,.49,o);rounded(-8.93,-5.48,2.56,3.15,.15,.55,o);box(-9,-5.64,2.7,.2,.49,.48,o);rounded(-8.82,-5.37,1.1,.65,.12,.63,o);rounded(-7.55,-5.37,1.1,.65,.12,.63,o);
 box(-9.7,-5.6,.55,.65,0,.48,o);box(-6.1,-5.6,.55,.65,0,.48,o);path(rect(-9,-4.45,2.7,2.2,.55*rise),o*.6,.45,true);
 box(-4.2,-5.7,.65,3.2,0,2.1,o*.55);
 o=.76*smooth((raw-13.15)/.45);box(-9.5,1.5,1.2,3,0,.58,o);rounded(-9.35,1.65,.9,2.7,.25,.6,o);path(ring(-8,5.05,.4,.42*rise),o,.55,true);box(-6.5,4.6,2.7,.75,0,.76,o);box(-5.5,3.65,.75,.75,0,.47,o);
 o=.76*smooth((raw-13.55)/.45);for(let y of [2.3,3.6]){box(-1.2,y,2.35,.72,0,.4,o);rounded(-1.15,y+.04,2.25,.64,.16,.48,o)}box(2.05,2.55,.95,1.35,0,.42,o);
 }
 const garden=surfaceT;
 path(rect(-3,1,13,7.7),.55*garden,.6,true);for(let x=-3;x<10;x+=.6)path([[x,1],[x,8.7]],.14*garden,.45);
 const water=smooth(raw-7);path(rect(3.2,4.8,8,3.1),.8*water,.85,true,.025*water,water);path(rect(3.45,5.05,7.5,2.6),.52*water,.55,true);for(let y=5.2;y<7.65;y+=.42)path([[3.5,y],[10.9,y]],.18*water,.45);
 path(rect(-14,-10,2.5,20),.5*garden,.6,true);for(let y=-9;y<10;y+=1.2)path([[-14,y],[-11.5,y]],.2*garden,.45);
 if(rise>.001){
 function wall(x1,y1,x2,y2,glass){let p=[[x1,y1,0],[x2,y2,0],[x2,y2,Z],[x1,y1,Z]];path(p,.77*rise,.75,true,(glass?.012:.025)*rise);let n=Math.ceil(Math.hypot(x2-x1,y2-y1)/(glass?1.4:.27));for(let i=1;i<n;i++){let x=x1+(x2-x1)*i/n,y=y1+(y2-y1)*i/n;path([[x,y,.12*rise],[x,y,Z-.13*rise]],(glass?.73:.2)*rise,glass?.65:.4)}if(glass){path([[x1,y1,.12*rise],[x2,y2,.12*rise]],.7*rise,.55);path([[x1,y1,Z-.14*rise],[x2,y2,Z-.14*rise]],.7*rise,.55)}}
 wall(-10,-6,10,-6,false);wall(-10,-6,-10,6,false);wall(10,-6,10,1,true);wall(-3,1,10,1,true);wall(-3,1,-3,6,true);wall(-10,6,-3,6,false);
 const roofFade=smooth((q-10)/1.5),z=Z+.2*rise;path(roof.map(v=>[...v,z]),.6*roofFade,.85,true);path(roof.map(v=>[...v,Z]),.32*roofFade,.45,true);
 for(let v of roof)path([[...v,Z],[...v,z]],.32*roofFade,.45);
 for(let x=-10.3;x<10.5;x+=.8)for(let y=-6.3;y<6.5;y+=.8){if(x>-2.35&&y>1.65)continue;let wave=Math.exp(-Math.pow((x-(-13+26*smooth((q-10)/2.8)))/2.3,2))*(1-smooth((q-12.2)/1.4));dot(x,y,z+wave*.13,.37+wave*.48,.048*roofFade+wave*.37)}
 }
 trees.forEach(([x,y,r,h],i)=>{let op=smooth((plantT-i*.105)/.27);if(!op)return;path(ring(x,y,r,0,48,i),.48*op*(1-.5*rise),.55,true);if(rise>.01)path([[x,y,0],[x,y,h*.92*rise]],.62*op,.65);
 for(let j=0;j<19;j++){let az=j*2.399,rr=r*Math.sqrt((j+1)/20)*.83,px=x+Math.cos(az)*rr,py=y+Math.sin(az)*rr,z=h*rise*(.35+.6*j/19);path([[x,y,z*.56],[px,py,z]],.23*op,.4);path(ring(px,py,r*.29,z,24,j+i),.32*op,.45,true);if(rise>.01)path([[px,py,z],[px+.23*Math.cos(az+1),py+.23*Math.sin(az+1),z+.3*rise]],.25*op,.4)}
 });
 for(let i=0;i<9;i++)path(ring(-9.5+i*1.1,-8.5,.45,.45*rise,24,i),.43*garden,.45,true);
 const dim=dimT;path([[-15,12.5],[15,12.5]],.55*dim,.5);for(let x of [-15,15])path([[x,11],[x,13]],.65*dim,.5);txt('30 000',0,12.1,0,.8*dim);
 path([[16.5,-11],[16.5,11]],.55*dim,.5);for(let y of [-11,11])path([[15.1,y],[17,y]],.55*dim,.5);txt('22 000',17.4,0,0,.75*dim);
 if(turn>.7){const o=smooth((q-10.5)/1.5);path([[10,1,Z],[12,1,Z+1.25],[15,1,Z+1.25]],.55*o,.5);txt('+3.450',13.7,1,Z+1.55,.75*o)}
 if(raw<16&&!reverse){
 const walk=(pts,f)=>{let lengths=pts.slice(1).map((v,i)=>Math.hypot(v[0]-pts[i][0],v[1]-pts[i][1])),left=lengths.reduce((a,b)=>a+b,0)*clamp(f);for(let i=0;i<lengths.length;i++){if(left<=lengths[i]){let k=left/(lengths[i]||1);return [pts[i][0]+(pts[i+1][0]-pts[i][0])*k,pts[i][1]+(pts[i+1][1]-pts[i][1])*k]}left-=lengths[i]}return pts[pts.length-1]};
 let target=raw<3?walk([...footprint,footprint[0]],plan):raw<5?walk([[-3,-6],[-3,1],[-7,1],[-7,6],[4,-6]],smooth((raw-3)/2)):raw<7?walk([[-14,-10],[-14,10],[-3,8.7],[10,8.7]],smooth((raw-5)/2)):raw<8?walk([[3.2,4.8],[11.2,4.8],[11.2,7.9],[3.2,7.9],[3.2,4.8]],smooth(raw-7)):raw<10.4?walk(trees.map(v=>v.slice(0,2)),smooth((raw-8)/2.4)):raw<11?walk([[-12,5],[-12,0],[-12,-5]],smooth((raw-10.4)/.6)):raw<14?walk([[-1,-4],[6,-2],[6,-5],[-8,-4],[-8,4],[0,3]],smooth((raw-11)/3)):walk([[-15,12.5],[15,12.5],[16.5,-11]],smooth((raw-14)/2));
 const p=P(target);g.strokeStyle='rgba('+ink+',.85)';g.lineWidth=.8;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0]+4,p[1]+13);g.lineTo(p[0]+6,p[1]+7);g.lineTo(p[0]+12,p[1]+6);g.closePath();g.fillStyle=light?'#f5f2ec':'#27292b';g.fill();g.stroke();
 const pulse=1-(raw*2.6%1);g.beginPath();g.arc(p[0],p[1],3+7*(1-pulse),0,6.283);g.strokeStyle='rgba('+ink+','+(.4*pulse)+')';g.stroke();
 }
 const lamps=smooth((raw-10.4)/.6);for(let y of [-7,-2,3,8]){dot(-12.75,y,.5*rise,1,.65*lamps);path([[-12.75,y,0],[-12.75,y,.5*rise]],.45*lamps,.5)}
 
 phase.textContent=reverse?'ВОЗВРАЩЕНИЕ К ПЛАНУ':raw<5?'КОНТУР И ПЛАНИРОВКА МОДЕЛИ':raw<8?'ПОВЕРХНОСТИ И ВОДА':raw<11?'ОЗЕЛЕНЕНИЕ И СВЕТ':raw<14?'ИНТЕРЬЕР МОДЕЛИ':raw<16?'РАЗМЕРЫ':raw<20?'ПЕРЕХОД В 3D':'АРХИТЕКТУРНАЯ МОДЕЛЬ';track.style.width=(t/30*100)+'%';
 }
 function eligible(){return !videoReady&&visible&&!paused&&!document.hidden&&!reduced.matches&&!document.querySelector('dialog[open]')}
 function tick(now){raf=0;if(!eligible()){last=0;return}if(last)time=(time+Math.min(.1,(now-last)/1000))%30;last=now;if(now-drawLast>=15){draw(time);drawLast=now}raf=requestAnimationFrame(tick)}
 function sync(){if(eligible()){if(!raf){last=0;raf=requestAnimationFrame(tick)}}else{if(raf)cancelAnimationFrame(raf);raf=0;last=0;if(reduced.matches)draw(23)}}
 const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.05});io.observe(host);
 new ResizeObserver(()=>draw(reduced.matches?23:time)).observe(canvas);
 new MutationObserver(sync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',sync);reduced.addEventListener?.('change',sync);
 new MutationObserver(()=>draw(reduced.matches?23:time)).observe(document.documentElement,{attributes:true,attributeFilter:['data-forma-theme']});
 pause.addEventListener('click',()=>{paused=!paused;pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Продолжить анимацию':'Приостановить анимацию');sync()});
 if(reduced.matches){paused=true;pause.hidden=true;draw(23)}else draw(0);
 // Approved R358 footage is optional until both repository assets are uploaded.
 const visual=host.querySelector('.flk-visual'),video=document.createElement('video');
 video.className='flk-r358-video';video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=true;video.preload='metadata';video.setAttribute('aria-label','Архитектурный проект — демонстрация');video.setAttribute('disablepictureinpicture','');
 visual.prepend(video);
 const toggle=document.createElement('button');toggle.type='button';toggle.className='flk-r358-toggle';toggle.textContent='Ⅱ';toggle.setAttribute('aria-label','Приостановить демонстрацию');visual.append(toggle);
 const vcss=document.createElement('style');vcss.textContent='.flk-r358-video,.flk-r358-toggle{display:none}.flk-video-ready .flk-r358-video{display:block;width:100%;height:auto;aspect-ratio:16/11;border-radius:4px}.flk-video-ready .flk-visual{position:relative}.flk-video-ready .flk-tools,.flk-video-ready canvas,.flk-video-ready .flk-meta{display:none}.flk-video-ready .flk-r358-toggle{display:block;position:absolute;right:4px;bottom:20px;background:#222427b0;color:#e5d4b0;border:1px solid #a99b8070;border-radius:4px;font-size:12px;padding:5px 8px;cursor:pointer}:root[data-forma-theme=light] .flk-video-ready .flk-r358-toggle{background:#f5f2e8c0;color:#65533d}.flk-r358-toggle:focus-visible{outline:2px solid #b6a17b}';document.head.append(vcss);
 let theme='',resumeAt=0,videoPaused=false;
 function selectVideo(){const next=document.documentElement.dataset.formaTheme==='light'?'light':'dark';if(next===theme)return;resumeAt=videoReady?video.currentTime:time;theme=next;videoReady=false;videoFailed=false;host.classList.remove('flk-video-ready');video.src='forma-r358-'+theme+'.mp4';video.load();sync();syncVideo();}
 function syncVideo(){if(videoFailed)return;if(visible&&!videoPaused&&!paused&&!document.hidden&&!reduced.matches&&!document.querySelector('dialog[open]')){video.play().catch(()=>{});}else video.pause();}
 video.addEventListener('loadedmetadata',()=>{video.currentTime=reduced.matches?22:Math.min(resumeAt,Math.max(0,video.duration-.1));});
 video.addEventListener('loadeddata',()=>{videoReady=true;host.classList.add('flk-video-ready');toggle.hidden=reduced.matches;sync();syncVideo()});
 video.addEventListener('error',()=>{videoReady=false;videoFailed=true;host.classList.remove('flk-video-ready');sync()});
 toggle.addEventListener('click',()=>{videoPaused=!videoPaused;toggle.textContent=videoPaused?'▶':'Ⅱ';toggle.setAttribute('aria-label',videoPaused?'Продолжить демонстрацию':'Приостановить демонстрацию');syncVideo()});
 new IntersectionObserver(()=>syncVideo(),{threshold:.05}).observe(host);
 new MutationObserver(()=>{selectVideo();syncVideo()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-forma-theme']});
 new MutationObserver(syncVideo).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',syncVideo);reduced.addEventListener?.('change',()=>{toggle.hidden=reduced.matches;if(reduced.matches&&videoReady)video.currentTime=22;syncVideo()});
 selectVideo();
}

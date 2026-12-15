const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d'),img={}
const clips=[
 ['cat','Дыхание',4],['cat','Моргание',1.3],['cat','Объяснение',3],['cat','Взгляд на Мафина',3],['cat','Лапа у мордочки',3],['cat','Отдых',5],['cat','Сон',7],
 ['dog','Дыхание',2.4],['dog','Моргание',1.1],['dog','Наклон головы',2.4],['dog','Взгляд на Яшу',3],['dog','Дать лапу',2.5],['dog','Отдых',4],['dog','Сон',7],
 ['both','Встреча взглядами',4],['both','Тихий час',8],['both','Хорошая работа',3.6],['both','Следим за мячом',4.5]]
clips.push(['cat','Движение ушами',2],['dog','Виляние хвостом',3],['cat','Взмах кончиком хвоста',3],['dog','Уши настороже',2],['both','Мафин зовёт Яшу',4],['both','Игра ушками',3])
buildLibrary(clips)
const beat=window.VariaPetBeat;
const winClip=clips.push(['both','Мяч под лапой',beat.duration])-1;
const stock=clips.length;
const states={home:[0,1,7,8,9,10,14,3,18,19,20,21],lesson:[0,7,1,8],play:[4,9,11,14,16,17,3,10,19,22,23],sleep:[15]}
for(let [id,sc] of repertoire){
 states.play.push(id)
 if(!/[wljpr]/.test(sc.a+sc.b)&&sc.toy<0)states.home.push(id)
}
let mode='home',clip=0,clock=0,loop=false,speed=1,paused=false,manual=false,historyIds=[],nextClip=-1,talking=false,syllable=0,season='auto',pointer=0,pan=0,visible=true,last=0,handle=0
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)');
const low=lessMotion.matches||navigator.hardwareConcurrency<=4;
let winMirror=null;
function playPetBeat(result=null){
 if(lessMotion.matches){
  if(result)return;
  play(winClip);clock=1.36;paused=true;draw();return;
 }
 if(result){
  let figure=result.querySelector('.pet-win');
  if(!figure){
   figure=document.createElement('figure');figure.className='pet-win';
   const cap=document.createElement('figcaption');cap.textContent='Мафин и Яша радуются вместе';
   const preview=document.createElement('canvas');
   preview.width=420;preview.height=190;preview.setAttribute('aria-hidden','true');
   figure.append(preview,cap);result.append(figure);
  }
  winMirror=figure.querySelector('canvas');
 }
 play(winClip);
}
window.variaCelebratePets=function(result,criteria){
 if(!beat.shouldCelebrate({...criteria,reduced:lessMotion.matches}))return false;
 playPetBeat(result);
 return true;
};
function awakeScene(){return visible||(clip===winClip&&winMirror?.isConnected);}
function mirrorFrame(){
 if(!winMirror?.isConnected||clip!==winClip)return;
 if(!canvas.width||!canvas.height)return;
 const out=winMirror.getContext('2d'), factor=Math.min(winMirror.width/canvas.width,winMirror.height/canvas.height);
 const w=canvas.width*factor,h=canvas.height*factor;
 out.fillStyle='#efe1cd';out.fillRect(0,0,winMirror.width,winMirror.height);
 out.drawImage(canvas,(winMirror.width-w)/2,(winMirror.height-h)/2,w,h);
}
function pawBall(c,w,base,size,b){
 if(b.ballAlpha<=.005)return;
 const rad=size*.082,x=w/2+b.ballX*size,y=base-rad+size*(.018-b.ballBounce);
 c.save();c.globalAlpha=b.ballAlpha;
 c.fillStyle='#4b2d2538';c.beginPath();c.ellipse(x,base+size*.023,rad*.92,rad*.23,0,0,Math.PI*2);c.fill();
 c.translate(x,y);c.scale(1+b.ballSquash*.55,1-b.ballSquash);
 const g=c.createRadialGradient(-rad*.35,-rad*.43,rad*.06,0,0,rad);
 g.addColorStop(0,'#ffd9a1');g.addColorStop(.38,'#f9a35a');g.addColorStop(.76,'#d75a3d');g.addColorStop(1,'#963d3a');
 c.fillStyle=g;c.beginPath();c.arc(0,0,rad,0,Math.PI*2);c.fill();c.clip();c.rotate(-b.ballRoll);
 c.strokeStyle='#ffe0b6ac';c.lineWidth=rad*.115;
 c.beginPath();c.ellipse(-rad*.22,0,rad*.60,rad*1.04,-.46,0,Math.PI*2);c.stroke();
 c.restore();
}
function dogHop(c,s,b){
 const art=img.dogRun;if(!art?.naturalWidth||b.profile<.005)return false;
 const sw=art.width/4,sh=art.height/3,scale=s*1.08,h=scale*8/9;
 c.save();c.globalAlpha=b.profile;c.scale(-1,1-b.compress);
 const foot=[304,276,268,305][b.sprite]/341;
 c.drawImage(art,b.sprite*sw,2*sh,sw,sh,-scale*.5,-foot*h,scale,h);c.restore();
 return true;
}
function loadArt(n){if(img[n])return;let a=img[n]=new Image();a.onload=()=>{draw();wake()};a.onerror=()=>{$('#note').textContent='Не загрузилась графика. Проверь подключение.'};a.src=n+'.webp'}
;['room','cat','dog'].forEach(loadArt)
function play(i,studio=false){if(i!==winClip)winMirror=null;else ['catMore','dogRun'].forEach(loadArt);clip=i;manual=studio;if(repertoire.has(i))assetsFor(repertoire.get(i)).forEach(loadArt);clock=0;paused=false;if([4,5,6,11,12,13,15,16].includes(i))loadArt('rest');draw();wake()}
function choose(){let pool=states[mode].filter(i=>!historyIds.includes(i));if(!pool.length)pool=states[mode];let i=pool[Math.floor(Math.random()*pool.length)];historyIds=[i,...historyIds.slice(0,mode==="lesson"?2:16)];play(i)}
function changeState(s){mode=s;historyIds=[];choose()}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
function draw(){
 const w=canvas.width,h=canvas.height,c=ctx,t=clock,d=clips[clip][2],date=new Date()
 const winter=season==='auto'?[11,0,1].includes(date.getMonth()):season==='winter'
 c.clearRect(0,0,w,h)
 let bw=Math.max(w*1.04,h*2),bh=bw/2,x=(w-bw)/2+pan*bw*.012,y=(h-bh)*.59
 let envTime=manual?t:(performance.now()/1000)
 if(img.room?.naturalWidth){
 c.drawImage(img.room,x,y,bw,bh)
 c.save();c.beginPath();c.rect(x+bw*.397,y+bh*.075,bw*.336,bh*.37);c.clip()
 c.fillStyle=winter?'#e1efff33':'#ffefd517';c.fillRect(0,0,w,h)
 if(winter){c.fillStyle='#fffe';for(let i=0;i<34;i++){c.beginPath();c.arc(x+bw*(.4+(i*.073)% .33+Math.sin(envTime+i)*.005),y+bh*(.08+((i*.141+envTime*.064)%.365)),bw*.0017,0,7);c.fill()}}
 c.restore()
 for(let k of [.28,.75]){c.save();let xx=x+k*bw;c.beginPath();c.rect(xx,y+bh*.33,bw*.073,bh*.249);c.clip();c.translate(xx,y+bh*.33);c.transform(1,0,Math.sin(envTime*1.57)*.013,1,0,0);c.drawImage(img.room,x-xx,-bh*.33,bw,bh);c.restore()}
 }
 let sc=repertoire.get(clip);let size=Math.min(w*.455,h*.65),base=h*.88;
 const win=clip===winClip?beat.sample(t):null;
 if(win)pawBall(c,w,base,size,win);
 const pulse=(a,b,r=.18)=>smooth((t-a)/r)*smooth((b-t)/r)
 if(clip===17){let u=t/d,px=w*.5-Math.cos(u*6.283)*size*.36,py=base+size*.04-Math.abs(Math.sin(u*12.566))*size*.15,r=size*.067;let g=c.createRadialGradient(px-r*.35,py-r*.4,0,px,py,r);g.addColorStop(0,'#ffd8b8');g.addColorStop(.6,'#eb7c51');g.addColorStop(1,'#a34132');c.fillStyle=g;c.beginPath();c.arc(px,py,r,0,7);c.fill()}
 let sequence=sc?[cueAt(sc,0,t),cueAt(sc,1,t)]:[]
 for(let j of (sc&&'wlj'.includes(sequence[1].code)?[1,0]:[0,1])){
 let n=j?'dog':'cat',a=img[n],s=size*(j?.84:1),cx=w*.5+(j?.48:-.5)*size,action=clips[clip][0]===n?clip%7:0
 if(!a?.naturalWidth)continue
 let {code,u,weight}=sequence[j]||{},special=sc&&'udyspkrcfwlj'.includes(code)
 if(sc)action=0
 let f=action,v=pulse(.25,d-.25),blink=0,say=0
 if(action===1)blink=pulse(.31,.65,.085)
 if(action===2&&!j)say=Math.pow(Math.sin(t*11),2)*v
 if(clip===22&&!j){f=3;v=pulse(1.3,3.8)}
 if(clip===14||clip===17){f=3;v=pulse(j?.38:.86,d-(j?.8:.36),.16)}
 if(clip===15){f=5;v=mode==='sleep'&&!manual?1:pulse(.32,d-.32,.3)}
 if(clip===16){f=j?4:1;blink=j?0:pulse(.5,2.1);v=pulse(.75,2.8)}
 if(sc){
 v=weight
 if(code==='b')blink=smooth(Math.min(u-.28,.65-u)*9)
 if(code==='g')f=3
 if(code==='m')f=4
 if(code==='o')f=5
 if(code==='_')f=6
 if(code==='.'&&pulse(.66,.93,.1))blink=pulse(.66,.93,.1)
 if(special&&!img[n+('wlj'.includes(code)?'Run':'More')]?.naturalWidth)special=false
 }
 if(win){blink=j?pulse(1.70,1.85,.06):pulse(1.93,2.12,.065);if(j&&win.look>.15){f=3;v=win.look;}}
 if(talking&&!j&&!win){special=false;f=0;blink=0;say=Math.max(0,Math.sin((performance.now()-syllable)/42))*.95}
 let rest=f>=4&&img.rest?.naturalWidth
 let breath=Math.sin(t*Math.PI*2/(j?2.4:4))*s*(manual&&[0,7].includes(clip)?(clip===7*j?.013:0):.006)
 c.save();
 const dogBeat=!!(win&&j&&img.dogRun?.naturalWidth),massX=dogBeat?-s*win.dogMove:0;
 c.translate(cx+massX,base);
 c.save();
 if(dogBeat&&win.lift){c.globalAlpha=1-win.lift*2.7;c.scale(1-win.lift*.46,1-win.lift*.38);}
 if(special&&'wlj'.includes(code)){
 let q=1-Math.abs(2*u-1),jump=code==='j'
 c.translate((j?-1:1)*s*(jump?.21*Math.sin(u*Math.PI):q*(code==='w'?.54:.69)),jump?0:-q*s*.14)
 if(jump)c.globalAlpha=1-.7*Math.sin(Math.PI*u)
 }
 c.scale(s*.48,s*.071);let sh=c.createRadialGradient(0,0,0,0,0,1);sh.addColorStop(0,'#411f15a0');sh.addColorStop(1,'#411f1500');c.fillStyle=sh;c.fillRect(-1,-1,2,2);c.restore();
 if(dogBeat)c.translate(0,-s*win.lift);
 // Split at chest, preserve paw contact and rigid facial proportions.
 function body(im,col,row,cols,rows,foot,alpha,part){
 if(alpha<=.001)return
 let sw=im.width/cols,hi=im.height/rows
 c.save();c.globalAlpha=alpha;c.scale(s/627,s/627)
 let lift=breath*627/s,ox=-313+(j?17:-28),oy=-foot
 if(im===img.rest)ox=-313
 if(part){c.beginPath();c.ellipse(ox+part[0],oy+part[1]+lift,part[2],part[3],0,0,7);c.clip()}
 function strip(start,end,dy,height){c.drawImage(im,col*sw,row*hi+hi*start/627,sw,(end-start)*hi/627,ox,oy+dy,627,height)}
 const ear=(clip===(j?21:18)||clip===23||code==='e')&&!part
 const tail=(code==='t'||(j?[19,22,16]:[20]).includes(clip))&&im===a&&!part&&col===0&&row===0
 if(ear||tail){
 // Piecewise affine bend with fixed roots. Warp only the outer fur, never the eyes or paws.
 const swing=Math.sin(t*(ear?13:j?12:5))*(sc?weight:pulse(.12,d-.12,.36))
 const left=j?444:0,right=j?627:168
 function piece(x,y,w,h,dx,dy){c.drawImage(im,sw*x/627,hi*y/627,sw*w/627,hi*h/627,ox+x+dx,oy+y+dy,w,h)}
 if(ear){
 let cut=j?125:89
 for(let y=0;y<cut;y+=4){
 let b=swing*(1-y/cut)**2*13
 piece(0,y,310,5,-b,lift);piece(309,y,318,5,b,lift)
 }
 strip(cut,375,cut+lift,375-cut);strip(374,510,374+lift,136-lift);strip(509,627,509,118)
 }else{
 piece(j?0:right,0,j?left:627-right,627,0,0)
 for(let x=left;x<right;x+=4){
 let f=(j?(x-left):(right-x))/(right-left)
 piece(x,0,Math.min(5,right-x),627,0,swing*f*f*(j?27:18))
 }
 }
 }else{strip(0,375,lift,375);strip(374,510,374+lift,136-lift);strip(509,627,509,118)}
 c.restore()
 }
 if(!clips[clip][3]||clips[clip][0]!==n){let foot=j?584:600,turn=f===3||j&&f===2,blend=turn||rest||special?v:0
 const dogProfile=dogBeat?win.profile:0,catArt=win&&!j&&img.catMore?.naturalWidth;
 const catStretch=catArt?win.catReach:0,catGaze=catArt?win.catGlance*(1-catStretch):0;
 body(a,0,0,2,2,foot,(1-blend)*(1-dogProfile)*(1-catStretch-catGaze));
 if(dogBeat)dogHop(c,s,win);
 if(catStretch)drawExtra(c,0,s,'s',.38,catStretch);
 if(catGaze)drawExtra(c,0,s,'d',.56,catGaze);
 if(special)drawExtra(c,j,s,code,u,v)
 if(turn)body(a,f===3?1:0,1,2,2,j?586:604,v*(1-dogProfile))
 if(rest){let asleep=(f===6||clip===15)?(mode==='sleep'&&!manual?1:pulse(1,d-1,.24)):0
 body(img.rest,f===4?0:1,j,3,2,f===4?605:530,v*(1-asleep));body(img.rest,2,j,3,2,530,v*asleep)}
 if(blink)body(a,1,0,2,2,foot,blink,j?[293,178,142,38]:[351,141,119,51])
 if(say)body(a,0,1,2,2,foot,say,[356,227,54,39])
 }let custom=clips[clip][3];if(custom&&clips[clip][0]===n){let frame=custom[Math.min(custom.length-1,Math.floor(t*12))];c.drawImage(frame,-s*.5,-s,s,s)}
 c.restore()
 }
 if(sc&&sc.toy>=0)drawToy(c,sc,w,base,size,t,d)
 mirrorFrame();
 if($('#timeline')){$('#timeline').max=Math.round(d*12);$('#timeline').value=Math.floor(clock*12);$('#frame').textContent=clips[clip][1]+' · '+Math.floor(clock*12)+' / '+Math.round(d*12)}
}
function tick(now){handle=0;if(!awakeScene()||document.hidden||paused&&!talking)return
 if(now-last>=(low?80:42)){let dt=last?Math.min(.15,(now-last)/1000):0;last=now;pan+=(pointer-pan)*.12
 let sc=repertoire.get(clip)
 if(!paused&&(!sc||assetsFor(sc).every(n=>img[n]?.complete))&&(clip!==winClip||[img.catMore,img.dogRun].every(a=>a?.complete)))clock+=dt*speed
 let duration=clips[clip][2]
 if(clock>=duration){if(!manual){if(clip===winClip){clock=1.73;draw();}choose();}else if(nextClip>=0){play(nextClip,true);nextClip=-1}else if($('#playlist')?.checked)browse(1);else if(loop)clock=0;else{clock=duration;paused=true}}
 draw()}wake()}
function wake(){if(!handle&&awakeScene()&&!document.hidden&&(!paused||talking))handle=requestAnimationFrame(tick)}
new ResizeObserver(()=>{let r=canvas.getBoundingClientRect(),q=Math.min(Math.max(1.6,devicePixelRatio),low?1.6:2);canvas.width=Math.round(r.width*q);canvas.height=Math.round(r.height*q);draw()}).observe(canvas)
new IntersectionObserver(e=>{visible=e[0].isIntersecting;wake()}).observe(canvas)
$('#room').onpointermove=e=>{pointer=e.clientX/innerWidth-.5}
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)hush();wake()})

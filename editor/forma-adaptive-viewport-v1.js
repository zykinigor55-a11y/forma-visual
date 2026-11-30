/* One viewport policy for all displays. Layout and GPU capability are independent.
 * Timings below are CPU submission costs, never presented as measured GPU FPS. */
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function deviceClass({width=1280,height=800,touch=false,mobile=false}={}){
 const short=Math.min(width,height),long=Math.max(width,height);
 if((touch||mobile)&&short>=600&&long>=900)return 'tablet';
 if(width<=600||mobile&&short<600)return 'phone';
 return 'desktop';
}
export function viewportCapabilities({width=1280,height=800,touch=false,mobile=false,memory=0,cores=0,name='',capable=true,software=false}={}){
 const device=deviceClass({width,height,touch,mobile});
 const dedicated=/GeForce|NVIDIA.*RTX|Radeon RX|Intel.*Arc/i.test(name);
 // Safari may omit RAM and GPU names. Unknown means balanced, not incapable.
 const constrained=software||!capable||(memory>0&&memory<4)||(cores>0&&cores<=2);
 const strong=dedicated||(memory>=8&&cores>=8&&!software);
 const handheld=mobile&&device==='phone';
 const ceiling=constrained?0:handheld?1:strong?3:2;
 return {device,handheld,mobile,ceiling,targetFPS:mobile||device==='tablet'?30:60,software,capable};
}
const ratios=[.75,1.05,1.4,1.8],pixels=[950000,1700000,2600000,4200000];
export function viewportPolicy(caps,{tier=caps.ceiling,moving=false,choice='auto',recovery=false}={}){
 const manual={eco:0,standard:1,high:2,ultra:3};
 const level=recovery?0:manual[choice]??clamp(tier,0,caps.ceiling);
 const compact=caps.handheld,portable=caps.mobile||caps.device==='tablet';
 const targetFPS=caps.software?15:level===0&&portable?24:caps.targetFPS;
 const ratio=moving?Math.min(ratios[level],compact?1:1.25):ratios[level];
 const shadow=level===0?1024:moving?(level>=2?2048:1024):(level>=2?4096:2048);
 return {tier:level,device:caps.device,targetFPS,ratio,maxPixels:Math.min(pixels[level],compact?2000000:portable?3000000:4200000),
  shadow:compact?Math.min(2048,shadow):shadow,
  post:level>0&&!moving,aoMode:level>=2&&!compact?'gtao':'ssao',
  compact:compact||level<2,aoScale:level>=3?.6:level>=2?.5:.35,
  gi:level>=2&&!compact&&!moving,giScale:level>=3?.5:.35,giSamples:level>=3?10:6,
  reflectionSize:level>=3?256:level>=2?128:64,
  maxCasters:level>=3?Infinity:level>=2?12:level===1?6:3,
  frameBudget:1000/targetFPS};
}
export function createViewportGovernor(caps){
 let tier=caps.ceiling,cpu=0,slow=0,good=0,lastChange=-Infinity,lastSample=0;
 return {
  get tier(){return tier;},get cpuMs(){return cpu;},get caps(){return caps;},
  configure(next,{reset=false}={}){caps=next;tier=reset?caps.ceiling:Math.min(tier,caps.ceiling);if(reset){cpu=0;slow=0;good=0;lastChange=-Infinity;lastSample=0;}},
  sample(now,cost,{moving=false,active=true}={}){
   if(!active||!Number.isFinite(cost)||cost<0||!Number.isFinite(now))return false;
   // Idle gaps aren't fast frames; don't use them to upgrade the GPU profile.
   if(now-lastSample>1200){slow=0;good=0;}lastSample=now;
   cpu=cpu?cpu*.75+cost*.25:cost;
   const p=viewportPolicy(caps,{tier,moving}),over=cost>p.frameBudget*.9;
   slow=over?slow+1:Math.max(0,slow-1);
   good=cpu<p.frameBudget*.45?good+1:0;
   if(tier>0&&slow>=5&&now-lastChange>2200){tier--;lastChange=now;slow=good=0;return true;}
   if(tier<caps.ceiling&&good>=90&&now-lastChange>15000){tier++;lastChange=now;slow=good=0;return true;}
   return false;
  }
 };
}
export function pixelRatioFor(policy,{width,height,dpr=1}){
 return Math.max(.5,Math.min(dpr,policy.ratio,Math.sqrt(policy.maxPixels/Math.max(1,width*height))));
}
// Optional, asynchronous WebGL2 GPU timing. Never wait for a result or call
// finish/readPixels; unsupported browsers keep using CPU submission timing.
export function createGpuFrameTimer(gl){
 const ext=gl?.getExtension?.('EXT_disjoint_timer_query_webgl2');
 let active=null,pending=[],lastMs=null;
 function clear(){if(active){try{gl.endQuery(ext.TIME_ELAPSED_EXT);}catch{}gl.deleteQuery(active);active=null;}for(const q of pending)gl.deleteQuery(q);pending=[];lastMs=null;}
 return {
  get supported(){return !!ext&&typeof gl.createQuery==='function';},
  poll(){
   if(!ext||gl.isContextLost?.())return null;
   if(gl.getParameter(ext.GPU_DISJOINT_EXT)){clear();return null;}
   let result=null;
   while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){
    const q=pending.shift(),ns=gl.getQueryParameter(q,gl.QUERY_RESULT);gl.deleteQuery(q);
    if(Number.isFinite(ns)&&ns>0)result=ns/1e6;
   }
   if(result!==null)lastMs=result;return result;
  },
  begin(){
   if(!ext||active||pending.length>=3||gl.isContextLost?.()||typeof gl.createQuery!=='function')return;
   if(gl.getQuery(ext.TIME_ELAPSED_EXT,gl.CURRENT_QUERY))return;
   active=gl.createQuery();if(active)gl.beginQuery(ext.TIME_ELAPSED_EXT,active);
  },
  end(){if(!active)return;gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push(active);active=null;},
  dispose:clear,get lastMs(){return lastMs;}
 };
}
// Keep the established artistic sun/sky colours. Approximate ground bounce in
// the sky's lower hemisphere instead of an unoccluded lamp below the terrain.
export function balanceOutdoorLighting(sky,bounce,{snow=0}={}){
 if(!sky||!bounce)return;
 const energy=Math.max(0,bounce.intensity);
 sky.groundColor.lerp(bounce.color,clamp(energy*(snow>0?.55:.8),0,.25));
 bounce.intensity=0;
}
export function cloudShadowSoftness(softness,weather,clouds=0){
 const diffusion=({overcast:.65,rain:.8,fog:.85,snow:.65})[weather]||0;
 return clamp(Number(softness)||1,1,5)+diffusion*1.8+clamp(clouds,0,1)*.35;
}

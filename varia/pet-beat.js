(function(root,factory){
 const moduleApi=factory();
 if(typeof module==='object'&&module.exports)module.exports=moduleApi;
 else root.VariaPetBeat=moduleApi;
})(globalThis,function(){
 const duration=2.24,clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const ramp=(t,a,b)=>clamp((t-a)/(b-a));
 const env=(t,a,b,c,d)=>smooth(ramp(t,a,b))*(1-smooth(ramp(t,c,d)));
 function sample(t){
  const flight=ramp(t,.37,.82);
  const lift=.164*4*flight*(1-flight);
  const dogMove=.155*smooth(ramp(t,.34,.82))-.038*smooth(ramp(t,1.21,1.91));
  const compress=.055*env(t,.10,.27,.31,.38)+.042*env(t,.76,.84,.86,1.02);
  const rolled=1-Math.pow(1-ramp(t,.70,1.26),1.85);
  return {
   lift,dogMove,compress,sprite:t<.37?0:t<.56?1:t<.75?2:3,
   profile:env(t,.13,.34,.93,1.18),
   catReach:env(t,.86,1.18,1.53,1.72),
   catGlance:env(t,1.57,1.82,1.96,2.24),
   look:env(t,1.30,1.54,1.93,2.24),
   ballX:.286-.352*rolled,ballRoll:3.98*rolled,
   ballAlpha:env(t,.55,.69,1.89,2.20),
   ballBounce:.055*env(t,.70,.79,.80,.92),
   ballSquash:.19*env(t,1.18,1.265,1.285,1.37)
  };
 }
 function shouldCelebrate({finished=false,correct=false,already=false,exam=false,reduced=false}={}){
  return finished&&correct&&!already&&!exam&&!reduced;
 }
 return Object.freeze({duration,sample,shouldCelebrate});
});

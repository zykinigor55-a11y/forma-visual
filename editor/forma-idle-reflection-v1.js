/* One cubemap face per eligible idle step. Never publish an incomplete probe. */
export function stepIdleReflection(job,{now,ready=true,portable=false},renderFace,clock=()=>performance.now()){
 if(!job||job.aborted||job.face>=6||!ready||now-(job.last??-Infinity)<(portable?350:160))return 'waiting';
 const start=clock();
 try{renderFace(job.face);}catch(error){job.aborted=true;job.error=error;return 'aborted';}
 job.cost=Math.max(0,clock()-start);job.last=now;
 if(job.cost>(portable?12:24)){job.aborted=true;return 'aborted';}
 job.face++;
 return job.face===6?'complete':'pending';
}
export function canCaptureIdleReflection({portable=false,tier=1,cpuMs=Infinity,gpuMs=null,plants=0,moving=false,hidden=false}={}){
 if(tier===0||moving||hidden)return false;
 if(portable)return tier>=2&&Number.isFinite(gpuMs)&&gpuMs>0&&gpuMs<10&&cpuMs<10&&plants<=12;
 return cpuMs<22&&plants<=70;
}

// R364 client: job UUID is saved BEFORE POST. Recovery never starts a generation.
export function createDurableRenderClient({base,getToken,onStatus=()=>{},storageKey='forma-queue-r364-jobs',retrySubmission=true,requestTimeoutMs=30000,submissionTimeoutMs=requestTimeoutMs,missingGraceMs=90000}){
 const KEY=storageKey;
 const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]');}catch{return [];}};
 const write=jobs=>localStorage.setItem(KEY,JSON.stringify(jobs));
 const keep=(id,patch)=>{const list=read(),i=list.findIndex(x=>x.id===id);const row={...(i<0?{id,created:Date.now()}:list[i]),...patch};if(i<0)list.unshift(row);else list[i]=row;write(list);return row;};
 const delay=ms=>new Promise(r=>setTimeout(r,ms));
 const path=id=>base+'/api/queue/jobs/'+encodeURIComponent(id);
 const call=(url,options={})=>fetch(url,{...options,cache:'no-store',headers:{Authorization:'Bearer '+getToken(),...(options.headers||{})},signal:AbortSignal.timeout(options.method==='POST'?submissionTimeoutMs:requestTimeoutMs)});
 const error=(message,id)=>new Error(message+' · Задание '+id+' · Новый платный запрос не отправлен.');
 async function poll(id){
  const start=Date.now();let failures=0,missingSince=null;
  while(Date.now()-start<16*60*1000){
   try{
    const r=await call(path(id));
    if(r.status===401)throw Object.assign(error('Проверьте пароль',id),{terminal:true});
    if(r.status===404){
     missingSince??=Date.now();
     if(Date.now()-missingSince>=missingGraceMs){keep(id,{status:'missing',error:'Сервер не подтвердил наличие задания. Списание неизвестно.'});throw Object.assign(error('Сервер не нашёл задание после повторных проверок. Проверьте списание CoreInfra',id),{terminal:true});}
     onStatus('recovering',{jobId:id,detail:'Ожидаем регистрации задания · проверяем только GET'});
     await delay(5000);continue;
    }
    if(!r.ok)throw Error('HTTP '+r.status);
    missingSince=null;const j=await r.json();keep(id,{status:j.status,billing:j.billing,error:j.error});
    onStatus(j.status,j);
    if(j.status==='completed'){
     const result=await call(path(id)+'/result');if(!result.ok)throw Error('Загрузка результата: HTTP '+result.status);
     const data=await result.json();if(!data.images?.[0])throw Error('Результат неполный');
     keep(id,{status:'completed'});
     return new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}});
    }
    if(['unknown','failed','expired'].includes(j.status))throw Object.assign(error(j.error||j.status,id),{terminal:true});
    failures=0;
    await delay(Math.max(2000,Math.min(10000,j.pollAfterMs||3000)));
   }catch(e){if(e.terminal)throw e;failures++;onStatus('recovering',{jobId:id});await delay(Math.min(15000,2000*failures));}
  }
  throw error('Время ожидания истекло. Восстановите результат по номеру',id);
 }
 async function submit(payload,meta={}){
  if(!crypto.randomUUID)throw Error('Безопасный идентификатор задания недоступен. Запрос не отправлен.');
  const id=crypto.randomUUID();keep(id,{status:'submitting',...meta});
  // POST only the same UUID if acceptance is ambiguous; server deduplicates it.
  for(let i=0;i<(retrySubmission?3:1);i++){
   let r;try{r=await call(path(id),{method:'POST',headers:{'Content-Type':'application/json'},body:payload});}catch{onStatus('recovering',{jobId:id});await delay(2000*(i+1));continue;}
   if(r.ok){const accepted=await r.json().catch(()=>({}));keep(id,{status:accepted.status||'queued',billing:accepted.billing||'unknown'});onStatus(accepted.status||'queued',{...accepted,jobId:id});return poll(id);}
   const detail=await r.json().catch(()=>({}));
   const message='Очередь: HTTP '+r.status+(detail.error?' · '+String(detail.error).slice(0,500):'');
   keep(id,{status:'submission_error',error:message,billing:detail.billing||'unknown'});
   if(detail.billing==='not_dispatched'||[400,401,403,413,429].includes(r.status)){
    keep(id,{status:'rejected',billing:'not_dispatched'});
    throw Object.assign(error(message,id),{notDispatched:true});
   }
   if(!retrySubmission)throw error(message+' · Приём задания не подтверждён; проверьте историю',id);
   await delay(2000*(i+1));
  }
  return poll(id);
 }
 async function test(payload){
  const id=crypto.randomUUID(),url=base+'/api/queue/test/'+encodeURIComponent(id);
  const a=await call(url,{method:'POST',headers:{'Content-Type':'application/json'},body:payload});
  const d=await a.json().catch(()=>({}));
  if(!a.ok||d.status!=='completed'||d.billing!=='not_dispatched')throw Error('Тест POST: HTTP '+a.status+' · '+(d.error||d.status||'нет подтверждения'));
  const b=await call(url),j=await b.json().catch(()=>({}));
  if(!b.ok||j.jobId!==id||j.status!=='completed')throw Error('Тест GET: HTTP '+b.status);
  const c=await call(url+'/result'),v=await c.json().catch(()=>({}));
  if(!c.ok||v.jobId!==id||v.test!==true||v.paid_generation!==false)throw Error('Тест результата: HTTP '+c.status);
  return v;
 }
 return {submit,poll,test,list:read};
}

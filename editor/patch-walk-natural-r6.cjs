#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
function patch(kind,c){
 function rep(a,b){if(c.split(a).length!==2)throw Error(kind+' anchor: '+a.slice(0,100));c=c.replace(a,()=>b)}
 function line(prefix,fn){const a=c.split('\n').filter(s=>s.trimStart().startsWith(prefix));if(a.length!==1)throw Error(kind+' line: '+prefix+' '+a.length);rep(a[0],fn(a[0]))}
 if(kind==='house'){
  line("function houseWalkLockedFrame()",s=>{
   if(!s.includes("renderer.render(scene,shot);")||!s.includes("const grade=getWalkGrade();")||!s.includes("return {canvas,"))throw Error('House snapshot changed');
   s=s.replace("renderer.render(scene,shot);","if(houseLightSketch){houseLightSketch.render(shot,{sun,skipLights:[bounceFill]});}else renderer.render(scene,shot);");
   const a=s.indexOf("const grade=getWalkGrade();"),b=s.indexOf("return {canvas,",a);
   s=s.slice(0,a)+s.slice(b);
   const p=s.indexOf("return {canvas,"),q=s.indexOf("}}finally",p);
   if(q<0)throw Error('House snapshot return changed');
   return s.slice(0,p)+"return {canvas,position:shot.position.toArray(),quaternion:shot.quaternion.toArray(),fov:shot.fov,evening,weather:evening?'evening':'sunny'"+s.slice(q);
  });
  const a=[...c.matchAll(/import\(\s*['"]\.\/forma-house9950-render[-\w.]+\.js\?[^'"]*['"]\s*\)/g)];
  if(a.length!==1)throw Error('Active render import not unique');rep(a[0][0],a[0][0].replace(/\?[^'"]+/,'?v=walk-natural-r6'));
 }else if(kind==='render'){
  line("function walkPrompt(f,s)",()=>` function walkPrompt(f,s){const weather=walkPromptMode?.value||f.weather||(f.evening?'evening':'sunny');const light={sunny:'Солнечный день.',overcast:'Пасмурный день, рассеянный дневной свет.',evening:'Вечерняя атмосфера.'}[weather]||'Дневная атмосфера.';return 'Сделай профессиональную архитектурную фотографию реального интерьера. Сохрани геометрию, точный ракурс, кадрирование, материалы, их цвета и расположение видимых объектов по исходнику. '+light+' Светотень, отражения, непрямой свет, экспозицию, баланс белого и фотографическую обработку выполни на своё усмотрение, естественно и реалистично. Не меняй дизайн, не добавляй предметы. Формат '+s.aspect+'.'}`);
  rep("[['photo','Фото · настройки прогулки'],['classic','Классическая обработка']]","[['sunny','Солнечно'],['overcast','Пасмурно'],['evening','Вечер']]");
  rep("walkPreview.append(walkPreviewNote,walkPreviewImage,walkPromptMode);","walkPromptMode.setAttribute('aria-label','Освещение Banana');walkPreview.append(walkPreviewNote,walkPreviewImage,walkPromptMode);");
  rep("walkLocked=getWalkFrame()}catch(e)","walkLocked=getWalkFrame()}catch(e)");
  rep("walkPreviewUpdate();}","walkPreviewUpdate();if(walkLocked&&walkPromptMode)walkPromptMode.value=walkLocked.weather||(walkLocked.evening?'evening':'sunny');}");
 }else if(kind==='lab'){
  const start="try{let photoSource=null,photoIntent=null;if(walking){";
  const a=c.indexOf(start), b=c.indexOf("if(workingSketch){workingSketch.render(cam,{night:labNight,power:sketchPower});}",a);
  if(a<0||b<0||c.indexOf(start,a+1)>=0)throw Error('Lab source block changed');
  c=c.slice(0,a)+`try{let photoSource=null,photoIntent=null;if(walking){labPath=[];photoIntent={weather:labNight?'evening':$('interiorSkyMode').value};}`+c.slice(b);
  rep("let source=c.toDataURL('image/png');let angles=","let source=c.toDataURL('image/png');if(photoIntent)photoSource=source;let angles=");
  rep('<label class="aiBefore" id="walkPhotoModeRow" hidden>Обработка Banana <select id="walkPhotoMode"><option value="v2">Фото · учитывать настройки прогулки</option><option value="legacy">Классический · прежний алгоритм</option></select></label>','<label class="aiBefore" id="walkPhotoModeRow" hidden>Освещение <select id="walkPhotoMode"><option value="sunny">Солнечно</option><option value="overcast">Пасмурно</option><option value="evening">Вечер</option></select></label>');
  rep("$('walkPhotoModeRow').hidden=!photoSource;","$('walkPhotoModeRow').hidden=!photoSource;if(photoSource)$('walkPhotoMode').value=photoIntent?.weather==='evening'?'evening':photoIntent?.weather==='overcast'?'overcast':'sunny';");
  const prefix="function interiorRenderPrompt(s,preset){";
  rep(prefix,prefix+`if(s.photoSource){const light={sunny:'Солнечный день.',overcast:'Пасмурный день, рассеянный дневной свет.',evening:'Вечерняя атмосфера.'}[$('walkPhotoMode').value]||'Дневная атмосфера.';return 'Сделай профессиональную архитектурную фотографию реального интерьера. Сохрани точный ракурс, геометрию, кадрирование, материалы и их цвета, расположение видимых предметов по исходнику. '+light+' Светотень, отражения, непрямой свет, экспозицию, баланс белого и фотографическую обработку выполни на своё усмотрение, естественно и реалистично. Не меняй дизайн и не добавляй предметы.';}`);
  rep("lighting:s.info.night?'evening':s.info.weather==='overcast'?'overcast':'sunny'","lighting:s.photoSource?$('walkPhotoMode').value:s.info.night?'evening':s.info.weather==='overcast'?'overcast':'sunny'");
  rep("camera:s.info}","camera:s.photoSource?{position:s.info.position,quaternion:s.info.quaternion,fov:s.info.fov,ceilings:s.info.ceilings,width:s.info.width,height:s.info.height}:s.info}");
  // Explicit source lock survives both old R4 and R5 selectors.
  if(c.includes("image:s.photoSource&&$('walkPhotoMode').value==='v2'?s.photoSource:s.legacySource"))rep("image:s.photoSource&&$('walkPhotoMode').value==='v2'?s.photoSource:s.legacySource","image:s.photoSource||s.legacySource");
  if(c.includes("$('aiSource').src=photoSource&&$('walkPhotoMode').value==='v2'?photoSource:source;"))rep("$('aiSource').src=photoSource&&$('walkPhotoMode').value==='v2'?photoSource:source;","$('aiSource').src=photoSource||source;");
  if(c.includes("$('aiSource').src=s.photoSource&&$('walkPhotoMode').value==='v2'?s.photoSource:s.legacySource"))rep("$('aiSource').src=s.photoSource&&$('walkPhotoMode').value==='v2'?s.photoSource:s.legacySource","$('aiSource').src=s.photoSource||s.legacySource");
 }
 return c
}
const [kind,src,dst]=process.argv.slice(2);if(!src||!dst||src===dst||!['house','lab','render'].includes(kind))throw Error('Wrong arguments');const out=patch(kind,fs.readFileSync(src,'utf8'));fs.writeFileSync(dst,out,{flag:'wx',mode:0o644});console.log('R6 patched '+kind);

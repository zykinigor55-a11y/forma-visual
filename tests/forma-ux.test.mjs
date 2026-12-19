import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = p => readFileSync(new URL('../editor/'+p,import.meta.url),'utf8');

test('home defaults to direct workspace, with explicit entry choices',()=>{
 const html=read('forma-preview.html'),js=read('forma-studio-shell.js');
 assert.match(html,/if\(preview\)begin\(\)/);
 assert.match(html,/forma-studio-shell\.js\?v=ux-entry-r1/);
 for(const re of [/data-studio-new>[^<]*Создать проект/,/data-studio-my-projects>Мои проекты/,/>Демо 3D</,/data-studio-intro/]) assert.match(js,re);
});

for (const p of ['forma-house11-r36.html','forma-landscape-3d.html']){
 test(p+' integrates compact render and truthful save cues',()=>{
   const html=read(p);
   assert.match(html,/compactRenderPanel\(card,\s*closeRenderMenuR75/);
   assert.match(html,/\[data-preview-frame\][\s\S]*?data-render-preview-host/);
   assert.match(html,/await flushProjectTerrain\(TERRAIN\)[\s\S]*?reportLocalSave\(\)/);
   assert.match(html,/Сохранить в браузере/);
 });
}

import {runInNewContext} from 'node:vm';
for (const page of ['forma-house11-r36.html','forma-landscape-3d.html']){
 const script=read(page).match(/function reportLocalSave\(\)\{[\s\S]*?(?=\nfunction setupProjectMenuR6\()/)?.[0];
 function simulate(overrides={}){
   const log=[], button={};
   const sandbox={status:m=>log.push(m), aiRenderActive:false,motionR156:{active:false},save:()=>true,
     TERRAIN:'terrain',flushProjectTerrain:async()=>{},saveSolarSettings(){},saveAtmosphereControls(){},
     camera:{isPerspectiveCamera:true},localStorage:{setItem(){}},KEY:'project',mediaSnapV1:()=>({}),$:()=>button,...overrides};
   return {save:runInNewContext(script+'\nsaveProjectR3613',sandbox),log,button};
 }
 test(page+' waits until terrain is persisted, then reports local save',async()=>{
   let written;
   const pending=new Promise(resolve=>{written=resolve;});
   const t=simulate({flushProjectTerrain:()=>pending});
   const result=t.save();assert.deepEqual(t.log,[]);
   written();assert.equal(await result,true);
   assert.match(t.log[0],/^Сохранено в этом браузере · \d\d:\d\d$/);
   assert.match(t.button.title,/Последнее локальное сохранение/);
 });
 test(page+' never claims success when terrain or lighting fails',async()=>{
   for (const overrides of [
     {flushProjectTerrain:async()=>{throw Error('terrain write failed');}},
     {saveSolarSettings(strict){assert.equal(strict,true);throw Error('storage quota');}}
   ]){
     const t=simulate(overrides);assert.equal(await t.save(),false);
     assert.match(t.log[0],/^Сохранены не все изменения/);
     assert.equal(t.button.title,undefined);
   }
 });
}

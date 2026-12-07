import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const browser = await chromium.launch({headless:true,args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
page.on('pageerror',e=>console.error('PAGE ERROR',e.message));
page.on('console',m=>{if(m.type()==='error')console.error('BROWSER',m.text().slice(0,400))});
try{
 await page.goto('http://127.0.0.1:8765/editor/forma-interior-walk14.html?showcase=1',{waitUntil:'domcontentloaded',timeout:60000});
 // Showcase may open the 3D modal automatically. Do not click behind an open modal.
 await page.waitForFunction(()=>document.getElementById('sanDialog')?.open||typeof document.getElementById('mode3d')?.onclick==='function',null,{timeout:60000});
 await page.evaluate(()=>{
   const dialog=document.getElementById('sanDialog');
   if(!dialog?.open)document.getElementById('mode3d').click();
 });
 await page.waitForFunction(()=>document.getElementById('sanDialog')?.open,null,{timeout:60000});
 await page.waitForFunction(()=>typeof document.getElementById('labCyclesExport')?.onclick==='function',{},{timeout:180000});
 const dl=page.waitForEvent('download',{timeout:90000});
 await page.locator('#labCyclesExport').evaluate(e=>e.click());
 await (await dl).saveAs('cycles-scene.json');
 const pack=JSON.parse(await fs.readFile('cycles-scene.json','utf8'));
 if(pack.format!=='forma-cycles-scene-v1'||pack.charts.length<3||pack.triangles.length<100)throw Error('Incomplete scene');
 console.log('SCENE',pack.signature,pack.charts.length,pack.triangles.length/10);
 await page.screenshot({path:'cycles-source.png'});
}catch(e){await page.screenshot({path:'cycles-source.png'}).catch(()=>{});throw e}finally{await browser.close()}

export function installAdaptiveHeader({openHouseParts}){
 const header=document.querySelector('#shell>header'),more=document.querySelector('#moreR75'),nav=more?.querySelector('nav');if(!header||!nav)return;
 document.querySelector('#housePartsOpenR389')?.addEventListener('click',openHouseParts);
 const ids=['quickImportR346','quickPdfR346','graphicsR105','pathTraceR72Button','motionOpenR156','undo','redo'];
 const interior=header.querySelector('a[href^="forma-interior-lab"]');
 const nodes=[...ids.map(id=>document.getElementById(id)),interior].filter(Boolean);
 const homes=new Map(nodes.map(node=>{const marker=document.createComment('header-action');node.before(marker);return [node,marker];}));
 const apply=()=>{for(const node of nodes){const compact=window.innerWidth<((node.id==='undo'||node.id==='redo')?851:1600);const marker=homes.get(node);if(compact){if(node.parentNode!==nav)nav.append(node);}else if(node.parentNode!==marker.parentNode)marker.after(node);}
 const bottom=Math.ceil(header.getBoundingClientRect().bottom)+4;document.documentElement.style.setProperty('--forma-header-bottom',bottom+'px');};
 const observer=new ResizeObserver(apply);observer.observe(header);window.addEventListener('resize',apply,{passive:true});
 more.addEventListener('click',event=>{if(event.target.closest('nav button,nav a'))more.open=false;});
 document.addEventListener('pointerdown',event=>{if(more.open&&!more.contains(event.target))more.open=false;});
 document.addEventListener('keydown',event=>{if(event.key==='Escape')more.open=false;});apply();
}

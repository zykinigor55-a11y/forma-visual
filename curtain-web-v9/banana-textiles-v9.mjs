// FORMA textile prompts for Nano Banana. Isolated from existing architecture/light prompts.
// The 3D render is the primary spatial reference. Swatches are material references ONLY.
// No claim of guaranteed exact geometry from generative image editing.
import {FABRICS} from './fabrics-v9.mjs';

export const TEXTILE_DESCRIPTION=Object.freeze({
 linen:'Natural premium flax linen. Fine irregular slub yarn with tiny twisted flax filaments, visible subtle plain weave, matte dry surface, soft fibre halo, broad softly weighted folds. No burlap or coarse sack cloth.',
 softLinen:'Soft washed flax linen, finer plain weave, subtle irregular threads, velvety dry hand, gentle diffuse highlights. No coarse grids or exaggerated creases.',
 cotton:'Fine cotton twill, discreet diagonal interlacing, smooth matte finish, medium body, subtle fibre texture. No denim appearance, no visible checker pattern.',
 wool:'Fine soft wool textile with subtle twill, very fine fuzzy fibres, dense soft matte surface, weighted folds. No knitted loops, felt blocks, or chunky yarn.',
 velvet:'Dense short-pile velvet with fine directional nap and restrained directional sheen, deep colour in folds and soft grazing highlights, luxurious matte body. No metallic shine, satin glare, crushed pattern, or plastic.',
 silk:'Fine matte silk with smooth satin weave and microscopic twisted filaments, soft controlled anisotropic highlight, subtle yarn irregularity. No mirror gloss, wet look, or metallic reflections.',
 blackout:'Dense tightly woven lined blackout fabric, smooth subdued matte surface, opaque even with bright window backlight. No rubber, plastic, translucent patches, or coarse canvas.',
 voile:'Fine ivory voile, airy woven translucent threads, delicate open interlacing, soft light diffusion, natural translucency. No solid opaque sheet or transparent plastic.',
 denseVoile:'Fine dense sheer voile, more diffuse and less transparent than open voile; subtle fabric grain, soft transmitted light, no hard glossy highlights.',
 mesh:'Delicate fine open sheer mesh, genuine small thread openings, light translucent airy fabric. No coarse fishing net, exaggerated holes, or moire.'
});
const safeHex=(value,fallback)=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)?value:fallback;
const num=(value,fallback,min,max)=>Number.isFinite(Number(value))?Math.max(min,Math.min(max,Number(value))):fallback;
export function textilePrompt(params={}){
 const d=FABRICS[params.drapeFabric]?.sheer===false?params.drapeFabric:'linen';
 const s=FABRICS[params.sheerFabric]?.sheer===true?params.sheerFabric:'voile';
 const system=['both','sheer','bothBlinds','blinds'].includes(params.system)?params.system:'both';
 const visibleDrape=system==='both'||system==='bothBlinds',visibleSheer=system!=='blinds';
 const mount=['niche','rail','rod'].includes(params.mount)?params.mount:'niche';
 const bottom=['pool','touch','float'].includes(params.bottom)?params.bottom:'pool';
 const colorD=safeHex(params.drapeColor,FABRICS[d].color),colorS=safeHex(params.sheerColor,FABRICS[s].color);
 const led=mount==='niche'&&!!params.led;
 const lines=[
 'CURTAIN MATERIAL REFINEMENT ONLY — preserve the input 3D scene and camera.',
 'Use the main 3D image as the sole source of spatial layout. Do not redesign the interior, change the perspective, crop, resize windows, move walls, change ceiling height, add furniture, or alter the original lighting setup.',
 'Preserve the exact number and position of curtain panels, their outline, fold paths, hem, opening state, track positions, and all existing architecture. Do not add or remove layers. Swatch references specify fabric texture and colour only; never transfer their geometry, composition, or lighting.',
 ];
 if(visibleDrape)lines.push('PORTIERES: '+TEXTILE_DESCRIPTION[d]+' Preserve selected base colour '+colorD+'; retain original white balance, with natural lighting variation only.');
 if(visibleSheer)lines.push('SHEER: '+TEXTILE_DESCRIPTION[s]+' Preserve selected base colour '+colorS+'. Keep the sheer behind the drapes and in its actual open or closed position.');
 if(mount==='niche')lines.push('CEILING POCKET: preserve the existing opening and clean front edge; the upper fabric must disappear into the recess. No visible track, rings or invented pelmet.');
 if(mount==='rail')lines.push('EXPOSED CEILING TRACK: preserve actual track and attachment details; no invented recess or rod.');
 if(mount==='rod')lines.push('WALL ROD: preserve existing rod, rings, brackets and their dimensions; no invented ceiling niche.');
 if(visibleDrape)lines.push(bottom==='pool'?'HEM: preserve the slight simulated floor break, soft compressed folds and contact shadows; never extend or shorten the curtain.':bottom==='touch'?'HEM: keep the actual subtle floor contact, no extra pooling.':'HEM: preserve the visible gap above the floor; do not extend fabric.');
 if(system==='blinds'||system==='bothBlinds'||params.blinds)lines.push('BLINDS: preserve slat count, tilt, opening, spacing and selected material. No added layers.');
 if(led)lines.push('LED: retain the existing continuous hidden strip, brightness and approximately '+Math.round(num(params.ledTemperature,3000,2700,4500))+' K light colour. Do not add visible spotlights.');
 else lines.push('Do not invent extra LED strips, lighting fixtures or additional light sources.');
 lines.push('Keep yarn scale realistic and subordinate to the architecture; no oversharpening, oversaturation, large repetitive checker pattern, moire, added embroidery, seams in seamless surfaces, melted fabric, plastic gloss, or AI invented folds. Preserve the existing sun direction and exposure; make only material-dependent local light response plausible.');
 return lines.join('\n');
}
export function textileReferences(params={}){
 const d=FABRICS[params.drapeFabric]?.sheer===false?params.drapeFabric:'linen',s=FABRICS[params.sheerFabric]?.sheer===true?params.sheerFabric:'voile';
 const system=params.system||'both';
 return [
 ...(system==='both'||system==='bothBlinds'?[{id:d,role:'drape_material_only',file:d+'/banana-swatch.png',color:safeHex(params.drapeColor,FABRICS[d].color),tileMeters:.05}]:[]),
 ...(system!=='blinds'?[{id:s,role:'sheer_material_only',file:s+'/banana-swatch.png',color:safeHex(params.sheerColor,FABRICS[s].color),tileMeters:.05}]:[])
 ];
}
export function buildTextileBlock(params={}){
 return {prompt:textilePrompt(params),materialReferences:textileReferences(params),geometryPriority:'primary_3d_image',notes:'Append to existing render prompt; do not replace architecture or lighting instructions. Upload swatches as material-only references if the existing model/API supports additional image inputs.'};
}

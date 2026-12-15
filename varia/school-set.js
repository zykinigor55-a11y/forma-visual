(function(root){
const books={"reading:1": {"name": "Литературное чтение 1 часть 2023.pdf", "size": 92212538, "sha": "bac156549c0b6007632d96dcab2fcc546b56235c64a116c0f1f8346085a5602a", "offset": 1, "total": 161}, "reading:2": {"name": "Литературное чтение 2 часть 2023.pdf", "size": 89467388, "sha": "4fa86cfd2875028cf5f7c3039325861f7a4ecc6fba900906e75495e811ed275a", "offset": 1, "total": 161}, "english:1": {"name": "английский 1 часть 2023.pdf", "size": 9283247, "sha": "10cb7b7bee05a8145abeea9631abffbf01295d37c27923c6d5b2911f0d34dcd4", "offset": 2, "total": 96}, "english:2": {"name": "английский 2 часть 2023.pdf", "size": 9687797, "sha": "795303081612ebfab31abb32eb4b5e8c96c3e61a8c68a359aba2a2e030b1bdf2", "offset": 1, "total": 97}, "art:1": {"name": "изо 2023.pdf", "size": 21787683, "sha": "b6a48f46573e0073d190d4215c12cd7936c6d50d61388fe90bdf459ca8358a40", "offset": 1, "total": 161}, "math:1": {"name": "математика 1 часть 2023.pdf", "size": 14613806, "sha": "069a0d1440db71ccf7144162c2187c9d78bcfe84daf62c9cfdad29241f5c60b5", "offset": 1, "total": 113}, "math:2": {"name": "математика 2 часть 2023.pdf", "size": 14863816, "sha": "a4e4da27b94900c02baaab5c29a860209679082a8558fe2a03132806474f6317", "offset": 1, "total": 128}, "music:1": {"name": "музыка 2023.pdf", "size": 13236912, "sha": "6a0aa13598d4d8b66c53ad570bed19aa4e71585d5d75a8537b856d7904b02b0b", "offset": 1, "total": 129}, "world:1": {"name": "окружающий мир 1 часть 2023.pdf", "size": 48845527, "sha": "7cb44226bd56a493563023dcc1b2115ec781b88b63b4b9330c45ad53fd2c007c", "offset": 1, "total": 161}, "world:2": {"name": "окружающий мир 2 часть 2023.pdf", "size": 50412590, "sha": "49b0a4d403d5e1e10dcd30bdd0444969b2bdd6dd7c9e0327ebfca38b9c1eee21", "offset": 1, "total": 161}, "russian:1": {"name": "русский язык 1 часть 2023.pdf", "size": 16739897, "sha": "dfee975985787c6025802945ccf084a9a66bae94a9d253af1f8b6754404f8585", "offset": 1, "total": 165}, "russian:2": {"name": "русский язык 2 часть 2023.pdf", "size": 18123448, "sha": "063caa4f38c20ac018f7b0f6f258ae1ba4a4a8178b8cb42aad589bbb32e711ba", "offset": 1, "total": 166}, "tech:1": {"name": "технология 2023.pdf", "size": 15072618, "sha": "a359ea2955355c7fb97cbfb18d7ac693df39d45737a33cec42e45d583eab96b9", "offset": 1, "total": 129}, "sport:1": {"name": "физкультура 2023.pdf", "size": 15858311, "sha": "03f4ce35393903437f06c687749f211b0fb116f3f8baacce23a7443932d65921", "offset": 1, "total": 161}};
const folder='https://cloud.mail.ru/public/1xi6/Ch3Dnztn3';
const russian=[
[6,1,3,5,7,9,10,12,14,16,17,20,22,24,26,0,28,30,0,32,34,35,37,38,40,42,45,46,49,51,53,55,57,58,60,62,0,0,0,65,67,70,71,73,77,79,82,83,85,87,89,91,94,96,98,100,102,105,107,109,112,113,115,117,119,121,124,127,129,131,133,135,138,0,0,140,141,143,144,146,149,151,153,156,159,161,164,165,168,170,172,173,176,179,180,183,185,187,188,190,191,194,196,198,202,205,208,211,213,216,219,222,224,226,228,231,233,235,237,239,241,244,246,248,250,252,255,257,259,261,264,0,267,270,273,275,276],
[4,1,2,4,7,10,13,0,16,19,21,0,23,26,28,30,33,36,39,42,45,48,50,53,55,0,57,59,62,64,67,70,73,75,77,79,81,83,85,87,89,92,94,97,99,102,104,0,0,107,109,111,114,115,117,119,121,122,124,127,130,0,0,131,133,135,137,139,141,143,145,147,149,151,152,153,155,157,158,160,164,0,166,168,170,172,175,177,179,182,184,0,187,190,193,196,199,202,204,207,210,213,215,217,219,221,224,226,228,230,233,236,238,0,239,242,244,247,251,254,258,261,264,266,269,273,275,278,282,286,288,292,295,301,305,309,0,0,0,0,0]
];
function ruPage(route,n){
 if(!/^russian:[12]$/.test(route)||!/^\d+$/.test(n))return null;
 const [start,...list]=russian[+route.slice(-1)-1];
 if(!+n||+n>(route==='russian:1'?277:309))return null;
 const i=list.findLastIndex(x=>x&&x<=+n);
 if(i<0||+n-list[i]>3)return null;
 return start+i;
}
function locate(r,p){
 const b=books[r];if(!b||!Number.isInteger(p)||p<1)return null;
 if(r==='math:2'&&p===22)return null;
 const sheet=p+(r==='math:2'&&p>22?0:b.offset);
 return sheet<=b.total?sheet:null;
}
async function match(file){
 const r=Object.keys(books).find(k=>books[k].size===file.size);
 if(!r)return null;
 const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
 return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')===books[r].sha?r:null;
}
async function* unpack(file){
 if(!/\.zip$/i.test(file.name)){yield file;return}
 const bytes=async(start,len)=>new DataView(await file.slice(start,start+len).arrayBuffer());
 const end=await bytes(Math.max(0,file.size-65557),65557);
 let pos=end.byteLength-22;
 while(pos>=0&&end.getUint32(pos,true)!==0x06054b50)pos--;
 if(pos<0||end.getUint16(pos+10,true)>256)throw Error('zip');
 let offset=end.getUint32(pos+16,true);
 const used=new Set();
 for(let i=0;i<end.getUint16(pos+10,true);i++){
  const h=await bytes(offset,46);
  if(h.getUint32(0,true)!==0x02014b50)throw Error('format');
  offset+=46+h.getUint16(28,true)+h.getUint16(30,true)+h.getUint16(32,true);
  const size=h.getUint32(24,true),len=h.getUint32(20,true),method=h.getUint16(10,true);
  if(!Object.values(books).some(b=>b.size===size)||used.has(size)||len>100000000)continue;
  const local=h.getUint32(42,true),z=await bytes(local,30);
  if(z.getUint32(0,true)!==0x04034b50)throw Error('header');
  const start=local+30+z.getUint16(26,true)+z.getUint16(28,true);
  let blob=file.slice(start,start+len,'application/pdf');
  if(method===8){
   let count=0;const limiter=new TransformStream({transform(chunk,c){count+=chunk.byteLength;if(count>size)throw Error('size');c.enqueue(chunk)}});
   blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw')).pipeThrough(limiter)).blob();
  }else if(method!==0)continue;
  if(blob.size===size){used.add(size);yield blob}
 }
}
const api={books,folder,match,locate,unpack,ruPage};
if(typeof module!=='undefined')module.exports=api;else root.SchoolSet=api;
})(globalThis);

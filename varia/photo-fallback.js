(function(root){
function review(raw,confidence,expected){
 const no=status=>({status,text:'',submit:false});
 const conf=Number(confidence);
 let s=String(raw||'').replace(/\r/g,'').replace(/\u00a0/g,' ').trim();
 if(!Number.isFinite(conf)||conf<54||s.replace(/[^\p{L}\p{N}]/gu,'').length<3)return no('unreadable');
 const number=String(expected||'').match(/^\d+/)?.[0];
 const lines=s.split('\n').map(l=>l.trim()).filter(Boolean);
 const header=l=>l.match(/^(?:№\s*|(?:упражнение|задача)\s+)?(\d{1,4})[.)]\s+(?=[А-ЯЁA-Z])/iu)?.[1];
 const found=lines.map(header).filter(Boolean);
 if(found.length>1)return no('multiple');
 if(found.length&&number&&+found[0]!==+number)return no('mismatch');
 if(header(lines[0])&&number)s=s.replace(/^(?:№\s*|(?:упражнение|задача)\s+)?\d{1,4}[.)]\s+/iu,'');
 return {status:'confirm',text:s.slice(0,1800),submit:false};
}
const api={review};if(typeof module!=='undefined')module.exports=api;else root.VariaPhoto=api;
})(globalThis);

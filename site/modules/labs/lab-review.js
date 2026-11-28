// Every result requires human confirmation; no silent corrections or default units.
export function confirmLab(candidates,id){
 const x=candidates.find(c=>c.id===id);if(!x||x.value===null||!x.unit)throw Error('Показатель требует ручного уточнения исходной записи');
 return candidates.map(c=>c.id===id?{...c,confirmed:true}:c);
}
export function labDraft(candidates,{inputStatus='partial'}={}){
 return {status:'draft',inputStatus,results:candidates.map(c=>({name:c.name,analyte:c.analyte,value:c.confirmed?c.value:null,unit:c.confirmed?c.unit:null,status:c.confirmed?'confirmed':'unconfirmed',source:c.sourceText,startSeconds:c.startSeconds,endSeconds:c.endSeconds,flags:c.flags})),unconfirmed:candidates.filter(c=>!c.confirmed).length};
}

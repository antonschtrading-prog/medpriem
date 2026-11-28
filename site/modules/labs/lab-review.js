// Every result requires human confirmation; no silent corrections or default units.
export function confirmLab(candidates,id){
 const x=candidates.find(c=>c.id===id);if(!x||x.value===null||!x.unit)throw Error('Показатель требует ручного уточнения исходной записи');
 return candidates.map(c=>c.id===id?{...c,confirmed:true}:c);
}
// A correction is explicitly entered by the reviewer, never attributed to ASR.
export function correctLab(candidates,id,{value,unit,reason}){
 const x=candidates.find(c=>c.id===id);if(!x)throw Error('Неизвестный показатель');
 const v=String(value??'').trim().replace(',','.'),u=String(unit??'').trim(),r=String(reason??'').trim();
 if(!/^\d{1,8}(?:\.\d{1,8})?$/u.test(v)||!u||u.length>40||/[\r\n]/u.test(u)||!r||r.length>500)throw Error('Введите число, единицу и основание ручного исправления');
 return candidates.map(c=>c.id===id?{...c,value:v,unit:u,confirmed:false,manual:{originalValue:c.manual?c.manual.originalValue:c.value,originalUnit:c.manual?c.manual.originalUnit:c.unit,reason:r},flags:[...new Set([...c.flags,'manual-correction'])]}:c);
}
export function labDraft(candidates,{inputStatus='partial'}={}){
 return {status:'draft',inputStatus,results:candidates.map(c=>({name:c.name,analyte:c.analyte,value:c.confirmed?c.value:null,unit:c.confirmed?c.unit:null,status:c.confirmed?'confirmed':'unconfirmed',source:c.sourceText,startSeconds:c.startSeconds,endSeconds:c.endSeconds,flags:c.flags,manual:c.manual??null})),unconfirmed:candidates.filter(c=>!c.confirmed).length};
}

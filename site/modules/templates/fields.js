// Generic template contract; actual field definitions require user-supplied documents.
export function validateTemplate(template){
 if(!template||typeof template.id!=='string'||!template.id.trim()||!Array.isArray(template.fields)||!template.fields.length)throw Error('Invalid template');
 const seen=new Set();for(const f of template.fields){if(!f||typeof f.id!=='string'||!/^[a-z][a-z0-9_]*$/u.test(f.id)||seen.has(f.id)||typeof f.label!=='string'||!f.label.trim()||!['quote','lab'].includes(f.kind))throw Error('Invalid template field');seen.add(f.id);if(f.kind==='lab'&&typeof f.analyte!=='string')throw Error('Lab analyte required');if(f.kind==='quote'&&(!Array.isArray(f.cues)||!f.cues.length||f.cues.some(x=>typeof x!=='string'||!x.trim())))throw Error('Quote cues required');}
 return template;
}
export function proposeFields(template,rows,labs=[]){
 validateTemplate(template);if(!Array.isArray(rows)||!Array.isArray(labs))throw Error('Invalid sources');
 return template.fields.map(f=>{let options=[];
 if(f.kind==='quote')options=rows.flatMap((r,i)=>typeof r.text==='string'&&f.cues.some(c=>r.text.toLowerCase().includes(c.toLowerCase()))?[{id:'row-'+i,value:r.text,sourceIndex:i,sourceText:r.text,startSeconds:r.startSeconds??null,endSeconds:r.endSeconds??null}]:[]);
 else options=labs.filter(x=>x.analyte===f.analyte&&x.value!==null&&x.unit&&x.confirmed===true).map(x=>({id:x.id,value:x.value+' '+x.unit,sourceIndex:x.sourceIndex,sourceText:x.sourceText,startSeconds:x.startSeconds??null,endSeconds:x.endSeconds??null}));
 return {field:f.id,label:f.label,required:f.required===true,options,status:options.length===1?'proposed':options.length?'ambiguous':'missing',confirmed:null};});
}
export function confirmField(fields,fieldId,optionId){
 const target=fields.find(f=>f.field===fieldId);if(!target||!target.options.some(o=>o.id===optionId))throw Error('Unsupported source');
 return fields.map(f=>f.field===fieldId?{...f,status:'confirmed',confirmed:optionId}:f);
}
export function clearField(fields,fieldId){return fields.map(f=>f.field===fieldId?{...f,confirmed:null,status:f.options.length===1?'proposed':f.options.length?'ambiguous':'missing'}:f);}
export function templateDraft(fields){
 return {status:'draft',fields:fields.map(f=>{const p=f.status==='confirmed'?f.options.find(o=>o.id===f.confirmed):null;return {id:f.field,label:f.label,value:p?.value??null,sourceIndex:p?.sourceIndex??null,sourceText:p?.sourceText??null,startSeconds:p?.startSeconds??null,endSeconds:p?.endSeconds??null,status:p?'confirmed':f.status};}),missingRequired:fields.filter(f=>f.required&&f.status!=='confirmed').map(f=>f.field)};
}

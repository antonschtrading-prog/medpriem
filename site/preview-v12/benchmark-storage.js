// Only de-identified test transcripts and timings, no audio bytes. Same origin IndexedDB.
const DB='medpriem-adaptive-v12',STORE='checkpoint',ID='active';
function open(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Хранилище заблокировано другой вкладкой'));});}
async function transaction(mode,action){const db=await open();try{return await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,mode),r=action(tx.objectStore(STORE));tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Сохранение прервано'));});}finally{db.close();}}
function slot(mode){if(mode==='consultation')return ID;if(mode==='labs')return 'labs';throw Error('Unknown checkpoint mode');}
// Keep the existing consultation key; migrate any experimental legacy lab checkpoint atomically.
async function migrateLegacyLabs(){return transaction('readwrite',s=>{
 const r=s.get(ID);r.onsuccess=()=>{if(r.result?.mode!=='labs')return;const old=r.result,q=s.get('labs');q.onsuccess=()=>{if(q.result)return; s.put(old,'labs');s.delete(ID);};};return r;
});}
export async function loadCheckpoint(mode='consultation'){await migrateLegacyLabs();const report=await transaction('readonly',s=>s.get(slot(mode)));if(report&&(report.mode??'consultation')!==mode)throw Error('Конфликт сохранённых записей; требуется экспорт старого черновика');return report;}
export const saveCheckpoint=report=>transaction('readwrite',s=>s.put(report,slot(report.mode??'consultation')));
export async function clearCheckpoint(mode='consultation'){await migrateLegacyLabs();return transaction('readwrite',s=>s.delete(slot(mode)));}
export async function fingerprint(buffer){const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',buffer));return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');}
export function matchesFile(report,hash){return report?.schema===1&&report.fileHash===hash;}

export const loadLabReview=()=>transaction('readonly',s=>s.get('labs-review'));
export const saveLabReview=data=>transaction('readwrite',s=>s.put(data,'labs-review'));
export const clearLabReview=()=>transaction('readwrite',s=>s.delete('labs-review'));

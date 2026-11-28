import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const name=process.env.BROWSER||'chromium',browser=await (name==='webkit'?webkit:chromium).launch();
const timeout=setTimeout(()=>process.exit(124),120000);
try{
 const page=await browser.newPage({acceptDownloads:true});const errors=[],writes=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.postDataBuffer()?.length)writes.push(r.url());});
 const base='http://127.0.0.1:8765/medpriem/';
 await page.goto(base);await page.getByRole('link',{name:'Запись анализов',exact:true}).click();
 await page.getByText('Аудиозапись анализов → показатели',{exact:true}).waitFor();
 const fixture={schema:1,version:'1.2',mode:'labs',status:'complete',file:'fictional.wav',fileHash:'fictional',rows:[{text:'глюкоза ноль целых пять сотых ммоль/л',startSeconds:0,endSeconds:2,review:{status:'compared',alternate:'глюкоза 0,5 ммоль/л'}},{text:'гемоглобин сто двадцать три грамма на литр',startSeconds:2,endSeconds:4,review:{status:'compared',alternate:'гемоглобин 123 г/л'}},{text:'креатинин 50',startSeconds:4,endSeconds:6}],turns:[],timing:{},diarizationSkipped:'single-speaker-labs'};
 await page.evaluate(async f=>{const {saveCheckpoint}=await import('./benchmark-storage.js');await saveCheckpoint({schema:1,version:'1.2',mode:'consultation',fileHash:'consultation-test',status:'complete',rows:[]});await saveCheckpoint(f);},fixture);
 await page.getByRole('link',{name:'Проверить анализы',exact:true}).click();await page.locator('#load').click();
 await page.getByText('Глюкоза',{exact:true}).waitFor();assert.match(await page.locator('#results').innerText(),/0\.05 ммоль\/л/);assert.match(await page.locator('#results').innerText(),/модели расходятся/);
 assert.equal(await page.locator('#results section').nth(2).locator('button').isDisabled(),true);
 await page.locator('#results section').first().locator('button').click();
 const dl=page.waitForEvent('download');await page.locator('#export').click();const d=await dl;assert.equal(d.suggestedFilename(),'medpriem-labs-draft.json');
 const fs=await import('node:fs/promises');const result=JSON.parse(await fs.readFile(await d.path(),'utf8'));assert.equal(result.results[0].value,'0.05');assert.equal(result.results[1].value,null);assert.equal(result.results[2].unit,null);
 const checked=await page.evaluate(async()=>{const {loadCheckpoint}=await import('../../preview-v12/benchmark-storage.js');return loadCheckpoint('labs');});assert.deepEqual(checked,fixture);const separation=await page.evaluate(async()=>{const {loadCheckpoint,clearCheckpoint}=await import('../../preview-v12/benchmark-storage.js');const before=await loadCheckpoint();await clearCheckpoint('labs');return {before,after:await loadCheckpoint(),labs:await loadCheckpoint('labs')};});assert.equal(separation.before.fileHash,'consultation-test');assert.deepEqual(separation.after,separation.before);assert.equal(separation.labs,undefined);
 const draft=await page.evaluate(async result=>{const {proposeFields,confirmField,templateDraft}=await import('../templates/fields.js');const template={id:'fixture',fields:[{id:'glucose',label:'Глюкоза',kind:'lab',analyte:'glucose',required:true},{id:'hemoglobin',label:'Гемоглобин',kind:'lab',analyte:'hemoglobin',required:true}]};const labs=result.results.map((r,i)=>({...r,id:'lab'+i,sourceIndex:i,sourceText:r.source,confirmed:r.status==='confirmed'}));let fields=proposeFields(template,[],labs);fields=confirmField(fields,'glucose','lab0');return templateDraft(fields);},result);
 assert.equal(draft.fields[0].value,'0.05 ммоль/л');assert.deepEqual(draft.missingRequired,['hemoglobin']);assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
 console.log('LAB_TEMPLATE_PASS',name,'decimal, disagreement, missing unit, confirmation, source unchanged, template missing-field guard');
}finally{clearTimeout(timeout);await browser.close();}

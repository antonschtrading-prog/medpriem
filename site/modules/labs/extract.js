// Conservative extraction of dictated lab values. No inferred units, ranges or diagnoses.
const aliases={hemoglobin:['гемоглобин','hgb','hb'],erythrocytes:['эритроциты','rbc'],leukocytes:['лейкоциты','wbc'],platelets:['тромбоциты','plt'],glucose:['глюкоза'],creatinine:['креатинин'],urea:['мочевина'],alt:['алт','аланинаминотрансфераза'],ast:['аст','аспартатаминотрансфераза'],bilirubin:['билирубин общий','общий билирубин'],cholesterol:['холестерин общий','общий холестерин'],tsh:['ттг','тиреотропный гормон'],crp:['с реактивный белок','с-реактивный белок','срб'],hematocrit:['гематокрит','hct'],mcv:['средний объем эритроцита','mcv'],ferritin:['ферритин'],iron:['сывороточное железо','железо'],hba1c:['гликированный гемоглобин','hba1c'],ldl:['лпнп','холестерин лпнп'],hdl:['лпвп','холестерин лпвп'],triglycerides:['триглицериды'],potassium:['калий'],sodium:['натрий'],calcium:['кальций общий','общий кальций'],albumin:['альбумин'],protein:['общий белок','белок общий'],esr:['соэ','скорость оседания эритроцитов']};
const names={hemoglobin:'Гемоглобин',erythrocytes:'Эритроциты',leukocytes:'Лейкоциты',platelets:'Тромбоциты',glucose:'Глюкоза',creatinine:'Креатинин',urea:'Мочевина',alt:'АЛТ',ast:'АСТ',bilirubin:'Билирубин общий',cholesterol:'Холестерин общий',tsh:'ТТГ',crp:'С-реактивный белок',hematocrit:'Гематокрит',mcv:'MCV',ferritin:'Ферритин',iron:'Железо',hba1c:'Гликированный гемоглобин',ldl:'ЛПНП',hdl:'ЛПВП',triglycerides:'Триглицериды',potassium:'Калий',sodium:'Натрий',calcium:'Кальций общий',albumin:'Альбумин',protein:'Общий белок',esr:'СОЭ'};
const small={ноль:0,один:1,одна:1,одно:1,два:2,две:2,три:3,четыре:4,пять:5,шесть:6,семь:7,восемь:8,девять:9,десять:10,одиннадцать:11,двенадцать:12,тринадцать:13,четырнадцать:14,пятнадцать:15,шестнадцать:16,семнадцать:17,восемнадцать:18,девятнадцать:19};
const tens={двадцать:20,тридцать:30,сорок:40,пятьдесят:50,шестьдесят:60,семьдесят:70,восемьдесят:80,девяносто:90};
const hundreds={сто:100,двести:200,триста:300,четыреста:400,пятьсот:500,шестьсот:600,семьсот:700,восемьсот:800,девятьсот:900};
const own=(o,k)=>Object.hasOwn(o,k);
function integer(words){
 if(!words.length)return null;
 if(words.length===1&&/^\d{1,8}$/u.test(words[0]))return words[0];
 let i=0,n=0;if(own(hundreds,words[i]))n+=hundreds[words[i++]];
 if(own(tens,words[i])){n+=tens[words[i++]];if(own(small,words[i])&&small[words[i]]>0&&small[words[i]]<10)n+=small[words[i++]];}
 else if(own(small,words[i])){if(i&&small[words[i]]===0)return null;n+=small[words[i++]];}
 return i===words.length?String(n):null;
}
export function parseNumber(raw){
 const s=String(raw).trim().toLowerCase().replace(/ё/g,'е');
 if(/^\d{1,8}(?:[.,]\d{1,8})?$/u.test(s))return s.replace(',','.');
 const w=s.split(/\s+/u);const marker=w.findIndex(x=>['точка','запятая','целых','целая','целое'].includes(x));
 if(marker<0)return integer(w);
 const whole=integer(w.slice(0,marker));if(whole===null)return null;
 let frac=w.slice(marker+1);const denom=frac.at(-1),places=({десятых:1,десятая:1,сотых:2,сотая:2,тысячных:3,тысячная:3})[denom];
 if(places){frac=frac.slice(0,-1);const v=integer(frac);return v!==null&&v.length<=places?whole+'.'+v.padStart(places,'0'):null;}
 if(['целых','целая','целое'].includes(w[marker]))return null;
 if(frac.length&&frac.every(x=>own(small,x)&&small[x]<10))return whole+'.'+frac.map(x=>small[x]).join('');
 if(frac.length===1&&/^\d{1,8}$/u.test(frac[0]))return whole+'.'+frac[0];
 return null;
}
const units=[['фл',/^(?:фл|фемтолитр(?:а|ов)?)$/u],['нг/мл',/^(?:нг\s*\/\s*мл|нанограмм(?:а|ов)? на миллилитр)$/u],['мм/ч',/^(?:мм\s*\/\s*ч|миллиметр(?:а|ов)? в час)$/u],['ммоль/л',/^(?:ммоль\s*\/\s*л|миллимол(?:ь|я|ей) на литр)\s*$/u],['мкмоль/л',/^(?:мкмоль\s*\/\s*л|микромол(?:ь|я|ей) на литр)\s*$/u],['г/л',/^(?:г\s*\/\s*л|грамм(?:а|ов)? на литр)\s*$/u],['мг/л',/^(?:мг\s*\/\s*л|миллиграмм(?:а|ов)? на литр)\s*$/u],['ед/л',/^(?:ед\s*\/\s*л|единиц(?:а|ы)? на литр)\s*$/u],['мЕд/л',/^(?:мед\s*\/\s*л|миллиединиц(?:а|ы)? на литр)\s*$/u],['%',/^(?:%|процент(?:а|ов)?)\s*$/u],['10^9/л',/^10\s*\^\s*9\s*\/\s*л$/u],['10^12/л',/^10\s*\^\s*12\s*\/\s*л$/u]];
const escaped=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const dict=Object.entries(aliases).flatMap(([id,aa])=>aa.map(alias=>({id,alias}))).sort((a,b)=>b.alias.length-a.alias.length);
const re=new RegExp('(?<![\\p{L}\\p{N}])(?:'+dict.map(x=>escaped(x.alias)).join('|')+')(?![\\p{L}\\p{N}])','giu');
function parseTail(raw){
 const s=raw.trim().replace(/^[:=]\s*/u,'').replace(/[;.!?]+$/u,'').trim().toLowerCase().replace(/ё/g,'е');
 if(!s||/(?:^|\s)(?:не|нет)(?:$|\s)/u.test(s))return {value:null,unit:null};
 const direct=parseNumber(s);if(direct!==null)return {value:direct,unit:null};
 const candidates=new Map();
 for(let i=1;i<s.length;i++){if(!/\s/u.test(s[i])&&s[i]!=='%')continue;
 const v=parseNumber(s.slice(0,i));if(v===null)continue;const u=s.slice(i).trim();for(const [unit,p] of units)if(p.test(u))candidates.set(v+'|'+unit,{value:v,unit});}
 return candidates.size===1?[...candidates.values()][0]:{value:null,unit:null};
}
export function extractRow(text){
 const raw=String(text);const matches=[...raw.matchAll(re)];
 return matches.map((m,i)=>{const a=dict.find(x=>x.alias===m[0].toLowerCase()),end=matches[i+1]?.index??raw.length;const tail=raw.slice(m.index+m[0].length,end).replace(/[,;]\s*$/u,'').trim();const parsed=parseTail(tail);
 return {analyte:a.id,name:names[a.id],...parsed,quote:raw.slice(m.index,end).trim(),offset:m.index};});
}
export function extractLabs(rows){
 if(!Array.isArray(rows))throw Error('Expected rows');
 const result=[];
 for(const [index,row] of rows.entries()){
  if(typeof row.text!=='string'||!Number.isFinite(row.startSeconds)||!Number.isFinite(row.endSeconds)||row.endSeconds<=row.startSeconds||row.startSeconds<0)throw Error('Invalid source row');
  const alt=row.review?.status==='compared'&&typeof row.review.alternate==='string'?extractRow(row.review.alternate):[];
  const primary=extractRow(row.text);
  for(const p of primary){
   const same=alt.filter(a=>a.analyte===p.analyte);const flags=[];
   if(p.value===null)flags.push('value-unparsed');if(!p.unit)flags.push('unit-unconfirmed');
   if(row.review?.status!=='compared')flags.push('second-pass-missing');
   else if(same.length!==1||same[0].value!==p.value||same[0].unit!==p.unit)flags.push('second-pass-disagreement');
   if(row.suspicious||row.boundaryReview)flags.push('source-uncertain');
   result.push({...p,id:'r'+index+'-'+p.offset,sourceIndex:index,startSeconds:row.startSeconds,endSeconds:row.endSeconds,sourceText:row.text,alternate:row.review?.alternate??null,flags,confirmed:false});
  }
  for(const p of alt.filter(a=>!primary.some(b=>b.analyte===a.analyte))){result.push({...p,value:null,unit:null,id:'r'+index+'-alt-'+p.offset,sourceIndex:index,startSeconds:row.startSeconds,endSeconds:row.endSeconds,sourceText:row.text,alternate:row.review.alternate,flags:['alternate-only','value-unparsed','unit-unconfirmed'],confirmed:false});}
 }
 for(const p of result)if(result.filter(x=>x.analyte===p.analyte).length>1)p.flags.push('duplicate-analyte');
 return result;
}

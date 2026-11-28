import {proposeFields,confirmField,clearField,templateDraft} from './fields.js';
import {textDocx} from '../protocol/docx.js';
export function createTemplateSession(template,rows,labs=[]){return {templateId:template.id,fields:proposeFields(template,rows,labs)};}
export function selectTemplateValue(session,fieldId,optionId){return {...session,fields:optionId===null?clearField(session.fields,fieldId):confirmField(session.fields,fieldId,optionId)};}
export function exportTemplateDocx(session){const d=templateDraft(session.fields);return textDocx(['УНИВЕРСАЛЬНЫЙ ЧЕРНОВИК — НЕ УТВЕРЖДЁННЫЙ МЕДИЦИНСКИЙ ШАБЛОН.',...d.fields.flatMap(f=>[f.label+': '+(f.value??'НЕ ЗАПОЛНЕНО'),...(f.sourceText?[('Источник: '+f.sourceText),...(f.startSeconds!==null?[f.startSeconds+'–'+f.endSeconds+' с']:[])]:[]),'']),...(d.missingRequired.length?['Обязательные поля не заполнены: '+d.missingRequired.join(', ')]:[])].join('\n'));}

'use strict';
async function importQuestions(){
 if(profile.role!=='admin')throw Error('Solo el administrador puede importar.');
 const f=$('file').files[0],bankId=$('importBank').value;
 if(!f||!bankId)throw Error('Selecciona banco y Excel.');
 if(typeof XLSX==='undefined')throw Error('No se ha cargado el lector de Excel.');
 const wb=XLSX.read(await f.arrayBuffer(),{type:'array'});
 const rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:''});
 const normalize=t=>String(t||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es');
 const existingKeys=new Set();let from=0;
 while(true){const page=requireOk(await ensureDb().from('questions').select('question').eq('bank_id',bankId).is('deleted_at',null).order('id').range(from,from+999));page.forEach(q=>existingKeys.add(normalize(q.question)));if(page.length<1000)break;from+=1000}
 const seen=new Set(),out=[];let invalid=0,duplicate=0;
 for(const r of rows){
  const question=safe(field(r,'question')),opts=['a','b','c','d'].map(x=>safe(field(r,x))),idx=correctIndex(field(r,'correct'),opts);
  if(!question||opts.some(x=>!x)||idx<0){invalid++;continue}
  const key=normalize(question);if(existingKeys.has(key)||seen.has(key)){duplicate++;continue}seen.add(key);
  out.push({bank_id:bankId,topic:safe(field(r,'topic'))||'Sin tema',question,option_a:opts[0],option_b:opts[1],option_c:opts[2],option_d:opts[3],correct_answer:'ABCD'[idx],explanation:safe(field(r,'explanation'))||null});
 }
 if(!out.length)throw Error(`No hay preguntas nuevas válidas. Duplicadas: ${duplicate}; inválidas: ${invalid}.`);
 const approved=await new Promise(resolve=>{const d=document.createElement('dialog');d.className='aw-import-dialog';const title=document.createElement('h2');title.textContent='Revisar importación';const info=document.createElement('p');info.textContent=`Banco: ${allBanks.find(x=>x.id===bankId)?.name} · ${rows.length} filas · ${out.length} nuevas · ${duplicate} duplicadas · ${invalid} inválidas`;d.append(title,info);const list=document.createElement('div');list.style.maxHeight='45vh';list.style.overflow='auto';for(const q of out){const p=document.createElement('p');p.textContent=q.topic+' · '+q.question;list.append(p)}d.append(list);for(const [label,value] of [['Cancelar',false],['Confirmar importación',true]]){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{d.close();d.remove();resolve(value)};d.append(b)}d.oncancel=()=>{d.remove();resolve(false)};document.body.append(d);d.showModal()});if(!approved)return;
 const count=requireOk(await ensureDb().rpc('gtp_import_questions',{b:bankId,filename:f.name,rows:out,duplicates:duplicate,invalids:invalid}));
 $('file').value='';await loadBank();await loadAdmin();message(`Importadas ${count}. Duplicadas omitidas: ${duplicate}. Inválidas: ${invalid}.`);
}
async function launchPreview(selectId,countId){await loadStudentBanks();await loadBank();const id=$(selectId).value;if(!id)throw Error('Crea un banco primero.');const pool=bank.filter(x=>x.bank_id===id);if(!pool.length)throw Error('Este banco no tiene preguntas.');const n=countId?Number($(countId).value):10;items=pool.sort(()=>Math.random()-.5).slice(0,n);preview=true;session={id:null,correct:0,total:items.length};pos=0;show('quiz');renderQuestion()}

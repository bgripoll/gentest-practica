/* F3 Bloque A — espacio de trabajo; módulos nuevos delegados a gtpContent. */
(function(root){'use strict';
const states={draft:'Borrador',published:'Publicada',archived:'Archivada',trashed:'Papelera',ready:'Disponible',pending:'Pendiente',withdrawn:'Retirada',active:'Activa',suspended:'Suspendida',finished:'Finalizada'};
const label=s=>states[s]||s||'—';
function coverage(rows){const current=rows.filter(t=>t.academic_status!=='archived');return {topics:current.length,published:current.filter(t=>t.academic_status==='published').length,available:current.reduce((n,t)=>n+Number(t.available),0),target:current.reduce((n,t)=>n+Number(t.target_questions),0),missing:current.reduce((n,t)=>n+Number(t.missing_questions),0),pdf:current.filter(t=>t.main_pdf).length,complete:current.filter(t=>t.complete).length};}
function enrollment(e,p,now){if(e.status!=='active')return label(e.status);if(new Date(e.starts_at)>now)return 'Futura';if(e.expires_at&&new Date(e.expires_at)<=now)return 'Caducada';if(!p||!p.approved||p.role!=='student')return 'Cuenta no habilitada';return 'Vigente';}
function percent(n,d){return Number(d)>0?`${(100*Number(n)/Number(d)).toLocaleString('es-ES',{maximumFractionDigits:2})} %`:'—';}
if(typeof module!=='undefined'&&module.exports){module.exports={coverage,enrollment,percent};return;}
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const note=(p,s)=>p.append(el('p',s,'f3-note'));
const read=(ctx,table,cols,key,value,order='id')=>ctx.fetch(table,cols,q=>q.eq(key,value).order(order));
const cov=(ctx,o)=>ctx.rpc('gtp200_admin_coverage',{p_opposition:o.id});
const stats=(ctx,o)=>ctx.rpc('gtp200_admin_opposition_stats',{p_opposition:o.id});
function link(o,tab,title){const a=el('a',title,'aw-nav');a.href='#admin/oppositions/'+o.id+'/'+tab;return a;}
function kpis(p,items){const grid=el('div',undefined,'f3-kpis');for(const [title,value,detail] of items){const c=el('div',undefined,'f3-kpi');c.append(el('span',title,'muted'),el('strong',String(value??'—')),el('small',detail||'','muted'));grid.append(c)}p.append(grid);}
function coverageTable(ctx,p,rows){ctx.table(p,['N.º','Tema','Estado','Activas','Objetivo','Faltan','PDF principal publicado','Completo'],rows.map(t=>[t.official_number??'—',t.name,label(t.academic_status),t.available,t.target_questions,t.missing_questions,t.main_pdf?'Sí':'No',t.complete?'Sí':'No']));}
async function render(ctx,o,p,tab,refresh){const panel=el('section',undefined,'f3-workspace-panel');p.append(panel);const load=el('p','Consultando datos de la oposición…','muted');panel.append(load);const out=el('div');try{
if(tab==='summary'){const [rows,s]=await Promise.all([cov(ctx,o),stats(ctx,o)]);const c=coverage(rows);kpis(out,[['Temas publicados',`${c.published} / ${c.topics}`,'Excluye archivados'],['Preguntas activas',c.available,'Temas no archivados'],['Matrículas',s.enrollments,'Todos los estados; cuentas de alumno'],['Matrículas vigentes',s.effective_enrollments,'Cuenta aprobada y plazo vigente; publicación independiente'],['Temas con PDF principal',`${c.pdf} / ${c.topics}`,'PDF publicado y versión disponible'],['Temas completos',`${c.complete} / ${c.topics}`,'Objetivo y PDF principal']]);ctx.table(out,['Campo','Valor'],[['Subgrupo',o.subgroup],['Administración',o.authority],['Convocatoria',o.convocatoria],['Plazas',o.vacancies],['Fecha de examen',o.exam_date],['Descripción',o.description]]);out.append(el('h3','Accesos directos'));const grid=el('div',undefined,'f3-workspace-links');for(const [id,title] of [['topics','Gestionar temario'],['questions','Gestionar preguntas'],['materials','Materiales vinculados'],['students','Consultar matrículas'],['coverage','Revisar cobertura'],['settings','Configuración académica']])grid.append(link(o,id,title));out.append(grid);}
else if(tab==='topics'){await root.gtpContent.renderTopics(ctx,o,out,refresh);}
else if(tab==='questions'){await root.gtpContent.renderQuestions(ctx,o,out,refresh);}
else if(tab==='quality'){await root.gtpContent.renderQuality(ctx,o,out,refresh);}
else if(tab==='coverage'){const rows=await cov(ctx,o),c=coverage(rows);out.append(el('h3','Cobertura del programa'));kpis(out,[['Preguntas activas',c.available],['Objetivo total',c.target],['Preguntas pendientes',c.missing,'Suma de déficits por tema; excedentes no compensan otros temas'],['Temas completos',`${c.complete} / ${c.topics}`]]);coverageTable(ctx,out,rows);note(out,'Cobertura cuantitativa: objetivos y PDF principal. Los totales excluyen temas archivados. La auditoría cualitativa se encuentra en Calidad.');}
else if(tab==='students'){await root.gtpEnrollments.opposition(ctx,o,out,refresh);}
else if(tab==='materials'){await root.gtpLibrary.materials(ctx,o,out,refresh);}
else if(tab==='mocks'){await root.gtpF7Mocks.admin(ctx,o,out,refresh);}
else if(tab==='stats'){await root.gtpF8Stats.admin(ctx,o,out);}
else if(tab==='incidents'){await root.gtpContent.renderIncidents(ctx,o,out,refresh);}
else if(tab==='settings'){await root.gtpOppositions.settings(ctx,o,out,refresh);}
else {await root.gtpContent.renderExport(ctx,o,out);}
load.remove();panel.append(out);
}catch(e){load.remove();const err=el('p','No se pudieron cargar los datos: '+(e.message||e),'f3-note');err.setAttribute('role','alert');panel.append(err);const b=el('button','Reintentar','secondary');b.type='button';b.onclick=()=>{panel.remove();action(()=>render(ctx,o,p,tab,refresh))};panel.append(b);}}
root.gtpWorkspace={render};})(typeof window!=='undefined'?window:globalThis);

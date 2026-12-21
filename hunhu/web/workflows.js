const id32=()=>crypto.randomUUID().replaceAll('-','')
const orgRows=w=>reviews.filter(r=>r===w||w.orgId&&w.orgId===r.orgId)
function flows(w){return w.flows||(w.flow?[{v:w.flow,id:'original'}]:[])}
function routes(w){return orgRows(w).flatMap(r=>flows(r).map((f,j)=>({r,f,j})))}
function openFlow(i,j){current=i;step=0;show(0);twin(j)}
function diagram(w){
 const all=routes(w)
 if(!all.length)return '<p>Start with one activity below. Add more flows to see shared systems and locations.</p>'
 const cols=[0,1,-1,2,3],titles=['People','Information','Activity','System','Location']
 const matrix=all.map(({r,f})=>cols.map(k=>k<0?r.activity:f.v[k]))
 const nodes=cols.map((_,c)=>[...new Set(matrix.map(row=>row[c]))])
 const height=96*Math.max(...nodes.map(a=>a.length))
 const y=(c,v)=>40+(nodes[c].indexOf(v)+.5)*height/nodes[c].length
 let html='<div class=mapbox><svg width="970" height="'+(height+52)+'" viewBox="0 0 970 '+(height+52)+'">'
 matrix.forEach((row,i)=>{for(let c=0;c<4;c++){
 let x=176+c*196,a=y(c,row[c]),b=y(c+1,row[c+1])
 html+='<path class="edge e'+i+'" fill="none" stroke="#83b7a3" stroke-width="2.5" d="M'+x+' '+a+' C'+(x+16)+' '+a+' '+(x+16)+' '+b+' '+(x+30)+' '+b+'"/>'
 }})
 nodes.forEach((vs,c)=>{
 html+='<text x="'+(9+c*196)+'" y="22" fill="#45685a" font-size="13">'+titles[c]+'</text>'
 vs.forEach((v,j)=>{
 const ids=matrix.map((r,k)=>r[c]===v?k:-1).filter(k=>k>=0)
 const x=8+c*196,cy=y(c,v)
 html+='<g role="button" tabindex="0" aria-label="'+safe(v)+'" onclick="focusPath(['+ids+'])" onkeydown="if(event.key===&quot;Enter&quot;)this.dispatchEvent(new MouseEvent(&quot;click&quot;))"><title>'+safe(v)+'</title><rect x="'+x+'" y="'+(cy-32)+'" width="168" height="64" rx="13" fill="'+(c===2?'#144f43':ids.length>1?'#d9f497':'#ebf3ee')+'"/><text font-size="13" x="'+(x+9)+'" y="'+(cy-2)+'" fill="'+(c===2?'white':'#153c35')+'">'+safe(String(v).slice(0,20))+'</text><text font-size="11" x="'+(x+9)+'" y="'+(cy+16)+'" fill="'+(c===2?'#d9f497':'#45685a')+'">'+ids.length+' flow(s)</text></g>'
 })})
 return html+'</svg></div><div id=paths></div>'
}
function focusPath(ids){
 const all=routes(reviews[current])
 document.querySelectorAll('.edge').forEach(p=>p.style.opacity=ids.some(i=>p.classList.contains('e'+i))?1:.1)
 el('#paths').innerHTML=ids.map(i=>{let {r,f,j}=all[i];return '<div class=item><b>'+safe(r.activity)+'</b><p>'+[...f.v.slice(0,4),f.v[4]+' months','AI '+f.v[5]].map(safe).join(' → ')+'</p><button onclick="openFlow('+reviews.indexOf(r)+','+j+')">Inspect & simulate</button></div>'}).join('')
}
function assessDelta(v,next){
 let changes=compareFlow(v,next)
 const add=(i,t)=>changes.push([i,t])
 if(next[5]==='yes'&&/child|pupil|patient|health|biometric/i.test(next.join(' '))&&changes.length)add(5,'Sensitive context with automation. Assess potential unfair exclusion, involve a human decision maker and document a challenge process.')
 if(v[2]!==next[2]&&v[3]!==next[3])add(2,'Supplier and location both change. Review downstream processors, access routes and deletion commitments together.')
 return changes
}
function twin(n=0,fromFile=''){
 let w=reviews[current];if(!w)return show(4);activate('mapNav')
 const list=flows(w),selected=list[n],v=selected?.v||['','','','','',''],all=routes(w)
 const inputs=values=>fields.map((s,i)=>'<label>'+s+'<input required maxlength=90 name=f'+i+' '+(i===4?'type=number min=0 max=1200':i===5?'pattern="yes|no" placeholder="yes or no"':'pattern=".*\\S.*"')+' value="'+safe(values[i])+'"></label>').join('')
 el('article').innerHTML='<small>'+safe(w.name)+' · '+all.length+' flows</small><h1>Organisation map</h1><section><p>Select a node to trace its connections. Lime highlights shared nodes. Names must match exactly.</p><label>Trace a route<input id=trace placeholder="Find a system, place, activity or data type"></label>'+diagram(w)+'</section><section><div class=row><h2>'+safe(w.activity)+' · '+(selected?'Flow '+(n+1):'New flow')+'</h2><button onclick="twin('+list.length+')">+ Add flow</button></div>'+(token?'<button id=prefill>Fill from uploaded evidence</button><div id=sources></div>':'')+'<div id=proof></div><form id=baseline><div class=pair>'+inputs(v)+'</div><button class=primary>Confirm current flow</button></form></section>'+(selected?'<section><h2>Current impact assessment</h2>'+impactText(selected.impact)+'<button id=impactCurrent>Review current impact</button> <button id=supplierCase>Review supplier</button> <button id=retentionCase>Review retention</button></section><section><h2>Test a proposed change</h2><p>Edit one or more values. The saved baseline stays unchanged.</p><form id=proposal><div class=pair><label>New records each month<input required name=volume type=number min=1 max=100000000 value=100></label><label>Forecast horizon in months<input required name=horizon type=number min=1 max=1200 value=12></label>'+inputs(v)+'</div><button class=primary>Compare scenarios</button></form><div id=outcome></div></section>':'')+scenarioLog(w,true)
 if(all.length){
 const trace=()=>{const q=el('#trace').value.toLowerCase().trim();const ids=all.flatMap(({r,f},i)=>[r.activity,...f.v].some(s=>s.toLowerCase().includes(q))?[i]:[]);focusPath(ids);if(!ids.length)el('#paths').textContent='No matching flows.'}
 el('#trace').oninput=trace;trace()
 }
 impactButtons(w,selected,n)
 let proof=selected?.proof
 const paint=()=>{el('#proof').innerHTML=proof?'<div class=flow><b>'+safe(proof.name)+'</b><p>Review each suggestion. Empty fields need your input.</p>'+proof.fields.map((x,i)=>x.quote?'<p>'+fields[i]+' · page/block '+x.page+' · '+safe(x.quote)+'</p>':'').join('')+'</div>':''}
 paint()
 if(token)el('#prefill').onclick=async()=>{try{
 const {files,titles}=await tool('list')
 el('#sources').innerHTML=files.length?'<select id=sourceFile aria-label="Evidence">'+files.map(f=>'<option value="'+safe(f)+'">'+optionTitle(f,titles)+'</option>').join('')+'</select><button id=extract>Extract draft with AI</button><p>Uses up to 8,700 characters prioritised by activity. Check source coverage before confirming.</p>':'<button onclick="panel(&quot;list&quot;)">Upload your first document</button>'
 if(fromFile&&el('#sourceFile'))el('#sourceFile').value=fromFile
 if(files.length)el('#extract').onclick=async e=>{e.target.disabled=true
 try{const baseline=el('#baseline');let file=el('#sourceFile').value,x=await tool('draft',{file,activity:w.activity});if(el('#baseline')!==baseline||el('#sourceFile').value!==file)return
 proof={file,name:x.name,fields:x.fields};x.fields.forEach((f,i)=>el('#baseline').elements['f'+i].value=f.value);paint();if(x.warning)alert(x.warning)
 }catch(err){alert('Your file is in My evidence. Draft unavailable. '+err.message)}finally{e.target.disabled=false}}
 if(fromFile&&el('#extract')){fromFile='';el('#extract').click()}
 }catch(err){alert(err.message)}}
 if(fromFile&&token)el('#prefill').click()
 const read=e=>{e.preventDefault();let d=new FormData(e.target);return fields.map((_,i)=>d.get('f'+i).trim())}
 el('#baseline').onsubmit=async e=>{
 const next=read(e);if(selected?.impact&&!sameFlow(v,next)&&!confirm('Changing this flow resets the current impact assessment. Export the report first if needed. Continue?'))return;if(next.some(x=>!x))return alert("Complete all six fields first.");w.flows=list;list[n]={id:selected?.id||id32(),v:next,proof,impact:sameFlow(v,next)?selected?.impact:undefined,when:new Date().toISOString()};w.flow=list[0].v
 if(await persist())twin(n)}
 if(selected)el('#proposal').oninput=()=>el('#outcome').replaceChildren()
 if(selected)el('#proposal').onsubmit=e=>{
 const next=read(e),changes=assessDelta(v,next),linked=all.filter(x=>x.f.v[2]===v[2]&&x.f!==selected)
 if(next.some(x=>!x))return alert('Complete all six fields.')
 const model=forecast(v,next,+e.target.elements.volume.value,+e.target.elements.horizon.value,linked.length)
 let out=el('#outcome')
 out.innerHTML=changes.length?'<h2>Impact review</h2>'+projection(model)+changes.map(([i,t])=>'<div class=flow><b>'+fields[i]+' · '+safe(v[i])+' → '+safe(next[i])+'</b><p>'+safe(t)+'</p></div>').join('')+'<p>Other flows using '+safe(v[2])+': '+(linked.map(x=>safe(x.r.activity)).join(', ')||'none')+'</p><p>Alternative: keep the existing system, limit inputs and require human approval before any automated decision.</p><button id=plan>Save comparison and create follow-ups</button>':'<p>Nothing changed.</p>'
 if(changes.length)el('#plan').onclick=async()=>{el("#plan").disabled=true;let s={id:id32(),flowId:selected.id,forecast:model,before:v,after:next,when:new Date().toISOString(),changes}
 ;(w.scenarios??=[]).push(s);for(let [i,t] of changes)addTask(w,'Change review',fields[i]+' · '+t,s.id)
 if(await persist())operations()}
 }
}
function scenarioLog(w,edit=false){return (w.scenarios||[]).slice().reverse().map((s,j)=>'<section><small>Scenario · '+safe(s.when.slice(0,10))+'</small>'+s.changes.map(([i,t])=>'<p><b>'+safe(fields[i])+'</b> '+safe(s.before[i])+' → '+safe(s.after[i])+' · '+safe(t)+'</p>').join('')+projection(s.forecast)+impactText(s.impact)+(edit?'<button data-impact="'+(w.scenarios.length-1-j)+'">Assess this proposal</button>':'')+'</section>').join('')}

const categories=['Individual request','Incident','Supplier review','Retention review','Change review','Policy review']
const guidance=['Confirm identity, scope and applicable response date. Record the outcome.','Contain exposure, preserve the timeline and escalate to your privacy lead immediately. Review reporting duties separately.','Check the agreement, processing location and safeguards before approval.','Check the trigger, exceptions and legal holds. Record how disposal was confirmed.','Document the risks, alternatives and approval decision.','Confirm the policy owner, version, approval and next review.']
function addTask(w,type,title,source='',owner='',due=''){
 const t={id:id32(),type,title,source,owner,due,state:'Open',created:new Date().toISOString(),log:[]}
 ;(w.tasks??=[]).push(t);return t
}
function dueState(t){return t.state==='Closed'?'Closed':!t.due?'Set a date':t.due<new Date(Date.now()+7200000).toISOString().slice(0,10)?'Overdue':t.state}
function workList(w){return orgRows(w).flatMap(r=>(r.tasks||[]).map(t=>({r,t}))).sort((a,b)=>(a.t.due||'9999').localeCompare(b.t.due||'9999'))}
function operations(active='Open cases',seed=null){
 const w=reviews[current];if(!w)return show(4);activate('opsNav')
 const rows=workList(w)
 el('article').innerHTML='<small>'+safe(w.name)+' · All activities</small><h1>Privacy operations</h1><p>Manage requests, incidents and reviews here. Dates are internal targets. See reminders in DPO desk. No messages or filings are sent.</p><section><h2>New case · '+safe(w.activity)+'</h2><form id=caseform><label>Category<select name=type>'+categories.map(x=>'<option>'+x+'</option>').join('')+'</select></label><p id=hint></p><label>Case reference and summary<input name=title required maxlength=200 placeholder="Use an alias, without personal details"></label><div class=pair><label>Responsible role<input name=owner required maxlength=60></label><label>Internal target<input type=date required name=due></label></div><div id=caseFields></div><button class=primary>Open case</button></form></section><div class=row><h2>Case register</h2><select id=filter aria-label="Filter cases"><option>Open cases</option><option>Overdue</option><option>Closed</option><option>All</option></select></div><div id=register></div>'
 const form=el('#caseform')
 form.elements.type.onchange=()=>{el('#hint').textContent=guidance[form.elements.type.selectedIndex];el('#caseFields').innerHTML=caseFields(form.elements.type.value);bindTiming(form,form.elements.type.value)}
 if(seed)form.elements.type.value=seed.type
 form.elements.type.onchange()
 if(seed){
 const v=seed.f.v
 form.elements.namedItem('title').value=seed.type+' · '+v[2]
 const detail=seed.type==='Supplier review'?{supplier:v[2],country:v[3]}:{asset:v[1]+' · '+v[2],months:v[4]}
 for(const [k,val] of Object.entries(detail))form.elements[k].value=val
 }
 form.onsubmit=async e=>{e.preventDefault();const d=new FormData(form);if(!d.get('title').trim()||!d.get('owner').trim())return alert('Enter a case summary and responsible role.');const task=addTask(w,d.get('type'),d.get('title'),seed?.f.id||'',d.get('owner'),d.get('due'));task.details=collect(detailSpec[task.type],form);if(await persist())operations()}
 const paint=()=>{
 let filter=el('#filter').value
 el('#register').innerHTML=rows.map(({r,t},i)=>{
 if(filter==='Open cases'?t.state==='Closed':filter!=='All'&&filter!==dueState(t))return ''
 return '<section><small>'+safe(r.activity)+' · '+safe(t.type)+'</small><h2>'+safe(t.title)+'</h2>'+tag(safe(dueState(t)))+(t.source&&(r.scenarios||[]).some(s=>s.id===t.source)?'<button type=button class=sourceImpact data-row="'+i+'">Assess proposal</button>':'')+'<p>'+safe(guidance[categories.indexOf(t.type)])+'</p><form class=editTask data-i="'+i+'"><div class=pair><label>Responsible role<input required maxlength=60 name=owner value="'+safe(t.owner)+'"></label><label>Target<input required type=date name=due value="'+safe(t.due)+'"></label></div><label>Status<select name=state>'+['Open','In review','Closed'].map(x=>'<option '+(t.state===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'+caseFields(t.type,t.details)+'<label>Update or closure evidence<input name=note maxlength=220 required></label><button>Record update</button></form>'+t.log.map(x=>'<p>'+safe(x)+'</p>').join('')+'</section>'
 }).join('')||'<section>No matching cases.</section>'
 document.querySelectorAll('.sourceImpact').forEach(btn=>btn.onclick=()=>{
 const {r,t}=rows[+btn.dataset.row],s=r.scenarios.find(x=>x.id===t.source)
 impactEditor(r,s,s.after,()=>operations(filter))
 })
 document.querySelectorAll('.editTask').forEach(f=>{bindTiming(f,rows[f.dataset.i].t.type);f.onsubmit=async e=>{e.preventDefault();let d=new FormData(f),t=rows[f.dataset.i].t
 if(!d.get('owner').trim())return alert('Enter a responsible role.');if(!d.get('note').trim())return alert('Record a review note first.')
 const detail=collect(detailSpec[t.type]||[],f)
 if(d.get('state')==='Closed'){const issue=caseProblem(t.type,detail);if(issue)return alert(issue)}
 t.details=detail
 for(let k of ['owner','due','state'])t[k]=d.get(k)
 t.log.push(new Date(Date.now()+7200000).toISOString().slice(0,10)+' · '+t.state+' · '+t.owner+' · '+d.get('note').trim())
 if(await persist())operations(filter)}})
 }
 el('#filter').value=active;el('#filter').onchange=paint;paint()
}
function summaryPanel(w){
 const rows=workList(w).filter(x=>x.t.state!=='Closed'),late=rows.filter(x=>dueState(x.t)==='Overdue')
 return '<div class=grid><button class=card onclick="twin()">Organisation map<div class=num>'+routes(w).length+'</div>Trace flows →</button><button class=card onclick="operations()">Open cases<div class=num>'+rows.length+'</div>'+late.length+' overdue →</button><button class=card onclick="twin()">Activity scenarios<div class=num>'+(w.scenarios||[]).length+'</div>Test changes →</button></div>'+(rows.length?'<div class=flow>Next case · '+safe(rows[0].t.title)+' · '+safe(rows[0].t.due||'Set a date')+'</div>':'')
}
function appendices(w){
 return '<h2>Processing register</h2>'+flows(w).map(f=>'<section>'+fields.map((k,i)=>'<p><b>'+k+'</b> '+safe(f.v[i])+'</p>').join('')+'<small>Source · '+safe(f.proof?.name||'Manual')+'</small>'+impactText(f.impact)+'</section>').join('')+scenarioLog(w)+'<h2>Activity cases</h2>'+(w.tasks||[]).map(t=>'<section><small>'+safe(t.type)+' · '+safe(dueState(t))+'</small><h3>'+safe(t.title)+'</h3>'+safe(t.owner)+' · '+safe(t.due)+(detailSpec[t.type]||[]).filter(([k])=>t.details?.[k]).map(([k,l])=>'<p>'+safe(l)+' · '+safe(t.details[k])+'</p>').join('')+'<p>'+safe(t.log.at(-1))+'</p></section>').join('')
}


// Phase 3. Projections are conditional on a stable monthly intake.
const todayCAT=()=>new Date(Date.now()+7200000).toISOString().slice(0,10)
const sameFlow=(a,b)=>Array.isArray(a)&&a.length===6&&a.every((x,i)=>x===b[i])
function forecast(v,next,volume,horizon,shared){
 const retained=(months)=>volume*Math.min(horizon,Number(months))
 const before=retained(v[4]),after=retained(next[4])
 return {before,after,delta:after-before,automated:next[5]==='yes'?volume*horizon:0,volume,horizon,shared}
}
function projection(p){
 if(!p)return ''
 const fmt=x=>Number(x).toLocaleString('en-GB')
 return '<div class=metricBox><small>Projected records at month '+fmt(p.horizon)+'</small><h2>'+fmt(p.before)+' → '+fmt(p.after)+' retained</h2><b>'+(p.delta>0?'+':'')+fmt(p.delta)+' records · '+fmt(p.automated)+' proposed automated decisions</b><p>Assumes '+fmt(p.volume)+' new records per month, one decision per record if enabled, expiry on schedule and no existing backlog or holds. '+fmt(p.shared)+' other flows use the original system. Review those separately.</p></div>'
}
const impactSpec=[
 ['purpose','Purpose and expected benefit'],['necessity','Why this data is needed and less intrusive alternatives'],['harm','People at risk and possible harm'],['likelihood','Likelihood',['1','2','3','4','5']],['severity','Severity',['1','2','3','4','5']],['controls','Safeguards and test evidence'],['remaining','Residual likelihood',['1','2','3','4','5']],['effect','Residual severity',['1','2','3','4','5']],['lead','Responsible role'],['review','Next review','date'],['decision','Internal decision',['Draft','Mitigate','Escalate','Accept','Reject']]]
const aiSpec=[['model','AI provider, model and version'],['inputs','Input sources and permitted use'],['bias','Fairness tests and observed limitations'],['human','Human oversight and challenge route'],['monitor','Monitoring and stop conditions']]
function controls(spec,values={}){
 return spec.map(([k,label,kind])=>{
 const v=values[k]??''
 const input=Array.isArray(kind)?'<select name="'+k+'"><option value="">Choose…</option>'+kind.map(x=>'<option '+(v===x?'selected':'')+'>'+safe(x)+'</option>').join('')+'</select>':'<input name="'+k+'" maxlength=320 type="'+(kind||'text')+'" value="'+safe(v)+'">'
 return '<label>'+safe(label)+input+'</label>'
 }).join('')
}
const collect=(spec,form)=>Object.fromEntries(spec.map(([k])=>[k,form.elements[k].value.trim()]))
function risk(x,a,b){return x[a]&&x[b]?Number(x[a])*Number(x[b]):null}
function rating(x){
 const a=risk(x,'likelihood','severity'),b=risk(x,'remaining','effect')
 return 'Initial '+(a??'pending')+' → residual '+(b??'pending')+' / 25'+(b>=15?' · Escalate before proceeding':'')
}
function impactText(x){
 if(!x)return '<p>Impact assessment pending</p>'
 return '<h3>'+safe(x.decision)+' · '+safe(rating(x))+'</h3>'+impactSpec.concat(aiSpec).filter(([k,,kind])=>x[k]&&(!Array.isArray(kind))).map(([k,label])=>'<p><b>'+label+'</b> · '+safe(x[k])+'</p>').join('')
}
function impactEditor(w,obj,v,back){
 const spec=impactSpec.concat(v[5]==='yes'?aiSpec:[])
 const prior=obj.impact||{decision:'Draft'}
 el('article').innerHTML='<small>'+safe(w.name)+' / '+safe(w.activity)+'</small><h1>Privacy impact assessment</h1><section><h2>'+safe(v[2])+' · '+(obj.after?'Proposed':'Current')+' flow</h2><p>'+v.map(safe).join(' · ')+'</p>'+projection(obj.forecast)+'<p>Use fictional details. Rate likelihood and severity from 1 (lowest) to 5 (highest). Multiply them for each score. A residual score of 15 or more requires escalation under this internal model.</p></section><form id=impact><section><h2>Risks and safeguards</h2><div class=pair>'+controls(impactSpec,prior)+'</div><div id=rating class=metricBox></div></section>'+(v[5]==='yes'?'<section><h2>AI governance</h2><p>Check automated decision rights, training data and human review. Escalate child-related processing separately.</p>'+controls(aiSpec,prior)+'</section>':'')+'<button class=primary>Save assessment</button> <button type=button id=back>Cancel</button></form>'
 window.scrollTo(0,0)
 const form=el('#impact');el('#back').onclick=back
 form.oninput=()=>el('#rating').textContent=rating(collect(spec,form));form.oninput()
 form.onsubmit=async e=>{
 e.preventDefault();const x=collect(spec,form)
 if(!x.decision)return alert('Choose a decision or Draft.')
 if(x.decision!=='Draft'&&Object.values(x).some(v=>!v))return alert('Complete all fields for a decision or save as Draft.')
 if(x.decision==='Accept'&&(risk(x,'remaining','effect')>=15||x.review<=todayCAT()||(v[5]==='yes'&&/child|minor|pupil/i.test(v[0]))))return alert('Acceptance unavailable. Check the future review date, residual risk and child-related automation.')
 obj.impact={...x,updated:todayCAT()}
 if(!w.flows&&!obj.after)w.flows=[obj]
 if(await persist())back()
 }
}
function impactButtons(w,selected,n){
 if(selected){
 el('#supplierCase').onclick=()=>operations('Open cases',{type:'Supplier review',f:selected})
 el('#retentionCase').onclick=()=>operations('Open cases',{type:'Retention review',f:selected})
 }
 if(selected)el('#impactCurrent').onclick=()=>impactEditor(w,selected,selected.v,()=>twin(n))
 document.querySelectorAll('[data-impact]').forEach(btn=>btn.onclick=()=>{
 const item=w.scenarios[Number(btn.dataset.impact)]
 impactEditor(w,item,item.after,()=>twin(n))
 })
}
const detailSpec={
 'Incident':[['aware','Awareness time (Harare)','datetime-local'],['scope','Data affected and approximate scale'],['contain','Containment and investigation'],['level','High risk to people?',['Pending','Yes','No']],['filing','Authority notification time (Harare)','datetime-local'],['notify','DP3 and affected-person notification record or rationale'],['report','Investigation outcome and report reference']],
 'Individual request':[['received','Date received','date'],['right','Request',['Access','Correction','Deletion','Objection','Other']],['identity','Identity check',['Pending','Verified','Unable to verify']],['scope','Systems searched and exceptions'],['outcome','Response or refusal rationale'],['sent','Response date','date']],
 'Supplier review':[['supplier','Supplier and service'],['country','Processing locations'],['contract','Written terms',['Pending','Confirmed','Missing']],['controls','Security and subprocessor checks'],['transfer','Transfer safeguards or non-applicability'],['verdict','Outcome',['Assessing','Approved','Conditional','Rejected']]],
 'Retention review':[['asset','Record category and system'],['trigger','Retention trigger date','date'],['months','Approved months','number'],['hold','Legal hold',['Pending','Yes','No']],['method','Disposal method and copy checks'],['proof','Disposal confirmation or exception reference']],
 'Change review':[['result','Decision and supporting assessment']],
 'Policy review':[['version','Policy and version'],['approver','Approving role'],['review','Next review','date']]
}
function expiry(date,months){
 if(!date||months===''||months==null||!Number.isInteger(+months)||+months<0||+months>1200)return ''
 let d=new Date(date+'T00:00:00Z');if(!Number.isFinite(+d))return ''
 const day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+(+months)+1);d.setUTCDate(0);d.setUTCDate(Math.min(day,d.getUTCDate()))
 return d.toISOString().slice(0,10)
}
function milestones(type,d){
 const list=[]
 if(type==='Incident'){
 const add=(base,hours,label)=>{if(base&&Number.isFinite(Date.parse(base+'Z')))list.push([new Date(Date.parse(base+'Z')+hours*3600000).toISOString().slice(0,16),label])}
 if(!d.filing)add(d.aware,24,'Check DP3 filing')
 if(d.level!=='No'&&!d.notify)add(d.aware,72,'Check high-risk communication')
 if(!d.report)add(d.filing,504,'Investigation report')
 }
 if(type==='Retention review'&&expiry(d.trigger,d.months))list.push([expiry(d.trigger,d.months),d.hold==='No'?'Review disposal':'Pause disposal pending hold clearance'])
 return list
}
function timing(type,d){
 return (type==='Incident'?'<p>SI 155 §17 planning aid. Confirm actual triggers with the DPO. The 72-hour reminder uses awareness as a working assumption. Track any 14-day information request separately. No filing is sent.</p>':'')+milestones(type,d).map(([date,label])=>'<div class=metricBox>'+safe(label)+' · '+safe(date.replace('T',' '))+' CAT</div>').join('')
}
function caseProblem(type,d){
 if(type==='Change review')return ''
 if(type==='Retention review'&&(!expiry(d.trigger,d.months)||d.hold!=='No'))return 'Check the trigger, whole months and legal hold before closure.'
 if(type==='Supplier review'&&(d.verdict==='Assessing'||d.verdict!=='Rejected'&&d.contract!=='Confirmed'))return 'Complete the assessment and confirm terms before approval.'
 if(type==='Individual request'&&(d.identity==='Pending'||d.sent<d.received))return 'Check identity and response chronology.'
 if(type==='Incident'&&(d.level==='Pending'||d.filing&&d.filing<d.aware))return 'Complete risk triage and check notification chronology.'
 return (detailSpec[type]||[]).some(([k])=>k!=='filing'&&!d[k])?'Complete the case details before closure.':''
}
function caseFields(type,d={}){
 return '<div class=pair>'+controls(detailSpec[type]||[],d)+'</div><div class=timing>'+timing(type,d)+'</div>'
}
function bindTiming(form,type){
 form.oninput=()=>{form.querySelector('.timing').innerHTML=timing(type,collect(detailSpec[type]||[],form))}
}

function reminders(rows=reviews){
 const events=[]
 rows.forEach(r=>{
 const add=(due,label,kind,index,key)=>events.push({r,due:due||'',label,kind,index,key})
 ;(r.tasks||[]).forEach((t,i)=>{
 if(t.state==='Closed')return
 add(t.due,t.type+' · '+t.title,'case',i,'target')
 milestones(t.type,t.details||{}).forEach(([date,label])=>add(date,label+' · '+t.title,'case',i,label))
 })
 ;(r.a||[]).forEach((a,i)=>{if(issue(a)&&a.due)add(a.due,'Assessment action '+(i+1),'action',i,'action')})
 for(let [kind,list] of [['flow',flows(r)],['scenario',r.scenarios||[]]])list.forEach((f,i)=>{
 const v=f.after||f.v
 if(f.impact?.review||v[5]==='yes'&&!f.impact)add(f.impact?.review,'Impact review · '+v[2],kind,i,'impact')
 })
 })
 return events.sort((a,b)=>(a.due||'0000').localeCompare(b.due||'0000'))
}
function urgency(due){
 if(!due)return 'Needs a date'
 const now=new Date(Date.now()+7200000).toISOString().slice(0,16)
 if(due<now.slice(0,due.length))return 'Overdue'
 if(due.slice(0,10)===now.slice(0,10))return 'Today'
 return due.slice(0,10)<=new Date(Date.now()+7200000+7*86400000).toISOString().slice(0,10)?'Next 7 days':'Later'
}
function calendar(events){
 const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Hunhu//Reminders//EN']
 events.filter(x=>x.due).forEach(x=>{
 const timed=x.due.includes('T')
 const dt=timed?'DTSTART:'+new Date(x.due+':00+02:00').toISOString().replace(/[-:]/g,'').slice(0,15)+'Z':'DTSTART;VALUE=DATE:'+x.due.replaceAll('-','')
 lines.push('BEGIN:VEVENT','UID:'+id32()+'@hunhu','DTSTAMP:'+stamp,dt,'SUMMARY:Hunhu privacy review','BEGIN:VALARM','TRIGGER:-PT1H','ACTION:DISPLAY','DESCRIPTION:Open Hunhu to review your tasks','END:VALARM','END:VEVENT')
 })
 return lines.concat('END:VCALENDAR','').join('\r\n')
}
function desk(index=-1){
 if(!token)return login()
 activate('deskNav')
 const clients=reviews.filter((r,i)=>orgRows(r)[0]===r)
 let rows=index<0?reviews:orgRows(reviews[index])
 const items=reminders(rows)
 el('article').innerHTML='<small>Practitioner workspace · account owner</small><h1>DPO desk</h1><p>Manage your own client records. Shared reviews remain under Workspace access. Use fictional records only.</p><div class=row><label>Client<select id=client><option value="-1">All clients</option>'+clients.map(r=>'<option value="'+reviews.indexOf(r)+'" '+(index>=0&&rows.includes(r)?'selected':'')+'>'+safe(r.name)+' · '+safe(r.orgId?.slice(-5)||'local')+'</option>').join('')+'</select></label><button onclick="show(4)">Add client or activity</button></div><div class=grid>'+rows.map(r=>'<button class=card data-client="'+reviews.indexOf(r)+'"><small>'+safe(r.name)+'</small><h3>'+safe(r.activity)+'</h3>'+flows(r).length+' flows · '+(r.tasks||[]).filter(t=>t.state!=='Closed').length+' open cases</button>').join('')+'</div><section><h2>Notifications</h2><p>Harare time. Refreshes while open. Calendar files contain generic reminders only. Import once into your calendar. Changes do not sync.</p><div class=row><select id=urgency aria-label="Due window"><option>All</option><option>Overdue</option><option>Today</option><option>Next 7 days</option><option>Needs a date</option><option>Later</option></select><button id=ical>Download dated reminders</button></div><div id=inbox></div></section>'
 el('#client').onchange=e=>desk(+e.target.value)
 document.querySelectorAll('[data-client]').forEach(btn=>btn.onclick=()=>{current=+btn.dataset.client;step=0;show(0)})
 const box=el('#inbox')
 const visible=()=>items.filter(x=>el('#urgency').value==='All'||urgency(x.due)===el('#urgency').value)
 const paint=()=>{
 const list=visible()
 box.innerHTML=list.map((x,j)=>'<div class=item><small>'+safe(x.r.name)+' / '+safe(x.r.activity)+'</small><p><b>'+safe(x.label)+'</b></p>'+tag(urgency(x.due))+' '+safe(x.due.replace('T',' '))+' <button data-event="'+j+'">Open</button></div>').join('')||'<p>No reminders in this view.</p>'
 el('#ical').disabled=!list.some(x=>x.due)
 box.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
 const x=list[+btn.dataset.event];current=reviews.indexOf(x.r);step=0;show(0)
 if(x.kind==='action')return show(2)
 if(x.kind==='case'){operations();const pos=workList(x.r).findIndex(o=>o.t===x.r.tasks[x.index]);el('.editTask[data-i="'+pos+'"]')?.scrollIntoView();return}
 const f=x.kind==='flow'?flows(x.r)[x.index]:x.r.scenarios[x.index]
 impactEditor(x.r,f,f.after||f.v,()=>desk(index))
 })
 }
 el('#urgency').onchange=paint;paint()
 const timer=setInterval(()=>{if(!box.isConnected)clearInterval(timer);else if(!box.contains(document.activeElement))paint()},60000)
 el('#ical').onclick=()=>{const a=document.createElement('a');a.download='Hunhu-reminders.ics';a.href=URL.createObjectURL(new Blob([calendar(visible())],{type:'text/calendar'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
}

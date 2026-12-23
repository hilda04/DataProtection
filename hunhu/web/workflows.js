const id32=()=>crypto.randomUUID().replaceAll('-','')
const orgRows=w=>reviews.filter(r=>r===w||w.orgId&&w.orgId===r.orgId)
function flows(w){return w.flows||(w.flow?[{v:w.flow,id:'original'}]:[])}
function routes(w){return orgRows(w).flatMap(r=>flows(r).map((f,j)=>({r,f,j})))}

// A route represents a single destination. Explicit onward transfers stay in the same review.
const mapExample=['Patients','Name and mobile number','Booking system','Zimbabwe','12','no']
const mapIcons=[
 '<circle cx="9" cy="7" r="3"/><path d="M2 20v-2a7 5 0 0 1 14 0v2M16 4a3 3 0 0 1 0 6m2 3q4 1 4 6"/>',
 '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
 '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8m-4 0v-4"/>',
 '<path d="M12 22C10 19 4 13 4 9a8 8 0 1 1 16 0c0 4-6 10-8 13Z"/><circle cx="12" cy="9" r="3"/>']
function mapTab(){activate('mapNav');window.scrollTo(0,0)}
function mapShell(content){
 mapTab()
 el('article').innerHTML='<div class="journey">'+content+'</div>'
}
function monthsText(n){return n==='0'?'0 months':n+' month'+(+n===1?'':'s')}
function upstream(r,f){return f?.parentId?flows(r).find(x=>x.id===f.parentId):null}
function routeGraphic(v,origin){
 const labels=['Whose data','Information','System or supplier','Stored in']
 return '<div class=routeStrip>'+v.slice(0,4).map((value,i)=>'<div class=stop><svg width=22 height=22 viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">'+mapIcons[i]+'</svg><small>'+labels[i]+'</small><b>'+safe(value||'To confirm')+'</b>'+(i===2&&origin?'<span>From '+safe(origin.v[2])+'</span>':'')+'</div>').join('')+'</div>'
}
function routeCard(r,f,j,all){
 const origin=upstream(r,f),v=f.v,i=reviews.indexOf(r)
 const count=all.filter(x=>x.f.v[2]===v[2]).length
 const action=(mode,title,cls='')=>'<button class="'+cls+'" onclick="routeAction('+i+','+j+',&quot;'+mode+'&quot;)">'+title+'</button>'
 return '<section class=routeCard><div class=row><h2>'+safe(r.activity)+'</h2><small>'+safe(f.proof?.name||'Entered by hand')+'</small></div>'+
 (origin?'<p>Shared from <b>'+safe(origin.v[2])+'</b> in '+safe(origin.v[3])+' to <b>'+safe(v[2])+'</b> in '+safe(v[3])+'.</p>':'')+
 routeGraphic(v,origin)+'<div class=pills><span>Kept for '+safe(monthsText(v[4]))+'</span><span>'+(v[5]==='yes'?'AI makes decisions':'No AI decisions')+'</span><span>Impact review · '+safe(f.impact?.decision||'To do')+'</span>'+(count>1?'<button onclick="findSystem('+i+','+j+')">'+count+' routes use this system</button>':'')+'</div><div class=routeActions>'+action('view','View details','primary')+action('edit','Edit route')+action('compare','Test a change')+action('next','+ Add next destination')+'</div></section>'
}
function diagram(w,q='',activity=-1,mode='all'){
 const all=routes(w),term=q.toLowerCase().trim()
 const matches=all.filter(({r,f})=>(activity<0||reviews[activity]===r)&&
 (mode==='all'||mode==='ai'&&f.v[5]==='yes'||mode==='review'&&(!f.impact||f.impact.decision==='Draft')||mode==='shared'&&f.parentId)&&
 [r.activity,...f.v,upstream(r,f)?.v[2]||'',f.proof?.name||''].some(v=>String(v).toLowerCase().includes(term)))
 return '<p role=status>'+matches.length+' of '+all.length+' flow'+(all.length===1?'':'s')+' shown</p>'+ (matches.map(({r,f,j})=>routeCard(r,f,j,all)).join('')||'<section><h2>No routes match these filters</h2><button onclick="twin()">Clear filters</button></section>')
}
function findSystem(i,j){
 el('#trace').value=flows(reviews[i])[j].v[2];el('#activityFilter').value='-1';el('#kindFilter').value='all';el('#trace').oninput();el('#trace').focus()
}
function routeAction(i,j,mode){
 const r=reviews[i]
 if(!r||!orgRows(reviews[current]).includes(r))return
 current=i;step=0;show(0)
 if(mode==='next')return editRoute(null,'',flows(r)[j])
 if(mode==='edit')return editRoute(j)
 if(mode==='compare')return simulateRoute(j)
 routeDetails(j)
}
function twin(n,fromFile=''){
 const w=reviews[current]
 if(!w)return mapShell('<h1>Data map</h1><section><h2>Start with an activity</h2><p>Create a review for one process, such as registering patients. Then return here to map the information it uses.</p><button class=primary onclick="show(4)">Create a review</button></section>'+sampleMap(false))
 if(fromFile)return editRoute(null,fromFile)
 if(Number.isInteger(n)&&flows(w)[n])return routeDetails(n)
 const all=routes(w),rows=orgRows(w)
 mapShell('<small>'+safe(w.name)+' · Data map</small><div class=row><h1>Where does your data go?</h1></div><p class=intro>Follow personal information from the people it belongs to, through the systems that use it, to the countries where it is stored.</p>'+
 '<div class=startMap><div><small>Mapping activity</small><h2>'+safe(w.activity)+'</h2><p>Save one route for each system or supplier that receives data.</p></div><div class=routeActions><button class=go id=newRoute onclick="editRoute()">+ Add a route</button><button id=useFile onclick="editRoute(null,\'\',null,true)">Use a document</button></div></div>'+
 (all.length?'<div class=mapFilters><label>Find a route<input type=search id=trace placeholder="Search people, information, system or country"></label><label>Activity<select id=activityFilter><option value="-1">All activities</option>'+rows.map(r=>'<option value="'+reviews.indexOf(r)+'">'+safe(r.activity)+'</option>').join('')+'</select></label><label>Show<select id=kindFilter><option value=all>All routes</option><option value=ai>AI decisions</option><option value=review>Review pending</option><option value=shared>Onward transfers</option></select></label></div><div id=paths></div>':sampleMap(true))+
 '<details class=helpMap><summary>How do I map an activity?</summary><p>Start with one place that receives information. If that system sends some of it elsewhere, choose Add next destination. Use Edit route to correct current facts. Test a change lets you explore a proposal without altering the map.</p><p>Only saved routes appear here. Hunhu does not monitor your systems automatically. Use the review selector above to change the activity for new routes.</p></details>'+
 (w.scenarios?.length?'<details class=helpMap><summary>Saved comparisons for '+safe(w.activity)+' ('+w.scenarios.length+')</summary>'+scenarioLog(w,true)+'</details>':''))
 if(all.length){
 const paint=()=>el('#paths').innerHTML=diagram(w,el('#trace').value,+el('#activityFilter').value,el('#kindFilter').value)
 el('#trace').oninput=el('#activityFilter').onchange=el('#kindFilter').onchange=paint;paint()
 }
 impactButtons(w,null,undefined)
}
function sampleMap(use){
 return '<section class=routeCard><small>Example only · Nothing saved</small><h2>Booking an appointment</h2><p>A clinic collects a patient’s name and mobile number to book a visit. Its booking system stores those details in Zimbabwe for 12 months.</p>'+routeGraphic(mapExample)+(use?'<button id=example onclick="editRoute(null,\'\',null,false,true)">Try this example</button>':'')+'</section>'
}
const mapBack='<button class=mapBack onclick="twin()">← All routes</button>'
function routeDetails(n,notice=''){
 const w=reviews[current],list=flows(w),f=list[n];if(!f)return twin()
 const v=f.v,src=upstream(w,f),children=list.filter(x=>x.parentId===f.id)
 mapShell(mapBack+'<small>'+safe(w.name)+' / '+safe(w.activity)+'</small><h1>'+safe(v[2])+'</h1>'+(notice?'<p role=status class=metricBox>'+safe(notice)+'</p>':'')+
 '<section class=routeCard>'+routeGraphic(v,src)+'<p>Information about <b>'+safe(v[0])+'</b> is held in <b>'+safe(v[2])+'</b> for '+safe(monthsText(v[4]))+'. '+(v[5]==='yes'?'AI makes decisions in this process.':'No AI decisions are recorded.')+'</p>'+
 '<div class=routeActions><button class=primary id=testChange onclick="simulateRoute('+n+')">Test a change</button><button onclick="editRoute('+n+')">Edit route</button><button id=nextDestination onclick="routeAction('+current+','+n+',&quot;next&quot;)">+ Add next destination</button></div></section>'+
 (src||children.length?'<section><h2>Connected destinations</h2>'+[...(src?[src]:[]),...children].map(c=>'<button onclick="routeDetails('+list.indexOf(c)+')">'+(c===src?'From ':'To ')+safe(c.v[2])+' · '+safe(c.v[3])+'</button> ').join('')+'</section>':'')+
 '<section><h2>What needs checking?</h2><p>Check whether the data is necessary, the supplier is suitable and the retention period is justified.</p>'+impactText(f.impact)+'<div class=routeActions><button id=impactCurrent>Review current impact</button><button id=fullPIA>Start full PIA</button><button id=supplierCase>Review supplier</button><button id=retentionCase>Review retention</button></div></section>'+
 (f.proof?'<details class=helpMap><summary>Original evidence · '+safe(f.proof.name)+'</summary>'+quotes(f.proof)+'</details>':'')+
 scenarioLog(w,true,f.id)+'<details class=helpMap><summary>Remove this route</summary><p>'+(children.length?'Remove onward destinations first.':'This removes the current route and its impact assessment. Past comparisons, cases and uploaded files remain.')+'</p><button id=removeRoute '+(children.length?'disabled':'')+'>Remove route</button></details>')
 impactButtons(w,f,n)
 el('#removeRoute').onclick=async()=>{
 if(children.length||!confirm('Remove this route and its current assessment?'))return
 w.flows=list.filter(x=>x!==f)
 if(w.flows.length)w.flow=w.flows[0].v;else delete w.flow
 if(await persist())twin()
 }
}
function quotes(p){return (p.fields||[]).map((x,i)=>x.quote?'<p><b>'+safe(fields[i])+'</b> · page/block '+safe(x.page)+' · '+safe(x.quote)+'</p>':'').join('')}
function assessDelta(v,next){
 let changes=compareFlow(v,next)
 const add=(i,t)=>changes.push([i,t])
 if(next[5]==='yes'&&/child|pupil|patient|health|biometric/i.test(next.join(' '))&&changes.length)add(5,'Sensitive context with automation. Assess potential unfair exclusion, involve a human decision maker and document a challenge process.')
 if(v[2]!==next[2]&&v[3]!==next[3])add(2,'Supplier and location both change. Review downstream processors, access routes and deletion commitments together.')
 return changes
}

const routeLabels=['Whose information is this?','What information is used?','Which system or supplier receives it?','Where is it stored?','How many months is it kept?','Does AI make decisions about people?']
const routeHints=['Patients, employees or applicants','Names, phone numbers, test results','Booking system or payment provider','Country, e.g. Zimbabwe','For example, 12']
function routeField(i,v){
 const value=v[i]||''
 return '<label>'+routeLabels[i]+(i===5?'<select name=f5 required><option value="">Choose an answer</option><option value=yes '+(value==='yes'?'selected':'')+'>Yes</option><option value=no '+(value==='no'?'selected':'')+'>No</option></select>':'<input name=f'+i+' required maxlength=90 '+(i===4?'type=number min=0 max=1200 step=1':'pattern=".*\\S.*"')+' placeholder="'+routeHints[i]+'" value="'+safe(value)+'">')+'</label>'
}
const readRoute=form=>fields.map((_,i)=>form.elements['f'+i].value.trim())
function editRoute(n=null,file='',parent=null,choose=false,sample=false){
 const w=reviews[current],list=flows(w),f=list[n],src=parent||upstream(w,f)
 const values=f?.v||(sample?mapExample:src?[src.v[0],src.v[1],'','','','']:['','','','','',''])
 const pair=i=>'<div class=pair>'+routeField(i,values)+routeField(i+1,values)+'</div>'
 mapShell('<button class=mapBack id=cancelMap>← Cancel</button><small>'+safe(w.name)+' / '+safe(w.activity)+'</small><h1>'+(f?'Edit this route':src?'Add the next destination':'Add a data route')+'</h1><p class=intro>'+(src?'What does '+safe(src.v[2])+' send on? Keep only the information actually shared.':sample?'These fictional values are editable. They stay here until you save.':'Describe what happens today. Use fictional categories and leave out personal details.')+'</p>'+
 (!src?'<button id=prefill>Use a document</button><div id=sources role=status></div>':'')+'<div id=proof></div>'+
 '<form id=baseline><section><h2>1. People and information</h2>'+pair(0)+'</section><section><h2>2. Destination</h2>'+pair(2)+'</section><section><h2>3. Retention and decisions</h2>'+pair(4)+'<p>Use whole months. For two years enter 24. If the rule varies by group, save a separate route for each group.</p></section>'+
 '<div id=preview class=metricBox aria-live=polite></div><button class=primary>Save route</button></form>')
 const form=el('#baseline')
 let proof=f?.proof,dirty=false
 const preview=()=>{
 const x=readRoute(form),count=x.filter(Boolean).length
 el('#preview').innerHTML=count<6?'<b>'+count+' of 6 questions answered</b> · Complete the remaining fields to save.':'<b>Check before saving</b><p>'+safe(x[2])+' holds '+safe(x[1])+' for '+safe(x[0])+' in '+safe(x[3])+' for '+safe(monthsText(x[4]))+'. AI decisions · '+safe(x[5])+'.</p>'
 }
 const paint=()=>{el('#proof').innerHTML=proof?'<details open class=helpMap><summary>'+safe(proof.name)+'</summary><p>Check each suggestion against the original. Fill any gaps below.</p>'+quotes(proof)+'</details>':'';preview()}
 form.oninput=()=>{dirty=true;preview()}
 el('#cancelMap').onclick=()=>{if(!dirty||confirm('Discard unsaved changes?'))f?routeDetails(n):twin()}
 paint()
 if(!src){
 const box=el('#sources')
 const extract=async key=>{
 if(dirty&&!confirm('Replace your current answers with suggestions from this file?'))return
 box.textContent='Reading the document for this activity…'
 form.inert=true;el('#prefill').disabled=true
 try{
 const x=await tool('draft',{file:key,activity:w.activity})
 if(!form.isConnected)return
 proof={file:key,name:x.name,fields:x.fields}
 x.fields.forEach((field,i)=>form.elements['f'+i].value=field.value||'')
 dirty=true;paint();box.textContent=x.warning||'Draft ready. Verify the answers before saving.'
 }catch(err){box.textContent='Draft unavailable. '+err.message+' You can still enter the details below.'}
 finally{if(form.isConnected){form.inert=false;el('#prefill').disabled=false}}
 }
 el('#prefill').onclick=async()=>{
 box.textContent='Finding your evidence…'
 try{
 const {files,titles}=await tool('list')
 if(!form.isConnected)return
 box.innerHTML='<section><h2>Start from evidence</h2><p>Choose a fictional processing register or policy. AI reads up to 8,700 characters relevant to this activity. Review the suggestions before saving.</p>'+
 (files.length?'<label>Saved document<select id=sourceFile>'+files.map(k=>'<option value="'+safe(k)+'">'+optionTitle(k,titles)+'</option>').join('')+'</select></label><button id=extract>Draft this route</button><p>Or upload a different document.</p>':'')+
 '<label>Upload PDF, DOCX or TXT up to 3 MB<input id=file type=file accept=".pdf,.docx,.txt"></label><button id=upload>Upload and draft</button><p>Uploads are scanned and saved in My evidence even if you cancel this route.</p></section>'
 if(files.length)el('#extract').onclick=()=>extract(el('#sourceFile').value)
 el('#upload').onclick=()=>upload(extract)
 }catch(err){box.textContent=err.message}
 }
 if(file)extract(file);else if(choose)el('#prefill').click()
 }
 form.onsubmit=async e=>{
 e.preventDefault()
 const next=readRoute(form)
 if(next.some(x=>!x))return alert('Complete each question first.')
 if(list.some(x=>x!==f&&sameFlow(x.v,next)&&x.parentId===src?.id))return alert('That route is already saved for this activity.')
 if(f?.impact&&!sameFlow(f.v,next)&&!confirm('Changing this route resets its current impact assessment. Export the report first if needed. Continue?'))return
 const index=f?n:list.length
 const record={id:f?.id||id32(),v:next,proof,parentId:src?.id,impact:f&&sameFlow(f.v,next)?f.impact:undefined,when:new Date().toISOString()}
 w.flows=list.slice();w.flows[index]=record;w.flow=w.flows[0].v
 if(await persist())routeDetails(index,'Route saved. You can now add another destination or test a change.')
 }
}
function simulateRoute(n){
 const w=reviews[current],selected=flows(w)[n],v=selected.v,all=routes(w)
 mapShell('<button class=mapBack onclick="routeDetails('+n+')">← Back to route</button><small>'+safe(w.name)+' / '+safe(w.activity)+'</small><h1>What if this changed?</h1><p class=intro>Try a proposal here. Your saved route stays unchanged.</p>'+
 '<section class=routeCard><h2>Current route</h2>'+routeGraphic(v,upstream(w,selected))+'<p>Kept for '+safe(monthsText(v[4]))+' · AI decisions · '+safe(v[5])+'</p></section>'+
 '<section><h2>Proposed route</h2><p>Choose a starting point or edit the values below.</p><div class=routeActions><button id=extend>Keep for one more year</button><button id=toggleAI>'+(v[5]==='yes'?'Stop AI decisions':'Introduce AI decisions')+'</button><button id=moveCountry>Change country</button><button id=resetProposal>Reset</button></div>'+
 '<form id=proposal><div class=pair>'+fields.map((_,i)=>routeField(i,v)).join('')+'</div><h2>Estimate the effect</h2><p>Adjust the example figures to match your activity. The horizon is how far ahead you want to look.</p><div class=pair><label>New records each month<input required name=volume type=number min=1 max=100000000 value=100></label><label>Months to look ahead<input required name=horizon type=number min=1 max=1200 value="'+Math.min(1200,Math.max(12,+v[4]+12))+'"></label></div><button class=primary>Compare with current route</button></form><div id=outcome role=status></div></section>')
 const form=el('#proposal')
 const clear=()=>el('#outcome').replaceChildren()
 el('#extend').disabled=+v[4]>1188
 el('#extend').onclick=()=>{clear();form.elements.f4.value=Number(v[4])+12;form.elements.f4.focus()}
 el('#toggleAI').onclick=()=>{clear();form.elements.f5.value=v[5]==='yes'?'no':'yes';form.elements.f5.focus()}
 el('#moveCountry').onclick=()=>{form.elements.f3.select();form.elements.f3.focus()}
 el('#resetProposal').onclick=()=>{form.reset();clear()}
 form.oninput=clear
 form.onsubmit=e=>{
 e.preventDefault()
 const next=readRoute(form),changes=assessDelta(v,next),linked=all.filter(x=>x.f.v[2]===v[2]&&x.f.id!==selected.id)
 if(next.some(x=>!x))return alert('Complete each question first.')
 const model=forecast(v,next,+form.elements.volume.value,+form.elements.horizon.value,linked.length)
 const out=el('#outcome')
 out.innerHTML=changes.length?'<h2>What would change?</h2>'+projection(model)+changes.map(([i,t])=>'<div class=flow><b>'+safe(fields[i])+' · '+safe(v[i])+' → '+safe(next[i])+'</b><p>'+safe(t)+'</p></div>').join('')+'<p>Other activities using '+safe(v[2])+' · '+(linked.map(x=>safe(x.r.activity)).join(', ')||'none')+'</p><button id=plan class=primary>Save comparison and create '+changes.length+' follow-up'+(changes.length===1?'':'s')+'</button>':'<p>Nothing changed. Try a different country, retention period or AI setting.</p>'
 out.scrollIntoView({block:'nearest'})
 if(changes.length)el('#plan').onclick=async()=>{
 el('#plan').disabled=true
 const s={id:id32(),flowId:selected.id,forecast:model,before:v,after:next,when:new Date().toISOString(),changes}
 ;(w.scenarios??=[]).push(s);for(let [i,t] of changes)addTask(w,'Change review',fields[i]+' · '+t,s.id)
 if(await persist())operations()
 }
 }
}
function scenarioLog(w,edit=false,flowId=null){return (w.scenarios||[]).slice().reverse().map((s,j)=>flowId&&s.flowId!==flowId?'':'<section><small>Scenario · '+safe(s.when.slice(0,10))+'</small>'+s.changes.map(([i,t])=>'<p><b>'+safe(fields[i])+'</b> '+safe(s.before[i])+' → '+safe(s.after[i])+' · '+safe(t)+'</p>').join('')+projection(s.forecast)+impactText(s.impact)+(edit?'<button data-impact="'+(w.scenarios.length-1-j)+'">Assess this proposal</button> <button data-pia="'+(w.scenarios.length-1-j)+'">Start full PIA</button>':'')+'</section>').join('')}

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
 return '<div class=grid><button class=card onclick="twin()">Data map<div class=num>'+routes(w).length+'</div>Explore routes →</button><button class=card onclick="operations()">Open cases<div class=num>'+rows.length+'</div>'+late.length+' overdue →</button><button class=card onclick="twin()">Activity scenarios<div class=num>'+(w.scenarios||[]).length+'</div>View on map →</button></div>'+(rows.length?'<div class=flow>Next case · '+safe(rows[0].t.title)+' · '+safe(rows[0].t.due||'Set a date')+'</div>':'')
}
function appendices(w){
 return '<h2>Processing register</h2>'+flows(w).map(f=>'<section>'+(upstream(w,f)?'<p><b>Shared from</b> '+safe(upstream(w,f).v[2])+'</p>':'')+fields.map((k,i)=>'<p><b>'+k+'</b> '+safe(f.v[i])+'</p>').join('')+'<small>Source · '+safe(f.proof?.name||'Manual')+'</small>'+impactText(f.impact)+'</section>').join('')+scenarioLog(w)+'<h2>Activity cases</h2>'+(w.tasks||[]).map(t=>'<section><small>'+safe(t.type)+' · '+safe(dueState(t))+'</small><h3>'+safe(t.title)+'</h3>'+safe(t.owner)+' · '+safe(t.due)+(detailSpec[t.type]||[]).filter(([k])=>t.details?.[k]).map(([k,l])=>'<p>'+safe(l)+' · '+safe(t.details[k])+'</p>').join('')+'<p>'+safe(t.log.at(-1))+'</p></section>').join('')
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
 if(selected)el('#fullPIA').onclick=()=>PIA.start(w,selected)
 document.querySelectorAll('[data-pia]').forEach(b=>b.onclick=()=>PIA.start(w,w.scenarios[+b.dataset.pia]))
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

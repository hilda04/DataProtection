const id32=()=>crypto.randomUUID().replaceAll('-','')
const orgRows=w=>reviews.filter(r=>r===w||w.orgId&&w.orgId===r.orgId)
function flows(w){return w.flows||(w.flow?[{v:w.flow,id:'original'}]:[])}
function routes(w){return orgRows(w).flatMap(r=>flows(r).map((f,j)=>({r,f,j})))}
function openFlow(i,j){current=i;show(0);twin(j)}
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
 el('article').innerHTML='<small>'+safe(w.name)+' · '+all.length+' flows</small><h1>Organisation map</h1><section><p>Select a node to trace its connections. Lime highlights shared nodes. Names must match exactly.</p>'+diagram(w)+'</section><section><div class=row><h2>'+safe(w.activity)+' · '+(selected?'Flow '+(n+1):'New flow')+'</h2><button onclick="twin('+list.length+')">+ Add flow</button></div>'+(token?'<button id=prefill>Fill from uploaded evidence</button><div id=sources></div>':'')+'<div id=proof></div><form id=baseline><div class=pair>'+inputs(v)+'</div><button class=primary>Confirm current flow</button></form></section>'+(selected?'<section><h2>Test a proposed change</h2><p>Edit one or more values. The saved baseline stays unchanged.</p><form id=proposal><div class=pair>'+inputs(v)+'</div><button class=primary>Compare scenarios</button></form><div id=outcome></div></section>':'')+scenarioLog(w)
 if(all.length)focusPath(all.map((_,i)=>i))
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
 const next=read(e);if(next.some(x=>!x))return alert("Complete all six fields first.");w.flows=list;list[n]={id:selected?.id||id32(),v:next,proof,when:new Date().toISOString()};w.flow=list[0].v
 if(await persist())twin(n)}
 if(selected)el('#proposal').oninput=()=>el('#outcome').replaceChildren()
 if(selected)el('#proposal').onsubmit=e=>{
 const next=read(e),changes=assessDelta(v,next),linked=all.filter(x=>x.f.v[2]===v[2]&&x.f!==selected)
 let out=el('#outcome')
 out.innerHTML=changes.length?'<h2>Impact review</h2>'+changes.map(([i,t])=>'<div class=flow><b>'+fields[i]+' · '+safe(v[i])+' → '+safe(next[i])+'</b><p>'+safe(t)+'</p></div>').join('')+'<p>Other flows using '+safe(v[2])+': '+(linked.map(x=>safe(x.r.activity)).join(', ')||'none')+'</p><p>Alternative: keep the existing system, limit inputs and require human approval before any automated decision.</p><button id=plan>Save comparison and create follow-ups</button>':'<p>Nothing changed.</p>'
 if(changes.length)el('#plan').onclick=async()=>{el("#plan").disabled=true;let s={id:id32(),before:v,after:next,when:new Date().toISOString(),changes}
 ;(w.scenarios??=[]).push(s);for(let [i,t] of changes)addTask(w,'Change review',fields[i]+' · '+t,s.id)
 if(await persist())operations()}
 }
}
function scenarioLog(w){return (w.scenarios||[]).slice().reverse().map(s=>'<section><small>Scenario · '+safe(s.when.slice(0,10))+'</small>'+s.changes.map(([i,t])=>'<p><b>'+safe(fields[i])+'</b> '+safe(s.before[i])+' → '+safe(s.after[i])+' · '+safe(t)+'</p>').join('')+'</section>').join('')}

const categories=['Individual request','Incident','Supplier review','Retention review','Change review','Policy review']
const guidance=['Confirm identity, scope and applicable response date. Record the outcome.','Contain exposure, preserve the timeline and escalate to your privacy lead immediately. Review reporting duties separately.','Check the agreement, processing location and safeguards before approval.','Check the trigger, exceptions and legal holds. Record how disposal was confirmed.','Document the risks, alternatives and approval decision.','Confirm the policy owner, version, approval and next review.']
function addTask(w,type,title,source='',owner='',due=''){
 const t={id:id32(),type,title,source,owner,due,state:'Open',created:new Date().toISOString(),log:[]}
 ;(w.tasks??=[]).push(t);return t
}
function dueState(t){return t.state==='Closed'?'Closed':!t.due?'Set a date':t.due<new Date(Date.now()+7200000).toISOString().slice(0,10)?'Overdue':t.state}
function workList(w){return orgRows(w).flatMap(r=>(r.tasks||[]).map(t=>({r,t}))).sort((a,b)=>(a.t.due||'9999').localeCompare(b.t.due||'9999'))}
function operations(active='Open cases'){
 const w=reviews[current];if(!w)return show(4);activate('opsNav')
 const rows=workList(w)
 el('article').innerHTML='<small>'+safe(w.name)+' · All activities</small><h1>Privacy operations</h1><p>Manage requests, incidents and reviews here. Dates are internal targets. No notifications or filings are sent.</p><section><h2>New case · '+safe(w.activity)+'</h2><form id=caseform><label>Category<select name=type>'+categories.map(x=>'<option>'+x+'</option>').join('')+'</select></label><p id=hint></p><label>Case reference and summary<input name=title required maxlength=200 placeholder="Use an alias, without personal details"></label><div class=pair><label>Responsible role<input name=owner required maxlength=60></label><label>Internal target<input type=date required name=due></label></div><button class=primary>Open case</button></form></section><div class=row><h2>Case register</h2><select id=filter aria-label="Filter cases"><option>Open cases</option><option>Overdue</option><option>Closed</option><option>All</option></select></div><div id=register></div>'
 const form=el('#caseform')
 form.elements.type.onchange=()=>el('#hint').textContent=guidance[form.elements.type.selectedIndex]
 form.elements.type.onchange()
 form.onsubmit=async e=>{e.preventDefault();const d=new FormData(form);if(!d.get('title').trim()||!d.get('owner').trim())return alert('Enter a case summary and responsible role.');addTask(w,d.get('type'),d.get('title'),'',d.get('owner'),d.get('due'));if(await persist())operations()}
 const paint=()=>{
 let filter=el('#filter').value
 el('#register').innerHTML=rows.map(({r,t},i)=>{
 if(filter==='Open cases'?t.state==='Closed':filter!=='All'&&filter!==dueState(t))return ''
 return '<section><small>'+safe(r.activity)+' · '+safe(t.type)+'</small><h2>'+safe(t.title)+'</h2>'+tag(safe(dueState(t)))+'<p>'+safe(guidance[categories.indexOf(t.type)])+'</p><form class=editTask data-i="'+i+'"><div class=pair><label>Responsible role<input required maxlength=60 name=owner value="'+safe(t.owner)+'"></label><label>Target<input required type=date name=due value="'+safe(t.due)+'"></label></div><label>Status<select name=state>'+['Open','In review','Closed'].map(x=>'<option '+(t.state===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>Update or closure evidence<input name=note maxlength=220 required></label><button>Record update</button></form>'+t.log.map(x=>'<p>'+safe(x)+'</p>').join('')+'</section>'
 }).join('')||'<section>No matching cases.</section>'
 document.querySelectorAll('.editTask').forEach(f=>f.onsubmit=async e=>{e.preventDefault();let d=new FormData(f),t=rows[f.dataset.i].t
 if(!d.get('owner').trim())return alert('Enter a responsible role.');if(!d.get('note').trim())return alert('Record a review note first.')
 for(let k of ['owner','due','state'])t[k]=d.get(k)
 t.log.push(new Date(Date.now()+7200000).toISOString().slice(0,10)+' · '+t.state+' · '+t.owner+' · '+d.get('note').trim())
 if(await persist())operations(filter)})
 }
 el('#filter').value=active;el('#filter').onchange=paint;paint()
}
function summaryPanel(w){
 const rows=workList(w).filter(x=>x.t.state!=='Closed'),late=rows.filter(x=>dueState(x.t)==='Overdue')
 return '<div class=grid><button class=card onclick="twin()">Organisation map<div class=num>'+routes(w).length+'</div>Trace flows →</button><button class=card onclick="operations()">Open cases<div class=num>'+rows.length+'</div>'+late.length+' overdue →</button><button class=card onclick="twin()">Activity scenarios<div class=num>'+(w.scenarios||[]).length+'</div>Test changes →</button></div>'+(rows.length?'<div class=flow>Next case · '+safe(rows[0].t.title)+' · '+safe(rows[0].t.due||'Set a date')+'</div>':'')
}
function appendices(w){
 return '<h2>Processing register</h2>'+flows(w).map(f=>'<section>'+fields.map((k,i)=>'<p><b>'+k+'</b> '+safe(f.v[i])+'</p>').join('')+'<small>Source · '+safe(f.proof?.name||'Manual')+'</small></section>').join('')+scenarioLog(w)+'<h2>Activity cases</h2>'+(w.tasks||[]).map(t=>'<section><small>'+safe(t.type)+' · '+safe(dueState(t))+'</small><h3>'+safe(t.title)+'</h3>'+safe(t.owner)+' · '+safe(t.due)+'<p>'+safe(t.log.at(-1))+'</p></section>').join('')
}


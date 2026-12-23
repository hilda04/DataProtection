window.Engine=(()=>{
const e=s=>safe(s),clone=structuredClone
let box,org,client,records=[],me='',owner='',actions=[],dirty=false,updates=[],page='',busy=false
const by=id=>records.find(r=>r.id===id),all=k=>records.filter(r=>r.kind===k),short=r=>r.kind.slice(0,3).toUpperCase()+'-'+r.id.slice(0,8)
const opts=k=>all(k).map(r=>[r.id,r.data.name])
const api=(op,params={})=>tool('eng'+op,{client:org,...params})
function leave(){if(!busy&&(!dirty||!box?.isConnected||confirm('Leave this page and discard unsaved edits?'))){dirty=false;return true}return false}
document.addEventListener('click',ev=>{if(box?.isConnected&&ev.target.closest('nav button,header button')&&!leave()){ev.preventDefault();ev.stopImmediatePropagation()}},true)
window.addEventListener('beforeunload',ev=>{if(dirty&&box?.isConnected){ev.preventDefault();ev.returnValue=''}})
function btn(label,fn,cls=''){return '<button type=button class="'+cls+'" data-do="'+(actions.push(fn)-1)+'">'+e(label)+'</button>'}
function field(d,k,label,type='text',cb){
 let val=d[k]??'',id=updates.push(a=>{d[k]=a.type==='checkbox'?a.checked:a.multiple?[...a.selectedOptions].map(o=>o.value):a.value;dirty=true;if(cb)cb(a);if(cb?.name==='paint')dirty=false})-1
 let attr=' data-in="'+id+'" aria-label="'+e(label)+'"'
 let control=Array.isArray(type)?'<select'+attr+(Array.isArray(val)?' multiple size="4"':'')+'>'+(!Array.isArray(val)?'<option value="">Choose…</option>':'')+type.map(x=>{let [v,l]=Array.isArray(x)?x:[x,x];return '<option value="'+e(v)+'" '+((Array.isArray(val)?val.includes(v):val===v)?'selected':'')+'>'+e(l)+'</option>'}).join('')+'</select>':type==='area'?'<textarea rows=3'+attr+'>'+e(val)+'</textarea>':'<input type="'+type+'"'+attr+(type==='checkbox'?(val?' checked':''):' value="'+e(val)+'"')+'>'
 return '<label>'+e(label)+control+'</label>'
}
const grid=s=>'<div class="enGrid">'+s+'</div>',sec=(t,h)=>'<section><h2>'+e(t)+'</h2>'+h+'</section>'
const inputs=(d,fields)=>fields.map(x=>field(d,...x)).join('')
function render(title,fn,keep=false){
 box.classList.remove('externalReview');const y=scrollY;actions=[];updates=[]
 box.innerHTML='<small>'+e(client)+' · '+e(page)+'</small><h1>'+e(title)+'</h1><div class=enMsg role=status></div>'+fn()
 window.scrollTo(0,keep?y:0)
}
function msg(text){let a=box.querySelector('.enMsg');if(a){a.textContent=text;a.scrollIntoView({block:'nearest'})}}
async function run(fn){
 if(busy)return
 let b=box
 try{busy=true;b.inert=true;await fn()}catch(err){msg(err.message)}finally{b.inert=false;busy=false}
}
async function open(dest){
 if(!leave())return
 if(!reviews[current]?.orgId){show(4);el('article').insertAdjacentHTML('afterbegin','<p class=metricBox>Create or select a client activity to use the shared registers and templates.</p>');return}
 org=reviews[current].orgId;client=reviews[current].name;page=dest
 activate('eng'+dest);el('article').innerHTML='<div id=en>Loading client records…</div>';box=el('#en')
 box.onclick=ev=>{let a=ev.target.closest('[data-do]');if(a)run(actions[a.dataset.do])}
 box.oninput=ev=>{let i=ev.target.dataset.in;if(i!=null)updates[i](ev.target)}
 await run(async()=>{
 try{let x=await api('List');records=x.records;me=x.me;owner=x.owner
 if(dest==='Builder')builder();else if(dest==='My'||dest==='Completed')list(dest);else register(dest)
 }catch(err){render('Could not open this workspace',()=>'<p>'+e(err.message)+'</p>'+btn('Try again',()=>setTimeout(()=>open(dest),0)))}
 })
}
async function save(kind,d,r,state,extra={}){
 if(!d.name?.trim())throw Error('Give the record a name.')
 let out=await api('Save',{kind,id:r?.id,version:r?.v||0,data:d,state,...extra})
 records=[out,...records.filter(a=>a.id!==out.id)];dirty=false;return out
}
function download(name,object){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(object,null,2)],{type:'application/json'}));a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function history(r,back){
 let versions=(await api('History',{id:r.id})).rows.reverse()
 render('Version history',()=>btn('Back',back)+versions.map((x,i)=>{
 let old=versions[i+1]?.data||{},d=x.data
 let changes=[...new Set([...Object.keys(old),...Object.keys(d)])].filter(k=>JSON.stringify(old[k])!==JSON.stringify(d[k]))
 let delta=changes.includes('questions')?[...new Set([...old.questions||[],...d.questions||[]].map(q=>q.id))].map(id=>{let a=old.questions?.find(q=>q.id===id),b=d.questions?.find(q=>q.id===id);return JSON.stringify(a)===JSON.stringify(b)?'':(a?b?'Edited':'Removed':'Added')+' · '+(b||a).label}).filter(Boolean):[]
 let status=x.state==='Published'&&x.number<r.number?'Superseded':x.state
 return sec('Save '+x.v+' · '+status,'<p>'+e(x.updated+' · '+x.actor)+'</p><p>'+e(changes.join(', ')||'Decision or status change')+'</p><p>'+e(delta.join(' • '))+'</p>'+btn('Download snapshot',()=>download(short(x)+'-'+x.v,x))+(x.kind==='Assessment'?btn('View version',()=>report(x,true,()=>history(r,back))):''))
 }).join(''))
}
function linkFields(d,id){
 let choices=records.filter(x=>x.id!==id).map(x=>[x.id,x.kind+' · '+x.data.name+' · '+short(x)])
 d.links??=[]
 return '<details '+(d.links.length?'open':'')+'><summary>Linked records ('+d.links.length+')</summary><p>Select one or more. Use Ctrl or Command to keep earlier selections.</p>'+field(d,'links','Systems, processes, projects, controls and other records',choices)+'</details>'
}
function linked(r){
 return records.filter(x=>x.id!==r.id&&(r.links?.includes(x.id)||x.links?.includes(r.id)))
}
function visit(r){if(r.kind==='Assessment')return r.state==='Draft'||r.state==='In progress'?fill(r):report(r);if(r.kind==='Template')return builder();editor(r.kind,r)}
function links(r){return linked(r).map(x=>btn(x.kind+' · '+x.data.name,()=>visit(x))).join('')}
const catalog=['Unit','Person','Process','Project','System','Activity','Vendor','Framework','Obligation','Finding','Recommendation']
const effectiveness=['Effective','Partial','Ineffective','Untested']
const scale=['1','2','3','4','5']
function schema(k){
 const base=[['name','Name or short title'],['description','Description','area'],['owner','Responsible owner'],['category','Category or role'],['review','Review date','date']]
 return base.concat(({
 Risk:[['cause','Cause'],['event','Event'],['impact','Consequence'],['taxonomy','Taxonomy'],['department','Department'],['p','Inherent likelihood',scale],['i','Inherent impact',scale],['rp','Residual likelihood',scale],['ri','Residual impact',scale],['appetite','Acceptance threshold (0 to 25)','number'],['controls','Existing controls','area'],['effect','Effectiveness',effectiveness],['strategy','Treatment',['Reduce','Avoid','Accept','Transfer']]],
 Control:[['objective','Control objective'],['type','Control type',['Preventive','Detective','Corrective']],['frequency','Frequency'],['design','Design effectiveness',effectiveness],['operating','Operating effectiveness',effectiveness]],
 Evidence:[['docVersion','Document version'],['source','Source or page reference'],['valid','Valid from','date'],['expiry','Expiry','date']],
 Action:[['source','Source reference'],['recommendation','Remediation','area'],['priority','Priority',['Urgent','High','Normal','Low']],['due','Target date','date'],['progress','Progress %','number'],['verifier','Verifier'],['closed','Closure date','date']],
 Person:[['email','Account email','email']]
 })[k]||[])
}
const titles={Risk:'Enterprise risk register',Control:'Controls library',Action:'Action tracker',Evidence:'Evidence library',Directory:'Organisation directory'}
function ratings(d){
 let n=d.rp*d.ri
 return 'Inherent '+(d.p*d.i||'unrated')+' · Residual '+(n||'unrated')+(n&&d.appetite!==''&&d.appetite!=null?(n>+d.appetite?' · Above appetite':' · Within appetite'):'')
}
function late(r){return r.kind==='Action'&&r.state!=='Closed'&&r.data.due&&urgency(r.data.due)==='Overdue'}
function register(k){
 const filter={query:'',sort:'Latest',status:'',mine:false}
 const get=()=>records.filter(r=>(k==='Directory'?catalog.includes(r.kind):r.kind===k)&&(!filter.mine||[me,...all('Person').filter(x=>x.data.email===me).map(x=>x.data.name)].includes(r.data.owner))&&(!filter.status||r.state===filter.status||filter.status==='Overdue'&&late(r))&&JSON.stringify([r.data,short(r),r.kind]).toLowerCase().includes(filter.query.toLowerCase())).sort((a,b)=>filter.sort==='Name'?a.data.name.localeCompare(b.data.name):filter.sort==='Deadline'?(a.data.due||a.data.review||'9999').localeCompare(b.data.due||b.data.review||'9999'):b.updated.localeCompare(a.updated))
 const paint=()=>{
 box.querySelector('#rows').innerHTML=get().map(r=>sec(short(r)+' · '+r.data.name,'<p>'+e(r.kind+' · '+r.state+' · '+(r.data.owner||'Unassigned')+' · '+(r.data.due||r.data.review||'')+(late(r)?' · Overdue':''))+'</p>'+(k==='Risk'?'<p>'+ratings(r.data)+'</p>':'')+btn('View or edit',()=>editor(r.kind,r))+btn('History',()=>history(r,()=>register(k)))+links(r))).join('')||'<p>No matches in this organisation.</p>'
 }
 render(titles[k],()=>'<div class=row>'+(k==='Directory'?catalog.map(x=>btn('+ '+x,()=>editor(x))).join(''):btn('+ New '+k,()=>editor(k), 'primary'))+btn('Export filtered JSON',()=>download(k,get()))+(k==='Evidence'?btn('Reuse uploaded documents',files):k==='Risk'||k==='Action'?btn('Review existing sources',sources):'')+'</div>'+grid(field(filter,'query','Search','search',paint)+field(filter,'sort','Sort',['Latest','Name','Deadline'],paint)+field(filter,'status','Status',[...new Set([...all(k).map(r=>r.state),'Overdue'])],paint)+(k==='Action'?field(filter,'mine','Assigned to me','checkbox',paint):''))+'<div id=rows></div>')
 paint();
}
function editor(k,r,seed={},back=()=>register(catalog.includes(k)?'Directory':k)){
 let d=clone(r?.data||{name:'',owner:me,links:[],...seed}),meta={state:r?.state||'Open'}
 let states=k==='Evidence'?['Open','Under review','Verified','Expired','Rejected']:k==='Action'?['Open','In progress','Pending verification','Closed']:['Open','Active','Under review','Accepted','Retired']
 render((r?short(r):'New')+' · '+k,()=>btn('Back',()=>{if(!dirty||confirm('Discard changes?')){dirty=false;back()}})+sec(client,grid(inputs(d,schema(k))+field(meta,'state','Status',states))+(d.file?'<p>Original file · '+e(d.original)+' · '+e(d.uploaded)+'</p>':'')+linkFields(d,r?.id)+(r?links(r):''))+btn('Save '+k,async()=>{
 if(!meta.state)throw Error('Select a status.')
 if(all(k).some(x=>x.id!==r?.id&&(x.data.name.trim().toLowerCase()===d.name.trim().toLowerCase()||d.file&&x.data.file===d.file))&&!confirm('Similar record found. Save a distinct record?'))return
 let out=await save(k,d,r,meta.state);await back(out);msg('Saved '+short(out))
 },'primary')+(r?btn('History',()=>history(r,()=>editor(k,r))):''))
}
async function files(){
 const x=await tool('list',{client:org})
 const choices=x.files.filter(f=>f.includes('-org'+org+'.')&&!x.titles[f]?.startsWith('Blocked'))
 render('Use existing evidence',()=>btn('Back',()=>register('Evidence'))+'<p>Select a document scanned for this client. Link it to as many controls or assessments as needed.</p><input id=file type=file accept=".pdf,.txt,.docx">'+btn('Upload and scan',()=>upload(()=>files()),'uploadBtn')+choices.map(f=>{
 const existing=all('Evidence').find(r=>r.data.file===f)
 return sec(x.titles[f],btn(existing?'Open existing evidence':'Register evidence',()=>editor('Evidence',existing,{name:x.titles[f],file:f,original:x.titles[f],docVersion:'1',uploaded:new Date().toISOString()})))
 }).join(''))
 box.querySelector('.uploadBtn').id='upload'
}
async function sources(){
 let {rows}=await tool('riskList',{client:org}),out=[]
 for(let w of orgRows(reviews[current])){
 selectFramework(w);w.a.forEach((a,i)=>{if(issue(a))out.push({risk:w.activity+' · '+questions[i][0],action:todo(i,a),owner:a.owner,due:a.due,source:w.name+' / '+w.activity+' / Q'+(i+1)})})
 }
 selectFramework(reviews[current])
 for(let m of rows){let r=await tool('riskRead',{id:m.id,client:org});for(let a of r.data.risks)out.push({...a,source:m.name+' / '+m.id})}
 render('Review existing sources',()=>btn('Back',()=>register(page))+out.map(a=>sec(a.risk,'<p>'+e(a.source)+' · '+e(a.action)+'</p>'+btn('Draft risk',()=>editor('Risk',null,{name:a.risk.slice(0,180),description:a.source,controls:a.action,owner:a.owner||me,p:a.p,i:a.i,rp:a.rp,ri:a.ri}))+btn('Draft action',()=>editor('Action',null,{name:a.action.slice(0,180),source:a.source,owner:a.responsible||a.owner||me,due:a.due||''})))).join(''))
}
function definition(name='Untitled assessment'){
 return {name,category:'General',sub:'',purpose:'',description:'',method:'Weighted',minimum:'1',medium:'5',high:'12',questions:[],links:[]}
}
function question(section,label,type='Check',props={}){
 return {section,label,type,id:id32(),group:'',required:true,proof:false,weight:'1',hint:'',example:'',options:'',rule:type==='Check'?'No|Unsure|Partially':type==='Effectiveness'?'Partial|Ineffective|Untested':'',...props}
}
function standard(i){
 let [name,purpose,,category,qs,hint]=Risk.catalog()[i]
 let d={...definition(name),purpose,category,description:hint}
 const add=(s,l,t,p)=>{let q=question(s,l,t,p);d.questions.push(q);return q.id}
 const tests=(s,list)=>list.forEach(x=>add(s,x))
 const branch=(s,l,choices,follow)=>{let parent=add(s,l,'Single',{options:choices});follow.forEach(([when,label,type,proof])=>add(s,label,type,{parent,when,proof:!!proof}))}
 const ratings=()=>{
 add('Exposure','Inherent likelihood × impact','Risk')
 add('Exposure','Existing safeguards and gaps','Table')
 add('Exposure','Residual likelihood × impact','Risk')
 add('Exposure','Maximum accepted exposure (1 to 25)','Number')
 add('Treatment','Recommended safeguards, milestones and accountabilities','Table')
 add('Treatment','Responsible role or owner','Text')
 add('Treatment','Next review','Date')
 add('Decision','Recommendation','Single',{options:'Proceed|Conditional|Defer|Reject',rule:'Defer|Reject'})
 add('Decision','Decision rationale and conditions','Narrative')
 }
 if(name==='Project risk'){
 add('Scope','Project background, intended outcomes and success measures','Narrative')
 add('Scope','Business requirements, exclusions and assumptions','Narrative',{proof:true,hint:'Link the approved requirements or project brief.'})
 add('Scope','Stakeholders and affected departments','Table',{example:'Customer support | complaint handling | team lead'})
 add('Scope','What changes?','Multiple',{options:'Customer journey|Infrastructure|Payment processing|Staff workflow|Data use'})
 tests('Operations and technology',['Can operations handle expected volumes and exceptions?','Are access roles, audit logs and privileged activities reviewed?','Have interface, migration and security tests covered failure paths?'])
 branch('Fraud and finance','Will money or entitlements change?','Yes|No|Unsure',[['Yes','Are limits, maker-checker controls and daily reconciliations tested?','Check',true],['Unsure','Who will confirm transaction exposure?','Text']])
 tests('Fraud and finance',['Are impersonation and insider abuse monitored?','Are cost overruns, penalties and supplier lock-in within tolerance?'])
 branch('Customers and privacy','Will personal information be processed?','Yes|No|Unsure',[['Yes','Are minimisation, notices, retention and privacy screening documented?','Check',true],['Unsure','Who will complete data discovery?','Text']])
 tests('Customers and privacy',['Have obligations and changes in regulatory approvals been reviewed?','Are disclosures, accessibility, complaints and adverse outcomes tested?'])
 branch('Implementation','Does delivery depend on a third party?','Yes|No',[['Yes','Have contractual protections, service failures and exit been tested?','Check',true]])
 tests('Implementation',['Can the business continue through a cutover failure?','Has rollback been rehearsed and authorised?','Are post-launch monitoring and escalation owners assigned?'])
 ratings()
 }else if(name==='RCSA'){
 add('Process','Business unit, process and accountable manager','Text')
 add('Process','Process objectives, scope and critical outputs','Narrative')
 add('Process','Linked business process','Process',{required:false})
 add('Identification','Risk taxonomy','Multiple',{options:'People|Process|Technology|External|Legal|Fraud|Financial'})
 add('Identification','Causes, failure events and consequences','Table')
 add('Control assessment','Control from the library','Control',{required:false})
 add('Control assessment','Control objective, frequency and accountable role','Narrative')
 add('Control assessment','Design effectiveness','Effectiveness',{hint:'Can the design prevent or detect the event in time?'})
 add('Control assessment','Operating effectiveness','Effectiveness',{proof:true,hint:'Link a dated sample tested during the review period.'})
 add('Control assessment','Sample size','Number')
 add('Control assessment','Proportion of tests passed','Percentage')
 branch('Exceptions','Were exceptions identified?','Yes|No',[['Yes','Describe the root cause, affected population and interim controls','Narrative'],['Yes','Has the owner agreed to corrective actions?','Check']])
 tests('Exceptions',['Does monitoring cover overrides and missed controls?','Is segregation of duties independently checked?','Is residual exposure within delegated appetite?'])
 ratings()
 }else if(['Due diligence','Third-party risk assessment'].includes(name)){
 d.name='Third-party risk assessment'
 add('Supplier profile','Supplier, ownership, operating countries and services','Narrative')
 add('Supplier profile','Registered supplier','Vendor',{required:false})
 add('Supplier profile','Services, dependencies and replacement lead time','Narrative')
 branch('Criticality','Dependency tier','Critical|High|Moderate|Low',[['Critical','Was a full service failure tested with the provider?','Check',true],['High','Document the recovery time and last exercise result','Narrative',true]])
 add('Criticality','Explain the tier, concentration and alternative providers','Narrative')
 add('Due diligence','Does recent financial evidence support ongoing viability?','Check',{proof:true})
 tests('Due diligence',['Can operations meet peak volumes and support hours?','Are incident reporting, assurance rights, liability and termination terms agreed?','Have sector requirements and required permissions been validated?'])
 branch('Information security','Access to personal data or internal systems?','Yes|No|Unsure',[['Yes','Are minimum access, encryption and access reviews evidenced?','Check',true],['Yes','Are permitted uses, incident escalation and deletion documented?','Check',true],['Unsure','Identify who must confirm the data flows','Text']])
 tests('Information security',['Are vulnerabilities and security events monitored?','Are transfer destinations and further processing documented?'])
 branch('Subcontractors','Are subcontractors involved?','Yes|No|Unsure',[['Yes','List fourth parties, locations and notification terms','Table'],['Yes','Do equivalent safeguards extend to subcontractors?','Check']])
 tests('Resilience and exit',['Is recovery aligned with business tolerance?','Can data be retrieved, verified and deleted on termination?','Is the transition plan staffed and funded?'])
 ratings()
 }else if(i===33){
 for(let [group,labels] of PIA.catalog())for(let label of labels)add(group,label,'Narrative')
 d.method='Narrative'
 }else if(i===34){
 const original=reviews[current];selectFramework({framework:'ZW1',revision:3,flags:Object.keys(flags)})
 questions.forEach(([group,label,,help,,law])=>add(group,label,'Check',{hint:help,reference:law||''}));selectFramework(original)
 }else{
 add('Context','Describe scope and intended outcomes','Narrative')
 qs.forEach(label=>add('Review',label,'Narrative',{hint}))
 add('Decision','Are the safeguards adequate?')
 add('Decision','Recommendation, actions and owners','Narrative')
 }
 return d
}
const fields=['Check','Single','Multiple','Text','Narrative','Number','Percentage','Date','Evidence','Risk','Effectiveness','Table','Person','System','Process','Vendor','Control']
function builder(){
 const choice={i:'1'}
 render('Template builder',()=>'<p>Start blank or adapt a Hunhu assessment. Published versions are preserved with every assessment.</p>'+
 sec('New template',btn('Start blank',()=>design(null,definition()),'primary')+field(choice,'Hunhu standard',Risk.catalog().map((a,i)=>[String(i),a[0]]))+btn('Customise standard',()=>design(null,standard(+choice.i)))+'<p>PIA and Zimbabwe copies include the question bank. Use their original workflows for specialist screening and regulatory reporting.</p><input id=importJson type=file accept=".json">'+btn('Import Hunhu JSON',async()=>{
 let f=box.querySelector('#importJson').files[0];if(!f||f.size>200000)throw Error('Choose an exported Hunhu template under 200 KB.')
 let d=JSON.parse(await f.text());if(!Array.isArray(d.questions)||!d.questions.length||d.questions.some(x=>!fields.includes(x.type)||typeof x.label!=='string'||typeof x.section!=='string'||!Array.isArray(x.map||[])))throw Error('Unsupported template format.')
 d.links=[];d.questions.forEach(q=>q.map=[]);design(null,d)
 }))+
 all('Template').map(r=>sec(r.data.name,'<p>'+e(r.state)+' · Published versions '+r.number+'</p>'+
 (r.state!=='Retired'?btn(r.state==='Draft'?'Edit draft':'Create revision',()=>design(r,clone(r.data))):'')+
 btn('Duplicate',()=>design(null,{...clone(r.data),name:r.data.name+' copy'}))+btn('Export template',()=>download(short(r),r.data))+btn('Version changes',()=>history(r,builder))+
 (r.published&&r.state!=='Retired'?btn('Start assessment',()=>launch(r),'primary')+btn('Retire',async()=>{if(confirm('Stop new assessments using this template?')){await save('Template',r.data,r,'Retired');builder()}}):''))).join(''))
}
function design(r,d){
 if(!d.questions.length)d.questions.push(question('Section 1',''))
 function redraw(keep=true){
 let qs=d.questions,sections=[...new Set(qs.map(q=>q.section))]
 function change(fn){fn();dirty=true;redraw()}
 function switchSection(i,n){if(!sections[i+n])return;[sections[i],sections[i+n]]=[sections[i+n],sections[i]];qs.sort((a,b)=>sections.indexOf(a.section)-sections.indexOf(b.section))}
 function persist(state){return async()=>{
 d.links=[...new Set(qs.flatMap(q=>q.map||[]))]
 let result=await save('Template',d,r,state);builder();msg('Saved '+result.state+' · '+result.data.name)
 }}
 render('Design an assessment',()=>btn('All templates',()=>{if(!dirty||confirm('Discard edits?')){dirty=false;builder()}})+
 sec('Definition',grid(inputs(d,[['name','Template name'],['category','Category'],['sub','Subcategory'],['purpose','Purpose','area'],['description','Methodology and scope','area'],['method','Scoring',['Equal','Weighted','Narrative']],['medium','Medium risk starts at','number'],['high','High risk starts at','number'],['minimum','Minimum reviewers (0 to 6)','number']]))+'<p>Weights range from 1 to 100. Use zero reviewers only for self approval. Ratings use likelihood × impact on a five-point scale.</p>')+
 sections.map((s,i)=>sec(s,btn('Rename section',()=>{let name=prompt('Section name',s)?.trim();if(name&&!sections.includes(name))change(()=>qs.filter(x=>x.section===s).forEach(q=>q.section=name))})+btn('Move section up',()=>change(()=>switchSection(i,-1)))+btn('Move section down',()=>change(()=>switchSection(i,1)))+btn('Remove section',()=>{if(sections.length>1&&confirm('Remove this section and its questions?'))change(()=>d.questions=qs.filter(x=>x.section!==s))})+
 qs.map((q,j)=>{
 if(q.section!==s)return ''
 q.map??=[]
 const swap=n=>{if(qs[j+n]?.section===s)change(()=>{[qs[j+n],qs[j]]=[q,qs[j+n]]})}
 return '<div class=enQuestion>'+grid(field(q,'label','Question '+(j+1))+field(q,'type','Field type',fields)+field(q,'required','Required','checkbox')+field(q,'proof','Evidence required','checkbox'))+
 '<details><summary>Guidance, choices, branching and scoring</summary>'+grid(inputs(q,[['group','Question group'],['hint','Guidance'],['example','Example'],['options','Choices separated by |'],['weight','Weight','number'],['rule','Create risk prompt for answers separated by |'],['parent','Show only when earlier answer…',qs.slice(0,j).map((p,a)=>[p.id,(a+1)+' '+p.label])],['when','Equals this exact choice'],['reference','External control or obligation reference'],['map','Linked controls and obligations',[...opts('Control'),...opts('Obligation')]]]))+'</details>'+btn('Up',()=>swap(-1))+btn('Down',()=>swap(1))+btn('Remove question',()=>{if(qs.length>1)change(()=>qs.splice(j,1))})+'</div>'
 }).join('')+btn('Add question',()=>change(()=>qs.splice(qs.map(q=>q.section).lastIndexOf(s)+1,0,question(s,'')))))).join('')+
 btn('Add section',()=>{let s=prompt('New section name')?.trim();if(s&&!sections.includes(s))change(()=>qs.push(question(s,'')))})+
 '<div class=enDock>'+btn('Preview',()=>fill(null,d,null,()=>redraw(false)))+btn('Save template draft',persist('Draft'))+btn('Publish version',persist('Published'),'primary')+'</div>',keep)
 }
 redraw(false)
}
async function useStandard(i){
 if(!reviews[current]?.orgId)return show(4)
 await open('Builder')
 let d=standard(i)
 let t=all('Template').find(r=>r.published?.definition.standard===i&&r.state!=='Retired')
 if(!t){d.standard=i;t=await save('Template',d,null,'Published')}
 launch(t)
}
function launch(t,previous=''){fill(null,t.published.definition,t,null,previous)}
function list(dest){
 let done=dest==='Completed'
 let items=all('Assessment').filter(r=>['Approved','Rejected','Archived'].includes(r.state)===done)
 render(done?'Completed assessments':'My assessments',()=>btn('Templates',builder)+btn('Release 17 assessments',()=>Risk.home())+btn('Privacy impact assessments',()=>PIA.home())+btn('Review with code',reviewCode)+
 (!done?sec('Start a published assessment',all('Template').filter(r=>r.published&&r.state!=='Retired').map(t=>btn(t.published.definition.name+' · v'+t.number,()=>launch(t))).join('')||btn('Choose a template',builder)):'')+
 items.map(r=>sec(r.data.name,'<p>'+e(r.schema.name)+' · v'+r.number+' · '+e(r.state)+' · '+r.score.done+' answered · '+r.score.missing+' unanswered</p>'+btn('Open',()=>visit(r))+btn('History',()=>history(r,()=>list(dest)))+(done&&by(r.template)?.state!=='Retired'?btn('Reassess on latest',()=>launch(by(r.template),r.id)):'')+(done&&r.state!=='Archived'?btn('Archive',async()=>{await save('Assessment',r.data,r,'Archived');list(dest)}):''))).join('')||'')
}
function visible(qs,answers){
 const seen={}
 return qs.filter(q=>{if(q.parent&&!seen[q.parent]?.includes(q.when))return false
 const a=answers[q.id];if(a&&!a.na)seen[q.id]=Array.isArray(a.value)?a.value:[a.value];return true})
}
function band(x,s){
 let n=x.split('x').reduce((a,b)=>a*+b,1)
 return n+' · '+(n>=+s.high?'High':n>=+s.medium?'Medium':'Low')
}
function explain(s){return s.method==='Narrative'?'Narrative review. No numerical result.':s.method+' mean of answered checks, effectiveness ratings and percentages. Yes or effective = 100, partial = 50, no, unsure, untested or ineffective = 0. Missing responses, hidden questions and justified exclusions do not earn points or enter the denominator. Check evidence separately.'}
function scoreLine(s){return (s.score==null?'No score':s.score+'% ('+s.earned+' ÷ '+s.weight+')')+' · '+s.done+' complete · '+s.missing+' incomplete · '+s.excluded+' excluded · '+s.hidden+' hidden'}

function fill(record,definition,template,preview,previous='',draft=null){
 let r=record,s=definition||r.schema,d=draft||clone(r?.data||{name:s.name,owner:me,reviewers:'',answers:{},links:[]})
 let ai=null,doc={file:''}
 const attachments=()=>all('Evidence').filter(r=>r.data.file).map(r=>[r.id,r.data.name])
 const proof=()=>opts('Evidence')
 function context(q){return [s.name,s.purpose,q.label,q.hint].join(' / ')}
 async function persist(state='In progress'){
 if(preview)return
 let x=await save('Assessment',d,r,state,{template:r?.template||template.id,previous})
 r=x
 return x
 }
 function answer(q,a){
 const t=q.type,choices=String(q.options||'').split('|').map(x=>x.trim()).filter(Boolean)
 let type={Check:['Yes','No','Partially','Unsure'],Single:choices,Multiple:choices,Narrative:'area',Number:'number',Percentage:'number',Date:'date',Evidence:proof(),Effectiveness:effectiveness,Risk:scale.flatMap(i=>scale.map(j=>[i+'x'+j,i+' × '+j+' = '+band(i+'x'+j,s)]))}[t]
 if(['Process','System','Person','Vendor','Control'].includes(t))type=opts(t)
 if(t==='Table'){
 a.value??=[]
 return a.value.map((_,i)=>field(a.value,i,'Entry '+(i+1))+btn('Remove row',()=>{a.value.splice(i,1);dirty=true;draw(true)})).join('')+btn('Add row',()=>{a.value.push('');dirty=true;draw(true)})
 }
 if(t==='Multiple')a.value??=[]
 return field(a,'value',t,type||'text',Array.isArray(type)?()=>draw(true):undefined)
 }
 async function related(q,a,k,suggest=''){
 if(preview)return
 await persist()
 let name=(suggest||q.label).slice(0,185)
 let seed={name,description:a.note||q.label,source:short(r)+' · '+q.label,links:[r.id,...(q.map||[]),...(a.proof?[a.proof]:[])]}
 editor(k,null,seed,async out=>{
 if(out){d.links=[...new Set([...d.links,out.id])];await persist()}
 draw()
 })
 }
 function suggestions(q,a){
 if(ai?.id!==q.id)return ''
 let z=ai.result
 return '<div class=enQuestion><small>AI draft · Check against the original</small><blockquote>'+e(z.quote)+'</blockquote><p>'+e(z.title)+' · Page or block '+z.location+'</p>'+
 inputs(z,[['answer','Proposed response','area'],['gap','Possible gap'],['risk','Inferred risk'],['action','Recommended action'],['evidence','Evidence to request']])+
 btn('Accept as editable notes',()=>{a.note=[a.note,z.answer,z.gap,z.action,z.evidence,z.title+' · '+z.location+' · '+z.quote].filter(Boolean).join('\n');a.proof=ai.proof;if(['Text','Narrative'].includes(q.type))a.value=z.answer;ai=null;dirty=true;draw(true)})+
 btn('Review risk',()=>related(q,a,'Risk',z.risk))+btn('Review control',()=>related(q,a,'Control',z.action))+btn('Reject suggestion',()=>{ai=null;draw(true)})+'</div>'
 }
 function draw(keep=false){
 let active=visible(s.questions,d.answers),last='',count=0
 render((preview?'Preview · ':'')+s.name,()=>'<p>'+e(s.purpose)+' · '+e(s.description)+'</p><p>'+e(explain(s))+'</p>'+
 (r?'<p class=metricBox>Last save · '+e(scoreLine(r.score))+'</p>':'')+
 sec('Scope and accountability',grid(inputs(d,[['name','Assessment name'],['owner','Assessment owner'],['reviewers','Reviewer emails, comma separated · minimum '+s.minimum]]))+linkFields(d,r?.id)+
 (!preview?'<p>Register scanned files first in Evidence library. Choose a document to analyse one question at a time.</p>'+field(doc,'file','AI source document',attachments())+'<input id=file type=file accept=".pdf,.txt,.docx">'+btn('Upload and register evidence',()=>upload(async file=>{
 const f=box.querySelector('#file').files[0]
 let x=await save('Evidence',{name:f.name.slice(0,200),original:f.name,uploaded:new Date().toISOString(),docVersion:'1',owner:me,file,links:[]},null,'Open')
 doc.file=x.id;dirty=true;draw(true)
 }),'uploadBtn'):''))+
 active.map(q=>{
 let a=d.answers[q.id]??={},heading=last!==q.section?'<h2>'+e(q.section)+'</h2>':'';last=q.section
 const triggered=String(q.rule||'').split('|').map(x=>x.trim()).some(v=>v&&(Array.isArray(a.value)?a.value.includes(v):a.value===v))
 return heading+'<section data-question="'+e(q.id)+'"><small>'+e(q.group||q.type)+' · '+(q.required?'Required':'Optional')+'</small><h3>'+(++count)+'. '+e(q.label)+'</h3><p>'+e([q.hint,q.example,q.reference,...(q.map||[]).map(id=>by(id)?.data.name)].filter(Boolean).join(' · '))+'</p>'+
 field(a,'na','Not applicable','checkbox',()=>draw(true))+
 (a.na?field(a,'why','Reason for exclusion','area'):answer(q,a)+field(a,'note','Review notes','area')+field(a,'proof',q.proof?'Required evidence':'Supporting evidence',proof())+
 (!preview?'<div class=row>'+btn('Analyse source',async()=>{if(!doc.file)throw Error('Select an AI source above first.')
 ai={id:q.id,proof:doc.file,result:await api('AI',{file:by(doc.file).data.file,question:context(q)})};draw(true)})+
 btn(triggered?'Review flagged risk':'Add risk',()=>related(q,a,'Risk'),triggered?'primary':'')+btn('Finding',()=>related(q,a,'Finding'))+btn('Action',()=>related(q,a,'Action'))+'</div>'+suggestions(q,a):''))+'</section>'
 }).join('')+
 '<div class=enDock>'+(preview?btn('Return to editor',preview):btn('Save draft',async()=>{await persist('Draft');draw();msg('Draft saved')})+btn('Save progress',async()=>{await persist();draw();msg('Progress saved')})+btn('Preview report',async()=>{await persist();report(r,true,()=>draw())})+btn('Submit',async()=>{
 if(!confirm('Lock responses and evidence summary? '+(+s.minimum===0&&!d.reviewers?'This template allows owner approval.':'Share the review code manually.')))return
 report(await persist('Submitted'))
 },'primary'))+'</div>',keep)
 const uploadButton=box.querySelector('.uploadBtn');if(uploadButton)uploadButton.id='upload'
 }
 draw()
}
async function reviewCode(){
 let code=prompt('Paste the review code from the assessment owner.')
 if(!code)return
 let [other,scope,id]=code.trim().split('/')
 const r=await api('Review',{owner:other,client:scope,id})
 report(r,false,null,true)
}
function report(r,frozen=false,back=null,external=false){
 let d=r.data,s=r.schema
 let sign={name:'',note:'',consent:false}
 async function decide(decision){
 if(!sign.consent||!sign.name.trim())throw Error('Confirm your identity and decision.')
 let out=await api('Sign',{owner:r.owner,client:r.org,id:r.id,version:r.v,...sign,decision})
 report(out,false,null,true)
 }
 let snapshot=r.snapshot||linked(r).map(x=>({name:x.data.name,summary:x.data,kind:x.kind,v:x.v,id:x.id}))
 let active=visible(s.questions,d.answers)
 let exposure=active.find(q=>q.label.startsWith('Residual likelihood')),limit=active.find(q=>q.label.startsWith('Maximum accepted'))
 let value=q=>q&&!d.answers[q.id]?.na?d.answers[q.id]?.value:null
 render(d.name,()=>'<div class=noPrint>'+btn('Back',back||(()=>list('My')))+btn('Print / Save PDF',()=>window.print(),'primary')+'</div>'+
 '<small>'+e(s.name)+' · Template v'+r.number+' · '+e(r.state)+' · '+short(r)+'</small><p>'+e(d.owner)+' · '+e(r.updated)+(r.previous?' · Prior record '+e(r.previous):'')+'</p><p>'+e(s.purpose)+' · '+e(s.description)+'</p>'+
 sec('Assessment result',e(scoreLine(r.score))+'<p>'+e(explain(s))+'</p><p>Risk thresholds · Medium '+e(s.medium)+' · High '+e(s.high)+'</p>'+
 (value(exposure)&&value(limit)?'<p>Residual exposure '+(Number(band(value(exposure),s).split(' ')[0])>Number(value(limit))?'above':'within')+' stated appetite.</p>':''))+
 active.map(q=>{
 let a=d.answers[q.id]||{},display=v=>snapshot.find(x=>x.id===v)?.name||v
 return sec(q.section+' · '+q.label,'<p>'+e(a.na?'Excluded · '+a.why:Array.isArray(a.value)?a.value.join(' / '):a.value?q.type==='Risk'?a.value+' · '+band(a.value,s):display(a.value):'Unanswered')+'</p><p>'+e([a.note,a.proof&&'Evidence · '+display(a.proof),q.reference,'Weight '+q.weight].filter(Boolean).join(' · '))+'</p>')
 }).join('')+
 sec('Linked records',snapshot.map(x=>'<h3>'+e(x.kind+' · '+x.name+' · v'+x.v)+'</h3><p>'+e(Object.entries(x.summary).filter(([k,v])=>typeof v==='string'&&v&&!['name','file','reviewers'].includes(k)).map(([k,v])=>k+' · '+v).join(' / '))+'</p>').join('')||'None')+
 sec('Decisions',(r.submitted?'<p>'+e(r.submittedBy+' · '+r.submitted)+'</p>':'')+(r.reviews||[]).map(a=>'<p>'+e([a.email,a.name,a.at,a.decision,a.note].join(' · '))+'</p>').join(''))+
 (!frozen&&['Submitted','Reviewed'].includes(r.state)?external?sec('Your review',field(sign,'name','Typed name')+field(sign,'note','Comment','area')+field(sign,'consent','I reviewed this assessment and intend to sign my decision.','checkbox')+['Reviewed','Approve','Reject'].map(a=>btn(a,()=>decide(a))).join('')):'<div class=noPrint><p>Share this review code directly with '+e(r.reviewers.join(', '))+'. Reviewers can see responses and linked summaries.</p><code>'+e([owner,org,r.id].join('/'))+'</code></div>':''))
 if(external){box.classList.add('externalReview');box.querySelector('small').textContent='External assessment · '+(r.organisation||r.org.slice(-6))}else box.classList.remove('externalReview')
}
return {open,useStandard,leave,visible,standard}
})()
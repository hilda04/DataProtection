window.Risk=(()=>{
const types=[
 [
  "New product",
  "Test customer outcomes before release",
  "Who is the product suitable for and who may be excluded?",
  "Project governance",
  [
   "Who is the product suitable for and who may be excluded?",
   "Can customers understand charges, terms and exit rights?",
   "How were complaints, cancellations and refunds tested?"
  ],
  "Product terms and customer journey tests"
 ],
 [
  "Project risk",
  "Check scope, delivery and adoption",
  "What dependencies could delay delivery?",
  "Project governance",
  [
   "What dependencies could delay delivery?",
   "Can the team deliver within the budget and timeline?",
   "How will affected users be supported if the project fails?"
  ],
  "Business case and delivery plan"
 ],
 [
  "System change",
  "Assess changed workflows, integrations and migration",
  "What systems and records change?",
  "Project governance",
  [
   "What systems and records change?",
   "How will migrated records and interfaces be reconciled?",
   "Can the team restore the previous service safely?"
  ],
  "Migration plan and reconciliation results"
 ],
 [
  "Go-live readiness",
  "Decide whether to release or defer",
  "Are critical defects resolved and acceptance tests signed?",
  "Project governance",
  [
   "Are critical defects resolved and acceptance tests signed?",
   "Has rollback been rehearsed within the outage window?",
   "Who monitors the launch and who can stop it?"
  ],
  "Test sign-off and cutover plan"
 ],
 [
  "DPIA",
  "Assess high-risk processing and harm to people",
  "What data, people and decisions are affected and why is processing necessary?",
  "Privacy",
  [
   "What data, people and decisions are affected and why is processing necessary?",
   "Could a less intrusive option work and what did consultees say?",
   "What harm remains after safeguards and who will review it before launch?"
  ],
  "Flow inventory, consultation record and safeguards"
 ],
 [
  "Legitimate interest",
  "Weigh a proposed purpose against individual rights",
  "What specific benefit is sought and for whom?",
  "Privacy",
  [
   "What specific benefit is sought and for whom?",
   "Why cannot a less intrusive method achieve it?",
   "What would people reasonably expect and how can they object?"
  ],
  "Purpose statement and balancing analysis"
 ],
 [
  "Data transfer",
  "Review transfers across locations and suppliers",
  "Where do recipients and onward processors handle the data?",
  "Privacy",
  [
   "Where do recipients and onward processors handle the data?",
   "What transfer basis and country risks have been checked?",
   "How are access, deletion and onward use restricted?"
  ],
  "Transfer terms and destination review"
 ],
 [
  "RCSA",
  "Assess risks and controls owned by a business unit",
  "Which objectives and failure events are material?",
  "Operational risk",
  [
   "Which objectives and failure events are material?",
   "How are key controls designed and who performs them?",
   "What testing supports the residual rating and appetite decision?"
  ],
  "Process inventory and sampled controls"
 ],
 [
  "Risk acceptance",
  "Record a time-limited decision on residual exposure",
  "Why is further treatment impractical now?",
  "Operational risk",
  [
   "Why is further treatment impractical now?",
   "What exposure remains and whose authority covers it?",
   "When does acceptance expire and what triggers escalation?"
  ],
  "Risk appetite, delegated authority and expiry"
 ],
 [
  "Policy exceptions",
  "Review a deviation and its compensating controls",
  "Which policy clause cannot be satisfied and why?",
  "Operational risk",
  [
   "Which policy clause cannot be satisfied and why?",
   "What limits exposure during the exception?",
   "Who restores compliance and by what expiry date?"
  ],
  "Policy clause and remediation timetable"
 ],
 [
  "Process risk",
  "Trace errors, losses and accountability through a process",
  "Where are manual handoffs or overrides possible?",
  "Operational risk",
  [
   "Where are manual handoffs or overrides possible?",
   "How are incompatible duties separated?",
   "How are exceptions detected, reconciled and resolved?"
  ],
  "Process map and reconciliation samples"
 ],
 [
  "Fraud risk",
  "Assess impersonation, collusion and abuse",
  "How could a person obtain an unauthorised benefit?",
  "Operational risk",
  [
   "How could a person obtain an unauthorised benefit?",
   "Which approvals and checks prevent abuse?",
   "How are unusual transactions reviewed and losses recovered?"
  ],
  "Approval matrix and exception reports"
 ],
 [
  "Cybersecurity",
  "Review protection, detection and response",
  "Which critical assets and identities need protection?",
  "Technology",
  [
   "Which critical assets and identities need protection?",
   "How are privileged access and security updates controlled?",
   "What monitoring and incident exercises show detection works?"
  ],
  "Access reviews and incident exercise results"
 ],
 [
  "Cloud security",
  "Review cloud responsibilities and configurations",
  "Who owns each control across customer and provider?",
  "Technology",
  [
   "Who owns each control across customer and provider?",
   "How are access, encryption and exposure reviewed?",
   "How are recovery, monitoring and region choices verified?"
  ],
  "Architecture and configuration review"
 ],
 [
  "IT change",
  "Verify change control and separation of duties",
  "Is the change classified, logged and authorised?",
  "Technology",
  [
   "Is the change classified, logged and authorised?",
   "Are development, approval and release roles separate?",
   "What post-implementation review confirms success?"
  ],
  "Change ticket, approvals and validation"
 ],
 [
  "Application security",
  "Review controls throughout the application lifecycle",
  "Which sensitive operations require authorisation?",
  "Technology",
  [
   "Which sensitive operations require authorisation?",
   "How are inputs, sessions and dependencies protected?",
   "What review and remediation evidence supports this release?"
  ],
  "Design review and security test summary"
 ],
 [
  "Vendor onboarding",
  "Screen a proposed supplier before access",
  "Has identity, ownership and capability been verified?",
  "Third-party risk",
  [
   "Has identity, ownership and capability been verified?",
   "What access will the supplier receive and for how long?",
   "Are contract protections and exit obligations agreed?"
  ],
  "Supplier profile and proposed contract"
 ],
 [
  "Outsourcing",
  "Assess the impact of delegating a critical service",
  "How critical is the service and who remains accountable?",
  "Third-party risk",
  [
   "How critical is the service and who remains accountable?",
   "What concentration and subcontractor dependencies exist?",
   "Can service be brought back or transitioned safely?"
  ],
  "Service levels, oversight and exit plan"
 ],
 [
  "Due diligence",
  "Validate supplier claims against evidence",
  "What financial, regulatory and operational exposures matter?",
  "Third-party risk",
  [
   "What financial, regulatory and operational exposures matter?",
   "What independent assurance covers the actual service?",
   "How will open findings be tracked to closure?"
  ],
  "Assurance reports and issue log"
 ],
 [
  "Supplier renewal",
  "Reassess performance and changes before renewal",
  "Were service levels and incident commitments met?",
  "Third-party risk",
  [
   "Were service levels and incident commitments met?",
   "What processing or ownership changed since onboarding?",
   "Do unresolved findings justify conditions or replacement?"
  ],
  "Performance scorecard and renewal terms"
 ],
 [
  "AI impact",
  "Consider effects on people and opportunities for appeal",
  "Who is affected by outputs and potential errors?",
  "AI governance",
  [
   "Who is affected by outputs and potential errors?",
   "How were unequal outcomes and privacy impacts assessed?",
   "Can people challenge decisions and obtain human review?"
  ],
  "Impact tests and escalation procedure"
 ],
 [
  "Model risk",
  "Assess accuracy, validation and drift",
  "Are training data and assumptions suitable for intended use?",
  "AI governance",
  [
   "Are training data and assumptions suitable for intended use?",
   "How was performance independently validated?",
   "What thresholds trigger intervention or model withdrawal?"
  ],
  "Validation report and monitoring limits"
 ],
 [
  "Responsible AI",
  "Review accountability, fairness and transparency",
  "Who is responsible for acceptable use and prohibited uses?",
  "AI governance",
  [
   "Who is responsible for acceptable use and prohibited uses?",
   "How are limitations disclosed to affected people?",
   "How are bias, harmful outputs and misuse handled?"
  ],
  "Use policy and oversight records"
 ],
 [
  "AI vendor assessment",
  "Check provider data use and model dependencies",
  "Can the provider retain inputs or use them for training?",
  "AI governance",
  [
   "Can the provider retain inputs or use them for training?",
   "Which models, regions and subprocessors are involved?",
   "Can the customer review changes, export and delete records?"
  ],
  "Provider terms and retention commitments"
 ],
 [
  "Business continuity",
  "Check essential service continuity",
  "What services must continue and at what minimum capacity?",
  "Resilience",
  [
   "What services must continue and at what minimum capacity?",
   "Are fallback procedures, people and suppliers available?",
   "What exercise verified continuity and closed gaps?"
  ],
  "Continuity plan and exercise results"
 ],
 [
  "Disaster recovery",
  "Validate restoration of systems and data",
  "What recovery time and data loss targets apply?",
  "Resilience",
  [
   "What recovery time and data loss targets apply?",
   "Can backups be restored in the required dependency order?",
   "Did the last test meet targets and verify integrity?"
  ],
  "Restore logs and timed test results"
 ],
 [
  "Business impact analysis",
  "Prioritise services using the impact of disruption",
  "How do customer, financial and regulatory impacts grow over time?",
  "Resilience",
  [
   "How do customer, financial and regulatory impacts grow over time?",
   "What is the maximum tolerable outage and acceptable data loss?",
   "Which people, sites and technology are needed first?"
  ],
  "Impact estimates and recovery priorities"
 ],
 [
  "Regulatory gap analysis",
  "Compare obligations with actual practice",
  "Which requirements apply and when do they take effect?",
  "Compliance",
  [
   "Which requirements apply and when do they take effect?",
   "What current practice and evidence support each obligation?",
   "Which gaps require remediation or independent advice?"
  ],
  "Obligation register and evidence mapping"
 ],
 [
  "Policy compliance",
  "Test adherence to internal requirements",
  "Which policy version and clauses apply?",
  "Compliance",
  [
   "Which policy version and clauses apply?",
   "Does the sample demonstrate consistent adherence?",
   "Are deviations authorised and corrected?"
  ],
  "Policy and sample records"
 ],
 [
  "Control self-assessment",
  "Document control operation by the responsible team",
  "Who performs the control and at what frequency?",
  "Compliance",
  [
   "Who performs the control and at what frequency?",
   "What evidence shows it operated during the review period?",
   "How are missed controls escalated and corrected?"
  ],
  "Control description and execution log"
 ],
 [
  "Internal reviews",
  "Plan scope, fieldwork and findings",
  "Are objectives, scope and reviewer independence clear?",
  "Assurance",
  [
   "Are objectives, scope and reviewer independence clear?",
   "Which transactions and evidence were sampled?",
   "Have root causes and agreed actions been validated?"
  ],
  "Review plan and working papers"
 ],
 [
  "Control effectiveness",
  "Separate design quality from operating results",
  "Does the design address the underlying risk?",
  "Assurance",
  [
   "Does the design address the underlying risk?",
   "Did the sample show consistent operation over time?",
   "What exception rate and consequence support the conclusion?"
  ],
  "Sample rationale and test results"
 ],
 [
  "Audit readiness",
  "Prepare a traceable evidence pack",
  "Are requirements mapped to owners and current evidence?",
  "Assurance",
  [
   "Are requirements mapped to owners and current evidence?",
   "Can an independent reviewer reproduce key conclusions?",
   "Have prior findings been closed with verified evidence?"
  ],
  "Evidence index and closure records"
 ]
]
let brand='',root,rec,review=false,dirty=false
const $=s=>root.querySelector(s),e=x=>safe(x),button=(id,label,main=false)=>'<button type=button id="'+id+'" class="'+(main?'primary':'')+'">'+label+'</button>'
const set=html=>{root.innerHTML=html}
const badge=x=>'<span class="tag">'+e(x)+'</span>'
function header(image){
 let img=el('#letter')
 if(!img){img=document.createElement('img');img.id='letter';img.alt='Company letterhead';el('main').insertBefore(img,el('article'))}
 if(image)img.src=image;else img.removeAttribute('src')
}
let brandRequest=0
async function loadBrand(){
 const n=++brandRequest;brand='';header('')
 if(token){let result=await tool('riskBrand');if(n===brandRequest){brand=result.image;header(brand)}}
}
function leave(){if(!dirty||!root?.isConnected)return true;if(!confirm('Leave without saving these changes?'))return false;dirty=false;return true}
const extra=[['Privacy impact assessment (PIA)','Screen a proposal and record harms, safeguards and decisions.','','Privacy'],['Data protection compliance','Check Zimbabwe privacy controls and create an action plan.','','Privacy']]
const library=[...types,...extra]
const signals=[
 ['Launching a product',['New product','Project risk','Go-live readiness']],
 ['Changing a live system',['System change','IT change','Application security']],
 ['Collecting personal information',['Privacy impact assessment (PIA)','Data protection compliance']],
 ['Sensitive data or significant effects on people',['DPIA','Privacy impact assessment (PIA)']],
 ['Relying on legitimate interests',['Legitimate interest']],
 ['Using an external provider',['Vendor onboarding','Due diligence','Outsourcing']],
 ['Moving records abroad',['Data transfer','Cloud security']],
 ['Using AI',['AI impact','Model risk','Responsible AI','AI vendor assessment']],
 ['Critical service disruption',['Business impact analysis','Business continuity','Disaster recovery']],
 ['Preparing for inspection',['Regulatory gap analysis','Control effectiveness','Audit readiness']]
]
function guide(t){return {guide:1,checks:t[4].map(question=>({question,status:'',note:''})),evidence:t[5],outcome:'',conclusion:''}}
const options=(list,value)=>'<option value="">Choose…</option>'+list.map(x=>'<option '+(value===x?'selected':'')+'>'+x+'</option>').join('')
function checks(d){
 if(!d.guide)return ''
 return '<section><small>Assessment criteria</small><h2>What does your evidence show?</h2><p>Look for '+e(d.evidence)+'. Explain your answer, including any exclusions. Add a risk for unresolved findings.</p>'+d.checks.map((c,i)=>'<div class=proofCheck data-check="'+i+'"><b>'+e(c.question)+'</b><label>Finding<select data-k=status>'+options(['Supported','Gap','Uncertain','Not applicable'],c.status)+'</select></label>'+input('note','Evidence reference or reason',c.note,'area')+button('convert'+i,'Add as a risk')+'</div>').join('')+'</section>'
}
function assessmentSummary(d){
 if(!d.guide)return ''
 return '<h2>Recommendation · '+e(d.outcome||'Pending')+'</h2><p>'+e(d.conclusion)+'</p><h2>Assessment findings</h2>'+d.checks.map(c=>'<section><b>'+e(c.question)+'</b><p>'+e(c.status)+' · '+e(c.note)+'</p></section>').join('')
}
function bind(id,fn){let b=$('#'+id);if(b)b.onclick=async()=>{
 const container=root
 try{container.inert=true;await fn()}catch(err){alert(err.message)}finally{container.inert=false}
}}
function input(k,label,v='',kind='text'){
 let attrs=' data-k="'+k+'" aria-label="'+e(label)+'"'
 return '<label>'+e(label)+(kind==='area'?'<textarea rows="3"'+attrs+'>'+e(v)+'</textarea>':'<input type="'+kind+'"'+attrs+' value="'+e(v)+'">')+'</label>'
}
async function home(){
 if(dirty&&root?.isConnected&&!confirm('Leave without saving these changes?'))return
 dirty=false;activate('riskNav');el('article').innerHTML='<div id="ra">Opening assessments…</div>';root=el('#ra')
 const here=root
 try{
 await loadBrand();let {rows}=await tool('riskList')
 if(!here.isConnected)return
 set('<small>Assessments · '+e(reviews[current]?.name||'Independent records')+'</small><h1>Assessment library</h1><p>Choose a review, upload a business requirements document (BRD) or start manually, then agree actions and collect signatures. Use fictional data only.</p>'+
 '<div class=row>'+button('newRisk','Browse templates',true)+button('privacy','Privacy impact assessment')+button('openReview','Review with a code')+'</div>'+
 '<section><small>Versioned assessments</small><h2>Start a guided assessment</h2><p>Use linked records, evidence checks and versioned scoring. Choose a template below, or use the original quick workflows further down.</p><label>Standard template<select id=standard18>'+library.map(([name],i)=>'<option value="'+i+'">'+(name==='Due diligence'?'Third-party risk assessment':e(name))+'</option>').join('')+'</select></label>'+button('use18','Start guided assessment',true)+button('custom18','Manage templates')+button('mine18','My assessments')+'</section>'+
 '<section><h2>Saved risk assessments</h2>'+ (rows.map((r,i)=>'<div class="row rLine"><div><b>'+e(r.name)+'</b><br>'+e(r.kind)+' · '+new Date(r.updated).toLocaleDateString('en-GB')+'</div>'+badge(r.state)+button('row'+i,r.state==='Draft'?'Resume':'View record')+'</div>').join('')||'<p>No projects yet. Choose a type below to start.</p>')+'</section>'+
 '<details><summary>Company letterhead · '+(brand?'Saved':'Optional')+'</summary><p>Use a wide PNG or JPEG header up to 3 MB. It appears on the first page of printed reports for '+e(reviews[current]?.name||'independent records')+', including privacy reviews. Submitted risk reports retain their original header.</p>'+(brand?'<img class=rb src="'+e(brand)+'">':'')+'<input type=file id=logo accept="image/png,image/jpeg">'+button('storeBrand','Save letterhead')+(brand?button('removeBrand','Remove'):'')+'</details>'+
 '<section class=rCall><h2>Which assessments should I run?</h2><p>Choose what applies. These are starting points for discussion, not a legal determination.</p><div id=signals class=rGrid>'+signals.map(([label],i)=>'<label><input type=checkbox value="'+i+'"> '+label+'</label>').join('')+'</div><div id=recommended role=status></div></section>'+
 '<h2 style="margin-top:26px">Choose a template</h2><div class=rGrid><label>Find a template<input id=searchTypes type=search placeholder="Try cloud, go-live or RCSA"></label><label>Category<select id=groupType><option value="">All categories</option>'+[...new Set(library.map(t=>t[3]))].map(x=>'<option>'+x+'</option>').join('')+'</select></label></div><p id=found role=status></p><div class=rGrid>'+library.map(([n,h,q,g],i)=>'<button class=rCard id="type'+i+'"><small>'+g+'</small><b>'+n+'</b><br>'+h+'</button>').join('')+'</div>')
 $('#signals').onchange=()=>{
 const chosen=new Set([...root.querySelectorAll('#signals input:checked')].flatMap(c=>signals[+c.value][1]))
 $('#recommended').innerHTML=[...chosen].map(n=>button('rec'+library.findIndex(t=>t[0]===n),e(n))).join(' ')
 chosen.forEach(n=>{let i=library.findIndex(t=>t[0]===n);$('#rec'+i).onclick=()=>$('#type'+i).click()})
 }
 bind('use18',()=>Engine.useStandard(+$('#standard18').value));bind('custom18',()=>Engine.open('Builder'));bind('mine18',()=>Engine.open('My'))
 const filter=()=>{let n=0;library.forEach((t,i)=>{let visible=(!$('#groupType').value||$('#groupType').value===t[3])&&t.join(' ').toLowerCase().includes($('#searchTypes').value.trim().toLowerCase());$('#type'+i).hidden=!visible;if(visible)n++});$('#found').textContent=n?n+' templates · Choose one to start':'No matches. Change the category or search term.'}
 $('#searchTypes').oninput=filter;$('#groupType').onchange=filter;filter()
 bind('type'+types.length,()=>PIA.home());bind('type'+(types.length+1),()=>Practice.begin('ZW1'))
 rows.forEach((r,i)=>bind('row'+i,()=>open({id:r.id})))
 types.forEach((t,i)=>bind('type'+i,()=>start(i)))
 bind('newRisk',()=>setTimeout(()=>$('#searchTypes')?.focus(),0));bind('privacy',()=>PIA.home())
 bind('openReview',async()=>{let code=prompt('Paste the assessment code supplied by the owner. Sign in with the assigned email.');if(code){let [owner,id]=code.trim().split('/');if(!owner||!id)throw Error('Check the code.');await open({owner,id},true)}})
 bind('removeBrand',async()=>{if(confirm('Remove the default letterhead?')){await tool('riskBrand',{image:''});await home()}})
 bind('storeBrand',async()=>{
 let f=$('#logo').files[0]
 if(!f||!['image/png','image/jpeg'].includes(f.type)||f.size>3000000)throw Error('Select a PNG or JPEG up to 3 MB.')
 let im=await createImageBitmap(f)
 if(im.width<2*im.height)throw Error('Crop the image to a wide horizontal banner first.')
 let c=document.createElement('canvas');c.width=Math.min(im.width,1400);c.height=Math.round(c.width*im.height/im.width)
 let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);im.close()
 let image=c.toDataURL('image/jpeg',.86);if(image.length>110000)image=c.toDataURL('image/jpeg',.55)
 await tool('riskBrand',{image});await home()
 })
 }catch(err){here.textContent=err.message}
}
function start(i,copy){
 review=false;rec={data:copy||{...guide(types[i]),org:reviews[current]?.name||"",kind:types[i][0],date:new Date().toISOString().slice(0,10),risks:[],suggestions:[],brand:!!brand,emails:''}};edit();window.scrollTo(0,0)
}
async function open(args,asReviewer=false){
 rec=await tool('riskRead',args);review=asReviewer;dirty=false
 if(rec.meta.state==='Draft')edit();else report()
 window.scrollTo(0,0)
}
const likelihood=['Rare','Unlikely','Possible','Likely','Almost certain'],impact=['Insignificant','Minor','Moderate','Major','Significant']
function score(p,i){
 let n=Number(p)*Number(i)
 return n?'<span class="rate r'+(n>=16?4:n>=12?3:n>=5?2:1)+'">'+(n>=16?'Very high':n>=12?'High':n>=5?'Medium':'Low')+' · '+n+'</span>':'Unrated'
}
function rating(k,l,v){
 let list=k.endsWith('p')?likelihood:impact
 return '<label>'+l+'<select data-k="'+k+'"><option value="">Choose…</option>'+list.map((x,i)=>'<option value="'+(i+1)+'" '+(v==i+1?'selected':'')+'>'+(i+1)+' · '+x+'</option>').join('')+'</select></label>'
}
function levels(r){return 'Initial '+score(r.p,r.i)+' &nbsp; Residual '+score(r.rp,r.ri)}
function card(r,i){
 return '<section data-idx="'+i+'"><div class=row><h3>Risk '+(i+1)+'</h3>'+button('del'+i,'Remove')+'</div>'+input('risk','What could go wrong and what harm could follow?',r.risk,'area')+
 (r.quote?'<blockquote>Source extract · '+e(r.quote)+'</blockquote>':'')+
 '<div class=rGrid>'+rating('p','Likelihood',r.p)+rating('i','Impact',r.i)+'</div>'+input('action','Existing controls and further action',r.action,'area')+
 '<div class=rGrid>'+input('owner','Risk owner',r.owner)+input('responsible','Action owner',r.responsible)+input('due','Action due',r.due,'date')+input('proof','Evidence or follow-up',r.proof)+rating('rp','Likelihood after controls',r.rp)+rating('ri','Impact after controls',r.ri)+'</div><div class=levels>'+levels(r)+'</div></section>'
}
function edit(){
 let d=rec.data,t=types.find(a=>a[0]===d.kind)||[d.kind,'Legacy assessment','Review the previous answers and revise the register.']
 set('<div class=row>'+button('back','← Assessments')+'<span id=saveStatus role=status>'+(dirty?'Unsaved changes':rec.meta?'Saved draft':'New draft')+'</span>'+button('save','Save draft',true)+'</div><h1>'+e(d.kind)+'</h1><p>'+t[2]+'</p>'+
 '<section><h2>1. Describe the proposal</h2><div class=rGrid>'+input('name','Project or assessment title',d.name)+'<label>Assessment type<select id=kind data-k=kind '+(rec.meta||d.source?'disabled':'')+'>'+(!types.some(a=>a[0]===d.kind)?'<option selected>'+e(d.kind)+'</option>':'')+types.map(([n])=>'<option '+(d.kind===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+input('org','Company',d.org)+input('lead','Prepared by',d.lead)+input('date','Assessment date',d.date,'date')+'</div>'+
 '<div class=rCall><b>Draft from a BRD with AI</b><p>Optional · DOCX, text PDF or TXT up to 3 MB. The file stays in My evidence under '+e(reviews[current]?.name||'this account')+'. Only the first 12,000 extracted characters go to Amazon Bedrock after scanning. Use fictional data. Check wording and omissions.</p>'+
 (d.source?'<p>Source · '+e(d.source)+(d.limited?' · Partial extract':'')+'</p>':'<input id=file type=file accept=".pdf,.docx,.txt">'+button('upload','Upload and suggest risks'))+'<p id=progress role=status></p></div>'+
 input('background','Background and scope',d.background,'area')+input('objectives','Objectives and intended benefits',d.objectives,'area')+'</section>'+
 checks(d)+'<h2 id=proposals>2. Review risks</h2><p>'+d.suggestions.length+' suggestions to review · '+d.risks.length+' in your register. Only accepted risks appear in the report.</p>'+
 d.suggestions.map((r,i)=>'<section class=rCall><small>AI suggestion</small><h3>'+e(r.risk)+'</h3><p>'+e(r.action)+'</p><blockquote>BRD · '+e(r.quote)+'</blockquote>'+button('accept'+i,'Add to register',true)+button('skip'+i,'Dismiss')+'</section>').join('')+
 '<p>Rate likelihood and impact from 1 to 5 before and after controls. Scores multiply the two ratings. Low 1–4, medium 5–10, high 12–15, very high 16–25.</p>'+
 d.risks.map(card).join('')+button('add','+ Add a risk')+
 '<section><h2>3. Request sign-off</h2>'+(d.guide?'<label>Recommendation<select data-k=outcome>'+options(['Proceed','Proceed with conditions','Defer','Do not proceed'],d.outcome)+'</select></label>'+input('conclusion','Decision rationale and conditions',d.conclusion,'area'):'')+input('emails','Reviewer emails, separated by commas',d.emails)+
 '<p>Choose up to six other verified Hunhu users. They can see the entire submitted report, including source quotes. You must share the review code yourself. Submission locks the contents.</p>'+
 (brand?'<label><input type=checkbox data-k=brand '+(d.brand?'checked':'')+'> Include saved company letterhead</label><img class=rb src="'+e(brand)+'">':'')+
 '<div class=row>'+button('saveEnd','Save draft')+button('preview','Preview report')+button('submit','Start sign-off',true)+'</div></section>')
 root.oninput=ev=>{
 let a=ev.target,k=a.dataset.k;if(!k||k==='kind')return
 let box=a.closest('[data-idx]'),ck=a.closest('[data-check]'),row=box?d.risks[box.dataset.idx]:ck?d.checks[ck.dataset.check]:d
 row[k]=a.type==='checkbox'?a.checked:a.value;dirty=true;$('#saveStatus').textContent='Unsaved changes'
 if(box)box.querySelector('.levels').innerHTML=levels(row)
 }
 if(reviews[current])$('[data-k=org]').readOnly=true
 $('#kind').onchange=()=>{
 if(d.checks?.some(c=>c.note||c.status)&&!confirm('Reset template checks and recommendation?')){$('#kind').value=d.kind;return}
 d.kind=$('#kind').value;Object.assign(d,guide(types.find(t=>t[0]===d.kind)));dirty=true;edit()
 }
 d.checks?.forEach((c,i)=>bind('convert'+i,()=>{d.risks.push({risk:c.note||c.question,proof:c.question});dirty=true;edit();$('[data-idx="'+(d.risks.length-1)+'"]').scrollIntoView()}))
 bind('back',home)
 async function save(submit=false){
 if(!d.name?.trim())throw Error('Enter a project title first.')
 rec=await tool('riskSave',{data:d,id:rec.meta?.id,version:rec.meta?.version||0,submit});dirty=false
 if(submit){report();window.scrollTo(0,0)}else{edit();$('#saveStatus').textContent='Saved · version '+rec.meta.version}
 }
 bind('save',()=>save());bind('saveEnd',async()=>{await save();window.scrollTo(0,0)})
 bind('submit',()=>confirm('Lock this report and allow the named reviewers to sign?')&&save(true))
 bind('preview',()=>{report(true);window.scrollTo(0,0)})
 bind('upload',async()=>{let client=reviews[current]?.orgId||''
 await upload(async file=>{
 $('#progress').textContent='Scan complete. Checking the BRD for risks…'
 try{
 let a=await tool('brd',{file,kind:t[0]+' / '+t[1]+' / '+t[2],client})
 d.source=a.source;d.limited=a.limited;d.suggestions=a.suggestions
 if(!d.background)d.background=a.background
 if(!d.objectives)d.objectives=a.objectives
 dirty=true;edit();$('#proposals').scrollIntoView()
 }catch(err){$('#progress').textContent='File saved in My evidence. '+err.message}
 })})
 function redraw(){dirty=true;edit();$('#proposals').scrollIntoView()}
 d.suggestions.forEach((s,i)=>{bind('accept'+i,()=>{d.risks.push(s);d.suggestions.splice(i,1);redraw()});bind('skip'+i,()=>{d.suggestions.splice(i,1);redraw()})})
 bind('add',()=>{d.risks.push({});dirty=true;edit();$('[data-idx="'+(d.risks.length-1)+'"]').scrollIntoView()})
 d.risks.forEach((r,i)=>bind('del'+i,()=>{if(confirm('Remove this risk from the draft?')){d.risks.splice(i,1);redraw()}}))
}

function report(preview=false){
 root.oninput=null
 const d=rec.data,m=rec.meta||{},state=m.state||'Draft',img=preview?(d.brand?brand:''):rec.image
 const code=rec.owner+'/'+m.id
 set('<div class="row noPrint">'+button('back',preview?'← Edit draft':'← Assessments')+button('printRA','Print / Save PDF',true)+'</div>'+
 (!review&&!preview&&state==='Pending'?'<section class="noPrint rCall"><h2>Share this code with your reviewers</h2><p>Ask each reviewer to sign in, choose Assessments and select Review with a code. No email has been sent.</p><input id=code readonly value="'+e(code)+'">'+button('copyCode','Copy code')+button('refresh','Refresh status')+button('withdraw','Withdraw request')+'</section>':'')+
 '<div id=rPaper>'+(img?'<img class=rb src="'+e(img)+'">':'')+'<small>'+e(d.org)+' · '+e(d.kind)+' · '+e(state)+'</small><h1>'+e(d.name)+'</h1><p>Prepared by '+e(d.lead)+' · '+e(d.date)+'</p>'+
 (m.id?'<p>Record '+e(m.id)+(rec.submitted?' · Submitted '+e(rec.submitted)+' by '+e(rec.author):'')+'</p>':'')+
 '<h2>Background and scope</h2><p>'+e(d.background)+'</p><h2>Objectives</h2><p>'+e(d.objectives)+'</p>'+
 (d.source?'<p>Source document · '+e(d.source)+' · AI-assisted draft, using up to 12,000 extracted characters</p>':'')+
 assessmentSummary(d)+'<h2>Risk register · '+d.risks.length+'</h2><p>'+d.risks.filter(r=>r.rp*r.ri>=12).length+' high or very high residual risks</p>'+
 d.risks.map((r,i)=>'<section><h3>'+(i+1)+'. '+e(r.risk)+'</h3>'+levels(r)+'<p>Likelihood and impact · '+e(likelihood[r.p-1])+' × '+e(impact[r.i-1])+' → '+e(likelihood[r.rp-1])+' × '+e(impact[r.ri-1])+'</p><b>Controls and actions</b><p>'+e(r.action)+'</p><p>Risk owner · '+e(r.owner)+'<br>Action owner · '+e(r.responsible)+' · Due '+e(r.due)+'</p>'+(r.proof?'<p>Follow-up · '+e(r.proof)+'</p>':'')+(r.quote?'<blockquote>Source · '+e(r.quote)+'</blockquote>':'')+'</section>').join('')+
 '<section><h2>Risk matrix</h2><p>Impact down the side, likelihood across the top. Each score is likelihood × impact. Residual ratings assume the listed controls work.</p><div style="overflow:auto"><table><tr><th>Impact</th>'+likelihood.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+impact.map((x,i)=>'<tr><th>'+x+'</th>'+likelihood.map((_,j)=>'<td>'+score(j+1,i+1)+'</td>').join('')+'</tr>').reverse().join('')+'</table></div></section>'+
 '<h2>Sign-off · '+e(state)+'</h2>'+(rec.reviewers||[]).map(a=>{
 let s=rec.decisions[a]
 return '<section><b>'+e(a)+'</b>'+(s?'<p>'+e(s.name)+' · '+e(s.role)+' · '+e(s.decision)+'<br>'+e(s.time)+'</p><p>'+e(s.statement)+'</p><p>'+e(s.comment)+'</p>':'<p>No decision recorded</p>')+'</section>'
 }).join('')+'</div>'+
 (review&&state==='Pending'?'<section class=noPrint><h2>Sign your decision</h2>'+input('name','Full name')+input('role','Role or designation')+input('comment','Decision comments','','area')+'<label><input type=checkbox id=consent> I reviewed this record and intend my typed name to serve as my electronic signature for this decision.</label><div class=row>'+button('return','Return for changes')+button('approve','Sign and approve',true)+'</div></section>':'')+
 (!preview&&!review&&state!=='Pending'?button('revise','Start a new revision'):''))
 bind('back',preview?edit:home);bind('printRA',()=>window.print())
 bind('copyCode',async()=>{await navigator.clipboard.writeText(code);$('#copyCode').textContent='Copied'})
 bind('refresh',()=>open({id:m.id}))
 bind('withdraw',async()=>{if(confirm('Stop further signatures and revoke reviewer access?')){rec=await tool('riskWithdraw',{id:m.id,version:m.version});report()}})
 bind('revise',()=>{start(0,{...d,name:(d.name+' (revision)').slice(0,150),date:new Date().toISOString().slice(0,10)});dirty=true})
 async function sign(decision){
 let args=Object.fromEntries([...root.querySelectorAll('[data-k]')].map(a=>[a.dataset.k,a.value.trim()]))
 if(!args.name||!args.role||!$('#consent').checked)throw Error('Enter your name, role and confirm your intent to sign.')
 if(!confirm('Record your signature for this decision? '+decision))return
 rec=await tool('riskSign',{owner:rec.owner,id:m.id,version:m.version,decision,...args,consent:true})
 report();window.scrollTo(0,0)
 }
 bind('approve',()=>sign('Approve'));bind('return',()=>sign('Return for changes'))
}
window.addEventListener('beforeunload',ev=>{if(dirty&&root?.isConnected){ev.preventDefault();ev.returnValue=''}})
document.addEventListener('click',ev=>{if(dirty&&root?.isConnected&&ev.target.closest('nav button,header button')){if(!confirm('Leave this assessment without saving changes?')){ev.preventDefault();ev.stopImmediatePropagation()}else dirty=false}},true)
return {home,loadBrand,leave,catalog:()=>library}
})()

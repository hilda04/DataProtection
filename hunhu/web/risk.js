window.Risk=(()=>{
const types=[
 ['Project risk','Scope changes, dependencies, delivery and customer harm','What could delay launch or cause the new process to fail?'],
 ['Product launch','Suitability, fees, disclosures and complaints','Can customers understand the terms and reverse a mistaken transaction?'],
 ['Technology change','Migration, interfaces, testing and rollback','How will you reconcile migrated records and restore the previous version?'],
 ['Cybersecurity','Access, monitoring and protection of sensitive data','Who can access privileged features and how are unusual actions detected?'],
 ['Supplier due diligence','Subcontractors, access, service levels and exit','What happens to records and operations when the contract ends?'],
 ['AI impact','Bias, incorrect outputs, human oversight and redress','Who checks consequential decisions and handles appeals?'],
 ['Business continuity','Critical services, outages and recovery dependencies','How long can users wait and how much data loss can be tolerated?'],
 ['Fraud risk','Impersonation, collusion and payment abuse','How would an unauthorised or duplicate transaction be detected and reversed?'],
 ['Operational risk','Handoffs, errors, capacity and supervision','Which manual step could fail silently and who reconciles exceptions?'],
 ['Regulatory change','Obligations, deadlines, accountability and proof','Which obligations change and what evidence will demonstrate implementation?']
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
async function loadBrand(){if(token){brand=(await tool('riskBrand')).image;header(brand)}}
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
 set('<small>Assessments · Risk and impact</small><h1>What are you assessing?</h1><p>Choose a review, upload a business requirements document (BRD) or start manually, then agree actions and collect signatures. Use fictional data only.</p>'+
 '<div class=row>'+button('newRisk','+ New assessment',true)+button('privacy','Privacy impact assessment')+button('openReview','Review with a code')+'</div>'+
 '<section><h2>My risk assessments</h2>'+ (rows.map((r,i)=>'<div class="row rLine"><div><b>'+e(r.name)+'</b><br>'+e(r.kind)+' · '+new Date(r.updated).toLocaleDateString('en-GB')+'</div>'+badge(r.state)+button('row'+i,r.state==='Draft'?'Resume':'View record')+'</div>').join('')||'<p>No projects yet. Choose a type below to start.</p>')+'</section>'+
 '<details><summary>Company letterhead · '+(brand?'Saved':'Optional')+'</summary><p>Use a wide PNG or JPEG header up to 3 MB. It appears on the first page of printed reports across this account, including privacy reviews. Check the company before printing for another client. Submitted risk reports retain their original header.</p>'+(brand?'<img class=rb src="'+e(brand)+'">':'')+'<input type=file id=logo accept="image/png,image/jpeg">'+button('storeBrand','Save letterhead')+(brand?button('removeBrand','Remove'):'')+'</details>'+
 '<h2 style="margin-top:26px">Start by assessment type</h2><div class=rGrid>'+types.map(([n,h],i)=>'<button class=rCard id="type'+i+'"><b>'+n+'</b><br>'+h+'</button>').join('')+'</div>')
 rows.forEach((r,i)=>bind('row'+i,()=>open({id:r.id})))
 types.forEach((t,i)=>bind('type'+i,()=>start(i)))
 bind('newRisk',()=>start(0));bind('privacy',()=>PIA.home())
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
 review=false;rec={data:copy||{kind:types[i][0],date:new Date().toISOString().slice(0,10),risks:[],suggestions:[],brand:!!brand,emails:''}};edit();window.scrollTo(0,0)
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
 let d=rec.data,t=types.find(a=>a[0]===d.kind)||types[0]
 set('<div class=row>'+button('back','← Assessments')+'<span id=saveStatus role=status>'+(dirty?'Unsaved changes':rec.meta?'Saved draft':'New draft')+'</span>'+button('save','Save draft',true)+'</div><h1>'+e(d.kind)+'</h1><p>'+t[2]+'</p>'+
 '<section><h2>1. Describe the proposal</h2><div class=rGrid>'+input('name','Project or assessment title',d.name)+'<label>Assessment type<select id=kind data-k=kind>'+types.map(([n])=>'<option '+(d.kind===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+input('org','Company',d.org)+input('lead','Prepared by',d.lead)+input('date','Assessment date',d.date,'date')+'</div>'+
 '<div class=rCall><b>Draft from a BRD with AI</b><p>Optional · DOCX, text PDF or TXT up to 3 MB. The file stays in My evidence under '+e(reviews[current]?.name||'this account')+'. Only the first 12,000 extracted characters go to Amazon Bedrock after scanning. Use fictional data. Check wording and omissions.</p>'+
 (d.source?'<p>Source · '+e(d.source)+(d.limited?' · Partial extract':'')+'</p>':'<input id=file type=file accept=".pdf,.docx,.txt">'+button('upload','Upload and suggest risks'))+'<p id=progress role=status></p></div>'+
 input('background','Background and scope',d.background,'area')+input('objectives','Objectives and intended benefits',d.objectives,'area')+'</section>'+
 '<h2 id=proposals>2. Review risks</h2><p>'+d.suggestions.length+' suggestions to review · '+d.risks.length+' in your register. Only accepted risks appear in the report.</p>'+
 d.suggestions.map((r,i)=>'<section class=rCall><small>AI suggestion</small><h3>'+e(r.risk)+'</h3><p>'+e(r.action)+'</p><blockquote>BRD · '+e(r.quote)+'</blockquote>'+button('accept'+i,'Add to register',true)+button('skip'+i,'Dismiss')+'</section>').join('')+
 '<p>Rate likelihood and impact from 1 to 5 before and after controls. Scores multiply the two ratings. Low 1–4, medium 5–10, high 12–15, very high 16–25.</p>'+
 d.risks.map(card).join('')+button('add','+ Add a risk')+
 '<section><h2>3. Request sign-off</h2>'+input('emails','Reviewer emails, separated by commas',d.emails)+
 '<p>Choose up to six other verified Hunhu users. They can see the entire submitted report, including source quotes. You must share the review code yourself. Submission locks the contents.</p>'+
 (brand?'<label><input type=checkbox data-k=brand '+(d.brand?'checked':'')+'> Include saved company letterhead</label><img class=rb src="'+e(brand)+'">':'')+
 '<div class=row>'+button('saveEnd','Save draft')+button('preview','Preview report')+button('submit','Start sign-off',true)+'</div></section>')
 root.oninput=ev=>{
 let a=ev.target,k=a.dataset.k;if(!k)return
 let box=a.closest('[data-idx]'),row=box?d.risks[box.dataset.idx]:d
 row[k]=a.type==='checkbox'?a.checked:a.value;dirty=true;$('#saveStatus').textContent='Unsaved changes'
 if(box)box.querySelector('.levels').innerHTML=levels(row)
 }
 $('#kind').onchange=()=>{d.kind=$('#kind').value;edit()}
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
 let a=await tool('brd',{file,kind:t[0]+' / '+t[1],client})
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
 '<h2>Risk register · '+d.risks.length+'</h2><p>'+d.risks.filter(r=>r.rp*r.ri>=12).length+' high or very high residual risks</p>'+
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
return {home,loadBrand}
})()

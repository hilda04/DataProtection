// Standalone project assessments. Keys remain stable across edits and report exports.
const PIA=(()=>{
const screening=[
 'Will you collect new information about people?',
 'Will anyone gain routine access to personal information they could not previously see?',
 'Will people be required to provide information about themselves?',
 'Will existing information be used in a new way or for another purpose?',
 'Could new technology feel intrusive, for example tracking or facial recognition?',
 'Could decisions or actions significantly affect a person’s life or opportunities?',
 'Will you use information people would regard as particularly private, such as health or criminal records?',
 'Could the way you contact people feel intrusive?',
 'Will systematic automated evaluation or profiling inform decisions with legal or similarly significant effects?',
 'Will sensitive information or information about children be processed at scale?',
 'Will you systematically monitor a publicly accessible space on a large scale?',
 'Will personal information cross a national border, including through remote access?']
const need=['What does this initiative aim to achieve?','How will the organisation benefit?','How will the people using the service benefit?','How will other parties benefit?','Which screening answers prompted this assessment and why?']
const flowsQ=['Describe collection, use, sharing, storage, retention and secure deletion. Include any supplier or onward destination.','How many people could be affected? Identify groups, approximate numbers and any uncertainty.']
const consultation=['How will privacy concerns be found and resolved?','Which internal teams should contribute?','Who outside the organisation should be heard, including affected people?','How will feedback be collected, documented and acted on?','When will consultation take place and which decisions will it influence?']
const people=['Unintended disclosure through weak access controls','Reuse beyond people’s expectations','Intrusion through surveillance or tracking','Intrusive decisions or actions based on collected data','Combining records reveals more than people expect','Linked identifiers remove an option to remain anonymous','Identification or exposure of vulnerable people','Re-identification of previously anonymous records','Unnecessary or duplicate data increases exposure','Keeping records too long because no expiry is set']
const business=['Regulatory action or reputational harm from non-compliance','Expensive redesign after launch','People avoid the service because of intrusive technology','Duplicate or unnecessary records reduce data quality','Loss of public confidence and business','Compensation claims following harm to people']
const topics=[
 ['Lawful and minimal use',[
 'What specific purpose justifies this project?',
 'How will people learn what happens to their information?',
 'Which privacy notices need changing, if any?',
 'Which processing ground applies to each purpose?',
 'If you rely on consent, how will you obtain it and handle withdrawal?',
 'Is the information reliable enough for this purpose?',
 'Which fields can you leave out without undermining the project?',
 'What sensitive categories are involved, including children, health, beliefs, political views, ethnicity, union membership, biometrics and criminal history?',
 'Which conditions allow each sensitive category to be processed?',
 'What information comes from sources other than the person?',
 'What permits that indirect collection, including any applicable exception?']],
 ['Purpose and retention',[
 'Where is the project purpose documented?',
 'When and how will you explain the intended uses?',
 'Does the plan cover every processing purpose?',
 'How long should each category be kept and what starts the clock?',
 'Can each proposed system delete information on schedule?']],
 ['Further use',['Could scope expansion introduce another use? How will you check compatibility?']],
 ['Accuracy',['How will you verify information supplied by people or third parties?','Can you amend records across the proposed systems?']],
 ['Transparency',['How will required disclosures reach each affected group?']],
 ['Security',['How do the new systems address identified threats?','What training and operating instructions will staff need?','Who processes information on your behalf and under what safeguards?']],
 ['Individual rights',['How can people opt out of marketing?','Can you locate, correct or delete someone’s information on request?']],
 ['Transfers and special uses',['Will information leave the country of origin? Identify each destination.','What protections apply to each transfer?','Will you process information about alleged offences or misconduct on behalf of other parties?','Will information be used for credit reporting?','Will sensitive information or children’s data cross borders?','Will you market electronically, including email, SMS, automated calls or similar channels?']]]
const solutions=['Remove unnecessary fields','Limit retention and securely dispose of old records','Strengthen technical safeguards','Train staff in privacy risks','Anonymise data where feasible','Provide operating and sharing instructions','Simplify personal information access requests','Improve notices and help channels','Select suitable processors and agree safeguards','Document data sharing terms and permitted recipients']
const roles=['Project owner','Compliance risk review','Need for an assessment','Privacy solutions']
const steps=['Project','Screening','Need and benefits','Information flows','Consultation','Risks to people','Compliance','Organisation risks','Risk treatment','Sign-off','Report']
const types=['New product','System change','New system','Process change','Data sharing','AI or automation','Policy change','Other']
const prompts={}
const group=(prefix,arr)=>arr.map((label,i)=>{let k=prefix+(i+1);prompts[k]=label;return k})
const sets=[[],group('sq',screening),group('n',need),group('if',flowsQ),group('cr',consultation),group('i',people),group('c',topics.flatMap(t=>t[1])),group('o',business)]
const treatments=[['people','Potential harm to people'],['law','Compliance risk'],['business','Organisational risk'],['options','Possible solutions and costs'],['outcome','Expected result',['Eliminated','Reduced','Accepted']],['evaluation','Why is the remaining impact justified, lawful and proportionate? Explain any acceptance.'],['solution','Agreed solution'],['approver','Approved by','text'],['action','Action in the project plan'],['owner','Responsible role','text'],['due','Completion date','date']]
const approvals=[['person','Reviewer or decision maker','text'],['role','Title or role','text'],['decision','Decision',['Approved','Changes requested','Declined']],['record','Signature or approval record reference','text'],['date','Decision date','date'],['comment','Comments']]
const project=[['name','Proposal name','text'],['org','Organisation alias','text'],['kind','Proposal type',types],['lead','Project owner or role','text'],['date','Assessment date','date'],['summary','What will change and who will use it?']]
const val=(d,k)=>d[k]||''
function triggered(d){return sets[1].filter(k=>d[k]==='Yes')}
function screenDone(d){return sets[1].every(k=>['Yes','No'].includes(d[k]))}
function short(d){return screenDone(d)&&!triggered(d).length&&d.path==='Screen only'}
function issues(d){
 const list=[...triggered(d),...sets.slice(2).flat().filter(k=>d[k+'_flag']==='Yes')]
 for(let i=1;i<=20;i++)if(d['extra'+i]?.trim())list.push('extra'+i)
 return list
}
function active(d){return short(d)?[0,1,10]:steps.map((_,i)=>i)}
function fieldsFor(d,i){
 if(!i)return project
 if(i<8){
 const risk=i===5||i===7
 const rows=sets[i].flatMap(k=>[[k,prompts[k],i===1?['Yes','No']:risk?['Low','Medium','High','Not applicable']:null],[k+'_note',risk?'Describe the exposure or explain why it does not apply':'Review comment'],[k+'_ref',risk?'Key controls':'Evidence reference','text']])
 if(i===1)rows.push(['reason','Screening decision and reasons'],...(short(d)?[['legal','Compliance checks and follow-up required']]:[]))
 return rows
 }
 if(i===8)return issues(d).length?issues(d).flatMap(k=>treatments.map(([s,l,t])=>[k+'_'+s,l,t])):[['noRisk','Explain why no additional risk treatment is proposed']]
 if(i===9)return roles.flatMap((_,j)=>approvals.map(([s,l,t])=>['sign'+j+'_'+s,l,t]))
 return []
}
function required(d,i,k){
 if(i===9)return !k.endsWith('_comment')
 if(i>=1&&i<=7&&k.includes('_'))return (i===5||i===7)&&(k.endsWith('_note')||d[k.split('_')[0]]!=='Not applicable')
 return true
}
function gaps(d,i){return fieldsFor(d,i).filter(([k])=>required(d,i,k)&&!val(d,k).trim())}
function invalid(d){return active(d).filter(i=>i!==10&&gaps(d,i).length)}
function field(d,k,label,kind,mandatory=true){
 const value=val(d,k),attr=' data-key="'+k+'" id="p_'+k+'"'
 const control=Array.isArray(kind)?'<select'+attr+'><option value="">Choose…</option>'+kind.map(v=>'<option '+(v===value?'selected':'')+'>'+safe(v)+'</option>').join('')+'</select>':kind?'<input'+attr+' type="'+kind+'" maxlength="'+(k==='org'?100:k==='name'?120:300)+'" value="'+safe(value)+'">':'<textarea'+attr+' maxlength=3000 rows=2>'+safe(value)+'</textarea>'
 return '<label>'+safe(label)+(mandatory?'':' <span>(optional)</span>')+control+'</label>'
}
const row=(d,i,arr)=>arr.map(([k,l,t])=>field(d,k,l,t,required(d,i,k))).join('')
const section=(s,html)=>'<section><h2>'+safe(s)+'</h2>'+html+'</section>'
const jump=(n,t,cls='')=>'<button type=button class="'+cls+'" data-page="'+n+'">'+safe(t)+'</button>'
function screenTip(d){
 const yes=triggered(d)
 return yes.length?'Full PIA needed. '+yes.length+' screening issue'+(yes.length===1?'':'s')+' will appear in Risk treatment.':screenDone(d)?'All answers are No. Record the reasons and compliance check, or continue with a full PIA.':'Answer all 12 questions. Any Yes opens a risk for review.'
}
function questions(d,i){
 let html='',start=0
 if(i===1)html='<div class=piTip id=screenTip>'+screenTip(d)+'</div>'
 if(i===6||i===5||i===7)html+='<p>Flag any concern to give it its own treatment plan. High likelihood is flagged automatically. Explain any non-applicable answers.</p>'
 const groups=i===6?topics:[[steps[i],sets[i]]]
 for(const [label,arr] of groups){
 if(i===6)html+='<h2 class=piTopic>'+label+'</h2>'
 html+=arr.map(()=>{
 const k=sets[i][start++],risk=i===5||i===7
 return '<section><small>'+k.toUpperCase()+'</small>'+row(d,i,fieldsFor(d,i).filter(([key])=>key===k||key.startsWith(k+'_')))+(i!==1?'<label class=piCheck><input type=checkbox data-key="'+k+'_flag" '+(d[k+'_flag']==='Yes'?'checked':'')+'> Include in risk treatment</label>':'')+'</section>'
 }).join('')
 }
 if(i===1)html+=section('Screening decision','<div id=pathChoice '+(screenDone(d)&&!triggered(d).length?'':'hidden')+'>'+field(d,'path','Next step',['Full assessment','Screen only'])+'</div>'+field(d,'reason','What did you decide and why?')+'<div id=legalBox '+(short(d)?'':'hidden')+'>'+field(d,'legal','What compliance checks or follow-up remain?')+'</div>')
 return html
}
function riskPage(d){
 const list=issues(d)
 return '<p>Use one entry per issue. Compare alternatives, explain your choice and assign the work. You can save incomplete records as drafts.</p><button type=button id=addIssue>+ Add another risk</button>'+
 (list.length?list.map((k,j)=>section('Risk '+(j+1)+' · '+(prompts[k]?k.toUpperCase()+' / '+prompts[k]:d[k]),
 (prompts[k]?'':'<button type=button data-remove="'+k+'">Remove this risk</button>')+
 row(d,8,fieldsFor(d,8).filter(([key])=>key.startsWith(k+'_')).slice(0,3))+
 '<details><summary>Explore ten possible safeguards</summary>'+solutions.map((s,i)=>'<button data-idea="'+i+'" data-risk="'+k+'" type=button>+ '+safe(s)+'</button>').join('')+'</details>'+
 row(d,8,fieldsFor(d,8).filter(([key])=>key.startsWith(k+'_')).slice(3)))).join(''):section('No risks selected',row(d,8,fieldsFor(d,8))))
}
function report(d,meta){
 const todo=invalid(d)
 const render=([k,l])=>'<div class=piLine><b>'+safe(l)+'</b><p>'+safe(val(d,k)||'Pending')+'</p></div>'
 const items=active(d).filter(i=>i<10).map(i=>{
 const f=fieldsFor(d,i)
 let body=''
 if(i>0&&i<8){
 body=sets[i].map(k=>'<div class=piBlock><small>'+k.toUpperCase()+(d[k+'_flag']==='Yes'?' · Tracked risk':'')+'</small>'+f.filter(([key])=>key===k||key.startsWith(k+'_')&&d[key]).map(render).join('')+'</div>').join('')
 if(i===1)body+=f.filter(([k])=>['reason','legal'].includes(k)).map(render).join('')
 }else if(i===8&&issues(d).length)body=issues(d).map(k=>'<h3>'+safe(prompts[k]||d[k])+'</h3>'+f.filter(([key])=>key.startsWith(k+'_')).map(render).join('')).join('')
 else if(i===9)body=roles.map((r,j)=>'<h3>'+r+'</h3>'+f.filter(([k])=>k.startsWith('sign'+j+'_')&&d[k]).map(render).join('')).join('')
 else body=f.map(render).join('')
 return section(steps[i],body)
 }).join('')
 const decisions=roles.map((_,j)=>d['sign'+j+'_decision'])
 const outcome=short(d)?'Screening only':decisions.includes('Declined')?'Declined':decisions.includes('Changes requested')?'Changes requested':decisions.every(x=>x==='Approved')?'All four approvals recorded':'Decisions outstanding'
 return '<div class=piReport><small>Privacy impact assessment · '+safe(meta.state)+'</small><h1>'+safe(d.name)+'</h1><p>'+safe(d.org)+' · '+safe(d.date)+' · '+safe(outcome)+'</p><div class=piTip>'+triggered(d).length+' positive screening answers · '+(short(d)?0:issues(d).length)+' tracked risks. These are owner-entered records. Approval references require verification.</div>'+
 (todo.length?section('Complete these sections',todo.map(i=>jump(i,steps[i]+' ('+gaps(d,i).length+' missing)')).join('')):'')+
 '<div class=piActions><button type=button id=printPIA>Print / Save PDF</button>'+(meta.state!=='Draft'?'<button type=button id=revise>Start a revision</button>':!todo.length?'<button type=button id=finalPIA class=primary>'+(short(d)?'Record screening decision':'Lock decision record')+'</button>':'')+'</div>'+items+'</div>'
}
function pageBody(d,i,meta){
 if(i===0)return section('Describe the proposal','<p>Use an alias and fictional data. Start here even if you have no data map. Required fields can be completed over several visits.</p>'+row(d,i,project))
 if(i<8)return questions(d,i)
 if(i===8)return riskPage(d)
 if(i===9)return '<div class=piTip>Record decisions already made. Use a signed document reference or approval ID. Hunhu does not verify signatures or send approval requests. Editing earlier answers clears these records.</div>'+roles.map((title,j)=>section(title,row(d,i,fieldsFor(d,i).filter(([k])=>k.startsWith('sign'+j+'_'))))).join('')
 return report(d,meta)
}
let currentPIA=null
const root=()=>el('#piRoot')
function showRoot(){
 activate('piaNav')
 el('article').innerHTML='<div id=piRoot></div>'
 return root()
}
function draft(seed={}){
 return {data:{name:'',org:reviews[current]?.name||'',kind:'New product',date:todayCAT(),path:'Full assessment',...seed},meta:{id:id32(),state:'Draft',version:0},dirty:true}
}
async function home(){
 if(!token)return login()
 const box=showRoot();currentPIA=null
 box.innerHTML='<p role=status>Opening assessments…</p>'
 try{
 const {items}=await tool('piaList')
 if(!box.isConnected)return
 box.innerHTML='<small>Privacy by design</small><h1>Impact assessments</h1><div class=startMap><div><h2>Planning a new product or a change?</h2><p>Answer 12 questions to see who could be affected and what needs attention before launch.</p></div><button class=go id=newPIA>+ New assessment</button></div><p>Showing '+safe(reviews[current]?.name||'independent records')+'. Save a draft, return to it later and print the decision record. Use fictional details only.</p>'+
 (items.length?'<label>Find an assessment<input type=search id=findPIA placeholder="Search organisation or proposal"></label><div id=piList></div>':section('How it works','<p>1. Describe the change and screen for privacy impacts.</p><p>2. Document the data journey, consultation, risks and safeguards.</p><p>3. Record the decisions, responsibilities and deadlines.</p>'))
 el('#newPIA').onclick=()=>openDraft(draft(),0)
 if(items.length){
 const paint=()=>{
 const q=el('#findPIA').value.trim().toLowerCase()
 el('#piList').innerHTML=items.filter(x=>(x.name+' '+x.org).toLowerCase().includes(q)).map(x=>'<section class=row><div><small>'+safe(x.org)+' · '+safe(x.kind)+'</small><h2>'+safe(x.name)+'</h2><p>'+safe(x.state)+' · '+new Date(x.updated).toLocaleDateString('en-GB')+'</p></div><button type=button data-open="'+safe(x.id)+'">'+(x.state==='Draft'?'Resume':'View record')+'</button></section>').join('')||'<p>No matching assessments.</p>'
 el('#piList').querySelectorAll('button').forEach(b=>b.onclick=async()=>{
 b.disabled=true
 try{const x=await tool('piaRead',{id:b.dataset.open});if(box.isConnected)openDraft(x,x.meta.state==='Draft'?(invalid(x.data)[0]??10):10)}
 catch(e){alert(e.message);b.disabled=false}
 })
 }
 el('#findPIA').oninput=paint;paint()
 }
 }catch(err){if(box.isConnected)box.textContent=err.message}
}
function start(w,s){
 const v=s.after||s.v
 const flow=x=>fields.map((label,i)=>label+' · '+x[i]).join('\n')
 openDraft(draft({name:(w.activity+' / '+v[2]).slice(0,120),org:w.name,kind:s.after?'System change':'Process change',summary:s.after?'Current processing\n'+flow(s.before)+'\n\nProposed processing\n'+flow(v):'Review the proposed changes to '+w.activity,if1:flow(v)}),0)
}
document.addEventListener('change',e=>{if(root()&&currentPIA?.dirty&&e.target.closest('header')){e.stopPropagation();e.target.value=String(current);alert('Save your assessment before switching reviews.')}},true)
function openDraft(x,i){currentPIA=x;showRoot();draw(x,i)}
function draw(x,i){
 const d=x.data,box=root(),locked=x.meta.state!=='Draft'
 if(!box||currentPIA!==x)return
 const nav=active(d)
 if(!nav.includes(i))i=1
 x.page=i
 const navHtml=()=>nav.map((v,j)=>jump(v,(v===10?'':gaps(d,v).length?(j+1)+' · ':'✓ ')+steps[v],v===i?'primary':'')).join('')
 const lead=()=>'<div class=piActions><button type=button id=piHome>← All assessments</button><span id=piMsg role=status>'+safe(locked?'Locked record':x.dirty?'Unsaved changes':'Saved · version '+x.meta.version)+'</span>'+(locked?'':'<button type=button id=piSave>Save draft</button>')+'</div>'
 box.innerHTML=lead()+(locked?'':'<div class=piNav>'+navHtml()+'</div>')+'<div id=piPage>'+(i===10?'':'<small>Step '+(nav.indexOf(i)+1)+' of '+nav.length+' · '+safe(d.name||'New assessment')+'</small><h1>'+steps[i]+'</h1>')+pageBody(d,i,x.meta)+'</div>'+
 (locked?'':'<div class=piActions>'+(i?jump(nav[nav.indexOf(i)-1],'Back'):'')+(i<10?'<button class=primary id=piNext>Save and continue →</button>':'')+'</div>')
 window.scrollTo(0,0)
 if(el("#p_org")&&reviews[current])el("#p_org").readOnly=true
 const msg=s=>{if(box.isConnected&&el('#piMsg'))el('#piMsg').textContent=s}
 function mark(){x.dirty=true;msg('Unsaved changes')}
 async function save(state='Draft'){
 if(locked||!x.dirty&&state==='Draft')return true
 if(x.busy)return false
 if(!d.name?.trim()||!d.org?.trim()||!d.kind){msg('Add the project name, organisation and type.');alert('Enter a proposal name, organisation and type first.');return false}
 x.busy=true;box.inert=true;msg('Saving…')
 try{
 const result=await tool('piaSave',{id:x.meta.id,version:x.meta.version,state,data:d})
 x.meta=result.meta;x.dirty=false;msg('Saved · version '+x.meta.version);return true
 }catch(err){msg('Save failed. Your edits are still here.');alert('Unable to save. '+err.message);return false}
 finally{x.busy=false;box.inert=false}
 }
 function signReset(){
 if(i>=9||!Object.keys(d).some(k=>k.startsWith('sign')&&d[k]))return true
 if(!confirm('Changing the assessment clears the four decision records. Continue?'))return false
 for(const k of Object.keys(d))if(k.startsWith('sign'))delete d[k]
 return true
 }
 box.querySelectorAll('[data-key]').forEach(input=>input.oninput=()=>{
 const k=input.dataset.key
 if(!signReset()){if(input.type==='checkbox')input.checked=d[k]==='Yes';else input.value=val(d,k);return}
 const answer=input.type==='checkbox'?(input.checked?'Yes':'No'):input.value
 if(k==='path'&&answer==='Screen only'&&Object.keys(d).some(key=>/^(n|cr|if|i|c|o|extra)\d/.test(key)&&d[key])){
 if(!confirm('This will omit detailed assessment sections from the screening report. Continue?')){input.value=d.path;return}
 }
 d[k]=answer;mark()
 if(i===1){
 if(triggered(d).length||!screenDone(d)){d.path='Full assessment';el('#p_path').value=d.path}
 el('#screenTip').textContent=screenTip(d)
 el('#pathChoice').hidden=!screenDone(d)||!!triggered(d).length
 el('#legalBox').hidden=!short(d)
 }
 if((i===5||i===7)&&!k.includes('_')){
 if(answer==='High'){d[k+'_flag']='Yes';input.closest('section').querySelector('input[type=checkbox]').checked=true}
 const ref=el('#p_'+k+'_ref')
 ref.parentElement.firstChild.textContent=answer==='Not applicable'?'Key controls (optional)':'Key controls'
 }
 })
 box.querySelectorAll('[data-page]').forEach(b=>b.onclick=async()=>{if(await save())draw(x,+b.dataset.page)})
 el('#piHome').onclick=async()=>{if(!x.dirty||!x.meta.version&&!d.name?.trim()&&confirm('Discard this unnamed draft?')||await save())home()}
 if(!locked)el('#piSave').onclick=async()=>{if(await save()){const y=window.scrollY;draw(x,i);window.scrollTo(0,y)}}
 if(i<10)el('#piNext').onclick=async()=>{if(await save()){const a=active(d);draw(x,a[a.indexOf(i)+1])}}
 if(i===8){
 el('#addIssue').onclick=()=>{
 const label=prompt('Describe the additional privacy issue')?.trim()
 if(!label)return
 if(label.length>300)return alert('Use a shorter description.')
 const key=Array.from({length:20},(_,i)=>'extra'+(i+1)).find(k=>!d[k])
 if(!key)return alert('The limit is 20 additional issues.')
 if(!signReset())return
 d[key]=label;mark();draw(x,i);el('#p_'+key+'_people').focus()
 }
 box.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{
 if(!confirm('Remove this extra risk and its treatment?')||!signReset())return
 const key=b.dataset.remove
 for(const k of Object.keys(d))if(k===key||k.startsWith(key+'_'))delete d[k]
 mark();draw(x,i)
 })
 box.querySelectorAll('[data-idea]').forEach(b=>b.onclick=()=>{
 const f=el('#p_'+b.dataset.risk+'_options')
 f.value=[f.value,solutions[+b.dataset.idea]].filter(Boolean).join('\n');f.oninput();f.focus()
 })
 }
 if(i===10){
 el('#printPIA').onclick=()=>window.print()
 if(el('#finalPIA'))el('#finalPIA').onclick=async()=>{
 if(invalid(d).length||!confirm('Lock this record? Future changes require a new revision.'))return
 if(await save(short(d)?'Screened':'Recorded'))draw(x,10)
 }
 if(el('#revise'))el('#revise').onclick=()=>{
 const revised={...d,name:(d.name.slice(0,103)+' (revision)'),date:todayCAT()}
 for(const k of Object.keys(revised))if(k.startsWith('sign'))delete revised[k]
 openDraft(draft(revised),0)
 }
 }
}
window.addEventListener('beforeunload',e=>{if(root()&&currentPIA?.dirty){e.preventDefault();e.returnValue=''}})
document.addEventListener('click',e=>{
 if(!root()||!e.target.closest('header,aside'))return
 if(currentPIA?.busy||currentPIA?.dirty&&!confirm('Leave without saving these changes?')){e.preventDefault();e.stopImmediatePropagation()}
},true)
return {home,start,catalog:()=>sets.slice(1).map((a,i)=>[steps[i+1],a.map(k=>prompts[k])]),sets,issues,screenDone,short,invalid,report}
})()

window.Practice=(()=>{
const e=x=>safe(x),btn=(text,handler,id='')=>'<button '+(id?'id="'+id+'"':'')+' onclick="'+handler+'">'+text+'</button>'
function nav(p){
 const go=(k,label)=>btn(label,"Engine.open('"+k+"')",'eng'+k)
 const group=(title,items,open=true)=>'<details '+(open?'open':'')+'><summary>'+title+'</summary>'+items+'</details>'
 const links=[['Client portfolio','Practice.portfolio()','portfolioNav'],['Deadlines & calendar','desk()','deskNav'],['Privacy operations','operations()','opsNav'],['Data map & simulations','twin()','mapNav']]
 const modules=['Individual requests','Incidents','Supplier reviews','Retention reviews','Change reviews','Policy reviews']
 const block=links.map(a=>btn(...a)).join('')+modules.map((x,i)=>btn(x,'Practice.caseType('+i+')')).join('')
 el('nav').innerHTML=group('Workspaces',btn('Overview','show(0)','overviewNav')+btn('Company self-assessment','Practice.self()','selfNav')+btn('Add client or activity','show(4)')+btn('Workspace access','panel(\'team\')','team'))+
 group('DPO services',block,sessionStorage.getItem('practiceView')==='dpo')+
 group('Assessments',btn('Assessment library','Risk.home()','riskNav')+go('My','My assessments')+go('Builder','Template builder')+go('Completed','Completed assessments')+btn('Privacy impact (PIA)','PIA.home()','piaNav')+btn('Guided privacy review','show(1)','guidedNav')+btn('Action plan','show(2)','actionNav')+btn('Privacy report','show(3)','reportNav'))+
 group('Risk management',go('Risk','Enterprise risk register')+go('Control','Controls library')+go('Action','Action tracker')+go('Directory','Organisation directory'))+
 group('Resources',go('Evidence','Evidence library')+btn('My evidence','panel(\'list\')','list')+btn('Privacy library','panel(\'library\')','library')+btn('Save history','panel(\'history\')','history')+btn('School simulator demo','demo()'))
 const active=el('#'+['overviewNav','guidedNav','actionNav','reportNav'][p]);if(active)active.classList.add('active')
 let sel=el('header select')
 if(sel){
 sel.insertAdjacentHTML('beforeend','<option value="-1" '+(current<0?'selected':'')+'>Independent records</option>')
 sel.onchange=()=>{if(!Risk.leave()||!Engine.leave()){sel.value=current;return}pick(+sel.value)}
 }
 Risk.loadBrand().catch(()=>{})
}
function pick(i){current=i;step=0;show(0)}
function self(){
 sessionStorage.setItem('practiceView','self');activate('selfNav')
 const w=reviews[current]
 el('article').innerHTML='<small>Company self-assessment</small><h1>Check your own business</h1><p>Start with one process, such as taking customer orders. Use fictional details in this development site.</p>'+
 '<div class=prGrid>'+[
 ['1 · Check your practices','Answer eight questions for a quick check, or use the Zimbabwe review for more detail.',btn('Quick check','Practice.begin(\'quick\')')+btn('Zimbabwe review','Practice.begin(\'ZW1\')')],
 ['2 · Back up your answers','Record a policy, log or test as evidence. Mark anything uncertain for follow-up.',w?btn('Continue '+e(w.activity),'show(1)'):btn('Start a review','show(4)')],
 ['3 · Plan and share','Assign owners and dates. Print the report or invite a DPO to review your client workspace.',(w?btn('Action plan','show(2)')+btn('Report','show(3)'):'')+btn('Workspace access','panel(\'team\')')]
 ].map(([a,b,c])=>'<section><h2>'+a+'</h2><p>'+b+'</p>'+c+'</section>').join('')+'</div><section><h2>Planning something new?</h2><p>Assess a launch, supplier or change before making a decision.</p>'+btn('Browse assessments','Risk.home()')+'</section>'
}
function begin(scope){
 let w=reviews[current];show(4);let f=el('#start');f.elements.scope.value=scope
 if(w?.orgId){f.elements.existing.value=w.orgId;f.elements.existing.onchange()}
 f.elements.activity.focus()
}
function caseType(i){
 operations()
 let f=el('#caseform');if(!f)return
 f.elements.type.selectedIndex=i;f.elements.type.onchange();f.elements.title.focus()
}
function welcome(){
 el('article').insertAdjacentHTML('afterbegin','<div class="prWelcome row"><div><small>Choose your workspace</small><h2>Who are you assessing?</h2></div>'+btn('My company','Practice.self()')+btn('My DPO clients','Practice.portfolio()')+'</div>')
}
async function portfolio(){
 sessionStorage.setItem('practiceView','dpo')
 activate('portfolioNav')
 el('article').innerHTML='<div id=portfolio><small>DPO services · Practice overview</small><h1>Client portfolio</h1><p>Review deadlines, assessment progress and decisions across organisations you manage. Invited workspaces are under Workspace access. Use fictional details only.</p><div class=row>'+btn('+ Add a client','show(4)')+btn('Deadline calendar','desk()')+btn('Workspace access','panel(\'team\')')+btn('Independent records','Practice.independent()')+'</div><div id=book role=status>Loading assessment records…</div></div>'
 const box=el('#book')
 try{
 const [{rows},{items}]=await Promise.all([tool('riskList',{portfolio:true}),tool('piaList',{portfolio:true})])
 if(!box.isConnected)return
 const clients=reviews.filter(w=>orgRows(w)[0]===w)
 const groups=clients.map(w=>{
 let id=w.orgId,acts=orgRows(w),records=[...rows,...items].filter(a=>a.client===id),events=reminders(acts),due=events.filter(a=>a.due).sort((a,b)=>a.due.localeCompare(b.due)),late=events.filter(a=>urgency(a.due)==='Overdue').length
 let waiting=records.filter(r=>r.state==='Pending').length,returned=records.filter(r=>r.state==='Returned').length,high=records.reduce((n,r)=>n+(r.high||0),0)
 return {w,acts,records,due,late,waiting,returned,high}
 }).sort((a,b)=>b.late-a.late||b.returned-a.returned||b.waiting-a.waiting)
 const total=k=>groups.reduce((s,g)=>s+g[k],0)
 box.innerHTML='<div class=prGrid>'+[[groups.length,'Clients'],[total('late'),'Overdue reminders'],[total('waiting'),'Awaiting signatures'],[total('returned'),'Returned']].map(([n,k])=>'<section><small>'+k+'</small><h1>'+n+'</h1></section>').join('')+'</div><div class=row><input id=clientSearch type=search placeholder="Find client or assessment" aria-label="Find client or assessment"><select id=filterClients aria-label="Client priorities"><option>All clients</option><option>Overdue</option><option>Awaiting signatures</option><option>Returned</option><option>High residual risk</option></select></div><div id=clientRows></div><p>High risk counts include assessment versions with recorded ratings. Register dates are commitments, not verified task closures. Older records without client IDs remain under Independent records.</p>'
 function draw(){
 let q=el('#clientSearch').value.toLowerCase(),f=el('#filterClients').selectedIndex
 el('#clientRows').innerHTML=groups.filter(g=>[true,g.late,g.waiting,g.returned,g.high][f]&&[g.w.name,...g.acts.map(a=>a.activity),...g.records.map(a=>a.name)].join(' ').toLowerCase().includes(q)).map(({w,acts,records,due,late,waiting,returned,high})=>{
 const i=reviews.indexOf(w)
 return '<section class=prClient><div class=row><div><small>Client · '+e(w.orgId.slice(-5))+'</small><h2>'+e(w.name)+'</h2></div>'+btn('Open client','Practice.pick('+i+')')+'</div><p>'+acts.length+' privacy reviews · '+records.length+' assessments · '+waiting+' pending · '+returned+' returned · '+high+' high residual risks</p><p><b>'+late+' overdue</b> · '+(due.length?'Earliest reminder · '+e(due[0].label)+' · '+e(due[0].due):'No dated reminders')+'</p>'+
 '<details><summary>Activities and assessment status</summary>'+acts.map(a=>'<p>'+e(a.activity)+' · '+a.a.filter(Boolean).length+' answered · '+a.a.filter(issue).length+' gaps '+btn('Open','Practice.pick('+reviews.indexOf(a)+')')+'</p>').join('')+records.map(r=>'<p>'+e(r.name)+' · '+e(r.kind)+' · '+e(r.state)+(r.due?' · First action due '+e(r.due):'')+'</p>').join('')+'</details><div class=row>'+btn('Assessments','Practice.pick('+i+');Risk.home()')+btn('PIAs','Practice.pick('+i+');PIA.home()')+btn('Deadlines','Practice.pick('+i+');desk('+i+')')+btn('New activity','Practice.pick('+i+');Practice.begin(\'ZW1\')')+'</div></section>'
 }).join('')||'<section>No matching clients. Add a client by creating their first privacy review.</section>'
 }
 el('#clientSearch').oninput=draw;el('#filterClients').onchange=draw;draw()
 }catch(err){box.textContent=err.message}
}
function independent(){pick(-1);Risk.home()}
return {portfolio,nav,self,pick,begin,caseType,welcome,independent}
})()
const fs=require('fs'),assert=require('node:assert/strict')
const els={},mem={},stub={getItem:k=>mem[k],setItem:(k,v)=>mem[k]=v,removeItem:k=>delete mem[k]}
global.window={scrollTo(){}}
global.document={querySelector:s=>els[s]??={outerHTML:'svg',insertAdjacentHTML(_,x){this.innerHTML+=x}},querySelectorAll:()=>[]}
global.Practice={nav(){},welcome(){}}
global.Risk={loadBrand:async()=>{}}
global.sessionStorage=stub
global.localStorage=stub
mem['hunhu.id']='synthetic'
let saved={version:0,reviews:[]}
global.fetch=async(url,req)=>{
 assert.equal(req.headers.Authorization,'Bearer synthetic')
 if(req.method==='PUT'){
 const v=JSON.parse(req.body)
 assert.equal(v.version,saved.version)
 saved={...v,version:v.version+1}
 }
 return {ok:true,json:async()=>structuredClone(saved)}
}
const src=fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('</script>')[0]
const mod=fs.readFileSync(require('path').join(require('path').dirname(process.argv[2]),'workflows.js'),'utf8')
eval('(async()=>{'+mod+'\n'+src.replace(/boot\(\)\s*$/,'')+`
await boot()
assert.match(els.header.innerHTML,/Cloud workspace/)
reviews.push({name:'Clinic',activity:'Recruitment',a:[{answer:2,ref:''}]})
assert(await persist())
reviews=[]
await boot()
assert.equal(reviews[0].activity,'Recruitment')
show(2)
assert.match(els.article.innerHTML,/1 actions open/)
show(3)
assert.match(els.article.innerHTML,/Recruitment/)
reviews[0].framework="ZW1";reviews[0].flags=Object.keys(flags);show(0);assert.equal(questions.length,41);move(40);assert.match(els.article.innerHTML,/41 of 41/);reviews[0].flags=[];show(0);assert.equal(questions.length,34)
reviews[0].revision=2;show(0);assert.equal(questions.length,40);reviews[0].flags=Object.keys(flags);show(0);assert.equal(questions.length,47);assert.equal(compareFlow(["a","b","c","d","3","no"],["a","b","c","e","6","yes"]).length,3);assert.equal(displayName("0123456789-Original.txt"),"Original.txt");show(3);assert.match(els.article.innerHTML,/Evidence-linked score/)
assert.match(els.article.innerHTML,/Management summary/);assert.equal(optionTitle("b",{a:"My file.pdf",b:"My file.pdf"}),"My file.pdf · copy 2 of 2")
const w=reviews[0];w.orgId=id32()
w.flows=[{id:id32(),v:['Staff','Salary','HR portal','Zimbabwe','6','no']}]
reviews.push({name:'Clinic',activity:'Payroll',orgId:w.orgId,flows:[{v:['Staff','Salary','HR portal','Zimbabwe','6','no']}],a:[]})
reviews.push({name:'Clinic',activity:'Private',orgId:id32(),flows:w.flows,a:[]})
assert.equal(routes(w).length,2)
assert.match(diagram(w),/2 flow/)
assert.doesNotMatch(diagram(w),/Private/)
assert.match(diagram(w,'absent-system'),/No routes match/)
assert.match(diagram(w,'HR portal'),/HR portal/)
assert.match(routeGraphic(['A','B','C','D','6','no']),/Stored in/)
assert.match(sampleMap(true),/Example only/)
assert.equal(upstream({flows:[{id:'one'}]},{parentId:'one'}).id,'one')
assert(!routeGraphic(['<b>test</b>','B','C','D']).includes('<b>test</b>'))
const changes=assessDelta(w.flows[0].v,['Patients','Health history','AI portal','Kenya','24','yes'])
assert.equal(changes.length,8)
assert.equal(w.flows[0].v[2],'HR portal')
const task=addTask(w,'Incident','Run a drill','','Privacy lead','2020-01-01')
assert.equal(dueState(task),'Overdue')
task.state='Closed';assert.equal(dueState(task),'Closed')
assert.match(appendices(w),/Run a drill/)
assert(await persist());await sync();assert.equal(reviews[0].tasks[0].state,'Closed')
const scope={framework:'ZW1',flags:Object.keys(flags),revision:2}
selectFramework(scope)
const original=questions.map(q=>q[0])
selectFramework({...scope,revision:3})
assert.deepEqual(questions.map(q=>q[0]),original)
for(const title of Object.keys(clarifications))assert(original.includes(title),title)
assert.match(questions.find(q=>q[0]==='Children')[5],/10[(]5[)]/)
const before=['Staff','Names','HR','Zimbabwe','6','no'],after=['Staff','Names','HR','Zimbabwe','18','yes']
const est=forecast(before,after,100,12,2)
assert.deepEqual([est.before,est.after,est.delta,est.automated],[600,1200,600,1200])
assert.equal(forecast(after,before,50,24,0).delta,-600)
assert.equal(expiry('2024-01-31','1'),'2024-02-29')
assert.equal(expiry('2024-02-29','12'),'2025-02-28')
assert.equal(milestones('Incident',{aware:'2026-12-31T10:30',level:'Yes'})[1][0],'2027-01-03T10:30')
assert(caseProblem('Retention review',{trigger:'2026-12-01',months:'1',hold:'Yes'}))
assert(caseProblem('Supplier review',{verdict:'Approved',contract:'Missing'}))
assert(caseProblem('Individual request',{identity:'Pending'}))
assert.equal(urgency(todayCAT()),'Today')
assert.equal(urgency('2011-01-01'),'Overdue')
assert.match(rating({remaining:'4',effect:'5'}),/Escalate/)
assert.doesNotMatch(calendar([{due:'2027-01-01',label:'PRIVATE'}]),/PRIVATE/)
assert.match(calendar([{due:'2027-01-01T00:30'}]),/20261231T223000Z/)
const sample={name:'Test',activity:'Example',a:[{answer:0,ref:'file',attachment:'key'},{answer:4,ref:'reason'}]}
questions=Array(3).fill([])
assert.match(score(sample),/50%/)
assert.doesNotMatch(score({...sample,a:[{answer:0,ref:'manual'}]}),/50%/)
global.fetch=async()=>({ok:false,status:422,json:async()=>({message:'Run OCR first'})})
await assert.rejects(tool('upload'),/Run OCR first/)
console.log('Cloud, map, scenario and operations checks passed')
})()`)


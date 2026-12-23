const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict')
const users=JSON.parse(process.env.TEST_USERS)
assert(users.length===2 && users.every(u=>/^hunhu-qa-[a-f0-9]{14}@example\.invalid$/.test(u.email)),'Use two new isolated synthetic test users only')
const passed=[],errors=[],alerts=[]
let step='launch'
function pass(label){passed.push(label);fs.writeFileSync('out',passed.join(','))}
async function run(){
 const b=await chromium.launch({executablePath:await require('@sparticuz/chromium').executablePath(),args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']})
 try{
 async function login(user,mobile=false){
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1360,height:920}})
 p.setDefaultTimeout(18000)
 p.on('pageerror',e=>errors.push(e.name))
 p.on('dialog',async d=>{if(d.type()==='alert')alerts.push(d.message().slice(0,100));await d.accept(d.type()==='prompt'?'Synthetic review note':undefined)})
 step='login';await p.goto('https://dev.d3kunbps9mmt85.amplifyapp.com/')
 await p.getByRole('button',{name:'Sign in',exact:true}).click()
 await p.fill('#login [name=email]',user.email);await p.fill('#login [name=pw]',user.pw)
 await p.click('#login button');await p.waitForSelector('#team')
 return p}
 const p=await login(users[0]);pass('login')
 let click=s=>p.locator(s).first().click()
 step='standalone';await click('#piaNav');await click('#newPIA')
 await p.fill('#p_org','Example clinic');await p.fill('#p_name','Patient portal');await p.selectOption('#p_kind','System change');await p.fill('#p_lead','Service owner');await p.fill('#p_summary','Add appointment scheduling')
 const next=async n=>{await click('#piNext');await p.waitForSelector(n)}
 await next('#p_sq1')
 for(let i=1;i<=12;i++)await p.selectOption('#p_sq'+i,'No')
 await p.selectOption('#p_path','Screen only');await p.fill('#p_reason','No new use');await p.fill('#p_legal','Review the notice')
 await next('#finalPIA');await click('#finalPIA');await p.waitForSelector('#revise');pass('screen-only')
 step='revision';await click('#revise');await next('#p_sq12');await p.selectOption('#p_sq12','Yes')
 assert(await p.locator('#pathChoice').isHidden());await next('#p_n1');pass('full-trigger')
 step='draft';await p.fill('#p_n1','Scheduling appointments');await click('#piSave')
 await p.waitForFunction(()=>document.querySelector('#piMsg').textContent.startsWith('Saved'))
 await p.reload();await click('#piaNav');await p.getByText('Resume',{exact:true}).click();await p.waitForSelector('#p_n1')
 assert.equal(await p.inputValue('#p_n1'),'Scheduling appointments');pass('resume')
 const fillPage=async()=>p.evaluate(()=>{
 for(let field of document.querySelectorAll('#piPage [data-key]')){
 if(field.type==='checkbox'||field.value)continue
 field.value=field.tagName==='SELECT'?field.options[1].value:field.type==='date'?'2027-02-01':'Synthetic reference'
 field.dispatchEvent(new Event('input',{bubbles:true}))
 }})
 for(const selector of ['#p_if1','#p_cr1','#p_i1','#p_c1','#p_o1','#p_sq12_people']){
 step=selector;await fillPage()
 if(selector==='#p_o1'){assert.equal(await p.locator('#piPage textarea[id^="p_c"]:not([id$="_note"])').count(),31);await p.check('#piPage input[type=checkbox] >> nth=0')}
 await next(selector)
 }
 assert(await p.locator('#p_c1_people').isVisible());pass('compliance-treatment')
 step='safeguard';await p.locator('#piPage summary').first().click();await click('[data-idea]');await fillPage();await next('#p_sign0_person')
 step='sign';await fillPage();await next('#finalPIA')
 assert((await p.innerText('#piPage')).includes('All four approvals recorded'));assert((await p.pdf({format:'A4'})).length>15000)
 await click('#finalPIA');await p.waitForSelector('#revise');pass('report-lock')
 step='isolation';const q=await login(users[1],true);await q.click('#piaNav');await q.waitForSelector('#newPIA')
 assert(!(await q.innerText('article')).includes('Patient portal'));await q.click('#newPIA');assert(await q.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));pass('owner-isolation-mobile')
 step='records';await click('#piHome');await p.waitForSelector('[data-open]')
 assert.equal(await p.locator('[data-open]').count(),2)
 await click('[data-open]');await p.waitForSelector('#revise')
 assert.equal(errors.length,0);pass('PASS')
 }finally{await b.close()}}
run().catch(e=>{pass('FAIL-'+step+'-'+e.name+'-'+(errors[0]||'none')+'-'+'redacted');process.exitCode=1})


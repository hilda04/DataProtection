const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict')
const users=JSON.parse(process.env.TEST_USERS)
assert(users.length===2 && users.every(u=>/^hunhu-qa-[a-f0-9]{14}@example\.invalid$/.test(u.email)),'Use two new isolated synthetic test users only')
const passed=[],errors=[],alerts=[]
let code='',step='launch'
function pass(label){passed.push(label);fs.writeFileSync('out',passed.join(','))}
async function run(){
 const b=await chromium.launch({executablePath:await require('@sparticuz/chromium').executablePath(),args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']})
 try{
 async function login(user,mobile=false){
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1360,height:920}})
 p.setDefaultTimeout(30000)
 p.on('pageerror',e=>errors.push(e.name))
 p.on('dialog',async d=>{if(d.type()==='alert')alerts.push(d.message().slice(0,100));await d.accept(d.type()==='prompt'?code:undefined)})
 step='login';await p.goto('https://dev.d3kunbps9mmt85.amplifyapp.com/')
 await p.getByRole('button',{name:'Sign in',exact:true}).click()
 await p.fill('#login [name=email]',user.email);await p.fill('#login [name=pw]',user.pw)
 await p.click('#login button');await p.waitForSelector('#team')
 return p}
 const p=await login(users[0]);pass('login')
 let click=s=>p.locator(s).first().click()
 step='types';await click('#riskNav');await p.waitForSelector('#newRisk');assert.equal(await p.locator('.rCard').count(),10)
 step='brand';await click('#ra summary')
 const img=await p.evaluate(()=>{let c=document.createElement('canvas');c.width=800;c.height=100;c.getContext('2d').fillText('Test clinic',30,40);return c.toDataURL().split(',')[1]})
 await p.setInputFiles('#logo',{name:'Synthetic.png',mimeType:'image/png',buffer:Buffer.from(img,'base64')});await click('#storeBrand');await p.waitForSelector('#ra .rb',{state:'attached'});pass('brand')
 await click('#type2')
 const field=(k,v)=>p.fill('[data-k="'+k+'"]',v)
 step='upload';await p.setInputFiles('#file',{name:'Clinic BRD.txt',mimeType:'text/plain',buffer:Buffer.from('Fictional patient portal for booking appointments. A supplier will store phone numbers and appointment dates. Staff can download all bookings to shared computers. Customers receive appointment details by text message. The system must support 24 hour access and will replace the paper booking register.')})
 await click('#upload')
 await p.waitForFunction(()=>document.querySelector('#accept0')||document.querySelector('#progress')?.textContent.startsWith('File saved') ,null,{timeout:60000})
 if(await p.locator('#accept0').count()){
 await click('#accept0');while(await p.locator('#skip0').count())await click('#skip0');pass('AI')
 }else{pass('manual-fallback');await click('#add');await field('risk','Outage');await field('action','Test backups');await field('background','A clinic');await field('objectives','Improve bookings')}
 step='register';await click('#add');await click('#del1')
 for(let [k,v] of Object.entries({name:'Clinic launch',org:'Clinic',lead:'Sponsor',owner:'Operations',responsible:'IT',due:'2027-02-01',emails:users[1].email}))await field(k,v)
 for(let [k,v] of Object.entries({p:'4',i:'5',rp:'2',ri:'3'}))await p.selectOption('[data-k="'+k+'"]',v)
 assert((await p.innerText('.levels')).includes('Very high'))
 await click('#save');await p.waitForFunction(()=>document.querySelector('#saveStatus').textContent.includes('version'))
 await click('#back');await click('#row0');await click('#submit')
 step='submission';code=await p.inputValue('#code');pass('resume-submit')
 const q=await login(users[1],true);step='review';await q.click('#riskNav');await q.click('#openReview');await q.waitForSelector('#approve')
 assert(await q.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));pass('mobile')
 await q.fill('[data-k=name]','Reviewer');await q.fill('[data-k=role]','Manager');await q.check('#consent');await q.click('#approve')
 step='signature';await q.waitForSelector('#approve',{state:'detached'});await click('#refresh');await p.waitForSelector('#revise')
 assert((await p.innerText('#rPaper')).includes('Approved'));assert.equal(await p.locator('#rPaper img').count(),1)
 assert((await p.pdf({format:'A4'})).length>15000);pass('approved-pdf')
 await click('#revise');await p.waitForSelector('#save');assert.equal(errors.length,0);pass('PASS')
 }finally{await b.close()}}
run().catch(e=>{pass('FAIL-'+step+'-'+e.name+'-'+(errors[0]||'none')+'-'+alerts.length);process.exitCode=1})

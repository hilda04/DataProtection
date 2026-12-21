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
 p.on('dialog',async d=>{if(d.type()==='alert')alerts.push(d.message().slice(0,45));await d.accept(d.type()==='prompt'?'Synthetic review note':undefined)})
 step='login';await p.goto('https://dev.d3kunbps9mmt85.amplifyapp.com/')
 await p.getByRole('button',{name:'Sign in',exact:true}).click()
 await p.fill('#login [name=email]',user.email);await p.fill('#login [name=pw]',user.pw)
 await p.click('#login button');await p.waitForSelector('#team')
 return p}
 const p=await login(users[1]);pass('login')
 let click=s=>p.locator(s).first().click()
 async function create(name){
 await p.getByText('+ New review').click()
 await p.fill('[name=org]',name);await p.fill('[name=activity]','Adult registration')
 await click('#start .primary');await p.waitForSelector('#question')}
 step='scope-v3';await create('QA-Clinical')
 await p.getByText(/Question 1 of 47/i).waitFor()
 const q=await login(users[1],true);step='mobile'
 await q.getByText(/revision 3/).first().waitFor()
 await q.locator('nav button').nth(1).click()
 await q.waitForSelector('#question')
 pass('revision3-mobile')
 step='pdf';const doc=await b.newPage()
 await doc.setContent('<h1>Adult registration</h1><p>Patients give a phone number to book a visit.</p><div style="break-before:page">Adult registration records in ValeDesk are held in Zimbabwe for 84 months. The purpose of collecting the phone number is to confirm appointments. No automated decisions are made.</div>')
 const file=await doc.pdf({format:'A4'});await doc.close()
 await p.getByText('Check evidence',{exact:true}).click()
 const upload=async(name,buffer,mimeType)=>{
 await p.setInputFiles('#file',{name,mimeType,buffer})
 await click('#upload');await p.locator('#chosen option').filter({hasText:name}).waitFor({state:'attached',timeout:36000})}
 await upload('Clinical register 2026.pdf',file,'application/pdf');pass('pdf')
 step='compare';await upload('Clinical policy.txt',Buffer.from('The purpose of collecting a phone number is to confirm patient appointments. Adult registration records in ValeDesk are retained for 24 months.'),'text/plain')
 await p.selectOption('#chosen',{label:'Clinical register 2026.pdf'});await p.selectOption('#second',{label:'Clinical policy.txt'})
 await click('#analyse');await p.waitForSelector('#accept',{timeout:35000})
 assert((await p.innerText('#insight')).includes('AI draft'));pass('compare')
 step='link';await click('#accept');await click('[name=answer][value="0"]');await click('#question .primary')
 await p.getByText(/Question 2 of/i).waitFor();await p.reload()
 await p.getByText('2%',{exact:true}).first().waitFor();pass('link-score')
 step='conflict';alerts.length=0
 await q.locator('[name=answer][value="2"]').click();await q.click('#question .primary')
 await q.waitForTimeout(2500);assert(alerts.some(x=>x.includes('Another save')));pass('stale-write')
 step='draft';await click('#mapNav');await click('#prefill');await p.selectOption('#sourceFile',{label:'Clinical register 2026.pdf'})
 await click('#extract');await p.locator('#proof').getByText('Clinical register 2026.pdf').waitFor({timeout:35000});pass('draft')
 step='unlink';await click('#list')
 await p.locator('section').filter({hasText:'Clinical register 2026.pdf'}).locator('.remove').click()
 await p.getByText('Clinical register 2026.pdf',{exact:false}).waitFor({state:'detached'})
 await click('.remove');await p.waitForSelector('.remove',{state:'detached'})
 await p.reload();await p.getByText('0%',{exact:true}).first().waitFor()
 pass('unlink');assert.equal(errors.length,0);pass('PASS')
 }finally{await b.close()}}
run().catch(e=>{pass('FAIL-'+step+'-'+e.name+'-'+(errors[0]||'none')+'-'+'redacted');process.exitCode=1})

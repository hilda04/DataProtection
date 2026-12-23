const fs=require('node:fs'),assert=require('node:assert/strict')
const document={addEventListener(){}},window=document,safe=x=>String(x).replaceAll('<','&lt;')
const api=eval(fs.readFileSync(process.argv[2]||'web/pia.js','utf8')+'\nPIA')
assert.deepEqual(api.sets.map(x=>x.length),[0,12,5,2,5,10,31,6])
const d={name:'Trial',org:'Fictional',kind:'New product',lead:'Service owner',date:'2027-01-01',summary:'<test>',reason:'Reason',legal:'Check',path:'Screen only'}
assert(!api.short(d))
for(const k of api.sets[1])d[k]='No'
assert(api.short(d));assert.deepEqual(api.invalid(d),[])
for(const k of api.sets[1]){
 const x={...d,[k]:'Yes'}
 assert(!api.short(x))
 assert.deepEqual(api.issues(x),[k]);assert(api.invalid(x).includes(8));assert(api.invalid(x).includes(9))
}
const full={...d,sq3:'Yes',sq12:'Yes',c1_flag:'Yes',extra1:'Technical change'}
assert.deepEqual(api.issues(full),['sq3','sq12','c1','extra1'])
const report=api.report(full,{state:'Draft'})
assert(!report.includes('<test>'));assert(report.includes('Technical change'))
console.log('PIA schema, all screening triggers, short path, risk register and report passed')
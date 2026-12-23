const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const src=fs.readFileSync('web/risk.js','utf8')
const env={window:{addEventListener(){}},document:{addEventListener(){}},safe:x=>String(x??'')}
vm.runInNewContext(src.replace('return {home,loadBrand,leave}','return {types,library,signals,guide,checks,assessmentSummary,score}'),env)
const {types,library,signals,guide,checks,assessmentSummary,score}=env.window.Risk
assert.equal(new Set(library.map(t=>t[0])).size,35)
assert.equal(new Set(library.map(t=>t[3])).size,9)
assert.equal(types.length,33)
for(const t of types){
 const d=guide(t)
 assert.equal(d.checks.length,3)
 assert(d.evidence)
 const screen=checks(d)
 d.checks.forEach((x,i)=>{assert(screen.includes(x.question));x.note='Evidence '+i;x.status='Supported'})
 const report=assessmentSummary({...d,outcome:'Proceed',conclusion:'Documented'})
 for(const x of d.checks)assert(report.includes(x.question)&&report.includes(x.note))
}
for(const [item,links] of signals)for(const name of links)assert(library.some(t=>t[0]===name),item)
for(let p=1;p<=5;p++)for(let i=1;i<=5;i++)assert(score(p,i).includes('· '+p*i+'<'))
console.log('PASS every template, category, scenario link, finding summary and matrix cell')
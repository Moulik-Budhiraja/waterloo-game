import {readFileSync,readdirSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
const items=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).sort().flatMap(f=>JSON.parse(read('design/wishlist/'+f)))
const uses=items.filter(i=>i.deps.includes('work-shifts-and-pay'))
const people=JSON.parse(read('public/assets/population.json')).people
const codes=read('tools/world/findings/spec-job-catalogue/regional.csv').trim().split(/\r?\n/).slice(1).map(line=>line.split(',')[0])
console.log('Distinct occupation codes',new Set(codes).size)
const workers=people.filter(p=>p.shift)
const count=k=>Object.fromEntries(Object.entries(Object.groupBy(workers,p=>p[k])).map(([id,ps])=>[id,ps.length]))
console.log({people:people.length,workers:workers.length,otherJobs:people.filter(p=>p.work&&!p.shift).length,shift:count('shift'),duty:count('duty'),work:count('work'),consumers:uses.length,jobs:uses.filter(i=>i.id.startsWith('job-')).length})
for(const i of uses)console.log(i.id,i.want)
for(const root of ['src','tests','tools']){
  for(const file of readdirSync(root,{recursive:true}).sort()){
    if(!/\.(ts|mjs|js|py)$/.test(file)||file.startsWith('world/findings/'))continue
    const path=root+'/'+file
    if(/\bemployment\b|\bshiftPage\b|\bsyncShift\b|\bshifts\.ts|shifts-play|shifts\.test|[Bb]iryani till|\bworking\(|\.cashier\(|\.cashier=|\.pickup=\(\)|\.shift(?:\?\.)?\[|\.shift&&|population\.json|\bduty\.ts|\bshift\.ts|\bbusDuty\b|biryaniTill|\.receipts\[duty\]/.test(read(path)))console.log('audit',path)
  }
}

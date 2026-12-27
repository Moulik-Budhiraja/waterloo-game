// Run from source. These are source populations, not simulated promotion results.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const read=path=>readFileSync(path,'utf8')
const rows=read('tools/world/findings/spec-job-catalogue/regional.csv').trim().split(/\r?\n/).slice(1).map(x=>x.split(','))
const people=JSON.parse(read('public/assets/population.json')).people
const workers=people.filter(p=>p.shift)
const counts=(items,key)=>Object.fromEntries(Object.entries(Object.groupBy(items,key)).sort().map(([name,group])=>[name,group.length]))
const items=load()
const jobs=items.filter(i=>i.id.startsWith('job-')&&i.deps.includes('work-shifts-and-pay'))
console.log({codes:new Set(rows.map(r=>r[0])).size,settings:counts(rows,r=>r[1]),people:people.length,
  workers:workers.length,overnight:workers.filter(p=>p.shift[1]>1440).length,work:counts(workers,p=>p.work),
  duty:counts(workers,p=>p.duty),jobs:jobs.length})
for(const i of items.filter(i=>i.deps.includes('careers-and-promotion')))console.log(i.id,i.want)
console.log(jobs.map(i=>i.id).sort().join('\n'))

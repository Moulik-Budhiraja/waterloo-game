import {readFileSync,readdirSync} from 'node:fs'
const rows=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).sort().flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f,'utf8')))
const uses=rows.filter(r=>r.deps.includes('work-task-kit'))
console.log(uses.length,'consumers,',uses.filter(r=>r.id.startsWith('job-')).length,'jobs')
for(const {id,want} of uses)console.log(id,want)

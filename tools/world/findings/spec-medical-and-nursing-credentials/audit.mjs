// Run from source. These are existing records and requested bindings, never live job forecasts.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const rows=readFileSync('tools/world/findings/spec-job-catalogue/regional.csv','utf8').trim().split(/\r?\n/).slice(1).map(r=>r.split(','))
const {people}=JSON.parse(readFileSync('public/assets/population.json','utf8'))
const workers=people.filter(p=>p.shift)
const owners=load().filter(i=>i.deps.includes('medical-and-nursing-credentials')).map(i=>i.id)
console.log({
  primary:new Set(rows.map(r=>r[0])).size,care:rows.filter(r=>r[1]==='care').length,
  matches:rows.map(r=>r[0]).filter(c=>['31100','31101','31102','31301','33102'].includes(c)),
  people:people.length,workers:workers.length,duties:[...new Set(workers.map(w=>w.duty))].sort(),
  owners
})

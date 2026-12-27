import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'

const town=JSON.parse(readFileSync('public/assets/population.json','utf8'))
const adults=town.people.filter(p=>p.age>=18)
const pairs=town.edges.filter(([,r])=>r==='partners')
const taken=new Set(pairs.flatMap(([a,,b])=>[a,b]))
const singles=adults.filter(p=>!taken.has(p.id))
function bucket(key,n){
  let h=0
  for(const b of Buffer.from(key))h=(Math.imul(31,h)+b)>>>0
  return h%n
}
const open=singles.filter(p=>bucket('open/'+p.id,5)!==0)
const listed=open.filter(p=>bucket('app/'+p.id,3)===0)
const risk=adults.filter(p=>taken.has(p.id)&&bucket('risk/'+p.id,20)===0)
console.log({people:town.people.length,adults:adults.length,partners:pairs.length,
  distinctPartners:taken.size,singles:singles.length,open:open.length,listed:listed.length,
  risk:risk.length,consumers:load().filter(i=>i.deps.includes('dating-and-romance')).map(i=>i.id)})

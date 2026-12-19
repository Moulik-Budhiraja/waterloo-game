// Run from the synchronized source root. These are screening counts, not unit assignments.
import {readFileSync} from 'node:fs'
import {data,plan,venues} from '../../../../tests/world.mjs'
import {homeEntries} from '../../../../src/city-homes.ts'
import {local} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'

const {households}=JSON.parse(readFileSync('public/assets/population.json','utf8'))
const styles=['home','terrace','courtyards','apartments','midrise']
const kinds=['house','detached','semidetached_house','terrace','residential','apartments']
const matches=plan.layouts.filter(({b})=>styles.includes(b.city?.style)||kinds.includes(b.kind))
const group=(rows,get)=>Object.fromEntries(Object.entries(Object.groupBy(rows,get)).map(([k,v])=>[k,v.length]))
const frontage=plan.layouts.find(({b})=>b.id===1055860429)
const doors=frontage.edges.flatMap(e=>homeEntries(frontage.b,e).map(d=>({...d,point:local(e.x,e.z,e.yaw,d.x,0)})))
console.log(JSON.stringify({
  date:data.date,blocks:data.blocks.length,layouts:plan.layouts.length,venues:venues.length,
  households:households.length,linked:households.filter(h=>h.home!=null).map(h=>[h.id,h.home,matches.find(l=>l.b.id===h.home)?.b.city?.style]),
  visited:matches.filter(l=>l.b.visit).map(l=>l.b.name),
  matches:matches.length,unique:new Set(matches.map(l=>l.b.id)).size,
  byStyle:group(matches,l=>styles.includes(l.b.city?.style)?l.b.city.style:'kindOnly'),
  byVisit:group(matches,l=>!!l.b.visit),byKind:group(matches,l=>l.b.kind),
  example:{id:frontage.b.id,levels:frontage.b.levels,doors,portals:frontage.doors.length},
  consumers:load().filter(i=>i.deps.includes('interior-layout-generator')).map(i=>i.id)
},null,2))

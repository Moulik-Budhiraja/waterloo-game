// Node 24 from source. Optional argument is an external directory of cached municipal responses.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {plan,data,phys} from '../../../../tests/world.mjs'
import {homeEntries} from '../../../../src/city-homes.ts'
import {local,insideWorld,inRing} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'
const tally=(items,fn)=>Object.fromEntries(Object.entries(Object.groupBy(items,fn)).map(([k,v])=>[k,v.length]))
const rows=[...readBuildings('.',true).rows()]
const homes=rows.filter(r=>r.attributes.type==='detached')
console.log(data.date,data.blocks.length,rows.length,tally(rows,r=>r.city),tally(homes,r=>r.attributes.era),
 tally(data.blocks.filter(b=>b.city?.style==='home'),b=>b.levels))
console.log('explicit',rows.filter(r=>/victory|wartime|veteran/i.test(r.attributes.style)).length,
 'consumers',load().filter(i=>i.deps.includes('house-victory-wartime')).map(i=>i.id))
const district=[0,1,2].flatMap(i=>JSON.parse(readFileSync('public/assets/things/kitchener-heritage-districts/'+i+'.json')))
 .filter(r=>r.raw.HERITAGE_DISTRICT==='ST MARYS HERITAGE CONSERVATION DISTRICT')
const ids=new Set(district.flatMap(r=>r.buildings))
console.log('St Marys',district.length,tally(district,r=>r.raw.PRESENT_USE),tally(district,r=>r.raw.STYLE),ids.size,
 'joined',rows.filter(r=>r.aliases.some(a=>a.source==='kitchener'&&ids.has(Number(a.feature)))).length)
const fix=n=>+n.toFixed(3)
const l=plan.layouts.find(l=>l.b.id===219957245)
console.log(l.b,l.doors.length,rows.find(r=>r.attributes.legacy===l.b.id)?.attributes)
for(const e of l.edges)for(const d of homeEntries(l.b,e)){
 console.log('entry',d,e.x,e.z,e.yaw,e.length)
 for(const v of [0,.5,1,1.8,2.4,3,4,5,6,8,10,12]){
  const [x,z]=local(e.x,e.z,e.yaw,d.x,v),y=phys.height(x,z)
  console.log('path',v,[x,y,z].map(fix),insideWorld(x,z),phys.blocked(x,y+.2,z),phys.wet(x,z))
 }
 data.streets.forEach((s,i)=>{if(s.p.some(([x,z])=>Math.hypot(x-e.x,z-e.z)<16))console.log(i,s.type,s.w,s.name,s.p.slice(0,3))})
}
if(process.argv[2])for(const name of ['addr','hazel','normandy']){
 const a=JSON.parse(readFileSync(join(process.argv[2],name+'.json'))).features
 for(const {attributes:r,geometry:g} of a){
  if(r.TYPE!=='Primary'||r.STATUS!=='Active')continue
  const x=+((g.x+80.542)*80920).toFixed(2),z=+((43.47-g.y)*111110).toFixed(2)
  const hits=plan.layouts.filter(({b})=>inRing(x,z,b.p)&&!b.holes?.some(p=>inRing(x,z,p)))
  if(!/FIR ST|STATE ST|(20|30|32|36|42|44) HICKORY|HAZEL ST|NORMANDY|8 MAPLE CRT|2 STATE CRT/.test(r.CIVIC_ADDR))continue
  console.log(r.CIVIC_ADDR,x,z,insideWorld(x,z),hits.map(({b})=>[b.id,b.city?.front&&insideWorld(...b.city.front)]),r.CODE)
 }
}
for(const n of [220676225,220676223,219957280,253517921,627465186]){
 const layout=plan.layouts.find(l=>l.b.id===n)
 const b=layout.b
 console.log('control',n,b.levels,b.city.wall.toString(16),b.city.form,b.city.front,layout.doors.length)
 for(const edge of layout.edges)for(const entry of homeEntries(b,edge)){
   console.log('edge',edge.a,edge.b,fix(edge.length),entry.w,fix(edge.yaw),insideWorld(edge.x,edge.z),
    'approaches',data.streets.flatMap((s,i)=>s.type==='approach'&&s.p.some(([x,z])=>Math.hypot(x-b.city.front[0],z-b.city.front[1])<.02)?[i]:[]))
 }
}
for(const id of [220676223,220676225,219957245,219957280]){
 const b=data.blocks.find(b=>b.id===id)
 const area=Math.abs(b.p.reduce((sum,[x,z],i)=>{
  const [u,v]=b.p[(i+1)%b.p.length]
  return sum+x*v-z*u
 },0))/2
 console.log('area',id,fix(area),b.city.wall.toString(16))
}
for(const i of [7073,7089]){
 const s=data.streets[i],[[x,z],[u,v]]=s.p
 console.log(i,s,fix(Math.hypot(x-u,z-v)))
}
console.log('era bases',tally(homes,r=>r.attributes.basis.era.confidence))
console.log('Fir road',data.streets.filter(s=>s.name==='Fir Street'&&s.type==='road').map(s=>s.p.map(p=>insideWorld(...p))))

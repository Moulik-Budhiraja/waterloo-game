// Node 24, from source. These are separate input sets, never an additive door count.
import {globSync,readFileSync} from 'node:fs'
import {MeshBasicMaterial} from 'three'
import {plan,data} from '../../../../tests/world.mjs'
import {Architecture} from '../../../../src/buildings.ts'
import {homes,homeEntries} from '../../../../src/city-homes.ts'
import {lobbyDoor} from '../../../../src/city-entries.ts'
import {edgeFrame} from '../../../../src/layout.ts'
import {local} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'

const path='public/assets/things/building-classification/placements/footprints/'
const read=name=>parse(readFileSync(path+name,'utf8'))
const manifest=read('manifest.json')
const rows=manifest.cells.flatMap(c=>read(c.file).rows)
const distinct=[...new Map(rows.map(r=>[r.id,r])).values()]
const counts=items=>Object.fromEntries(Object.entries(Object.groupBy(items,x=>x))
  .sort().map(([key,values])=>[key,values.length]))
console.log(data.date,plan.layouts.length,'layouts',rows.length,'cell rows',distinct.length,'footprints')
for(const [city,list] of Object.entries(Object.groupBy(distinct,r=>r.city))){
  const points=list.map(r=>r.attributes.entrances??[])
  console.log(city,list.length,'entrance points',points.flat().length,'with points',points.filter(a=>a.length).length,
    counts(list.map(r=>r.attributes.type)))
}
const arch=new Architecture(plan,{walls:new MeshBasicMaterial(),air:{},poster:{sign(){}}})
const type=p=>p.telescoping?'telescope':p.single?'single':p.sliding&&!p.timber&&!p.arts&&!p.leftSwingWidth?'slide':'pair'
for(const shop of [true,false]){
  const layouts=plan.layouts.filter(l=>!!l.b.shop===shop&&l.doors.length)
  const models=layouts.map(l=>({l,panels:arch.make(l,true).panels}))
  const panels=models.flatMap(m=>m.panels)
  const outlets=layouts.flatMap(l=>l.outlets??[])
  const missed=models.flatMap(({l,panels})=>l.doors
    .filter(d=>!panels.some(p=>Math.hypot(p.center[0]-d.x,p.center[1]-d.z)<.001&&p.width===d.w))
    .map(d=>[l.b.id,d.edge]))
  const unmatched=models.flatMap(({l,panels})=>(l.outlets??[])
    .filter(o=>!panels.some(p=>Math.hypot(p.center[0]-o.x,p.center[1]-o.z)<.001&&p.width===o.w))
    .map(o=>[l.b.id,l.b.ref,o.edge,o.level,o.label,o.x,o.z]))
  console.log({shop,layouts:layouts.length,entrances:layouts.flatMap(l=>l.doors).length,
    missed,outlets:outlets.length,unmatched,
    panels:panels.length,types:counts(panels.map(type)),leaves:panels.reduce((n,p)=>n+(p.telescoping?4:p.single?1:2),0),
    notices:panels.filter(p=>p.notice).length})
}
// Probe layout edges, including candidates suppressed by a bespoke facade or grade guard.
const wings=plan.layouts.filter(l=>l.b.city?.wing)
const split=wings.flatMap(({b})=>[b.city.wing.main,b.city.wing.p].flatMap((ring,part)=>
  edgeFrame(ring).flatMap(e=>homeEntries(b,e).map(d=>({id:b.id,part,width:d.w,
    point:local(e.x,e.z,e.yaw,d.x,0),kind:d.garage?'garage':'house'})))))
console.log('Split footprints',wings.length,counts(split.map(d=>d.kind)))
console.log('Split at Shakespeare',split.filter(d=>d.id===220675428))
const probes=[]
for(const {b,edges} of plan.layouts){
  if(!b.city)continue
  for(const [i,e] of edges.entries()){
    const home=homes.has(b.city.style)
    for(const d of (home?homeEntries(b,e):[lobbyDoor(b,e)]).filter(Boolean)){
      const pt=v=>local(e.x,e.z,e.yaw,d.x,v)
      const kind=home?(d.garage?'garage':'house'):'lobby'
      probes.push({id:b.id,edge:i,kind,width:d.w,point:pt(0),grade:plan.terrain.at(...pt(home ? .216 : .162)),
        hidden:home&&!!plan.at(...pt(.57)),short:d.garage&&d.w<1.72})
    }
  }
}
for(const [kind,ps] of Object.entries(Object.groupBy(probes,p=>p.kind))){
  const widths=ps.map(p=>p.width)
  console.log(kind,ps.length,'on',new Set(ps.map(p=>p.id)).size,'layouts, range',Math.min(...widths),Math.max(...widths),
    'inside another footprint',ps.filter(p=>p.hidden).length,'too narrow',ps.filter(p=>p.short).length)
}
console.log(probes.filter(p=>[220675428,202840540].includes(p.id)))
const consumers=load().filter(t=>t.deps.includes('exterior-door-family')).map(t=>t.id).sort()
console.log('Consumers',consumers.length,consumers.join(' '))
const paths=globSync('{src,tests,tools}/**/*.{mjs,ts,js,py}').filter(p=>!p.includes('/spec-exterior-door-family/')).sort()
for(const [name,pattern] of Object.entries({
  facade:/\b(homeEntries|homeFacade|homeDoor|garageDoor|lobbyDoor|lobbyOpening|streetEntry|villaEntries|villaDoors|clearSpans|citySkin)\b|city-(homes|entries|skin)|west-villa-(plan|facade)/,
  moving:/\b(moveDoor|doorGlass|northTrack|shopNotices|domtarDoors|installDoorControl|doorFrame|surrounded|visitorLeaf|artsLeaf)\b|\.doors\s*\(|\.panels\b|door-(control|surround)\.glb/,
  readers:/\.doors\b|\bnearEntrance\b|\.viewCast\b|\bregisterOpening\b|\.closure\b|audio-system\/panes|exterior\.(get|set)\(/,
  replay:/\b(220675428|202840540|2100280106|43250619)\b|Now Tea|Garden Villas|Domtar inner door/
})){
  const hits=paths.filter(p=>pattern.test(readFileSync(p,'utf8')))
  console.log(name,hits.length,hits.join(' '))
}

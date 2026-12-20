// Node 24, offline, from the source root. Never count city controls as footings.
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {readFamily} from '../../../things/placement-data/cli.mjs'
import {coverage} from '../../../things/junction-control-and-signal-timing/pack.mjs'
import {compile,installed} from '../../../../src/things/junction-control-and-signal-timing/plan.ts'
import {data,phys} from '../../../../tests/world.mjs'
import {load} from '../../wishlist.mjs'
const read=file=>JSON.parse(readFileSync(file))
const count=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,v])=>[k,v.length]))
const family='traffic-signals',owner='street-furniture-survey'
function pack(prefix,layer=family){
 const d='tools/things/'+owner+'/placements/'+layer+'/'
 const names=readdirSync(d).filter(x=>x.startsWith(prefix+'-')&&x.endsWith('.json.gz'))
 if(names.length!==1)throw Error('Review '+prefix)
 return JSON.parse(gunzipSync(readFileSync(d+names[0])))
}
const attrs=s=>s.data.flatMap(p=>p.features.map(f=>f.attributes))
const raw=attrs(pack('k-traffic-lights')),osm=pack('osm-traffic-signals'),ledger=pack('ledger')
const faces=attrs(pack('k-traffic-signs','regulatory-signs')),mounts=attrs(pack('k-traffic-poles','sign-supports'))
const layer=readFamily(owner,family),rows=layer.rows(),supports=readFamily(owner,'sign-supports').rows()
const inventory=read('tools/things/junction-control-and-signal-timing/inventory.json')
const plans=installed.map(id=>compile(data,id)),audit=coverage(data,plans)
const setDiff=(a,b)=>[...new Set(a)].filter(i=>!b.has(i)).length
const delta=(a,b)=>[setDiff(a,new Set(b)),setDiff(b,new Set(a))]
const poles=data.streetPlan.signals,heads=plans.flatMap(p=>p.heads),spans=poles.map(s=>s.span)
const catalogue=read('public/assets/things/sign-face-generator/catalogue.json').faces
const barriers=poles.map(({p:[x,z]},i)=>{
 if(x===-1274.83&&z===-59.07)[x,z]=[-1268.35,-55.35]
 return [i,x,z,phys.outdoor.grid.at(x,z)?.filter(w=>w.a[0]===x&&w.a[1]===z&&w.r===.203).length??0]
})
console.log(JSON.stringify({
 dates:[data.date,new Date(inventory.cityEdit),new Date(inventory.regionEdit)],consumers:load().filter(x=>x.deps.includes(family)).map(x=>x.id),
 city:count(raw,a=>[a.SUBCATEGORY,a.OWNERSHIP??'null',a.STATUS]),cityDelta:delta(raw.map(a=>a.TRAFFICCONTROLID),audit.lights.map(a=>a.id)),
 osm:count(osm,x=>x.areas),osmDelta:delta(osm.map(x=>x.element.id),audit.nodes.map(n=>n.id)),
 bikeTags:osm.filter(x=>Object.keys(x.element.tags).some(k=>k.includes('bicycle'))).map(x=>[x.areas,x.element.id,x.element.tags]),
 ledger:count(ledger,r=>[r[0],r[4]]),reasons:count(ledger,r=>r[5]),revision:layer.revision,
 areas:layer.coverage.map(x=>[x.city,x.state]),published:count(rows,r=>[r.city,r.attributes.role,r.status,r.yaw===null?'no yaw':'yaw']),
 mounts:mounts.length,signalMounts:mounts.filter(a=>a.MOUNTING_TYPE==='SIGNAL POLE').length,
 supports:supports.length,acceptedSignalMounts:supports.filter(r=>r.attributes.details.MOUNTING_TYPE==='SIGNAL POLE').length,
 signRecords:faces.length,noLink:faces.filter(a=>a.REL_TRAFFICPOLEID==null).length,
 catalogue:catalogue.length,adopted:catalogue.filter(f=>f.entry.owner===family).map(f=>f.entry.id),
 region:count(audit.region,r=>[r.city,r.mode]),outcomes:count(audit.region,r=>[r.city,r.outcome]),
 inside:audit.region.filter(r=>r.inside).length,lights:count(audit.lights,r=>r.outcome),nodes:count(audit.nodes,r=>r.outcome),
 trail:audit.stages.filter(s=>['cross:1586','cross:3080'].includes(s.id)),
 nearSpur:poles.filter(s=>Math.hypot(s.p[0]-324.74,s.p[1]+122.91)<90).length,
 withFaces:plans.filter(p=>p.heads.length).length,
 bikeSites:audit.region.filter(r=>['CTR44292','CTR77513','CTR11490'].includes(r.id)).map(r=>[r.id,r.name,r.position,r.outcome]),
 plans:plans.length,locals:plans.filter(p=>!audit.region.some(r=>r.id===p.site)).map(p=>p.site),
 roads:count(audit.bars,r=>r.outcome),stages:count(audit.stages,r=>r.outcome),poles:count(audit.poles,p=>[p.inside,p.heads.length]),
 heads:heads.length,slots:new Set(heads.map(h=>h.slot)).size,range:[Math.min(...spans),Math.max(...spans)],
 names:count(poles,p=>p.name),barriers:count(barriers,p=>p[3]),rawPins:data.props.filter(p=>p[2]==='signal').length,
 controls:[15,24,42].map(i=>poles[i]),moved:barriers.filter(p=>p[1]===-1268.35)
},null,1))

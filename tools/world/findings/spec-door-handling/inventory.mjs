// Run under Node 24 from the printed source. Count calls before geometry batching.
// The in-memory probes see actual construction, including loops and floor filters.
import {globSync,readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
import {MeshBasicMaterial} from 'three'

const counts={},touched=new Set()
const count=(k,n=1)=>{counts[k]=(counts[k]??0)+n}
const probes={
  'room-door.ts':['export function swingDoors(', "globalThis.recordDoor(options.hinge?'single':'pair', r,x,z,options.base??0)"],
  'life-entrance.ts':['export function innerLeaves(', "globalThis.recordDoor('inner',r,cx,cz,floor)"],
  'eng-earth-door.ts':['export function domtarEntry(', "globalThis.recordDoor('domtar',r,domtarDoors.x,domtarDoors.z,landing)"],
  'life-desk.ts':['export function athleticDesk(', "globalThis.recordDoor('desk',r,...athletics(-2.358,5.429),pacLanding+deskRise)"]
}
const records=new Set()
globalThis.recordDoor=(kind,r,x,z,base)=>{
  const id=JSON.stringify([r.l.b.id,r.level,x,z,base])
  assert(!records.has(id),id)
  records.add(id)
  count(kind)
}
const hooks=registerHooks({load(url,context,next){
  const result=next(url,context)
  const key=url.split('/').at(-1),probe=probes[key]
  if(!probe||!url.endsWith('/src/'+key))return result
  const source=Buffer.from(result.source).toString()
  const start=source.indexOf(probe[0])
  const cut=source.indexOf('\n',start)
  assert(start>=0&&source[cut-1]==='{',key)
  touched.add(key)
  return {...result,source:source.slice(0,cut)+'\n  '+probe[1]+source.slice(cut)}
}})
const {data,plan,venues,interior}=await import('../../../../tests/world.mjs')
const {storeys}=await import('../../../../src/room.ts')
const {Architecture}=await import('../../../../src/buildings.ts')
hooks.deregister()
assert.equal(touched.size,Object.keys(probes).length)
const arch=new Architecture(plan,{walls:new MeshBasicMaterial(),air:{},poster:{sign(){}}})
for(const l of plan.layouts){
  if(!l.doors.length&&!l.outlets?.length)continue
  const model=arch.make(l,true)
  for(const d of model.panels){
    const kind=d.telescoping?'telescope':d.single?'single':d.sliding&&!d.timber&&!d.arts&&!d.leftSwingWidth?'slide':'pair'
    count((l.b.shop?'shop':'other')+'-'+kind)
    count('shellLeaves',d.telescoping?4:d.single?1:2)
    if(d.notice)count('notice')
  }
}
console.log(data.date,plan.layouts.length,venues.length,counts)
for(const l of venues)for(const level of storeys(l)){
  const r=interior(l,level)
  count('rooms')
  for(const leaf of r.group.children){
    if(leaf.name==='Optometry vestibule leaf'||leaf.name==='Clinic vestibule')count(leaf.name)
  }
  for(const dispose of r.cleanup)dispose()
}
delete globalThis.recordDoor
console.log(counts)
const scopes={
  moving:/\b(swingDoors|innerLeaves|domtarEntry|domtarDoors|installDoorControl|athleticDesk|northTrack|moveDoor|doorGlass|doorFrame|shopNotices|visitorDoor|wingAngle)\b|room-door|life-entrance|life-desk|eng-earth-door|optometry-entry|eye-clinic|west-heights-foyer|west-office-entry|\.doors\s*\(|\.panels\b/,
  assets:/ControlFace|ControlBase|Domtar inner door|EIT door control|Press door control|WatCard|[Tt]urnstile|Ring Road inner door|[Vv]estibule|Waterloo Heights entrance|door-(control|surround)|watcard\.glb|reachReader|\.watcard\b/,
  clients:/\.doors\b|\.closure\b|\.viewCast\b|\.registerOpening\b|doorId\(|\.nearEntrance\b|\.animate\(snap|audio-system\/panes|\bexterior\.(get|set)\(|\.arbitration\b|Press door control|Door released|Call the Optometry desk|\.validator\b|\.gate\(/,
  setup:/feature-modules\/(fitting|domtar|catalog)|\b(installDoorControl|buildInterior|resetTravel|finishPose|withViewBuild)\b|student\.glb|domtar|door-control|doors?\.py|watcard|\/room-door|\/eng-earth-door/i
}
const paths=globSync('{src,tests,tools,design/wishlist}/**/*.{ts,mjs,js,py,sh,html,css,json}').sort()
const files=Object.fromEntries(Object.keys(scopes).map(key=>[key,[]]))
const hash=createHash('sha256')
for(const p of paths){
  if(p.includes('/spec-door-handling/')||p.endsWith('.json')&&!p.startsWith('design/wishlist/'))continue
  const txt=readFileSync(p,'utf8')
  let used=false
  for(const [key,pattern] of Object.entries(scopes))if(pattern.test(txt)){
    used=true
    files[key].push(p)
  }
  if(used)hash.update(p).update(txt)
}
for(const [scope,list] of Object.entries(files))console.log(scope,list.length,list.join(' '))
console.log('Inputs',hash.digest('hex'))

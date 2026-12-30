// Run with Node 24 in the source root. Probe the shipped inventory and count
// authored inputs, without changing a world save or opening any game barriers.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {globSync,readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import town from '../../../../public/assets/population.json' with {type:'json'}
import {createInventory,itemId,profiles} from '../../../../src/things/inventory-and-ownership/index.ts'

const source='access-fixture',id=name=>itemId(source,name)
const room={lock:'room',version:1,uses:['unlock']}
const locker={...room,lock:'locker'}
const inside={lock:'vin',version:1,uses:['unlock','ignition']}
const key=(...credentials)=>({...profiles.key,credentials})
const pocket=actor=>({actor,slot:'pocket1'})
let inv=createInventory()
inv.register(source,1,{units:[
  {key:'key',owner:'host',def:key(room,locker),place:pocket('host')},
  {key:'copy',owner:'host',def:key(room),place:pocket('host')},
  {key:'inside',owner:'host',def:key(inside),place:{anchor:'vin',offsite:true}},
  {key:'bag',owner:'guest',def:{...profiles.satchel,closure:'locked'},place:{actor:'guest',slot:'shoulder'}},
  {key:'card',owner:'guest',def:{...profiles.card,credentials:[room]},place:{parent:id('bag'),slot:'main'}}
]})
function change(actor,minute,changes){
  const q={actor,producer:source,serial:inv.serial(source),minute,changes,expected:{}}
  const plan=inv.preview(q)
  assert.equal(plan.status,'valid',plan.reason)
  q.expected=plan.expected
  assert.equal(inv.commit(q).status,'committed')
  assert.equal(inv.commit(q).status,'duplicate')
}
function check(label,actor,name,lock,minute,expected,use='unlock',context={}){
  const r=inv.access(actor,id(name),lock,use,{minute,...context})
  const bits=[r.physical,r.permission,r.entry].map(Number).join('')
  assert.equal(bits,expected,label)
  console.log(label,bits,r.reason)
}
check('bag locked','guest','card','room',780,'010')
check('opening clear','guest','card','room',780,'011','unlock',{open:true})
check('cabin from outside','host','inside','vin',780,'010','unlock',{inside:'vin'})
check('inside ignition','host','inside','vin',780,'111','ignition',{inside:'vin'})
change('guest',780,[{id:id('bag'),kind:'update',def:{...profiles.satchel,closure:'openable'}}])
check('bag openable','guest','card','room',780,'111')
change('host',780,[{id:id('key'),kind:'loan',recipient:'guest',uses:['unlock'],end:781,place:pocket('guest')}])
check('loan','guest','key','room',780,'111')
check('exclusive end','guest','key','room',781,'101')
change('other',781,[{id:id('key'),kind:'take',case:'missing',location:'hall',place:pocket('other')}])
check('stolen','other','key','room',781,'101')
change('host',781,[{id:id('copy'),kind:'rekey',lock:'room'}])
inv=createInventory(inv.save())
check('old copy after restore','host','copy','room',781,'010')
check('stolen after restore','other','key','room',781,'000')
check('second lock after restore','other','key','locker',781,'101')

change('host',781,[{id:id('key'),kind:'recover',case:'missing',place:pocket('host')}])
check('returned to owner','host','key','locker',781,'111')
change('host',781,[{id:id('key'),kind:'revoke',lock:'locker'}])
inv=createInventory(inv.save())
check('revoked after restore','host','key','locker',781,'010')

console.log('Direct consumers',load().filter(i=>i.deps.includes('property-access-and-keys')).map(i=>i.id))
console.log('Population',new Set(town.fleet.map(f=>f.id)).size,'vehicles',
  town.fleet.reduce((n,f)=>n+f.permitted.length,0),'permissions',town.fleet.filter(f=>f.parked==='yard').length,'yard')

// Count geometry actually requested at build time, including loops and floor guards.
// These are faces, not evidence of working locks or separate leases.
const rows=new Map()
globalThis.countLockerFaces=(kind,r,n)=>{
  const row=rows.get(kind)??{banks:0,faces:0,sites:new Set()}
  row.banks++
  row.faces+=n
  row.sites.add(r.l.b.id)
  rows.set(kind,row)
}
const hooks=registerHooks({load(url,context,next){
  const result=next(url,context)
  const file=url.match(/\/src\/(icefield|park-club-kit)\.ts$/)?.[1]
  if(!file)return result
  const text=Buffer.from(result.source).toString()
  const marker=/export function lockers\([^\n]+\)\{/
  assert(marker.test(text))
  const expr=file==='icefield'?'n':'2*n'
  return {...result,source:text.replace(marker,`$&\n  globalThis.countLockerFaces('${file}',r,${expr})`)}
}})
const {venues,interior,data}=await import('../../../../tests/world.mjs')
const {storeys}=await import('../../../../src/room.ts')
hooks.deregister()
let rooms=0
for(const l of venues)for(const floor of storeys(l)){
  const r=interior(l,floor)
  rooms++
  for(const dispose of r.cleanup)dispose()
}
delete globalThis.countLockerFaces
assert.equal(rows.size,2)
console.log('Constructed',data.date,venues.length,'venues',rooms,'rooms')
for(const [kind,{banks,faces,sites}] of rows)console.log(kind,banks,'banks',faces,'faces',sites.size,'sites')
const files=globSync('{src,tests,tools}/**/*.{ts,mjs,js,py,html}').sort()
const consumer=/\b(?:keyInside|trafficKey|keysFor|canDrive|leaveKey|takeKey|repairShop|registerGate)\b|\.(?:taken|keys)\.(?:includes|push)|\b(?:inventory-and-ownership|fleet-world|city-state|park-club-kit|icefield|repairs|cabins)\b|\.closure\b/
console.log('Retain',files.filter(f=>!f.includes('/spec-property-access-and-keys/')&&consumer.test(readFileSync(f,'utf8'))).join(' '))

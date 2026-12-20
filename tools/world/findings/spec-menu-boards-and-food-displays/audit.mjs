// From the assigned source: node tools/world/findings/spec-menu-boards-and-food-displays/audit.mjs
import {globSync,readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {Room,storeys} from '../../../../src/room.ts'
import {buildInterior} from '../../../../src/interiors.ts'
import {dishBoards} from '../../../../src/shops-menu.ts'
import {prices,account,cash,bank} from '../../../../src/things/economy/thing.ts'
import {Walker} from '../../../../src/physics.ts'
import {Chase} from '../../../../src/camera.ts'
import {Life} from '../../../../src/life.ts'
import {SimulatedRooms} from '../../../../tests/routes.mjs'
import {venues,plan,data,phys,labels,site,where,interior} from '../../../../tests/world.mjs'

const atlas=JSON.parse(readFileSync('public/assets/signs.json'))
const floors=[],faces=[]
for(const l of venues)if(l.b.shop)for(const n of storeys(l)){
  floors.push([l.b.id,n])
  const poster={sign(m,title,x,y,z,w,h,yaw=0,bg=0x182126,fg=0xfffcf3,style='plain',sub=''){
    if(!/\bmenu\b/i.test(title))return
    const key=[title,bg,fg,style,sub].join('|')
    faces.push({id:l.b.id,level:n,name:l.b.name,title,w,h,style,tile:atlas[key]??null})
  }}
  buildInterior(new Room(l,plan,{poster},n))
}
// Mirror the existing shops-nuri fixture, but collect both aspect ratios even after a mismatch.
function probe(width,height,u,v){
  const r=interior(where(39606026),1),world=Object.create(phys)
  const rooms=new SimulatedRooms(world,labels)
  rooms.live.set(r.l,r)
  rooms.enter(r)
  const p=new Walker(),cam=new Chase(),life=new Life()
  const crowd={selected:r.patrons.map(s=>({x:s.p[0],z:s.p[1],y:s.base}))}
  cam.camera.aspect=width/height
  cam.camera.updateProjectionMatrix()
  const [x,z]=r.world(u,v),a=r.yaw-Math.PI/2
  p.teleport(x,world.height(x,z),z,a)
  cam.place(a,.105)
  cam.tick(0,p,world,true)
  const args=[p,cam,rooms,site,crowd]
  const candidates=life.candidates(...args).map(o=>o.label)
  const offer=life.offer(...args)?.label
  return {width,height,u,v,candidates,offer}
}
// The seller/channel pair matters. A delivery or catering listing cannot price this cup.
const market=prices(()=>{}),instant=Date.parse('2026-09-17T21:03:00Z')
const tea={seller:'cafe-o',city:'Kitchener',product:'tea',variant:'standard',unit:'serving',channel:'pickup'}
function checkQuote(quantity,method){
  const tender={method,source:method==='cash'?cash:bank,till:account(tea.seller,'till','counter')}
  const {status,subtotal,tax,rounding,total}=market.quote({
    merchant:tea.seller,place:'9-901 Victoria St N',lines:[{...tea,quantity}]
  },tender,instant)
  return {quantity,method,status,subtotal,tax,rounding,total}
}
// Keep a reproducible list of build, replay and fixture references along with the live census.
const paths=globSync(['src/**/*.ts','tools/**/*.mjs','tests/**/*.mjs']).filter(f=>
  !f.startsWith('tools/world/findings/spec-menu-boards-and-food-displays/')).sort()
const roles={
  fixtures:/\b(?:menuBoards|dishBoards|pastryCase|shopPrint|printed|serving|displayCase)\b|\bmenu\b.*(?:'art'|\+)|\b(?:Nuri|Harveys) menu\b/,
  atlas:/posters\.webp|signs\.json|\bshopPrint\b|from ['"][^'"]*posters\.mjs/,
  controls:/\b(?:NURI|39606026|2100280106|2100280112|2100330009)\b|Nuri Village|Now Tea|O\.Hime|MANNA’S/,
}
const callers=Object.fromEntries(Object.keys(roles).map(k=>[k,[]]))
for(const f of paths){
  const body=readFileSync(f,'utf8')
  for(const [k,pattern] of Object.entries(roles))if(pattern.test(body))callers[k].push(f)
}
const counts=Object.groupBy(faces,f=>f.id)
const histogram=a=>Object.fromEntries(Object.entries(Object.groupBy(a,x=>x)).map(([k,v])=>[k,v.length]))
console.log(JSON.stringify({
  economy:{cents:market.price(tea,instant).cents,other:market.price({...tea,channel:'delivery'},instant),
    quotes:[checkQuote(1,'electronic'),checkQuote(1,'cash'),checkQuote(2,'electronic')]},
  controls:[[1.016,3.524],[1.054,.916],[1.048,5.074]].flatMap(([u,v])=>[probe(1060,648,u,v),probe(392,843,u,v)]),
  consumers:load().filter(i=>i.deps.includes('menu-boards-and-food-displays')).map(i=>i.id),
  shops:data.shops.length,floors:floors.length,blocks:data.blocks.length,
  cafe:data.blocks.filter(b=>/^caf[eé] o$/i.test(b.name)).length,
  market:data.blocks.filter(b=>/Kitchener Market/i.test(b.name)).length,
  dishKeys:Object.keys(dishBoards).length,panels:Object.values(dishBoards).reduce((n,b)=>n+b.items.length,0),
  art:Object.keys(atlas).filter(k=>k.includes('|art|')&&/\bmenu\b/i.test(k.split('|')[0])).length,
  rooms:Object.keys(counts).length,faces:faces.length,titles:new Set(faces.map(f=>f.title)).size,
  styles:histogram(faces.map(f=>f.style)),missing:faces.filter(f=>!f.tile).length,
  distribution:histogram(Object.values(counts).map(a=>a.length)),
  byShop:Object.fromEntries(Object.values(counts).map(a=>[a[0].id+' '+a[0].name,a.length])),
  callers,
  samples:faces.filter(f=>[39606026,2100330009,2100280106,2100280112].includes(f.id))
},null,2))

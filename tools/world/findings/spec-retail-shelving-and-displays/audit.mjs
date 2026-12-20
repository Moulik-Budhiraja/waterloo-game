// Run from the shared source with Node 24. All mutations are process-local.
import {globSync,readFileSync} from 'node:fs'
import {venues,interior,navigation,data,site} from '../../../../tests/world.mjs'
import {actions,approaches} from '../../../../tests/activity.mjs'
import {Room} from '../../../../src/room.ts'
import {storeys} from '../../../../src/levels.ts'
import {load} from '../../wishlist.mjs'

const counts=values=>Object.fromEntries(Object.entries(Object.groupBy(values,x=>x)).map(([k,v])=>[k,v.length]))
const block=Room.prototype.block,levels=[]
let fixtures
// Use both dimensions and the immediate builder so an unrelated desk cannot match.
Room.prototype.block=function(x,z,w,d,a=0,h=1.06,...rest){
  const mm=Math.round(1000*d)
  if([534,876,871,614,1027,926,668,2513,1755,1614,538,3879,626,1453,2297,433,1525].includes(mm)||w===.947){
    const line=new Error().stack.split('\n')[2],from=s=>line.includes(s+'.ts:')
    let kind
    if(from('shopgoods')&&line.includes('shelving'))kind=({534:'single',876:'double',871:'cold'})[mm]
    if(from('shops-market')){
      if(line.includes('stock'))kind=({614:'marketSingle',1027:'marketDouble',926:'marketCold'})[mm]
      if(line.includes('crates'))kind='produce'
    }
    if(from('shops-west')&&line.includes('rack'))kind='rail'
    if(from('shops-west')&&w===.898&&d===2.513)kind='fold'
    if(from('city-supermarket')&&line.includes('rice'))kind='rice'
    if(from('city-gallery-shop')&&line.includes('northCase'))kind='northCase'
    if(from('w-store'))kind=({1453:'campusRail',2297:'campusDisplay',433:'cubes',1525:'spindle'})[mm]
    if(from('west-crafts-store'))kind=w===.947?'craftRun':({538:'gatePost',614:'sampleWall',3879:'packIsland'})[mm]
    if(kind)fixtures.push({kind,x,z,w,d,a,h})
  }
  return block.call(this,x,z,w,d,a,h,...rest)
}
const town=225058918,farah=39606068
try{
  for(const l of venues)for(const level of storeys(l)){
    fixtures=[]
    const r=interior(l,level),id=l.b.id,products=actions(r).filter(p=>p.product)
    const registers=r.items.entries.get('register')?.length??0,market=r.items.entries.get('market')?.length??0
    const row={id,level,name:l.b.shop||l.b.name||l.b.ref,shop:!!l.b.shop,registers,market,fixtures,
      products:products.map(p=>[...r.toRoom([p.x,p.z]),p.product,p.radius,p.label])}
    row.offers=approaches(r,products).map(q=>[q.positions.length,q.positions[0]])
    const spinner=r.group.getObjectByName('Rotating eyewear stand')
    if(spinner){
      const turn=actions(r).find(p=>p.label==='Turn the glasses display'),notes=[],angles=[]
      turn.run((...args)=>notes.push(args))
      for(const dt of [.332,.332]){
        r.activity.tick(dt,{})
        angles.push(spinner.rotation.y)
      }
      row.spinner={radius:turn.radius,angles,notes}
    }
    levels.push(row)
    if([farah,town,39606062,1654542145].includes(id)||fixtures.some(f=>f.kind==='gatePost')){
      const n=navigation(r,.1)
      const probes=id===farah?[-2.569,-.177,2.215].flatMap(u=>[-4.65,-.339,3,4.15].map(v=>[u,v]))
        :id===225058919?[[-1.84407,29.75],[-1.84407,32.317425],[-1.84407,33.1]]
        :id===town?[...Array.from({length:7},(_,i)=>[-22.149+3.089*(i+.5),-2.189]),
          ...[1,4,7].flatMap(i=>[9.54,8.64,7.74].map(v=>[-30.21+i*2.181-.98,v]))]:[]
      row.check={origin:r.origin,y:r.y,yaw:r.yaw,doors:n.doors,main:n.main,entry:n.doors.map(p=>n.component(p,.28)),
        probes:probes.map(p=>[...p,n.component(p),...r.world(...p)])}
      if(id===farah){
        // The aisle component alone cannot validate a full 0.35 m working stance.
        const blocked=(u,v)=>{
          const [x,z]=r.world(u,v)
          return r.barriers.blocked(x,r.y+.01,z,.35,2)
        }
        row.check.ends=[[-3.765,4.2125],[-1.373,4.388],[-1.033,4.388]].map(([u,v])=>({
          u,v,component:n.component([u,v]),blocked:blocked(u,v),
          frontClear:Array.from({length:46},(_,i)=>!blocked(u,v+i*.01)).filter(Boolean).length,
          sideClear:Array.from({length:46},(_,i)=>!blocked(u+i*.01,v)).filter(Boolean).length
        }))
      }
    }
  }
}finally{Room.prototype.block=block}
const candidates=l=>l.fixtures.length+l.market+Number(!!l.spinner)
const scan=ls=>({levels:ls.length,records:ls.reduce((s,l)=>s+candidates(l),0),
  floorsWithRecords:ls.filter(candidates).length,maxRecords:Math.max(0,...ls.map(candidates)),
  registers:ls.reduce((s,l)=>s+l.registers,0),
  products:ls.flatMap(l=>l.products).length,productFloors:ls.filter(l=>l.products.length).length,
  withoutTill:ls.filter(l=>l.products.length&&!l.registers).length,
  tillOnly:ls.filter(l=>!l.products.length&&l.registers).length,
  spinners:ls.filter(l=>l.spinner).map(l=>[l.id,l.level,l.name,l.spinner]),
  reachable:ls.flatMap(l=>l.offers).filter(([n])=>n>0).length,
  matched:ls.flatMap(l=>l.fixtures).length,matchedFloors:ls.filter(l=>l.fixtures.length).length,
  market:ls.reduce((s,l)=>s+l.market,0),kinds:counts(ls.flatMap(l=>l.fixtures.map(f=>f.kind)))})
const hits={
  authors:/\b(shopgoods|shops-market|shops-west|city-supermarket|west-crafts-store|city-gallery-shop|life-entrance|w-store|city-icon-service|Rotating eyewear stand|Turn the glasses display)\b|\.(?:prop|shelf)\(.*'market'|\bmarket:m=>rack/,
  reach:/\b(approaches|navigation|selectChoice|servicePoint)\(|\.life\.(offer|act|execute|candidates)\(|#act\b/,
  lifecycle:/\b(waterloo\.city\.1|paymentSequence|Room\.render|setVisible|fitted|shopgoods|signs\.json|counterLabel|room\.activity|supply\.issue)\b|#phonePanel/,
  geometry:/\b(buildInterior|Furnishings|Room\.block|releaseRoom|clearGroup|lightmaps|shop-art|shops-westmount)\b|\.items\.(populate|entries)/,
  branch:/\b(39606068|39606062|225058918|1654542145|FARAH|ZACKS|T&T Supermarket|Flock Stop|Farah Foods|Michaels)\b/
}
const callers=Object.fromEntries(Object.keys(hits).map(k=>[k,[]]))
for(const f of globSync(['src/**/*.ts','tests/**/*.mjs','tools/**/*.mjs','tools/**/*.py']).sort()){
  if(f.includes('/spec-retail-shelving-and-displays/'))continue
  const body=readFileSync(f,'utf8')
  for(const [key,re] of Object.entries(hits))if(re.test(body))callers[key].push(f)
}
console.log(JSON.stringify({date:data.date,shops:data.shops.length,all:scan(levels),marked:scan(levels.filter(l=>l.shop)),
  outside:[...new Set([...site.points.cells.values()].flat())].filter(p=>p.product).map(p=>p.product),
  consumers:load().filter(i=>i.deps.includes('retail-shelving-and-displays')).map(i=>i.id).sort(),callers,
  levels:levels.filter(l=>l.spinner||l.market||l.fixtures.length||l.products.length||l.registers)},null,2))

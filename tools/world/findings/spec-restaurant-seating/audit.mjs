// Node 24, run at the repository root. Instrument in memory only. Use --routes
// to repeat the slower 0.18 m approach search in tests/shops-seats.test.mjs.
import {registerHooks} from 'node:module'
import {readFileSync,globSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const calls=[],scores=[],patios=[]
let scoring=false
const families={
  'dining.ts':{dinerTable:'seats*2',ledge:'n'},
  'foodrow.ts':{dining:'seats',banquette:'0'},
  'city-bistro.ts':{cafeTable:'seats'},
  'city-diner.ts':{booth:'2',stool:'1'},
  'takeout.ts':{lazeezTable:'2*n'},
  'tea.ts':{teaTable:'4'}
}
globalThis.seatingCount=(name,r,count)=>calls.push({name,id:r.l.b.id,level:r.level,count,shop:!!r.l.b.shop})
globalThis.seatingScore=(label,priority,hit)=>{if(scoring)scores.push({label,priority,hit:hit??null})}
globalThis.seatingPatio=(file,site,...args)=>{
  const point=site.seat(...args)
  patios.push({file,point})
  return point
}
registerHooks({load(url,context,next){
  const file=url.split('/').at(-1),selection=url.endsWith('/interaction-arbitration/live.ts')
  const patio=['plaza-patio.ts','arcade.ts','vietnam.ts','city-university-front.ts','shops-arcade.ts','plaza-east-front.ts'].includes(file)
  if(!selection&&!patio&&(!url.includes('/src/')||!Object.hasOwn(families,file)))return next(url,context)
  let source=readFileSync(new URL(url),'utf8')
  function insert(pattern,code){
    if(!pattern.test(source))throw Error('Review instrumentation for '+file+' '+pattern)
    source=source.replace(pattern,'$&\n'+code+'\n')
  }
  if(patio){
    // Observe calls only in the pass with a site, never the mesh-only pass.
    const replaced=source.replace(/site(?:\?\.)?\.?seat\(/g,'site&&globalThis.seatingPatio("'+file+'",site,')
    if(source===replaced)throw Error('Review patio instrumentation for '+file)
    source=replaced
  }else if(selection)insert(/const hit=project\(view,offer\)/,'globalThis.seatingScore(c.label,offer.priority,hit)')
  else for(const [name,count] of Object.entries(families[file]))
    insert(new RegExp('function '+name+'\\([^)]*\\)\\s*\\{'),'globalThis.seatingCount("'+name+'",r,'+count+')')
  return {format:'module-typescript',source,shortCircuit:true}
}})
const {venues,interior,where,site,phys,labels,data}=await import('../../../../tests/world.mjs')
const {actions,rowRoutes,standingY}=await import('../../../../tests/activity.mjs')
const {Walker}=await import('../../../../src/physics.ts')
const {Chase}=await import('../../../../src/camera.ts')
const {Life}=await import('../../../../src/life.ts')
const {Interiors}=await import('../../../../src/interiors.ts')
const {SimulatedRooms}=await import('../../../../tests/routes.mjs')
const {storeys}=await import('../../../../src/levels.ts')
const {neighbouringSeats}=await import('../../../survey/seat-spacing.mjs')
const full=process.argv.includes('--routes'),floors=[]
const groups=(a,key)=>Object.entries(Object.groupBy(a,key))
const sum=(a,f)=>a.reduce((n,q)=>n+f(q),0)
for(const l of venues)for(const level of storeys(l)){
  const r=interior(l,level),points=actions(r),seats=points.filter(q=>q.seat!==undefined)
  const row={id:l.b.id,level,shop:l.b.shop,seats:seats.length,linked:seats.filter(q=>q.left||q.right).length,
    edges:seats.filter(q=>q.right).length,extended:seats.filter(q=>q.radius>1.77).length}
  if(l.b.shop){
    const spacing=neighbouringSeats(r,.5)
    Object.assign(row,{total:spacing.count,close:spacing.close.length,orders:points.filter(q=>q.product).length})
    if(full){
      const routes=rowRoutes(r,points).filter(q=>q.point.seat!==undefined)
      row.direct=routes.filter(q=>q.positions.length&&!q.via.length).length
      row.via=routes.filter(q=>q.via.length).length
      scores.length=0
    }
  }
  floors.push(row)
}
const shops=floors.filter(f=>f.shop)
const exteriorPoints=new Set([...site.points.cells.values()].flat())
const exterior=groups(patios,q=>q.file).map(([file,a])=>({file,places:a.length,registered:new Set(a.filter(q=>exteriorPoints.has(q.point)).map(q=>q.point)).size}))
const helperPlaces=sum(calls.filter(q=>q.shop),q=>q.count)
const nonOrder=shops.filter(f=>f.total&&!f.orders)
function summary(list){
  return Object.fromEntries(groups(list,q=>q.name).map(([k,a])=>[k,{calls:a.length,places:sum(a,x=>x.count),
    distribution:Object.fromEntries(groups(a,x=>x.count).map(([k,g])=>[k,g.length]))}]))
}
const tally={date:data.date,exterior,helperPlaces,otherPlaces:sum(shops,f=>f.total)-helperPlaces,
  orderSeatedFloors:shops.filter(f=>f.total&&f.orders).length,nonOrderFloors:nonOrder.length,nonOrderPlaces:sum(nonOrder,f=>f.total),visitable:new Set(shops.map(q=>q.id)).size,
  shops:data.shops.length,floors:floors.length,shopFloors:shops.length,
  ...Object.fromEntries(Object.keys(shops[0]).slice(3).map(k=>[k,sum(shops,r=>r[k])])),
  max:shops.toSorted((a,b)=>b.total-a.total)[0],all:summary(calls),shopOnly:summary(calls.filter(c=>c.shop)),
  controls:shops.filter(r=>[39606026,39606058,39606059].includes(r.id)).map(r=>({...r,calls:summary(calls.filter(c=>c.id===r.id))}))}
function probe(r,rooms,p,cam,crowd,u,v,yaw,pitch,tick){
  const [x,z]=r.world(u,v)
  p.teleport(x,standingY(r,u,v),z,yaw)
  cam.place(yaw,pitch)
  if(tick)cam.tick(0,p,rooms.phys,true)
  scores.length=0
  const winner=new Life().offer(p,cam,rooms,site,crowd)?.label
  return {u,v,yaw,winner:winner??null,scores:scores.slice()}
}
scoring=true
const closeTill=[]
{
  const r=interior(where(39606058)),rooms=new Interiors(phys,labels)
  rooms.active=r
  r.counter('Pick up lunch',0,7.592,'meal')
  for(const [d,turn] of [[0,0],[.33,1],[.925,1],[.925,0]])
    closeTill.push(probe(r,rooms,new Walker(),new Chase(),{selected:[]},0,7.592+d,r.yaw+turn*Math.PI,.14,false))
}
const nuri=[]
for(const [width,height] of [[1060,648],[392,843]]){
  const r=interior(where(39606026),1),rooms=new SimulatedRooms(Object.create(phys),labels)
  rooms.live.set(r.l,r)
  rooms.enter(r)
  const crowd={selected:r.patrons.map(s=>({x:s.p[0],z:s.p[1],y:s.base}))}
  const cam=new Chase(),p=new Walker()
  cam.camera.aspect=width/height
  cam.camera.updateProjectionMatrix()
  for(const [u,v,sign] of [[1.016,3.524,-1],[.982,2.176,1],[.632,-.966,1],[1.054,.916,-1],[1.048,5.074,-1]])
    nuri.push({width,height,...probe(r,rooms,p,cam,crowd,u,v,r.yaw+sign*Math.PI/2,.105,true)})
}
const patterns={
  exterior:/williamsPatio|arcadeProps|marketPosts|patioTables|sweetSidewalk|patioHeight|vietnam\.ts|plaza-patio|site\??\.seat\(/,
  drawing:/\b(?:dinerTable|dining|sideChair|banquette|cafeTable|ledge|lazeezTable|snackChair|teaTable|teaChair|bistroChair|booth|stool|placeMeal|tableReach)\s*\(|\.patron\('dining'/,
  points:/\.(?:seat|patron|row)\(|\b(?:rowRoutes|neighbouringSeats|standingY|selectChoice)\b|\.seat\?\.point/,
  scenes:/\b(?:NURI|39606026|39606058|39606059|Nuri Village|Williams Fresh|Lazeez)\b|#act\b|walk\.(?:life|action|rooms)\b/,
  lifecycle:/\b(?:buildInterior|clearGroup|releaseRoom|loadRoom)\b|waterloo\.city\.1|campus-bench\.glb|lounge-seating\.glb/
}
const callers=Object.fromEntries(Object.keys(patterns).map(k=>[k,[]]))
for(const path of globSync(['src/**/*.ts','tools/**/*.mjs','tools/**/*.py','tests/**/*.mjs']).sort()){
  if(path.startsWith('tools/world/findings/'))continue
  const body=readFileSync(path,'utf8')
  for(const [k,re] of Object.entries(patterns))if(re.test(body))callers[k].push(path)
}
console.log(JSON.stringify({consumers:load().filter(x=>x.deps.includes('restaurant-seating')).map(x=>x.id),
  tally,closeTill,nuri,callers,shops},null,2))

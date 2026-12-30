import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {plan,selection} from '../../../src/things/tables-and-chairs-home/coverage.ts'

export function census(out){
 const read=file=>JSON.parse(readFileSync('public/assets/'+file))
 const {people,households}=read('population.json')
 const root='things/building-classification/placements/footprints/'
 function query(reverse){
  const order=a=>reverse?[...a].reverse():a
  const records=new Map()
  for(const {file} of order(read(root+'manifest.json').cells))for(const {id,city,attributes} of order(read(root+file).rows)){
   const row={id,city,units:attributes.unitCount,status:attributes.unitCount>0?'missing-provider':'no-positive-count'}
   if(records.has(id))assert.deepEqual(records.get(id),row)
   records.set(id,row)
  }
  const sort=(a,b)=>String(a.id).localeCompare(String(b.id))
  const homes=order(households).map(h=>({id:h.id,members:h.members.length,home:h.home,status:h.home!=null?'missing-provider':'unlinked'})).sort(sort)
  assert.equal(new Set(homes.map(h=>h.id)).size,homes.length)
  return {homes,stock:[...records.values()].sort(sort)}
 }
 const result=query(false)
 assert.deepEqual(query(true),result)
 const providers=['dining-rooms-generator','interior-layout-generator','enterable-interior-runtime','building-occupancy-registry','room-furnishing-generator','daily-routine-planner','household-home-routines','pick-up-and-hold','carry-heavy-objects','throw-objects']
 const positive=result.stock.filter(r=>r.units>0)
 const summary={households:households.length,people:people.length,students:people.filter(p=>p.duty==='student').length,footprints:result.stock.length,units:positive.reduce((n,r)=>n+r.units,0),cities:Object.fromEntries(Object.entries(Object.groupBy(positive,r=>r.city)).map(([k,v])=>[k,v.length])),missing:providers.filter(id=>!existsSync('src/things/'+id+'/thing.ts'))}
 const town={id:'town',city:'Waterloo',manager:'campus',permitted:true,models:['wood-1200',...Array(4).fill('ladder'),'wood-coffee','laminate-end','laminate-end'],era:'recent'}
 assert.equal(new Set(plan([town])[0].pieces.map(p=>p.key)).size,8)
 assert.equal(plan([{...town,permitted:false}])[0].pieces.length,0)
 assert.deepEqual([0,.30,.70,.90,.999].map(d=>selection(2,()=>d,{era:'recent'}).table),['wood-800','laminate-800','glass-800','folding','folding'])
 console.log(summary)
 writeFileSync(join(out,'census.json'),JSON.stringify({...result,summary,town:plan([town])}))
}
export async function coverage(page,out){
 const call=(k,...args)=>page.evaluate(([k,...args])=>walk.homeTablesQA[k](...args),[k,...args])
 const report=[]
 const save=()=>writeFileSync(join(out,'coverage.json'),JSON.stringify(report,null,2))
 async function frame(name,mode){
  const {image,...stats}=await call('record',mode)
  writeFileSync(join(out,name+'-'+mode+'.jpg'),Buffer.from(image.split(',')[1],'base64'))
  return stats
 }
 for(const city of ['Waterloo','Kitchener'])for(const [kind,count] of Object.entries({default:4,formal:4,study:4,counter:2})){
  const request={kind}
  if(kind!=='counter')request.selection=selection(4,()=>0,{formal:kind==='formal',study:kind==='study',era:kind==='formal'?'early':'recent'})
  const g=await call('prepare',request,city)
  assert.equal(g.usable,count)
  assert.equal((await call('audit',city)).length,1)
  if(kind==='study')assert.equal(new Set(g.seats.map(s=>s.name)).size,4)
  const ids=await page.evaluate(n=>Array.from({length:n},(_,i)=>walk.homeTablesQA.item(i).id),g.pieces.length)
  assert.equal(new Set(ids).size,g.pieces.length)
  for(const mode of ['close','wide','chase'])await frame(city+'-'+kind,mode)
  report.push({city,kind,ids,fixtures:g.fixturesUsed})
  console.log(city,kind,ids.length);save()
 }
 await call('reset')
 assert.equal((await call('stats')).bindings,0)
 for(const draw of [0,.3,.7,.9,.999]){
  const selected=selection(2,()=>draw,{era:'recent'})
  const pair=await call('prepare',{kind:'pair',selection:selected})
  assert.equal(pair.usable,2)
  assert.equal(pair.pieces[0].name,selected.table)
  report.push({draw,selected})
 }
 const faults=await call('fail')
 report.push({faults});save()
 assert.deepEqual(faults,{late:true,active:{groups:1,pending:0,listeners:0,bindings:1},denied:true,refused:0,durable:1,pending:1,expired:true,same:true,drained:{groups:0,pending:0,listeners:0,bindings:0}})
 console.log('streaming passed')
 const stress=await call('stress')
 console.log('stress',stress)
 report.push({stress});save()
 assert.equal(stress.pieces,616)
 assert(stress.calls>0&&stress.calls<=256&&stress.triangles>0&&stress.triangles<=341760)
 const cycles=[]
 for(let i=1;i<=10;i++){
  if(i===5){
   const path='**/assets/things/tables-and-chairs-home/wood-end-recent/home-l0.glb'
   await page.route(path,r=>r.fulfill({body:'bad GLB'}),{times:1})
   await assert.rejects(call('prepare',{single:'wood-end'}))
   await page.unroute(path)
  }
  await call('prepare',{single:'wood-end'})
  await call('record','wide',false,true)
  await call('reset')
  cycles.push(await call('stats'))
 }
 report.push({cycles});save()
 assert(cycles.every(v=>!v.bindings&&!v.listeners&&!v.pending&&v.geometries===cycles[0].geometries&&v.textures===cycles[0].textures))
 const views=['chase','wide','near','far','flight']
 for(const model of ['wood-1200','laminate-1200','glass-1200','folding','broken','lounge']){
  await call('prepare',model==='lounge'?{kind:model}:{single:model==='broken'?'glass-round':model})
  if(model==='broken')assert(await call('impact','top',20,1))
  const results=[]
  for(const [i,view] of [...views,...views.toReversed()].entries()){
   const pair=await call('compare',view)
   results.push({view,pair})
   if(i<5)await frame(model,view)
  }
  results.push({view:'roof',pair:await call('compare','flight',true)})
  report.push({model,results});save()
  console.log(model,Math.max(...results.flatMap(r=>r.pair.map(p=>p.max))))
  assert(results.every(r=>r.pair.every(p=>p.max<=1&&p.full-p.triangles===p.removed)))
  assert(results.some(r=>r.pair.some(p=>p.removed>0)))
 }
 await call('dispose');await call('dispose')
 assert.equal((await call('stats')).bindings,0)
}

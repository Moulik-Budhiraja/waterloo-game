import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fixture,planShell,floors,rect} from '../../../src/things/interior-shell-kit/plan.ts'
import {coverage,inventory,planRooms} from '../../../src/things/interior-shell-kit/inventory.ts'
import {selectShell} from '../../../src/things/interior-shell-kit/selection.ts'
const {floor,ceiling,crown,cover,substrate,wear,era,year,...sample}=fixture()
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
export function distributions(){
 let draws=0
 function expect(plan,key,get,values,counts){
  const expected=values.flatMap((v,i)=>Array(counts[i]).fill(v))
  assert.equal(expected.length,100)
  const found=Array.from({length:100},(_,n)=>get(selectShell({...sample,...plan},{[key]:n})))
  assert.deepEqual(found,expected,key+JSON.stringify(plan))
  draws+=100
 }
 const yes=(era,key,get,n)=>expect({era},key,get,[true,false],[n,100-n])
 const dry=[[70,15,5,10,0,0],[20,50,5,25,0,0],[25,45,15,10,5,0],[30,10,55,0,5,0]]
 const ceiling=[[85,10,5],[30,65,5],[40,55,5],[95,0,5]]
 const type=p=>['square','rect'].includes(p.ceiling)?'drop':p.ceiling
 expect({},'era',p=>p.era,[0,1,2,3],[15,30,30,25])
 for(const era of [0,1,2,3]){
  yes(era,'substrate',p=>p.substrate==='plaster',[95,35,5,0][era])
  yes(era,'covering',p=>p.cover==='paper',[35,25,15,5][era])
  yes(era,'crown',p=>p.crown,[75,15,35,20][era])
  yes(era,'door',p=>p.openings[0].leaf==='panelled',[90,20,50,45][era])
  expect({era},'ceiling',type,['smooth','popcorn','drop'],ceiling[era])
  expect({era},'floor',p=>p.floor,floors,dry[era])
 }
 for(const [use,counts] of Object.entries({kitchen:[0,0,20,20,60,0],bath:[0,0,20,20,60,0],washroom:[0,0,20,20,60,0],
  utility:[0,0,10,10,10,70],unfinished:[0,0,10,10,10,70],common:[10,30,30,10,20,0],shop:[5,10,25,15,30,15]}))
  expect({shop:true,use},'floor',p=>p.floor,floors,counts)
 expect({shop:true},'ceiling',type,['smooth','popcorn','drop'],[25,0,75])
 expect({shop:true,plenum:.199},'ceiling',type,['smooth'],[100])
 expect({},'wear',p=>p.wear,['clean','used','worn'],[20,65,15])
 for(const [choice,fixed,get,values,counts] of [
  ['grid',{ceiling:99},p=>p.ceiling,['square','rect'],[50,50]],
  ['paint',{covering:99},p=>p.cover,['neutral','sage','clay'],[70,20,10]]]){
  const actual=Array.from({length:100},(_,n)=>get(selectShell(sample,{...fixed,[choice]:n})))
  assert.deepEqual(actual,values.flatMap((v,i)=>Array(counts[i]).fill(v)))
  draws+=100
 }
 const years=[1944,1945,1979,1980,2009,2010].map(year=>selectShell({...sample,year}).era+1)
 assert.deepEqual(years,[1,2,2,3,3,4])
 return {years,draws}
}
export function combinations(){
 const keys=new Set()
 for(const substrate of ['drywall','plaster'])for(const cover of ['neutral','sage','clay','paper'])
 for(const floor of floors)for(const ceiling of ['smooth','popcorn','square','rect'])
 for(const era of [0,1,2,3])for(const crown of [false,true])for(const door of ['panelled','flush','bifold']){
  const p=selectShell({...sample,substrate,cover,floor,ceiling,era,crown,door})
  const b=planShell(p),o=b.openings[0]
  assert.deepEqual([p.substrate,p.cover,p.floor,p.ceiling,p.era,p.crown,o.leaf],[substrate,cover,floor,ceiling,era,crown,door])
  assert(b.solids.some(s=>s.finish===substrate+cover)&&b.solids.some(s=>s.finish===floor&&s.hi===0))
  assert.equal(b.trim.filter(t=>t.kind==='crown').length,crown?2:0)
  assert.equal(b.trim.filter(t=>t.kind==='casing').length,6)
  assert.equal(o.painted,era!==0)
  keys.add([substrate,cover,floor,ceiling,era,crown,o.leaf].join('/'))
 }
 assert.equal(keys.size,4608)
 return {combinations:keys.size,hash:digest([...keys].sort())}
}
export function reconcile(found){
 const c=JSON.parse(readFileSync('public/assets/campus.json','utf8'))
 const blocks=c.blocks.filter(b=>b.shop||['house','apartments','residential','dormitory','terrace','detached','semidetached_house','retail','commercial'].includes(b.kind))
 const ids=blocks.map(b=>b.id).sort((a,b)=>a-b)
 const shops=c.shops.map(b=>b.id).sort((a,b)=>a-b)
 assert.equal(new Set(ids).size,ids.length)
 assert.equal(found.blocks,c.blocks.length)
 assert.deepEqual(found.candidates.map(b=>b.id),ids)
 assert.deepEqual(found.shops,shops)
 assert.equal(found.unmatched.length,0)
 assert.deepEqual(found.candidates,inventory(c,[]).candidates)
 const counts={}
 for(const b of blocks)counts[b.kind]=(counts[b.kind]??0)+1
 const reversed=inventory({...c,blocks:c.blocks.reverse(),shops:c.shops.reverse()},[])
 assert.deepEqual(reversed.candidates,found.candidates)
 return {date:c.date,blocks:c.blocks.length,candidates:ids.length,visitable:blocks.filter(b=>b.visit).length,
  shops:shops.length,counts,ids:digest(ids),selections:digest(found.candidates),rooms:found.rooms}
}
export function extra(){
 const plan={...sample,city:'Kitchener',building:'additional',room:'B',neighbour:'A',year:1944,finishYear:2010,
  outline:[[-1.8,0],[1.8,0],[1.8,2],[0,2],[0,2.4],[-1.8,2.4]],holes:[rect(-1,.5,.3,.6)],
  wallCuts:[[[-1,.7],[-.5,.7],[-.6,1.2]]],palette:{floor:'vinyl'},evidence:{floor:'carpet'},saved:{floor:'ceramic'},
  ceiling:'smooth',openings:[{...sample.openings[0],type:'compact',hand:'right',swing:'out'}]}
 const p=planRooms([plan])[0]
 assert(p.owner.includes('/A/')&&p.p.era===3&&p.p.floor==='ceramic'&&p.openings[0].w===768)
 const reverse={...plan,room:'A',neighbour:'B',surfaces:['wall']}
 assert.throws(()=>planRooms([plan,reverse]),/duplicate ownership/)
 const other={...sample,building:'unlisted',openings:[]}
 const map={blocks:[],shops:[]}
 const a=inventory(map,planRooms([plan,other]))
 assert.deepEqual(a,inventory(map,planRooms([other,plan])))
 assert.equal(a.rooms.length,2)
 assert.equal(a.candidates.length,0)
 return coverage(p)
}

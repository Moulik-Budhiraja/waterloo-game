import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {appearance,draw,leisure,propose} from '../../../src/things/home-electronics/stock.ts'
import {accepts,electronics} from '../../../src/things/home-electronics/index.ts'
import {read as published} from '../building-classification/pages.mjs'

export async function coverage(out){
  for(const id of ['home-electronics','living-and-family-rooms-generator']){
    writeFileSync(join(out,id+'.txt'),execFileSync(process.execPath,['tools/world/findings/spec-'+id+'/audit.mjs']))
  }
  const read=file=>JSON.parse(readFileSync('public/assets/'+file))
  const {households,people}=read('population.json')
  const stock=new Map()
  for(const c of published('manifest.json').cells)for(const r of published(c.file).rows)stock.set(r.id,r)
  const homes=new Map()
  for(const b of stock.values())for(const alias of b.aliases)if(alias.source==='campus'&&!alias.part){
    assert(!homes.has(alias.feature)||homes.get(alias.feature)===b)
    homes.set(alias.feature,b)
  }
  const pending=[],personal=[]
  const byId=new Map(people.map(p=>[p.id,p]))
  for(const b of stock.values())for(let i=0;i<b.attributes.unitCount;i++){
    pending.push({key:[b.city,b.id,i],reason:'potential unit only, no occupancy registry'})
  }
  const units=pending.length
  for(const h of households){
    const b=homes.get(String(h.home))
    if(b)personal.push(...await propose({city:b.city,scope:h.id,household:h.id,owner:h.id,
      people:h.members.map(id=>byId.get(id))}))
    pending.push({key:['household',h.id],city:b?.city,building:b?.id,home:h.home,members:h.members,
      reason:h.home==null?'unlinked':!b?'no building crosswalk':'no published room slots'})
  }
  assert.equal(new Set(pending.map(r=>JSON.stringify(r.key))).size,pending.length)
  assert.deepEqual(households.flatMap(h=>h.members).sort(),people.map(p=>p.id).sort())
  assert.equal(new Set(personal.map(r=>r.key)).size,personal.length)
  assert(personal.every(r=>r.status==='pending'||r.status==='omitted'))
  writeFileSync(join(out,'linked.json'),JSON.stringify(personal,null,2))
  writeFileSync(join(out,'pending.json'),JSON.stringify(pending))
  const sample={city:'Waterloo',scope:'house',household:'H',owner:'H',people:[],unmanaged:true}
  const operators=[]
  for(const [operator,rooms] of [['UW Campus Housing',['Bedroom']],['Minota Hagey',['Great Hall']],
    ['Grebel',['Lounge 3','Lounge 4']],['99 Conestoga College Boulevard',['Bedroom','Bedroom','Kitchen lounge']]]){
    for(const [i,room] of rooms.entries()){
      operators.push(...await propose({...sample,operator,scope:operator+i,owner:operator,room,
        city:operator.startsWith('99')?'Kitchener':'Waterloo'},[],()=>0))
    }
  }
  const count=(a,k)=>a.filter(r=>r.slot===k&&r.status!=='omitted').length
  assert.deepEqual(['tv','telephone','console1','console2','router'].map(k=>count(operators,k)),[6,2,1,1,0])
  writeFileSync(join(out,'operators.json'),JSON.stringify(operators,null,2))
  const family={...sample,lounge:'family',people:[{id:'student',age:13,duty:'student'},{id:'other',age:22,duty:'work'},{id:'child',age:12,duty:'student'}]}
  const totals={}
  const inc=k=>totals[k]=(totals[k]??0)+1
  const fit=()=>({support:'rated'})
  for(let n=0;n<100;n++){
    const all=await propose({...family,fit},[],p=>p[4]==='request'?0:n)
    const tv=all.find(r=>r.slot==='tv')
    inc(tv.model)
    const fallback=await propose({...family,flat:true,fit:m=>({support:'cabinet',reason:m==='standing'?undefined:'no mount'})},[],p=>p[4]==='request'?0:n)
    assert.equal(fallback.find(r=>r.slot==='tv').model,'standing')
    for(const lounge of ['family','formal','open']){
      const trial=await propose({...family,lounge,fit},[],()=>n)
      if(count(trial,'tv'))inc(lounge)
      if(lounge==='family')for(const r of trial)if(r.status!=='omitted'){
        assert.notEqual(r.owner,'child')
        inc(r.owner+'-'+r.slot)
      }
    }
    const guests=await propose(family,[],p=>p[3]==='guest'?n:0)
    if(count(guests,'guest'))inc('guest')
    const {wear,finish}=appearance(n,n);inc(wear);inc(finish)
    if(leisure(n))inc(leisure(n))
  }
  assert.deepEqual(totals,{tube:5,standing:45,full:35,compact:15,family:75,open:50,
    'H-tv':75,'H-bar':30,'H-console':40,'H-controller':40,'H-guest':40,'H-speaker':25,'H-router':90,
    'H-tower':35,'H-monitor':35,'H-keyboard':35,'H-mouse':35,guest:50,
    'student-phone':90,'student-pad':90,'student-notebook':90,'student-supply':90,
    'other-phone':90,'other-pad':90,'other-notebook':45,'other-supply':45,
    graphite:50,white:30,slate:20,clean:40,used:50,worn:10,watch:35,check:25,play:10,listen:10})
  assert.equal(leisure(35,true,true),'charge')
  const key=['Waterloo','house','H','speaker','request']
  assert.equal(await draw(key),createHash('sha256').update(JSON.stringify([...key,1])).digest().readUInt32BE()%100)
  const service=electronics(null,null,undefined,()=>{})
  const facts={[JSON.stringify(['student','notebook'])]:{model:'notebook',status:'fulfilled',id:'laptop',reason:'installed'}}
  await service.publish({...family,facts})
  Object.assign(Object.values(facts)[0],{status:'moved',reason:'removed'})
  const before=await service.publish({...family,facts})
  const saved=service.save();assert(accepts(saved))
  const reload=electronics(null,null,saved,()=>{})
  assert.deepEqual(await reload.publish({...family,revision:2,snow:true,minute:0}),before)
  assert.equal(reload.dispositions().find(r=>r.id==='laptop').status,'moved')
  service.dispose();reload.dispose()
  const summary={units,households:households.length,people:people.length,pending:pending.length,linked:households.filter(h=>h.home!=null).length,totals}
  writeFileSync(join(out,'coverage.json'),JSON.stringify(summary,null,2))
  console.log(summary)
}

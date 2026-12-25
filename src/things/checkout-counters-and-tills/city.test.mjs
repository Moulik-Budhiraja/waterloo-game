import test from 'node:test'
import assert from 'node:assert/strict'
import {survey,directory,paid} from './city.ts'
import {Equipment} from './equipment.ts'
import {portable} from './portable.ts'
import {account,connect} from '../economy/thing.ts'
import {createInventory} from '../inventory-and-ownership/index.ts'

test('municipal and tenant identity, ambiguous point and unload',()=>{
  const src={city:'Kitchener',building:1,level:1,unit:'a',date:'2026-12-13',registers:[[0,1,0,0]],
    points:[{x:0,z:.717,product:'tea'}]}
  const [row]=survey(src)
  assert.equal(row.disposition,'linked')
  assert.notEqual(row.key,survey({...src,city:'Waterloo'})[0].key)
  assert.notEqual(row.key,survey({...src,unit:'b'})[0].key)
  assert.equal(survey({...src,points:[...src.points,...src.points]})[0].disposition,'unavailable')
  const q=src.points[0],events=[],calls=[],d=directory()
  d.subscribe((r,active)=>events.push(active))
  const room={items:{entries:new Map([['register',[{elements:{12:0,13:1,14:0,8:0,10:1}}]]])},
    activity:{points:{cells:new Map([[0,[q,q]]])}},l:{b:{id:1}},level:1,toRoom:p=>p,cleanup:[]}
  d.bindRoom(room,(...args)=>calls.push(args))
  paid(q,2)
  room.cleanup[0]()
  paid(q,2)
  assert.deepEqual(events,[true,false])
  assert.deepEqual(calls,[[1,2]])
  assert.deepEqual(d.audit('Waterloo'),[])
})
for(const interrupted of [false,true])test('portable shares, disconnect='+interrupted,()=>{
  const a=account('A','chequing','bank'),b=account('B','chequing','bank'),deposit=account('Cafe','chequing','sales')
  const inv=createInventory(),store={snapshot:()=>({status:'empty'}),watch:()=>()=>{}}
  const {service:s}=connect({signal:new AbortController().signal,get:k=>k==='save-state'?store:inv,
    checkpoint(){},onCleanup(){}},{instant:1789714800000,seed:[[a,1000],[b,1000],[deposit,0]],
    authorize:(q,id)=>JSON.parse(id)[0]===q.actor})
  function command(actor,source){
    return {actor,producer:'share-'+actor,reason:'dinner',serial:1,instant:1789714800000,place:'Central',
      expected:[source,deposit].map(id=>[id,s.wallet(JSON.parse(id)[0]).find(p=>p.id===id).revision])}
  }
  const result=s.issue({...command('Cafe',a),value:{creditor:deposit,debtor:a,event:'table',due:1789714800000,
    charge:{cents:500},city:'Waterloo'}})
  assert.equal(result.status,'committed')
  const invoice=s.obligations('Cafe')[0].id,e=new Equipment('short')
  e.portable=true
  assert.ok(e.lift(true))
  const pose={x:744,z:856.5,shoulder:[744,1270,536.5],facing:Math.PI,level:true,route:true,clear:true}
  const reader=portable(e,s,'Cafe',deposit,invoice,()=>true)
  for(const [actor,source,cents] of [['A',a,200],['B',b,300]]){
    const q={...command(actor,source),value:{invoice,source,cents}}
    const token=reader.begin(q)
    assert.ok(token)
    assert.equal(reader.begin(q),undefined)
    if(interrupted&&actor==='B')e.power(false)
    assert.equal(reader.contact({...token},pose),undefined)
    assert.equal(reader.contact(token,pose)?.status,e.powered?'committed':undefined)
    assert.equal(reader.contact(token,pose),undefined)
    assert.equal(reader.remaining(),actor==='A'||interrupted?300:0)
  }
  assert.equal(s.balance(a),800)
  assert.equal(s.balance(b),interrupted?1000:700)
  assert.equal(s.balance(deposit),interrupted?200:500)
  assert.equal(reader.begin({...command('B',b),serial:2,value:{invoice,source:b,cents:1}}),undefined)
})

import {readFileSync} from 'node:fs'
import {readAsset} from '../asset-pipeline/index.ts'
import {inventory,control} from '../performance-budget/index.ts'
import {capacity,accountKit,registerCounters} from './budget.ts'
import {models} from './equipment.ts'
test('192 shell overlap, per-level ceilings and reversible render control',()=>{
  const group={visible:true},off=registerCounters(new Set([group]))
  try{
    const id='checkout-counters-and-tills'
    assert.equal(inventory().find(v=>v.owner===id).peak,192)
    const take=control(id,[[false]])
    assert.equal(group.visible,false)
    take.advance(0)
    take.finish()
    assert.equal(group.visible,true)
    for(const model of Object.keys(models)){
      const asset=readAsset(JSON.parse(readFileSync('public/assets/things/'+id+'/'+model+'/manifest.json')))
      const {levels,peak}=accountKit(asset,capacity)
      assert.equal(levels.reduce((s,v)=>s+v.triangles,0),peak.triangles)
      for(const [i,l] of asset.levels.entries()){
        assert.equal(l.eligible,i===0)
        assert.throws(()=>accountKit(asset,capacity.with(i,capacity[i]+1)))
      }
      console.log(model,peak.triangles,peak.colourDraws,peak.shadowDraws)
    }
  }finally{off()}
})

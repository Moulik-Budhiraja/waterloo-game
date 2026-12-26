import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {propose,verifyBatch,audit,styleIndex} from './programme.ts'
const home={id:'one',city:'Waterloo',owner:'shared',members:['z','x','b','a'],incomeBand:1,tidiness:0,
 personal:true,students:true,ages:{z:20,x:21,b:22,a:23},draws:{drink:.5,yaw:.5},style:0,existing:{'pan/0':{id:'stove',key:'skillet-1'}}}
test('canonical programme and restored contained titles',()=>{
 for(const family of [false,true]){
  const p=family?{...home,style:1,city:'Kitchener',personal:false,students:false,tidiness:1,incomeBand:4,ages:{z:31,x:33,b:1,a:6}}:home
  const {plan,registered,load}=verifyBatch(p)
  assert.deepEqual(plan,propose({...p,members:[...p.members].reverse()}))
  assert.equal(registered,plan.lines.length-1)
  assert.equal(plan.category,'inferred')
  assert.equal(load.row.mass,7600);assert.equal(load.row.volume,22100070)
  assert.deepEqual(plan.cold,{count:14,mass:7600,volume:22100070,depth:385})
  const by=k=>plan.lines.filter(l=>l.line===k)
  assert.deepEqual(['side','mug','tin','dry','pan'].map(k=>by(k).length),[6,6,6,8,family?5:2])
  assert.equal(by('pan')[1].key,family?'stockpot-1':'saucepan-1')
  assert.equal(by('side').filter(l=>l.dirty).length,family?0:4)
  assert.equal(new Set(by('mug').map(l=>l.owner)).size,family?1:4)
  assert.deepEqual(['noodle','rice','cereal'].map(k=>by('dry').filter(l=>l.key.startsWith(k)).length),family?[2,4,2]:[4,2,2])
  assert.equal(verifyBatch({...p,owner:undefined}).registered,0)
 }
})
test('shortages, styles, restrictions, adult eligibility and duplicate rooms',()=>{
 assert.deepEqual([0,.25,.5,.75,1-2**-53].map(styleIndex),[0,1,2,3,3])
 const p={...home,style:undefined,history:[{id:'1',days:27,style:2,spices:['jar-9']}],allows:(a,r)=>r.form!=='rice',draws:{drink:.49},bays:{pan:0}}
 const plan=propose(p)
 assert.equal(plan.style,2);assert.equal(plan.category,'short')
 assert(!plan.lines.some(l=>l.key?.startsWith('rice')))
 assert.equal(plan.lines.filter(l=>l.key?.startsWith('tall')).length,4)
 assert.equal(audit(p.city,[p,p]).programmes.length,1)
 assert.equal(propose({...home,workplace:'staff'}).lines.length,8)
 assert.equal(propose({...home,display:true}).lines.length,0)
})
test('population coverage',()=>{
 const {households}=JSON.parse(readFileSync('public/assets/population.json'))
 const counts={};let total=0
 for(const h of households){
  const p={...h,owner:h.id,city:'detached',tidiness:.5}
  const {plan,registered}=verifyBatch(p)
  assert.equal(plan.lines.length,registered+plan.lines.filter(l=>l.short).length)
  assert.deepEqual(propose({...p,members:[...h.members].reverse()}),plan)
  total+=registered
  for(const l of plan.lines)counts[l.line]=(counts[l.line]??0)+1
 }
 assert.deepEqual(['side','mug','tin','dry','pan'].map(k=>counts[k]),[4812,4493,4493,6493,3191])
 assert.equal(households.filter(h=>h.home!=null).length,2)
 console.log({total,counts})
})
test('overflow tray, scarce bays, spare jars and adult threshold',()=>{
 const p={...home,members:['a','b','c','d','e','f','g'],draws:{drink:0},bays:{food:9}}
 const {plan}=verifyBatch(p)
 assert.equal(plan.lines.filter(l=>l.line==='tray').length,2)
 assert.equal(plan.lines.filter(l=>l.line==='spoon'&&!l.covered).length,2)
 assert.equal(plan.lines.filter(l=>l.key?.startsWith('bottle')).length,4)
 assert.equal(plan.cold.count,19)
 assert.equal(plan.lines.filter(l=>l.role==='freezer').length,5)
 assert.equal(plan.lines.filter(l=>l.line==='dry'&&l.short).length,10)
 const unavailable=propose({...home,allows:(a,r)=>r.form!=='rack'})
 assert(unavailable.lines.filter(l=>l.line==='jar').every(l=>l.bay.startsWith('food/')))
})
test('preference, history ties, permitted copies and exhausted styles',()=>{
 const history=[{id:'a',days:28,style:0,spices:[]},{id:'b',days:1,style:2,spices:[]},
  {id:'b',days:1,style:2,spices:[]},{id:'c',days:2,style:1,spices:[]}]
 assert.equal(propose({...home,history}).style,0)
 assert.equal(propose({...home,style:undefined,history}).style,1)
 const denied=propose({...home,allows:(actor,r)=>actor!=='a'||!['rice','noodle','cereal'].includes(r.form)})
 assert.deepEqual(denied.lines.filter(l=>l.short).map(l=>l.copy),[0,4])
 assert.equal(propose({...home,personal:false,allows:()=>false}).lines.filter(l=>!l.short).length,1)
})

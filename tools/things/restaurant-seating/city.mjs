import assert from 'node:assert/strict'
import {directory,consumers} from '../../../src/things/restaurant-seating/directory.ts'
import {programme,guided,uptown} from '../../../src/things/restaurant-seating/programme.ts'
import {serviceBook,accepts} from '../../../src/things/restaurant-seating/service.ts'
import {checkpoints} from '../../../src/things/feature-modules/storage.ts'
import {load} from '../../world/wishlist.mjs'
assert.deepEqual([...consumers].sort(),load().filter(x=>x.deps.includes('restaurant-seating')).map(x=>x.id).sort())
for(const [n,count] of [[0,0],[4,16],[5,18]]){
  const bays=Array.from({length:n},(_,i)=>({key:String(i)}))
  assert.equal(programme('cafe',bays,()=>[]).reduce((n,b)=>n+b.count,0),count)
}
assert.equal(programme('pub',[{key:'1',minimum:4}],()=>['door'])[0].count,0)
assert.equal(programme('cafe',[{key:'2',accessible:true}],()=>[])[0].count,3)
assert.deepEqual([699,700].map(inset=>guided({path:1800,door:1800,intersection:3000,inset})),[false,true])
assert.deepEqual([331,401,1031,1101].map(date=>uptown({path:1800,door:1800,gate:1200,accessible:1,fenced:true,date})),[false,true,true,false])
const index=directory(),events=[]
const off=index.on(e=>events.push(e.cause))
const t={key:'a',kind:'shared',x:0,z:0,y:0,yaw:0,places:[{key:'p',occupied:true,x:0,z:1,angle:Math.PI}]}
const polygon=[[0,0],[0,1],[1,1],[1,0]]
const evidence=new Map([['a',{deck:polygon,delivery:polygon,host:'H',appliance:'grill',outlet:'wall',cup:polygon,rail:190,rank:1}]])
index.replace([t],evidence)
for(const [i,c] of consumers.entries()){
  const r=index.read('a',c)
  assert.ok(r[['delivery','host','appliance','outlet','cup','rail','rank','cyclic'][i]])
  assert.equal(r.table,t)
}
const ticket=index.deal('a',1)
assert.ok(ticket.valid())
assert.ok(!index.deal('a',1))
index.replace([{...t,places:[]}])
assert.ok(!ticket.valid())
for(const c of consumers)assert.equal(index.read('a',c).revision,2)
index.replace([])
for(const c of consumers)assert.equal(index.read('a',c),undefined)
off();off();index.stop()
assert.deepEqual(events,['ready','changed','removed'])
let commits=0,stored,writes=0
const open=checkpoints({read:()=>stored,write:(_,value)=>{
  if(!writes++)throw Error('checkpoint denied')
  stored=structuredClone(value)
}})
const item={id:'restaurant-seating',version:1,accepts}
const state=open(item,assert.fail)
const book=serviceBook(undefined,()=>state.write(book.save()))
book.bindService('p',{status:()=>({use:'empty',clear:true,open:true,finish:'pub',period:'breakfast'}),
  stock:id=>({name:'coaster',id,grams:18}),commit:()=>{commits++;return true}})
const request={key:'p',actor:'staff',producer:'kitchen',serial:1,expected:0,op:'reset',ids:['piece']}
assert.throws(()=>book.service(request),/denied/)
assert.equal(book.service(request).items.length,1)
assert.equal(stored,undefined)
const retry=open(item,assert.fail)
assert.ok(accepts(retry.saved))
retry.write(retry.saved)
assert.equal(writes,2)
assert.equal(serviceBook(open(item,assert.fail).saved).service(request).items.length,1)
assert.equal(commits,1)
console.log('8 consumers, revocation, cafe cycle, patio boundaries and one checkpoint recovery passed')

// Isolated real Economy and Inventory with synthetic accounts. No physical card or stock delivery.
import assert from 'node:assert/strict'
import {account,cash,bank,connect} from '../../../../src/things/economy/thing.ts'
import {createInventory} from '../../../../src/things/inventory-and-ownership/index.ts'
const instant=Date.parse('2026-09-17T21:03:00Z')
const merchant='cafe-o',drawer=account(merchant,'till','lane'),deposit=account(merchant,'chequing','sales')
const basket={merchant,place:'9-901 Victoria St N',lines:[{seller:merchant,city:'Kitchener',product:'tea',
  variant:'standard',unit:'serving',channel:'pickup',quantity:1}]}
function probe(method,till,float){
  const inventory=createInventory(),cleanup=[]
  const store={snapshot:()=>({status:'empty'}),watch:()=>()=>{}}
  const {service:s}=connect({signal:new AbortController().signal,onCleanup:f=>cleanup.push(f),
    get:k=>k==='save-state'?store:inventory,checkpoint(){}},
    {instant,seed:[[drawer,float],[deposit,0],[bank,1000]],authorize:(q,id,act,proof)=>
      act==='open'?q.actor==='world':JSON.parse(id)[0]===q.actor&&(id!==bank||proof==='fixture')})
  try{
    const tender=method==='cash'?{method,till,source:cash,presented:500}:{method,till,source:bank,credential:'fixture'}
    const quote=s.quote(basket,tender,instant)
    assert.equal(quote.status,'quoted')
    const expected=[tender.source,till].map(id=>[id,s.wallet(JSON.parse(id)[0]).find(r=>r.id===id).revision])
    const command={producer:'probe',serial:1,actor:'player',instant,reason:'sale',place:basket.place,expected,value:{quote,contact:true}}
    const first=s.settle(command),repeat=s.settle(command)
    return [method,quote.total,quote.change,first.status,repeat.status,...[cash,bank,drawer,deposit].map(s.balance)]
  }finally{for(const f of cleanup.reverse())f()}
}
const rows=[probe('cash',drawer,265),probe('cash',drawer,264),probe('electronic',deposit,265),probe('electronic',drawer,265)]
console.table(rows)
assert.deepEqual(rows.slice(0,3),[
  ['cash',235,265,'committed','duplicate',4265,1000,500,0],
  ['cash',235,265,'change','change',4500,1000,264,0],
  ['electronic',236,0,'committed','duplicate',4500,764,265,236]
])
// Record any upstream tightening of this permissive routing separately.
console.log('Electronic payment addressed to the physical till:',rows[3][3],rows[3][7])

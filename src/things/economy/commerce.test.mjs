import test from 'node:test'
import assert from 'node:assert/strict'
import {cases,scenario} from '../../../tools/things/economy/scenarios.mjs'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {account,cash,bank,connect,accepts,prices,catalogue,limit,period} from './thing.ts'
import {boundary} from '../game-clock/calendar.ts'
const ids={cash,bank,shop:account('cafe-o','till','counter'),employer:account('employer','chequing','payroll'),
  housing:account('uw','chequing','housing'),utility:account('utility','chequing','bills'),city:account('Waterloo','chequing','tickets'),
  resident:account('resident','cash','purse'),reserve:account('atm','clearing','external')}
for(const [name,values] of Object.entries(cases))test(name,()=>{
  const disk={}
  function run(after){
    const faults=new Set(),cleanup=[]
    const snapshot=k=>disk[k]?{status:'durable',record:{data:disk[k]}}:{status:'empty'}
    const store={snapshot,watch:()=>()=>{}}
    const inventory=createInventory(disk['inventory-and-ownership'],()=>{
      if(!faults.has('inventory'))disk['inventory-and-ownership']=structuredClone(inventory.save())
    })
    const ctx={signal:new AbortController().signal,saved:disk.economy,onCleanup:f=>cleanup.push(f),
      get:k=>k==='save-state'?store:inventory,checkpoint(){
        if(!faults.has('deny'))disk.economy=instance.save()
      }}
    const instance=connect(ctx,{instant:0,authorize:()=>true,
      seed:Object.entries(ids).map(([k,id])=>[id,values[k]??(k==='cash'?4500:0)])})
    const {service}=instance
    scenario({ids,service,inventory,fault:k=>faults.add(k),command:q=>service.transfer(q),
      request:(serial,n)=>({serial,actor:'player',reason:'deposit',place:'test',instant:0,producer:name,
        legs:[{id:cash,cents:-n,revision:1},{id:bank,cents:n,revision:0}]})},name,after)
    assert.ok(accepts(instance.save()))
    for(const cleanupFn of cleanup.reverse())cleanupFn()
  }
  run(false)
  if(['inventoryDenied','economyDenied','rent','rollback'].includes(name))run(true)
})
test('included tax and cash limits, expiry, duplicates and invalid extension',()=>{
  const market=prices(()=>{},[])
  const row={...catalogue[0],tax:'included',rate:13,cents:limit,end:100}
  const off=market.registerPrices(row.seller,[row])
  assert.throws(()=>market.registerPrices(row.seller,[row]),/overlap/)
  const quote=(quantity,discount)=>market.quote({merchant:row.seller,place:'cafe',lines:[{...row,quantity,discount}]},
    {method:'cash',source:cash,till:ids.shop},99)
  assert.equal(quote(1,0).included,115044247788)
  assert.equal(quote(1,limit-113).included,13)
  assert.equal(quote(1,2).total,limit)
  assert.equal(quote(2,limit).status,'range')
  assert.equal(market.price(row,100),'missing')
  off()
  market.registerPrices(row.seller,[{...row,tax:'ordinary'}])
  assert.equal(quote(1,0).status,'range')
})
test('Toronto gap and repeated hour use first valid minute',()=>{
  assert.equal(period({anchor:'2027-02-14',minute:150,months:1},1).due,boundary('2027-03-14',180))
  assert.equal(period({anchor:'2027-10-07',minute:90,months:1},1).due,Date.parse('2027-11-07T05:30Z'))
})

function fixture(){
  const inv=createInventory(),store={snapshot:()=>({status:'empty'}),watch:()=>()=>{}}
  const {service:s,save}=connect({signal:new AbortController().signal,get:k=>k==='save-state'?store:inv,
    onCleanup(){},checkpoint(){}},{instant:0,authorize:()=>true,seed:[[ids.utility,0],[ids.resident,2000],[ids.employer,20000]]})
  let serial=0
  const instant=boundary('2027-02-01',720)
  function send(method,value,expectedStatus='committed'){
    const expected=[cash,bank,ids.utility,ids.resident,ids.employer].map(id=>[id,s.wallet(JSON.parse(id)[0]).find(p=>p.id===id).revision])
    const result=s[method]({producer:'extra',serial:serial+1,actor:'player',instant,reason:method,place:'Kitchener',expected,value})
    assert.equal(result.status,expectedStatus)
    if(expectedStatus==='committed')serial++
    return result.receipt
  }
  return {s,save,send,instant}
}
test('missing meter remains unbilled, later reads still issue and a corrected reading applies once',()=>{
  const {s,save,send,instant}=fixture()
  const end=boundary('2027-03-01',0)
  const usage=[{instant,litres:1000}]
  send('schedule',{contract:'meters',debtor:cash,creditor:ids.utility,city:'Kitchener',months:1,anchor:'2027-01-01',minute:720,end,
    readings:[['2027-02-01',usage]]})
  assert.equal(s.advance(end).status,'committed')
  assert.deepEqual(s.schedules()[0].missing,['2027-01-01'])
  assert.equal(s.obligations('player').length,1)
  const correction={contract:'meters',date:'2027-01-01',usage}
  send('reading',correction)
  send('reading',correction,'invalid')
  assert.equal(s.obligations('player').length,2)
  assert.equal(s.balance(cash),4500)
  assert.ok(accepts(save()))
  const invalid=structuredClone(save())
  invalid.journal.at(-1).request.input.op.value.usage[0].litres=-1
  assert.ok(!accepts(invalid))
})
test('roommate paid part of a disputed charge, issuer returns overpayment and preserves original',()=>{
  const {s,save,send,instant}=fixture()
  const issue={debtor:cash,creditor:ids.utility,city:'Kitchener',event:'fee',due:instant,charge:{cents:1500}}
  send('issue',issue)
  send('issue',issue,'conflict')
  const invoice=s.obligations('player')[0].id
  send('pay',{invoice,source:ids.resident,cents:1000})
  send('adjust',{invoice,decision:'dispute'})
  send('adjust',{invoice,decision:'reduce',cents:800})
  const i=s.obligations('player')[0]
  assert.deepEqual([i.original,i.remaining,i.paid,i.reduced,s.balance(ids.resident),s.balance(ids.utility)],[1500,0,700,800,1300,700])
  assert.ok(accepts(save()))
})
test('student eligibility, premium, withheld amounts, fixed fee and actual expenses are separate',()=>{
  const {s,save,send,instant}=fixture()
  const job={worker:bank,employer:ids.employer,contract:'work',shift:'student',start:instant-3600000,end:instant}
  const r=send('work',{...job,student:true,premium:50,final:true,deductions:[{id:ids.utility,cents:100}]})
  assert.equal(r.gross,1740)
  assert.equal(s.balance(bank),1640)
  const fixed={...job,start:instant,shift:'fixed',fee:500}
  send('work',fixed)
  send('work',fixed,'closed')
  const expense={...job,start:instant,expense:{id:'train',cents:300}}
  send('work',expense)
  send('work',expense,'invalid')
  assert.equal(s.balance(bank),2440)
  assert.ok(accepts(save()))
})

import {Repairs,incident} from '../../../src/repairs.ts'
import {Response} from '../../../src/response.ts'
import {PetWalk} from '../../../src/pet-walk.ts'
import {household} from '../../../src/care.ts'
import {roster,shiftPage} from '../../../src/shifts.ts'
import {act,duty,signOn} from '../../../src/duty.ts'
import {prices} from '../../../src/city-state.ts'
import {arrange,settle as device} from '../../../src/device-market.ts'
import {initial,settle,actions} from '../../../src/fleet.ts'
import {fares,start,validate} from '../../../src/duty.ts'
import {account,cash} from '../../../src/things/economy/ledger.ts'
import {walletId} from '../../../src/things/inventory-and-ownership/index.ts'
function eq(a,b){
  if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify({actual:a,expected:b}))
}
export function legacy(w,after){
  const {name,product,amount}=window.seed,c=w.city.state,d=c.data,m=c.money,p=w.economyProbe,s=p.service
  const client={id:1,x:-22.71,z:39.35,place:'Porter'}
  const bal=()=>Math.round(d.cash*100)
  const count=()=>s.statement(cash).length
  const state=()=>[bal(),d.owed,d.jobs,d.item?.left??0,count()]
  if(after){
    eq(state(),JSON.parse(sessionStorage.expected))
    if(name==='coffee')eq([c.purchase('coffee'),d.item.stolen],[false,false])
    if(product)eq(c.handoff(1),false)
    if(name==='device')eq(device(c,'basic',1,1,'player'),false)
    if(name==='fleet')eq(d.fleet.cash.resident,2161156)
    return
  }
  if(name==='wallets'){
    const people=w.homes.town.people.map(x=>x.id),inv=p.inventory
    const before=inv.audit().count,n=count()
    for(let i=0;i<2;i++){
      const ids=people.map(walletId)
      eq(new Set(ids).size,2493)
      eq(people.every((id,j)=>inv.get(ids[j])?.owner===id&&s.wallet(id).some(r=>JSON.parse(r.id)[2]===ids[j])),true)
      eq(!!inv.adopt({people,items:[],marks:[]}),false)
    }
    eq([inv.audit().count,count()],[before,n])
  }else if(product){
    eq(c.order(client),true)
    eq(c.purchase(product),true)
    eq(bal(),4500-prices[product]*100)
    eq([c.handoff(1),c.handoff(1),d.jobs,bal()],[true,false,1,5300])
  }else if(name==='coffee'){
    eq(c.purchase('coffee'),true)
    eq([d.item.left,d.item.stolen,bal()],[3,false,4200])
  }else if(name==='repay'){
    c.repay();eq([d.cash,d.owed],[0,48])
    d.lester=incident()
    const repair=new Repairs({state:c,p:{x:0,z:0},life:{},crowd:{}},{live:new Map(),phys:{}})
    repair.tick(12);repair.tick(7);repair.assign(true);repair.job.step=3
    repair.finish();repair.finish();eq([d.jobs,bal()],[1,3000]);c.repay()
    eq([d.cash,d.owed],[0,18])
  }else if(name==='theft-debt'){
    c.access('car',false,[1]);c.access('car',false,[1]);c.repay()
    eq([d.cash,d.owed],[0,3])
  }else if(name==='free'){
    const n=count()
    eq(c.access('car',false,[]),true)
    eq(c.refill(),true)
    eq([count(),d.owed],[n,0])
  }else if(name==='fare'){
    const t=start(),r=t.residents[1]
    fares.set(t,m.fare);r.cents=1
    validate(t,r);validate(t,r)
    eq([r.cents,r.paid,s.balance(account('GRT advance/Jo','clearing','external')),s.balance(account('GRT','till','fares'))],[-299,300,-299,300])
    const n=s.statement(account('GRT','till','fares')).length
    validate(t,t.residents[0]);validate(t,t.residents[3])
    eq(s.statement(account('GRT','till','fares')).length,n)
    validate(t,t.residents[2]);eq(s.balance(account('GRT','till','fares')),700)
    d.busDuty=t
  }else if(name==='fleet'){
    let prev=initial()
    function step(action){
      const cmd={id:'cmd'+prev.revision,revision:prev.revision,minute:740+prev.revision,action,epoch:prev.epoch}
      const next=settle(prev,cmd)
      eq(bal(),prev.cash.resident)
      eq(c.fleetTransfer(next,()=>{
        if(!m.fleet(prev,next))return false
        d.fleet=next;c.save();return true
      }),true)
      const n=count()
      eq(settle(next,cmd)===next,true)
      eq([count(),bal()],[n,next.cash.resident])
      for(const who of ['buyer','seller'])eq(s.balance(account('fleet/'+who,'cash','purse')),next.cash[who])
      prev=next
    }
    step('talk');step('offer')
    while(prev.stage<actions.length){
      if(prev.stage===6){step('leaveKey');step('loss')}
      step(actions[prev.stage])
    }
  }else if(name==='device'||name==='device-short'){
    eq(arrange(c,'basic',client),true)
    eq(device(c,'basic',1,1,'player'),name==='device')
    eq(bal(),name==='device'?2700:1799)
  }else if(name.startsWith('share')){
    eq(c.access('car',true,[]),name==='share')
    eq(bal(),name==='share'?3300:1199)
  }else if(name==='driver'){
    const t=d.busDuty=start()
    signOn(t,[]);t.stop=7
    act(t,'g')
    eq(t.receipts[duty],786)
    eq(c.record('Route 30 wages',t.receipts[duty]/100,'GRT',duty),true)
    eq(c.record('Route 30 wages',t.receipts[duty]/100,'GRT',duty),false)
    eq(bal(),5286)
  }else if(name==='roster'){
    d.employment={...roster(20804,1070),phase:'working',served:true}
    shiftPage(c,{day:20804,minute:1070,here:true,busy:false,people:[]}).choices.get('Work until 18:00')()
    eq([bal(),d.employment.receipts[0].minutes],[4800,10])
  }else if(name.startsWith('strap')){
    const response=new Response(w.phys,undefined,c),a=response.cases[0]
    Object.assign(a,{state:'closed',asked:true,returned:true})
    response.sees=()=>true
    const actor={x:a.owner.x+1,z:a.owner.z,elapsed:0}
    response.act(actor,a);response.act(actor,a)
    eq([a.paid,a.owner.cash,bal()],name==='strap'?[true,1000,4000]:[false,500,499])
  }else if(name.startsWith('grocer')){
    const pet=Object.assign(Object.create(PetWalk.prototype),{city:c,s:{...household(),phase:'covered',missed:true},
      permitted:()=>true,visible:()=>true})
    const offer=pet.offer(w.p)
    offer.perform();offer.perform()
    eq([pet.s.inventory.groceries,pet.s.money.grocer,bal()],name==='grocer'?[1,650,3850]:[0,0,649])
  }else if(name==='qa'){
    eq(m.adjust(600000),true);eq(bal(),600000)
    eq(m.adjust(4500),true);eq(bal(),4500)
    eq(m.adjust(2500000),true);eq(bal(),2500000)
  }else if(name==='rental'){
    const v=w.cycles
    Object.assign(v,{enabled:()=>true,near:()=>0,people:()=>[],changed(){}})
    v.act();eq(v.resident.lease,true)
    v.resident.started-=60;v.act(true);v.act(true)
    eq([v.resident.lease,v.resident.debt,bal(),s.obligations('player')[0].remaining],[false,30,0,30])
  }else if(name==='fuel'){
    const v=w.cycles
    Object.assign(v,{enabled:()=>true,near:()=>1,atPump:()=>true,nozzle:3,delivered:0})
    for(let i=0;i<4;i++)v.step(.05,{})
    v.save()
    eq([v.delivered,bal(),d.cycles.delivered],[100,4484,100])
  }else if(name==='bike'){
    const v=w.cycles
    eq(c.cycleTransfer(()=>{
      v.resident.cents-=550000
      v.resident.title=v.resident.inventory.keys=true
      d.keys.push('plaza-motorcycle');v.save();return true
    }),true)
    Object.assign(v,{fuel:0,active:1,sync(){},off(){this.active=-1}})
    v.recover();eq([v.fuel,bal()],[.1,49984])
  }else if(amount){
    const n=bal(),ok=n+amount>=0
    eq(m.post(name,amount,name,name),ok)
    eq(m.post(name,amount,name,name),false)
    eq(bal(),n+(ok?amount:0))
  }else if(name==='negative')eq([d.cash,d.owed],[0,5])
  else if(name==='invalid'){eq(c.purchase('coffee'),false);eq(localStorage.getItem('waterloo.thing.1.economy'),null);return}
  else eq(bal(),0)
  c.save()
  for(const row of p.inspect().snapshot.record.data.journal)eq(row.entries.reduce((a,e)=>a+e.delta,0),0)
  sessionStorage.expected=JSON.stringify(state())
  if(product==='coffee'){
    const key='waterloo.city.1'
    localStorage.setItem(key,JSON.stringify({...JSON.parse(localStorage.getItem(key)),cash:45}))
  }
}

import {itemId} from '../../../src/things/inventory-and-ownership/index.ts'
import {boundary} from '../../../src/things/game-clock/calendar.ts'
import {createClock} from '../../../src/things/game-clock/index.ts'
import {catalogue,eventId,limit,usageLines} from '../../../src/things/economy/thing.ts'

function equal(value,expected){
  if(JSON.stringify(value)!==JSON.stringify(expected))throw Error(JSON.stringify({value,expected}))
}
const noon=date=>boundary(date,720)
const initial=noon('2026-12-19'),march=noon('2027-03-31'),dec=noon('2026-12-31')
const cup=itemId('probe','cup'),tea={kind:'tea',size:[90,90,140],mass:350,socket:'food'}
const slot=actor=>({actor,slot:'food'})
const unit={key:'cup',def:tea,place:slot('cafe-o'),owner:'cafe-o'}
const key=(seller,product)=>{
  const {city,channel,variant,unit}=catalogue.find(r=>r.seller===seller&&r.product===product)
  return {seller,product,city,channel,variant,unit}
}
export const cases={
  cash:{},card:{},change:{shop:265},short:{shop:264},revision:{},cancel:{},miss:{},stock:{},capacity:{},holder:{},
  sale:{},inventoryDenied:{},economyDenied:{},wages:{employer:10000},unpaid:{employer:897},boundary:{employer:2000},
  endpoints:{cash:0,employer:limit},rent:{bank:500000},rollback:{bank:500000},bills:{},resident:{resident:4500}
}
export function scenario(p,name,after=false){
  const {ids,service:s,inventory:inv}=p
  const {cash,bank,shop,employer,utility,city,housing,resident}=ids
  const balance=id=>s.balance(id)
  const revision=id=>s.wallet(JSON.parse(id)[0]).find(v=>v.id===id).revision
  const expected=(...keys)=>keys.map(id=>[id,revision(id)])
  let serial=1
  const meta=(actor='player',instant=initial)=>({serial,producer:name,actor,instant,reason:name,place:'offsite'})
  function done(result){
    equal(result.status,'committed');serial++
    return result.receipt
  }
  const bill=(creditor,event)=>s.obligations('player').find(i=>i.id===eventId(creditor,event))
  function pay(invoice,source,to,cents,actor='player',instant=initial){
    return s.pay({...meta(actor,instant),expected:expected(source,to),value:{invoice,source,cents,...(source===bank?{credential:'card'}:{})}})
  }
  if(['rent','rollback'].includes(name)){
    if(!after){
      const price=s.price(key('uw','clv-family'),dec)
      done(s.schedule({...meta(),expected:expected(bank,housing),value:{contract:'lease',city:'Waterloo',anchor:'2026-12-31',minute:720,
        months:1,end:boundary('2027-04-01',0),price,debtor:bank,creditor:housing,mandate:{contract:'lease',enabled:true,credential:'card'}}}))
    }
    let fail=false
    const clock=createClock(after?march:initial,{fault(phase,owner){if(fail&&phase==='commit'&&owner==='z')throw Error('rollback')}})
    const detach=s.attachClock(clock)
    const remove=clock.participate('z',{snapshot:()=>({}),nextBoundary:()=>null,advance(){},reduce(){},validate(){},commit(){},restore(){}})
    const skip=(id,untilMs)=>clock.skip({owner:'fixture',id,reason:'sleep',untilMs}).status
    try{
      equal(s.advance(march).status,'attached')
      if(!after){
        equal(skip('before',dec-60000),'complete');equal(s.obligations('player').length,0)
        equal(skip('due',dec),'complete');equal(balance(bank),335000)
        if(name==='rollback'){
          fail=true;equal(skip('march',march),'failed');fail=false
          equal([balance(bank),s.obligations('player').length],[335000,1])
        }
      }
      equal(skip('march',march),'complete')
      const invoices=s.obligations('player',march)
      equal(invoices.map(i=>i.due),[dec,noon('2027-01-31'),noon('2027-02-28'),march])
      equal(invoices.map(i=>i.remaining),[0,0,0,165000]);equal(balance(bank),5000)
      equal(s.statement(bank).filter(r=>r.request.kind==='business').length,3)
      if(after){
        serial=2
        done(pay(invoices[3].id,bank,housing,5000,'player',march+60000))
        const i=s.obligations('player',march+60000)[3]
        equal([i.remaining,i.state,i.timing],[160000,'partial','overdue'])
      }
    }finally{remove();detach();clock.stop()}
    equal(s.advance(dec).status,'idle');equal(balance(bank),after?0:5000)
    return
  }
  if(name==='bills'){
    const issue=(creditor,city,event,due,charge)=>s.issue({...meta(JSON.parse(creditor)[0],due),expected:expected(creditor,cash),
      value:{debtor:cash,creditor,city,event,due,charge}})
    for(const [instant,cents] of [[initial,7030],[noon('2027-01-01'),7545]]){
      done(issue(utility,'Kitchener',String(instant),instant,{usage:[{instant,litres:10000}]}))
      equal(bill(utility,String(instant)).remaining,cents)
      for(const litres of [0,1,2,1e9])equal(usageLines({instant,litres}),litres===1e9?
        instant===initial?[302530000,400490000]:[321590000,432930000]:litres===2?[1,1]:[0,0])
    }
    const fine=key('Waterloo','overnight')
    done(issue(city,'Waterloo','ticket',initial,{fine,offence:initial}))
    const invoice=eventId(city,'ticket')
    equal([bill(city,'ticket').remaining,balance(cash)],[4200,4500])
    const adjust=(actor,decision)=>done(s.adjust({...meta(actor),expected:expected(city,cash),value:{invoice,decision}}))
    adjust('player','dispute')
    equal(pay(invoice,cash,city,1).status,'disputed')
    adjust('Waterloo','uphold')
    done(pay(invoice,cash,city,1200));equal(bill(city,'ticket').remaining,3000)
    done(pay(invoice,cash,city,3000));equal(balance(cash),300)
    equal(pay(invoice,cash,city,1).status,'range')
    equal(s.price({...fine,city:'Kitchener'},initial),'missing')
    equal(s.obligations('player').reduce((n,i)=>n+i.remaining,0),14575)
    return
  }
  if(['wages','unpaid','boundary','endpoints'].includes(name)){
    const start=boundary('2026-12-19',540)
    const work=(a,b,shift='morning',extra={})=>s.work({...meta('employer',Math.max(initial,b)),expected:expected(employer,bank),
      value:{employer,worker:bank,contract:'job',shift,start:a,end:b,...extra}})
    if(name==='boundary'){
      const t=boundary('2026-10-01',0)
      done(work(t-1800000,t+1800000));equal(balance(bank),1778);return
    }
    if(name==='endpoints'){
      let t=boundary('2025-01-01',0)
      const segment=(seconds,rate,n,shift=String(t))=>{
        const prior=balance(bank),end=t+seconds*1000,result=work(t,end,shift,{rate})
        if(n===null)equal(result.status,'range')
        else{done(result);equal(balance(bank)-prior,n)}
        t=end
      }
      segment(0,1,0);segment(1799,1,0,'tiny');segment(1,1,1,'tiny')
      segment(1,1795,0,'seconds');segment(1,1795,1,'seconds')
      segment(360,1795,180);segment(86400,1795,43080);segment(86400,limit,null)
      // Use a fresh destination and clearing payer for the upper endpoint.
      done(s.work({...meta('atm'),expected:expected(ids.reserve,cash),value:{employer:ids.reserve,worker:cash,contract:'max',
        shift:'max',start:t,end:t+3600000,rate:limit}}))
      equal(balance(cash),limit);return
    }
    done(work(start,start+1800000))
    equal(balance(bank),name==='unpaid'?0:898)
    equal(work(start,start+1800000,'duplicate').status,'overlap')
    equal(work(start+1700000,start+2000000).status,'overlap')
    if(name==='unpaid'){
      const i=s.obligations('player')[0]
      equal(i.remaining,898)
      done(s.transfer({...meta(),legs:[{id:cash,cents:-1,revision:revision(cash)},{id:employer,cents:1,revision:revision(employer)}]}))
      done(pay(i.id,employer,bank,898,'employer'));equal(balance(bank),898)
      equal(pay(i.id,employer,bank,1,'employer').status,'range')
    }else{
      done(work(start+2700000,start+3600000,'morning',{final:true}))
      equal(balance(bank),1346);equal(s.statement(bank)[0].entries.find(e=>e.id===bank).delta,448)
    }
    return
  }
  const actor=name==='resident'?'resident':'player',source=name==='card'?bank:actor==='resident'?resident:cash
  const tender={source,till:shop,method:source===bank?'electronic':'cash',...(source===bank?{credential:'card'}:{}),
    ...(['change','short'].includes(name)?{presented:500}:{})}
  const basket={merchant:'cafe-o',place:'Kitchener',lines:[{...key('cafe-o','tea'),quantity:1}]}
  if(name==='revision'){
    const row={...catalogue.find(r=>r.product==='tea'),product:'special',cents:401}
    let off=s.registerPrices('cafe-o',[row])
    const quote=discount=>s.quote({...basket,lines:[{...basket.lines[0],product:'special',discount}]},tender,initial)
    for(const [discount,tax,gross] of [[2,20,419],[1,20,420],[0,52,453]]){
      const q=quote(discount);equal([q.tax,q.subtotal+q.tax],[tax,gross])
    }
    const old=quote(0);off();off()
    off=s.registerPrices('cafe-o',[{...row,revision:2,cents:400}])
    const r=s.settle({...meta(),expected:expected(cash,shop),value:{quote:old,contact:true}})
    equal([r.status,r.fresh.total,balance(cash)],['stale',420,4500]);off()
    off=s.registerPrices('cafe-o',[{...row,tax:'final'}])
    equal([0,1,2,3,4,5].map(n=>quote(401-n).total),[0,0,0,5,5,5]);off()
    const coffee=quantity=>s.quote({merchant:'uw',place:'Waterloo',lines:[{...key('uw','coffee'),quantity}]},{...tender,till:housing,method:'electronic',source:bank},initial)
    equal(coffee(11).status,'range');equal(coffee(12).subtotal,3000)
    return
  }
  if(after){
    const lost=name==='economyDenied'
    equal([inv.get(cup).owner,balance(cash),inv.owned('cafe-o').filter(u=>u.id===cup).length],[lost?'cafe-o':'player',lost?4500:4265,lost?1:0])
    return
  }
  inv.register('probe',1,{units:[unit]})
  if(name==='card')done(p.command(p.request(1,1000)))
  const q=s.quote(basket,tender,initial)
  equal([q.subtotal,q.tax,q.total],[225,11,source===bank?236:235])
  function delivery(seller,buyer){
    const producer='probe'
    const d={producer,serial:inv.serial(producer),actor:seller,minute:initial/60000,receipt:'economy',
      expected:{},changes:[{id:cup,kind:'sell',place:slot(buyer)}],sale:{seller,buyer,currency:'CAD',cents:q.total}}
    const plan=inv.preview(d)
    equal(plan.reason??plan.status,'valid');d.expected=plan.expected
    return d
  }
  const d=delivery('cafe-o',actor)
  const cmd={...meta(actor),expected:expected(source,shop),rounding:q.rounding,tax:q.tax,objects:[cup],
    value:{quote:q,contact:!['cancel','miss'].includes(name),delivery:d}}
  if(name==='holder')d.expected[JSON.stringify(['actor',actor])]++
  if(name==='stock')inv.register('probe',2,{units:[],remove:['cup']})
  if(name==='capacity')inv.register('full',1,{units:[{...unit,key:'food',owner:actor,place:slot(actor)}]})
  if(name==='inventoryDenied')p.fault('inventory')
  if(name==='economyDenied')p.fault('deny')
  const result=s.settle(cmd)
  if(['short','cancel','miss','stock','capacity','holder'].includes(name)){
    equal([result.status==='committed',balance(cash),inv.history(cup).length],[false,4500,0])
    if(name==='short')equal(result.status,'change')
    return
  }
  const receipt=done(result)
  equal(s.settle(cmd).status,'duplicate')
  equal([balance(source),inv.get(cup).owner,inv.history(cup).length,balance(shop)],[source===bank?764:4265,actor,1,name==='change'?500:q.total])
  if(name==='change')equal(q.change,265)
  if(name==='sale'){
    const reverse={...meta('cafe-o'),original:receipt.sequence,cents:235,expected:expected(cash,shop),rounding:1,delivery:delivery(actor,'cafe-o')}
    done(s.refund(reverse));equal([balance(cash),inv.get(cup).owner],[4500,'cafe-o'])
    equal(s.refund({...reverse,serial}).status==='committed',false)
  }
}

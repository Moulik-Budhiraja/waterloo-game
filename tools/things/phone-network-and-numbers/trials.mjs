export function trials(create){
  const start=Date.UTC(2026,8,17,21,3),hour=3600000
  function eq(a,b){if(a!==b)throw Error(JSON.stringify({actual:a,expected:b}))}
  const a=create()
  a.phone.activity('screen',true)
  for(const [elapsed,charge] of [[34560000,34560000],[41040000,8640000],[43200000,0]]){
    a.advanceTo(start+elapsed);eq(a.phone.status().charge,charge)
  }
  eq(a.trace.map(e=>e.reason).join(),'20%,5%,shutdown,empty')
  a.powerSource()
  for(const p of [50,100]){
    a.advanceTo(start+12*hour+p*36000);eq(a.phone.status().percent,p)
  }
  a.powerSource(false);a.advanceTo(start+61*hour);eq(a.phone.status().charge,0)
  const step=create()
  for(let i=1;i<=48;i++)step.advanceTo(start+i*hour)
  eq(step.phone.status().charge,0)
  const halt=create()
  halt.preview(start+48*hour);eq(halt.phone.status().percent,100)
  halt.interrupt(start+24*hour)
  eq(halt.advanceTo(start+48*hour),start+24*hour)
  eq(halt.phone.status().percent,50)
  try{halt.advanceTo(start+hour)}catch(e){if(!(e instanceof RangeError))throw e}halt.flush();halt.restart();eq(halt.phone.status().percent,50)
  const sale=create()
  eq(sale.buy(),true);eq(sale.city.data.cash,27);eq(sale.phone.status().percent,50)
  sale.advanceTo(start+hour)
  eq(sale.buy(),false);sale.phone.bindDevice('basic:1');eq(sale.buy(true),true)
  eq(sale.phone.status().charge,82800000);eq(sale.phone.status().id,'basic:1')
  for(const economy of [false,true]){
    for(const fail of [false,true]){
      const f=create(start,economy)
      f.powerSource()
      eq(f.usage('large',2999999999),true);eq(f.usage('over',2),'data exhausted')
      eq(f.usage('last',1),true);eq(f.usage('last',1),true)
      eq(f.phone.plan().used,3000000000);eq(f.usage('empty',0),'data exhausted')
      const sms=()=>f.phone.can({actor:'player',channel:'sms',device:'original',event:'sms'})
      eq(sms(),'ok')
      const due=start+720*hour,grace=due+168*hour
      f.advanceTo(due);eq(f.phone.plan().arrears,3500);eq(f.phone.plan().used,0);eq(f.city.data.cash,45)
      eq(f.phone.pay('partial',1,3499),'paid');eq(Math.round(f.city.data.cash*100),1001);eq(f.phone.plan().arrears,1)
      f.advanceTo(grace-1);eq(sms(),'ok');f.advanceTo(grace);eq(sms(),'suspended')
      if(fail)f.fault()
      eq(f.phone.pay('final',1,1),'paid')
      f.restart();eq(f.phone.pay('final',1,1),'paid');f.restart()
      eq(Math.round(f.city.data.cash*100),1000);eq(f.phone.plan().arrears,0);eq(sms(),'ok')
      eq(f.trace.filter(e=>e.type==='restored'&&e.reason==='service').length,1)
    }
    const jan=create(Date.UTC(2027,0,31,22,3),economy)
    jan.powerSource()
    jan.advanceTo(Date.UTC(2027,2,31,21,3))
    eq(jan.phone.invoice(1).due,Date.UTC(2027,1,28,22,3));eq(jan.phone.invoice(2).due,Date.UTC(2027,2,31,21,3))
    eq(jan.phone.plan().arrears,7000)
  }
  return true
}

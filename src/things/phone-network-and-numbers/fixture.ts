import {createClock} from '../game-clock/index.ts'
import {CityState} from '../../city-state.ts'
import {account,arrange,settle,purchases} from '../../device-market.ts'
import {anniversary,attachEconomy,cityAccount,type Ledger} from './account.ts'
import {carrier,type Carrier} from './carrier.ts'

export function fixture(initial=Date.UTC(2026,8,17,21,3),economy=false){
  const clock=createClock(initial),trace:unknown[]=[]
  let text:string|null=null,denied=false,sequence=0,saved:ReturnType<Carrier['save']>|undefined
  const storage={getItem:()=>text,setItem:(_:string,value:string)=>{text=value}}
  let city=new CityState(storage),phone:Carrier,detach=()=>{}
  const external:Ledger={activation:initial,bills:[],payments:[]}
  function start(){
    let ledger=cityAccount(city,initial)
    if(economy){
      let first=1
      const adapter=attachEconomy(city.data.phoneAccount!,{
        issue(id,b,history){
          if(!external.bills[b.period-1]){external.bills.push(b);external.payments.push(...history)}
          return true
        },
        schedule(c){first=c.first},
        watch(){return clock.subscribe('economy',e=>{
          if(!('reached' in e))return
          for(let p=Math.max(first,external.bills.length+1);;p++){
            const b=anniversary(initial,p)
            if(b.due>e.reached)break
            external.bills.push(b)
          }
        })},
        obligations:()=>external.bills,receipt:e=>external.payments.find(p=>p.event===e),
        pay(p){
          if(Math.round(city.data.cash*100)<p.cents)return false
          external.payments.push({...p});external.bills[p.period-1].remaining-=p.cents
          city.record('Carrier',-p.cents/100);return true
        }
      },()=>phone.reconcile())
      ledger=adapter.account;detach=adapter.detach
    }
    phone=carrier(clock,ledger,flush,saved)
    phone.subscribe(e=>trace.push(e))
    purchases.set(city,()=>{
      const a=account(city)
      if(a.phone!=='original')phone.bindDevice(a.phone+':'+a.offers[a.phone]!.version)
    })
    purchases.get(city)!()
  }
  function flush(){if(!denied&&phone)saved=phone.save()}
  start()
  const request=(untilMs:number)=>({owner:'fixture',id:String(++sequence),untilMs,reason:'test'})
  function advanceTo(t:number){
    const r=clock.skip(request(t))
    if(!['complete','interrupted','refused'].includes(r.status))throw Error(r.error??r.status)
    return r.reached
  }
  function usage(event:string,bytes:number){
    const h=phone.admit({actor:'player',device:phone.status()!.id,channel:'data',event,bytes})
    return typeof h==='string'?h:phone.complete(h)
  }
  return {advanceTo,usage,trace,flush,clock,get phone(){return phone},get city(){return city},
    snapshot:()=>phone.save(),ledger:()=>structuredClone(economy?external:city.data.phoneAccount),
    powerSource:(on=true)=>phone.power('pack',on),fault:()=>{denied=true},
    preview:(t:number)=>clock.preview(request(t)),
    interrupt:(instant:number)=>clock.registerSchedule('fixture','stop',{once:[{instant,kind:'interrupt',id:'halt'}]}),
    restart(){phone.stop();detach();denied=false;city=new CityState(storage);start()},
    buy(rival=false){
      const seller={id:100063,x:45,z:42,place:'Arts Quad'},model=rival?'compact':'basic'
      arrange(city,model,seller)
      return settle(city,model,account(city).offers[model]!.version,seller.id,rival?125:'player')
    }}
}

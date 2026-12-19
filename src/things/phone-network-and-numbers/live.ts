import type {Connections} from '../../connections.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Carrier} from './carrier.ts'
import {account} from '../../device-market.ts'

type Choice=[string,()=>void,boolean?]
const money=(n:number)=>'$'+(n/100).toFixed(2)
export function mobile(city:Connections,phone:Carrier,clock:GameClock,sample:()=>void){
  let count=0,home='',last='',active=false
  function sync(){
    const a=account(city.state),sale=a.phone==='original'?undefined:a.offers[a.phone]
    if(a.phone==='original')phone.bindDevice('original')
    else if(sale?.buyer==='player'&&a.phone!=='fold')phone.bindDevice(a.phone+':'+sale.version)
    const source=phone.source()
    if((a.left||city.state.data.custody)&&source)phone.power(source,false)
    if(active&&(!city.open||city.devices.client!=='Phone'||a.left||a.revoked||city.state.data.custody))screen(false)
    if(active&&home&&city.panel.classList.contains('apps')){
      const body=city.panel.querySelector('p'),value=text()
      if(body&&value!==last){body.textContent=last=value}
    }
  }
  function screen(on:boolean){
    active=on;phone.activity('screen',on)
    if(!on)home=''
  }
  function text(){
    const d=phone.status()!,p=phone.plan()!,date=p.due>253402318799999?{date:'End of term'}:clock.at(p.due)
    return home+'\n'+d.percent+'%'+(d.source?' charging':'')+' · '+d.bars+' bars · '+d.reason+
      '\n'+Number((p.remaining/1e9).toFixed(3))+' GB left · $35/month\nDue '+date.date+' · '+money(p.arrears)+' unpaid'
  }
  function power(choices:Choice[]){
    const {source,id}=phone.status()!
    choices.push([source?'Disconnect power':'Connect power pack',()=>{
      if(phone.status()?.source===source&&phone.power(source||'pack',!source,id))city.phone()
    }])
  }
  function options(choices:Choice[]){
    power(choices)
    choices.push(['Phone bill',()=>{
      const p=phone.plan()!,b=p.oldest,actions:Choice[]=[]
      if(b)actions.push(['Pay '+money(b.remaining),()=>{
        const now=phone.plan()?.oldest
        if(!now||now.period!==b.period||now.remaining!==b.remaining)return city.phone()
        const result=phone.pay('home:'+b.period+':'+b.remaining,b.period,b.remaining)
        city.notify(result==='paid'?'Phone bill paid':result);city.phone()
      }])
      actions.push(['Back',()=>city.phone()])
      city.show('Phone bill',b?'Due '+clock.at(b.due).date+' · '+money(b.remaining)+' outstanding\nTotal unpaid '+money(p.arrears):
        'Paid through '+clock.at(p.due).date+' · $35 per month',actions)
    }])
  }
  function open(choices:Choice[],summary:string){
    sync();sample()
    if(!phone.status()!.charge){
      screen(false)
      const physical=choices.filter(([name])=>/^(Recovery|Open laptop|Leave phone|Unpack |Throw |Put down|Take without)/.test(name))
      power(physical)
      if(phone.status()?.source)physical.push(['Check charge',()=>city.phone()])
      city.panel.className=''
      city.show('Devices','Phone empty'+(phone.status()?.source?' · Charging':' · Connect the power pack'),physical)
      return true
    }
    screen(true);home=summary
    city.show('Phone  ·  $'+city.state.data.cash,last=text(),choices)
    return true
  }
  function remote(){
    if(city.devices.client!=='Phone')return true
    sample()
    const d=phone.status()!,event='menu:'+clock.now().instant+':'+phone.plan()!.used+':'+(++count)
    const h=phone.admit({actor:'player',channel:'data',device:d.id,event})
    if(typeof h!=='string'&&phone.complete(h))return true
    city.notify(typeof h==='string'?h:'Service unavailable')
    return false
  }
  const off=phone.subscribe(e=>{
    if(e.reason==='shutdown'&&active)city.close()
    if(e.type==='statusChanged'&&e.reason.endsWith('%')&&e.device===phone.status()?.id)city.notify('Battery · '+e.reason)
  })
  sync()
  return {open,remote,screen,sync,options,off}
}

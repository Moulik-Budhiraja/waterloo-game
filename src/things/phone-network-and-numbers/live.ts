import {bindLines,choice,label,type Choice,type Line,type Lines} from '../localized-text-system/city.ts'
import {literal,ref} from '../localized-text-system/index.ts'
import {copy} from '../localized-text-system/screen.ts'
import {price} from './account.ts'
import type {Connections} from '../../connections.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Carrier} from './carrier.ts'
import {account} from '../../device-market.ts'


const network={
  flat:'phone.signal.off',airplane:'phone.signal.airplane','no service':'phone.signal.unavailable',
  suspended:'phone.signal.suspended','data exhausted':'phone.signal.limit','weak signal':'phone.signal.weak',
  connected:'phone.signal.online',busy:'phone.signal.busy',invalid:'phone.signal.invalid',conflict:'phone.signal.conflict',
  'insufficient funds':'phone.signal.funds',unavailable:'phone.signal.denied',paid:'phone-network-and-numbers.notice.phone-bill-paid'
} as const
const signal=(reason:string)=>Object.hasOwn(network,reason)?network[reason as keyof typeof network]:'phone-network-and-numbers.notice.service-unavailable'

export function mobile(city:Connections,phone:Carrier,clock:GameClock,sample:()=>void){
  const billPage='phone-bill'
  let count=0,home:Line='',last='',active=false,billDirty=false
  let refusal:{cause:string,reason:string,bars:number,due:number}|undefined
  const onHome=()=>active&&city.open&&city.panel.dataset.page==='phone-home'&&city.panel.classList.contains('apps')
  function refreshBody(body:HTMLParagraphElement,facts:{lines():Lines}){
    bindLines(body,facts.lines())
  }
  function listingRefusal(reason:Line){
    if(!active||!city.open||city.devices.client!=='Phone')return
    const body=city.panel.querySelector('p')
    if(!body)return
    let notice=city.panel.querySelector<HTMLParagraphElement>('p[data-listing-refusal]')
    if(!notice){
      notice=document.createElement('p')
      notice.dataset.listingRefusal=''
      notice.setAttribute('role','status')
      body.after(notice)
    }
    refreshBody(notice,{lines:()=>[reason]})
  }
  function refreshHome(){
    if(!onHome()){refusal=undefined;return}
    const body=city.panel.querySelector('p'),facts=status()
    if(body&&facts.stamp!==last){refreshBody(body,facts);last=facts.stamp}
  }
  function sync(){
    const a=account(city.state),sale=a.phone==='original'?undefined:a.offers[a.phone]
    if(a.phone==='original')phone.bindDevice('original')
    else if(sale?.buyer==='player'&&a.phone!=='fold')phone.bindDevice(a.phone+':'+sale.version)
    const source=phone.source()
    if((a.left||city.state.data.custody)&&source)phone.power(source,false)
    if(active&&(!city.open||city.devices.client!=='Phone'||a.left||a.revoked||city.state.data.custody))screen(false)
    if(billDirty){
      billDirty=false
      if(active&&city.panel.dataset.page===billPage)showBill()
    }
    refreshHome()
  }
  function screen(on:boolean){
    active=on;phone.activity('screen',on)
    if(!on){home='';refusal=undefined}
  }
  // Nobody reads the screen through a wait, so the battery drains at the
  // standby rate. The phone wakes on the same page unless it went flat.
  function sleep(){
    phone.activity('screen',false)
    return ()=>{if(active)phone.activity('screen',true)}
  }
  function dataRefusal(cause:string):Line{
    return cause==='weak signal'?label('phone.network.two-bars'):
      ()=>ref('phone.network.data-refused',{reason:literal(copy(signal(cause)))})
  }
  function status(){
    const {percent,source,bars,reason}=phone.status()!,{due,remaining,arrears,oldest,suspended}=phone.plan()!
    const data=Math.round(remaining/1e6)/1000
    if(refusal&&(refusal.reason!==reason||refusal.bars!==bars||refusal.due!==due))refusal=undefined
    const cause=refusal?.cause
    const stamp=[percent,source,bars,reason,due,data,arrears,oldest?.due,cause].join('/')
    function lines(){
      const line=bars===1?(source?'phone.network.power-one':'phone.network.signal-one'):
        source?'phone.network.power':'phone.network.signal'
      const feedback=cause?[dataRefusal(cause)]:[]
      // Money owed goes with the date it was due, not with the next renewal.
      const bill=oldest?[ref('phone.network.due',{date:oldest.due,amount:arrears}),
        ...suspended?[]:[ref('phone.network.stop',{date:oldest.grace})]]:
        [due>253402318799999?ref('phone.network.end',{amount:arrears}):ref('phone.network.due',{date:due,amount:arrears})]
      return [home,...feedback,()=>ref(line,
        {battery:percent/100,bars,reason:literal(copy(signal(reason)))}),
        ref('phone.network.plan',{data,amount:price}),...bill]
    }
    return {stamp,lines}
  }
  function power(choices:Choice[]){
    const {source,id}=phone.status()!
    choices.push(choice(label(source?'phone.network.disconnect':'phone.network.connect'),()=>{
      if(phone.status()?.source===source&&phone.power(source||'pack',!source,id))city.phone()
    }))
  }
  function options(choices:Choice[]){
    power(choices)
    choices.push(choice(label('phone.network.bill'),showBill))
  }
  function showBill(){
    billDirty=false
    const p=phone.plan()!,b=p.oldest,actions:Choice[]=[]
    const details=b&&ref('phone.bill.due',{date:b.due,amount:b.remaining,arrears:p.arrears})
    if(b&&details)actions.push(choice(ref('phone.bill.pay',{amount:b.remaining}),()=>{
      const now=phone.plan()?.oldest
      if(!now||now.period!==b.period||now.remaining!==b.remaining)return city.phone()
      const result=phone.pay('home:'+b.period+':'+b.remaining,b.period,b.remaining)
      if(result!=='paid'){
        const reason=result==='unavailable'&&phone.status()?.reason==='no service'?'no service':result
        const body=city.panel.querySelector('p')
        if(body&&city.panel.dataset.page===billPage)refreshBody(body,{lines:()=>[details,label(signal(reason))]})
        return
      }
      city.notify(label(signal(result)));city.phone()
    }))
    actions.push(choice(label('phone.home.back'),()=>city.phone()))
    city.show(label('phone-network-and-numbers.page.phone-bill'),details??(
      p.due>253402318799999?ref('phone.network.end',{amount:p.arrears}):ref('phone.bill.current',{date:p.due,amount:price})),actions,billPage)
  }
  function open(choices:Choice[],summary:Line){
    // Home replaces the bill after payment; don't refresh the outgoing page in sync().
    billDirty=false
    sync();sample()
    if(!phone.status()!.charge){
      screen(false)
      const physical=choices.filter(action=>action.physical)
      power(physical)
      if(phone.status()?.source)physical.push(choice(label('phone.network.charge'),()=>city.phone()))
      city.panel.className=''
      city.show(label('phone.network.devices'),label(phone.status()?.source?'phone.network.charging':'phone.network.empty'),physical)
      return true
    }
    screen(true);home=summary;refusal=undefined
    const facts=status();last=facts.stamp
    city.home(facts.lines(),choices)
    return true
  }
  function remote(onRefusal?:(reason:Line)=>void){
    if(city.devices.client!=='Phone')return true
    sample()
    const d=phone.status()!,event='menu:'+clock.now().instant+':'+phone.plan()!.used+':'+(++count)
    const h=phone.admit({actor:'player',channel:'data',device:d.id,event})
    if(typeof h!=='string'&&phone.complete(h)){
      if(refusal){refusal=undefined;refreshHome()}
      return true
    }
    const cause=typeof h==='string'?h:'unavailable'
    if(onHome()){
      refusal={cause,reason:d.reason,bars:d.bars,due:phone.plan()!.due}
      refreshHome()
    }else if(onRefusal)onRefusal(dataRefusal(cause))
    else city.notify(label(typeof h==='string'?signal(h):'phone-network-and-numbers.notice.service-unavailable'))
    return false
  }
  const off=phone.subscribe(e=>{
    if(e.type==='billIssued'||e.type==='billChanged')billDirty=true
    if(e.reason==='shutdown'&&active)city.close()
    if(e.type==='statusChanged'&&e.reason.endsWith('%')&&e.device===phone.status()?.id)city.notify(ref('phone.network.battery',{level:literal(e.reason)}))
  })
  sync()
  return {open,remote,listingRefusal,screen,sleep,sync,options,off}
}

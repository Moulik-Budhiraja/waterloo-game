import type {Context,Thing} from '../feature-modules/index.ts'
import type {Ui} from '../ui-framework/index.ts'
import type {TextService} from '../localized-text-system/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {Economy} from '../economy/thing.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {DamageModel} from '../damage-model/thing.ts'
import {player} from '../damage-model/body.ts'
import {createBody,type Clock} from './index.ts'
import {details,strip} from './strip.ts'

const realtime:Clock={
  now:()=>performance.now(),
  after(ms,fn){const id=setTimeout(fn,Math.ceil(ms));return ()=>clearTimeout(id)}
}

export function setup(ctx:Context,clock=realtime){
  const ui=ctx.get<Ui>('ui-framework'),text=ctx.get<TextService>('localized-text-system')
  const activity=ctx.get<PlayerActivity>('player-activity-state'),damage=ctx.get<DamageModel>('damage-model')
  ctx.get<Economy>('economy')
  ctx.get<Inventory>('inventory-and-ownership')
  const hud=document.getElementById('hud')!
  if(!hud||!text.read().ready)throw Error('HUD readouts unavailable')
  let stopped=false,away=false,last=-1
  const cleanup:(()=>void)[]=[]
  const body=createBody(clock,s=>details(text,s),()=>read(true))
  function read(initial=false){
    if(stopped)return
    const b=damage.readBody(player)
    if(b&&b.revision<last)return
    last=b?.revision??-1
    body.damage(b&&{current:b.hp,maximum:b.maximum,low:b.low,down:b.state!=='standing'},!!b?.wounds.length,initial)
  }
  function teardown(){
    if(stopped)return
    stopped=true
    body.stop()
    for(const release of cleanup.reverse())release()
    cleanup.length=0
  }
  ctx.onCleanup(teardown)
  ctx.signal.addEventListener('abort',teardown,{once:true})
  try{
    for(const [id,slot] of [['a-status','status'],['b-balance','balance']]){
      cleanup.push(ui.register(ctx.id,{id,slot,kind:'hud',capture:'passive',
        title:text.resolve(text.ref('hud-core-readouts.body.title')).text}))
    }
    const view=strip(ui,text,body,hud)
    cleanup.push(view.stop)
    function sync(screen=ui.read()){
      if(stopped)return
      const a=activity.read()
      body.block(away||document.hidden||!!a.focus||a.action?.kind==='travel'||
        !document.body.matches('.ready.ui-ready')||document.body.matches('.paused,.flying,.ui-modal,.lifting,.duty')||
        hud.hidden||!hud.isConnected||getComputedStyle(hud).visibility!=='visible'||!screen.occupied.map||
        screen.capture==='blocking')
      view.schedule()
    }
    const observer=new MutationObserver(()=>sync())
    cleanup.push(()=>observer.disconnect())
    for(const n of [document.body,hud])observer.observe(n,{attributes:true,attributeFilter:['class','hidden','style']})
    const events=new AbortController(),opts={signal:events.signal}
    cleanup.push(()=>events.abort())
    document.addEventListener('visibilitychange',()=>sync(),opts)
    window.addEventListener('pagehide',()=>{away=true;sync()},opts)
    window.addEventListener('pageshow',()=>{away=false;sync()},opts)
    cleanup.push(ui.subscribe(({type,snapshot})=>{
      if(['layout','open','close','change'].includes(type))sync(snapshot)
    }))
    cleanup.push(text.subscribe(view.schedule))
    cleanup.push(activity.subscribe(({previous,current})=>{
      if(current.focus!==previous.focus||current.action?.kind!==previous.action?.kind)sync()
    }))
    cleanup.push(damage.subscribe(events=>{
      if(events.some(e=>e.target===player&&(e.kind==='healthChanged'||e.kind==='injuryChanged'||e.kind==='bodyStateChanged')))read()
    }))
    sync()
    read(true)
    return {service:body.service,teardown}
  }catch(error){teardown();throw error}
}
export default {
  id:'hud-core-readouts',
  requires:['ui-framework','player-activity-state','economy','inventory-and-ownership','localized-text-system','damage-model'],
  setup
} satisfies Thing

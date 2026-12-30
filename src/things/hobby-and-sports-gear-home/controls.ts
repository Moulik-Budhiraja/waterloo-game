import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {InteractionArbitration,Handle,View} from '../interaction-arbitration/index.ts'
import {adapter,action,space} from '../interaction-arbitration/live.ts'
import type {Point} from '../interaction-arbitration/geometry.ts'
import type {activities} from './activity.ts'
import {item} from './index.ts'

// The room supplies world projections for moving targets, including contained
// objects and the active grip. Never expose an unprojected catalogue entry.
type Patch={id:string,point:string,label:string,base:Point,aim:Point,radius:number,primary?:boolean,
  continuation?:boolean,revision:number,hands:1|2}
export function controls(a:ReturnType<typeof activities>,arb:InteractionArbitration,activity:PlayerActivity){
  const sources=new Set<(v:View)=>Patch[]>()
  let active:{token:string,handle:Handle,id:string}|undefined
  function stop(success:boolean){
    if(!active)return
    const {token,handle}=active
    active=undefined
    if(success){activity.finish(token);handle.report('finish')}
    else{activity.cancel(token,'interrupted');handle.report('cancel')}
  }
  const off=a.on(event=>{
    const e=event as {id:string,phase:string}
    if(!active||active.id!==e.id)return
    if(e.phase==='contacted'){
      active.handle.report('contact')
      if(activity.commit(active.token))active.handle.report('commit')
    }
    if(e.phase==='failed'||e.phase==='stopped')stop(e.phase==='stopped')
  })
  const unregister=arb.register(adapter(item,v=>{
    if(!sources.size||active)return []
    return [...sources].flatMap(source=>source(v)).filter(p=>v.clear(v.lens,p.aim)&&
      v.clear({...v.feet,y:v.feet.y+1.18},p.aim)).map(p=>action(p.id,p.point,p.label,
      p.continuation?240:p.point.startsWith('saddle')?120:160,h=>{
        const token=activity.begin('use',{owner:'life',target:p.id,hands:p.hands,movement:'cancel-on-move'})
        if(!token)return false
        active={token,handle:h,id:p.id}
        if(!a.request({id:p.id,actor:'player',point:p.point,producer:item,serial:a.serial(item),
          input:h.device==='touch'?'touch':p.primary?'primary':'E'})){stop(false);return false}
        return 'pending'
      },{intent:'use',context:{owner:'life',target:p.id,hands:p.hands},slot:p.primary?'primary':'interact',
        revision:p.revision,space:space(p.base,1.77,.79,0,p.radius,p.aim)}))
  },()=>{}))
  return {
    project(source:(v:View)=>Patch[]){sources.add(source);return ()=>sources.delete(source)},
    step(){if(active&&(active.handle.signal.aborted||activity.read().action?.token!==active.token))a.cancel('player')},
    dispose(){stop(false);off();unregister();sources.clear()}
  }
}

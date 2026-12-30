import {watchPanel} from './detail.ts'
import type {Detail} from '../level-of-detail/index.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Navigation} from '../navigation/index.ts'
import type {Panel} from '../../buildings.ts'
import {shop as repairShop} from '../../repairs.ts'
import {exterior} from '../audio-system/panes.ts'
import {local} from '../../geo.ts'
import {storefrontCuts} from './storefront.ts'
import type {ExteriorDoors} from './index.ts'
import {id} from './fit.ts'

// Only furnished ground floors can take over a cut. A building may have
// two independent entrances. The leaves of one entrance transfer together.
export function streets(ctx:Context,doors:ExteriorDoors){
  const active=new Map<Panel,{release:()=>void,ready:Promise<void>}>()
  const failures=new Map<Panel,string>()
  let revision=0
  function update(enabled=true){
    const wanted=new Set<Panel>()
    if(enabled)for(const [layout,room] of ctx.rooms.live){
      if(!layout.b.shop||layout.b.id===repairShop||!room.group.visible||!(room.ground||room.layers))continue
      const model=ctx.sound.architecture?.live.get(layout)
      if(!model?.near||model.bank?.visible)continue
      for(const panel of model.panels){
        if(!panel.parts?.length)continue
        wanted.add(panel)
        if(active.has(panel)||failures.has(panel))continue
        const idx=layout.doors.findIndex(d=>Math.hypot(d.x-panel.center[0],d.z-panel.center[1])<.001)
        if(idx<0)continue
        const route='door:'+layout.b.id+':'+idx,d=layout.doors[idx]
        try{
          const cuts=storefrontCuts(layout,model,panel,{source:'Plan.entries / Architecture',confidence:'authored',
            route,floor:'ground',ready:true,locked:false})
          const lease=doors.bind('street/'+cuts[0].legacy!.key,++revision,cuts)
          const stops=[lease.release]
          function release(){for(const stop of stops.splice(0).reverse())stop()}
          const ready=lease.ready.then(()=>{
            if(active.get(panel)?.release!==release)return
            watchPanel(ctx.get<Detail>('level-of-detail'),doors,panel,cuts,stops)
            const views=()=>cuts.map(c=>doors.read(c.legacy!.key))
            const nav=ctx.get<Navigation>('navigation')
            stops.push(nav.registerGate(id,route,()=>{
              const rows=views(),denied=rows.every(r=>!r||r.locked&&!r.breached)
              const walk=cuts.some(({frame:f})=>!ctx.physics.blocked(f.x,f.y,f.z,.30,1.74))
              return {walk,conflict:!walk,exit:walk,denied,ready:true,available:!denied}
            },{transition(event,h){
              if(event!=='waiting')return
              const {x,z}=h.pose
              for(const c of cuts){
                const k=c.legacy!.key,v=doors.read(k)
                if(!v||v.q||v.target!==null||v.detached)continue
                const [u,distance]=local(0,0,-c.frame.yaw,x-c.frame.x,z-c.frame.z)
                const side=distance>0?1:-1
                const grip=v.sockets.find(s=>s.id===(side>0?'grip-out':'grip-in'))
                if(!grip||Math.abs(u)>c.width/2+.3||Math.hypot(x-grip.center[0],z-grip.center[2])>1.2)continue
                doors.request(k,v.revision,h.request.actor,++revision,{phase:'resident',side,part:grip.part,generation:v.generation,target:1})
                break
              }
            }}))
            const panes=exterior.get(model.group)
            if(panes)exterior.set(model.group,[...panes])
            const end=(u:number)=>{
              const [x,z]=local(...panel.center,panel.yaw,u,0)
              return {x,y:panel.y,z}
            }
            const surface=ctx.sound.service?.surface(id,route,{a:end(-d.w/2),b:end(d.w/2),radius:.01,
              base:panel.y,top:panel.y+panel.height,replacement:{layout:String(layout.b.id),level:cuts[0].level,
              edge:d.edge,interval:[d.t-d.w/2,d.t+d.w/2]}},{kind:'opening'})
            if(surface)stops.push(()=>surface.remove())
          }).catch(error=>{
            release()
            if(active.get(panel)?.release===release)failures.set(panel,String(error))
          })
          active.set(panel,{release,ready})
        }catch(error){failures.set(panel,String(error))}
      }
    }
    for(const [p,r] of active)if(!wanted.has(p)){active.delete(p);r.release()}
    for(const p of failures.keys())if(!wanted.has(p))failures.delete(p)
  }
  return {update,async ready(){
    await Promise.all([...active.values()].map(r=>r.ready))
    return {banks:[...active.keys()].filter(p=>!failures.has(p)).length,failures:[...failures.values()]}
  }}
}

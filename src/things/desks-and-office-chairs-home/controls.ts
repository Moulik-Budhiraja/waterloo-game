import {Vector3,Group} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {action,adapter,space} from '../interaction-arbitration/live.ts'
import type {Handle,InteractionArbitration} from '../interaction-arbitration/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import type {Station,Joint} from './station.ts'
import {control,hands} from './motion.ts'
import {fixed} from '../localized-text-system/screen.ts'
import type {Room} from '../../room.ts'

export function controller(ctx:Context,arb:InteractionArbitration){
  const activity=ctx.get<PlayerActivity>('player-activity-state')
  const {player:p,avatar,physics}=ctx
  type Entry={group:Group,room:Room,work:Station,id:string}
  const entries=new Set<Entry>()
  const point=(g:Group,a:number[])=>g.localToWorld(new Vector3(...a))
  let current:{entry:Entry,h:Handle,token:string,j:Joint,t:number,contact:boolean}|undefined
  function done(ok:boolean){
    if(!current)return
    const {h,token}=current
    current=undefined
    if(ok){activity.finish(token);h.report('finish')}
    else{activity.cancel(token,'cancel');h.report('cancel')}
  }
  function draw(){
    if(!current)return Infinity
    const {entry:{group,work},j,t}=current
    const [x,y,z]=control(work.s,j).aim
    const weight=Math.max(0,Math.min(1,(t-300)/150,j==='height'?(600-t)/150:1))
    if(!weight)return Infinity
    avatar.bones.Spine.rotation.x=-weight*(j==='drawer'?.96:j==='height'?.74:.48)
    return hands(avatar,group,x*1000,y*1000,z*1000,weight,j==='leaf'?'L':'R',false)
  }
  function begin(entry:Entry,j:Joint,h:Handle){
    if(current)return false
    const token=activity.begin('use',{owner:'life',target:entry.id,hands:1,movement:'cancel-on-move'})
    if(!token)return false
    current={entry,j,h,token,t:0,contact:false}
    if(!entry.work.press(j,()=>{
      if(!current||draw()>5)return false
      if(!activity.commit(token))return false
      current.contact=true;h.report('commit');return true
    })){done(false);return false}
    return 'pending' as const
  }
  const off=arb.register(adapter('desks-and-office-chairs-home',()=>{
    if(current||ctx.city.life.seat||!ctx.city.life.permits()||!p.grounded)return []
    return [...entries].flatMap(entry=>{
      const {room,group,work,id}=entry
      if(room!==ctx.rooms.active||work.inspect().motion)return []
      return (['height','leaf','drawer'] as const).flatMap(j=>{
        if(!work.can(j))return []
        const local=control(work.s,j),base=point(group,local.base),aim=point(group,local.aim)
        if(Math.hypot(p.x-base.x,p.z-base.z)>.08||Math.abs(p.y-base.y)>.01||
          !clear(physics,{x:p.x,y:p.y+1.18,z:p.z},aim))return []
        const to=work.s.target[j]
        const closing=to===undefined?work.s[j]===(j==='height'?1080:j==='drawer'?195:90):to<work.s[j]
        const label=fixed(j==='height'?(closing?'interaction.prompt.lower-desk':'interaction.prompt.raise-desk'):
          closing?'interaction.prompt.close':'interaction.prompt.open')
        return [action(id+'/'+j,'use',label,160,h=>begin(entry,j,h),{intent:'use',context:{owner:'life',target:id,hands:1},
          space:space(base,1.77,.79,0,.1,aim)})]
      })
    })
  },()=>{}))
  ctx.onCleanup(off)
  return {add(e:Entry){entries.add(e);return ()=>{if(current?.entry===e)done(false);entries.delete(e)}},
    draw,step(ms:number){
      if(!current)return
      current.t+=ms
      const {entry,h,token,contact,t,j}=current,input=ctx.controls.input
      if(h.signal.aborted||activity.read().action?.token!==token||input.jump||Math.hypot(input.forward,input.right)>.1){
        if(!contact||j!=='height')entry.work.stop()
        done(contact&&j==='height');return
      }
      if(!entry.work.inspect().motion||j==='height'&&t>=600)done(contact)
      else draw()
    }}
}

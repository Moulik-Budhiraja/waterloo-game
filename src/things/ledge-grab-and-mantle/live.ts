import type {Context} from '../feature-modules/index.ts'
import type {JumpFlight} from '../jump-and-landing/flight.ts'
import type {PlayerController} from '../player-controller/controller.ts'
import type {TraversalService} from '../traversal-markup/service.ts'
import {readers} from '../environment-state/thing.ts'
import {rectangles} from './bounds.ts'
import {clearance} from './clearance.ts'
import {probe as inspect,type Query,select} from './select.ts'
import type {journal} from './events.ts'

export function live(ctx:Context,c:PlayerController,s:TraversalService,log:ReturnType<typeof journal>){
  const {physics,avatar,player:p,controls,sound}=ctx
  const flight=ctx.get<JumpFlight>('jump-and-landing'),service=physics.bodies
  const bounds=rectangles(physics,s)
  let fit:ReturnType<typeof clearance>|undefined,off:(()=>void)|undefined,enabled=true,probe=''
  const level=()=>ctx.rooms.active?.level??0
  const loaded=new Set<number>()
  function ready(l:number){s.ready(l).then(()=>loaded.add(l),()=>{})}
  ready(0)
  function allowed(){
    const a=controls.activity?.read()
    return !!a&&!a.hands?.hands&&!a.status.sliding&&!a.status.down&&!a.action&&a.restraint==='free'&&
      !physics.riding&&!p.swimming&&physics.bodies===service
  }
  function bind(){
    if(!enabled||ctx.signal.aborted||!flight||!service||physics.bodies!==service){
      off?.();off=undefined;bounds.clear();return
    }
    if(off)return
    try{
      off=flight.registerGrip(q=>{
        probe='permission'
        if(q.shape.halfLength<.58||!allowed()||!controls.activity?.can('grab',{owner:'walker',hands:2}).allowed)return
        const l=level()
        if(!loaded.has(l)){probe='loading';return}
        bounds.sync(q.feet[0],q.feet[2],l)
        fit??=clearance(avatar,service)
        const reply=select(s,q,r=>{probe=r},()=>allowed()&&level()===l,fit,bounds,l)
        if(reply&&physics.swimmable(reply.tx,reply.tz)&&reply.ty<=physics.height(reply.tx,reply.tz))return
        return reply
      },true)
    }catch{bounds.clear()}
  }
  bind()
  const reset=c.onRetire(()=>{bounds.clear();bind()})
  let lastLevel=0
  const motion=c.onMotion(()=>{
    const l=level()
    if(l!==lastLevel){lastLevel=l;bounds.clear();ready(l)}
  })
  const soundOff=log.api.onMantle(e=>{
    if(!off)return
    if(e.kind==='aborted')avatar.body?.history.splice(0)
    if(e.gain===undefined)return
    const [x,y,z]=e.contacts![0]
    if(e.kind==='supported'){sound.grounded=true;sound.lastStep=Math.floor(p.phase/Math.PI)}
    sound.strike(p,e.gain,false,ctx.ground,ctx.rooms.active,readers.get(ctx.city),e.kind==='planted'?{right:0,x,y,z}:undefined)
  })
  ctx.onCleanup(()=>{soundOff();motion();reset();off?.();bounds.clear()})
  return {probeGrip(q:Query={feet:[p.x,p.y,p.z],heading:p.heading,grounded:p.grounded,airOrigin:p.launchY}){
    if(!off)return log.api.probeGrip(q)
    const l=q.level??level()
    if(l===level()&&!p.mantle)bounds.sync(q.feet[0],q.feet[2],l)
    return inspect(s,{...q,level:l})
  },status:()=>({bound:!!off,probe}),enable(value:boolean){enabled=value;bind()}}
}

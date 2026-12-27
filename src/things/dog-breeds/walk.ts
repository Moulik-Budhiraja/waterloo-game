import {Box3,Vector3} from 'three'
import {walkSkins,type WalkFrame} from '../../dog-walk.ts'
import type {Physics} from '../../physics.ts'
import {dogKey} from '../damage-model/population.ts'
import {resolve,type Choices,type Dog} from './profile.ts'
import {fit,library,type Library} from './skin.ts'
import {stride} from './stride.ts'

type Walker={id:string,dog:Dog,frame:WalkFrame,seen:boolean,ready:Promise<void>,age:number,
  source?:ReturnType<Library>,skin?:ReturnType<typeof fit>,pose?:ReturnType<typeof stride>,state?:ReturnType<ReturnType<typeof stride>>,
  last?:Box3,lead?:number[],reason?:string}
type Options={borrow?:Library,choices?:()=>Choices,beforeLoad?:()=>Promise<void>,blocked?:(id:string)=>boolean,
  register?:(dog:Dog,skin:ReturnType<typeof fit>)=>void}

export function walks(phys:Physics,options:Options={}){
  const active=new Map<string,Walker>(),failed=new Set<string>()
  const borrow=options.borrow??library()
  let pass=0
  function hide(w:Walker){
    if(w.skin)w.skin.root.visible=false
    if(w.skin?.root.parent===w.frame.slot.root)w.frame.slot.root.children[0].visible=true
  }
  function release(w:Walker){
    if(active.get(w.id)!==w)return
    active.delete(w.id)
    hide(w)
    w.skin?.release()
    w.source?.release()
  }
  function fallback(w:Walker,reason:string){
    hide(w)
    w.reason=reason
    if(failed.has(w.id))return
    failed.add(w.id)
    console.warn('Dog walk fallback',w.id,reason)
  }
  function draw(w:Walker){
    if(!w.seen||!w.skin||!w.pose)return
    const {slot}=w.frame
    w.state=w.pose(w.frame)
    const current=w.skin.envelope(new Box3()),box=current.clone()
    if(w.last)box.union(w.last)
    w.last=current
    const size=box.getSize(new Vector3())
    // The floor already passed dogClear. Test the complete swept outline
    // above the contact plane, including the head and projecting tail.
    const radius=Math.min(size.x,size.z)/2
    const n=Math.ceil((Math.max(size.x,size.z)-2*radius)/Math.max(.05,radius))
    for(let i=0;i<=n;i++){
      const t=n?i/n:0
      if(phys.blocked(box.min.x+radius+(size.x-2*radius)*t,box.min.y+.05,
        box.min.z+radius+(size.z-2*radius)*t,radius,size.y))return fallback(w,'clearance')
    }
    const root=w.skin.root
    if(root.parent!==slot.root)slot.root.add(root)
    root.visible=true
    slot.root.children[0].visible=false
    w.lead=w.skin.socket('lead')!.position
    slot.attach(new Vector3().fromArray(w.lead))
    w.reason=undefined
  }
  async function load(w:Walker){
    if(options.beforeLoad)await options.beforeLoad()
    if(active.get(w.id)!==w)return
    w.source=borrow()
    const source=await w.source.ready
    if(active.get(w.id)!==w)return
    w.skin=fit(source,w.dog,true)
    options.register?.(w.dog,w.skin)
    w.pose=stride(w.skin,phys,w.frame)
    draw(w)
  }
  function finish(){
    for(const w of active.values())if(!w.seen)release(w)
  }
  function show(frame?:WalkFrame){
    if(!frame){
      const epoch=++pass
      for(const w of active.values()){w.seen=false;hide(w)}
      // Crowd shows its selected people synchronously after reset. Retire
      // absentees before the next render without changing the crowd scheduler.
      if(active.size)queueMicrotask(()=>{if(epoch===pass)finish()})
      return
    }
    const id=dogKey(frame.route)
    for(const old of active.values())if(old.frame.slot===frame.slot&&old.id!==id){
      if(old.skin)old.skin.root.removeFromParent()
      // The previous ID may move to another pool slot in this same pass.
    }
    if(options.blocked?.(id))return
    const w=active.get(id)
    if(w){
      if(w.seen&&w.frame.slot!==frame.slot)return
      w.seen=true;w.frame=frame
      draw(w)
      return
    }
    const dog=resolve(id,138,options.choices?.())
    const next:Walker={id,dog,frame,seen:true,ready:Promise.resolve(),age:0}
    active.set(id,next)
    next.ready=load(next).catch(e=>{
      if(active.get(id)===next){fallback(next,String(e));release(next)}
      throw e
    })
    next.ready.catch(()=>{})
  }
  walkSkins.set(phys,show)
  return {active,finish,failed,release(id:string){const w=active.get(id);if(w)release(w)},
    update(dt:number){
      for(const w of active.values())if(!w.skin&&(w.age+=dt)>=30){
        fallback(w,'timeout');release(w)
      }
    },
    dispose(){
      pass++
      if(walkSkins.get(phys)===show)walkSkins.delete(phys)
      for(const w of active.values())release(w)
    }}
}

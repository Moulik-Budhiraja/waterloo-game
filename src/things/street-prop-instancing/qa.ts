import {Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {sessions} from '../world-streaming/ground.ts'
import type {Page} from '../world-streaming/index.ts'
import {clearGroup} from '../../mesh.ts'
import type {PropBatch} from './batch.ts'
import {bin} from './bins.ts'
import {families} from './families.ts'
import {isolated,original,poses,steps,subject,variation,type SourceRow} from './fixtures.ts'
import type {Look,Notice,Placement,StreetProps} from './index.ts'
import type {pages} from './pages.ts'

type Source=ReturnType<typeof pages>
export type Owner={source:Source,replace(map?:(p:Placement)=>Placement):Promise<void>}
// Yield to the browser. The capture clock holds back ordinary timers.
const turn=()=>new Promise<void>(done=>{
  const {port1,port2}=new MessageChannel()
  port1.onmessage=()=>{port1.close();done()}
  port2.postMessage(0)
})
// Installed only on the loopback QA entry.
export function controls(service:StreetProps,batch:PropBatch,owner:Owner,ctx:Context){
  const game=()=>(window as any).walk
  const trace:(Notice|{event:string,key:string})[]=[]
  let gate:{key:string,free():void,fail(e:Error):void,entered:Promise<void>}|undefined
  let reference:ReturnType<typeof original>|undefined
  let rows:SourceRow[]|undefined,locked=false
  let drop:(()=>void)|undefined,corners:ReturnType<StreetProps['stageRows']>[]=[]
  const off=service.observe(n=>trace.push(n))
  const sources=async()=>rows??=(await (await fetch('/assets/things/world-streaming/fixtures.json')).json()).rows as SourceRow[]
  const placed=(page:Page)=>{
    // The gate belongs to one request. A retry of the same page runs free.
    const held=gate?.key===page.key?gate:undefined
    if(!held)return Promise.resolve()
    trace.push({event:'held',key:page.key})
    owner.source.state.hold=undefined
    return new Promise<void>((yes,no)=>{held.free=yes;held.fail=no;(held as any).enter()})
  }
  const api={
    poses,steps,families,trace,service,batch,bin,turn,
    async reset(){
      gate?.free();gate=undefined
      owner.source.state.hold=undefined;owner.source.state.fault=false
      for(const b of corners.splice(0))b.dispose()
      if(drop){await owner.replace();drop();drop=undefined}
      if(reference){clearGroup(reference);reference=undefined}
      batch.full=false;api.hide(false)
      service.flush();trace.length=0
    },
    async restart(){
      const {things}=game()
      things.stop();await things.restart()
    },
    lock(on=true){game().freeze(on);locked=on},
    pose:(name:keyof typeof poses)=>poses[name],
    advance(n:number){for(let i=0;i<n;i++)game().update(1/60)},
    async settled(){
      await owner.source.ready
      const world=sessions.get(ctx.plan)!.world
      while(world.stats().jobs)await turn()
      service.flush();game().render()
      if(!batch.group.parent)throw Error('Street props never reached the scene')
    },
    // One hydrant becomes an isolated copy of itself that may vary.
    async fixture(name:string,step?:number){
      if(name==='variation'){
        const at=service.read(service.key('street-plan',subject))
        if(!at||drop)throw Error('Unavailable fixture')
        const eye=ctx.camera.getWorldPosition(new Vector3())
        drop=service.registerFamily(variation(eye.sub(new Vector3(...at.p)).toArray(),at.yaw))
        await owner.replace(isolated)
        return service.key('qa',subject)
      }
      if(name!=='corner')throw Error('Unknown fixture '+name)
      // A reference on the point where four pages meet. Only 5_2 owns it.
      const row:Placement={id:'corner',owner:'street-plan',family:'hydrant',revision:0,level:0,
        p:[1280,ctx.ground.at(1280,512),512],yaw:0}
      if(!step)for(const key of ['4_1','5_1','4_2','5_2']){
        const b=service.stageRows({key},[row])
        b.publish();corners.push(b)
      }else if(step===1)for(const b of corners.splice(0,3))b.dispose()
      else if(step===2)for(const b of corners.splice(0))b.dispose()
      service.flush()
      const key=service.key(row.owner,row.id)
      let conflict=''
      if(step===1)try{service.stageRows({},[{...row,yaw:1}]).dispose()}catch(e){conflict=String(e)}
      return {active:+!!service.read(key),walls:this.colliders([1279,511,1281,513]),
        found:service.query([1279.9,511.9,1280.1,512.1]),conflict}
    },
    // Every hydrant circle in the shared collision grid around a place.
    colliders([x0,z0,x1,z1]:number[]){
      const found=new Set<object>(),{grid}=ctx.physics.outdoor
      for(let x=x0;x<=x1+grid.size;x+=grid.size)for(let z=z0;z<=z1+grid.size;z+=grid.size)
        for(const w of grid.at(x,z)??[])if(w.r===.175&&w.a[0]>=x0&&w.a[0]<=x1&&w.a[1]>=z0&&w.a[1]<=z1)found.add(w)
      return found.size
    },
    revise:(key:string,patch:Partial<Look>,receipt:string,expected=service.read(key)?.revision??-1)=>service.revise(key,expected,receipt,patch),
    look:(n:number):Partial<Look>=>({...steps[n],wear:service.wear(steps[n].seed)}),
    hold(key:string){
      let enter!:()=>void
      const entered=new Promise<void>(r=>enter=r)
      gate=Object.assign({key,free(){},fail(_:Error){},entered},{enter})
      owner.source.state.hold=placed
      return entered
    },
    release(){gate?.free();gate=undefined},
    reject(){gate?.fail(Error('Late rejection'));gate=undefined},
    fault(on:boolean){owner.source.state.fault=on},
    replace:()=>owner.replace(),
    disposed:()=>owner.source.state.disposed,
    hide(on:boolean){
      batch.group.visible=!on
      if(reference)reference.visible=on
    },
    // Swap in the original merged batches of every row the pages accepted.
    async reference(on=true){
      if(on){
        const resident=new Set(service.ids())
        if(reference)clearGroup(reference)
        reference=original((await sources()).filter(r=>resident.has(service.key('street-plan',r.id))),ctx.ground,ctx.gfx)
        batch.group.parent!.add(reference)
      }
      api.hide(on)
      return reference?.children.length??0
    },
    sources,
    stats:()=>({...service.stats(),disposed:owner.source.state.disposed}),
    dispose(){
      gate?.free()
      if(reference)clearGroup(reference)
      for(const b of corners.splice(0))b.dispose()
      off()
      if(locked)game().freeze(false)
    }
  }
  Object.assign(window,{propQA:api})
  const capture='__take' in window?registerCapture('street-prop-instancing',{
    prepare(params,seed){api.lock();return {params,seed}},
    async ready(name){
      if(name!=='settled')throw Error('Unknown readiness '+name)
      await api.settled()
    },
    target:name=>{const t=poses[name as keyof typeof poses]?.target;if(!t)throw Error('Unknown target '+name);return [...t]},
    observe:()=>({camera:ctx.camera.position.toArray(),ids:service.ids(),pages:sessions.get(ctx.plan)!.world.current()?.keys})
  }):undefined
  return ()=>{capture?.();api.dispose();Reflect.deleteProperty(window,'propQA')}
}

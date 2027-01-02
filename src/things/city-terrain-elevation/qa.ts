import type {Ground} from '../../height.ts'
import type {Context} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import type {Session} from '../world-streaming/ground.ts'
import type {AreaKey} from '../world-streaming/index.ts'
import type {CityTerrain,Kind} from './index.ts'
import {accept,bridge,ORIGIN,type Observation,type Span} from './register.ts'

// Camera, measurement and fault controls for a local QA page only.
type Game={
  freeze():void,go(...p:number[]):Promise<boolean>,update(dt:number,snap:boolean):void
  groundQA:{reset():Promise<void>,settled():Promise<void>,pose(name:string,h?:number):number[]}
  chase:{yaw:number,pitch:number},waterloo:{value:{minute:number,sky:string},set(v:{minute:number,sky:string}):void},info():{x:number,y:number,z:number}
}
type Fixture={observation?:Observation,row?:(number|null)[],walls?:Span[]}
type Snapshot={x:number,z:number,yaw:number,pitch:number,minute:number,sky:string,seed?:number}
const views:Record<string,string>={Path:'Path',Curb:'Path',Plaza:'Path',Quad:'Quad',Ring:'Ring',Flight:'Flight'}
const LIMIT=45000,feet:[number,number,number]=[57.8,5.207,58.1]
export const terrainQA=new WeakMap<Ground,ReturnType<typeof controls>>()
export function controls(service:CityTerrain,session:Session,ctx:Context){
  const game=()=>(window as unknown as {walk:Game}).walk,{ground}=session
  const take=()=>(window as unknown as {__take?:{seed:number}}).__take
  type Hold={at?:number,open():void,fail(e:unknown):void}
  let clock=0,held:Hold|undefined,windows:Promise<Record<string,unknown>>|undefined
  const api={
    info:()=>service.terrainInfo(),
    async reset(){
      held?.open();held=undefined;session.gate=undefined;clock=0
      await game().groundQA.reset()
    },
    // Without an argument this records the frozen scene. With one it puts
    // the same student, view, time, sky and random sequence back.
    async forceSnapshot(state?:Snapshot):Promise<Snapshot>{
      const w=game(),t=take()
      w.freeze()
      if(state){
        w.waterloo.set({minute:state.minute,sky:state.sky})
        if(!await w.go(state.x,state.z,state.yaw,state.pitch))throw Error('Snapshot unavailable')
        w.update(0,true)
        if(t&&state.seed!==undefined)t.seed=state.seed
      }
      const {x,z}=w.info(),{yaw,pitch}=w.chase,{minute,sky}=w.waterloo.value
      // The game sets its clock in whole minutes only.
      return {x,z,yaw,pitch,minute:Math.floor(minute),sky,seed:t?.seed}
    },
    pose(name:string){
      if(!Object.hasOwn(views,name))throw Error('Unknown view '+name)
      return game().groundQA.pose(views[name])
    },
    sample:(x:number,z:number,kind:Kind='base',level=0,revision=service.revision)=>service.terrainAt(x,z,level,revision,kind),
    // Every step from the stored corners to the height a foot finds.
    trace(x:number,z:number){
      const i=Math.floor(x/2),j=Math.floor(z/2),s=x/2-i,t=z/2-j
      const [a,b,c,d]=[[0,0],[1,0],[0,1],[1,1]].map(([u,v])=>Math.round(ground.raw((i+u)*2,(j+v)*2)*100))
      return {cell:[i*2,j*2],fractions:[s,t],corners:[a,b,c,d],
        limits:[(a*(1-s-t)+s*b+t*c)/100,(d*(s+t-1)+(1-t)*b+(1-s)*c)/100],
        raw:ground.raw(x,z),base:ground.at(x,z),passes:ground.passes(x,z),finished:ground.finished(x,z),
        height:ctx.physics.height(x,z),code:ground.surface(x,z),survey:service.terrainAt(x,z,0,service.revision,'survey')}
    },
    async sourceWindow(name:string){
      windows??=fetch('/assets/things/city-terrain-elevation/controls.json').then(r=>r.json())
      const all=await windows
      if(!Object.hasOwn(all,name))throw Error('No frozen readings for '+name)
      return all[name]
    },
    // The importer's own rules on a detached fixture. Nothing is published.
    preview({observation,row,walls}:Fixture){
      if(observation)return {cm:accept(observation)}
      const mid=row!.length>>1,y=(i:number,j:number)=>j===0?row![mid+i]??NaN:NaN
      const hole=bridge(y,0,0,walls)
      return hole.status==='inferred'?{...hole,cm:Math.round(100*(hole.H-ORIGIN))}:hole
    },
    // Committed pages, or isolated previews of any others, against the
    // digests recorded from the full grid.
    async compare(keys?:AreaKey[]){
      const {pages}=await service.manifest(),wrong:string[]=[]
      const list=keys??[...ground.pages.keys()]
      for(const k of list){
        const lease=keys&&session.world.previewPage(k)
        try{
          await lease?.staged
          const sheet=(lease?lease.sample(k,'ground'):ground.pages.get(k)) as {height:Int16Array<ArrayBuffer>}
          const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',sheet.height.slice().buffer))
          if(Array.from(digest,v=>v.toString(16).padStart(2,'0')).join('')!==pages[k].ground)wrong.push(k)
        }finally{lease?.cancel()}
      }
      return {checked:list.length,wrong}
    },
    survey:(keys:AreaKey[])=>service.loadSurvey(keys),
    // Stop one required page after its bytes decode. The promise resolves
    // once the page is waiting.
    hold(key:AreaKey){
      held?.open()
      const own:Hold=held={open(){},fail(){}}
      return new Promise<void>(started=>{
        session.gate=async(k,signal)=>{
          if(k!==key||held!==own)return
          session.gate=undefined;own.at=clock
          const cancel=()=>own.fail(signal.reason)
          const wait=new Promise<void>((open,fail)=>{own.open=open;own.fail=fail})
          signal.addEventListener('abort',cancel,{once:true})
          started()
          try{await wait}finally{
            signal.removeEventListener('abort',cancel)
            if(held===own)held=undefined
          }
        }
      })
    },
    release(){held?.open()},
    reject(){held?.fail(Error('Injected read failure'))},
    advanceRequestClock(seconds:number){
      clock+=Math.round(seconds*1000)
      const expired=held?.at!==undefined&&clock-held.at>=LIMIT
      if(expired)held!.fail(new DOMException('Terrain read passed 45 seconds','TimeoutError'))
      return {clock:clock/1000,pending:!!held&&!expired}
    },
    async settled(){
      await game().groundQA.settled()
      await service.terrainReady([...session.world.current()?.keys??[]],service.revision)
      while(!held&&session.world.stats().jobs)await new Promise(requestAnimationFrame)
    },
    stats:()=>({...service.stats(),world:session.world.stats(),pages:ground.pages.size,tiles:session.terrain?.tiles.size,
      ground:ground.pageBytes,held:!!held})
  }
  ctx.onCleanup(registerCapture(ctx.id,{
    prepare(){game().freeze();return {revision:service.revision}},
    ready:api.settled,target:()=>feet,
    observe(){
      const {x,z}=game().info(),{status,point}=service.terrainAt(x,z,0,service.revision,'base')
      return {status,base:point?.[1]??null,pages:ground.pages.size}
    },
    dispose(){held?.open();held=undefined;session.gate=undefined}
  }))
  return api
}

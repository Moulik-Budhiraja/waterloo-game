import type {Thing} from '../feature-modules/index.ts'
import type {PlacementService} from '../placement-data/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {owner,roof,clearPlant} from './kit.ts'
import {service} from './service.ts'
import type {Architecture} from '../../buildings.ts'
import type {Chase} from '../../camera.ts'

type Game={arch:Architecture,chase:Chase,update(dt:number,snap:boolean):void,render():void}
type Trial={above?:boolean,hatch?:boolean,locked?:boolean,reverse?:boolean,barrier?:'pane'|'door'}
export default {
 id:'ladders-and-fire-escapes',
 requires:['asset-pipeline','material-library','placement-data','traversal-markup','interaction-arbitration'],
 version:1,
 accepts(data){
  return !!data&&typeof data==='object'&&!Array.isArray(data)&&Object.values(data).every(v=>
   v&&typeof v.revision==='string'&&Array.isArray(v.missing)&&v.missing.every((n:number)=>Number.isInteger(n)&&n>=0&&n<9)&&
   typeof v.locked==='boolean'&&Number.isFinite(v.fraction)&&v.fraction>=0&&v.fraction<=1&&
   [0,1].includes(v.target)&&Number.isInteger(v.damage))
 },
 setup(ctx){
  const placements=ctx.get<PlacementService>('placement-data')
  ctx.onCleanup(placements.register(owner,'access'))
  const api=service(ctx),p=ctx.player
  const instance={service:api,update:api.select,save:api.save}
  if(typeof window==='undefined'||!('__take' in window)||!['127.0.0.1','localhost'].includes(location.hostname)||
    !new URLSearchParams(location.search).has('qa'))return instance
  const game=()=>(window as unknown as {walk:Game}).walk
  let host:ReturnType<typeof api.registerHost>|undefined,restore:(()=>void)|undefined
  function clear(){
   host?.release();host=undefined;restore?.();restore=undefined;api.select()
  }
  function observe(){
   if(!host)return null
   const {run,lease}=host
   return {time:run.time,phase:run.phase,height:p.y-38.7575,lease:lease??null,events:run.events,
    revision:run.revision,contacts:run.graph,exterior:!ctx.rooms.active,sliding:run.sliding,
    fraction:run.fraction,locked:run.locked,bearing:run.bearing,operation:run.operation}
  }
  const qa={tick:0,observe,cluster:(level:number)=>host?.stress(level),
   lock(locked:boolean){if(host)host.run.locked=locked},
   damage(i:number,removed=true){host?.run.damage(i,removed)},
   obstruction(fraction:number|null){if(host)host.run.obstruction=fraction},
   operate(open:boolean){return host?.run.operate(open)}}
  Object.assign(window,{ladderQA:qa})
  const off=registerCapture(owner,{
   async prepare(params,seed){
    if(seed!==17)throw Error('Unexpected seed')
    const options=params as Trial
    clear()
    const layer=owner+'/access'
    await placements.coverage(layer,ctx.signal)
    const handle=await placements.query(layer,[174,-352,177,-349],ctx.signal)
    try{
     if(handle.rows.length!==1||placements.supportY(handle.rows[0],true)!==38.7575)throw Error('Unregistered roof')
    }finally{handle.release()}
    const g=game(),parent=[...g.arch.live].find(([l])=>l.b.ref==='PSE')
    if(!parent)throw Error('Engineering is not resident')
    restore=clearPlant(parent[1].group,roof)
    host=api.registerHost('pse-test','roof-1',roof,{lower:38.7575,upper:41.7575,level:1},
     {hatch:!!options.hatch,above:options.above,locked:options.locked,diagnostic:true,blocked:!!options.barrier},()=>true)
    if(!await host.ready)throw Error('Staging interrupted')
    if(options.above&&options.hatch)host.run.fraction=1
    const at=host.world(0,host.run.h,host.run.v),heading=options.above||options.reverse? .496367:-2.645226
    p.teleport(at.x,at.y,at.z,heading)
    ctx.physics.walkY=at.y
    api.select();g.chase.place(heading,.15);g.update(0,true);g.render()
    qa.tick=0
    return {seed,...options}
   },
   async ready(name){
    if(name!=='ready'||!host?.live||ctx.rooms.active||Math.abs(p.y-38.7575-host.run.h)>.005)throw Error('Invalid roof pose')
   },
   target(name){
    if(!host||!['lever','grip'].includes(name))throw Error('Unknown fitting')
    return host.world(0,name==='lever'?3.2:1.2,0).toArray()
   },
   observe,dispose:clear
  })
  ctx.onCleanup(()=>{clear();off();Reflect.deleteProperty(window,'ladderQA')})
  return instance
 }
} satisfies Thing

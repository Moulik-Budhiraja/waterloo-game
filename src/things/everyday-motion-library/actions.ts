import {Matrix4,Vector3 as V} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {courts} from '../character-animation/thing.ts'
import {sampleBody,sides,type Body} from '../character-animation/rig.ts'
import {resetLayers,returnWeight} from '../character-animation/layers.ts'
import {embrace,station} from './fixture.ts'
import {prepareRoles,registerFamily,resources,type Family} from './index.ts'
import {startMotion,updateMotion,observeMotion,stopMotion,saveMotion,restoreMotion,type Owner,type Session} from './session.ts'

// Private court owner. Keep the ordinary movement writer, even in the
// negative control, and inject only the station and its sweep result.
export function actions(ctx:Context){
  const actor=ctx.avatar,character=()=>courts.get(actor)!
  const families=new Map<string,Family>()
  let other:typeof actor|undefined,s:Session|undefined,old:Session|undefined
  let time=0,family='',mode='',generation=0,stance:ReturnType<typeof station>
  let epoch=0
  let deliver:(()=>void)|undefined,late:Promise<string>|undefined
  const events:unknown[]=[]
  const patches:ReturnType<typeof embrace>[]=[]
  function clear(){
    epoch++;deliver?.();late=deliver=undefined
    if(s)stopMotion(s,'release')
    if(other?.body){other.bindings.releaseBody(other.body);other.group.removeFromParent()}
    if(actor.body)resetLayers(actor.body)
    patches.length=0;other=undefined;s=old=undefined;events.length=0;time=generation=0
  }
  function pose(elapsed:number){
    const walking=family==='walk-text'
    character().send({elapsed,moving:Number(walking),running:0,phase:walking?2*Math.PI*(.5+(elapsed-.30)/1.10):0,
      grounded:true},character().probe(elapsed))
  }
  function reply(elapsed:number){
    other!.pose({elapsed,x:17.203565,y:5.693282,z:67.239162,heading:2.45+Math.PI,phase:0,
      moving:0,running:0,land:0,vy:0,grounded:true},(x,z)=>ctx.physics.height(x,z))
    other!.group.updateWorldMatrix(true,true)
  }
  function snapshot(){
    const bodies=[actor.body!,...other?.body?[other.body]:[]]
    const poses=bodies.map(h=>sampleBody(h,time))
    return {time,events:[...events],resources:resources(),closed:s?.closed,key:s?.lease.row.key,
      roots:bodies.map(h=>h.bones.Root.getWorldPosition(new V()).toArray()),root:actor.group.position.toArray(),
      matrices:poses.flatMap(p=>Object.values(p).map(m=>m.toArray())),
      legs:Object.entries(poses[0]).filter(([n])=>/Root|Hips|Foot|Thigh|Shin/.test(n)).map(([,m])=>m.toArray()),
      feet:character().snapshot().trace,fade:bodies.map(returnWeight),partner:other?.group.position.toArray(),
      wrists:sides.map(side=>new V().setFromMatrixPosition(poses[0]['Hand'+side]).sub(stance.origin)
        .applyQuaternion(stance.yaw.clone().invert()).multiply(new V(1,1,-1)).toArray()),
      tracks:s?.tracks.map(a=>({weight:a.layer.weight,cursor:a.layer.cursor,key:a.lease.row.key,results:a.layer.results}))}
  }
  async function begin(record?:ReturnType<typeof saveMotion>){
    const pair=family==='hug',asset=families.get(family)!
    const roles=asset.motion.recipe.roles??['solo']
    const current=epoch
    const leases=await prepareRoles(roles.map(role=>'everyday-motion-library/'+family+'/adult-regular-a/'+role),
      asset.motion.recipe.revision,ctx.signal,()=>current===epoch)
    const owner=(body:Body,i:number):Owner=>{
      const hands=pair&&other?(patches[i]??=embrace(body,i?actor.body!:other.body!,2.45+i*Math.PI,.2)):undefined
      return {body,token:'motion-'+generation+'-'+i,revision:1,start:record?.start??time,ready:true,signal:ctx.signal,
        get eligible(){return !i||mode!=='decline'&&!(mode==='withdraw'&&time>=.9||mode==='late'&&time>=.91)},
        pose:i?reply:pose,enter:mode==='enter',
        targets:t=>(hands??stance.targets(t)).map(a=>({...a,
          frame:mode==='far'&&a.side==='R'?a.frame.clone().multiply(new Matrix4().makeTranslation(0,0,-1)):a.frame,
          sweep:mode==='missing'?undefined:()=>mode==='wall'&&time>=.9||mode==='pane'&&time>=.3?.5:undefined}))}
    }
    const first=owner(actor.body!,0)
    if(pair&&other?.body)first.partner={owner:owner(other.body,1),lease:leases[1]}
    const result=record?restoreMotion(record,leases[0],first):startMotion(leases[0],first)
    if(!('session' in result) || !result.session){leases.forEach(l=>l.release());return {refusal:result.refusal}}
    s=result.session
    observeMotion(s,e=>events.push(e))
    if(!record)updateMotion(s,time)
    return snapshot()
  }
  async function reset(id:string,variation=''){
    clear();family=id;mode=variation
    if(!families.has(id)){
      const asset=await (await fetch('/assets/things/everyday-motion-library/'+id+'/manifest.json')).json()
      registerFamily(asset);families.set(id,asset)
    }
    character().resetCourt(1,id==='walk-text'?'':'speed')
    stance=station(actor.body!,families.get(id)!.motion.recipe,.2)
    if(id==='hug'){
      other=ctx.people.createBody(ctx.people.models[0],0)
      other.body=await other.bindings.bindBody('pedestrian',1,other.model,38,ctx.signal)
      ctx.scene.add(other.group);reply(0)
    }
    if(mode==='control'){pose(0);return snapshot()}
    return begin()
  }
  function advance(t:number){
    if(t<time)throw Error('rewind')
    function step(next:number){
      time=next
      if(s&&!s.closed)updateMotion(s,time)
      else {pose(time);if(other)reply(time)}
    }
    for(let i=Math.floor(time*60)+1;i/60<t-1e-9;i++)step(i/60)
    step(t)
    return snapshot()
  }
  async function send(command:string){
    if(command==='press')return begin()
    if(command==='restore'||command==='remove'){
      const record=saveMotion(s!)
      old=s;s!.silent=true;stopMotion(s!,'release');s=undefined
      pose(time);reply(time)
      if(command==='remove'){
        other!.bindings.releaseBody(other!.body!);other!.group.removeFromParent();other=undefined
      }
      return begin(record)
    }
    if(command==='fresh'){
      const requested=generation
      const gate=new Promise<void>(resolve=>{deliver=resolve})
      const keys=old!.tracks.map(t=>t.lease.row.key)
      late=prepareRoles(keys,old!.lease.row.revision,ctx.signal,async()=>{
        await gate
        return generation===requested
      }).then(leases=>{leases.forEach(l=>l.release());return 'unexpected'},e=>e.message)
      patches.length=0;generation++
      other=ctx.people.createBody(ctx.people.models[0],0)
      other.body=await other.bindings.bindBody('pedestrian',generation+1,other.model,38,ctx.signal)
      ctx.scene.add(other.group);reply(time)
      return begin()
    }
    if(command==='stale'&&old){
      deliver?.()
      if(await late!=='stale')throw Error('expired load accepted')
      stopMotion(old,'late');old.lease.release();updateMotion(old,time)
    }
    return snapshot()
  }
  return {reset,advance,send,snapshot,clear}
}

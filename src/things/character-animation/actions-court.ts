import {Matrix4,Quaternion as Q,Vector3 as V} from 'three'
import {type Person,type Pose} from '../../people.ts'
import type {Connections} from '../../connections.ts'
import {masks,returnWeight,pairBodies,playLayer,resetLayers,setTargets,smoothWeight,stopLayer,variation,type Layer,type Request} from './layers.ts'
import {sampleBody,subscribeBody,type Marker,type Side} from './rig.ts'
import type {Target} from './hands.ts'
import {reach} from './feet.ts'
import {withinFit} from './hands.ts'

const up=new V(0,1,0),heading=2.45,orientation=new Q().setFromAxisAngle(up,heading)
const forward=new V(0,0,-1).applyQuaternion(orientation)
const position=(a:Person,n:string)=>a.bones[n].getWorldPosition(new V())
const frame=(point:V,q=orientation)=>new Matrix4().makeRotationFromQuaternion(q).setPosition(point)
const target=(side:Side,current:()=>Matrix4):Target=>({side,socket:'wrist',frame:new Matrix4(),current,
  level:'court',object:'fixture',part:'handle',revision:1,sweep:()=>undefined})
const request=(token:string,side:Side,t:Target):Request=>({token,kind:'held',start:0,rate:1,
  mask:masks[side],clip:{duration:3},targets:[t]})
function start(a:Person,r:Request){
  const result=playLayer(a.body!,r)
  if(!result.accepted)throw Error(result.refusal)
  return result.layer
}

// Keep the production clock, click, pose, fight and bag paths. Replace
// autonomous agents, skin verdict and effects with a stationary owner.
function combat(source:Connections,actor:Person,other:Person,v:string,base:Pose){
  let recovery=0
  let hits=0,queries=0
  const bag=v==='reverse'||v==='lift'
  const p={...source.p,...base,elapsed:0}
  const encounters=Object.assign(Object.create(null),{active:new Map(),bags:new Map(),outUntil:-1,hurt:-10,
    damage:()=>false,step:()=>{}})
  const selected=bag||v==='miss'?[]:[{id:1,...other.group.position,actor:{person:other}}]
  const satchels=Object.assign(Object.create(Object.getPrototypeOf(source.satchels)),{
    model:source.satchels.model,pool:[],last:new Map(),air:new Map()}) as Connections['satchels']
  const city:Connections=Object.assign(Object.create(Object.getPrototypeOf(source)),{
    p,cam:source.cam,satchels,scene:source.scene,crowd:{selected,encounters,dogs:{visible:new Map()}},
    life:{visible:()=>true},enabled:()=>true,drive:{},state:{data:{}},devices:{tick:()=>{}},
    panel:{hidden:true},meals:new Map(),hint:document.createElement('div'),target:()=>'',strike:-10,combination:0,
    hit:()=>{hits++;return true}})
  city.resolveStrike=a=>source.resolveStrike.call(city,a,false,()=>{
    queries++;return p.elapsed>=(v==='late'?.32:.133)
  })
  const click=(x:number)=>city.punch({x,y:0,pad:0})
  let first=0,release=false
  return {
    step(t:number,dt:number){
      p.elapsed=t
      if(!t){
        if(bag){
          satchels.begin(city.p,1,false)
          satchels.move!.source={id:1,angle:heading,x:p.x+.5*forward.x,y:p.y,z:p.z+.5*forward.z}
          if(v==='lift'){satchels.move!.done=true;encounters.carrying=1}
        }else click(0)
      }
      if(bag&&t===.1){click(0);first=satchels.move!.pending!.yaw}
      if(bag&&t===.11)click(-.3)
      if(!bag&&t===.2)release=true
      if(v==='before'&&t===.12||v==='after'&&t===.14){encounters.swing=undefined;city.strike=-10}
      if(!bag&&!['before','after'].includes(v)&&(t===.46||t===.479||t===.48))click(0)
      const before=actor.bones.ArmR.quaternion.clone()
      city.tick(dt,actor)
      if(bag)actor.feet.refit(actor)
      recovery=before.angleTo(actor.bones.ArmR.quaternion)
    },
    read:()=>({recovery,hits,queries,first,release,start:encounters.swing?.start,yaw:encounters.swing?.yaw,
      pending:satchels.move?.pending?.yaw,reverse:satchels.move?.reverseAt}),
    dispose(){for(const mesh of satchels.pool)mesh.removeFromParent()}
  }
}

export function actions(actor:Person,city:Connections,floor:(x:number,z:number)=>number){
  const other=city.crowd.createBody(city.crowd.models[0],0)
  const abort=new AbortController()
  const ready=other.bindings.bindBody('pedestrian',1,other.model,38,abort.signal).then(h=>{other.body=h})
  const events:Marker[]=[]
  let layer:Layer|undefined,partner:Layer|undefined,left:Layer|undefined,rejected=false
  let fight:ReturnType<typeof combat>|undefined,n=0,v='',grip=new V(),separation=0
  let off:(()=>void)[]=[]
  const resident={x:17.65+.7*forward.x,z:66.7+.7*forward.z,heading:heading+Math.PI}
  let height=0
  function reset(scenario:number,variant:string){
    off.forEach(fn=>fn());off=[]
    fight?.dispose();fight=undefined;other.group.removeFromParent()
    n=scenario;v=variant;layer=partner=left=undefined;rejected=false;events.length=0;separation=0
    for(const h of [actor.body,other.body])if(h){resetLayers(h);h.history.length=0;h.sequence=0}
    actor.body!.idleTime=n===5?0:undefined
    actor.body!.seed=n===6&&/^(seed|grip)/.test(v)?Number(v.slice(4)):37
    if(n<4)return
    height=floor(resident.x,resident.z)
    if(!other.body)throw Error('resident not ready')
    for(const h of [actor.body!,other.body])off.push(subscribeBody(h,e=>{if(e.token)events.push(e)}))
    if(n===6&&!v.startsWith('seed')||n===7&&!['reverse','lift','miss'].includes(v))city.scene.add(other.group)
  }
  function moving(t:number):Target{
    const u=t<=.84?smoothWeight(t/.84):1-smoothWeight((t-.84)/.60)
    const wrist=position(actor,'ArmR').add(new V(-.12*u,-.1,t>=1.5?-1:-.35).applyQuaternion(orientation))
    return {...target('R',()=>frame(wrist)),socket:'palm',local:new Matrix4().makeTranslation(...actor.body!.description.sockets.palmR.slice(1) as [number,number,number]),
      part:v||'handle',sweep:(from,to,radius)=>{
        if(!v||t<.42||t>=.84)return
        const shoulder=position(actor,'ArmR')
        const depth=(point:V)=>v==='floor'?shoulder.y-point.y:point.clone().sub(shoulder).dot(forward)
        const plane=(v==='floor'?.115:.2)-radius
        const a=depth(from),b=depth(to)
        if(a<plane&&b>=plane)return (plane-a)/(b-a)
      }}
  }
  function before(t:number,p:Pose){
    if(n===4&&v!=='walk'){
      if(!t){
        if(v==='held')left=start(actor,request('bag','L',target('L',()=>frame(position(actor,'ArmL').addScaledVector(forward,.23).addScaledVector(up,-.36)))))
        layer=start(actor,{...request('stroke','R',target('R',()=>frame(position(actor,'ArmR').addScaledVector(forward,.4),
          orientation.clone().multiply(new Q().setFromAxisAngle(new V(1,0,0),1.4))))),kind:'gesture',mask:{...masks.R,Chest:.5},
          clip:{duration:1.08,markers:[{time:.36,name:'extension'},{time:1.08,name:'return'}],
            sample:()=>({Chest:new Q().setFromAxisAngle(up,.32)})},
          envelope:t=>smoothWeight(t/.36)*smoothWeight((1.08-t)/.72)})
      }
      if(v==='held'&&t===.18)rejected=!playLayer(actor.body!,{...request('both','L',left!.targets![0]),start:t,
        mask:{...masks.L,...masks.R},targets:[...left!.targets!,...layer!.targets!]}).accepted
      if(v==='cancel'&&t===.2)stopLayer(layer!,'interrupt',t)
    }
    if(n===5){
      if(!t||v&&t===.9)layer=start(actor,{...request('handle'+t,'R',moving(t)),start:t})
      else setTargets(layer!,[moving(t)])
    }
    if(other.group.parent){
      if(!t){
        if(Math.abs(height-5.693282)>.001||city.crowd.phys.blocked(resident.x,height,resident.z,.2,1.7))throw Error('resident floor')
        other.pose({...p,...resident,y:height,elapsed:0},floor)
      }
      if(n===6){
        if(!t){
          const a=position(actor,'ArmR'),b=position(other,'ArmL')
          separation=a.distanceTo(b);grip=a.lerp(b,.5).addScaledVector(up,-.1)
          const palms=orientation.clone().multiply(new Q().setFromAxisAngle(up,-Math.PI/2))
            .multiply(new Q().setFromAxisAngle(new V(1,0,0),Math.PI))
          const pair=(s:Side):Request=>({...request('pair'+s,s,{...target(s,()=>frame(grip,palms)),socket:'palm'}),
            kind:'paired',envelope:t=>smoothWeight(t/.36)})
          const both=pairBodies(actor.body!,other.body!,[pair('R'),pair('L')])
          if(!both)throw Error('pair refused')
          ;[layer,partner]=both
        }
        if(t===(v==='decline'?.35:.6))stopLayer(partner!,v==='decline'?'decline':'cancel',t)
        other.pose({...p,...resident,y:height,elapsed:t},floor)
      }
    }
    if(n===7&&!t)fight=combat(city,actor,other,v,p)
  }
  function read(){
    const summary=(l?:Layer)=>l&&({ended:l.ended,weight:l.weight,confirmed:!!l.confirmed,
      results:l.results.map(r=>({status:r.status,error:r.position,angle:r.angle,point:r.actual?.elements.slice(12,15)}))})
    return {fade:returnWeight(actor.body!),events:[...events],separation,layer:summary(layer),partner:summary(partner),left:summary(left),rejected,
      combat:fight?.read(),style:variation(actor.body!.seed),arm:actor.bones.ArmL.quaternion.toArray(),
      right:actor.bones.ArmR.quaternion.toArray(),lean:actor.bones.Chest.rotation.z,
      distance:position(actor,'ArmR').distanceTo(position(actor,'HandR')),
      lengths:['ForeR','HandR'].map(k=>actor.bones[k].position.length()),
      resident:other.group.parent?other.group.position.toArray():undefined,
      other:other.group.parent?Object.values(sampleBody(other.body!,actor.poseTime)).map(m=>m.toArray()):undefined,
      limits:[0,.041,.576,.60].map(d=>reach(.31,.27,d).raw),
      thresholds:[withinFit(.005,0),withinFit(.006,0),withinFit(0,.05236),withinFit(0,.05237)]}
  }
  return {ready,reset,before,after:(t:number,dt:number)=>fight?.step(t,dt),read,
    dispose(){abort.abort();reset(0,'');if(other.body)other.bindings.releaseBody(other.body)}}
}

import {Matrix4 as M,Quaternion,SkinnedMesh,Vector3 as V} from 'three'
import type {Person,Pose} from '../../people.ts'
import {masks,playLayer,resetLayers,smoothWeight} from './layers.ts'
import {sampleBody,subscribeBody,type Marker} from './rig.ts'
import {acceptPhysics,recover,requestPhysics,returnBody,shutdownPhysics,supplyPhysics,type Frame} from './transfer.ts'

const up=new V(0,1,0)
const keys=[[0,0],[.12,.2],[.48,1.4],[.96,Math.PI/2]]
function angle(t:number){
  for(let i=1;i<keys.length;i++){
    const [a,x]=keys[i-1],[b,y]=keys[i]
    if(t<=b)return x+(y-x)*smoothWeight((t-a)/(b-a))
  }
  return Math.PI/2
}
function check(ok:unknown,label:string){
  if(!ok)throw Error('fall: '+label)
}
export function fallCourt(actor:Person,skin:SkinnedMesh,floor:(x:number,z:number)=>number){
  let token={id:'fall'},events:Marker[]=[],off=()=>{},variant='',scenario=0
  let source:NonNullable<ReturnType<typeof requestPhysics>>,standing:Frame
  let points:V[]=[],retry=0,returned=0,weight:number|undefined,angleNow=0,gap=0
  let origin:Pose,velocity:number[]=[],spin:number[]=[],reimpact=0
  const h=()=>actor.body!
  const skinPoints=()=>{
    actor.group.updateWorldMatrix(true,true)
    skin.updateMatrixWorld(true)
    const points:V[]=[]
    for(let i=0;i<skin.geometry.attributes.position.count;i++)
      points.push(skin.getVertexPosition(i,new V()).applyMatrix4(skin.matrixWorld))
    return points
  }
  const initial=[actor.group,...Object.values(actor.bones)].map(node=>({
    node,p:node.position.clone(),q:node.quaternion.clone(),s:node.scale.clone()
  }))
  function reset(n:number,v:string,p:Pose){
    off()
    shutdownPhysics(token,()=>{})
    if(n>=8||scenario>=8){
      resetLayers(h())
      for(const {node,p,q,s} of initial){node.position.copy(p);node.quaternion.copy(q);node.scale.copy(s)}
    }
    actor.group.rotation.set(0,p.heading,0)
    actor.footShade.visible=true
    scenario=n;variant=v;token={id:'fall'};events=[];points=[];velocity=[];spin=[]
    retry=returned=angleNow=gap=reimpact=0;weight=undefined;origin={...p}
    if(n>=8){
      h().sequence=0
      off=subscribeBody(h(),e=>events.push(e))
    }
  }
  function motion(t:number){
    const {x,y,z,heading}=origin
    const root=new V(x+.02,y,z)
    const axis=new V(1,0,0).applyAxisAngle(up,heading+.04)
    const turn=new M().makeTranslation(root).multiply(new M().makeRotationAxis(axis,t))
      .multiply(new M().makeTranslation(root.negate()))
    const v=new V()
    let low=Infinity
    for(const point of points){
      v.copy(point).applyMatrix4(turn)
      low=Math.min(low,v.y-floor(v.x,v.z))
    }
    turn.elements[13]-=low
    return turn
  }
  function moved(time:number,turn:M):Frame{
    const world=Object.fromEntries(Object.entries(source.world).map(([n,a])=>[n,new M().fromArray(a).premultiply(turn).toArray()]))
    return {time,actor:source.actor,generation:source.generation,world}
  }
  function candidate(time:number,clearance:boolean){
    return {time,side:variant==='down'?'down' as const:'up' as const,support:'court',floor:true,clearance,
      track:{...standing,time},
      // Compensate for the curved path of the lowest skin point while
      // the controller eases the root back to its standing height.
      sample:(elapsed:number)=>{
        const w=smoothWeight(elapsed/.3)
        if(!w||w===1)return {...standing,time:time+elapsed}
        const height=(a:number)=>new V().fromArray(standing.world.Actor,12).applyMatrix4(motion(a)).y
        const dy=(height(angleNow*(1-w))-height(angleNow)*(1-w))/w-origin.y
        return moved(time+elapsed,new M().makeTranslation(0,dy,0))
      },retry:()=>retry++,commit:(m:M)=>{
        check(new V().setFromMatrixPosition(m).distanceTo(new V(origin.x+.02,origin.y,origin.z))<.001,'standing root')
        returned++
      }}
  }
  async function step(t:number){
    const body=h()
    if(t===0){
      const result=playLayer(body,{kind:'held',token:'handle',start:0,rate:1,mask:masks.R,clip:{duration:3},
        targets:[{side:'R',socket:'wrist',object:'handle',part:'grip',level:'court',revision:0,frame:new M(),sweep:()=>undefined,
          current:()=>new M().makeRotationY(actor.group.rotation.y).setPosition(actor.bones.ArmR.getWorldPosition(new V())
            .add(new V(0,-.36,-.23).applyAxisAngle(up,actor.group.rotation.y)))}]})
      check(result.accepted,'grip')
      actor.pose(origin,floor)
      sampleBody(body,0)
      return
    }
    if(t===.01){
      // Two final poses separated by rigid world motion, before any new gait.
      actor.group.position.x+=.02;actor.group.rotation.y+=.04
      sampleBody(body,t)
      if(variant==='equal'){
        body.history.length=0
        actor.group.position.x-=.02;actor.group.rotation.y-=.04
        sampleBody(body,t)
        actor.group.position.x+=.02;actor.group.rotation.y+=.04
        sampleBody(body,t)
      }
      source=requestPhysics(body,token,t)!
      check(source?.attachments.join()==='handle','attachment')
      velocity=source.velocity.Actor.linear.slice();spin=source.velocity.Actor.angular.slice()
      standing=source
      if(variant==='refuse'){
        check(!acceptPhysics(token,null)&&!body.controlled,'refusal')
        return
      }
      points=skinPoints()
      check(acceptPhysics(token,source),'takeover')
      check(!actor.feet.locks.L&&!actor.feet.locks.R,'lock release')
      const actual=sampleBody(body,t)
      for(const [n,m] of Object.entries(actual))check(m.elements.every((v,i)=>Math.abs(v-source.world[n][i])<1e-8),'continuity '+n)
      return
    }
    const walk={...origin,heading:origin.heading+.04,x:origin.x+.03,elapsed:t,moving:1,phase:2}
    if(variant==='refuse'||returned){
      actor.pose(walk,floor)
      check(!body.controlled&&actor.group.position.x===walk.x,'gait resumed')
      check(actor.group.quaternion.angleTo(new Quaternion().setFromAxisAngle(up,walk.heading))<.005,'walking heading')
      return
    }
    if(variant==='stale'){
      actor.body=await actor.bindings.bindBody(body.id,body.generation+1,actor.model,37,new AbortController().signal)
      check(body.released&&!supplyPhysics(token,{...source,time:t}),'stale')
      actor.pose(walk,floor)
      check(actor.group.position.x===walk.x,'replacement')
      return
    }
    if(variant==='invalid'){
      const bad=moved(t,new M().makeTranslation(1,0,0))
      bad.world.FootR=[...bad.world.FootR.slice(0,15),NaN]
      check(!supplyPhysics(token,bad)&&body.controlled,'invalid')
    }else if(t<=1.31){
      angleNow=angle(t-.01)*(variant==='down'?-1:1)
      const frame=moved(t,motion(angleNow))
      check(supplyPhysics(token,frame),'physical sample '+t)
      gap=Infinity
      for(const p of skinPoints())gap=Math.min(gap,p.y-floor(p.x,p.z))
      check(Math.abs(gap)<.001,'skin gap '+gap+' at '+t)
      if(scenario===9&&t===1.11)check(!returnBody(token,candidate(t,false)),'blocked')
      if(t===1.31)check(returnBody(token,candidate(t,true)),'approval')
    }
    if(t>=1.31&&!reimpact){
      weight=recover(token,t)
      check(weight!==undefined,'missing recovery')
      if(weight!==1){
        gap=Infinity
        for(const p of skinPoints())gap=Math.min(gap,p.y-floor(p.x,p.z))
        check(Math.abs(gap)<.001,'recovery clearance '+gap)
      }
      if(variant==='impact'&&t===1.46){
        const old=token
        token={id:'again'}
        const second=requestPhysics(body,token,t)!
        reimpact=Math.hypot(...second.velocity.Actor.angular)
        check(reimpact>0&&acceptPhysics(token,second),'reimpact velocity')
        check(recover(old,1.61)===undefined,'obsolete completion')
      }
    }
    if(body.controlled){
      const before=sampleBody(body,t)
      actor.pose(walk,floor)
      const after=sampleBody(body,t)
      for(const n of Object.keys(before))check(before[n].equals(after[n]),'competing gait')
      check(!actor.feet.events.length,'competing plant')
    }
  }
  function read(){
    return {events:[...events],velocity,spin,weight,angle:angleNow,gap,retry,returned,reimpact,controlled:!!h().controlled}
  }
  return {reset,step,read,dispose:()=>{off();shutdownPhysics(token,()=>{})}}
}

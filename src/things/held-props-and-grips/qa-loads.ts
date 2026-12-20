// Loopback staging for load and impact checks. All graph mutations and owner callbacks
// here belong to the fixture. Use the actual bodies, layers and collision pass.
import {Encounters} from '../../encounters.ts'
import {Life} from '../../life.ts'
import {Walker} from '../../physics.ts'
import {terrain,space} from './impact.ts'
import {BufferAttribute,BufferGeometry,Group,Line,LineBasicMaterial,Matrix4 as M,Mesh,MeshStandardMaterial,
  Object3D,Quaternion as Q,SkinnedMesh,Vector3 as V} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {createInventory,itemId,profiles,type Batch,type Definition,type Inventory,type Place,type Request} from '../inventory-and-ownership/index.ts'
import {sampleBody,type Side} from '../character-animation/rig.ts'
import {masks,owns,playLayer,resetLayers,smoothWeight} from '../character-animation/layers.ts'
import {basis,blend,defaults,frame,hatHeight,point,rotation,sign,transport,type Point} from './profiles.ts'
import {families,opposite,usePose,webbing} from './families.ts'
import type {Event,Grips,GripRequest,Sweep} from './index.ts'

export type Case={track:'impact'|'walk2'|'run'|'roll'|'payload'|'offer'|'limits'|'lost',side:Side,kind:string,
  variant?:string,steady?:Side[],fault?:string}
const actor='player',source='grip-qa',token='load',minute=780
const slot=(s:Side)=>s==='R'?'right':'left'
const data:Record<string,[string,Point]>={
  umbrella:['Umbrella',[550,40,40]],folded:['Folded',[550,76,76]],lead:['Lead',[1000,30,30]],
  stroller:['Stroller',[480,1050,695]],tray:['Tray',[410,280,18]],grocery:['Gather',[300,300,175]],
  hockey:['Short',[480,300,175]],shovel:['Shovel',[1100,224,30]],closed:['Closed',[250,190,70]],
  open:['Open',[250,190,70]],coffee:['Cup',[90,90,140]]
}
function fixture(name:string,variant:string,side:Side){
  const key=name==='books'||variant==='folded'?variant:name
  const [model,size]=data[key]??['',undefined]
  const def:Definition=profiles[name]??{kind:name,mass:name==='coffee'?350:1000,size:size!,
    hands:['shovel','tray'].includes(name)||variant==='spread'?2:1}
  if(variant==='sling'||variant==='wheels')return {model:variant==='sling'?'Sling'+side:'Wheels',
    def:{...def,size:[850,270,240] as Point,socket:'shoulder'}}
  if(variant==='spread')return {model:name==='hockey'?'Hockey':'Grocery',
    def:name==='hockey'?{...def,size:[850,300,175] as Point}:def}
  if(variant==='closed')return {model,def:{...def,hands:1 as const}}
  return {model,def}
}

// Suppress the exact triangles isolated by loads.py, including the non-slot-5
// trim. Never mutate shared geometry or the original skin's vertex ordering.
function separatePack(avatar:Object3D,kit:Object3D,restore:(()=>void)[]){
  const keys=new Set<string>()
  const key=(a:BufferAttribute,i:number)=>[a.getX(i),a.getY(i),a.getZ(i)].map(n=>Math.round(n*1e6)).join(',')
  for(const name of ['Shell','WebL','WebR']){
    const a=(kit.getObjectByName(name) as Mesh).geometry.getAttribute('position') as BufferAttribute
    for(let i=0;i<a.count;i++)keys.add(key(a,i))
  }
  let removed=0
  avatar.traverse(obj=>{
    if(!(obj instanceof SkinnedMesh))return
    const original=obj.geometry,a=original.attributes.position,ix=original.index
    if(!ix)return
    const kept:number[]=[]
    for(let i=0;i<ix.count;i+=3){
      const tri=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)]
      if(tri.every(j=>keys.has(key(a,j))))removed++
      else kept.push(...tri)
    }
    if(kept.length===ix.count)return
    const copy=original.clone()
    obj.geometry=copy.setIndex(kept)
    restore.push(()=>{obj.geometry=original;copy.dispose()})
  })
  const count=['Shell','WebL','WebR'].reduce((n,name)=>n+(kit.getObjectByName(name) as Mesh).geometry.index!.count/3,0)
  if(removed!==count)throw Error('Pack triangles '+removed+' / '+count)
  return removed
}
export function limits(){
  return [[5000,600,0],[5001,600,0],[5000,601,0],[20000,1200,0],[20001,1200,0],
    [20000,1201,0],[20000,1200,600],[19400,1200,600]].map(([mass,length,worn])=>{
    const inventory=createInventory(),id=itemId(source,'load')
    const units:Batch['units']=[{key:'load',owner:actor,def:{kind:'load',size:[length,100,100],mass},
      place:{anchor:'desk',offsite:true}}]
    if(worn)units.push({key:'pack',owner:actor,def:profiles.pack,place:{actor,slot:'back'}})
    inventory.register(source,1,{units})
    const q:Request={actor,producer:source,serial:1,minute,expected:{},changes:[{kind:'hold',id}]}
    const plan=inventory.preview(q)
    if(plan.status==='valid'&&inventory.commit({...q,expected:plan.expected}).status!=='committed')throw Error('limits')
    const u=inventory.get(id)!
    return {mass,length,worn,reason:plan.reason,hands:u.grip,place:'slot' in u.place?u.place.slot:undefined}
  })
}
export function shared(ctx:Context,setup:Case,kit:Object3D,group:Group,draw:(m:M)=>void,
    inventory:Inventory,service:Grips,sweep:Sweep,pose:(t:number,walk:boolean,run:boolean)=>void,
    restore:(()=>void)[],events:Event[]){
  const {avatar,player:p,scene}=ctx,h=avatar.body!
  const {kind,variant='default',side,track,fault}=setup,unit=itemId(source,kind)
  // A private issuer and Life clock. No QA setup replaces the live graph.
  const impact=track==='impact',drink=impact&&kind==='coffee'&&!!fault
  const hitTime=fault==='before'?1.48:fault==='after'?1.50:fault==='mouth'?.70:.5
  const combat=new Encounters(),clock=drink?new Life():undefined,walker=drink?new Walker():undefined
  const surface=terrain(ctx)
  let dropped=false
  const offer=track==='offer',run=track==='run',walk=run||track==='walk2',empty=kind==='empty'
  const partner=offer?ctx.people.selected.find(r=>r.id===100064)!.actor!.person:undefined
  const donor='resident-100064',from='offer'
  const profile=[...defaults,...families].find(x=>x.kind===kind&&x.variant===variant)
  const control=profile?.attachment==='control',pack=kind==='pack'
  const frameAt=(o:Object3D,m:M)=>{o.position.copy(point(m));o.quaternion.copy(rotation(m));o.updateMatrixWorld(true)}
  const {right,forward}=basis(h)
  const root=avatar.group.position.clone(),q=new Q().setFromAxisAngle(new V(0,1,0),p.heading)
  const support=variant==='wheels'?
    frame(root.clone().addScaledVector(right,sign(side)*.36).addScaledVector(forward,-.05).add(new V(0,1.10,0)),q):
    frame(root.clone().addScaledVector(forward,.32).add(new V(0,1.05,0)),q)
  const ring=root.clone().addScaledVector(forward,.70).addScaledVector(right,.38*sign(side));ring.y+=.58
  let fixed=support,goal=new M(),world=new M(),removed=0,draws=0,reason='',cancelled=false,cord:V[]=[],taut=false
  let partnerRoot:V|undefined,recovery:GripRequest|undefined
  const strapsBySide=new Map<Side,Object3D>()
  const straps:Record<string,{loose:boolean,frame:number[]}>={}
  const waves:{time:number,side:Side,ok:boolean}[]=[],changes:{time:number,reason:string,gross:number}[]=[]
  const snapshots:ReturnType<typeof snapshot>[]=[]
  function person(t:number){
    if(!partner)return
    partner.pose({x:46.57,y:5.54235,z:42.16,heading:2.2,elapsed:t,phase:0,
      grounded:true,land:0,vy:0,moving:0,running:0},(x,z)=>ctx.physics.height(x,z),true,'talk')
    sampleBody(partner.body!,t)
  }
  function mount(m:M){
    world=m.clone();draw(m)
    if(pack)group.position.sub(new V(0,1.271,0).applyQuaternion(rotation(m)))
    group.updateMatrixWorld(true)
  }
  function labelFailure(res:{ok:boolean,reason?:string}){if(!res.ok)reason=res.reason!}
  function wave(t:number,s:Side){
    const result=playLayer(h,{token:'wave'+s,kind:'gesture',mask:masks[s],start:t,rate:1,
      envelope:age=>Math.sin(Math.PI*age/.2),clip:{duration:.2,sample:age=>({
        ['Arm'+s]:new Q().setFromAxisAngle(new V(1,0,0),1.06),
        ['Fore'+s]:new Q().setFromAxisAngle(new V(1,0,0),1.35),
        ['Hand'+s]:new Q().setFromAxisAngle(new V(0,0,1),sign(s)*.35*Math.sin(10*Math.PI*age))})}})
    waves.push({time:t,side:s,ok:result.accepted})
  }
  async function begin(){
    if(empty)return
    if(!profile)throw Error(kind+'/'+variant)
    const {model,def}=fixture(kind,variant,side)
    const obj=kind==='phone'?ctx.city.devices.mobile:kind==='satchel'?ctx.city.satchels.model:
      kit.getObjectByName(pack?'Shell':kind==='books'&&variant==='default'?'Books':model)
    if(!obj)throw Error('missing '+kind+'/'+model)
    const visual=obj.clone()
    visual.visible=true
    if(kind==='phone'){visual.rotation.x=Math.PI/2;visual.position.z=-.00625}
    group.add(visual);scene.add(group)
    const mat=new MeshStandardMaterial({vertexColors:true,roughness:.78})
    restore.push(()=>mat.dispose())
    if(!['phone','satchel','coffee'].includes(kind))visual.traverse(m=>{
      if(m instanceof Mesh){m.material=mat;m.castShadow=m.receiveShadow=true}
    })
    const place:Place=control?{anchor:'fixture',offsite:true}:['back','shoulder'].includes(profile.attachment)?{actor,slot:profile.attachment}:
      {actor:offer?donor:actor,slot:offer?'left':slot(side)}
    const units:Batch['units']=[{key:kind,def,place,owner:offer?donor:actor}]
    if(impact&&pack)units.push({key:'inside',owner:actor,def:profiles.phone,place:{parent:unit,slot:'main'}})
    if(clock&&walker){
      units[0].def={...def,portions:3}
      clock.product='coffee';clock.portions=3;clock.motion='eat';clock.started=0
      walker.teleport(p.x,p.y,p.z,p.heading)
      clock.finishPortion=()=>service.regrip(token,walker.elapsed,{transaction:{
        actor,producer:source,minute,serial:inventory.serial(source),expected:{},
        changes:[{id:unit,kind:'update',def:{...def,portions:2}}]}}).ok
    }
    if(track==='payload'){
      units.push({key:'fill',def:{kind:'fill',mass:4600,size:[100,100,100]},owner:actor,place:{parent:unit,slot:'main'}},
        {key:'gram',def:{kind:'gram',mass:1,size:[1,1,1]},owner:actor,place:{anchor:'desk',offsite:true}})
    }
    inventory.register(source,1,{units})
    await service.ready(unit,1,variant);ctx.signal.throwIfAborted()
    const request:GripRequest={actor,body:h,token,owner:source,unit,generation:h.generation,level:'0',
      mode:control?'control':['back','shoulder'].includes(profile.attachment)?'worn':'held',partRevision:1,revision:0,profileRevision:1,
      stance:run?'run':'walk',time:0,variant,side,steady:setup.steady,allowed:()=>true,sweep,
      support:control?'fixture':'belt',project:mount}
    if(profile.release==='control')request.pose=support
    if(kind==='lead'){
      const line=new Line(new BufferGeometry().setFromPoints(Array.from({length:13},()=>new V())),
        new LineBasicMaterial({color:0x17484b}))
      line.frustumCulled=false;scene.add(line)
      restore.push(()=>{line.removeFromParent();line.geometry.dispose();line.material.dispose()})
      request.releaseHandle=place=>{
        const q:Request={actor,producer:source,minute,serial:inventory.serial(source),expected:{},
          changes:[{id:unit,kind:'drop',place}]}
        const preview=inventory.preview(q)
        return preview.status==='valid'&&inventory.commit({...q,expected:preview.expected}).status==='committed'
      }
      request.ring=()=>ring
      request.line=(path,tension)=>{cord=path;taut=tension;line.geometry.setFromPoints(path)}
    }
    if(pack){
      removed=separatePack(avatar.model,kit,restore)
      for(const s of ['L','R'] as const){
        const web=kit.getObjectByName('Web'+s)!.clone() as Mesh
        web.material=mat
        if(variant==='haul'){
          web.position.set(-sign(s)*.04,.15,.19)
          web.scale.set(1,.86,.35)
          group.add(web)
        }else scene.add(web)
        strapsBySide.set(s,web)
        restore.push(()=>web.removeFromParent())
      }
      request.strap=(s,m,loose)=>{
        straps[s]={loose,frame:m.toArray()}
        if(loose){
          // Hang the unused loop against the outside face, ends at its yoke.
          m.multiply(new M().makeTranslation(-sign(s)*.045,-.018,.207))
            .multiply(new M().makeScale(1,.86,.35))
        }
        const web=strapsBySide.get(s)!
        web.matrixAutoUpdate=false;web.matrix.copy(m).multiply(new M().makeTranslation(0,-1.271,0))
        web.matrixWorldNeedsUpdate=true
      }
    }
    if(track==='roll'){
      const layer=playLayer(h,{token:'lean',kind:'gesture',mask:{Chest:1},start:0,rate:1,
        clip:{duration:1,sample:t=>({Chest:new Q().setFromAxisAngle(new V(0,0,1),
          .12*(1-smoothWeight(t/.1)-smoothWeight((t-.1)/.5)))})}})
      if(!layer.accepted)throw Error('roll conflict')
    }
    if(partner){
      partner.group.visible=true
      const other=partner.body!
      resetLayers(other);other.history.length=0
      restore.push(()=>{resetLayers(other);other.history.length=0})
      person(0);partnerRoot=partner.group.position.clone()
      const at=h.bones.ArmR.getWorldPosition(new V()).lerp(other.bones.ArmL.getWorldPosition(new V()),.5)
      at.y-=.10
      fixed=frame(at.sub(new V(0,.3465,0)),q)
      goal=transport(h,defaults[2],'R')
      mount(fixed)
      const give:GripRequest={...request,body:other,actor:donor,generation:other.generation,side:'L',token:from,
        variant:'outer',pose:fixed,project:undefined}
      const take:GripRequest={...request,variant:'inner',mode:'reach',pose:fixed,marker:.18,lens:()=>ctx.camera.position.clone(),
        transaction:()=>({actor,producer:source,serial:inventory.serial(source),expected:{},minute,
          changes:[{id:unit,kind:'move',holder:donor,place:{actor,slot:'right'}}]})}
      recovery={...give,token:'recover',time:.17,project:mount}
      labelFailure(service.pair(give,take))
    }else labelFailure(service.begin(request))
  }
  function payload(t:number){
    const add=t<.6
    const transaction:Request={actor,producer:source,serial:inventory.serial(source),minute,expected:{},
      changes:[{kind:'move',id:itemId(source,'gram'),place:add?{parent:unit,slot:'main'}:{anchor:'desk',offsite:true}}]}
    const result=service.regrip(token,t,t>.7?{}:{transaction})
    changes.push({time:t,reason:result.ok?'ok':result.reason,gross:inventory.get(unit)!.gross})
  }
  function step(t:number){
    if(walk&&!empty){
      if(t===.5)wave(t,side)
      if(t===.8)wave(t,opposite(side))
    }
    if(track==='payload'){
      if(t===.1&&fault==='busy')wave(t,opposite(side))
      if([.2,.4,.6,.8].includes(t)&&(t!==.4||fault==='busy'))payload(t)
    }
    if(track==='roll'&&t===.7)labelFailure(service.regrip(token,t,{steady:[]}))
    if(offer&&fault==='refuse'&&t===.17){
      service.cancel(from,'refuse',t)
      cancelled=true
      labelFailure(service.begin(recovery!))
    }
    if(offer&&fault==='cancel'&&t===.19)service.interrupt(t)
    if(cancelled&&!reason){
      const donorGoal=transport(partner!.body!,families.find(p=>p.variant==='outer')!,'L')
      labelFailure(service.targets('recover',{time:t,partRevision:1,pose:blend(fixed,donorGoal,(t-.17)/.25)}))
    }
    if(!empty&&!cancelled&&!reason&&!dropped){
      const base={time:t,partRevision:1}
      if(offer){
        const sample={...base,weight:smoothWeight(t/.18),pose:t<=.18?fixed:blend(fixed,goal,(t-.18)/.24)}
        if(t<=.18)labelFailure(service.targets(from,sample))
        labelFailure(service.targets(token,sample))
      }else if(drink&&profile&&t>=.08&&t<=1.462){
        const use={kind:'mouth' as const}
        if(t>=.57&&t<=.994)labelFailure(service.targets(token,{...base,use}))
        else{
          const raised=t<.57?(t-.08)/.49:(1.462-t)/.468
          const pose=blend(transport(h,profile,side),usePose(h,profile,side,use)!,raised)
          labelFailure(service.targets(token,{...base,pose}))
        }
      }else if(profile?.release==='control'){
        fixed=support.clone()
        if(track==='lost'&&t>=.2)fixed.elements[12]+=2
        labelFailure(service.targets(token,{...base,pose:fixed}))
      }else labelFailure(service.targets(token,base))
    }
    pose(t,walk,run)
    person(t)
    service.finish(t)
    if(!empty&&!reason&&!cancelled&&t===(offer?.18:0))labelFailure(service.confirm(token,offer?'offer':'carry'))
    if(cancelled&&t===.17&&!reason)labelFailure(service.confirm('recover','recover'))
    if(offer&&fault==='accept'&&t===.42)labelFailure(service.confirm(token,'lifted'))
    if(impact){
      if(clock&&walker&&!dropped){
        if(t===.57)labelFailure(service.confirm(token,'mouth'))
        walker.elapsed=t
        clock.step(0,walker,{forward:0,right:0,jump:false,run:false},ctx.city.cam,ctx.physics)
      }
      if(t===hitTime){
        if(fault==='refused')combat.hurt=t-.1
        if(combat.damage(t)){
          const sample={...space(ctx),minute,time:t}
          labelFailure(service.hit(actor,'strike',sample))
          if(service.hit(actor,'strike',sample).ok)throw Error('duplicate impact')
          dropped=true
          if(clock){clock.motion=undefined;clock.finishPortion=undefined}
          if(pack)for(const s of ['L','R'] as const){
            const web=strapsBySide.get(s)
            if(web?.parent===scene){
              scene.remove(web);group.add(web)
              web.matrix.makeTranslation(s==='L'?.04:-.04,.15,.19).scale(new V(1,.86,.35))
            }
          }
        }
      }
      if(dropped)service.fall(t===hitTime?0:t-(snapshots.at(-1)?.time??t),t,minute,surface)
    }
    draws=group.parent===scene&&group.visible?1:0
    snapshots.push(snapshot(t))
  }
  function snapshot(time:number){
    const u=inventory.get(unit),read=service.read(unit),hands=service.inspect(actor)
    const pose=world.toArray(),matrix=webbing(h)
    const at=read?.patches.map(p=>new V(...p.point).applyMatrix4(pack?matrix:world))??[]
    const supportError=profile?.release==='control'?Math.max(...pose.map((v,i)=>Math.abs(v-fixed.elements[i]))):0
    return {time,reason,draws,pose,read,hands,...impact?{flight:service.flight(unit),place:u?.place,portions:u?.def.portions,
      remaining:clock?.portions,inside:inventory.contents(unit).map(v=>v.id)}:{},slot:u&&'slot' in u.place?u.place.slot:'fixture',revision:u?.revision,
      holder:u?.holder,grip:u?.grip,gross:u?.gross,owner:u?.owner,history:inventory.history(unit).length,
      partner:partner?service.inspect(donor):undefined,partnerDrift:partnerRoot?.distanceTo(partner!.group.position),
      root:avatar.group.position.toArray(),drift:root.distanceTo(avatar.group.position),belt:(run?3.79:1.62/1.1)*time,
      busy:[owns(h,'HandL'),owns(h,'HandR')],separation:at.length===2?at[0].distanceTo(at[1]):undefined,
      clearance:profile?.clearance?point(world).y+profile.clearance-hatHeight(h):undefined,
      cord:cord.map(v=>v.toArray()),ring:ring.toArray(),taut,supportError,removed,straps:structuredClone(straps),
      chest:matrix.toArray(),relative:matrix.clone().invert().multiply(world).toArray(),
      waves:waves.slice(),changes:changes.slice(),events:events.length,subscribers:h.listeners.size}
  }
  let tick=-1
  function advanceTo(end:number){
    const previous=()=>snapshots.at(-1)?.time??-1
    if(end<previous()||!Number.isFinite(end))throw Error('reset before rewind')
    const markers=offer?[.17,.18,.19,.42]:drink?[.08,.57,.994,1.462,1.48,hitTime].sort((a,b)=>a-b):impact?[hitTime]:[]
    function sample(t:number){
      for(const boundary of markers)if(boundary>previous()&&boundary<t)step(boundary)
      step(t)
    }
    while((tick+1)/60<=end+1e-10)sample(++tick/60)
    if(previous()+1e-10<end)sample(end)
    return snapshots.at(-1)!
  }
  return {begin,advanceTo,trace:()=>({samples:snapshots,events})}
}

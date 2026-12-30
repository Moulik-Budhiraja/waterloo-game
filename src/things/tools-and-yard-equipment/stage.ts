import * as T from 'three'
import {Person} from '../../people.ts'
import {fitContact} from '../character-animation/hands.ts'
import {loss} from '../damage-model/parts.ts'
import type {DamageModel} from '../damage-model/model.ts'
import type {prepare} from './index.ts'
import {Work,rolling,type Facts,type State} from './work.ts'
import {station} from './custody.ts'

type Ticket=Awaited<ReturnType<typeof prepare>>
export type Trial=Facts&{storage?:boolean,connected?:boolean,model:string,cp?:number}
export function workingStage(ticket:Ticket,scene:T.Scene,props:T.Group,avatar:Person,options:Trial,damage:DamageModel,keys:Record<string,string>,unit:string){
  const {mesh,d}=ticket,m=options.model,stock=station(options.parcel),actor=new Person(avatar.model)
  actor.identify('equipment','P')
  if(!actor.body)throw Error('Student rig could not be bound')
  const grip=keys.grip??keys.left??keys.steering??keys.body,producer='equipment-stage'
  const unbind=damage.bindOwner(producer)
  const cp=()=>damage.readPart(grip)!.cp
  function accepted(result:ReturnType<DamageModel['applyBatch']>){
    if(result.status!=='accepted')throw Error('DamageModel refused '+result.reason)
  }
  function condition(value:number){
    const q=()=>({target:grip,revision:damage.readPart(grip)!.revision,producer,actor:'P',serial:damage.next(producer),incident:'fit-'+damage.next(producer)})
    if(value===cp())return
    if(value===100){
      const job='replace-'+damage.next(producer)
      const repair=()=>({...q(),incident:job,authorizedBy:unit,job,receipt:'service-'+damage.next(producer)})
      accepted(damage.beginRepair(repair()));accepted(damage.advanceRepair({...repair(),phase:'working'}))
      accepted(damage.finishRepair({...repair(),amount:100,replacement:true,clear:true}))
    }else if(Number.isInteger(value)&&value>=0&&value<cp()){
      const profile=damage.readPart(grip)!.profile
      while(cp()>value){
        let dose=200
        while(dose>0&&loss(profile,dose)>cp()-value)dose--
        if(!loss(profile,dose))throw Error('Unrepresentable CP for '+profile)
        const request=q()
        accepted(damage.applyBatch([{...request,zone:'torso',event:'damage-'+request.serial,point:[0,1,0],normal:[1,0,0],time:damage.now,cause:'explicit',dose}]))
      }
    }
    if(cp()!==value)throw Error('Unexpected grip CP '+cp()+' expected '+value)
  }
  if(options.cp!==undefined)condition(options.cp)
  const facts:Facts={...options,ready:()=>cp()>0,commit:stock.commit}
  let work=new Work(m,facts),dirty=false,generation=1,save:{inventory:ReturnType<typeof stock.save>,state:State}|undefined
  facts.changed=()=>{dirty=true}
  if(options.connected)work.state.joint=1
  scene.add(actor.group,props)
  const part=(key:string)=>props.getObjectByName(key) as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
  for(const child of props.children)child.visible=false
  function propAt(k:string,x:number,y:number,z:number){const a=part(k);a.position.set(x,y,z);a.visible=true;return a}
  const ground=['rake','spade','shovel'].includes(m),deck=m==='push'||m==='rider'
  const field=deck?'grass':m==='shovel'?'snowbank':m==='rake'?'leaves':'soil',sample=part(field)
  const cells=new T.InstancedMesh(sample.geometry,sample.material.clone(),deck?48*64:100)
  cells.material.side=T.DoubleSide;cells.visible=deck||ground;scene.add(cells)
  const wet=part('wet');wet.material=wet.material.clone()
  const rack=scene.getObjectByName('deep'),tub=scene.getObjectByName('tub'),pane=scene.getObjectByName('pane')!
  let errors:number[]=[],angles:number[]=[],fitted=false,lastPose=''
  const contacts:{time:number,verb:string,errors:number[],angles:number[],fitted:boolean}[]=[]
  facts.contactFit=verb=>{
    draw(verb)
    contacts.push({time:work.time,verb,errors,angles,fitted})
    return fitted
  }
  function draw(contact?:string){
    const {state:s}=work,p=s.pose,st=stock.read(),seat=m==='rider',bar=m==='barrow'
    const roll=rolling.includes(m),stroke=work.stroke,phase=m==='ladder'||m==='snow'?s.joint:bar?work.tip:m==='chainsaw'?1:stroke
    const key=[phase,p.travel,work.samples].join(':')
    if(lastPose!==key){ticket.pose(phase,-p.travel/(seat?.23:.1)||work.samples*.9);lastPose=key}
    const z0=seat?-.35:m==='push'?-1.29:bar?-.95:m==='snow'?-1.25:-.6
    let crouch=ground?.6:0,lean=ground?.76:seat?.12:.28,stance=0
    mesh.position.set(p.x,0,z0+p.z);mesh.rotation.set(0,-p.yaw,0)
    let targets=d.asset.sockets.filter(a=>a.id.startsWith('palm')).map(a=>new T.Vector3(...a.center))
    pane.visible=!!facts.glass;pane.position.set(0,.25,-.3)
    if(options.storage&&rack&&tub){
      const low=contact==='place'||contact==='take'||contact==='drill',carry=st.grip&&!low
      rack.position.z=-1.08;tub.position.set(0,st.stored?.08:carry?.8:0,st.stored?-1.08:carry?-.4:-.55)
      mesh.position.copy(tub.position);mesh.position.y+=.015
      if(st.drill)mesh.position.set(.035,.91,-.43)
      mesh.rotation.y=-Math.PI/2
      if(!st.drill&&contact!=='take'&&contact!=='drill'){
        targets=st.grip||contact==='tub'?[-.265,.265].map(x=>new T.Vector3(x,.24,0).applyAxisAngle(new T.Vector3(0,1,0),Math.PI/2)):[]
      }else targets.reverse()
      if(contact==='tub'||low){crouch=1.18;lean=1.12;stance=contact==='tub'?-.38:0}
    }else if(deck||ground){
      let count=0
      const matrix=new T.Matrix4(),n=deck?24:m==='spade'?2:5,rows=deck?64:m==='spade'?5:10
      for(let i=-n;i<n;i++)for(let j=deck?-48:-rows;j<(deck?16:0);j++){
        const height=deck?(s.cells[i+','+j]??90)/90:1
        const offset=ground&&s.results?(m==='rake'?.5:-.5):0
        cells.setMatrixAt(count++,matrix.makeScale(1,height,1).setPosition((i+.5)/20,0,z0+(j+.5)/20+offset))
      }
      cells.count=count;cells.instanceMatrix.needsUpdate=true;cells.computeBoundingSphere()
      if(ground){
        mesh.rotation.x=.32;mesh.position.z=-.72+.12*stroke;mesh.position.y=.055*(1-stroke)
        const shaft=d.asset.parts.find(a=>a.id==='body')!.shapes[0]
        for(const v of targets)v.z=shaft.center[2]
      }
    }else if(bar){
      const angle=-work.tip*Math.PI/4
      const parcel=propAt('parcel',0,.38,z0-.08)
      if(!s.loaded)parcel.position.set(-.8,0,s.results||s.revision?-1.65:-.75)
      else{parcel.position.sub(new T.Vector3(0,.154,z0-.536)).applyAxisAngle(new T.Vector3(1,0,0),angle).add(new T.Vector3(0,.154,z0-.536))}
      parcel.rotation.x=s.loaded?angle:0
    }else if(m==='hose'){
      propAt('bed',0,0,-1.5);wet.position.set(0,.04,-1.5);wet.visible=s.results>0;wet.material.color.set(0x986b49).lerp(new T.Color(0x352318),s.results/10)
      mesh.position.set(0,.78,-.38)
    }else if(!roll&&m!=='ladder'){
      const saw=m==='chainsaw'||m==='saw',x=m==='drill'?.02:saw?.27:.14
      mesh.position.set(x,1,-.6);const depth=d.data.size[1]/1000
      if(m==='drill'||m==='saw'){
        mesh.rotation.y=-Math.PI/2;mesh.position.z+=d.data.size[0]/2000;mesh.position.y-=m==='drill'?.178:.04
        if(m==='drill'){targets.reverse();lean=.54}
      }else if(m==='chainsaw'){
        mesh.position.z+=.39;mesh.position.y-=.093;targets.reverse();lean=.45
      }else if(m==='hammer'){
        crouch=.53;lean=.68
        mesh.rotation.y=-Math.PI/2;mesh.rotation.z=.12+.36*stroke
        const face=new T.Vector3(-.0675,.302,0).applyEuler(mesh.rotation)
        mesh.position.sub(face);mesh.position.z+=.15*(1-stroke)
      }else {mesh.rotation.x=-Math.PI/2+.48*(1-stroke);mesh.position.z+=depth}
      const board=propAt('workpiece',x,.89,saw?-.64:-.71);board.position.x+=facts.miss?.4:0
      const fastener=propAt('fastener',board.position.x,1,-.665);fastener.rotation.x=Math.PI/2
      fastener.position.z-=s.results?.062:0
      if(saw){board.rotation.z=s.results?.46:0;fastener.visible=false}
    }
    if(facts.obstacles?.length){const b=facts.obstacles[0];propAt('wall',b.x,0,z0+b.z)}
    if(m==='ladder'||m==='snow'||bar){
      if(work.busy||contact){
        crouch=.74;lean=.8
        if(m==='ladder')for(const v of targets){v.y*=1-.051*phase;v.z+=.28*phase*(1-.66/1.18)}
        if(m==='snow'){
          for(const v of targets){v.y+=.18*phase;v.z+=1.081*phase}
          // Work from beside the folded bar, following it to the operator position.
          stance=-1.02*(1-phase);crouch*=1-phase;lean-=.55*phase
        }
        if(bar){
          const pivot=new T.Vector3(0,.154,-.536)
          for(const v of targets)v.sub(pivot).applyAxisAngle(new T.Vector3(1,0,0),-phase*Math.PI/4).add(pivot)
          crouch*=1-phase;lean-=.36*phase;stance=-.34*phase
        }
      }else targets=[]
    }
    const offset=roll?-z0:0
    actor.pose({x:p.x-offset*Math.sin(p.yaw),z:z0+p.z+offset*Math.cos(p.yaw)+(roll?0:-z0)+stance,y:0,heading:-p.yaw,moving:work.drive?.56:0,phase:p.travel*6,elapsed:work.time/1000,grounded:true,running:0,land:0,vy:0},()=>0)
    if(seat){
      actor.group.position.y+=.72-actor.bones.Hips.getWorldPosition(new T.Vector3()).y
      for(const side of ['L','R']){actor.bones['Thigh'+side].rotation.x=1.42;actor.bones['Shin'+side].rotation.x=-1.36}
    }
    if(crouch){
      const ankle=actor.bones.FootL,level=ankle.getWorldPosition(new T.Vector3()).y
      for(const side of ['L','R']){
        actor.bones['Thigh'+side].rotation.x=crouch;actor.bones['Shin'+side].rotation.x=-2*crouch
        actor.bones['Foot'+side].rotation.x=crouch
      }
      actor.group.position.y+=level-ankle.getWorldPosition(new T.Vector3()).y
    }
    actor.bones.Spine.rotation.x-=lean
    if(d.data.hands===1)targets=targets.slice(0,1)
    angles=[];fitted=targets.length===d.data.hands
    errors=targets.map((local,i)=>{
      const side=targets.length===1||i===1?'R':'L'
      const target=mesh.localToWorld(local),shoulder=actor.bones['Arm'+side].getWorldPosition(new T.Vector3())
      const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),target.clone().sub(shoulder).normalize())
      const frame=new T.Matrix4().makeRotationFromQuaternion(q).setPosition(target)
      const result=fitContact(actor.body!,{side,socket:'palm',level:'floor',object:unit,part:grip,revision:damage.readPart(grip)!.revision,
        frame,sweep:()=>facts.glass?0:undefined})
      fitted&&=result.status==='fit';angles.push(result.angle??Infinity)
      return result.position??Infinity
    })
  }
  function input(t:number,action:string,value=1){
    work.advance(t,()=>{
      if(action==='W'||action==='S'){work.drive=action==='S'?-value:value;dirty=true;return}
      if(action==='D'||action==='A'){work.steer=action==='A'?-value:value;return}
      if(action==='cancel'){work.cancel('interrupt');return}
      if(action==='up'){work.release();return}
      if(action==='revoke'){stock.revoke();return}
      if(action==='replay'){stock.replay();return}
      if(work.busy)return
      const verb=action==='primary'&&m==='barrow'?(work.state.loaded?'empty':'load'):action
      if(['tub','place','drill','take','load','empty'].includes(verb)&&!stock.reserve(verb))return
      draw();work.begin(verb)
    })
  }
  function inspect(){draw();return {time:work.time,state:work.state,events:work.events,stock:stock.read(),power:work.power,busy:work.busy,cp:cp(),errors,angles,fitted,contacts,
    samples:work.samples,tip:work.tip,rungs:m==='ladder'&&work.state.joint===1&&!work.busy?4:0,dirty,generation}}
  return {inspect,input,advance:(t:number)=>work.advance(t),fault(t:number,patch:Trial){work.advance(t,()=>{if(patch.cp!==undefined)condition(patch.cp);Object.assign(facts,patch)})},
    checkpoint(ok=true){if(ok){save=structuredClone({inventory:stock.save(),state:work.state});dirty=false}return !dirty},
    reload(){if(!save)throw Error('No checkpoint');generation++;stock.reload(save.inventory);work=new Work(m,facts,structuredClone(save.state));dirty=false},
    release(){unbind();actor.releaseRig();actor.material.dispose();cells.dispose();cells.material.dispose();wet.material.dispose()}}
}

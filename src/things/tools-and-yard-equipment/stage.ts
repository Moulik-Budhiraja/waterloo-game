import * as T from 'three'
import {Person} from '../../people.ts'
import {createInventory,type Request} from '../inventory-and-ownership/index.ts'
import {condition,palms,rollingClear} from './physical.ts'
import {initial,manual,work,type Edge,type Event,type Work} from './work.ts'
import {custody,stageInventory,type Faults} from './custody.ts'
import type {prepare} from './index.ts'
import type {DamageModel} from '../damage-model/model.ts'

export function play(scene:T.Scene,group:T.Group,props:T.Group,student:T.Object3D,ticket:Awaited<ReturnType<typeof prepare>>,
  damage:DamageModel,keys:Record<string,string>,storage:boolean,f:Faults){
  const {d,mesh}=ticket,model=d.asset.model
  const push=model==='push',rider=model==='rider',rolling=push||rider
  const actor=new Person(student).identify('equipment','P')
  const grip=condition(damage,keys.grip??keys.left??keys.steering??keys.body)
  const set=props.clone()
  scene.add(actor.group,set)
  const obj=(k:string)=>set.getObjectByName(k) as T.Mesh
  const events:Event[]=[]
  let inv=stageInventory(d,storage,f),state=initial(),clock:Work,dirty=false,generation=1
  let durable='',last:Request|undefined,tip=0
  const {read,preview,commit,revoke}=custody(()=>inv,model,f)
  const turf:T.InstancedMesh[]=[]
  if(rolling)for(const name of ['turf','blade0','blade1','blade2','blade3']){
    const src=obj(name)
    const tile=new T.InstancedMesh(src.geometry,src.material,60*60)
    scene.add(tile);turf.push(tile)
  }
  function grass(){
    if(!turf.length)return
    const matrix=new T.Matrix4()
    for(let i=-30;i<30;i++)for(let j=-50;j<10;j++){
      const n=(i+30)*60+j+50,x=(i+.5)*.05,z=(j+.5)*.05,h=state.cells[i+','+j]?.height??90
      for(const [k,tile] of turf.entries()){
        const height=k?(h-35)*.001:.035
        matrix.makeRotationZ(k?(n%2?.25:-.25):0).scale(new T.Vector3(1,height/.05,1))
        matrix.setPosition(x+(k?(k%2?.013:-.013):0),height/2+(k?.035:0),z+(k?(k>2?.013:-.013):0))
        tile.setMatrixAt(n,matrix)
        if(!k)tile.setColorAt(n,new T.Color(h===50?0xd6f27a:0x96c973))
      }
    }
    for(const t of turf){t.instanceMatrix.needsUpdate=true;if(t.instanceColor)t.instanceColor.needsUpdate=true}
  }
  let fits:ReturnType<typeof palms>=[]
  function draw(){
    const {phase,action,power,controlled,throttle,now}=clock.inspect()
    const {yaw,x,z,joint,results}=state
    const done=results.length>0,cut=['saw','chainsaw'].includes(model),dig=['rake','spade','shovel'].includes(model)
    const tub=group.getObjectByName('tub')!,pane=group.getObjectByName('pane')!
    for(const o of set.children)o.visible=false
    function placeProp(k:string,...p:[]|T.Vector3Tuple){
      const o=obj(k);o.visible=true
      if(p.length)o.position.set(...p)
      return o
    }
    pane.visible=!!f.glass
    if(f.glass)pane.position.set(0,.23,-.3)
    const pose=(x:number,z:number,y=0,heading=0,seat=false)=>{
      actor.pose({x,y,z,heading,moving:controlled&&throttle?.52:0,phase:now*.0053,elapsed:now*.001,
        grounded:true,running:0,land:0,vy:0},()=>0,true,seat?'seated':'walk')
      actor.bones.Spine.rotation.x-=seat?.13:.19
    }
    pose(0,0)
    mesh.rotation.set(0,0,0);mesh.position.set(0,0,0)
    let override:T.Vector3[]|undefined,contact=true
    const pair=(x:number,y:number,z:number)=>[-1,1].map(i=>new T.Vector3(i*x,y,z))
    if(storage){
      const unit=read('tub')!,hand=read(model)!.grip
      group.getObjectByName('deep')!.position.z=-1.25
      tub.position.set(0,unit.holder?.84:unit.path.length?.08:0,unit.holder?-.4:unit.path.length?-1.25:-.55)
      mesh.position.copy(tub.position);mesh.position.y+=.015
      if(hand){mesh.position.set(.08,.92,-.34);mesh.rotation.y=-Math.PI/2}
      else{
        override=pair(.27,tub.position.y+.23,tub.position.z+.13)
        if(!unit.holder){
          pose(0,tub.position.z+.50)
          actor.bones.Hips.position.y-=.45
          actor.bones.Spine.rotation.x=-.89
          if(f.aim==='drill'&&!unit.path.length){
            override=undefined
            actor.bones.Spine.rotation.x=-1.28
            actor.bones.Chest.rotation.x=-.16
          }
          for(const side of ['L','R']){
            actor.bones['Thigh'+side].rotation.x=1.08
            actor.bones['Shin'+side].rotation.x=-2.13
            actor.bones['Foot'+side].rotation.x=1.05
          }
        }
      }
    }else if(rolling){
      grass()
      mesh.position.set(x,0,z);mesh.rotation.y=-yaw
      ticket.pose(0,state.distance)
      if(controlled){
        const behind=rider?.35:1.29
        pose(x-Math.sin(yaw)*behind,z+Math.cos(yaw)*behind,rider?.189:0,-yaw,rider)
        if(rider)for(const side of ['L','R']){
          const s=side==='L'?-1:1
          actor.bones['Thigh'+side].rotation.set(1.89,-s*.46,0)
          actor.bones['Shin'+side].rotation.x=-2.37
          actor.bones['Foot'+side].rotation.x=.48
        }
      }else{pose(x+1.1,z);contact=false}
      if(f.wall!==undefined)placeProp('wall',0,.65,-f.wall-.06)
    }else if(model==='ladder'||model==='snow'){
      ticket.pose(joint)
      mesh.position.z=model==='snow'?-1.27:-.68
      if(model==='ladder'){
        override=pair(.2,.66-.034*joint,-.645+.123*joint)
        actor.bones.Spine.rotation.x=-.72
        pose(0,-.18+.13*joint)
        actor.bones.Spine.rotation.x=-.78
        actor.bones.Hips.position.y-=.18
      }else{
        override=pair(.20,.85+.18*joint,-1.44+1.081*joint)
        pose(.68,-1.44+1.081*joint,0,Math.PI/2)
        override=[new T.Vector3(.20,.85+.18*joint,-1.44+1.081*joint)]
      }
    }else if(model==='barrow'){
      const loaded=!!read('parcel')!.path.length
      tip=action==='deploy'&&(loaded&&joint<1||!loaded&&joint===0)?phase*Math.PI/4:0
      ticket.pose(0,0,tip);mesh.position.z=-1
      placeProp('stand',.74,.24,-1)
      const parcel=placeProp('parcel')
      if(loaded){
        parcel.position.set(0,.43,-1.08).sub(new T.Vector3(0,.154,-1.536)).applyAxisAngle(new T.Vector3(1,0,0),-tip).add(new T.Vector3(0,.154,-1.536))
      }else{
        const place=read('parcel')!.place
        if('xyz' in place)parcel.position.set(place.xyz[0],.57,-1)
        if(parcel.position.x<0)placeProp('stand',-.74,.24,-1)
      }
      parcel.rotation.x=loaded?-tip:0
      override=pair(.20,.60,-.35).map(v=>v.sub(new T.Vector3(0,.154,-1.536)).applyAxisAngle(new T.Vector3(1,0,0),-tip).add(new T.Vector3(0,.154,-1.536)))
      pose(0,override[0].z+.31)
      actor.bones.Spine.rotation.x=-.76+.64*phase
      actor.bones.Hips.position.y-=.19*(1-phase)
    }else if(model==='hose'){
      placeProp('tap',.4,.5,-.62);placeProp('spout',.4,.97,-.55)
      placeProp('bed',0,.015,-1.65)
      mesh.position.set(0,.88,-.37)
      if(state.wet)placeProp('wet',0,.032,-1.65)
      if(power&&(f.route??0)<=15&&f.supply!==false){
        for(let i=0;i<=50;i++){
          const drop=i?set.getObjectByName('water'+i)??obj('drop').clone():obj('drop')
          if(i&&!drop.parent){drop.name='water'+i;set.add(drop)}
          const u=i/50;drop.visible=true;drop.position.set(.19*(1-u),1.01+.19*u-1.16*u*u,-.32-1.33*u)
        }
      }
    }else{
      const miss=f.miss?.31:0
      ticket.pose(model==='chainsaw'?1:phase,power?now/30:0)
      if(dig){
        const delta=model==='rake'?.5:-.5
        placeProp('pile',0,.038,-.6+(done?delta:0))
        mesh.position.set(miss,.12*(1-phase),-.56)
        mesh.rotation.x=.24;actor.bones.Spine.rotation.x=-.53
        actor.bones.Hips.position.y-=.09
      }else{
        placeProp('bench');placeProp('leg-1');placeProp('leg1')
        if(cut){
          placeProp('wood',done?.15:0,1.04,-.65).rotation.y=done?.4:0
        }else{
          placeProp('fastener',0,done?.972:1.026,-.61)
          placeProp('head',0,done?1.001:1.055,-.61).rotation.y=done?1.2:0
        }
        const lift=.14*(1-phase)
        mesh.position.set(miss,1.055+lift,-.61)
        if(model==='drill'||model==='saw'){
          mesh.rotation.y=-Math.PI/2
          mesh.position.y-=model==='drill'?.178:.03
          mesh.position.z+=model==='drill'?.12:.06
        }else if(model==='chainsaw'){
          mesh.position.y-=.09;mesh.position.z=-.54
        }else if(model==='hammer'){
          mesh.rotation.z=Math.PI/2;mesh.rotation.y=-Math.PI/2
          mesh.position.z+=.3;mesh.position.y+=.068
        }else{
          mesh.rotation.x=-Math.PI/2
          mesh.position.z+=d.data.size[1]/1000
        }
        actor.bones.Spine.rotation.x=-.43
      }
    }
    fits=contact?palms(actor,mesh,d,override,f.glass?new T.Box3().setFromObject(pane):undefined):[]
    return fits.every(r=>r.status==='fit')
  }
  function valid(){
    return f.glass?'glass':f.away?'route':!grip.read().cp?'grip':f.blocked?'blocked':f.occupied?'occupied':undefined
  }
  const working:Record<string,string>={hammer:'face',driver:'tip',wrench:'jaw',pliers:'jaw',saw:'teeth',
    drill:'bit',chainsaw:'chain',rake:'tines',spade:'blade',shovel:'edge'}
  function target(){
    if(model==='hose')return f.aim==='tap'?'tap':f.supply!==false&&(f.route??0)<=15?'water':undefined
    if(state.results.length||!working[model])return
    const patch=['rake','spade','shovel'].includes(model)?'pile':['chainsaw','saw'].includes(model)?'wood':'head'
    if(clock.inspect().action){
      const bounds=new T.Box3().setFromObject(obj(patch),true).expandByScalar(.005)
      if(!ticket.touches(working[model],bounds))return
    }
    return manual[model]??(model==='drill'?'screw':'limb')
  }
  function start(attached:boolean){
    clock=work(model,state,{
      valid,preview,commit(q){if(!commit(q))return false;last=q;return true},
      clear:p=>!f.blocked&&rollingClear(d,p,f),
      fit:()=>draw(),
      target,
      grass:(x,z)=>Math.abs(x)<1.5&&z>=-2.5&&z<.5?90:undefined,
      apply:()=>!valid(),checkpoint:()=>{dirty=true},publish:e=>events.push(e)
    },attached)
  }
  start(rolling)
  function checkpoint(){
    if(f.deny)return false
    durable=JSON.stringify({state,inventory:inv.save(),last});dirty=false;return true
  }
  function reload(){
    if(!durable)return false
    clock.cancel('unload')
    const saved=JSON.parse(durable)
    state=saved.state;inv=createInventory(saved.inventory);last=saved.last
    generation++;start(false);dirty=false
    return true
  }
  function fault(patch:Faults){
    Object.assign(f,patch)
    if(patch.cp!==undefined)grip.set(patch.cp)
    const reason=valid()
    if(reason)clock.cancel(reason)
  }
  function inspect(){
    draw()
    return {...clock.inspect(),...state,events,tip,fits,cp:grip.read().cp,dirty,generation,
      rack:read('rack'),tub:read('tub'),tool:read(model),parcel:read('parcel'),
      rungs:model==='ladder'&&state.joint===1?[220,440,660,880]:[]}
  }
  return {inspect,fault,revoke,checkpoint,reload,replay:()=>last&&inv.commit(last).status,
    input:(ms:number,key:Edge,down:boolean)=>clock.input(ms,key,down),
    advanceTo:(ms:number)=>clock.advanceTo(ms),cancel:()=>clock.cancel('interruption'),
    release(){clock.cancel('dispose');actor.releaseRig();actor.material.dispose();for(const t of turf)t.dispose()}}
}

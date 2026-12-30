import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Quaternion} from 'three'
import {playLayer} from '../character-animation/layers.ts'
import {transfers} from './transfers.ts'
import {BoxGeometry,Group,Mesh,MeshStandardMaterial,SkinnedMesh,Vector3 as V} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import type {SmartActions} from '../smart-object-actions/index.ts'
import {createRest,planRest,type Support} from './index.ts'
import {tracks} from './tracks.ts'
import {resident} from './resident.ts'

export function court(ctx:Context,smart:SmartActions){
  const {avatar,scene,people}=ctx,site=ctx.physics.streetActivity!,bench=site.furniture.items[0]
  const fixture=new Group(),geometry=new BoxGeometry(),mat=new MeshStandardMaterial({color:0xb48a5e})
  const grass=new MeshStandardMaterial({color:0x57813b})
  const service=createRest(),events:[string,number][]=[]
  service.subscribeRest(e=>events.push([e.type,e.time]))
  const base={x:17.65,y:5.6905,z:66.7,heading:2.45,moving:0,running:0,elapsed:0,grounded:true,land:0,phase:0,vy:0}
  let person=avatar,mode='',number=1,variant=0,now=0,pressed=false,available=true,started=false
  let support:Support,trial:ReturnType<typeof resident>|undefined,release:(()=>void)|undefined
  let sample:ReturnType<typeof service.sampleRest>,state:ReturnType<ReturnType<typeof resident>['step']>|undefined
  let platform:Mesh|undefined
  let jacket:Group|undefined,walkAt:number|undefined,offset=0
  async function ready(){
    jacket=(await new GLTFLoader().loadAsync('/assets/things/sitting-leaning-lying-poses/court-jacket.glb')).scene
    jacket.traverse(o=>{if(o instanceof Mesh)o.material.color.setHex(o.name==='collar'?0xffc848:0x3483a4)})
  }
  let cast:Group|undefined,seed=37
  const lift=()=>number>=11&&number<=14&&!support.furniture?0.065:0
  const transfer=()=>number>=11&&number<=17
  const token='rest-court'
  function box(x:number,y:number,z:number,w:number,h:number,d:number){
    const m=new Mesh(geometry,mat)
    m.scale.set(w,h,d);m.position.set(x,y,z);fixture.add(m);return m
  }
  function stop(){
    if(mode==='live'&&!bench.timber)site.furniture.set(0,{timber:true})
    service.endRest(token,'dispose',now)
    release?.();release=undefined;trial?.dispose();trial=undefined
    if(person!==avatar){
      person.group.removeFromParent();person.releaseRig()
      person.model.traverse(o=>{
        if(o instanceof SkinnedMesh){
          o.skeleton.dispose()
          if(mode!=='cast')o.geometry.dispose()
        }
      })
      person.material.dispose()
      for(const m of [...person.shadow,person.footShade])m.geometry.dispose()
      person=avatar
    }
    avatar.group.visible=true
    fixture.clear();fixture.removeFromParent();platform=undefined
  }
  function releaseCast(){
    cast?.traverse(o=>{
      if(o instanceof Mesh){
        o.geometry.dispose()
        for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()
      }
    })
    cast=undefined
  }
  function start(t:number,direct=false){
    const b=person.body!
    const plan=planRest(person,support,{actor:b.id,generation:b.generation,seed:b.seed,token,profile:number,variant,busy:mode==='busy'?1:0})
    return plan.ok&&service.startRest(plan,()=>available,t,direct)
  }
  function draw(t:number,phase=''){
    if(person.body?.controlled)return false
    const east=number===8?.2*Math.min(1,Math.max(0,(t-750)/200)):0
    fixture.position.x=base.x+east
    if(trial&&t>=300&&!started)started=start(300)
    if(phase==='recovering'||phase==='exiting')service.endRest(token,phase==='recovering'?'cancel':'exit',state?.events.at(-1)?.[1]??t)
    const shift=service.travel(token,t)*.45
    if(walkAt!==undefined)offset=(t-walkAt)*.001
    const pose={...base,y:base.y+lift(),x:base.x+east+Math.sin(base.heading)*(shift-offset),z:base.z+Math.cos(base.heading)*(shift-offset),elapsed:t/1000}
    person.pose(pose,()=>base.y,true,'standing')
    if(started)sample=service.sampleRest(token,t)??sample
    if(platform)platform.visible=mode==='cast'?t<250||t>=2650:t<=550||t>=1150
    return !(mode==='miss'&&t===550)
  }
  function resetRest(n:number,v:number,m:string){
    stop();events.length=0;state=sample=undefined;mode=m;number=n;variant=v;now=0;started=pressed=false;available=m!=='occupied'
    const live=m==='live',npc=live||m.startsWith('npc')
    if(m==='cast'&&cast){
      person=people.createBody(cast,-1).identify('court','cast',seed)
      scene.add(person.group);avatar.group.visible=false
    }
    if(npc){
      person=people.createBody(0,people.appearance(0,38).palette)
      person.identify('resident','a',38)
      avatar.group.visible=live
    }
    person.group.scale.setScalar(1)
    walkAt=undefined;offset=0
    const f=[...tracks,...transfers].find(q=>q.number===n)!.fixture
    const floor=base.y-f.rise,top=floor+f.height
    support={key:'court',revision:1,slots:['1'],height:top,permitted:m!=='denied',
      valid:()=>available,clear:(_,p)=>mode!=='glass'&&!(p==='contact'&&mode==='miss'),returns:[()=>mode!=='blocked'],
      floor:()=>floor-(n===6?.4:0),rung:n===3&&m!=='hang'?floor+.3:undefined}
    if(live)return
    fixture.position.set(base.x,base.y,base.z);fixture.rotation.y=base.heading;scene.add(fixture)
    if(transfer()){
      const couch=m.startsWith('couch')
      support.furniture=couch
      support.valid=()=>available&&mode!=='lost'
      support.jacket=()=>!!jacket&&mode!=='absent'
      support.occupied=k=>mode==='couchOccupied'&&k==='1'
      if(['glass','door','overhead'].includes(m)){
        support.solids=[m==='overhead'?[-2,.12,-2,2,.15,2]:[-1,.5,-.25,1,1.6,-.23]]
        support.clear=()=>true
      }
      if(couch){
        support.slots=['0','1','2'];support.height=base.y+.457
        for(const i of [-1,0,1])box(i*.8,.367,.575,.8,.18,.85)
        box(0,.16,.575,2.37,.32,.82)
        box(0,.75,1.04,2.4,.58,.08)
      }else if(n===15)box(0,1,f.front+.04,2,2,.08)
      else if(n>=16){
        box(0,.966,f.front-f.depth/2,1.6,.068,f.depth)
        for(const x of [-.7,.7])box(x,.47,f.front-f.depth/2,.055,.94,.055)
      }else{
        // Keep the level test patch above the inclined painted path.
        fixture.position.y+=lift();support.height+=lift()
        const lawn=box(0,-.062,0,3,.124,3)
        lawn.material=grass
        if(n===12&&jacket&&m!=='absent'){fixture.add(jacket);jacket.position.z=.40}
      }
      draw(0);return
    }
    const h=top-base.y
    box(0,h-.035,.15+f.depth/2,f.width,.07,f.depth)
    for(const x of [-1,1])for(const z of [.21,.15+f.depth-.06])box(x*(f.width/2-.06),h-f.height/2,z,.045,f.height,.045)
    if([1,4,8,9,10].includes(n)){
      const back=n===4?.88:n===10?.84:n===8?.82:.785
      box(0,h+.31,back,f.width,.62,.05)
      // Join the back panel below the bearing plane, outside the pack.
      const rear=.15+f.depth
      if(back>rear)box(0,h-.035,(rear+back)/2,f.width,.07,back-rear)
    }
    if(n===9)box(0,.745,-.5,.9,.03,.48)
    if(n===3&&m!=='hang')box(0,-.021,-.12,.42,.042,.05)
    if(n===6||f.rise)platform=box(0,-.03,-.08,.6,.06,.41)
    if(npc){mode=m.slice(3);trial=resident(person.body!,mode,draw)}
    draw(0)
  }
  function command(t:number,down=true){
    if(!down){pressed=false;return}
    if(pressed)return
    pressed=true
    if(started)service.endRest(token,'exit',t)
    else started=start(t+(transfer()?0:300))
  }
  function advanceTo(t:number){
    if(trial){state=trial.step(t);if(state.taken)service.endRest(token,'takeover',t)}
    else if(mode==='live'){
      if(t===1200){service.endRest(token,'dispose',t);release?.();release=undefined;person.group.visible=false}
      if(t===1300||t===1400){site.furniture.set(0,{timber:t===1400});support.revision++}
      if([100,1300,1500].includes(t)){
        const hip=site.furniture.surface(0,0,.165)
        const key=JSON.stringify(['smart-object-actions/furniture',bench.id,0,'seat'])
        release=hip&&smart.occupy(key,['1'],'court-resident','import')
        started=false
        if(hip&&release){
          support.height=hip.y;support.depth=.14;support.floor=(x,z)=>ctx.plan.floor(x,z)
          support.valid=()=>bench.timber&&bench.present
          const heading=bench.yaw+Math.PI
          support.normal=new V(0,1,0).transformDirection(bench.matrix)
          person.group.visible=true
          person.pose({...base,x:hip.x,y:bench.y,z:hip.z,heading},support.floor,true,'seated')
          started=start(t,true)
        }
      }
      if(release)sample=service.sampleRest(token,t)
    }else if(mode==='cast'||transfer()||t>=300)draw(t)
    now=t
    return snapshot()
  }
  function snapshot(){return {events,state,sample,offset,started,held:!!release,timber:bench.timber,barriers:bench.barriers.length,now}}
  function probe(m:string,gap?:number){mode=m;fixture.visible=m!=='lost';if(gap!==undefined)support.measuredGap=()=>gap}
  const unregister=registerCapture('sitting-leaning-lying-poses',{observe:()=>({events,now})})
  const target=window as Window&{restCourt?:unknown}
  target.restCourt={resetRest,command,probe,advanceTo,snapshot,stop,ready,
    async load(path:string){
      stop();releaseCast()
      cast=(await new GLTFLoader().loadAsync('/'+path)).scene
    },
    begin(n:number,v:number,choice=37){
      seed=choice;resetRest(n,v,'cast');started=start(0)
      if(!started)throw Error('cast plan')
    },
    visible(on:boolean){person.group.visible=on},
    fixture(on:boolean){fixture.visible=on},
    gesture(side:'L'|'R'){
      if(!(service.freeHands(token)&(side==='L'?1:2)))return false
      const joint='Hand'+side
      return playLayer(person.body!,{kind:'gesture',token:'wave'+side,start:2.2,rate:1,mask:{[joint]:1},
        clip:{duration:.2,sample:t=>({[joint]:new Quaternion().setFromAxisAngle(new V(0,0,1),.25*Math.sin(Math.PI*t/.2))})}}).accepted
    },
    switchBody(){
      const old=person.body!
      if(service.readRest(token))throw Error('retained token')
      person.identify('court','next',38)
      person.pose(base,()=>base.y,true,'standing')
      return old.released&&!old.listeners.size&&!old.history.length&&!person.desk?.visible&&person.bones.Hips.position.y>.8
    },
    glance:(t:number)=>service.glance(token,t),
    head:()=>person.bones.Head.rotation.x,
    change:(v:number,t:number)=>service.changeRest(token,v,t),
    leave(t:number,move=false){if(move)walkAt=t;return service.endRest(token,move?'move':'exit',t)}}
  return ()=>{stop();releaseCast();unregister();delete target.restCourt;service.dispose();geometry.dispose();mat.dispose();grass.dispose()
    jacket?.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();o.material.dispose()}})}
}

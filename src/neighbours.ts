import {localProgress} from './local-progress.ts'
import {reflectedProps} from './vehicle-reflections.ts'
import {choice,label as words,choice as option,type Choice,type Line} from './things/localized-text-system/city.ts'
import {fixed,english} from './things/localized-text-system/screen.ts'
import {ref,type Reference} from './things/localized-text-system/index.ts'
import {liftReady} from './household.ts'
import type {Connections} from './connections.ts'
import * as T from 'three'
import {loadCold} from './things/level-of-detail/cold.ts'
import {Person} from './people.ts'
import {Bounds,type Barrier,type Walker,type Physics} from './physics.ts'
import {space} from './things/interaction-arbitration/live.ts'
import {ivoWalk} from './household-walk.ts'
import type {Chase} from './camera.ts'
import type {Life} from './life.ts'
import type {Traffic} from './traffic.ts'
import {balances,action,carry,clock,distance,held,path,recover,start,working,type Local,type Point,type Save,type Town} from './household.ts'

function changedPlans(city:Connections){
  city.close()
  city.notify(words('neighbours.notice.the-situation-has-changed-talk-to-nora-agai'))
}

function requestOpened(s:Save,revision:number){
  return s.phase==='offered'&&s.revision===revision+1&&s.time>=1022&&s.time<1027
}

export function noraDialogue(s:Save,city:Connections){
  const page='household-nora'
  let shown:{body:HTMLElement,revision:number,planned:boolean}|undefined
  function show(text:Line,choices:Choice[],initial=false){
    city.show(words('neighbours.page.nora'),text,choices,page)
    const body=city.panel.querySelector('p')
    const planned=initial&&s.phase==='planned'
    shown=body&&(planned||s.phase==='offered'||s.phase==='agreed')?{body,revision:s.revision,planned}:undefined
  }
  function update(){
    if(!shown)return
    if(!city.open||city.panel.dataset.page!==page||!city.panel.contains(shown.body)){shown=undefined;return}
    // The clock owner may already have applied the deadline before this frame.
    if(shown.revision===s.revision)return
    if(shown.planned&&requestOpened(s,shown.revision)){
      shown.revision=s.revision;shown.planned=false
      return
    }
    shown=undefined
    if(s.phase==='retry'&&s.time>=1027)changedPlans(city)
  }
  return {show,update}
}

export function noraGreeting(s:Save,before:number,available:()=>boolean,city:Connections){
  const thanks=action(s,'thanks',before)
  const revision=thanks?s.revision:before
  const planned=s.phase==='planned'&&before===s.revision
  // Only the initial greeting can follow the opening of this request. Do not
  // greet Nora again: that would credit another familiarity interaction.
  const current=()=>planned&&requestOpened(s,revision)?s.revision:revision
  const eligible=()=>available()&&current()===s.revision
  function valid(){
    if(eligible())return true
    changedPlans(city)
    return false
  }
  return {thanks,get revision(){return current()},eligible,valid}
}

export function bookParcel(phys:Physics){
  let terminal:Barrier|undefined
  return {
    reset(){terminal=undefined;phys.parcels=new Bounds()},
    place(x:number,y:number,z:number){terminal=phys.parcels.circle(x,z,.46,y-.04,.48,false)},
    pickup({x,z}:Point){return {...space({x,y:phys.height(x,z),z},.94,.16,.24),terminal}}
  }
}

const key='waterloo.households.v1'
const nora=path[0],porch=path[6]
const waypoints=['start','sidewalk','bend','north','driveway','walk','landing'] as const
const compass=['n','ne','e','se','s','sw','w','nw'] as const
// These fields are used before the first frame, including a carried delivery.
function readHousehold(value:unknown):Save|undefined{
  const s=value as Save
  // Ivo starts one waypoint back from his porch. On the return leg his
  // current target is also recorded as the next delivery waypoint.
  if(s&&typeof s==='object'&&s.target===undefined)s.target=s.phase==='primary'?s.next:path.length-2
  const point=(p:Point)=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)
  if(!Number.isSafeInteger(s?.date)||!Number.isSafeInteger(s.revision)||!Number.isFinite(s.time)||
    !['planned','offered','agreed','carrying','retry','primary','delivered','thanked'].includes(s.phase)||
    !s.money||typeof s.money!=='object'||Array.isArray(s.money)||typeof s.owner?.books!=='string'||
    !point(s.position)||!point(s.ivo)||s.ground!=null&&!point(s.ground)||
    !Number.isInteger(s.next)||s.next<0||s.next>path.length||
    !Number.isInteger(s.target)||s.target<0||s.target>=path.length)return
  // A carried box has exactly one possible handler. For a completed
  // delivery the receipt identifies who put it on the porch.
  const finished=s.phase==='delivered'||s.phase==='thanked'
  const holder=finished?'porch':s.phase==='carrying'?'player':s.phase==='primary'?'p0001':'p0003'
  if(s.inventory?.books!==holder)return
  if(finished){
    if(!s.receipt||!['player','p0001'].includes(s.receipt.helper)||!Number.isFinite(s.receipt.when)||
      s.phase==='thanked'&&s.receipt.helper!=='player')return
  }else if(s.receipt!=null)return
  const handler=finished?s.receipt!.helper:s.phase==='carrying'?'player':
    s.phase==='primary'||s.phase==='retry'?'p0001':''
  if(s.handler===undefined)s.handler=handler
  if(s.handler!==handler)return
  return s
}

export async function neighbours(scene:T.Scene,phys:Physics,p:Walker,life:Life,avatar:Person,traffic:Traffic,local:Local,chase:Chase,city:Connections,castData?:Town){
  const town:Town=castData??await (await fetch('/assets/population.json')).json()
  city.workers=town.people
  const cast=town.people.slice(0,4)
  const models=await Promise.all([...cast.map(r=>r.name),'Books'].map(id=>loadCold('/assets/'+id+'.glb')))
  const actors=cast.map((r,i)=>{
    const a=new Person(models[i].scene).owner('town',r.id)
    a.npc=true
    a.group.scale.setScalar([.99,.91,.922,.945][i])
    scene.add(a.group)
    return a
  })
  const books=models[4].scene
  books.traverse(o=>{if(o instanceof T.Mesh)o.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.95})
    o.castShadow=o.receiveShadow=true})
  scene.add(books)
  reflectedProps.add(books)
  const progress=localProgress(key,readHousehold)
  const s:Save=progress.loaded??start(local,castData?undefined:town)
  if(castData)balances(s,town.households)
  Object.defineProperty(s.money,'player',{enumerable:true,get:()=>city.state.data.cash*100})
  const floor=(x:number,z:number)=>phys.height(x,z)

  let last=-1,lastSaved=-1,failed=false,preview=false,visible=0
  let retried=false,dismissed=false
  const guard:{projectGrip?:(holder:Person)=>boolean,property?:()=>boolean,canSave:()=>boolean,resident?:(line?:string)=>Save['phase'],away?:(id:string)=>boolean,mood?:(actor:Person,moving:number)=>void}={canSave:()=>true}
  function save(){
    if(guard.property&&!guard.property())return false
    guard.resident?.()
    if(!guard.canSave())return false
    const ok=progress.save(s)
    if(ok)retried=dismissed=false
    failed=!ok&&!dismissed
    if(!failed){last=s.revision;lastSaved=p.elapsed}
    return ok
  }
  window.addEventListener('pagehide',save)
  function near(q:Point,r:number){
    if(distance(p,q)>r)return false
    const y=floor(q.x,q.z)
    return Math.abs(p.y-y)<.5&&life.visible(p,phys,q.x,y,q.z)
  }
  const free=()=> (city.activity?.read().action?.owner==='household'||city.allows('use','household'))&&!city.out&&!city.drive.car&&city.crowd.encounters.carrying===undefined&&!life.product&&!life.seat&&!life.reading&&!life.motion&&!phys.riding&&!phys.passage&&p.grounded
  const byNora=()=>actors[2].group.visible&&near(actors[2].group.position,1.65)
  const dialogue=noraDialogue(s,city)
  function greet(){
    const before=s.revision
    guard.resident?.('hello')
    const greeting=noraGreeting(s,before,()=>!preview&&free()&&byNora(),city)
    const {thanks,eligible,valid}=greeting
    if(thanks)save()
    let decide:ReturnType<NonNullable<Connections['numbers']>['offer']>
    function answer(yes:boolean){
      if(!valid())return
      const phone=yes?decide?.():undefined
      if(action(s,yes?'accept':'decline',greeting.revision,phone)){
        save()
        city.close()
        // The phone callback confirms the exchange once and returns its English
        // projection. Keep the outcome in the notice so it can change languages.
        const reply=yes&&city.numbers?.finish(phone)?.trim()
        city.notify(yes?ref('neighbours.hint.books-ready',{contact:!reply?'none':
          reply===english(fixed('phone.contacts.exchanged'))?'exchanged':'declined'}):
          words('neighbours.notice.nora-that-s-okay-ivo-can-come-after-work'))
      }
    }
    // Nora has her own conversation, and says the same extra sentence.
    const mood=(line:Reference,spoken=line)=>city.feelings?.answer('p0003',line,spoken)??{text:line,speech:spoken}
    function ask(){
      if(!valid())return
      const phase=guard.resident?.('ask')??s.phase
      if(phase==='offered'){
        decide=city.numbers?.offer('p0003','books')
        const {text,speech}=mood(words('neighbours.dialogue.ivo-missed-our-pickup-he-s-still-on-a-call'),fixed('neighbours.speech.request'))
        dialogue.show(text,[
          option(decide?words('neighbours.choice.offer-to-carry-the-box-and-trade-numbers'):
            words('neighbours.choice.offer-to-carry-the-box'),
            ()=>answer(true)),option(words('neighbours.choice.say-no'),()=>answer(false))])
        city.voice?.turn(actors[2],speech,eligible)
      }else if(phase==='agreed'){
        dialogue.show(words('neighbours.dialogue.the-box-is-by-the-door-are-you-still-able-t'),[
          option(words('neighbours.choice.yes'),()=>{if(valid()){guard.resident?.('confirm');city.close()}}),option(words('neighbours.choice.i-can-t-make-it'),()=>answer(false))])
        city.voice?.turn(actors[2],fixed('neighbours.speech.confirm'),eligible)
      }else{
        const line=s.phase==='planned'?(held(s)?words('neighbours.speech.work'):words('neighbours.speech.later')):
          s.phase==='retry'?words('neighbours.speech.walk'):s.phase==='primary'?words('neighbours.speech.pickup'):words('neighbours.speech.porch')
        const {text,speech}=mood(line.key==='neighbours.speech.later'?words('neighbours.dialogue.later'):line,line)
        dialogue.show(text,[option(words('neighbours.choice.goodbye'),()=>city.close())])
        city.voice?.turn(actors[2],speech,eligible)
      }
    }
    const felt=thanks?undefined:city.feelings?.greet('p0003')
    const choices:Choice[]=thanks?[option(words('neighbours.choice.goodbye'),()=>city.close()) ]:
      [choice(fixed('neighbours.button.how-s-it-going'),ask),option(words('neighbours.choice.goodbye'),()=>city.close())]
    city.numbers?.topic('p0003',choices,valid)
    city.dating?.topic('p0003',choices,eligible)
    dialogue.show(
      thanks?words('neighbours.dialogue.thanks-for-getting-those-books-to-ivo'):
      felt??words('neighbours.dialogue.hi-nice-to-see-you'),choices,true)
    const shown=s.revision
    city.voice?.turn(actors[2],felt??fixed(thanks?'neighbours.speech.thanks':'neighbours.speech.hello'),
      ()=>!preview&&free()&&byNora()&&shown===s.revision)
  }
  function spots(home:Point){
    return (home===porch?[[.93,-.38],[-.43,-1.04]]:[[.55,-1.02],[.42,.8]])
      .map(([x,z])=>({x:home.x+x,z:home.z+z}))
  }
  function reachable(q:Point){
    return near(q,.94)&&distance(p,q)>=.74&&Math.abs(p.y-floor(q.x,q.z))<.16
  }
  function landing(home:Point){
    return spots(home).find(q=>reachable(q)&&!phys.blocked(q.x,floor(q.x,q.z)+.1,q.z,.32,.35)&&
      actors.every(a=>!a.group.visible||distance(a.group.position,q)>.65))
  }
  let motion:undefined|{key:string,point:Point,elapsed:number,heading:number,revision:number}
  function offer(){
    const item=offerText()
    return item&&[item[0],english(item[1])]
  }
  function offerText():[string,Reference]|undefined{
    if(failed)return ['save',fixed(progress.conflict&&progress.loaded?'interaction.house.conflict':
      progress.conflict||retried?'interaction.house.unsaved':'interaction.house.save')]
    if(preview||!free()||motion)return
    const phase=guard.resident?.()??s.phase
    if(phase==='agreed'&&s.ground&&reachable(s.ground))return ['pickup',fixed('interaction.house.pick')]
    if(s.phase!=='carrying'&&byNora())return ['hello',fixed('interaction.house.hello')]
    if(s.phase==='agreed'&&s.ground&&near(s.ground,4))return ['find',fixed('interaction.house.box')]
    if(s.phase==='carrying'){
      if(s.next===7&&landing(porch))return ['drop',fixed('interaction.house.porch')]
      if(landing(nora))return ['return',fixed('interaction.house.nora')]
      if(s.next===7&&near(porch,2))return ['find',fixed('interaction.house.step')]
      const q=path[Math.min(s.next,6)],dx=q.x-p.x,dz=q.z-p.z
      const bearing=(8+Math.round(Math.atan2(dx,-dz)*4/Math.PI))%8
      return ['guide',ref('interaction.house.guide',{place:waypoints[Math.min(s.next,6)],direction:compass[bearing],distance:Math.ceil(distance(p,q))})]
    }
    if(near({x:449.003,z:-730.939},3.2))return ['talk',held(s)?fixed('interaction.house.car'):fixed('interaction.house.share')]
    if(actors[3].group.visible&&near(actors[3].group.position,1.55))return ['talk',working(s,cast[3])?fixed('interaction.house.work'):fixed('interaction.house.home')]
    if(s.receipt&&near(porch,1.3))return ['talk',fixed(s.handler==='player'?'interaction.house.player':'interaction.house.ivo')]
  }
  function act(){
    if(motion)return true
    const o=offer()
    if(!o)return false
    const k=o[0]
    if(k==='hello')greet()
    if(k==='save'){
      // Keep checking on later checkpoints in case storage becomes available.
      if(progress.conflict||retried){dismissed=true;failed=false}
      else retried=true
      save()
    }
    if(k==='pickup'||k==='return'||k==='drop'){
      const point=k==='pickup'?s.ground:landing(k==='drop'?porch:nora)
      if(point){
        motion={key:k,point,elapsed:0,heading:p.heading,revision:s.revision}
        p.vx=p.vz=0
      }
    }
    if(k==='talk'){life.motion='wave';life.started=p.elapsed}
    if(k==='guide'||k==='find'){
      const q=k==='guide'?path[Math.min(s.next,6)]:s.ground??spots(porch)[0]
      chase.yaw=Math.atan2(p.x-q.x,p.z-q.z)
    }
    return true
  }
  const walkers:{x:number,y:number,z:number,a:number,route:{speed:number,moving:number}}[]=[]
  function onLester(){
    const t=Math.max(0,Math.min(1,(-687-p.z)/54))
    return p.z>=-745&&p.z<=-684&&Math.abs(p.x-(458.44-30*t))<15
  }
  const parcel=bookParcel(phys),walk=ivoWalk(phys)
  let location=''
  function reserve(){
    const id=s.inventory.books
    if(id===location)return
    location=id
    parcel.reset()
    if(id!=='p0003'&&id!=='porch'){s.ground=null;return}
    const home=id==='porch'?porch:nora
    // Keep the parcel off the through route and clear of the person setting it down.
    const clear=(q:Point)=>distance(p,q)>.82&&!phys.blocked(q.x,floor(q.x,q.z)+.1,q.z,.32,.35)
    if(!s.ground)s.ground=spots(home).find(clear)??spots(home)[0]
    const {x,z}=s.ground,y=floor(x,z)
    parcel.place(x,y,z)
    scene.add(books)
    books.scale.setScalar(1)
    const dx=(floor(x+.21,z)-floor(x-.21,z))/.42
    const dz=(floor(x,z+.14)-floor(x,z-.14))/.28
    books.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-dx,1,-dz).normalize())
    books.rotateY(s.groundYaw??-Math.PI/2)
    books.position.set(x,y+.003,z)
    save()
  }
  function grip(holder:Person){
    for(const side of ['L','R']){
      const sign=side==='L'?-1:1
      holder.bones['Arm'+side].rotation.set(.25,0,sign*.097)
      holder.bones['Fore'+side].rotation.set(1.31,0,-sign*.09)
      holder.bones['Hand'+side].rotation.set(0,0,-sign*.083)
    }
  }
  const vector=()=>new T.Vector3()
  const rotation=()=>new T.Quaternion()
  function aim(bone:T.Bone,child:T.Bone,target:T.Vector3){
    const local=bone.worldToLocal(target.clone()).normalize()
    bone.quaternion.multiply(rotation().setFromUnitVectors(child.position.clone().normalize(),local))
  }
  // Preserve each wrist's measured grip relative to the box. Solve the elbow on
  // the intersection of the upper-arm and forearm spheres as the knees flex.
  function squat(actor:Person,bend:number,q:Point,holding:boolean,turn:number){
    const b=actor.bones,chest=b.Chest
    grip(actor)
    const top=chest.localToWorld(new T.Vector3(0,-.189,-.35))
    const upright=chest.getWorldQuaternion(rotation())
    const inverse=upright.clone().invert()
    const target=new T.Vector3(q.x,floor(q.x,q.z)+.003,q.z)
    const yaw=actor.group.rotation.y
    const orientation=rotation().setFromAxisAngle(new T.Vector3(0,1,0),yaw)
    const hands=['L','R'].map(side=>{
      const wrist=b['Hand'+side]
      return {side,offset:wrist.getWorldPosition(vector()).sub(top).applyQuaternion(inverse),
        orientation:inverse.clone().multiply(wrist.getWorldQuaternion(rotation()))}
    })
    if(books.parent!==scene)scene.attach(books)
    books.scale.setScalar(actor.group.scale.y)
    const height=holding?1-bend:0
    books.position.copy(target).lerp(top,height)
    books.quaternion.copy(orientation).slerp(upright,height)
    if(!holding&&turn<1)books.quaternion.setFromAxisAngle(new T.Vector3(0,1,0),s.groundYaw??-Math.PI/2).slerp(orientation,turn)
    if(!bend)return
    const depth=.53*bend,reach=.115*bend,dy=.834-depth
    const angle=Math.acos(Math.hypot(dy,reach)/.837),tilt=Math.atan2(-reach,dy)
    b.Hips.position.y=.948-depth
    b.Hips.position.z=-reach
    b.Spine.rotation.x=-1.39*bend
    b.Head.rotation.x=.44*bend
    for(const hand of hands){
      const side=hand.side,arm=b['Arm'+side],fore=b['Fore'+side],wrist=b['Hand'+side]
      b['Thigh'+side].rotation.x=angle+tilt-.057
      b['Shin'+side].rotation.x=-2*angle+.074
      b['Foot'+side].rotation.x=angle-tilt-.017
      const shoulder=arm.getWorldPosition(vector())
      const goal=hand.offset.applyQuaternion(books.quaternion).add(books.position)
      if(!holding)goal.lerp(wrist.getWorldPosition(vector()),1-bend)
      const axis=goal.clone().sub(shoulder),d=axis.length()
      axis.normalize()
      const a=fore.position.length()*actor.group.scale.y,c=wrist.position.length()*actor.group.scale.y
      const along=(a*a-c*c+d*d)/(2*d)
      const pole=new T.Vector3(side==='L'?-.25:.25,-1,.4).applyQuaternion(orientation)
      pole.addScaledVector(axis,-pole.dot(axis)).normalize()
      const elbow=shoulder.addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)))
      aim(arm,fore,elbow)
      aim(fore,wrist,goal)
      wrist.quaternion.copy(fore.getWorldQuaternion(rotation()).invert()).multiply(books.quaternion).multiply(hand.orientation)
    }
  }
  let recovery:undefined|{point:Point,elapsed:number,lifting:boolean,heading:number}
  function arrive(lifting:boolean,dt:number){
    if(!recovery){
      const point=lifting?s.ground:spots(porch).find(q=>distance(p,q)>.82&&!phys.blocked(q.x,floor(q.x,q.z)+.1,q.z,.32,.35))
      if(!point)return false
      recovery={point,elapsed:0,lifting,heading:actors[0].group.rotation.y}
    }
    if(distance(p,recovery.point)<.79||distance(p,s.ivo)<.64)return false
    recovery.elapsed+=dt
    if(!liftReady(recovery.elapsed))return false
    if(!lifting){
      s.ground={...recovery.point}
      s.groundYaw=Math.atan2(s.ivo.x-s.ground.x,s.ivo.z-s.ground.z)
    }
    recovery=undefined
    return true
  }
  // Whether the player could watch something appear or vanish here.
  function seen(q:Point){
    if(distance(p,q)>60)return false
    const y=floor(q.x,q.z),{camera}=chase,at=new T.Vector3(q.x,y+.5,q.z).project(camera)
    if(Math.abs(at.x)>1.1||Math.abs(at.y)>1.1||at.z>1)return false
    const {x,y:eye,z}=camera.position
    return life.visible({x,y:eye-1.374,z},phys,q.x,y-.874,q.z)
  }
  function animate(actor:Person,m:{elapsed:number,heading:number,point:Point},lifting:boolean){
    const smooth=(x:number)=>T.MathUtils.smoothstep(x,0,1)
    const turn=smooth(m.elapsed/.36),q=m.point
    const pos=actor.group.position
    const yaw=Math.atan2(pos.x-q.x,pos.z-q.z)-m.heading
    actor.group.rotation.y=m.heading+turn*Math.atan2(Math.sin(yaw),Math.cos(yaw))
    const down=smooth((m.elapsed-.36)/.64),up=smooth((m.elapsed-1.08)/.64)
    squat(actor,down-up,q,lifting?up>0:down<1,lifting?down:1)
  }
  function transfer(dt:number){
    if(!motion)return
    const m=motion,q=m.point,lifting=m.key==='pickup'
    if(!free()||!reachable(q)||m.revision!==s.revision||preview){
      motion=undefined
      location=''
      reserve()
      return
    }
    m.elapsed+=dt
    animate(avatar,m,lifting)
    p.heading=avatar.group.rotation.y
    if(!liftReady(m.elapsed))return
    if(action(s,m.key,m.revision)){
      if(lifting)s.position={x:p.x,z:p.z}
      else {s.ground={...q};s.groundYaw=p.heading}
      reserve()
      save()
    }
    motion=undefined
  }
  function update(c:Local,dt:number,manual:boolean){
    preview=manual
    const old=s.ivo
    let moving=false
    if(!manual&&!failed){
      clock(s,c)
      if(!motion&&free()&&s.phase==='carrying')carry(s,p,near(path[Math.min(6,s.next)],1.85))
      const off=!working(s,cast[0])&&!guard.away?.(cast[0].id)
      let waiting=false
      moving=recover(s,dt,off,
        (q,leaving)=>walk.blocked(q,leaving&&s.ground?walk.parcelAt(s.ground):undefined)||traffic.visible.some(v=>distance(v,q)<3),
        lifting=>{waiting=true;return arrive(lifting,dt)},walk)
      if(off&&s.time>=1040&&walk.rescue(s,dt,moving,waiting,seen)){recovery=undefined;location=''}
      guard.resident?.()
      if(last!==s.revision||((moving||s.phase==='carrying')&&p.elapsed-lastSaved>.5))save()
    }
    dialogue.update()
    reserve()
    const ivo=s.ivo
    const places=[ivo,{x:439.56,z:-741.34},nora,working(s,cast[3])?{x:508.17,z:-601.53}:{x:462.06,z:-690.17}]
    visible=0;walkers.length=0
    actors.forEach((a,i)=>{
      const home=places[i],d=distance(p,home),walking=i===0&&moving
      let q=home
      // Give the player room at a doorway without moving an interaction anchor.
      if(d<.64){
        const dx=(home.x-p.x)/(d||1),dz=(home.z-p.z)/(d||1)
        for(const [x,z] of [[dx,dz],[-.88,.47],[.47,.88],[-.47,-.88]]){
          const test={x:home.x+x*(.65-d),z:home.z+z*(.65-d)}
          if(distance(test,p)>.5&&!phys.blocked(test.x,floor(test.x,test.z)+.15,test.z,.26,1.6)){q=test;break}
        }
      }
      a.group.visible=d<58&&!guard.away?.(cast[i].id)&&(i>1||!working(s,cast[i]))
      if(!a.group.visible)return
      visible++
      const heading=walking?Math.atan2(old.x-q.x,old.z-q.z):d<5?Math.atan2(q.x-p.x,q.z-p.z):i>1?2.06:.4
      const y=floor(q.x,q.z)
      a.pose({...q,y,heading,moving:+walking,phase:p.elapsed*5.6,elapsed:p.elapsed+i,grounded:true,running:0,land:0,vy:0},floor)
      guard.mood?.(a,+walking)
      walkers.push({...q,y,a:heading,route:{speed:1.42,moving:+walking}})
    })
    const holder=s.inventory.books==='player'?avatar:s.inventory.books==='p0001'?actors[0]:undefined
    books.visible=holder?holder.group.visible:distance(p,s.ground??s.position)<60
    if(recovery&&actors[0].group.visible)animate(actors[0],recovery,recovery.lifting)
    else if(motion)transfer(dt)
    else if(holder&&!guard.projectGrip?.(holder)){
      grip(holder)
      const chest=holder.bones.Chest
      if(books.parent!==chest){chest.add(books);books.quaternion.identity();books.scale.setScalar(1)}
      books.position.set(0,-.189,-.35)
    }
  }
  return {
      guard,pickupSpace:parcel.pickup,ownsSave:progress.current,get savedHome(){return progress.raw},
      loseGrip(x:number,z:number,yaw:number){
        if(s.phase!=='carrying')return
        motion=undefined;s.phase='agreed';s.inventory.books='p0003';s.handler=''
        // The box is held out in front. Against a wall, drop it on the player's side.
        const spot=[0,.25,.5,.75,1].map(k=>({x:x+(p.x-x)*k,z:z+(p.z-z)*k}))
          .find(q=>!phys.blocked(q.x,floor(q.x,q.z)+.1,q.z,.24,.35))??{x,z}
        s.position=s.ground=spot;s.groundYaw=yaw;s.revision++
        location='';reserve()
      },
      get recovery(){return recovery},get busy(){return !!motion},onLester,town,s,actors,books,walkers,update,offer,offerText,act,save,get count(){return visible},get held(){return held(s)},
      get carrying(){return s.phase==='carrying'}}
}

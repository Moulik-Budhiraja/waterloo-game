import {importSeat} from './things/sitting-leaning-lying-poses/city.ts'
import {travel} from './things/surface-weather-layer/vehicles.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {ref,literal,type Reference} from './things/localized-text-system/index.ts'
import {copy,fixed,phrase,revision as textRevision} from './things/localized-text-system/screen.ts'
import {fares} from './duty.ts'
import {wheelchair,pedestrianAhead,passingCoach} from './boarding.ts'
import type {Crowd} from './crowd.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {bus} from './buses.ts'
import {parked} from './terminal-plan.ts'
import {busway,entryGrade,crossingGrade} from './rail-line.ts'
import {Batch} from './mesh.ts'
import {Person} from './people.ts'
import type {Graphics} from './graphics.ts'
import type {Physics,Walker} from './physics.ts'
import type {Traffic} from './traffic.ts'
import type {Transit} from './transit.ts'
import type {Drive} from './streets-data.ts'
import {actText,feedback,type Feedback,canLeave,crossingText,readerProgress,advance,queue,exit,spaces,names,clock,due,duty,type State} from './duty.ts'

export function itinerary(drives:Drive[]){
  const lane=drives.find(d=>d.name==='Ring Road'&&d.p[1][0]<d.p[0][0])!.p
  const at=(x:number,z:number)=>lane.reduce((best,p,i)=>Math.hypot(p[0]-x,p[1]-z)<Math.hypot(lane[best][0]-x,lane[best][1]-z)?i:best,0)
  const ring=lane.slice(at(13,-383)).concat(lane.slice(1,at(-3,-411)+1))
  const w=busway.world
  const bend=(a:number,b:number,c:number,d:number,e:number,f:number,g:number,h:number)=>{
    const curve=new T.CubicBezierCurve(new T.Vector2(a,b),new T.Vector2(c,d),new T.Vector2(e,f),new T.Vector2(g,h))
    return curve.getPoints(8).map(p=>w(p.x,p.y))
  }
  const path=[w(113.30,4.997),w(104,4.997),w(90,9),w(70,9.5),w(-24,9.5),w(-42,9.5),w(-55,9.5),...bend(-61,9.5,-67.5,9.5,-72.82,14.3,-72.13,20.7),...ring,
    ...bend(-73,-3,-72,6,-68,12.65,-58,12.65),w(-49,12.65),w(-36,12.65),w(63,14),w(103,14),w(131,18.113),w(141.987,18.113)]
  // Pole positions and normal distances to the curb, from campus.streetPlan.
  const poles=[[68.4,-293.78,.55],[143.51,154.48,.46],[-128.11,243.63,0],[-194.65,-73.44,1.64],[-482.49,-315.41,.27],[-313.79,-444.84,0]]
  const ends=[0,...poles.map(([x,z,offset])=>{
    const i=path.reduce((best,p,i)=>Math.hypot(p[0]-x,p[1]-z)<Math.hypot(path[best][0]-x,path[best][1]-z)?i:best,0)
    const d=new T.Vector2(path[i+1][0]-path[i-1][0],path[i+1][1]-path[i-1][1]).normalize()
    const j=i-2
    for(let k=j-10;k<=j+10;k++){
      const [a,b]=path[k],u=(a-x)*d.x+(b-z)*d.y
      const fade=T.MathUtils.smoothstep(Math.abs(u+6.5),6,30)
      const v=T.MathUtils.lerp(-offset-1.55,(b-z)*d.x-(a-x)*d.y,fade)
      path[k]=[x+u*d.x-v*d.y,z+u*d.y+v*d.x]
    }
    return j
  }),path.length-1]
  return ends.slice(1).map((end,i)=>new T.CatmullRomCurve3(path.slice(ends[i],end+1).map(([x,z])=>new T.Vector3(x,0,z))))
}
function destination(){
  const c=document.createElement('canvas');c.width=768;c.height=96
  const ctx=c.getContext('2d')!,map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map})
  function change(text:string){
    ctx.fillStyle='#090d10';ctx.fillRect(0,0,768,96);ctx.fillStyle='#ffb84c';ctx.font='bold 79px sans-serif'
    ctx.textAlign='center';ctx.fillText(text,384,76,748);map.needsUpdate=true
  }
  change(copy('bus.sign.ring'))
  return {mat,change}
}
export async function shift(scene:T.Scene,gfx:Graphics,models:T.Object3D[],drives:Drive[],phys:Physics,p:Walker,traffic:Traffic,transit:Transit,crowd:Crowd,s:State,city:import("./city-state.ts").CityState,enabled:()=>boolean,reportControl?:import('./things/ui-framework/index.ts').Ui['feedback']){
  fares.set(s,(r,id,cost)=>city.money?.fare(r,id,cost)??true)
  const clockBinding={sample:(_seconds:number)=>{}}
  const save=()=>{clockBinding.sample(s.seconds);return city.save()}
  const route=itinerary(drives),coach=new T.Group(),trip=parked.find(t=>t.stop===1078)!
  const loader=new GLTFLoader()
  const [body,kit]=await Promise.all(['grt','equipment'].map(n=>loader.loadAsync('/assets/'+n+'.glb')))
  const shell=body.scene.getObjectByName('Body')!
  shell.traverse(o=>{o.castShadow=o.receiveShadow=true})
  const batch=new Batch()
  bus(batch,gfx,trip,true)
  coach.add(shell,batch.mesh(gfx.walls));scene.add(coach)
  travel(coach,0,3.3,0)
  const display=destination()
  for(const [x,y,z,w,h,a] of [[5.975,2.664,0,2.15,.30,Math.PI/2],[2.966,2.254,1.35,1.55,.27,0]]){
    const face=new T.Mesh(new T.PlaneGeometry(w,h),display.mat)
    face.position.set(x,y,z);face.rotation.y=a;coach.add(face)
  }
  const ramp=kit.scene.getObjectByName('Ramp')!,chair=kit.scene.getObjectByName('Chair')!
  const belt=kit.scene.getObjectByName('Stabilizer')!
  coach.add(kit.scene.getObjectByName('Backrest')!,belt)
  const [card,cash,slot]=['FareCard','Cash','Slot'].map(name=>kit.scene.getObjectByName(name)!)
  const readerX=trip.doors[0]-.902
  slot.position.set(readerX,1.243,.702)
  coach.add(card,cash,slot,ramp)
  const wheels=chair.children.filter(o=>/^(Rear|Front)/.test(o.name))
  const deck=ramp.children.map(o=>{
    const mesh=o as T.Mesh
    mesh.geometry=mesh.geometry.clone()
    mesh.updateMatrix()
    mesh.geometry.applyMatrix4(mesh.matrix)
    mesh.position.set(0,0,0);mesh.scale.setScalar(1);mesh.rotation.set(0,0,0)
    return {mesh,base:mesh.geometry.attributes.position.clone()}
  })
  let fitted=-1,revision=0
  function surface(x:number,z:number){
    if(z<=1.24)return .259
    const p=coach.localToWorld(new T.Vector3(x,0,Math.max(z,2.46)))
    const lip=phys.plan.floor(p.x,p.z)-p.y
    return T.MathUtils.lerp(.259,lip,Math.min(1,(z-1.24)/1.22))
  }
  function fitRamp(){
    const current=phys.plan.terrain.surfaces?.revision??0
    if(fitted===s.stop&&revision===current)return
    revision=current
    fitted=s.stop
    for(const {mesh,base} of deck){
      const pos=mesh.geometry.attributes.position
      for(let j=0;j<pos.count;j++){
        const x=5.278+base.getX(j),z=1.85+base.getZ(j)
        pos.setXYZ(j,x,surface(x,z)+base.getY(j)-.014,z)
      }
      pos.needsUpdate=true
      mesh.geometry.computeVertexNormals()
      mesh.geometry.computeBoundingBox()
      mesh.geometry.computeBoundingSphere()
    }
  }
  const doors=trip.doors.map(x=>{
    const m=new Batch()
    for(const k of [-1,1]){
      m.box(x+k*.28,1.25,1.3,.556,2.05,.049,0x171e23)
      m.box(x+k*.28,1.48,1.33,.467,1.43,.019,0x44535f)
    }
    const mesh=m.mesh(gfx.walls);coach.add(mesh);return mesh
  })
  const driver=new Person(models[2],6).owner('driver',JSON.stringify([duty,s.trip]))
  coach.add(driver.group)
  const people=s.residents.map((r,i)=>{
    const a=new Person(models[i%models.length],i).resident(['duty',JSON.stringify([duty,s.trip,i]),r.name])
    if(r.aid)a.group.add(chair)
    coach.add(a.group);return a
  })
  const panel=document.createElement('section')
  panel.style.cssText='position:fixed;z-index:6;bottom:16px;left:50%;transform:translateX(-50%);width:max-content;max-width:96vw;padding:12px 16px;background:#142221ed;border-radius:10px;text-align:center;line-height:1.65'
  const info=document.createElement('div'),buttons=document.createElement('div')
  panel.dataset.uiBody='duty'
  panel.append(info,buttons);document.body.append(panel)
  const arrival=()=>ref('bus.status.arrival',{stop:literal(names[s.stop])})
  let message:Feedback=s.crossing?fixed('bus.status.cross'):s.stop?arrival():fixed('bus.status.start')
  let view=0,prev='',wait=false,lastInfo=''
  function command(k:string){
    if(!enabled()||k==='l'&&!canLeave(s))return
    if(k==='v'){view=(view+1)%3;reportControl?.('duty','view','select')}
    else if(k==='l'){
      if(!save()){
        message=fixed('bus.status.leave-save-failed')
        ui();return
      }
      reportControl?.('duty','leave','back')
      const url=new URL(location.href)
      url.searchParams.delete('shift');url.hash='platform5';location.assign(url);return
    }
    else {
      const driver=s.owner==='driver'
      message=actText(s,k)
      if(driver&&s.owner==='relief')city.record(words('shift.history.route-30-wages'),s.receipts[duty]/100,'GRT',duty)
      save()
    }
    ui()
  }
  function ui(){
    const r=exit(s)||queue(s)[0],closed=s.owner==='relief'
    const imani=s.residents[3]
    const count=spaces(s),stop=s.stop+Number(s.driving),time=clock(s.seconds)
    const paying=s.crossing?.phase==='contact'&&r?.validated
    const now=JSON.stringify([textRevision(),count,stop,time,closed,wait,s.driving,imani.plan,message,paying,r?.name,r?.paid,r?.expires])
    if(lastInfo!==now){
      lastInfo=now
      const line=phrase(closed?ref('bus.panel.complete',{amount:s.receipts[duty],time:literal(time),count}):
        ref('bus.panel.current',{stop:literal(names[stop]),time:literal(time),count}))
      const note='key' in message&&message.key==='bus.status.leave-save-failed'?feedback(message):
        paying?feedback({receipt:r}):wait?copy('bus.status.yield'):closed||s.driving?
        phrase(ref('bus.status.plan',{name:literal(imani.name),plan:literal(imani.plan)})):feedback(message)
      info.style.whiteSpace='pre-line';info.textContent=line+'\n'+note
    }
    const actions:Record<string,Reference>={}
    const media=()=>literal(r.media==='cash'?copy('bus.media.cash'):r.media==='mobile'?copy('bus.media.mobile'):r.media)
    if(r&&s.crossing?.phase==='contact'){
      if(r.validated)actions.b=ref('bus.action.board',{name:literal(r.name)})
      else if(!s.reader)actions.c=fixed('bus.action.reader')
      else actions.f=ref('bus.action.retry',{media:media()})
    }
    if(!closed&&!s.crossing){
      if(!s.driving){
        actions.o=s.doors?fixed('bus.action.close'):fixed('bus.action.open')
        if(s.doors&&r){
          if(exit(s))actions.b=ref('bus.action.exit',{name:literal(r.name)})
          else if(!r.asked)actions.t=ref('bus.action.talk',{name:literal(r.name)})
          else if(!r.accepted)actions.a=fixed('bus.action.offer')
          else if(!r.validated)actions.f=ref('bus.action.present',{media:media()})
          else actions.b=ref('bus.action.board',{name:literal(r.name)})
        }
        if(s.doors&&(s.ramp||r?.aid))actions.r=s.ramp?fixed('bus.action.stow'):fixed('bus.action.deploy')
        if(!s.stop&&s.seconds<135)actions.h=fixed('bus.action.hold')
        if(s.obstructed||!s.reader)actions.c=fixed('bus.action.clear')
      }
      if(!s.doors)actions.g=s.driving?s.rolling?fixed('bus.action.brake'):fixed('bus.action.resume'):s.stop===7?fixed('bus.action.handover'):fixed('bus.action.depart')
    }
    actions.v=fixed('bus.action.view');actions.l=fixed('bus.action.leave')
    const id=JSON.stringify([textRevision(),actions,canLeave(s)])
    if(prev===id)return
    prev=id
    const keys=Object.keys(actions)
    const retain=buttons.children.length===keys.length&&keys.every((key,i)=>(buttons.children[i] as HTMLElement).dataset.command===key)
    if(!retain)buttons.replaceChildren()
    for(const [i,k] of keys.entries()){
      const b=retain?buttons.children[i] as HTMLButtonElement:document.createElement('button')
      b.dataset.command=k
      b.textContent=phrase(ref('bus.panel.control',{key:literal(k.toUpperCase()),action:literal(phrase(actions[k]))}))
      b.style.cssText='margin:4px 3px 0;padding:10px 12px;background:#ffcf36;color:#192123;border-radius:5px'
      b.disabled=k==='l'&&!canLeave(s)
      if(b.disabled)b.style.opacity='.45'
      if(!retain){b.onclick=()=>command(k);buttons.append(b)}
    }
  }
  addEventListener('keydown',e=>{
    if(panel.inert)return
    const k=e.key.toLowerCase()
    if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&k.length===1&&'orbhcgvltaf'.includes(k)){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)command(k)}
  },true)
  addEventListener('pagehide',save)
  let posted=false
  function tick(dt:number){
    if(s.crossing&&dt){
      const f=s.crossing.f
      message=crossingText(s,dt)??message
      if(f!==s.crossing?.f)save()
    }
    const line=route[Math.min(6,s.stop)],f=s.stop===7?1:s.progress
    const pos=line.getPointAt(f),dir=line.getPointAt(Math.min(1,f+3/line.getLength())).sub(line.getPointAt(Math.max(0,f-3/line.getLength()))).normalize()
    const yaw=Math.atan2(-dir.z,dir.x)
    const [u,v]=busway.uv(pos.x,pos.z)
    const ground=phys.plan.terrain
    const approach=(s.stop===0||s.stop>=6)&&v>2&&v<21
    const asphalt=ground.finished(pos.x,pos.z)
    const y=!approach?asphalt:u>=-36?entryGrade(u,v)+.042:
      T.MathUtils.lerp(asphalt,crossingGrade(v)+.004,T.MathUtils.smoothstep(u,-54,-48))
    coach.position.set(pos.x,y,pos.z);coach.rotation.y=yaw
    const dist=Math.hypot(pos.x-33.165,pos.z+409.058)
    const ahead=(x:number,z:number)=>{const a=x-pos.x,b=z-pos.z,t=a*dir.x+b*dir.z
      return t>0&&t<11&&Math.abs(a*dir.z-b*dir.x)<2.23}
    const merging=s.progress*line.getLength()<27&&s.stop>0
    const passing=merging&&traffic.visible.some(d=>
      passingCoach(d.x-pos.x,d.z-pos.z,dir.x,dir.z,d.rx,d.rz))
    const junction=Math.hypot(pos.x-5,pos.z+398)
    const outbound=s.stop===0&&pos.x>7&&pos.z< -391
    const turn=outbound&&junction<60||s.stop===6&&junction<46&&pos.x<23
    const clearing=turn&&(outbound?pos.x>33&&dist>13&&dist<18:pos.z< -409&&junction<22)&&traffic.visible.some(d=>
      (d.rz<-.6||outbound&&d.rz>.6)&&Math.hypot(d.x-5,d.z+398)<14.8)
    const speed=line.getLength()/(due[Math.min(7,s.stop+1)]-due[Math.min(6,s.stop)])
    const crossing=s.driving&&crowd.selected.some(r=>{
      if(!r.route||Math.abs(r.y-y)>2.5)return false
      const dx=r.x-pos.x,dz=r.z-pos.z,v=r.route.speed*r.route.moving
      const vx=-v*Math.sin(r.a),vz=-v*Math.cos(r.a)
      return pedestrianAhead(dx*dir.x+dz*dir.z,dz*dir.x-dx*dir.z,
        vx*dir.x+vz*dir.z,vz*dir.x-vx*dir.z,speed)
    })
    wait=s.driving&&(crossing||clearing||passing||((dist>13&&dist<18&&transit.closed(1)&&(pos.x-33.165)*dir.x<0)||traffic.visible.some(d=>ahead(d.x,d.z))))
    if(s.driving&&dt){advance(s,dt,wait);if(!s.driving)message=arrival();save()}
    p.x=pos.x;p.y=y+.26;p.z=pos.z
    traffic.bus={x:p.x,z:p.z,dx:dir.x,dz:dir.z,turn,outbound}
    crowd.coach={...traffic.bus,dt,y}
    phys.vehicles.box(p.x,p.z,12.19,2.66,yaw,y,3.1)
    if(s.owner==='relief'&&!posted){display.change(copy('bus.sign.station'));posted=true}
    for(const door of doors)door.visible=!s.doors
    belt.visible=s.residents[1].status==='aboard'&&s.crossing?.index!==1
    ramp.visible=s.ramp
    if(s.ramp)fitRamp()
    cash.visible=card.visible=false
    driver.pose({x:5.15,y:.259,z:-.697,heading:-Math.PI/2,phase:0,elapsed:p.elapsed,moving:0,running:0,grounded:true,land:0,vy:0},()=>.259,true,'seated')
    importSeat(driver,8,p.elapsed)
    let n=0
    people.forEach((a,i)=>{
      const r=s.residents[i],inside=r.status==='aboard',arrived=r.status==='arrived'&&r.to===s.stop&&!s.driving
      a.group.visible=inside||arrived||(!s.driving&&r.from===s.stop&&r.status==='waiting'&&r.ready<=s.seconds)
      if(!a.group.visible)return
      const seat=[-3.63,1.064,-4.414,-.576,-1.574][i]
      const platform=s.stop===0||s.stop===7?.118:.135
      const cross=s.crossing?.index===i?s.crossing:null
      let x=inside?seat:arrived?-1.551:5.278-1.21*(cross?0:n++)
      let z=inside?-.549:3.23
      let h=inside?x< -3?.773:.259:platform
      let heading=inside?-Math.PI/2:arrived?Math.PI:0
      if(cross&&!r.aid){
        const t=cross.out?1-cross.f:cross.f
        const door=cross.out?-1.551:5.278
        const distance=Math.abs(seat-door)
        const total=3.23+distance+.549
        const contact=readerProgress(r)
        const d=cross.out?t*total:t<contact?t/contact*3.68:3.68+(total-3.68)*(t-contact)/(1-contact)
        x=door+Math.sign(seat-door)*T.MathUtils.clamp(d-3.23,0,distance)
        z=Math.max(0,3.23-d)-Math.max(0,d-3.23-distance)
        h=T.MathUtils.lerp(.259,platform,T.MathUtils.clamp((z-1.24)/1.22,0,1))+
          .514*T.MathUtils.clamp((-x-2.221)/.87,0,1)
        heading=d<3.23?0:d<3.23+distance?Math.sign(door-seat)*Math.PI/2:0
        if(cross.out)heading+=Math.PI
        else z+=.36*Math.max(0,1-Math.abs(d-3.68)/.7)
      }else if(s.crossing&&!inside&&!arrived)x-=1.21*(1-s.crossing.f)
      if(r.aid){
        const f=cross?(cross.out?1-cross.f:cross.f):inside?1:0
        const pose=wheelchair(f,s.stop===0?.118:.135)
        x=pose.x;z=pose.z;heading=pose.heading
        h=surface(x,z)
        for(const wheel of wheels){
          const side=wheel.name.endsWith('-1')?-.308:.308
          const axle=wheel.name.startsWith('Rear')?.091:-.27
          wheel.position.y=surface(x+side*Math.cos(heading)+axle*Math.sin(heading),
            z+axle*Math.cos(heading)-side*Math.sin(heading))-h
        }
        if(!inside&&!arrived&&!cross){
          const front=s.crossing
          const step=front?.index===0?front.f:s.residents[0].status==='waiting'?0:1
          x-=1.21*(1-step)
        }
      }
      a.pose({x,y:h,z,heading,phase:p.elapsed*2,elapsed:p.elapsed,moving:cross&&cross.phase!=='contact'&&!r.aid?1:0,running:0,grounded:true,land:0,vy:0},()=>h,true,inside&&!cross||r.aid?'seated':'walk')
      if(inside&&!cross&&!r.aid)importSeat(a,8,p.elapsed)
      if(cross&&!cross.out&&cross.phase){
        const remaining=(readerProgress(r)-cross.f)*(r.aid?14:9)
        if(remaining<.85&&remaining>-.35){
          const item=r.media==='cash'?cash:card
          item.visible=true
          const reach=1-T.MathUtils.clamp(remaining/.85,0,1)
          const target=new T.Vector3(readerX+.056,item===cash?1.243:1.366,.66)
          const {ArmL:arm,ForeL:fore,HandL:hand}=a.bones
          const local=(bone:T.Bone)=>coach.worldToLocal(bone.getWorldPosition(new T.Vector3()))
          const wrist=local(hand).lerp(target,reach)
          // Solve in each joint's parent frame so the hand follows the payment.
          for(let pass=0;pass<7;pass++){
            for(const joint of [fore,arm]){
              const parent=joint.parent!
              const toJoint=(v:T.Vector3)=>parent.worldToLocal(coach.localToWorld(v)).sub(joint.position).normalize()
              const delta=new T.Quaternion().setFromUnitVectors(toJoint(local(hand)),toJoint(wrist.clone()))
              joint.quaternion.premultiply(delta)
            }
          }
          item.position.copy(local(hand)).lerp(target,reach)
          item.position.x-=.056
          item.position.z+=.032
        }
      }
    })
    ui()
  }
  function camera(cam:T.PerspectiveCamera){
    const moving=s.crossing
    const chairView=view===0&&moving&&s.residents[moving.index].aid
      ?wheelchair(moving.out?1-moving.f:moving.f,.135):null
    const aisle=chairView&&chairView.z<1.24||belt.visible&&s.ramp&&view===0
    const eye=aisle?chairView?[Math.max(-1.8,chairView.x-3.2),2.19,-.32]:[-.68,1.57,-.29]:view===1?[17,12,21]:view===2?[-13,6,-4]:s.driving?[-11,5.5,-2.7]:s.stop===5?[4,1.6,3.1]:[10,2.1,6.1]
    const target=aisle?[chairView?.x??.51,1,chairView?.z??.81]:view===1?[0,0,0]:s.driving?[6,1,0]:view===2?[0,1,0]:s.stop===5?[0,1.25,1.35]:[4,.72,1]
    if(view===0&&(card.visible||cash.visible)){
      eye.splice(0,3,3.56,1.64,-.39)
      target.splice(0,3,4.63,1.34,.56)
    }
    coach.updateMatrixWorld()
    cam.position.copy(coach.localToWorld(new T.Vector3(...eye)))
    cam.lookAt(coach.localToWorld(new T.Vector3(...target)))
    cam.updateMatrixWorld()
  }
  function refreshText(){
    display.change(copy(s.owner==='relief'?'bus.sign.station':'bus.sign.ring'))
    ui()
  }
  return {s,tick,camera,coach,chair,clock:clockBinding,refreshText}
}

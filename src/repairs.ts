import {label as words,choice as option} from './things/localized-text-system/city.ts'
import {fixed,english} from './things/localized-text-system/screen.ts'
import {ConeGeometry,Mesh,MeshBasicMaterial} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Bounds} from './physics.ts'
import {local,type Pt} from './geo.ts'
import type {Connections} from './connections.ts'
import type {Interiors} from './interiors.ts'
import type {Room} from './room.ts'
import type {Resident} from './crowd.ts'

export const shop=2100280112,clerk=312941944880
export type Phase='fire'|'secured'|'offer'|'helper'|'contractor'|'inspection'|'open'
export type Incident={phase:Phase,seconds:number,step:number,budget:number,kit:'shop'|'helper'|'contractor'|'installed',paid:boolean}
export function incident():Incident{return {phase:'fire',seconds:0,step:0,budget:30,kit:'shop',paid:false}}
const offerPage='lester-repair-offer'
const door:Pt=[499.9443,-637.9174],angle=-2.6480065124
const at=(u:number,v:number)=>local(...door,angle,u-1.92159,v-4.907)
const exit:Pt[]=[[2.55,-.31],[1.92159,3.5],[1.92159,7.5]]
const routes:Pt[][]=[[[.997,-2.389],[2.55,-2.389],...exit,[-2.5,8]],[[-1.38925,.14],...exit,[-1,8.7]]]
export function evacuation(i:number,seconds:number){
  const path=routes[i]
  let distance=Math.max(0,seconds-(i?1.6:0))*1.58
  for(let j=1;j<path.length;j++){
    const [u,v]=path[j-1],dx=path[j][0]-u,dz=path[j][1]-v,len=Math.hypot(dx,dz)
    if(distance<len)return {pos:at(u+dx*distance/len,v+dz*distance/len),a:angle+Math.atan2(-dx,-dz),walking:true}
    distance-=len
  }
  return {pos:at(...path[path.length-1]),a:angle-1.3,walking:false}
}
export class Repairs {
  private offerBody?:HTMLElement
  gate=new Bounds()
  city:Connections
  rooms:Interiors
  constructor(city:Connections,rooms:Interiors){
    this.city=city;this.rooms=rooms
    rooms.repair=()=>this.job?.phase==='fire'&&this.job.seconds<3?'alarm':this.job?.phase
    rooms.fitted=()=>(this.job?.step??0)>=2
    city.crowd.evacuate=(r,i)=>this.resident(r,i)
    const charge=city.life.charge!
    city.life.charge=(type,q)=>{
      if(this.inside){
        if(this.closed)return false
        if(!this.job&&city.clock()>=1140&&city.clock()<1200){
          city.state.data.lester=incident()
          city.life.stand(city.p)
          city.close()
          this.refresh()
          city.state.record(words('repairs.history.kitchen-fire-order-cancelled'))
          city.notify(words('repairs.notice.fire-alarm-leave-by-the-front-door-meet-the'))
          return false
        }
      }
      return charge(type,q)
    }
    this.gate.line(local(...door,angle,-.75,-.04),local(...door,angle,.75,-.04),.34,12,16)
    this.access()
  }
  get job(){return this.city.state.data.lester}
  get inside(){return this.rooms.active?.l.b.id===shop}
  get closed(){return !!this.job&&this.job.phase!=='open'}
  get locked(){return this.closed&&!this.inside&&this.job?.phase!=='helper'}
  access(){this.rooms.phys.closure=this.locked?this.gate:undefined}
  refresh(){
    this.city.reconcileRepairs?.(this.job)
    const rooms=this.rooms
    this.access()
    for(const [l,r] of rooms.live)if(l.b.id===shop){
      const active=r===rooms.active,visible=r.group.visible
      rooms.unload(r)
      const next=rooms.load(l)
      next.setVisible(visible)
      if(active)rooms.enter(next)
      break
    }
    this.city.crowd.next=0
  }
  resident(r:Resident,i:number){
    if(!this.closed||i>1)return
    const j=this.job!,{pos,a,walking}=evacuation(i,j.phase==='fire'?j.seconds:20)
    r.usualAction??=r.action
    r.x=pos[0];r.z=pos[1];r.a=a;r.action=walking?'walk':'talk'
    r.y=this.rooms.phys.plan.at(r.x,r.z)?.b.id===shop?12.752:this.rooms.phys.plan.floor(r.x,r.z)
    r.evacuating=walking
    r.rank=Math.hypot(this.city.p.x-r.x,this.city.p.z-r.z)-12
  }
  transition(phase:Phase,message:ReturnType<typeof fixed>){
    const j=this.job!
    j.phase=phase;j.seconds=0
    this.city.state.save()
    this.refresh()
    if(this.distance(door)<22)this.city.notify(message)
  }
  distance([x,z]:Pt){return Math.hypot(this.city.p.x-x,this.city.p.z-z)}
  tick(dt:number){
    const j=this.job
    if(!j||!this.closed)return
    this.access()
    if(dt<=0)return
    const before=Math.floor(j.seconds)
    if(j.phase==='helper')return
    j.seconds+=dt
    if(j.phase==='fire'&&before<3&&j.seconds>=3)this.refresh()
    if(j.phase==='fire'&&!evacuation(0,j.seconds).walking&&!evacuation(1,j.seconds).walking&&!this.inside&&this.distance(door)>.85)
      this.transition('secured',fixed('repairs.status.out'))
    else if(j.phase==='secured'&&j.seconds>=6)
      this.transition('offer',fixed('repairs.status.clerk'))
    else if(j.phase==='offer'&&j.seconds>=90){
      const c=this.city
      if(this.offerBody&&c.open&&c.panel.dataset.page===offerPage&&c.panel.contains(this.offerBody))c.close()
      this.assign(false)
    }
    else if(j.phase==='contractor'&&j.seconds>=12&&!this.inside)this.finish()
    else if(j.phase==='inspection'&&j.seconds>=5&&!this.inside&&this.distance(door)>.85)
      this.transition('open',fixed('repairs.status.open'))
    else if(before!==Math.floor(j.seconds))this.city.state.save()
  }
  available(){
    const c=this.city,d=c.state.data
    return (!c.activity||c.allows('work','work',1))&&!d.item&&!d.work&&!d.custody&&!c.out&&!c.life.product&&!c.otherDuty()&&!c.drive.car&&
      !['working','meal','training'].includes(d.employment?.phase??'')&&c.crowd.encounters.carrying===undefined
  }
  facing([x,z]:Pt){
    const {p,cam}=this.city
    return (p.x-x)*Math.sin(cam.yaw)+(p.z-z)*Math.cos(cam.yaw)>.45*this.distance([x,z])
  }
  talk(){
    const c=this.city,r=c.crowd.selected.find(n=>n.id===clerk)
    return r&&!this.inside&&!c.crowd.encounters.active.has(clerk)&&c.near(r,2.3)&&this.facing([r.x,r.z])
  }
  inReach(){
    const table=at(.704,1.412),{p,life}=this.city
    return this.distance(table)<=1.82&&this.facing(table)&&life.visible(p,this.rooms.phys,table[0],p.y-.5,table[1])
  }
  anchor(){
    if(this.talk()){
      const r=this.city.crowd.selected.find(n=>n.id===clerk)!
      return {id:'clerk',x:r.x,y:r.y,z:r.z,height:1.34,reach:2.3}
    }
    if(this.inside){
      if(this.job?.phase!=='helper'||!this.inReach())return
      const [x,z]=at(.704,1.412)
      return {id:'table',x,y:this.city.p.y,z,height:.92,reach:1.82}
    }
    return {id:'door',x:door[0],y:this.city.p.y,z:door[1],height:1.1,reach:2.4}
  }
  prompt(){
    const text=this.promptText()
    return text&&english(text)
  }
  promptText(){
    const j=this.job
    if(!j||!this.closed||this.city.drive.car||this.city.life.seat)return
    if(this.inside){
      if(j.phase==='helper'){
        if(this.inReach())
          return [fixed('interaction.repairs.measure'),fixed('interaction.repairs.table'),fixed('interaction.repairs.chairs'),fixed('interaction.repairs.retry-pay')][j.step]
        return fixed('interaction.repairs.face')
      }
      return j.phase==='fire'?fixed('interaction.repairs.fire'):fixed('interaction.repairs.exit')
    }
    if((j.phase==='offer'||j.phase==='helper')&&this.talk())return j.step===3?fixed('interaction.repairs.retry-pay'):fixed('interaction.repairs.talk')
    if(this.distance(door)<2.4&&this.locked){
      if(j.phase==='offer')return fixed('interaction.repairs.closed')
      if(j.phase==='fire')return fixed('interaction.repairs.alarm')
      return j.phase==='inspection'?fixed('interaction.repairs.inspection'):fixed('interaction.repairs.busy')
    }
  }
  act(){
    const j=this.job,label=this.promptText(),c=this.city
    if(!j||!label)return false
    if(j.phase==='helper'&&j.step===3){
      if(this.inside?this.inReach():this.talk())this.finish()
      else c.notify(label)
      return true
    }
    if((j.phase==='offer'||j.phase==='helper')&&this.talk()){
      c.state.remember(clerk).met=true
      c.state.save()
      const leave=()=>c.close()
      if(j.phase==='helper')c.show(words('repairs.page.clerk'),words('repairs.dialogue.your-kit-is-reserved-finish-the-table-insid'),[option(words('repairs.choice.return-kit'),()=>{leave();if(this.talk()&&j.phase==='helper')this.assign(false)}),option(words('repairs.choice.leave'),leave)])
      else this.showOffer(words('repairs.dialogue.the-crew-replaced-the-screen-and-wall-i-sti'),[
        option(words('repairs.choice.offer-to-work'),()=>{
          if(!this.talk()||j.phase!=='offer')return leave()
          if(!this.available()||c.state.remember(clerk).trust<0){
            leave();c.notify(words('repairs.notice.i-need-a-trusted-helper-with-free-hands-and'));return
          }
          this.showOffer(words('repairs.dialogue.one-hour-30-take-our-kit-inside-and-face-th'),[
            option(words('repairs.choice.accept-kit'),()=>{leave();if(this.talk()&&this.available()&&j.phase==='offer')this.assign(true)}),
            option(words('repairs.choice.decline'),()=>{leave();if(this.talk()&&j.phase==='offer')this.assign(false)})])
        }),option(words('repairs.choice.leave'),leave)])
    }else if(this.inside&&j.phase==='helper'&&this.inReach()){
      const [u,v]=this.rooms.active!.toRoom([c.p.x,c.p.z])
      if(!this.available()||!c.p.grounded||Math.abs(u-.704)<1.04&&Math.abs(v-1.412)<1.11){
        c.notify(words('repairs.notice.clear-the-footprint-and-free-your-hands'));return true
      }
      if(c.elapse&&!c.elapse(20,'repair'))return true
      j.step++
      if(!c.elapse)c.setMinute((c.clock()+20)%1440)
      if(j.step===3)this.finish()
      else{
        if(j.step===2)this.refresh()
        c.state.save()
        c.notify(j.step===1?words('repairs.notice.measurements-recorded-20-minutes'):words('repairs.notice.table-fitted-check-the-four-chairs'))
      }
    }else c.notify(label)
    return true
  }
  private showOffer(text:ReturnType<typeof words>,choices:Parameters<Connections['show']>[2]){
    const c=this.city
    c.show(words('repairs.page.clerk'),text,choices,offerPage)
    this.offerBody=c.panel.querySelector('p')??undefined
  }
  assign(helper:boolean){
    const j=this.job!
    if(j.phase!=='offer'&&(helper||j.phase!=='helper'||j.step===3))return
    this.offerBody=undefined
    j.kit=helper?'helper':'contractor'
    this.transition(j.kit,helper?fixed('repairs.status.reserved'):fixed('repairs.status.booked'))
  }
  finish(){
    const j=this.job!,c=this.city
    if(j.phase!=='contractor'&&(j.phase!=='helper'||j.step!==3))return
    if(j.kit!==j.phase||j.budget!==30)return
    // The wallet checkpoints the completed job during record. A refused wage
    // leaves step 3 intact so claiming it again never repeats the final work.
    const d=c.state.data,prior={...j},jobs=d.jobs,trust=d.people[clerk]?.trust
    j.paid=j.kit==='helper'
    j.kit='installed';j.budget=0
    if(j.paid){d.jobs++;c.state.remember(clerk).trust++}
    j.phase='inspection';j.seconds=0
    const entry=j.paid?words('repairs.history.lester-table-repair'):words('repairs.history.lester-contractor-completed-repairs')
    if(!c.state.record(entry,j.paid?30:0,'Lester')&&j.paid){
      Object.assign(j,prior)
      d.jobs=jobs
      if(trust!==undefined)d.people[clerk].trust=trust
      else delete d.people[clerk]
      c.state.save()
      c.notify(words('repairs.notice.pay-refused'))
      return
    }
    this.refresh()
    if(this.distance(door)<22)c.notify(!j.paid?words('repairs.notice.inspection-underway'):
      this.inside?words('repairs.notice.paid-30-step-outside-for-inspection'):words('repairs.notice.paid-inspection'))
  }
}
export function barricade(r:Room){
  let disposed=false
  r.cleanup.push(()=>{disposed=true})
  const model=new GLTFLoader().loadAsync('/assets/repair-stand.glb').then(({scene})=>{
    scene.traverse(o=>{
      if(!('isMesh' in o))return
      const mesh=o as import('three').Mesh
      const mat=mesh.material as import('three').MeshStandardMaterial
      mat.emissive.copy(mat.color).multiplyScalar(.58)
      if(disposed){mesh.geometry.dispose();mat.dispose()}
      else r.cleanup.push(()=>mat.dispose())
    })
    if(disposed)return
    scene.position.set(1.92159,.006,5.18)
    r.group.add(scene)
  })
  r.ready=Promise.all([r.ready,model]).then(()=>{})
}

export function kitchenFire(r:Room){
  const colors=[0xff5819,0xff9b20,0xffdc67].map(color=>new MeshBasicMaterial({color}))
  const geometry=new ConeGeometry(1,1,7).translate(0,.5,0)
  for(let i=0;i<30;i++){
    const layer=i%3,flame=new Mesh(geometry,colors[layer])
    flame.position.set((Math.floor(i/3)-4.5)*.128,1.125,-3.91+.095*layer)
    const radius=.176-.034*layer
    flame.scale.set(radius,1,radius)
    r.group.add(flame)
    r.activity.animate((_,p)=>{
      const t=p.elapsed*8+i*2.71
      flame.scale.y=(1.06-.269*layer)*(.85+.21*Math.sin(t)+.15*Math.cos(t*1.64))
      flame.rotation.z=.16*Math.cos(t*.77)
    })
  }
  r.cleanup.push(()=>colors.forEach(m=>m.dispose()))
}

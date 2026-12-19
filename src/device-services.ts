import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3,type Object3D} from 'three'
import type {Person} from './people.ts'
import {smooth} from './geo.ts'
import type {Connections} from './connections.ts'
import {account,arrange,equipment,message,models,openDesk,settle,type Model} from './device-market.ts'
import {firstName} from './city-state.ts'
type Choice=[string,()=>void,boolean?]
type Resident=Connections['crowd']['selected'][number]
const distance=(a:{x:number,z:number},b:{x:number,z:number})=>Math.hypot(a.x-b.x,a.z-b.z)
export class Devices {
  city:Connections
  client:'Phone'|'Laptop'|'Computer'='Phone'
  conversations?:{unread:()=>number,open:()=>void,qa?:unknown}
  terminal=false
  day=()=>1
  pending?:{key:Model,id:number,version:number,start:number}
  inspecting?:{id:number,key:Model}
  rival?:{id:number,seller:number,key:Model,view:NonNullable<Devices['inspecting']>,version:number,
    start:number,last:number,home:{x:number,z:number},focus:{x:number,z:number},x:number,z:number,paid?:{at:number,offset:Vector3}}
  notebook?:Object3D
  mobile?:Object3D
  working?:Object3D
  constructor(city:Connections){
    this.city=city
    new GLTFLoader().load('/assets/device-models.glb',({scene})=>{
      this.notebook=scene.getObjectByName('Notebook')
      this.mobile=scene.getObjectByName('Mobile')
      this.working=scene.getObjectByName('Working')
      for(const obj of scene.children)obj.visible=false
      city.scene.add(scene)
    })
  }
  get handoff(){
    const {rival,pending,city}=this
    if(rival&&this.inspecting===rival.view)return {start:rival.start,...rival.home,market:rival.focus}
    if(pending){
      const seller=city.crowd.selected.find(n=>n.id===pending.id)
      if(seller)return {start:pending.start,x:city.p.x,z:city.p.z,market:seller}
    }
  }
  get a(){return account(this.city.state)}
  get laptop(){return this.a.offers.fold?.buyer==='player'&&this.city.state.property?.online('fold')!==false}
  get pc(){
    const {life,p}=this.city
    return !!life.seat&&Math.abs(p.y-6.788)<.6&&distance(p,{x:-19.936,z:47.16})<.85
  }
  get here(){
    const {left}=this.a,p=this.city.p
    return left&&this.pc&&distance(p,left)<.85&&Math.abs(p.y-left.y)<.6
  }
  use(client:Devices['client']){
    this.client=client
    this.city.panel.className=''
    this.city.phone()
  }
  access(){
    const c=this.city,a=this.a,choices:Choice[]=[]
    if(this.client==='Phone'&&(a.left||a.revoked||c.state.property?.online('phone')===false)){
      if(c.state.data.health&&c.recovery)choices.push(['Rest',c.recovery])
      if(this.laptop)choices.push(['Open laptop',()=>this.use('Laptop')])
      if(this.here)choices.push(['Pick up phone',()=>{delete a.left;c.state.record('Picked up phone');c.phone()}])
      if(this.pc&&(this.terminal||a.authorization===a.phone))choices.push(['Use computer',()=>{
        delete a.authorization;this.terminal=true;c.state.save();this.use('Computer')
      }])
      c.show('Devices',a.left?'Phone left at Dana Porter · Middle workstation west of the lobby':'Phone signed out · Use your laptop or ask at Dana Porter IST',choices)
      return true
    }
    return false
  }
  options(choices:Choice[]){
    const a=this.a,c=this.city
    const personal=this.conversations?.unread()
    choices.push(['Messages'+(a.inbox.some(m=>!m.read)?' · New':'')+(personal?' · '+personal+' personal':''),()=>this.inbox()])
    if(this.client==='Phone'){
      if(this.laptop)choices.push(['Open laptop',()=>this.use('Laptop')])
      if(this.pc)choices.push(['Leave phone on desk',()=>{
        const {x,y,z}=c.p
        a.left={x,y,z};c.state.record('Left phone at Dana Porter');c.mobile?.sync();c.close()
      }])
    }else{
      if(a.left&&!a.revoked)choices.push(['Sign out phone',()=>{
        a.revoked=true;message(a,'Phone access revoked');c.state.save();c.phone()
      }])
      if(!a.left&&a.revoked)choices.push(['Pair phone',()=>{
        a.revoked=false;delete a.authorization;message(a,'Phone paired');c.state.save();this.use('Phone')
      }])
      choices.push(['Check phone',()=>this.use('Phone')])
    }
  }
  inbox(index=0){
    if(!index)this.city.remote() // Stored receipts remain available offline.
    const a=this.a,c=this.city,m=a.inbox[index],choices:Choice[]=[]
    if(m){m.read=true;c.state.save()}
    if(index+1<a.inbox.length)choices.push(['Older',()=>this.inbox(index+1)])
    if(index)choices.push(['Newer',()=>this.inbox(index-1)])
    choices.push(['Back',()=>c.phone()])
    if(this.conversations)choices.push(['Conversations',this.conversations.open])
    c.show('Messages',m?.text??'No messages yet',choices)
  }
  nearby(){
    if(!this.city.remote())return
    const c=this.city
    const choices:Choice[]=[]
    for(const stop of [...c.stops].sort((a,b)=>distance(c.p,a)-distance(c.p,b))){
      choices.push([stop.place+' · '+c.bearing(stop),()=>this.search(undefined,stop.id)])
    }
    choices.push(['Back',()=>c.listings()])
    c.show('Search by location','Nearest first',choices)
  }
  search(laptop?:boolean,seller?:number){
    if(!this.city.remote())return
    const c=this.city,a=this.a,choices:Choice[]=[]
    for(const key of models){
      const item=equipment[key],s=c.stops[item.stop],sale=a.offers[key]
      if(!s||sale?.buyer!==undefined||(seller!==undefined?s.id!==seller:(key==='fold')!==laptop))continue
      choices.push([item.name+' · $'+item.price,()=>{
        const short=item.price-c.state.data.cash
        const actions:Choice[]=[[sale?'Cancel meeting':'Message '+firstName(s.id),()=>{
          if(!c.remote())return
          if(sale){delete a.offers[key];message(a,'Cancelled · '+item.name);c.state.save()}
          else if(!arrange(c.state,key,s)){c.show('No reply','Seller unavailable',[['Back',()=>c.listings()]]);return}
          this.search(laptop,seller)
        }],['Find work',()=>c.jobs()],['Back',()=>c.listings()]]
        c.show(item.name,firstName(s.id)+' · '+s.place+' · '+c.bearing(s)+'\n'+item.details+'\n$'+item.price+(short>0?' · $'+short+' short':''),actions)
      }])
    }
    const count=choices.length
    choices.push(['Back',()=>c.listings()])
    c.show(seller!==undefined?c.stops.find(s=>s.id===seller)!.place:laptop?'Used laptops':'Used phones',count?'Meet in person · No deposit':'No listings nearby',choices)
  }
  conversation(r:Resident,choices:Choice[]){
    const c=this.city,a=this.a
    if(c.state.remember(r.id).trust<0)return
    if((a.left||a.revoked)&&!r.route&&Math.abs(r.y-6.788)<.1&&distance(r,{x:-2.441,z:37.668})<.15){
      choices.push(['Ask about access',()=>{
        if(!c.near(r)||c.crowd.hold!==r.id)return c.close()
        if(!openDesk(this.day(),c.clock()))return c.talk(r,'IST hours · Weekdays 9:00, weekends 12:30. We close at 20:30.')
        a.revoked=true;a.authorization=a.phone;c.state.record('IST · Computer access')
        c.talk(r,'I signed your phone out. Use the middle computer west of the lobby to pair it again.')
      }])
    }
    for(const key of models){
      const sale=a.offers[key],item=equipment[key]
      if(!sale||sale.buyer!==undefined||sale.seller.id!==r.id)continue
      choices.push(['Inspect '+item.name,()=>{
        const valid=()=>c.facing(r)&&c.crowd.hold===r.id&&a.offers[key]===sale&&sale.buyer===undefined
        if(!valid())return c.close()
        this.inspecting={id:r.id,key}
        c.show(firstName(r.id),'I need $'+item.price+' for the '+item.name+'. '+item.details+'. Another buyer may take it if you pass.',[
          ['Offer $'+item.price,()=>{
            if(!valid())return c.close()
            if(c.state.data.cash<item.price)return c.talk(r,'You’re $'+(item.price-c.state.data.cash)+' short. I can wait.')
            if(a.left||a.revoked)return c.talk(r,'Bring your signed-in phone for pairing.')
            if(distance(c.p,r)>1.12)return c.talk(r,'Step closer so I can pass it over.')
            c.show(firstName(r.id),'That works. Ready to pay?',[['Pay $'+item.price,()=>{
              if(!valid())return c.close()
              this.pending={key,id:r.id,version:sale.version,start:c.p.elapsed}
              c.crowd.greeting={id:r.id,time:c.p.elapsed}
              c.show(firstName(r.id),'Checking payment…',[['Leave',()=>c.close()]])
            }],['Leave',()=>c.close()]])
          }],['Pass',()=>{
            const rival=c.crowd.selected.find(n=>n.id!==r.id&&n.action==='talk'&&!n.route&&c.near(n,4)&&
              distance(n,r)<3&&!c.crowd.encounters.active.has(n.id)&&c.life.visible(r,c.crowd.phys,n.x,n.y,n.z))
            if(!valid()||!rival||!this.inspecting||this.rival)return c.close()
            const {x,z,id}=rival,start=c.p.elapsed
            this.rival={id,x,z,home:{x,z},focus:{x:r.x,z:r.z},start,last:start,seller:r.id,key,version:sale.version,view:this.inspecting}
            c.show(firstName(r.id),firstName(id)+' is interested',[['Leave',()=>c.close()]])
          }],['Leave',()=>c.close()]])
      }])
    }
  }
  // Standing neighbours are sampled afresh by Crowd.find. Keep the walk
  // independent of those snapshots, including the walk back after Leave.
  private approach(){
    const q=this.rival
    if(!q)return
    const c=this.city,{crowd,p}=c,now=p.elapsed,t=now-q.start
    const seller=crowd.selected.find(n=>n.id===q.seller)
    const buyer=crowd.selected.find(n=>n.id===q.id)
    const sale=this.a.offers[q.key]
    const active=this.inspecting===q.view
    if(!buyer?.actor||crowd.encounters.active.has(q.id)||(crowd.flee.get(q.id)??0)>now){
      this.rival=undefined
      if(active)c.close()
      return
    }
    const dt=Math.max(0,now-q.last)
    q.last=now
    const giver=seller?.actor?.person
    const going=active&&seller&&giver&&c.facing(seller)&&crowd.hold===seller.id&&
      c.near(buyer,4)&&Math.abs(buyer.y-seller.y)<.22&&p.grounded&&!c.life.motion&&
      !c.state.data.custody&&sale?.version===q.version&&sale.seller.id===seller.id&&
      sale.buyer===(q.paid?q.id:undefined)&&c.state.remember(seller.id).trust>=0&&
      c.life.visible(seller,crowd.phys,q.x,buyer.y,q.z)&&t<3
    if(active&&!going)c.close()
    const target=going?seller:q.home
    const d=distance(q,target)
    const step=Math.min(dt*.84,Math.max(0,d-(going ? .81 : 0)))
    const a=Math.atan2(q.x-target.x,q.z-target.z)
    if(step||going&&!q.paid){
      const x=q.x-step*Math.sin(a),z=q.z-step*Math.cos(a)
      const [u,v]=crowd.phys.move(q.x,q.z,buyer.y,x-q.x,z-q.z)
      if(Math.hypot(x-u,z-v)>.001||distance({x,z},p)<.56||
        crowd.selected.some(r=>r.id!==q.id&&Math.abs(r.y-buyer.y)<.6&&distance(r,{x,z})<.52)){
        if(going)c.close()
        else this.rival=undefined
        return
      }
      q.x=x;q.z=z
    }
    buyer.x=q.x;buyer.z=q.z;buyer.a=a
    const person=buyer.actor.person
    person.pose({x:q.x,y:buyer.y,z:q.z,heading:a,elapsed:now,phase:distance(q,q.home)*4,
      moving:step?1:0,land:0,vy:0,grounded:true,running:0},()=>buyer.y)
    if(!going){
      if(distance(q,q.home)<.001)this.rival=undefined
      return
    }
    const obj=q.key==='fold'?this.notebook:this.mobile
    if(!obj){c.close();return}
    const turn=smooth(0,.55,t)
    const angle=a+Math.PI
    seller.a=Math.atan2(seller.x-p.x,seller.z-p.z)
    seller.a+=Math.atan2(Math.sin(angle-seller.a),Math.cos(angle-seller.a))*turn
    giver.group.rotation.y=seller.a
    const reach=smooth(.48,1.12,t)
    const take=q.paid?smooth(0,.57,now-q.paid.at):0
    const point=new Vector3(seller.x-.405*Math.sin(seller.a),seller.y+1.21,seller.z-.405*Math.cos(seller.a))
    point.x+=take*.16*Math.sin(a)
    point.z+=take*.16*Math.cos(a)
    point.y-=take*.14
    const hand=c.life.hands.present(giver,point,1-take)
    const grip=c.life.hands.present(person,point,reach)
    obj.visible=true
    obj.rotation.y=a+(q.key==='fold'?0:Math.PI/2)
    // Palm centre from the resident hand loft in tools/neighbours.py.
    const palm=(actor:Person)=>actor.bones.HandR.localToWorld(new Vector3(0,-.09,-.009))
    const from=palm(giver),to=palm(person)
    const gap=hand.distanceTo(grip)
    obj.position.copy(hand)
    obj.position.y=from.y
    if(q.paid)obj.position.copy(to).addScaledVector(q.paid.offset,1-take)
    else obj.position.lerp(from.clone().lerp(to,.5),1-smooth(.035,.1,gap))
    obj.position.y+=.041
    const supported=(point:Vector3)=>{
      const {x,y,z}=obj.worldToLocal(point.clone())
      const laptop=q.key==='fold'
      return Math.abs(x)<(laptop ? .153 : .0375)&&Math.abs(z)<(laptop ? .103 : .0755)&&y<0&&y>-.05
    }
    if(q.paid){
      if(now-q.paid.at>.75){c.close();c.notify('Sold to '+firstName(q.id))}
    }else if(reach===1&&distance(buyer,seller)<.94&&gap<.035&&supported(from)&&supported(to)){
      if(settle(c.state,q.key,q.version,seller.id,q.id)){
        q.paid={at:now,offset:from.sub(to).multiplyScalar(.5)}
        c.show(firstName(seller.id),'Sold to '+firstName(q.id),[['Leave',()=>c.close()]])
      }else c.close()
    }
  }
  tick(avatar:Person){
    const c=this.city
    if(this.terminal&&!this.pc){this.terminal=false;if(this.client==='Computer')c.close()}
    const q=this.pending,view=this.inspecting
    if(this.notebook)this.notebook.visible=false
    if(this.working){
      this.working.visible=this.client==='Laptop'&&c.open&&this.pc
      this.working.position.set(-19.51,7.545,46.47)
      this.working.rotation.y=-1.107
    }
    if(this.mobile){
      this.mobile.visible=!!c.state.data.devices?.left&&distance(c.p,{x:-19.94,z:47.16})<12&&Math.abs(c.p.y-6.788)<.6
      this.mobile.position.set(-19.66,7.545,46.62)
      this.mobile.rotation.y=-1.107
    }
    this.approach()
    if(view&&this.rival?.view===view)return
    if(view&&this.inspecting){
      const seller=c.crowd.selected.find(n=>n.id===view.id),actor=seller?.actor?.person
      if(!seller||!c.facing(seller)||c.crowd.hold!==view.id)return c.close()
      const obj=view.key==='fold'?this.notebook:this.mobile
      if(actor&&obj){
        const t=q?c.p.elapsed-q.start:0
        const k=Math.min(.5,.4/distance(c.p,seller))+.09*smooth(0,1.2,t)
        const point=new Vector3(seller.x+(c.p.x-seller.x)*k,seller.y+1.16,seller.z+(c.p.z-seller.z)*k)
        const hand=c.life.hands.present(actor,point,1)
        obj.position.copy(hand)
        obj.position.y+=.036
        obj.rotation.y=c.p.heading
        obj.visible=true
        if(q){
          const grip=c.life.hands.present(avatar,point,smooth(.1,1.1,t))
          if(t>=1.5&&grip.distanceTo(hand)>.09){c.notify('Step closer for the handoff.');return c.close()}
        }
      }else if(q)return c.close()
    }
    if(!q)return
    const r=c.crowd.selected.find(n=>n.id===q.id)
    if(!r||!c.facing(r)||c.crowd.hold!==q.id||distance(c.p,r)>1.12||!c.p.grounded||c.life.motion||Math.abs(r.y-c.p.y)>.25||c.state.data.custody)return c.close()
    if(c.p.elapsed-q.start>=1.5){
      if(!c.allows('use','devices',1))return c.close()
      c.notify(settle(c.state,q.key,q.version,q.id,'player')?equipment[q.key].name+' paired':'Sale unavailable')
      c.close()
    }
  }
}

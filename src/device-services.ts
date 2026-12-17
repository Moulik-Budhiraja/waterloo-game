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
  terminal=false
  day=()=>1
  pending?:{key:Model,id:number,version:number,start:number}
  inspecting?:{id:number,key:Model}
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
  get a(){return account(this.city.state)}
  get laptop(){return this.a.offers.fold?.buyer==='player'}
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
    if(this.client==='Phone'&&(a.left||a.revoked)){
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
    choices.push(['Messages'+(a.inbox.some(m=>!m.read)?' · New':''),()=>this.inbox()])
    if(this.client==='Phone'){
      if(this.laptop)choices.push(['Open laptop',()=>this.use('Laptop')])
      if(this.pc)choices.push(['Leave phone on desk',()=>{
        const {x,y,z}=c.p
        a.left={x,y,z};c.state.record('Left phone at Dana Porter');c.close()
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
    const a=this.a,c=this.city,m=a.inbox[index],choices:Choice[]=[]
    if(m){m.read=true;c.state.save()}
    if(index+1<a.inbox.length)choices.push(['Older',()=>this.inbox(index+1)])
    if(index)choices.push(['Newer',()=>this.inbox(index-1)])
    choices.push(['Back',()=>c.phone()])
    c.show('Messages',m?.text??'No messages yet',choices)
  }
  nearby(){
    const c=this.city
    const choices:Choice[]=[]
    for(const stop of [...c.stops].sort((a,b)=>distance(c.p,a)-distance(c.p,b))){
      choices.push([stop.place+' · '+c.bearing(stop),()=>this.search(undefined,stop.id)])
    }
    choices.push(['Back',()=>c.listings()])
    c.show('Search by location','Nearest first',choices)
  }
  search(laptop?:boolean,seller?:number){
    const c=this.city,a=this.a,choices:Choice[]=[]
    for(const key of models){
      const item=equipment[key],s=c.stops[item.stop],sale=a.offers[key]
      if(!s||sale?.buyer!==undefined||(seller!==undefined?s.id!==seller:(key==='fold')!==laptop))continue
      choices.push([item.name+' · $'+item.price,()=>{
        const short=item.price-c.state.data.cash
        const actions:Choice[]=[[sale?'Cancel meeting':'Message '+firstName(s.id),()=>{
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
            const rival=c.crowd.selected.find(n=>n.id!==r.id&&c.near(n,4)&&distance(n,r)<3&&!c.crowd.encounters.active.has(n.id)&&c.life.visible(r,c.crowd.phys,n.x,n.y,n.z))
            if(valid()&&rival&&settle(c.state,key,sale.version,r.id,rival.id))c.talk(r,'I sold it to '+firstName(rival.id)+'.')
            else c.close()
          }],['Leave',()=>c.close()]])
      }])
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
    if(view){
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
      c.notify(settle(c.state,q.key,q.version,q.id,'player')?equipment[q.key].name+' paired':'Sale unavailable')
      c.close()
    }
  }
}

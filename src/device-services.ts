import {cents,choice,label,verbatim,type Line} from './things/localized-text-system/city.ts'
import {phrase,fixed} from './things/localized-text-system/screen.ts'
import {ref,resolve,type Reference} from './things/localized-text-system/index.ts'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3,type Object3D} from 'three'
import type {Person} from './people.ts'
import {smooth} from './geo.ts'
import type {Connections} from './connections.ts'
import {account,arrange,equipment,message,models,openDesk,settle,type Model} from './device-market.ts'
import {firstName} from './city-state.ts'
import type {Offer} from './things/messaging-backend/plans.ts'
type Choice=[string,()=>void,boolean?]
type Resident=Connections['crowd']['selected'][number]
const distance=(a:{x:number,z:number},b:{x:number,z:number})=>Math.hypot(a.x-b.x,a.z-b.z)
export class Devices {
  city:Connections
  client:'Phone'|'Laptop'|'Computer'='Phone'
  conversations?:{thread?:(to:string)=>void,meeting?:()=>Offer|undefined,unread:()=>number,open:()=>void,qa?:unknown}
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
      if((c.state.data.health||c.damage?.needsCare)&&c.recovery)choices.push(choice(fixed('device-services.button.rest'),c.recovery))
      if(this.laptop)choices.push(choice(label('phone.home.laptop'),()=>this.use('Laptop'),{physical:true}))
      if(this.here)choices.push(choice(label('device-services.choice.pick-up-phone'),
        ()=>{delete a.left;c.state.record(label('device-services.history.picked-up-phone'));c.phone()}))
      if(this.pc&&(this.terminal||a.authorization===a.phone))choices.push(choice(label('device-services.choice.use-computer'),()=>{
        delete a.authorization;this.terminal=true;c.state.save();this.use('Computer')
      }))
      c.show(label('device-services.page.devices'),
        a.left?label('device-services.dialogue.phone-left-at-dana-porter-middle-workstatio'):
        label('device-services.dialogue.phone-signed-out-use-your-laptop-or-ask-at'),choices)
      if(c.open)c.feedback?.('phone','access','error')
      return true
    }
    return false
  }
  options(choices:Choice[]){
    const a=this.a,c=this.city
    const personal=this.conversations?.unread()
    const unread=a.inbox.some(m=>!m.read)
    choices.push(choice(personal?ref(unread?'phone.home.combined':'phone.home.personal',{count:personal}):
      label(unread?'phone.home.new':'phone.home.messages'),()=>this.inbox()))
    if(this.client==='Phone'){
      if(this.laptop)choices.push(choice(label('phone.home.laptop'),()=>this.use('Laptop'),{physical:true}))
      if(this.pc)choices.push(choice(label('phone.home.leave'),()=>{
        const {x,y,z}=c.p
        a.left={x,y,z};c.state.record(label('device-services.history.left-phone-at-dana-porter'));c.mobile?.sync();c.close()
      },{physical:true}))
    }else{
      if(a.left&&!a.revoked)choices.push(choice(label('device-services.choice.sign-out-phone'),()=>{
        a.revoked=true;message(a,fixed('device-services.inbox.phone-access-revoked'));c.state.save();c.phone()
      }))
      if(!a.left&&a.revoked)choices.push(choice(label('device-services.choice.pair-phone'),()=>{
        a.revoked=false;delete a.authorization;message(a,fixed('device-services.inbox.phone-paired'));c.state.save();this.use('Phone')
      }))
      choices.push(choice(label('device-services.choice.check-phone'),()=>this.use('Phone')))
    }
  }
  inbox(index=0){
    if(!index)this.city.remote() // Stored receipts remain available offline.
    const a=this.a,c=this.city,m=a.inbox[index],choices:Choice[]=[]
    if(m){m.read=true;c.state.save()}
    if(index+1<a.inbox.length)choices.push(choice(label('device-services.choice.older'),()=>this.inbox(index+1)))
    if(index)choices.push(choice(label('device-services.choice.newer'),()=>this.inbox(index-1)))
    choices.push(choice(label('phone.home.back'),()=>c.phone()))
    if(this.client==='Phone'){
      if(this.conversations)choices.push(choice(fixed('device-services.button.conversations'),this.conversations.open))
      c.dating?.inbox(choices)
    }
    // Older receipts can outlive their message key or argument schema.
    const body=m?.field&&!resolve(m.field,'en-CA').fallback?m.field:m?.text
    c.show(label('device-services.page.messages'),body??label('device-services.inbox.empty'),choices)
  }
  nearby(onRefusal?:(reason:Line)=>void){
    if(!this.city.remote(onRefusal))return
    const c=this.city
    const choices:Choice[]=[]
    for(const stop of [...c.stops].sort((a,b)=>distance(c.p,a)-distance(c.p,b))){
      choices.push(choice(ref('device-services.button.place-direction',{place:verbatim(stop.place),direction:verbatim(c.bearing(stop))}),
        ()=>this.search(undefined,stop.id)))
    }
    choices.push(choice(label('phone.home.back'),()=>c.listings(c.mobile?.listingRefusal)))
    c.show(label('device-services.page.search-by-location'),label('device-services.dialogue.nearest-first'),choices)
  }
  search(laptop?:boolean,seller?:number,onRefusal?:(reason:Line)=>void){
    if(!this.city.remote(onRefusal))return
    const c=this.city,a=this.a,choices:Choice[]=[]
    const results=()=>this.search(laptop,seller,c.mobile?.listingRefusal)
    for(const key of models){
      const item=equipment[key],s=c.stops[item.stop],sale=a.offers[key]
      if(!s||sale?.buyer!==undefined||(seller!==undefined?s.id!==seller:(key==='fold')!==laptop))continue
      choices.push(choice(ref('device-services.button.item-amount',{model:key,amount:cents(item.price)}),()=>{
        const amount=cents(item.price),short=amount-cents(c.state.data.cash)
        const actions:Choice[]=[choice(sale?fixed('device-services.button.cancel-meeting'):
          ref('device-services.button.message-name',{name:verbatim(firstName(s.id))}),
          ()=>{
          if(!c.remote())return
          if(sale){delete a.offers[key];message(a,ref('device-services.inbox.cancelled-item',{item:verbatim(item.name)}));c.state.save()}
          else if(!arrange(c.state,key,s)){c.show(label('device-services.page.no-reply'),
            label('device-services.dialogue.seller-unavailable'),[choice(label('phone.home.back'),results)]);return}
          this.search(laptop,seller)
        }),choice(label('phone.home.jobs'),()=>c.jobs()),choice(label('phone.home.back'),results)]
        c.show(ref('device-services.page.model',{model:key}),[
          ref('device-services.line.listing',{model:key,name:verbatim(firstName(s.id)),place:verbatim(s.place),direction:verbatim(c.bearing(s))}),
          short>0?ref('device-services.line.short',{amount,short}):ref('device-services.line.price',{amount})
        ],actions)
      }))
    }
    const count=choices.length
    choices.push(choice(label('phone.home.back'),()=>seller!==undefined?this.nearby(c.mobile?.listingRefusal):c.listings(c.mobile?.listingRefusal)))
    c.show(seller!==undefined?c.stops.find(s=>s.id===seller)!.place:
      laptop?label('device-services.page.used-laptops'):
      label('device-services.page.used-phones'),
      count?label('device-services.dialogue.meet-in-person-no-deposit'):
      label('device-services.dialogue.no-listings-nearby'),choices)
  }
  conversation(r:Resident,choices:Choice[]){
    const c=this.city,a=this.a
    if(c.state.remember(r.id).trust<0)return
    const reply=(field:Reference)=>c.talk(r,phrase(field),[field])
    if((a.left||a.revoked)&&!r.route&&Math.abs(r.y-6.788)<.1&&distance(r,{x:-2.441,z:37.668})<.15){
      choices.push(choice(label('device-services.choice.ask-about-access'),()=>{
        if(!c.near(r)||c.crowd.hold!==r.id)return c.close()
        if(!openDesk(this.day(),c.clock()))return reply(fixed('device-services.reply.help-desk-hours'))
        a.revoked=true;a.authorization=a.phone;c.state.record(label('device-services.history.ist-computer-access'))
        reply(fixed('device-services.reply.signed-out'))
      }))
    }
    for(const key of models){
      const sale=a.offers[key],item=equipment[key]
      if(!sale||sale.buyer!==undefined||sale.seller.id!==r.id)continue
      choices.push(choice(ref('device-services.button.inspect-item',{model:key}),()=>{
        const valid=()=>c.facing(r)&&c.crowd.hold===r.id&&a.offers[key]===sale&&sale.buyer===undefined
        if(!valid())return c.close()
        this.inspecting={id:r.id,key}
        c.show(firstName(r.id),
          ref('device-services.line.seller-terms',{model:key,amount:cents(item.price)}),[
          choice(ref('device-services.button.offer-amount',{amount:Math.round((item.price)*100)}),()=>{
            if(!valid())return c.close()
            if(c.state.data.cash<item.price)return reply(
              ref('device-services.reply.you-re-amount-short-i-can-wait',{amount:cents(item.price-c.state.data.cash)}))
            if(a.left||a.revoked)return reply(fixed('device-services.reply.bring-your-signed-in-phone-for-pairing'))
            if(c.state.property?.storage()===false)return reply(fixed('device-services.reply.retrieve-backpack'))
            if(c.state.property?.roomForDevice(key,sale.version,r.id,sale.amount)===false)return reply(fixed('device-services.reply.backpack-full'))
            if(distance(c.p,r)>1.12)return reply(fixed('device-services.reply.step-closer-so-i-can-pass-it-over'))
            c.show(firstName(r.id),
              label('device-services.dialogue.that-works-ready-to-pay'),[choice(ref('device-services.button.pay-amount',{amount:Math.round((item.price)*100)}),
              ()=>{
              if(!valid())return c.close()
              this.pending={key,id:r.id,version:sale.version,start:c.p.elapsed}
              c.crowd.greeting={id:r.id,time:c.p.elapsed}
              c.show(firstName(r.id),label('device-services.dialogue.checking-payment'),[choice(label('device-services.choice.leave'),()=>c.close())])
            }),choice(label('device-services.choice.leave'),()=>c.close())])
          }),choice(label('device-services.choice.pass'),()=>{
            const rival=c.crowd.selected.find(n=>n.id!==r.id&&n.action==='talk'&&!n.route&&c.near(n,4)&&
              distance(n,r)<3&&!c.crowd.encounters.active.has(n.id)&&c.life.visible(r,c.crowd.phys,n.x,n.y,n.z))
            if(!valid()||!rival||!this.inspecting||this.rival)return c.close()
            const {x,z,id}=rival,start=c.p.elapsed
            this.rival={id,x,z,home:{x,z},focus:{x:r.x,z:r.z},start,last:start,seller:r.id,key,version:sale.version,view:this.inspecting}
            c.show(firstName(r.id),
              ref('device-services.line.name-is-interested',{name:verbatim(firstName(id))}),[choice(label('device-services.choice.leave'),()=>c.close())])
          }),choice(label('device-services.choice.leave'),()=>c.close())])
      }))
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
      if(now-q.paid.at>.75){c.close();c.notify(ref('device-services.hint.sold-to-name',{name:verbatim(firstName(q.id))}))}
    }else if(reach===1&&distance(buyer,seller)<.94&&gap<.035&&supported(from)&&supported(to)){
      if(settle(c.state,q.key,q.version,seller.id,q.id)){
        q.paid={at:now,offset:from.sub(to).multiplyScalar(.5)}
        c.show(firstName(seller.id),
          ref('device-services.line.sold-to-name',{name:verbatim(firstName(q.id))}),[choice(label('device-services.choice.leave'),()=>c.close())])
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
          if(t>=1.5&&grip.distanceTo(hand)>.09){c.notify(label('device-services.notice.step-closer-for-the-handoff'));return c.close()}
        }
      }else if(q)return c.close()
    }
    if(!q)return
    const r=c.crowd.selected.find(n=>n.id===q.id)
    if(!r||!c.facing(r)||c.crowd.hold!==q.id||distance(c.p,r)>1.12||!c.p.grounded||c.life.motion||Math.abs(r.y-c.p.y)>.25||c.state.data.custody)return c.close()
    if(c.p.elapsed-q.start>=1.5){
      if(!c.allows('use','devices',1))return c.close()
      c.notify(settle(c.state,q.key,q.version,q.id,'player')?ref('device-services.hint.name-paired',{name:verbatim(equipment[q.key].name)}):
        label(c.state.property?.roomForDevice(q.key,q.version,q.id,equipment[q.key].price)===false?
          'device-services.notice.backpack-full':'device-services.notice.sale-unavailable'))
      c.close()
    }
  }
}

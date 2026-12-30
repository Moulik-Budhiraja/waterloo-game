// Milliseconds on the simulation clock. Positions are metres, surface addresses are 50 mm cells.
export type Pose={x:number,z:number,yaw:number,travel:number}
export type State={pose:Pose,joint:number,goal?:number,loaded:boolean,results:number,cells:Record<string,number>,revision:number}
export type Box={x:number,z:number,w:number,d:number,person?:boolean}
export type Facts={glass?:boolean,miss?:boolean,occupied?:boolean,blocked?:boolean,route?:number,supply?:boolean,parcel?:number,
  obstacles?:Box[],supported?:(x:number,z:number)=>boolean,fit?:(pose:Pose)=>boolean,ready?:()=>boolean,
  patch?:()=>{gap:number,angle:number,distance:number,height:number},allowed?:(x:number,z:number)=>boolean,
  contactFit?:(verb:string)=>boolean,commit?:(verb:string)=>boolean,changed?:()=>void}
export type Event={at:number,kind:string,reason?:string,cells?:string[],revision:number}
export const manual=['hammer','driver','wrench','pliers','saw','rake','spade','shovel']
export const rolling=['push','rider','snow','barrow']
export const fresh=():State=>({pose:{x:0,z:0,yaw:0,travel:0},joint:0,loaded:false,results:0,cells:{},revision:0})
const bodies:Record<string,number[]>={push:[.684,-.3845,1.009],rider:[1.35,-.925,.925],snow:[.54,-.42,.93],barrow:[.64,-.69,.69]}
// Separating axes for the moving master and static level-space boxes. Include operator column.
export function clear(model:string,p:Pose,f:Facts){
  const [width,front,back]=bodies[model],c=Math.cos(p.yaw),s=Math.sin(p.yaw)
  for(const [half,mid,depth] of [[width/2,(front+back)/2,(back-front)/2],[.35,model==='rider'?.35:model==='push'?1.29:back+.3,.35]]){
    const x=p.x-mid*s,z=p.z+mid*c
    for(const b of f.obstacles??[]){
      const dx=b.x-x,dz=b.z-z,a=b.w/2,h=b.d/2
      if(Math.abs(dx)<a+Math.abs(c)*half+Math.abs(s)*depth&&Math.abs(dz)<h+Math.abs(s)*half+Math.abs(c)*depth&&
        Math.abs(dx*c+dz*s)<half+Math.abs(c)*a+Math.abs(s)*h&&Math.abs(dz*c-dx*s)<depth+Math.abs(s)*a+Math.abs(c)*h)return false
    }
    if(f.supported)for(const i of [-half,half])for(const j of [-depth,depth])if(!f.supported(x+i*c-j*s,z+i*s+j*c))return false
  }
  return f.fit?.(p)!==false
}
export class Work {
  time=0;power=false;drive=0;steer=0;events:Event[]=[];samples=0
  private op?:{verb:string,kind:string,start:number,contact:number,end:number,from:number,goal:number,next:number,done:boolean,gripped:boolean}
  private streak=0;private missing=false;private last?:Pose
  readonly model:string;readonly facts:Facts;readonly state:State;private onWorkEvent?:(e:Event)=>void
  constructor(model:string,facts:Facts={},state=fresh(),onWorkEvent?:(e:Event)=>void){this.model=model;this.facts=facts;this.state=state;this.onWorkEvent=onWorkEvent}
  get busy(){return !!this.op}
  get verb(){return this.op?.verb}
  get tip(){const o=this.op;return o?.verb==='empty'?Math.max(0,Math.min(1,(this.time-o.contact)/400+1,(o.end-this.time)/300)):0}
  get stroke(){const o=this.op;return o?.kind==='stroke'?Math.max(0,Math.min(1,(this.time-o.start)/200,(o.end-this.time)/600)):0}
  private emit(kind:string,reason?:string,cells?:string[]){const e={at:this.time,kind,reason,cells,revision:this.state.revision};this.events.push(e);this.onWorkEvent?.(e)}
  private dirty(){this.state.revision++;this.facts.changed?.()}
  private invalid(){const f=this.facts;return f.glass?'glass':f.blocked?'blocked':f.ready?.()===false?'damaged':f.fit?.(this.state.pose)===false?'grip':undefined}
  begin(verb='primary',approach=0){
    if(this.op)return false
    const m=this.model,f=this.facts,s=this.state
    if(verb==='primary')verb=m==='barrow'?(s.loaded?'empty':'load'):m==='ladder'||((m==='snow'||m==='hose')&&s.joint!==1)?'deploy':'work'
    const kind=['deploy','load','empty'].includes(verb)?'joint':verb!=='work'?'transfer':manual.includes(m)?'stroke':'stream'
    const fail=this.invalid()||(verb==='lift'&&rolling.includes(m)?'weight':verb==='load'&&(f.parcel??0)>40000?'capacity':
      m==='ladder'&&s.joint===1&&f.occupied?'occupied':kind==='stream'&&(f.supply===false||m==='hose'&&(f.route??0)>15)?'supply':undefined)
    if(fail){this.emit('refused',fail);return false}
    const start=this.time,from=s.joint,goal=s.goal??(from===1?0:1)
    const contact=start+(kind==='transfer'?Math.max(300,Math.ceil(approach/1.28))+150:kind==='stroke'?200:kind==='stream'?150:150+Math.ceil(400*Math.abs(goal-from)))
    const end=kind==='stream'?Infinity:contact+(kind==='transfer'?150:kind==='stroke'?600:300)
    this.op={verb,kind,start,contact,end,from,goal,next:contact,done:false,gripped:false};this.samples=this.streak=0;this.missing=false;this.last=undefined
    this.emit('begin',verb);return true
  }
  private off(){if(this.power){this.power=false;this.emit('stop')}}
  cancel(reason:string){
    const o=this.op
    if(o){
      this.off();this.op=undefined
      if(o.kind==='joint'&&o.gripped&&!o.done)this.dirty()
      this.emit('cancel',reason)
    }
    this.drive=this.steer=0
  }
  release(){
    const o=this.op
    if(o?.kind!=='stream'||o.end!==Infinity)return
    // Close only the travelled path strictly before release, never add an equal-time sample.
    if(this.power&&this.last&&!this.invalid()&&this.previous&&this.previous.travel>this.last.travel){
      const cells=this.cut(this.previous)
      if(cells.length&&!this.commitCells(cells))return
    }
    this.off();o.end=this.time+150;o.next=Infinity;this.emit('recover')
  }
  private previous?:Pose
  private move(){
    if(!this.drive||!rolling.includes(this.model))return
    const rider=this.model==='rider',p=this.state.pose,ds=(rider?1.5:.81)*Math.max(-1,Math.min(1,this.drive))*(this.drive<0?.0005:.001)
    const da=ds*Math.max(-1,Math.min(1,this.steer))/(rider?2:1.25),a=p.yaw+da/2
    const next={x:p.x+Math.sin(a)*ds,z:p.z-Math.cos(a)*ds,yaw:p.yaw+da,travel:p.travel+ds}
    if(!clear(this.model,next,this.facts)){this.cancel('sweep');this.emit('blocked');return}
    this.state.pose=next
  }
  private cut(p=this.state.pose){
    const prev=this.last??p;this.last=p
    if(this.drive<0||p.travel<prev.travel)return []
    const half=this.model==='rider'?.5335:this.model==='push'?.25:.15,ids:string[]=[]
    const span=half+Math.abs(p.travel-prev.travel),lo=(n:number)=>Math.floor((n-span)*20),hi=(n:number)=>Math.ceil((n+span)*20)
    for(let i=lo(p.x);i<=hi(p.x);i++)for(let j=lo(p.z);j<=hi(p.z);j++){
      const x=(i+.5)/20,z=(j+.5)/20,key=i+','+j
      const front=(q:Pose)=>(x-q.x)*Math.sin(q.yaw)-(z-q.z)*Math.cos(q.yaw)
      const before=front(prev),after=front(p)
      if(before< -1e-9||after>1e-9||this.state.cells[key]!==undefined||this.facts.allowed?.(x,z)===false)continue
      const t=before===after?1:before/(before-after),a=prev.yaw+(p.yaw-prev.yaw)*t
      const lateral=(x-prev.x-(p.x-prev.x)*t)*Math.cos(a)+(z-prev.z-(p.z-prev.z)*t)*Math.sin(a)
      if(lateral>=-half&&lateral<half)ids.push(key)
    }
    return ids.sort()
  }
  private sample(){
    const o=this.op!,m=this.model,s=this.state,f=this.facts
    this.samples++
    const patch=f.patch?.()
    if(f.miss||patch&&(Math.abs(patch.gap)>.005||Math.abs(patch.angle)>.05236||patch.distance>1.2||Math.abs(patch.height)>1.5)){
      if(!this.missing)this.emit('miss');this.missing=true;this.streak=0;return
    }
    this.missing=false
    if(o.done)return
    const mowing=['push','rider','trimmer'].includes(m)
    const cells=mowing?this.cut():[]
    if(mowing&&!cells.length||m==='hose'&&s.results>=10)return
    if((m==='drill'||m==='chainsaw')&&++this.streak<9)return
    if(o.kind==='stroke')this.emit('contact')
    if(this.commitCells(cells))o.done=!mowing&&m!=='hose'&&m!=='blower'
  }
  private commitCells(cells:string[]){
    const o=this.op!,s=this.state
    if(this.facts.commit?.(o.verb)===false){this.cancel('revision');return false}
    for(const id of cells)s.cells[id]=50
    s.results++;this.dirty();this.emit('receipt');this.emit('changed',o.verb,cells);return true
  }
  // An edge at t is evaluated after motion up to t but before any equal-time contact.
  advance(t:number,edge?:()=>void){
    if(!Number.isSafeInteger(t)||t<this.time)throw Error('Invalid simulation time')
    do{
      if(this.time<t){
        this.time++;this.previous=this.state.pose;this.move()
        // The hinge has travelled up to this instant even when a cancel edge wins
        // the contact. The endpoint itself is not committed until validation.
        const moving=this.op
        if(moving?.kind==='joint'&&moving.gripped&&!moving.done&&this.time<moving.contact){
          const elapsed=this.time-moving.start-150
          this.state.joint=moving.from+(moving.goal-moving.from)*elapsed/(moving.contact-moving.start-150)
        }
      }
      if(this.time===t)edge?.()
      const o=this.op;if(!o)continue
      const failure=this.invalid()||(this.model==='hose'&&o.kind==='stream'&&((this.facts.route??0)>15||this.facts.supply===false)?'route':undefined)
      if(failure){this.cancel(failure);continue}
      const gripping=o.kind==='joint'&&!o.gripped&&this.time===o.start+150
      if((gripping||this.time===o.next)&&this.facts.contactFit?.(o.verb)===false){this.cancel('grip');continue}
      if(gripping){o.gripped=true;this.state.goal=o.goal;this.emit('grip')}
      if(this.time===o.next){
        o.next=o.kind==='stream'?o.next+50:Infinity
        if(o.kind==='stream'||o.kind==='stroke'){
          if(o.kind==='stream'&&!this.power){this.emit('contact');this.power=true;this.emit('start')}
          this.sample()
        }else{
          this.emit('contact')
          if(this.facts.commit?.(o.verb)===false){this.state.joint=o.from;delete this.state.goal;this.cancel('revision');continue}
          if(o.kind==='joint'){this.state.joint=o.goal;delete this.state.goal;if(this.model==='barrow')this.state.loaded=o.verb==='load'}
          o.done=true;this.dirty();this.emit('receipt');this.emit('changed',o.verb)
        }
        if(o.kind!=='stream'&&this.op)this.emit('recover')
      }
      if(this.time===o.end){this.op=undefined;this.emit('finish')}
    }while(this.time<t)
  }
}

type Phase='idle'|'guard'|'drive'|'recover'
type EventName='prepare'|'swing'|'miss'|'recover'|'cancel'|'end'
type Point=Readonly<{x:number,y:number,z:number}>
type Aim={rayOrigin:Point,direction:Point,endpoint:Point}
type Trace=Readonly<{
  type:EventName,generation:number,action:number,time:number,age:number,phase:Phase,
  player:'player',origin:Point,hand:'right',variant:'jab',slot:1,
  reason?:'air'|'interrupted',target?:null,hold?:number,impulse?:number
} & Partial<Aim>>
const us=(ms:number)=>Math.round(ms*1000)
const point=({x,y,z}:Point)=>Object.freeze({x,y,z})
let generation=0

// Absolute simulation times avoid accumulating rounding error at fractional frame rates.
export class Jab {
  private generation=++generation
  private listeners=new Set<(event:Trace)=>void>()
  private action=0
  private phase:Phase='idle'
  private start=0
  private now=0
  private down=false
  private released?:number
  private fade?:{start:number,age:number}
  private result?:Trace
  private aim?:Aim
  private origin:Point
  private view:()=>Aim
  constructor(origin:Point,view:()=>Aim){
    this.origin=origin
    this.view=view
  }
  subscribe(listener:(event:Trace)=>void){
    this.listeners.add(listener)
    return ()=>this.listeners.delete(listener)
  }
  get active(){return this.phase!=='idle'}
  get driving(){return this.phase==='drive'}
  get snapshot(){
    return Object.freeze({phase:this.phase,age:this.active?(this.now-this.start)/1000:0,
      variant:this.active?'jab':null,slot:1,ready:this.active?this.start/1000+590:null,result:this.result})
  }
  get pose(){
    if(this.active)return {age:(this.now-this.start)/1000,weight:1,endpoint:this.aim?.endpoint}
    if(this.fade)return {age:this.fade.age,weight:1-(this.now-this.fade.start)/80000,endpoint:this.aim?.endpoint}
  }
  private emit(type:EventName,reason?:Trace['reason']){
    const event:Trace=Object.freeze({type,generation:this.generation,action:this.action,
      time:this.now/1000,age:(this.now-this.start)/1000,phase:this.phase,
      player:'player',origin:point(this.origin),hand:'right',variant:'jab',slot:1,
      ...type==='swing'?{...this.aim,hold:((this.released??this.now)-this.start)/1000,impulse:6}:{},
      ...reason?{reason,target:null,impulse:0}:{}})
    if(reason)this.result=event
    for(const listener of this.listeners)listener(event)
  }
  press(ms:number){
    this.advance(ms)
    if(this.down)return false
    this.down=true
    if(this.active)return false
    this.fade=this.aim=this.released=undefined
    this.start=this.now
    this.action++
    this.phase='guard'
    this.emit('prepare')
    return true
  }
  release(ms:number){
    this.advance(ms)
    if(this.down&&this.phase==='guard')this.released=this.now
    this.down=false
  }
  cancel(ms:number,reset=false){
    // Complete strictly earlier boundaries. Cancellation wins a tie.
    const at=us(ms)
    if(at>this.now)this.advance((at-1)/1000)
    this.now=Math.max(this.now,at)
    this.down=false
    if(reset)this.fade=undefined
    if(!this.active)return
    if(!reset)this.fade={start:this.now,age:(this.now-this.start)/1000}
    if(this.driving)this.emit('miss','interrupted')
    this.emit('cancel')
    this.finish()
  }
  private finish(){
    this.emit('end')
    this.phase='idle'
  }
  advance(ms:number){
    const until=Math.max(this.now,us(ms))
    if(this.phase==='guard'&&until>=this.start+140000){
      this.now=this.start+140000
      const {rayOrigin,direction,endpoint}=this.view()
      this.aim={rayOrigin:point(rayOrigin),direction:point(direction),endpoint:point(endpoint)}
      this.phase='drive'
      this.emit('swing')
    }
    if(this.phase==='drive'&&until>=this.start+240000){
      this.now=this.start+240000
      this.emit('miss','air')
      this.phase='recover'
      this.emit('recover')
    }
    if(this.phase==='recover'&&until>=this.start+590000){
      this.now=this.start+590000
      this.finish()
    }
    this.now=until
    if(this.fade&&until>=this.fade.start+80000)this.fade=undefined
  }
}

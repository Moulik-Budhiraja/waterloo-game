// Device coordinates, limits and travel use millimetres. No monetary authority.
export const models={
  short:[2456,980.5,813,744,95000,260000],long:[3350,999.5,949,613,140000,390000],
  conversion:[3350,999.5,949,-462,140000,390000],kiosk:[1200,900,750,0,75000,320000],
  straight:[1800,950,750,0,65000,110000],compact:[1200,950,600,0,45000,70000],
  rack:[480,1120,240,0,16000,25000]
} as const
export type Model=keyof typeof models
export const denominations=[500,1000,2000,5000,10000,5,10,25,100,200]
export type Pack={id:string,width:number,height:number,depth:number,grams:number}
const valid=(p:Pack)=>p.id.length>0&&[p.width,p.height,p.depth,p.grams].every(n=>Number.isSafeInteger(n)&&n>0)
export class Equipment {
  model:Model
  constructor(model:Model){this.model=model}
  get self(){return this.model==='conversion'||this.model==='kiosk'}
  get belt(){return this.model==='short'?1254:this.model==='long'?1621:0}
  get drawer(){return !this.self&&this.model!=='rack'}
  guard=false
  powered=true
  portable=false
  lifted=false
  readerRevision=0
  status:'ready'|'assistance'|'closed'='ready'
  message=''
  detail=''
  lines=0
  paper=12000
  feed=0
  printing=false
  slips=0
  extension=0
  direction=0
  counts=Array<number>(10).fill(0)
  get wells(){return this.extension===300&&!this.direction?this.counts.slice():[]}
  stock:Pack[]=[]
  loads:(Pack&{x:number})[]=[]
  run=0
  // Shoulder and stance are in the same local frame as the deck.
  reach(device:'reader'|'drawer'|'scanner'|'printer'|'service',pose:{
    x:number,z:number,shoulder:[number,number,number],facing:number,level:boolean,clear:boolean,route:boolean
  }){
    if(this.model==='rack'||!pose.level||!pose.clear||!pose.route)return false
    const [,y,d,h]=models[this.model]
    const staff=device==='drawer'||device==='service'||!this.self&&device!=='reader'
    if(device==='drawer'&&!this.drawer||device==='service'&&!this.self)return false
    const [x,up,z]=device==='reader'?[this.self?h+300:h,y+100,this.self?-160:d/2-100]:
      device==='service'?[h,y+380,-315]:
      device==='printer'?[this.self?h-300:h+260,y+140,this.self?-160:-120]:
      device==='drawer'?[h,y-193.5,-d/2-this.extension]:
      this.self?[h,y,100]:this.model==='long'?[190,y,-100]:[h-310,y,0]
    const stance=device==='drawer'?-d/2-720:this.model==='conversion'?(staff?-946:980):(staff?-1:1)*(d/2+450)
    const [sx,sy,sz]=pose.shoulder
    return Math.hypot(pose.x-x,pose.z-stance)<=100&&
      Math.cos(pose.facing)*(staff?1:-1)>=Math.SQRT1_2-1e-10&&Math.hypot(sx-x,sy-up,sz-z)<=900
  }
  present(allowed:boolean){
    if(!this.powered||this.status==='closed'||this.model==='rack')return false
    this.status=allowed?'ready':'assistance'
    return allowed
  }
  lift(portable:boolean){
    if(!this.portable||this.lifted===portable)return false
    this.readerRevision++
    this.lifted=portable
    return true
  }
  load(p:Pack){
    if(!valid(p)||[...this.stock,...this.loads].some(v=>v.id===p.id))return false
    if(this.model==='rack'){
      if(this.stock.length>=24||p.width>100||p.depth>90||p.height>210||p.grams>500)return false
      this.stock.push({...p})
    }else{
      if(!this.belt||p.width>this.belt||p.depth>600||p.height>350||
        this.loads.reduce((a,b)=>a+b.grams,p.grams)>20000||(this.loads.at(-1)?.x??Infinity)<p.width+30)return false
      this.loads.push({...p,x:0})
    }
    return true
  }
  pass(height:number){return Number.isFinite(height)&&height>0&&(!this.guard||height<=330)}
  count(manifest:number[]){
    if(!this.drawer||manifest.length!==10||!Array.from(manifest).every((n,i)=>Number.isInteger(n)&&n>=0&&n<=(i<5?50:40)))return false
    this.counts=manifest.slice()
    return true
  }
  slide(open:boolean,authorised:boolean){
    if(!this.drawer||!this.powered||!authorised||this.direction||this.extension===(open?300:0))return false
    this.direction=open?1:-1
    return true
  }
  print(){
    if(this.model==='rack'||!this.powered||this.printing||this.paper<120)return false
    this.printing=true
    this.feed=0
    return true
  }
  tick(seconds:number,beltLimit=Infinity,clearTravel=Infinity){
    if(![seconds,beltLimit,clearTravel].every(n=>n>=0)||!Number.isFinite(seconds))throw RangeError('travel')
    if(!this.powered||!seconds)return
    let end=Math.min(this.belt,beltLimit)
    for(const [i,p] of this.loads.entries()){
      const travel=Math.max(0,Math.min(end-p.width-p.x,450*seconds))
      p.x+=travel
      if(!i)this.run+=travel
      end=p.x-30
    }
    if(this.direction){
      const step=Math.min(625*seconds,clearTravel,this.direction>0?300-this.extension:this.extension)
      this.extension+=this.direction*step
      if(step===clearTravel||this.extension===0||this.extension===300)this.direction=0
    }
    if(this.printing){
      const length=Math.min(120-this.feed,200*seconds)
      this.feed+=length
      this.paper-=length
      if(this.feed===120){this.printing=false;this.slips++}
    }
  }
  power(on:boolean){
    if(this.powered!==on)this.readerRevision++
    if(!on){
      this.direction=0
      this.printing=false
      this.paper=Math.floor(this.paper)
    }
    this.powered=on
  }
}

// Offscreen acquisition. A late completion can release only its own handles.
export class Generation<T extends {release():void}> {
  current?:T
  serial=0
  stop(){this.serial++;this.current?.release();this.current=undefined}
  async replace(load:()=>Promise<T>,signal:AbortSignal){
    const id=++this.serial,next=await load()
    if(id!==this.serial||signal.aborted){next.release();throw new DOMException('Expired checkout','AbortError')}
    this.current?.release()
    this.current=next
    return next
  }
}

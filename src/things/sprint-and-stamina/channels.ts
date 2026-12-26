export type Token={player:'player',session:number,generation:number,sequence:number}
export type Sample=Token & {start:number,end:number,drive:number,metres:number,mode:string,share?:number,total?:number,carriers?:number,action?:number}
const permissions=new Map([
  ['surface-swimming','water:normal fast'],['diving-and-breath','water:normal fast'],
  ['ledge-grab-and-mantle','climb:mantle climb hang'],['ladder-climbing','climb:climb hang'],
  ['fence-climbing','climb:climb hang'],['tree-climbing','climb:climb hang'],
  ['ledge-hang-and-shimmy','climb:hang climb'],['climb-onto-vehicles','climb:mantle climb'],
  ['carry-heavy-objects','load:heavy'],['wall-scramble','powered:wall-kick scramble'],
  ['melee-punching','combat:punch'],['kicks','kick:kick'],['block-and-dodge','defence:dodge block'],
  ['fitness-skills','fitness:practice'],['break-free','escape:escape'],['food-and-drink-effects','food:portion dip']
])
const prices=new Map([['punch',6],['kick',10],['dodge',4],['block',4],['escape',4],['wall-kick',15],['scramble',15]])
const valid=(n:number)=>Number.isSafeInteger(n)&&n>=0
const positive=(n:number)=>Number.isFinite(n)&&n>=0
export class Channels {
  private active=new Map<string,Sample[]>()
  private receipts=new Map<string,number>()
  private read:()=>{session:number,generation:number,time:number,current:number,gate:boolean,practiceMetres:number}
  private change:(cost:number,kind:string,token:Token)=>boolean
  constructor(read:Channels['read'],change:Channels['change']){this.read=read;this.change=change}
  clear(){this.active.clear();this.receipts.clear()}
  bind(owner:string,channel:string){
    const [allowed,modes]=permissions.get(owner)?.split(':')??[]
    if(!allowed||allowed!==channel)throw Error('Unauthorized effort channel')
    const queue:Sample[]=[],kinds=modes.split(' ')
    this.active.set(channel,queue)
    let last=-1,end=0,powered=-1,generation=this.read().generation
    const live=()=>this.active.get(channel)===queue
    const accepts=(t:Token)=>live()&&t?.player==='player'&&t.session===this.read().session&&
      t.generation===this.read().generation&&valid(t.sequence)&&t.sequence>last
    const quote=(kind:string)=>{
      const price=prices.get(kind),{gate,current}=this.read()
      return {price,eligible:live()&&kinds.includes(kind)&&price!==undefined&&(channel!=='powered'||!gate&&current>=price)}
    }
    function mass(s:Sample){return s.share??(s.total===undefined?10:s.total/(s.carriers??1))}
    const pay=(kind:string,cost:number,t:Token)=>{
      if(!accepts(t)||!kinds.includes(kind)||t.sequence<=(this.receipts.get(owner)??-1))return {reason:'invalid'}
      const before=this.read()
      if(!this.change(cost,kind,t))return {reason:'inactive'}
      last=t.sequence;this.receipts.set(owner,last)
      if(channel==='powered'){powered=last;generation=t.generation;end=0;queue.length=0}
      return {amount:channel==='fitness'?(this.read().practiceMetres-before.practiceMetres)/175:before.current-this.read().current}
    }
    return {release:()=>{if(live())this.active.delete(channel)},quote,
      spend:(kind:string,t:Token)=>quote(kind).eligible?pay(kind,prices.get(kind)!,t):{reason:'denied'},
      adjust:(kind:string,n:number,t:Token)=>Number.isFinite(n)&&['food','fitness'].includes(channel)?pay(kind,channel==='fitness'?n:-n,t):{reason:'invalid'},
      sample:(s:Sample)=>{
        const fresh=generation!==this.read().generation
        if(!accepts(s)||!['water','climb','load','powered'].includes(channel)||!kinds.includes(s.mode)||
          ![s.start,s.end,s.drive,s.metres].every(positive)||s.start<Math.max(fresh?0:end,this.read().time)-1e-9||
          s.end<=s.start||s.drive>s.end-s.start+1e-9||[s.share,s.total].some(n=>n!==undefined&&!positive(n))||
          s.carriers!==undefined&&(!valid(s.carriers)||!s.carriers)||s.action!==undefined&&!valid(s.action)||
          channel==='powered'&&(fresh||s.action!==powered))return false
        if(fresh){queue.length=0;generation=s.generation}
        last=s.sequence;end=s.end
        queue.push({...s,share:mass(s)})
        return true
      }}
  }
  // Split only where a producer changes ownership inside a fixed solve.
  boundaries(start:number,duration:number,generation:number){
    const finish=start+duration,points=new Set<number>()
    for(const queue of this.active.values()){
      for(const sample of queue){
        if(sample.generation!==generation)continue
        if(sample.start>=finish)break
        for(const t of [sample.start,sample.end]){
          if(t>start+1e-9&&t<finish-1e-9)points.add(t)
        }
      }
    }
    return [...points].sort((a,b)=>a-b)
  }
  resolve(start:number,duration:number,generation:number){
    const at=(key:string)=>{
      const queue=this.active.get(key)
      while(queue?.length&&(queue[0].generation!==generation||queue[0].end<=start+1e-9))queue.shift()
      const s=queue?.[0]
      return s&&s.start<start+duration-1e-9?s:undefined
    }
    const powered=at('powered'),climb=at('climb'),water=at('water'),load=at('load')
    const motion=powered??climb??water
    const overlap=(s:Sample,span=s.end-s.start)=>Math.max(0,Math.min(start+duration,s.start+span)-Math.max(start,s.start))
    const share=load?.share??0
    return {waterOnly:!powered&&!climb,motion:motion&&{mode:motion.mode,drive:overlap(motion,motion.drive),metres:motion.metres},
      load:load&&share>0?overlap(load)*(2+.2*Math.min(40,share)):0}
  }
}

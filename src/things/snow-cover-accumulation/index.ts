import {freeze,integer} from '../game-clock/calendar.ts'

export const hour=3600000
export type Stock={L:number,P:number}
export type Face={B:number,V:number,z:number,road:boolean}
export type Row={from:number,to:number,date:string,phase:string|null,fall:number,celsius:number,
  sun:readonly number[],cloud:number,revision:number,measurement?:{id:string,depth:number,local?:boolean}}
// A source may hand over a longer row for bare ground with no snow due.
export type Source=((from:number,limit:number)=>Row)&{quiet?:(from:number,to:number)=>number}
export const bare=freeze({L:0,P:0})
export const depth=({L,P}:Stock)=>.01*L+.0025*P
export const coating=(D:number)=>Math.min(1,D/.05)
export function range(n:number,max:number,min=0){
  if(!Number.isFinite(n)||n<min||n>max)throw RangeError('Snow input outside range')
  return n
}
export function check({L,P}:Stock){
  range(L,2000);range(P,8000);range(depth({L,P}),20)
  return {L,P}
}
export const catchment=(E:number,up:number)=>E*Math.min(1,Math.max(0,(up-.2)/.6))
// Everything about a face that scales direct sun: 0 in shade, 2 at most.
export const gain=({V,z,road}:Omit<Face,'B'>)=>V*(1+.5*z+.5*Number(road))
export const solar=(r:Row)=>(1-r.cloud)*Math.max(0,Math.min(1,r.sun[1]*2))
export const thaw=(r:Row)=>.125*Math.max(0,r.celsius)*(r.to-r.from)/hour
export function reduce(stock:Stock,r:Row,B:number,g:number){
  const gross=r.fall*B
  const added=Math.min(gross,Math.max(0,(20-depth(stock))*100))
  let L=stock.L+added,P=stock.P
  const heat=r.celsius>0?thaw(r)*(1+solar(r)*g):0
  const melt=Math.min(L+P,heat)
  if(melt>=L+P)L=P=0
  else{P=Math.max(0,P-Math.max(0,melt-L));L=Math.max(0,L-melt)}
  const settled=Math.min(L,.1*(r.to-r.from)/hour)
  L-=settled;P+=settled
  let adjustment=0
  if(r.measurement){
    const measured=r.measurement.depth*100*(r.measurement.local?1:B)
    adjustment=measured-L-P
    L=measured;P=0
  }
  return {L,P,gross,added,overflow:gross-added,melt,settled,adjustment}
}

type Run={from:number,to:number,source:Source}
type Report={time:number,depth:number,local:boolean}
// Keep the original left checkpoint on partial hours, including when a
// measurement splits an older storm. A read never appends to the journal.
export class Budget{
  start:number
  instant:number
  initial:Stock
  runs:Run[]=[]
  reports=new Map<string,Report>()
  rows:Row[]=[]
  // Counts rewinds and late reports, which change the past.
  rewrites=0
  // An open, fully shaded face bounds every static catchment. Once even
  // this stock is exhausted, earlier intervals cannot affect any depth.
  private limits:{stock:Stock,first:number}[]=[]
  get first(){return this.limits.at(-1)?.first??0}
  get maximum(){return this.limits.at(-1)?.stock??this.initial}
  constructor(t:number,stock:Stock=bare){
    this.start=this.instant=integer(t);this.initial=check(stock)
  }
  private push(r:Row){
    const {L,P}=reduce(this.maximum,r,1,0)
    this.limits.push({stock:{L,P},first:!L&&!P?this.rows.length+1:r.measurement?this.rows.length:this.first})
    this.rows.push(r)
  }
  private cut(n:number){this.rows.length=this.limits.length=n}
  private *parts(source:Source,from:number,to:number){
    for(let at=from;at<to;){
      const row=source(at,Math.min(to,(Math.floor(at/hour)+1)*hour))
      if(row.to<=at||row.to>to||row.from!==at)throw RangeError('Invalid snow interval')
      yield row
      at=row.to
    }
  }
  advance(to:number,source:Source){
    integer(to,this.start)
    if(to<this.instant){
      this.runs=this.runs.filter(run=>run.from<to)
      if(this.runs.length)this.runs.at(-1)!.to=to
      for(const [id,r] of this.reports)if(r.time>to)this.reports.delete(id)
      this.instant=to;this.replay(to)
    }else if(to>this.instant)this.commit(this.prepare(to,source),source)
  }
  // Draft the next intervals without touching the committed journal.
  prepare(to:number,source:Source){
    integer(to,this.instant)
    const run=this.runs.at(-1),tail=this.rows.at(-1)
    const replace=!!(run?.source===source&&tail&&!tail.measurement&&tail.from>=run.from&&this.instant%hour)
    const from=replace?tail!.from:this.instant
    return {at:this.instant,to,replace,rows:[...this.parts(source,from,to)]}
  }
  commit(draft:ReturnType<Budget['prepare']>,source:Source){
    if(draft.at!==this.instant)throw Error('Stale snow draft')
    if(draft.replace)this.cut(this.rows.length-1)
    for(const row of draft.rows)this.push(row)
    const run=this.runs.at(-1)
    if(run?.source===source)run.to=draft.to
    else if(draft.to>this.instant)this.runs.push({from:this.instant,to:draft.to,source})
    this.instant=draft.to
  }
  // Rebuild the seasons before this world existed, one row per dry spell.
  restore(to:number,source:Source){
    const from=this.instant
    for(let at=from;at<to;){
      const {L,P}=this.maximum,quiet=L||P?at:source.quiet?.(at,to)??at
      if(quiet>at){
        this.push({...source(at,quiet),to:quiet,fall:0,celsius:0})
        at=quiet
      }else{
        const row=source(at,Math.min(to,(Math.floor(at/hour)+1)*hour))
        this.push(row);at=row.to
      }
    }
    this.runs.push({from,to,source})
    this.instant=to
  }
  // Carry a separate stock, such as a car roof, on from an earlier instant.
  follow(stock:Stock,from:number,B:number,g:number):Stock{
    let i=this.rows.length
    while(i&&this.rows[i-1].to>from)i--
    for(;i<this.rows.length;i++){
      const r=this.rows[i],start=Math.max(from,r.from)
      stock=reduce(stock,{...r,from:start,fall:r.fall*(r.to-start)/((r.to-r.from)||1)},B,g)
    }
    return {L:stock.L,P:stock.P}
  }
  measure(id:string,time:number,depth:number,local=false){
    integer(time,this.start,this.instant);range(depth,20)
    if(!id.trim())throw RangeError('Missing observation ID')
    if(this.reports.has(id))return false
    this.reports.set(id,{time,depth,local})
    this.replay(time)
    return true
  }
  private replay(time:number){
    // A row ending at this instant is already complete. Only an observation
    // can sit between two equal instants, and it is applied again below.
    let n=this.rows.length
    while(n&&(this.rows[n-1].to>time||this.rows[n-1].measurement&&this.rows[n-1].to===time))n--
    this.cut(n);this.rewrites++
    const reports=[...this.reports].filter(([,r])=>r.time>=time).sort((a,b)=>a[1].time-b[1].time)
    let index=0,at=this.rows.at(-1)?.to??this.start
    const apply=()=>{
      while(reports[index]?.[1].time===at){
        const [id,{depth,local}]=reports[index++]
        this.push({from:at,to:at,measurement:{id,depth,local},date:'',phase:null,fall:0,celsius:0,
          cloud:1,sun:[0,0,0],revision:0})
      }
    }
    apply()
    for(const run of this.runs)while(at<run.to){
      const end=Math.min(run.to,reports[index]?.[1].time??Infinity)
      for(const r of this.parts(run.source,at,end))this.push(r)
      at=end;apply()
    }
  }
  daily(since=''){
    const days=new Map<string,{date:string,cm:number,phases:string[]}>()
    for(let i=this.rows.length-1;i>=0;i--){
      const {date,fall,phase}=this.rows[i]
      if(!date)continue
      if(date<since)break
      const d=days.get(date)??{date,cm:0,phases:[] as string[]}
      d.cm+=fall
      if(fall&&phase&&!d.phases.includes(phase))d.phases.unshift(phase)
      days.set(date,d)
    }
    return freeze([...days.values()].reverse().map(d=>({...d,qualifies:d.cm>10})))
  }
  // Recompute an interval from its own left boundary up to an instant inside it.
  private clip(r:Row,to:number){
    return this.runs.find(run=>run.from<=r.from&&run.to>=to)!.source(r.from,to)
  }
  read(face:Face,initial=this.initial,through=this.instant,historyFrom?:number,visibility?:(r:Row)=>number){
    integer(through,this.start,this.instant)
    const events=[]
    let stock:Stock=initial,overflow=0,melt=0,added=0,adjustment=0
    for(const saved of this.rows){
      if(saved.from>through||saved.from===through&&saved.to>through)break
      const row=saved.to>through?this.clip(saved,through):saved
      const V=visibility&&row.celsius>0&&solar(row)>0&&stock.L+stock.P+row.fall>0?visibility(row):face.V
      const g=gain({...face,V}),result=reduce(stock,row,face.B,g)
      if(historyFrom!==undefined&&(row.to>historyFrom||row.measurement&&row.to===historyFrom)){
        // Subtract the prefix of a partial interval. Starting a query in the
        // middle of an hour must not introduce another settlement boundary.
        const prefix=row.from<historyFrom?this.clip(row,historyFrom):null
        const prior=prefix?reduce(stock,prefix,face.B,g):null
        const fresh=result.added-(prior?.added??0),loss=result.melt-(prior?.melt??0)
        events.push({...row,...result,from:prefix?historyFrom:row.from,fall:row.fall-(prefix?.fall??0),B:face.B,V,
          gross:result.gross-(prior?.gross??0),added:fresh,melt:loss,settled:result.settled-(prior?.settled??0),
          overflow:result.overflow-(prior?.overflow??0),depthM:depth(result),freshM:fresh*.01,meltLitresPerM2:loss})
      }
      stock=result
      overflow+=result.overflow;melt+=result.melt;added+=result.added;adjustment+=result.adjustment
    }
    const {L,P}=stock,D=depth(stock)
    return {L,P,depthM:D,snowDepthM:D,looseShare:D?.01*L/D:0,weight:coating(D),
      overflow,melt,added,adjustment,events}
  }
}

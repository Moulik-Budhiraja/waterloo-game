import {freeze,integer} from '../game-clock/calendar.ts'

export const hour=3600000
export type Stock={L:number,P:number}
export type Face={B:number,V:number,z:number,road:boolean}
export type Row={from:number,to:number,date:string,phase:string|null,fall:number,celsius:number,
  sun:readonly number[],cloud:number,revision:number,measurement?:{id:string,depth:number,local?:boolean}}
export type Source=(from:number,limit:number)=>Row
export const bare={L:0,P:0}
export const depth=({L,P}:Stock)=>.01*L+.0025*P
export function range(n:number,max:number,min=0){
  if(!Number.isFinite(n)||n<min||n>max)throw RangeError('Snow input outside range')
  return n
}
export function check(s:Stock){
  range(s.L,2000);range(s.P,8000);range(depth(s),20)
  return {...s}
}
export const solar=(r:Row)=>(1-r.cloud)*Math.max(0,Math.min(1,r.sun[1]*2))
export function reduce(stock:Stock,r:Row,f:Face){
  const h=(r.to-r.from)/hour
  const gross=r.fall*f.B
  const added=Math.min(gross,Math.max(0,(20-depth(stock))*100))
  let L=stock.L+added,P=stock.P
  const heat=.125*Math.max(0,r.celsius)*h*(1+solar(r)*f.V*(1+.5*f.z+.5*Number(f.road)))
  const melt=Math.min(L+P,heat)
  if(melt>=L+P)L=P=0
  else{P=Math.max(0,P-Math.max(0,melt-L));L=Math.max(0,L-melt)}
  const settled=Math.min(L,.1*h)
  L-=settled;P+=settled
  let adjustment=0
  if(r.measurement){
    const measured=r.measurement.depth*100*(r.measurement.local?1:f.B)
    adjustment=measured-L-P
    L=measured;P=0
  }
  return {L,P,gross,added,overflow:gross-added,melt,settled,adjustment}
}

export type Run={from:number,to:number,source:Source}
// Keep the original left checkpoint on partial hours, including when a
// measurement splits an older storm. A read never appends to the journal.
export class Budget{
  start:number
  instant:number
  initial:Stock
  runs:Run[]=[]
  reports=new Map<string,{time:number,depth:number,local:boolean}>()
  rows:Row[]=[]
  private limits:{stock:Stock,first:number}[]=[]
  get first(){return this.limits.at(-1)?.first??0}
  get maximum(){return this.limits.at(-1)?.stock??this.initial}
  private index(){
    for(let i=this.limits.length;i<this.rows.length;i++){
      const r=this.rows[i]
      const stock=reduce(this.maximum,r,{B:1,V:0,z:0,road:false})
      this.limits.push({stock,first:!depth(stock)?i+1:r.measurement?i:this.first})
    }
  }
  constructor(t:number,stock=bare){
    this.start=this.instant=integer(t);this.initial=check(stock)
  }
  private *parts(run:Run,from:number,to:number){
    let at=from
    while(at<to){
      const row=run.source(at,Math.min(to,(Math.floor(at/hour)+1)*hour))
      if(row.to<=at||row.to>to||row.from!==at)throw RangeError('Invalid snow interval')
      yield row
      at=row.to
    }
  }
  advance(to:number,source:Source){
    integer(to,this.start)
    if(to===this.instant)return
    if(to<this.instant){
      this.runs=this.runs.filter(run=>run.from<to)
      if(this.runs.length)this.runs.at(-1)!.to=to
      for(const [id,r] of this.reports)if(r.time>to)this.reports.delete(id)
      this.instant=to;this.rebuild()
      return
    }
    this.commit(this.prepare(to,source),source)
  }
  prepare(to:number,source:Source){
    integer(to,this.instant)
    const run=this.runs.at(-1),tail=this.rows.at(-1)
    const replace=!!(run?.source===source&&tail&&!tail.measurement&&tail.from>=run.from&&this.instant%hour)
    const from=replace?tail!.from:this.instant
    return {at:this.instant,to,replace,rows:[...this.parts({from,to,source},from,to)]}
  }
  commit(draft:ReturnType<Budget['prepare']>,source:Source){
    if(draft.at!==this.instant)throw Error('Stale snow draft')
    if(draft.replace){this.rows.pop();this.limits.pop()}
    for(const row of draft.rows)this.rows.push(row)
    const run=this.runs.at(-1)
    if(run?.source===source)run.to=draft.to
    else this.runs.push({from:this.instant,to:draft.to,source})
    this.instant=draft.to
    this.index()
  }
  measure(id:string,time:number,depth:number,local=false){
    integer(time,this.start,this.instant);range(depth,20)
    if(!id.trim())throw RangeError('Missing observation ID')
    if(this.reports.has(id))return false
    this.reports.set(id,{time,depth,local})
    this.rebuild()
    return true
  }
  private rebuild(){
    const rows:Row[]=[]
    const reports=[...this.reports].sort((a,b)=>a[1].time-b[1].time)
    let index=0
    function apply(t:number){
      while(reports[index]?.[1].time===t){
        const [id,{depth,local}]=reports[index++]
        rows.push({from:t,to:t,measurement:{id,depth,local},date:'',phase:null,fall:0,celsius:0,
          cloud:1,sun:[0,0,0],revision:0})
      }
    }
    apply(this.start)
    for(const run of this.runs){
      let t=run.from
      while(t<run.to){
        const end=Math.min(run.to,reports[index]?.[1].time??Infinity)
        for(const r of this.parts(run,t,end))rows.push(r)
        t=end;apply(t)
      }
    }
    this.rows=rows;this.limits=[];this.index()
  }
  daily(){
    const days=new Map<string,{date:string,cm:number,phases:string[]}>()
    for(const {date,fall,phase} of this.rows){
      if(!date)continue
      const d=days.get(date)??{date,cm:0,phases:[] as string[]}
      d.cm+=fall
      if(fall&&phase&&!d.phases.includes(phase))d.phases.push(phase)
      days.set(date,d)
    }
    return freeze([...days.values()].map(d=>({...d,qualifies:d.cm>10})))
  }
  // An open, fully shaded face bounds every static catchment. Once even
  // this stock is exhausted, previous intervals cannot affect current depth.
  retainedDepth(face:Face,visibility:(row:Row)=>number){
    if(!face.B||!depth(this.maximum))return 0
    let stock=this.first?bare:{L:this.initial.L*face.B,P:this.initial.P*face.B}
    for(let i=this.first;i<this.rows.length;i++){
      const r=this.rows[i]
      const V=r.celsius>0&&solar(r)>0&&stock.L+stock.P+r.fall>0?visibility(r):face.V
      stock=reduce(stock,r,V===face.V?face:{...face,V})
    }
    return Math.min(20,depth(stock))
  }
  read(face:Face,initial=this.initial,through=this.instant,historyFrom?:number,visibility?:(r:Row)=>number){
    integer(through,this.start,this.instant)
    const events=[]
    let stock=initial,overflow=0,melt=0,added=0,adjustment=0
    for(let i=0;i<this.rows.length;i++){
      let row=this.rows[i]
      if(row.from>through)break
      if(row.to>through){
        if(row.from===through)break
        row=this.runs.find(r=>r.from<=row.from&&r.to>=through)!.source(row.from,through)
      }
      const V=visibility&&row.celsius>0&&solar(row)>0&&(stock.L+stock.P+row.fall)>0?visibility(row):face.V
      const receiver=V===face.V?face:{...face,V}
      const result=reduce(stock,row,receiver)
      // Subtract the partial prefix, without introducing an artificial
      // settlement boundary at the requested start of a history query.
      if(historyFrom!==undefined&&row.from<historyFrom&&row.to>historyFrom){
        const prefix=this.runs.find(r=>r.from<=row.from&&r.to>=historyFrom)!.source(row.from,historyFrom)
        const prior=reduce(stock,prefix,receiver)
        const fresh=result.added-prior.added,loss=result.melt-prior.melt
        events.push({...row,...result,from:historyFrom,fall:row.fall-prefix.fall,B:face.B,V,
          gross:result.gross-prior.gross,added:fresh,melt:loss,settled:result.settled-prior.settled,
          overflow:result.overflow-prior.overflow,depthM:depth(result),freshM:fresh*.01,meltLitresPerM2:loss})
      }
      stock=result
      overflow+=result.overflow;melt+=result.melt;added+=result.added;adjustment+=result.adjustment
      if(historyFrom!==undefined&&row.from>=historyFrom&&row.to>historyFrom)events.push({...row,...result,B:face.B,V,
        depthM:depth(stock),freshM:result.added*.01,meltLitresPerM2:result.melt})
    }
    const {L,P}=stock,D=depth(stock)
    return {L,P,depthM:D,snowDepthM:D,looseShare:D?.01*L/D:0,weight:Math.min(1,D/.05),
      overflow,melt,added,adjustment,events}
  }
}

import {count,key} from './body.ts'

type Hazard='fire'|'breath'
export type Exposure={target:string,cause:Hazard,remainder:number,sources:[string,number][]}
const valid=(cause:Hazard,dose:number)=>cause==='fire'?[5,10,20].includes(dose):cause==='breath'&&dose===10
export function validExposure(e:Exposure){
  return key(e.target)&&count(e.remainder,999)&&Array.isArray(e.sources)&&!!e.sources.length&&
    new Set(e.sources.map(([s])=>s)).size===e.sources.length&&e.sources.every(([s,d])=>key(s)&&valid(e.cause,d))
}
// A saved fraction belongs to a continuous exposure, not the ignition.
// A different fire at the same location cannot inherit an old partial dose.
export class Exposures{
  private active=new Map<string,Exposure>()
  private pending=new Map<string,Exposure>()
  constructor(saved:Exposure[]=[]){
    for(const e of saved)this.pending.set(e.target+'/'+e.cause,e)
  }
  confirm(target:string,cause:Hazard,source:string,dose:number){
    if(!['fire','breath'].includes(cause)||dose!==0&&!valid(cause,dose))throw RangeError('Invalid exposure')
    const id=target+'/'+cause,old=this.pending.get(id)
    const row:Exposure=this.active.get(id)??{target,cause,remainder:0,sources:[]}
    if(dose&&old?.sources.some(([s])=>s===source))row.remainder=old.remainder
    row.sources=row.sources.filter(([s])=>s!==source)
    if(dose)row.sources.push([source,dose])
    if(row.sources.length)this.active.set(id,row)
    else this.active.delete(id)
    if(old&&!dose)old.sources=old.sources.filter(([s])=>s!==source)
  }
  remove(source:string){
    for(const e of this.active.values())this.confirm(e.target,e.cause,source,0)
  }
  tick(ms:number,apply:(target:string,cause:Hazard,actor:string,dose:number,ago:number)=>void){
    this.pending.clear()
    for(const e of this.active.values()){
      let elapsed=e.remainder+ms
      e.remainder=elapsed%1000
      if(elapsed<1000)continue
      const [actor,dose]=e.sources.reduce((a,b)=>a[1]>b[1]||a[1]===b[1]&&a[0]<b[0]?a:b)
      while(elapsed>=1000){
        elapsed-=1000
        apply(e.target,e.cause,actor,dose,elapsed)
      }
    }
  }
  save(){return [...this.active.values()]}
}

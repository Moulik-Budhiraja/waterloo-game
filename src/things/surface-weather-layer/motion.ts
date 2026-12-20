import {approach,type Film} from './film.ts'
import {settle,slope,type Solid,type Winter} from './winter.ts'

export type Deposit=Solid & {wetness:number}
export type Orientation={A:number,B:number,up:number}
type Sample=Orientation & {instant:number,deposit:Deposit}

// A part has one timeline per stable rest point. A transform commit closes
// the previous interval. Reads (including a second camera) never close it.
export class Path {
  rows:Sample[]=[]
  at(time:number){
    for(let i=this.rows.length-1;i>=0;i--)if(this.rows[i].instant<=time)return this.rows[i]
  }
  read(film:Film,solid:Winter,T:number,next:Orientation){
    const prior=this.at(film.instant)
    if(!prior)return
    const {instant,A,B}=prior
    const result={...prior.deposit}
    let first=film.rows.length-1
    while(first>0&&film.rows[first].from>instant)first--
    for(let i=first;i<film.rows.length;i++){
      const dt=((film.rows[i+1]?.from??film.instant)-Math.max(instant,film.rows[i].from))/1000
      result.wetness=approach(result.wetness,film.rows[i].supply*A,Math.max(0,dt),T)
    }
    first=solid.rows.length-1
    while(first>0&&solid.rows[first].from>instant)first--
    for(let i=first;i<solid.rows.length;i++){
      const r=solid.rows[i]
      const dt=((solid.rows[i+1]?.from??solid.instant)-Math.max(instant,r.from))/1000
      settle(result,r,A,B,Math.max(0,dt))
    }
    if(next.up<prior.up){
      const capacity=solid.rows.at(-1)!.depth||.05
      result.snowDepthM=Math.min(result.snowDepthM,capacity*slope(next.up))
    }
    return result
  }
  commit(instant:number,deposit:Deposit,face:Orientation){
    while(this.rows.length&&this.rows.at(-1)!.instant>instant)this.rows.pop()
    const last=this.rows.at(-1)
    if(last&&last.A===face.A&&last.B===face.B&&last.up===face.up)return
    if(last?.instant===instant)this.rows.pop()
    this.rows.push({instant,...face,deposit:{wetness:deposit.wetness,snowDepthM:deposit.snowDepthM,ice:deposit.ice}})
  }
}

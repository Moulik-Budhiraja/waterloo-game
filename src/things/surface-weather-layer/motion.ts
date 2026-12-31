import {approach,type Film} from './film.ts'
import {settle,slope,type Solid,type Winter} from './winter.ts'

export type Deposit=Solid & {wetness:number}
export type Orientation={A:number,B:number,up:number}
type Sample=Orientation & {instant:number,deposit:Deposit}

// A part has one timeline per stable rest point. A transform commit closes
// the previous interval. Reads (including a second camera) never close it.
export class Path {
  rows:Sample[]=[]
  private saved?:{prior:Sample,T:number,rain:number,snow:number,deposit:Deposit,
    wetRow:Film['rows'][number],coldRow:Winter['rows'][number]}
  at(time:number){
    for(let i=this.rows.length-1;i>=0;i--)if(this.rows[i].instant<=time)return this.rows[i]
  }
  read(film:Film,solid:Winter,T:number,next:Orientation){
    const prior=this.at(film.instant)
    if(!prior)return
    const {instant,A,B}=prior
    const f=film.rows,w=solid.rows,rain=f.length-1,snow=w.length-1
    const saved=this.saved
    const valid=saved&&prior===saved.prior&&Object.is(T,saved.T)&&
      f[saved.rain]===saved.wetRow&&w[saved.snow]===saved.coldRow
    const result={...(valid?saved.deposit:prior.deposit)}
    let wet=valid?saved.rain:rain,cold=valid?saved.snow:snow
    if(!valid){
      while(wet>0&&f[wet].from>instant)wet--
      while(cold>0&&w[cold].from>instant)cold--
    }
    for(let i=wet;i<rain;i++){
      const dt=(f[i+1].from-Math.max(instant,f[i].from))/1000
      result.wetness=approach(result.wetness,f[i].supply*A,Math.max(0,dt),T)
    }
    for(let i=cold;i<snow;i++){
      const dt=(w[i+1].from-Math.max(instant,w[i].from))/1000
      settle(result,w[i],A,B,Math.max(0,dt))
    }
    // A short journey can spend an hour at the same exposure. Keep one
    // prefix per part. Never cache the open intervals or the next tilt.
    if((rain-wet>32||snow-cold>32||valid)&&(rain!==wet||snow!==cold))
      this.saved={prior,T,rain,snow,wetRow:f[rain],coldRow:w[snow],deposit:{...result}}
    const seconds=(film.instant-Math.max(instant,f[rain].from))/1000
    result.wetness=approach(result.wetness,f[rain].supply*A,Math.max(0,seconds),T)
    settle(result,w[snow],A,B,Math.max(0,(solid.instant-Math.max(instant,w[snow].from))/1000))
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

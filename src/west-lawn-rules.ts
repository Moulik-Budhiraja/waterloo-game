import {clamp,random} from './geo.ts'
import {shuffle,shuffleBase,shuffleTip,type LawnLane} from './west-lawn-plan.ts'

export type Piece={
  side:number,r:number,mass:number,x:number,z:number,dx:number,dz:number,rollingX:number,rollingZ:number,out:boolean
}
export type Target={x:number,z:number}
const piece=(side:number,x:number,z:number,r:number,mass:number):Piece=>
  ({side,x,z,r,mass,dx:0,dz:0,rollingX:0,rollingZ:0,out:false})
export const discRadius=.0762,ballRadius=.055,jackRadius=.0325

// The whole disc must clear the scoring lines. Distance is from the
// target end of the slab, not from the player's release point.
export function discScore(x:number,v:number,r=discRadius){
  const u=Math.abs(x),margin=r+shuffle.line*.5
  if(v<shuffle.clear+margin||v>shuffleTip-margin)return 0
  if(v<shuffleBase-margin)return u>margin&&u<shuffle.half-margin?-10:0
  const slope=shuffle.half/(3*shuffle.pitch)
  if((shuffleTip-v)*slope-u<margin*Math.hypot(1,slope))return 0
  const row=Math.floor((v-shuffleBase)/shuffle.pitch)
  if(row<0||row>2||row<2&&u<margin)return 0
  const gap=v-shuffleBase-row*shuffle.pitch
  if(gap<margin||gap>shuffle.pitch-margin)return 0
  return [7,8,10][row]
}
export function bocceScore(pieces:Piece[]){
  const p=pieces[0],gap=(q:Piece)=>Math.hypot(q.x-p.x,q.z-p.z)
  const teams=[0,1].map(side=>pieces.filter(q=>q.side===side&&!q.out).map(gap))
  return teams.map((q,i)=>q.filter(d=>d+.0001<Math.min(...teams[1-i])).length)
}
const step=1/240
export function knock(a:Piece,b:Piece,bounce:number){
  const u=b.x-a.x,v=b.z-a.z,R=a.r+b.r,sq=u*u+v*v
  if(sq>=R*R)return 0
  const d=Math.sqrt(sq),nx=d?u/d:0,nz=d?v/d:1
  const p=b.mass/(a.mass+b.mass),q=1-p,gap=R-d+.000003
  a.x-=p*gap*nx;a.z-=p*gap*nz;b.x+=q*gap*nx;b.z+=q*gap*nz
  const speed=nx*(a.dx-b.dx)+nz*(a.dz-b.dz)
  if(speed<0)return 0
  const impulse=speed*(1+bounce)
  a.dx-=p*impulse*nx;a.dz-=p*impulse*nz
  b.dx+=q*impulse*nx;b.dz+=q*impulse*nz
  return speed
}
export class LawnEnd {
  lane:LawnLane
  pieces:Piece[]=[]
  rolling=false
  shots=0
  drag:number
  bocce:boolean
  seed:()=>number
  pending=0
  constructor(lane:LawnLane){
    this.lane=lane
    this.bocce=lane.kind==='bocce'
    this.drag=this.bocce?1.879:2.218
    this.seed=random(lane.id*389+(this.bocce?377:977))
    this.reset()
  }
  get openingX(){return this.lane.id===1?.113:-.263}
  reset(){
    this.shots=0;this.rolling=false;this.pending=0
    this.pieces=this.bocce?[piece(-1,this.openingX,16.484,jackRadius,.153)]:[]
  }
  score(){
    if(this.bocce)return bocceScore(this.pieces)
    const result=[0,0]
    for(const q of this.pieces)if(!q.out)result[q.side]+=discScore(q.x,this.lane.d-q.z)
    return result
  }
  get complete(){return this.shots>=8&&!this.rolling}
  get team(){return this.shots%2}
  get release(){return this.bocce?1.246:shuffle.clear+.231}
  get offset(){return (this.team?1:-1)*(this.bocce?.489:.393)}
  get radius(){return this.bocce?ballRadius:discRadius}
  get target(){
    const q=this.pieces[0]
    return this.bocce?{x:q.x,z:q.z}:{x:-.23,z:this.lane.d-shuffleBase-shuffle.pitch*1.5}
  }
  aim(turn:number,pitch:number):Target{
    const half=this.lane.w*.5-this.radius
    const center=this.complete&&this.bocce?{x:this.openingX,z:16.484}:this.target
    const a=Math.abs(turn)>.731?0:clamp(turn,-.478,.478)
    const v=Math.abs(turn)>.731?.205:clamp(pitch,-.36,.739)
    return {
      x:clamp(center.x+a*(this.bocce?5.153:2.507),-half,half),
      z:clamp(center.z+(.205-v)*(this.bocce?11.28:6.079),this.bocce?10.832:9.006,this.lane.d-.24)
    }
  }
  opponent(){
    const rnd=this.seed
    if(this.bocce){
      const jack=this.pieces[0],k=.16+rnd()*.529
      return {x:clamp(jack.x+(rnd()-.5)*k*2,-1.51,1.51),z:clamp(jack.z+(rnd()-.5)*k*2,10.49,this.lane.d-.229)}
    }
    const row=rnd()>.636?0:1
    const score=this.pieces.find(q=>!q.out&&!q.side&&discScore(q.x,this.lane.d-q.z)>0)
    if(score&&rnd()<.433)return {x:score.x+(rnd()-.5)*.101,z:score.z+1.16}
    return {x:(rnd()>.32?1:-1)*(.187+rnd()*.161),z:this.lane.d-shuffleBase-shuffle.pitch*(row+.259+rnd()*.568)}
  }
  send(target:Target){
    if(this.rolling||this.complete)throw Error('End is not ready')
    const p=piece(this.team,this.offset,this.release,this.radius,this.bocce?.89:.425)
    const u=target.x-p.x,v=target.z-p.z,d=Math.hypot(u,v)
    const scale=Math.sqrt(2*this.drag/Math.max(d,.01))
    p.dx=u*scale;p.dz=v*scale
    this.shots++
    this.pieces.push(p)
    this.rolling=true
  }
  private edge(q:Piece){
    const x=this.lane.w*.5-q.r,z=this.lane.d-q.r
    if(!this.bocce){
      if(Math.abs(q.x)>x||q.z>z||q.z<q.r){
        q.dx=q.dz=0;q.out=true
      }
      return
    }
    if(Math.abs(q.x)>x){q.dx=-q.dx*.584;q.x=clamp(q.x,-x,x)}
    if(q.z>z||q.z<q.r){q.dz=-q.dz*.584;q.z=clamp(q.z,q.r,z)}
  }
  // Fixed substeps keep fast disc impacts consistent on phones and
  // desktops. Friction is integrated through the last partial step.
  advance(dt:number){
    let impact=0
    this.pending+=dt
    const all=this.pieces
    while(this.rolling&&this.pending>=step){
      this.pending-=step
      for(const q of all){
        if(q.out)continue
        const speed=Math.hypot(q.dx,q.dz)
        if(speed===0)continue
        const drag=this.drag*(q.side<0?1.193:1),duration=Math.min(step,speed/drag)
        const scale=Math.max(0,1-drag*step/speed)
        const u=q.dx*duration*(1+scale)*.5,v=q.dz*duration*(1+scale)*.5
        q.x+=u;q.z+=v
        q.rollingZ-=u/q.r;q.rollingX+=v/q.r
        q.dx*=scale;q.dz*=scale
        this.edge(q)
      }
      for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
        const a=all[i],b=all[j]
        if(a.out||b.out)continue
        impact=Math.max(impact,knock(a,b,this.bocce?.702:.735))
      }
      this.rolling=all.some(q=>q.dx||q.dz)
    }
    if(!this.rolling)this.pending=0
    return impact
  }
}

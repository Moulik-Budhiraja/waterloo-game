type Tail={start:number,amount:number}
export class Axis {
  private tails:Tail[]=[]
  command=0
  residual(now:number){
    let sum=0
    this.tails=this.tails.filter(t=>{
      const u=Math.max(0,(now-t.start)*10)
      if(u>=1-1e-10)return false
      sum+=t.amount*(1-u*u*(3-2*u))
      return true
    })
    return sum
  }
  reset(value:number){this.command=value;this.tails=[]}
  step(target:number,now:number,reduced:boolean){
    if(reduced)return this.reset(target)
    let delta=target-this.command,lag=this.residual(now)
    this.command=target
    if(delta*lag<0){
      const fraction=Math.max(0,1+delta/lag)
      if(fraction){
        for(const t of this.tails)t.amount*=fraction
        return
      }
      this.tails=[]
      delta+=lag
      lag=0
    }
    const amount=Math.sign(delta)*Math.min(Math.abs(delta)*.15,Math.max(0,.06-Math.abs(lag)))
    if(amount)this.tails.push({start:now,amount})
  }
}
export class Look {
  yaw=new Axis()
  pitch=new Axis()
  time=0
  reduced=false
  // The player's own choice of an unsmoothed view.
  direct=false
  private carry=0
  private horizontal=0
  private vertical=0
  get a(){return this.yaw.command-this.yaw.residual(this.time)}
  get b(){return this.pitch.command-this.pitch.residual(this.time)}
  reset(a:number,b:number){this.yaw.reset(a);this.pitch.reset(b);this.carry=0}
  change(a:number,b:number){
    if(!Number.isFinite(a+b))return
    const plain=this.reduced||this.direct
    this.yaw.step(this.yaw.command+a,this.time,plain)
    this.pitch.step(Math.max(-.38,Math.min(1.22,this.pitch.command+b)),this.time,plain)
  }
  advance(dt:number,x:number,y:number){
    if(!(dt>0&&Number.isFinite(dt)))return
    // A change of key state closes the outstanding partial interval.
    if(x!==this.horizontal||y!==this.vertical){
      if(this.carry)this.change(this.horizontal*2.16*this.carry,this.vertical*1.36*this.carry)
      this.carry=0
      this.horizontal=x;this.vertical=y
    }
    const end=this.time+dt
    if(x||y){
      this.time-=this.carry
      while(this.time+1/120<=end+1e-10){
        this.time+=1/120
        this.change(x*2.16/120,y*1.36/120)
      }
      this.carry=Math.max(0,end-this.time)
    }else this.carry=0
    this.time=end
  }
}

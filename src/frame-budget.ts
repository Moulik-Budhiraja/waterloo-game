// CSS and the HUD keep their own resolution. Cap the costly scene pass in
// pixels as well as by scale so a Retina screen can reach the same workload
// as a smaller display. Keep the full scene, lighting and contact shadows.
const levels=[
  {pixels:3350000,scale:1,shadow:3072},
  {pixels:1600000,scale:1,shadow:2048},
  {pixels:1000000,scale:.94,shadow:2048},
  {pixels:830000,scale:.88,shadow:1792},
  {pixels:660000,scale:.81,shadow:1536},
  {pixels:520000,scale:.75,shadow:1536},
  // Only the Performance setting starts here. Adaptive resolution on its
  // own never gives up this much.
  {pixels:400000,scale:.66,shadow:1024}
]
const lowest=5
export function renderSettings(level:number,width:number,height:number,dpr:number,mobile:boolean){
  const area=Math.max(1,width*height),{pixels,scale,shadow}=levels[level]
  const full=Math.min(dpr,mobile?1.6:1.5,Math.sqrt((mobile?1400000:3350000)/area))
  const output=level===0?full:Math.min(full,Math.sqrt(levels[1].pixels/area))
  const ratio=Math.min(output,full*scale,Math.sqrt(pixels/area))
  return {output,scale:ratio/output,samples:level===0?(mobile?2:4):0,shadow:mobile?1536:shadow}
}

// The player's own limit on frames a second. 0 draws every one the screen asks for.
export class Pace {
  private due=0
  private rate=0
  get limit(){return this.rate}
  set limit(rate:number){this.rate=rate;this.due=0}
  // Turns are counted from the last one due, so an uneven screen still
  // averages the chosen rate. A little early counts, or a steady one would miss.
  ready(now:number){
    if(!this.rate)return true
    if(now<this.due-4)return false
    const step=1000/this.rate
    this.due=Math.max(this.due,now-step)+step
    return true
  }
  // A chosen rate below 60 is not a slow machine.
  cost(delta:number){return this.rate&&this.rate<60?delta*this.rate/60:delta}
}

// At vsync the frame interval alone can't tell us how much GPU time is
// available. Sample occasionally while below full quality, without waiting.
export function drawTimer(context:WebGLRenderingContext|WebGL2RenderingContext){
  if(!('createQuery' in context))return
  const gl=context,ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  if(!ext)return
  const target=ext.TIME_ELAPSED_EXT,end=()=>gl.endQuery(target)
  let query:WebGLQuery|null=null,next=0
  let cost:number|undefined
  return {
    get ms(){return cost},
    begin(now:number,measure:boolean){
      if(now<next)return
      next=now+400
      cost=undefined
      if(query){
        if(measure&&gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)&&!gl.getParameter(ext.GPU_DISJOINT_EXT)){
          const ms=gl.getQueryParameter(query,gl.QUERY_RESULT)*1e-6
          if(ms>0&&Number.isFinite(ms))cost=ms
        }
        gl.deleteQuery(query);query=null
      }
      if(!measure||gl.getQuery(target,gl.CURRENT_QUERY))return
      query=gl.createQuery()
      if(!query)return
      gl.beginQuery(target,query)
      return end
    }
  }
}

// Use actual presented-frame opportunities, never the clamped simulation
// step. One slow load must not send a healthy scene down the quality ladder.
export class FrameBudget {
  level:number
  frame=0
  private count=0
  private time=0
  private stable=0
  private still=0
  private straight=0
  private recovery=levels.map(()=>6000)
  private probing=false
  private pressure=0
  private stalled=false
  private skip=2
  private shadowAt=-Infinity
  // The player's graphics quality is the best level that recovery can reach.
  floor:number
  // Frames that share one sun shadow map at a reduced quality. The player can
  // also ask for a fresh one every time.
  every=1
  fresh=false
  constructor(width=0,height=0,dpr=1,mobile=false,floor=0){
    // On large displays, reallocating a full multisampled scene just as
    // the loading screen fades can stall the first visible frames. Start
    // with the smaller buffer and let the normal recovery test raise it.
    const {output}=renderSettings(0,width,height,dpr,mobile)
    this.floor=floor
    this.level=Math.max(floor,width*height*output*output>levels[1].pixels?1:0)
  }
  reset(){
    this.count=this.time=this.stable=this.still=this.straight=0
    this.skip=2
    this.pressure=0
    this.stalled=false
    this.shadowAt=-Infinity
  }
  // The directional map and its projection stay paired. Under load reuse it
  // for one 60 Hz frame, but never after a stall, a resize or a new arrival.
  // The contact pass continues to use the current frame's depth every time.
  refreshShadow(now:number,hasMap:boolean){
    if(this.level>=2&&!this.fresh&&hasMap&&now>this.shadowAt&&now-this.shadowAt<25)return false
    // The lamps update on the other frame. A stall never holds an old shadow.
    if(hasMap&&this.frame%this.every!==this.every-1&&now>this.shadowAt&&now-this.shadowAt<100)return false
    this.shadowAt=now
    return true
  }
  sample(delta:number,moving=false,gpuMs?:number,turning=false){
    if(!Number.isFinite(delta)||delta<=0){this.reset();return false}
    // Ignore one interruption. A consistently slow renderer must still
    // be able to step down, even if every frame takes over a quarter second.
    if(delta>=250&&!this.stalled){this.reset();this.stalled=true;return false}
    this.stalled=delta>=250
    this.still=moving?0:this.still+delta
    this.straight=turning?0:this.straight+delta
    if(this.skip){this.skip--;return false}
    this.count++
    this.time+=Math.min(delta,1000/30)
    const mean=this.time/this.count
    const slow=this.count>=8&&mean>23
    if(!slow&&this.count<24)return false
    const old=this.level
    // Estimate the missed refreshes in each 24-frame window. At the
    // smaller scene sizes, keep fine detail through a brief pair of
    // misses. A third miss or a failed upgrade still triggers a quick
    // response. A healthy window clears the count.
    const misses=mean>18.3?3:mean>17.55?2:mean>17.1?1:0
    this.pressure=misses?Math.min(3,this.pressure+misses):0
    if(slow||this.pressure>=(old>=3&&!this.probing?3:2)){
      // A failed probe goes back one step. Also try level 2 before reducing
      // detail further, as it already halves the sun shadow refresh rate
      // and caps the scene at one megapixel.
      const step=slow&&old!==1&&!this.probing?2:1
      this.level=Math.max(this.floor,Math.min(lowest,old+step))
      this.stable=0
      // Back off only the costly transition. A failed MSAA probe shouldn't
      // slow the return to a sharper scene after leaving a crowded area.
      if(this.probing)this.recovery[this.level]=Math.min(60000,this.recovery[this.level]*2)
      this.probing=false
    }else if(mean<17.05&&(old>this.floor||this.probing)){
      const retry=this.recovery[old]
      // The smaller steps add at most 27% more pixels. Count a smooth
      // window twice when the draw used less than two thirds of a frame.
      // Keep the two-second trial and the full wait after a failed upgrade.
      const spare=old>=3&&mean>=14&&!this.probing&&retry===6000&&gpuMs!==undefined&&gpuMs>0&&gpuMs<1000/90
      this.stable+=this.time*(spare?2:1)
      if(this.probing&&this.stable>=2000){this.recovery[old+1]=6000;this.probing=false}
      // Level 2 to 1 can add 60% more pixels and a shadow pass every
      // frame. Reserve a quarter of a frame for that step. Restoring
      // MSAA needs more room, so wait for half a frame and a still view.
      const ready=mean<14||(old===1
        ?this.still>=1500&&(gpuMs===undefined||gpuMs<1000/120)
        :old!==2||gpuMs===undefined||gpuMs<1000/80)
      // A spin can point at open sky for one timing sample and a dense
      // facade for the next. Let the view settle before the larger upgrades.
      const settled=old>3||this.straight>=500
      if(old>this.floor&&ready&&settled&&this.stable>=(mean<14&&retry===6000?2000:retry)){
        this.level--;this.probing=true;this.stable=0
      }
    }else if(old>=3&&!this.probing&&this.pressure===1){
      // A single miss delays recovery. Alternating good and bad windows
      // cannot accumulate credit, even with spare GPU time.
      this.stable=Math.max(0,this.stable-2*this.time)
    }else this.stable=0
    this.count=this.time=0
    if(old===this.level)return false
    this.pressure=0
    this.skip=4
    return true
  }
}

// Directions are horizontal. The scripted course is straight within a driven
// interval. A carried or reversing player cannot earn progress by world speed.
export function auditPath(solves,{pane,refusal}={}){
  let longest=0,stall=0,window=[],sum=0,dir,update=0
  let requested=0,denied=0,progress=0,first=null,closest=null
  let episodes=0,separated=0,contact=false,retreat=0,retreatStep=null,heldSteps=0
  const fail=(event,s,expected,actual,unit,pair=null)=>{
    first??={event,step:s.step,expected,actual,unit,pair}
  }
  for(const s of solves){
    const [x,z]=s.request,len=Math.hypot(x,z)
    const dx=s.feet[0]-s.fromFeet[0]-s.carry[0],dz=s.feet[2]-s.fromFeet[2]-s.carry[2]
    const gain=len?(dx*x+dz*z)/len:0
    const distance=len*1.93/120
    requested+=distance
    let blocked=false
    // Diagnostic pane spans the reserved lane at standing height. Minimize
    // |x(t)-pane(t)| on the full segment, even with two clear endpoints.
    if(pane){
      const a=s.fromFeet[0]-pane.x,b=s.feet[0]-(pane.x+(pane.dx??0))
      const fraction=a===b?0:Math.max(0,Math.min(1,a/(a-b)))
      const extent=pane.half+s.shape.radius
      const gap=Math.abs(a+(b-a)*fraction)-extent
      if(!closest||gap<closest.gap)closest={gap,pair:pane.id,step:s.step,fraction}
      if(a*b<0&&Math.min(Math.abs(a),Math.abs(b))>=extent)
        fail('through-wall',s,0,-gap,'m',pane.id)
      else if(gap<-.0001-1e-12)fail('penetration',s,.0001,-gap,'m',pane.id)
      blocked=gap<=.000001&&a*x<0
      if(blocked){
        heldSteps++
        const kind=contact?'constraint':'contact'
        if(!contact)episodes++
        contact=true
        if(!refusal||s.refused?.pair!==pane.id||s.refused.kind!==kind||s.refused.cause!=='closed')
          fail('refusal',s,kind,s.refused??null,'event',pane.id)
        denied+=Math.max(0,distance-gain)
      }else if(s.refused)fail('spurious refusal',s,null,s.refused,'event',pane.id)
      separated=Math.abs(b)-extent>.002?separated+1:0
      if(separated>=2)contact=false
      if(episodes&&a*x>0&&gain>0){
        if(retreatStep===null&&refusal){
          const edges=s.inputs,at=(s.step-1)/2
          if(edges?.length!==2||edges[0][0]!==at||edges[1][0]!==at||
            edges[0][1]!=='up'||edges[0][2]!=='KeyW'||edges[1][1]!=='down'||edges[1][2]!=='KeyS')
            fail('retreat edge',s,'release W and press S',edges??null,'input',pane.id)
        }
        retreatStep??=s.step
        retreat+=gain
      }
    }
    const direction=len?[x/len,z/len]:null
    if(!direction||blocked||s.to!=='walker'||s.from!==s.to||
      dir&&(Math.abs(direction[0]-dir[0])>1e-6||Math.abs(direction[1]-dir[1])>1e-6)){
      window=[];sum=update=stall=0
    }
    dir=direction
    if(!direction||blocked||s.to!=='walker'||s.from!==s.to)continue
    progress+=gain
    update+=gain
    if(s.step%2)continue
    stall=update<=1e-9?stall+1:0
    longest=Math.max(longest,stall)
    sum+=update
    window.push(update)
    update=0
    if(window.length>60)sum-=window.shift()
    if(window.length===60&&sum<.10-1e-12)fail('progress',s,.10,sum,'m')
  }
  if(refusal){
    const end=solves.at(-1)
    if(heldSteps!==120)fail('refusal length',end,120,heldSteps,'solve',pane.id)
    if(episodes!==1)fail('episodes',end,1,episodes,'count',pane.id)
    if(retreatStep!==refusal.resume||retreat<.10-1e-12||contact)
      fail('retreat',end,{step:refusal.resume,minimum:.10},{step:retreatStep,retreat},'m',pane.id)
  }
  return {first,requested,denied,progress,longest,stallSeconds:longest/60,episodes,closest,retreatStep,retreat}
}

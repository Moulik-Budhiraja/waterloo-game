// Executed in the frozen game after the camera pairs. No environment writes.
export async function witnesses({site,snow,t}){
  const q=walk.snowCoverQA,h=3600000,rows=[]
  const near=(x,y)=>{if(!(Math.abs(x-y)<1e-6))throw Error(x+' vs '+y)}
  const reset=async(L=0,P=0,rateMmH=4,celsius=-4)=>{
    q.reset(17,t,{L,P})
    q.force({rateMmH,celsius,cloud:0,sun:[0,.6,.8],precipitation:rateMmH?'snow':'none'})
    await q.ready()
  }
  const advance=async n=>{q.advanceTo(t+n*h);await q.ready()}
  if(!snow){
    const faces=[{V:0},{normal:[0,.8,-.6]},{},{normal:[0,.8,.6]},{code:5}]
    for(const temp of [4,0]){
      await reset(0,4,0,temp)
      for(const n of [1,4]){
        await advance(n)
        const readings=faces.map(f=>q.witness(f))
        readings.forEach((s,i)=>{
          const loss=temp?Math.min(4,[.5,.85,1,1.15,1.25][i]*n):0
          near(s.melt,loss);near(s.depthM,(4-loss)*.0025)
        })
        rows.push({temp,n,readings})
      }
    }
  }else if(site==='E'){
    await reset()
    await advance(1)
    for(const [w,d] of [[{},.03925],[{up:.5},.01925],[{up:.2},0],[{E:0},0],[{E:.37339197},.01418568]]){
      const s=q.witness(w)
      near(s.depthM,d);near(s.weight,d/.05)
      rows.push(s)
    }
    await reset(1999,0,1000)
    await advance(1)
    const full=q.witness(),empty=q.witness({L:0})
    near(full.depthM,19.99925);near(full.overflow,999);near(empty.depthM,9.99925)
    q.force({pin:0});await q.ready();near(q.witness().snowDepthM,0)
    q.force({pin:null});await q.ready();near(q.witness().snowDepthM,full.depthM)
    const measurement={time:t+h,depth:0,id:'station'}
    q.force({measurement});await q.ready()
    const rev=q.stats().revision
    q.force({measurement});near(q.stats().revision,rev)
    near(q.witness().depthM,0);near(q.witness().adjustment,-2000)
    let rejected=false
    try{q.force({measurement:{...measurement,depth:21,id:'bad',local:true}})}catch{rejected=true}
    if(!rejected||q.stats().revision!==rev)throw Error('Invalid depth accepted')
    rows.push({full,empty,measured:q.witness(),rejected})
    await advance(0);near(q.witness().L,1999)
  }else{
    await reset();await advance(5)
    const jump=q.witness()
    await reset()
    for(let i=1;i<=5;i++){
      await advance(i)
      near(q.witness().depthM,.03925*i);near(q.witness().P,.1*i)
    }
    near(jump.depthM,q.witness().depthM)
    rows.push(jump)
    for(const rateMmH of [.001,0]){
      await reset(0,0,10)
      await advance(1);q.force({rateMmH});await q.ready()
      await advance(2);q.force({rateMmH:0,precipitation:'none'});await q.ready()
      await advance(11)
      const day=q.daily()[0]
      near(day.cm,10+rateMmH)
      if(day.qualifies!==Boolean(rateMmH))throw Error('Wrong storm threshold')
      rows.push(day)
    }
  }
  return rows
}

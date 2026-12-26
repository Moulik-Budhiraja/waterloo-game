import assert from 'node:assert/strict'

export function probes(id){
  const qa=walk.moonQA
  if(id==='below'){
    const suns=[[0,1,0],[1,0,0],[0,-1,0],[-1,0,0]]
    return [...suns.map(s=>qa.forced([0,1,0],s,60,43.4684493,1)),
      qa.forced([0,-1,0],[0,1,0],60,43.4684493,1)]
  }
  const before=qa.observe()
  let rejected=0
  for(const [m,d] of [[[0,1,0],Infinity],[[0,0,0],60]]){
    try{qa.probe(m,[1,0,0],d,43)}catch(e){if(e instanceof RangeError)rejected++}
  }
  const restart=qa.restart()
  return {before,after:qa.observe(),rejected,restart}
}
function near(a,b,t=1e-5){
  assert.ok(Math.abs(a-b)<=t,a+' outside '+b+' ± '+t)
}
function geometry({rows}){
  const sum=f=>rows.reduce((a,r)=>a+f(r),0)
  const n=sum(r=>r[2])
  return {area:n/64,size:2*Math.sqrt(n/64/Math.PI),lit:sum(r=>r[3])/n,
    x:sum(r=>(r[0]+.5)*r[2])/n,y:sum(r=>(r[1]+.5)*r[2])/n}
}
export function grade({day,night,below,snow,covered,recovery}){
  for(const [step,expected,F,alt,az,distance,deg] of [
    [day,4.595,.5612755,21.51775,106.56983,60.207144,.518456],
    [night,4.981,.99910547,24.88104,75.74712,55.542395,.561999]]){
    const {mask,reading}=step.sky.auto,m=geometry(mask)
    console.log('disc',m)
    near(m.size,expected,.15);near(m.lit,F,.02);near(m.x,480,.15);near(m.y,270,.15)
    const s=reading.sample,[x,y,z]=s.moonDirection
    near(Math.asin(y)*180/Math.PI,alt,.001)
    near(Math.atan2(x,-z)*180/Math.PI,az,.001)
    near(s.moonDistanceEarthRadii,distance);near(s.moonDiameterDeg,deg,.001)
    near(s.illuminated,F)
    near(reading.uniforms.radius,Math.sin(deg*Math.PI/360))
    assert.ok(step.sky.green>=3)
    assert.ok(step.player.auto.mask.rows.some(r=>r[4]>0))
  }
  near(day.sky.auto.reading.sample.moonPhase,.268691)
  near(day.sky.auto.reading.lighting.moonStrength,0)
  assert.ok(day.sky.auto.mask.rows.reduce((a,r)=>a+(r[0]-479.5)*r[3],0)>0)
  const n=geometry(night.player.auto.mask)
  assert.ok(n.x<480&&n.y<270)
  const h=below.sky.auto.reading.sample
  near(Math.asin(h.moonDirection[1])*180/Math.PI+h.moonDiameterDeg/2,-19.59937,.001)
  assert.equal(below.sky.auto.mask.rows.length,0)
  const [dark,right,full,left,hidden]=below.probes
  for(const [i,m] of [dark,right,full,left].entries())near(geometry(m).lit,[0,.5,1,.5][i],.02)
  assert.ok(dark.rows.some(([x,y,count])=>x===480&&y===270&&count===64))
  const moment=m=>m.rows.reduce((a,r)=>a+(r[0]-479.5)*r[3],0)
  assert.ok(moment(right)*moment(left)<0)
  assert.ok(hidden.rows.length&&hidden.rows.every(r=>r[4]===0))
  for(const row of covered.sky.auto.mask.rows)assert.deepEqual(row.slice(4),[0,0,0,0])
  assert.deepEqual(recovery.sky.auto.mask,night.sky.auto.mask)
  const {before,after,rejected,restart}=recovery.probes
  assert.deepEqual(before,after)
  assert.equal(rejected,2)
  assert.ok(restart.failed&&restart.retained===0&&restart.live===1&&restart.accepted===0)
  assert.deepEqual(restart.sample,before.sample)
  for(const {auto,off,full,unfolded,max} of [snow.player,snow.wide,snow.sky,snow.feet]){
    for(const frame of [auto,off,full,unfolded])assert.equal(frame.draws,1)
    assert.equal(auto.calls,off.calls)
    assert.equal(auto.triangles,off.triangles)
    assert.ok(max<=1)
    assert.deepEqual(auto.mask,full.mask)
    assert.equal(auto.mask.rows.length,unfolded.mask.rows.length)
    for(const [i,r] of auto.mask.rows.entries()){
      const f=unfolded.mask.rows[i]
      assert.ok(r[2]>0)
      assert.deepEqual(r.slice(0,5),f.slice(0,5))
      for(let j=5;j<8;j++)near(r[j],f[j],1/255)
    }
  }
}

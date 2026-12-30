import assert from 'node:assert/strict'
import {join} from 'node:path'
import {writeFileSync} from 'node:fs'
import {near,expected} from '../time-of-day-lighting/reference.mjs'

export async function survey(page,tiles,view,out,pixels){
  const trace=await page.evaluate(({tiles,view})=>{
    const {moonQA:qa,terrain,environmentQA,ephemerisQA}=walk
    const state=()=>({reading:qa.observe(),readers:qa.readers(),pages:[...terrain.ground.pages.keys()],tiles:[...terrain.tiles.keys()]})
    const before=state()
    const points=tiles.map(key=>{
      const [x,z]=key.split('_').map(i=>256*Number(i)+128)
      return {x,y:0,z}
    })
    points.push({x:4207.84,y:0,z:2222.2})
    const batch=qa.batch(points)
    const local=points.map(point=>{
      const {sun,moonDirection,moonPhase,instant,cloud,snowDepthM}=environmentQA.at({...point,enclosure:{exposure:'open',clearSky:true}})
      const orbit=ephemerisQA.service().at(point,instant)
      return {sun,moonDirection,moonPhase,instant,cloud,snowDepthM,orbit,point}
    })
    const after=state()
    return {before,after,batch,local,cube:qa.cube(view),restored:state()}
  },{tiles,view})
  writeFileSync(join(out,'points.json'),JSON.stringify(trace))
  assert.deepEqual(trace.before,trace.after)
  assert.deepEqual(trace.before,trace.restored)
  assert.equal(trace.before.readers,1)
  const {samples,notifications}=trace.batch
  assert.equal(notifications,0)
  assert.equal(samples.length,tiles.length+1)
  assert.equal(new Set(samples.map(s=>s.moonDirection.join())).size,samples.length)
  for(const [i,s] of samples.entries()){
    const local=trace.local[i],o=local.orbit
    assert.deepEqual(s.point,local.point)
    assert.equal(s.instant,local.instant)
    for(const k of ['moonPhase','moonDirection','sun']){near(s[k],local[k]);near(s[k],o[k])}
    near(s.moonDiameterDeg,o.moonDiameterDeg)
    near(s.moonDistanceEarthRadii,o.moonDistanceEarthRadii)
    const ref=expected(local,{...s,providers:{lunar:'bound'}})
    near(s.moonRGB,ref.moonRGB);near(s.incomingRay,ref.incomingRay)
  }
  const k=samples.at(-1),[x,y,z]=k.moonDirection
  near(Math.asin(y)*180/Math.PI,24.90817,.001)
  near(Math.atan2(x,-z)*180/Math.PI,75.76537,.001)
  near(k.moonDiameterDeg,.562004,.001)
  console.log('points',samples.length,'cube',trace.cube.faces)
  assert.equal(trace.cube.faces.filter(v=>v>0).length,1)
  assert.ok(trace.cube.restored)
  const frames=await page.evaluate(view=>walk.moonQA.flight(view,walk.lens),view)
  assert.equal(frames.length,9)
  for(const f of frames){
    const bytes=Buffer.from(f.png,'base64')
    writeFileSync(join(out,'flight-'+f.mix+'-'+f.mode+'.png'),bytes)
    delete f.png
    f.data=await pixels(bytes)
    assert.deepEqual(f.sample,trace.cube.sample)
    near([f.sample.point.x,f.sample.point.y,f.sample.point.z],view.at)
  }
  const peaks=[]
  for(const mix of [0,.5,1]){
    const [a,b,c]=frames.filter(f=>f.mix===mix)
    assert.equal(a.calls,b.calls);assert.equal(a.triangles,b.triangles)
    let delta=0,green=0
    for(let i=0;i<a.data.length;i++){
      if(i%4===3)assert.equal(a.data[i],c.data[i])
      if(i%4===1)green=Math.max(green,a.data[i]-b.data[i])
      delta=Math.max(delta,Math.abs(a.data[i]-c.data[i]))
    }
    peaks.push(green)
    console.log('flight',mix,a.calls,a.triangles,delta,green)
    assert.ok(delta<=1&&green>=3)
  }
  assert.ok(peaks[1]<=Math.max(peaks[0],peaks[2])+1)
  writeFileSync(join(out,'flight.json'),JSON.stringify(frames.map(({data,...f})=>f)))
}

export function gradeLight(results){
  for(const [id,row] of Object.entries(results)){
    const {lighting:s,sample}=row.player.auto.reading
    const {beam,ground,axis,power}=row.light
    assert.equal(s.providers.lunar,'bound')
    near(sample.moonRGB,s.moonRGB)
    near(sample.incomingRay,s.incomingRay)
    if(['day','below','covered'].includes(id)){
      near(s.moonStrength,0)
      if(id==='covered'){near(power,0);near(beam,[0,0,0]);assert.equal(s.incomingRay,null)}
      continue
    }
    near(beam,[.085241,.129230,.213970],1e-5)
    near(power,.213970,1e-5)
    near(axis,s.moonDirection)
    near(s.incomingRay,axis.map(x=>-x))
    near(beam.map(x=>x*axis[1]),[.035864,.054372,.090025],1e-5)
    near([-axis[0]/axis[1],-axis[2]/axis[1]],[-2.08981,.53086],1e-5)
    near(ground,id==='night'?[.0392,.0434,.07]:[.08715,.09555,.105])
  }
  const {night,snow,covered,recovery}=results
  for(const v of [snow,recovery]){
    assert.ok(v.field-night.field>=15&&v.contrast>=6)
    const mask=v.visibility
    assert.ok(mask.includes(0)&&mask.includes(1)&&mask.some(n=>n>0&&n<1))
  }
  assert.ok(Math.abs(covered.contrast)<=3)
}

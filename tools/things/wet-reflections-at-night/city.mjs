import {flightReadback} from './readback.mjs'
import {stressFlight} from './stress.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {preparePairs,fixedPair} from '../ambient-light-and-occlusion/flight.mjs'
import {draw} from '../../../src/things/capture-harness/browser.mjs'
import {registry} from '../../../src/things/night-light-rendering/index.ts'
import {source} from '../../../src/things/night-light-rendering/photometry.ts'
import {pack} from '../../../src/things/night-light-rendering/field.ts'
import {Atlas} from '../../../src/things/ground-surfaces/atlas.ts'

export async function travel({out,page,save,step,views}){
  await step('live',{},['C','W','H'])
  await preparePairs(page,out)
  await page.evaluate(flightReadback)
  const fixed=[]
  for(const v of views)fixed.push(await fixedPair(page,v,draw,'fixed-'+v.id.toLowerCase()))
  save('fixed',fixed)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.exposeFunction('wetProgress',(name,data)=>save(name,data))
  const trip=await page.evaluate(async()=>{
    const {skyQA,chase}=walk,pair=lightingPairs,old=skyQA.record.flight
    const timers=[setTimeout,clearTimeout],frames=[],forced=[]
    const dest={x:276.58,z:-106.05,yaw:.67,pitch:.16,label:'Ring Road'}
    let error
    try{
      wetReflectionQA.flight(true)
      ;[window.setTimeout,window.clearTimeout]=window.realTimers
      pair.mode(false)
      skyQA.record.flight=(mix,redraw)=>{
        if(error)return
        try{
          const pose=chase.camera.position.toArray(),seed=__take.seed
          const compare=(auto,weight,name)=>{
            pair.mode(true);redraw(weight)
            const full=pair.finish()
            if(seed!==__take.seed)throw Error('Flight RNG drift')
            const result=pair.compare(auto,full)
            pair.save(name+'-auto',auto.data);pair.save(name+'-full',full.data)
            if(auto.passes.length>1)for(const [i,pass] of auto.passes.entries()){
              pair.save(name+'-pass-'+i,pass.data)
              pair.save(name+'-pass-'+i+'-full',full.passes[i].data)
            }
            window.wetProgress(name,result)
            return result
          }
          frames.push({pose,mix,result:compare(pair.finish(),mix,'frame-'+frames.length)})
          if(!forced.length&&pose[1]>=201.999){
            const cam=chase.camera,rotation=cam.quaternion.clone()
            try{
              cam.position.set(280.32,202,-101.35);cam.rotation.set(-Math.PI/2,0,0,'YXZ')
              for(const weight of [0,.5,1]){
                pair.mode(false);redraw(weight)
                forced.push({weight,result:compare(pair.finish(),weight,'mix-'+forced.length)})
              }
            }finally{cam.position.fromArray(pose);cam.quaternion.copy(rotation)}
          }
          // Restore the actual pose after the forced overhead probe only.
          // Other pairs already presented this pose at the same instant.
          pair.mode(false)
          if(pose[1]>=201.999&&forced.length&&frames.filter(f=>f.pose[1]>=201.999).length===1){
            redraw();pair.mode(false)
          }
        }catch(e){error=String(e)+' '+e.stack;window.wetProgress('flight-error',{error})}
      }
      await walk.travel(0,dest)
      await __take.drain()
      if(error)throw Error(error)
      walk.update(0,true)
      await capture.ready(['ambient-light-and-occlusion/applied','wet-reflections-at-night/applied'])
      walk.render();await pair.drain()
      const {x,y,z,blocked}=walk.info()
      return {frames,forced,x,y,z,blocked,minute:walk.waterloo.value.minute,
        water:wetReflectionQA.ground(x,z).wetness,gl:walk.renderer.getContext().getError()}
    }finally{
      skyQA.record.flight=old
      ;[window.setTimeout,window.clearTimeout]=timers
      wetReflectionQA.flight(false);pair.dispose()
    }
  })
  save('trip',trip)
  assert.equal(trip.forced.length,3)
  assert(!trip.blocked&&!trip.gl&&trip.minute===1380&&trip.water===1)
  assert(Math.hypot(trip.x-276.58,trip.y-3.0481,trip.z+106.05)<.01)
  const diffs=[...fixed,...trip.frames.concat(trip.forced).map(f=>f.result)]
  const changed=diffs.flatMap(d=>[d.composite,...d.layers.flatMap(l=>[l.color,l.coverage])]).filter(d=>d.pixels)
  console.log('Flight',trip.frames.length,'outliers',changed.length)
  save('outliers',changed)
  assert.equal(changed.length,0)
}

function grid(scene){
  const rows=[]
  for(let z=0;z<64;z++)for(let x=0;x<128;x++){
    const key=scene+'/'+x+'/'+z
    rows.push({id:key,key,world:'waterloo',level:0,kind:'rectangle',face:'sign',width:.5,height:.5,
      position:{x:277.99889+x-63.5,y:7.03781,z:-105.89009+z-31.5},axis:{x:0,y:-1,z:0},up:{x:0,y:0,z:-1},
      candela:40,linearRGB:[0,.5,1],rangeM:5,halo:false,evidence:{position:'QA stress grid'}})
  }
  return rows
}
export function stress(fields=[]){
  const costs=[]
  for(const scene of ['near','sheet']){
    const fixtures=grid(scene)
    const field=pack(fixtures.map(f=>source('air',f,1)))
    const baseline=pack(fixtures.map(f=>source('air',{...f,face:'head'},1)))
    assert.equal(field.samples,32768)
    assert.equal(new Set(field.ids).size,8192)
    const extra=field.data.byteLength-baseline.data.byteLength
    costs.push({scene,bytes:field.data.byteLength,original:baseline.data.byteLength,extra,
      samples:field.samples,keys:field.ids.length})
    fields.push(field)
  }
  // CPU packing, upload backing, GPU, and an overlapping replacement.
  const peak=costs.reduce((n,c)=>n+6*c.extra,0)+2*3*241*241*2
  assert(peak<=16*1024*1024)
  return {peak,costs}
}
export async function coverage({page,save,step,records}){
  // Long-running hosts may split the ordered phases over fresh sessions.
  const phase=process.env.WET_PHASE
  assert([undefined,'census','seam','gpu'].includes(phase))
  if(!phase||phase==='census'){
    await step('start-live',{},['C','W'])
    const census=await page.evaluate(()=>wetReflectionQA.census())
    save('census',census)
    const read=f=>JSON.parse(readFileSync(f,'utf8')),d=read('public/assets/campus.json')
    const keys=[...new Set(d.tiles)].sort()
    assert.deepEqual(census.rows.map(r=>r.key),keys)
    assert.equal(census.leaks,0);assert.equal(census.tiles,0)
    const sources=await page.evaluate(()=>wetReflectionQA.sources())
    for(const row of census.rows){
      const raw=readFileSync('public/assets/things/ground-surfaces/'+row.key+'.bin')
      const plan=new Atlas(row.key,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
      assert.deepEqual(row.parts.map(p=>p.id),plan.parts.filter(p=>[4,5].includes(p.code)).map(p=>p.id))
      const [x,z]=row.key.split('_').map(n=>256*Number(n))
      const expected=sources.filter(s=>s.enabled&&s.samples.some(p=>
        Math.hypot(p.x-Math.min(x+256,Math.max(x,p.x)),p.z-Math.min(z+256,Math.max(z,p.z)))<=24))
      assert.deepEqual(row.fixtures,expected.map(s=>s.key))
    }
    if(phase)return
  }
  if(!phase||phase==='seam'){
    const seam=[]
    for(const order of [[0],[0,1],[1,0]]){
      const lights=registry(),x=277.99889,z=-105.89009
      try{
        for(const i of order){
          const owner=lights.service.register('page'+i)
          owner.replace(1,records.map(r=>({...r,inferred:i===1})))
        }
        const keys=order.map(i=>lights.service.query({
          min:{x:x+(i-1)*256-24,y:-100,z:z-152},max:{x:x+i*256+24,y:100,z:z+152}
        },'waterloo').map(s=>s.key))
        assert(keys.every(k=>k.length===1&&k[0]==='lamp-R'))
        assert.equal(lights.service.current().sources.length,1)
        const data=await step('seam-'+order.join(''),{records:lights.service.current().sources})
        const [rgb]=await page.evaluate(()=>wetReflectionQA.packed('lamp-R',[-6,2,0],[0,0,0],[0,1,0],true))
        seam.push({order,keys,sources:data.frames[0].status.sources,sample:{rgb}})
      }finally{lights.stop()}
    }
    save('seam',seam)
    assert(seam.every(s=>s.sources===1&&Math.abs(s.sample.rgb[0]-.68565)<.002))

    // The first presentation for each camera also meters exposure. Compare
    // only settled draws for the same presentation, after linking and metering.
    await step('warm',{},['C','W','H'])
    const ordinary=await step('live',{},['C','W','H'])

    const deltas=[]
    const {frames}=ordinary
    for(let i=0;i<frames.length;i+=2){
      const a=frames[i],b=frames[i+1]
      deltas.push({view:a.view,calls:b.calls-a.calls,triangles:b.triangles-a.triangles,gl:b.gl})
    }
    save('submissions',deltas)
    assert(deltas.every(d=>!d.calls&&!d.triangles&&!d.gl))
    if(phase)return
  }
  const fields=[]
  save('stress',stress(fields))
  await stressFlight(page,fields,save)
}

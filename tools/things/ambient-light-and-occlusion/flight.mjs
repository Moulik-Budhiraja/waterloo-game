import assert from 'node:assert/strict'
import {join} from 'node:path'
import {writeFileSync} from 'node:fs'
import {installPairs} from '../time-of-day-lighting/pairs.mjs'

export async function preparePairs(page,out){
  await page.exposeFunction('saveLighting',(name,png)=>{
    if(!/^[a-z0-9-]+$/.test(name))throw Error('Bad image name')
    writeFileSync(join(out,name+'.png'),Buffer.from(png,'base64'))
  })
  await page.evaluate(async()=>{
    await walk.skyQA.settled()
    await detailQA.ready('settled')
    await __take.drain()
  })
  await page.evaluate(installPairs)
}
export async function fixedPair(page,view,draw,name){
  async function compare(tag,sky=false){
    for(const state of ['auto','full']){
      await page.evaluate(({key,state,sky})=>{
        lightingPairs.fixed(key,state)
        if(sky)walk.skyQA.mode('full')
      },{key:name+tag,state,sky})
      await page.evaluate(draw,{view,tick:0,control:true})
      await page.evaluate(()=>lightingPairs.drain())
    }
    return page.evaluate(()=>lightingPairs.result())
  }
  const result=await compare('')
  if(result.composite.pixels||result.layers.some(l=>l.color.pixels||l.coverage.pixels)){
    // A changed sample can come from the sky table or terrain frustum.
    // Repeat the exact comparison with local ambient disabled, then with
    // full sky in both views. Preserve the original result in all cases.
    await page.evaluate(()=>ambientQA.prepare({mode:'legacy'}))
    try{result.legacy=await compare('-legacy')}finally{await page.evaluate(()=>ambientQA.prepare({}))}
    result.fullSky=await compare('-full-sky',true)
    console.log('Detail outliers',name,result.composite,result.legacy.composite,result.fullSky.composite)
  }
  return result
}
function grade(pairs){
  const delta=pairs.flatMap(p=>[p.composite,...p.layers.flatMap(l=>[l.color,l.coverage])])
  return {pairs:pairs.length,max:Math.max(...delta.map(d=>d.max)),changed:delta.reduce((n,d)=>n+d.pixels,0),
    reduced:Math.max(...pairs.map(p=>p.auto.reduced.length))}
}
export async function flight(page,out,fixed){
  await page.emulateMedia({reducedMotion:'no-preference'})
  const trip=await page.evaluate(async()=>{
    const {skyQA,chase,p}=walk,pair=lightingPairs
    const dest={x:280.32,z:-101.35,yaw:.67,pitch:.16,label:'Ring Road'}
    const height=Math.min(545,370+.16*Math.hypot(p.x-dest.x,p.z-dest.z))
    const timers=[window.setTimeout,window.clearTimeout],prior=skyQA.record.flight
    const frames=[]
    let error,apex=false,previous=-1
    try{
      ;[window.setTimeout,window.clearTimeout]=window.realTimers
      pair.mode(false)
      skyQA.record.flight=(mix,redraw)=>{
        if(error)return
        try{
          const {camera}=chase,pose=[...camera.position.toArray(),...camera.quaternion.toArray()]
          const seed=__take.seed,auto=pair.finish(),state=ambientQA.observe()
          pair.mode(true);redraw()
          const full=pair.finish()
          if(seed!==__take.seed||pose.some((n,i)=>n!==[...camera.position.toArray(),...camera.quaternion.toArray()][i]))
            throw Error('Flight changed during paired redraw')
          const comparison=pair.compare(auto,full)
          let total=0
          for(let i=0;i<auto.data.length;i+=4)total+=auto.data[i]+auto.data[i+1]+auto.data[i+2]
          const mean=total/(auto.data.length*.75)
          const top=!apex&&pose[1]>=height-.001
          if(top||mix!==previous||comparison.composite.pixels){
            const name=top?'apex':'pose-'+frames.length
            pair.save(name+'-auto',auto.data);pair.save(name+'-full',full.data)
            if(mix>0&&mix<1)for(const [i,pass] of auto.passes.entries()){
              pair.save(name+'-pass-'+i,pass.data);pair.save(name+'-pass-'+i+'-full',full.passes[i].data)
            }
          }
          frames.push({pose,mix,comparison,state,mean,light:walk.atmosphere.lighting.flight()})
          previous=mix;apex||=top
          pair.mode(false);redraw();pair.mode(false)
        }catch(e){error=String(e)+' '+e.stack}
      }
      await walk.travel(0,dest)
      await __take.drain()
      if(error)throw Error(error)
      walk.update(0,true)
      await capture.ready(['ambient-light-and-occlusion/applied'])
      walk.render()
      const {x,y,z,blocked}=walk.info()
      await pair.drain()
      return {frames,height,x,y,z,blocked,apex,minute:walk.waterloo.value.minute,
        cleared:!document.body.classList.contains('flying'),gl:walk.renderer.getContext().getError()}
    }finally{
      skyQA.record.flight=prior
      ;[window.setTimeout,window.clearTimeout]=timers
      pair.dispose()
    }
  })
  const {frames,...landing}=trip
  writeFileSync(join(out,'trip.json'),JSON.stringify({fixed,trip}))
  const detail={fixed:grade(fixed),flight:grade(frames.map(s=>s.comparison))}
  console.log('Landing',landing,detail)
  writeFileSync(join(out,'detail.json'),JSON.stringify(detail))
  if(detail.fixed.changed||detail.flight.changed)console.warn('Detail tolerance exceeded',detail)
  assert(trip.apex&&trip.minute===804&&!trip.blocked&&trip.cleared)
  assert(Math.hypot(trip.x-280.32,trip.z+101.35)<.1&&Math.abs(trip.y-2.9486)<.01)
  assert(frames.every(s=>s.mean>0&&s.mean<250))
  await page.screenshot({path:join(out,'landed.png')})
}

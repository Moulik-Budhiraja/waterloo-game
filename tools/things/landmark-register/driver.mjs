// Bundled only in the loopback view. No fixtures or probes in the shipping host.
import {registerCapture} from '../../../src/things/capture-harness/thing.ts'
import {isolated} from './world.mjs'

export default {
  id:'site-probe',requires:['landmark-register','capture-harness','placement-data','game-clock'],
  setup(ctx){
    const live=ctx.get('landmark-register'),placement=ctx.get('placement-data')
    const original=window.fetch
    let pending,world,requests=0
    window.fetch=async(url,options)=>{
      if(typeof url==='string'&&url.includes('/landmark-register/placements/sites/')&&!url.endsWith('manifest.json')){
        requests++
        if(pending){
          const held=pending
          pending=null
          const response=await original(url)
          held.started.resolve()
          await held.resume.promise
          held.delivered.resolve()
          return response
        }
      }
      return original(url,options)
    }
    function hold(){
      const started=Promise.withResolvers(),resume=Promise.withResolvers()
      const delivered=Promise.withResolvers()
      pending={started,resume,delivered}
      return {started:started.promise,release:()=>{resume.resolve();return delivered.promise}}
    }
    function dispose(){
      world?.stop()
      world=null
    }
    function prepare(config){
      dispose()
      world=isolated(ctx,config)
      return world.reader.coverage()
    }
    function observe(){
      const layers=[placement,world?.sites].flatMap(p=>p?.inspect()??[]).filter(l=>l.name==='landmark-register/sites')
      return {requests,readers:layers.reduce((n,l)=>n+l.readers,0),cells:layers.flatMap(l=>l.cells).length}
    }
    const api={live,world:()=>world,prepare,read:()=>world.reader,hold,release:h=>h.release(),observe,dispose,
      now:()=>ctx.get('game-clock').now().instant,capture(wide){
        const w=window.walk,c=w.chase.camera
        c.copy(window.original)
        if(wide){c.fov=76;c.position.set(1382,49,395);c.lookAt(1404,3,453)}
        c.updateProjectionMatrix();c.updateMatrixWorld()
        w.render()
        return w.info()
      }}
    window.survey=api
    ctx.onCleanup(registerCapture(ctx.id,{prepare,observe,dispose}))
    ctx.onCleanup(()=>{dispose();window.fetch=original;delete window.survey})
    return {}
  }
}

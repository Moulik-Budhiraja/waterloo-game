import assert from 'node:assert/strict'
import {DirectionalLight,HemisphereLight,FogExp2,Scene} from 'three'
import {createHost} from '../../../src/things/feature-modules/index.ts'
import {views} from '../../../src/things/sun-moon-ephemeris/live.ts'
import {graphics} from '../../../src/things/material-library/bridge.ts'
import lighting,{lightingScenes} from '../../../src/things/time-of-day-lighting/thing.ts'
import {fixture,input} from '../../../src/things/time-of-day-lighting/fixture.ts'
import {drawFlight} from '../../../src/things/time-of-day-lighting/flight.ts'
import {resolveLighting} from '../../../src/things/time-of-day-lighting/index.ts'
import {near} from './reference.mjs'

// Real host and descriptor, with isolated lights and canvas. Deliberately
// throw after installation to exercise the host's partial startup rollback.
export async function lifecycle(){
  const f=fixture(),{source,lights,conditions}=f
  f.stop()
  const canvas=new EventTarget(),city={},gfx={inside:{value:0}},writes=[]
  const world={city,gfx,player:source.player,clock:{current:()=>conditions}}
  const services={'environment-state':source.environment,'sky-and-atmosphere':source.sky}
  const providers=lighting.requires.map(id=>({id,setup:()=>({service:services[id]??{}})}))
  let reject=false,service
  const item={...lighting,setup(ctx){
    const instance=lighting.setup(ctx)
    service=instance.service
    if(reject)throw Error('Injected lighting rejection')
    return instance
  }}
  const host=createHost([...providers,item],world,{read(){},write(id){writes.push(id)}})
  const draw=()=>lights.lighting(conditions,0,source.player)
  lightingScenes.set(city,lights)
  views.set(city,{draw,weather:{projection:source.instant}})
  graphics.set(gfx,{renderer:{domElement:canvas}})
  const registrations=()=>Number(!!lights.lighting)
  try{
    await host.start()
    const primary=service.current(),frame=source.sky.frame,old=lights.lighting,stopped=service
    const revisions=[]
    service.subscribe('watch',s=>revisions.push(s.revision))
    source.sky.frame=(...args)=>({...frame(...args),zenith:[0,NaN,0]})
    draw();draw()
    assert.equal(service.current().providers.sky,'air')
    assert.deepEqual(service.current().sunRGB,primary.sunRGB)
    assert.deepEqual(revisions,[2])
    source.sky.frame=frame
    host.stop();host.stop()
    assert.equal(registrations(),0)
    assert.throws(()=>stopped.current(),{name:'AbortError'})
    await host.start()
    const fresh=service.current()
    assert.equal(old(conditions,.132,source.player),false)
    assert.equal(old.flight(),undefined)
    assert.strictEqual(service.current(),fresh)
    assert.equal(registrations(),1)
    const unbind=service.bindMoon('moon',()=>[1,1,1])
    assert.throws(()=>service.bindMoon('other',()=>[0,0,0]),RangeError)
    const below=resolveLighting({...input(-12),moonDirection:[0,-1,0]},0,()=>[1,1,1])
    assert.equal(below.incomingRay,null)
    unbind();unbind()
    const lost=lights.lighting
    canvas.dispatchEvent(new Event('webglcontextlost'))
    assert.equal(registrations(),0)
    canvas.dispatchEvent(new Event('webglcontextrestored'))
    assert.equal(lost(conditions,.132,source.player),false)
    assert.equal(registrations(),1)
    assert.deepEqual(service.current().skyRGB,primary.skyRGB)
    const sheet={sun:new DirectionalLight(),sky:new HemisphereLight(),scene:new Scene()}
    sheet.scene.fog=new FogExp2(0x142359,.00091)
    const state=()=>[sheet.sun.position,sheet.sun.target.position,sheet.sun.shadow.camera.up,
      sheet.sun.color,sheet.sky.color,sheet.sky.groundColor,sheet.scene.fog.color].flatMap(o=>o.toArray())
      .concat(sheet.sun.intensity,sheet.sky.intensity,sheet.scene.fog.density)
    const before=state()
    assert.throws(()=>drawFlight(sheet,fresh,()=>{
      near(sheet.scene.fog.color.toArray(),fresh.horizonRGB)
      near(sheet.sun.position.clone().normalize().toArray(),fresh.activeDirection)
      near(sheet.sky.color.toArray(),fresh.skyRGB)
      sheet.sun.target.position.set(1,2,3)
      sheet.scene.fog=null
      throw Error('Injected observer failure')
    }),/observer failure/)
    assert.deepEqual(state(),before)
    host.stop();reject=true
    await assert.rejects(host.start(),/Injected lighting rejection/)
    assert.equal(registrations(),0)
    assert.throws(()=>service.current(),{name:'AbortError'})
    reject=false
    await host.start()
    host.flush()
    assert.deepEqual(service.current().groundRGB,primary.groundRGB)
    assert.deepEqual(writes,[])
    return {revisions,bindings:registrations(),writes}
  }finally{
    host.stop();views.delete(city);graphics.delete(gfx);lightingScenes.delete(city);f.dispose()
  }
}

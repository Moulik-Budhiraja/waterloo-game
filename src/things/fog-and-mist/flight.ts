import type {Aerial} from '../../aerial.ts'
import type {Context} from '../feature-modules/index.ts'
import {hosts} from '../exposure-and-tonemapping/binding.ts'
import {aerialSky,prepareSky,skyQA} from '../sky-and-atmosphere/thing.ts'

// A recorder-only flight sheet borrows the frozen world's objects. Never
// reparent, clone or dispose their meshes. The flight pass supplies its dome.
export function flight(ctx:Context,mix:number){
  const q=skyQA(ctx.gfx),host=hosts.get(ctx.city)
  if(!host||!q?.camera)throw Error('Missing flight recorder')
  const {lens,renderer,scene}=host,camera=q.camera
  const game=(window as unknown as {walk:Pick<Aerial,'sun'>&{dome:Aerial['sky']}}).walk
  const sheet=q.audit.scene()
  sheet.children=scene.children.filter(o=>o!==ctx.gfx.sky)
  const view={scene:sheet,sun:game.sun.clone(),sky:game.dome.clone()} as Aerial
  const channel=lens.exposure?.travel(camera,ctx.signal)
  if(!channel)throw Error('Flight exposure unavailable')
  const saved=renderer.getRenderTarget()
  try{
    prepareSky(ctx.gfx,camera,true)
    const pass=aerialSky(ctx.gfx)
    if(!pass)throw Error('Flight sky unavailable')
    channel.compose(mix,0,()=>lens.draw(renderer,scene,camera),output=>{
      try{pass(view,game.sun,game.dome,lens,renderer,camera,output)}
      finally{renderer.setRenderTarget(saved)}
    })
    return {mix,objects:sheet.children.length,eye:camera.position.toArray()}
  }finally{
    channel.finish(false)
    renderer.setRenderTarget(saved)
    prepareSky(ctx.gfx,camera)
  }
}

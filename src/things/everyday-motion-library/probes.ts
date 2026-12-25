import {Quaternion,Vector3} from 'three'
import {loadLevel} from '../asset-pipeline/index.ts'
import {retarget} from '../character-animation/rig.ts'
import {library,decode,validateFamily,type Family} from './index.ts'

export function lengths(){
  return [.2,.4,.6].map(length=>retarget(new Vector3(.1,0,0),new Quaternion(),new Quaternion(),new Quaternion(),.4,length).position.x)
}
export async function corrupt(asset:Family){
  const failures:string[]=[]
  const entry=validateFamily(asset)[0]
  for(const name of ['duplicate','wrist','rotation','marker','digest']){
    const copy=structuredClone(asset)
    if(name==='duplicate')copy.variants[1].id=copy.variants[0].id
    if(name==='marker')copy.motion.recipe.markers[1].time=.41
    if(name==='digest')copy.files[entry.row.glb].sha256=copy.motion.index[0].sha256='0'.repeat(64)
    try{
      const e=validateFamily(copy)[0]
      const level=await loadLevel(e.asset,e.variant.id,0,new AbortController().signal)
      try{
        if(name==='wrist')level.scene.getObjectByName('joint__hand-r')!.name='missing'
        if(name==='rotation')level.animations[0].tracks[0].values.fill(0,0,4)
        decode(e,level)
      }finally{level.release()}
    }catch(error){
      if(!/invalid|digest/i.test(String(error)))throw error
      failures.push(name)
    }
  }
  return failures
}
export function delayed(asset:Family,both:boolean){
  const held:(()=>void)[]=[],controllers:AbortController[]=[],free:number[]=[]
  const lib=library(async(...args)=>{
    const level=await loadLevel(...args)
    const generation=held.length
    await new Promise<void>(resolve=>held.push(resolve))
    return {...level,release(){free.push(generation);level.release()}}
  })
  lib.registerFamily(asset)
  const row=lib.listMotions().at(-1)!
  function request(){
    const c=new AbortController()
    controllers.push(c)
    return lib.prepareMotion(row.key,row.revision,c.signal).catch(e=>{
      if(e.message!=='aborted')throw e
    })
  }
  const first=request(),second=request()
  let fresh:ReturnType<typeof request>|undefined
  async function wait(n:number){
    for(let i=0;i<1000&&!held[n];i++)await new Promise(resolve=>setTimeout(resolve,10))
    if(!held[n])throw Error('decode timeout')
  }
  return {ready:()=>wait(0),abort(){controllers[0].abort();if(both)controllers[1].abort()},
    async restart(){if(both){fresh=request();await wait(1)}},
    async finish(){
      if(fresh)held[1]()
      else held[0]()
      const lease=await (fresh??second)
      if(!lease||await first||both&&await second)throw Error('lease race')
      if(fresh){held[0]();await new Promise(resolve=>setTimeout(resolve,0))}
      const current=lib.resources()
      lease.release();lease.release()
      return {decodes:held.length,current,free,after:lib.resources()}
    }}
}

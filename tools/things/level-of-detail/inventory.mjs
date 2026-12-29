import {coverage} from '../world-streaming/audit.mjs'
import {readAsset,costFor,readCompatibility} from '../../../src/things/asset-pipeline/index.ts'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {setup} from './pair.mjs'

export function reconcile(expected,observed){
  const unseen=new Set(expected),errors=[]
  for(const id of observed)if(!unseen.delete(id))errors.push('duplicate or unknown '+id)
  return errors.concat([...unseen].map(id=>'missing '+id))
}

export function assets(){
  const legacy=JSON.parse(readFileSync('public/assets/things/asset-pipeline/compatibility.json'))
  const verified=legacy.files.map(({path})=>{
    const digest=createHash('sha256').update(readFileSync('public/'+path)).digest('hex')
    const file=readCompatibility(legacy,path,digest)
    return {path,shared:file.records.map(({id,shared})=>({id,shared}))}
  })
  const paths=readdirSync('public',{recursive:true}).sort()
  const files=paths.filter(s=>s.endsWith('.glb'))
  const variants=[],rejected=[]
  for(const path of paths.filter(s=>s.endsWith('/manifest.json'))){
    const data=JSON.parse(readFileSync('public/'+path))
    if(!data?.variants||!data.files||!data.levels)continue
    try{
      const asset=readAsset(data)
      for(const v of asset.variants){
        const levels=v.outputs.map((name,i)=>{
          const bytes=readFileSync('public/'+path.slice(0,-13)+name)
          const digest=createHash('sha256').update(bytes).digest('hex')
          assert.equal(digest,asset.files[name].sha256,path+'/'+name)
          const cost=costFor(asset,v.id,i,{},1)
          assert.equal(cost.downloadBytes,bytes.length)
          return {name,digest,...cost}
        })
        variants.push({path,id:v.id,levels})
      }
    }catch(e){rejected.push({path,error:e.message})}
  }
  return {files,verified,variants,rejected}
}
export async function inventory(page,root,save,capture){
  const probe=await page.evaluate(facade)
  save('facade-search',probe)
  if(probe.match)await capture('facade')
  const source=coverage(root),models=assets()
  save('source',{source,models})
  const pages=await page.evaluate(async keys=>{
    const result=[]
    for(const key of keys){
      const {digest,shells,people}=await walk.streaming.inspect(key)
      result.push({key,digest,shells,people})
    }
    return result
  },source.keys)
  save('pages',pages)
  const keys=pages.map(p=>p.key)
  assert.deepEqual(reconcile(source.keys,keys),[])
  assert.deepEqual(reconcile(source.keys,keys.slice(1)),['missing '+keys[0]])
  assert.deepEqual(reconcile(source.keys,[...keys,keys[0]]),['duplicate or unknown '+keys[0]])
  await page.evaluate(setup,await page.evaluate(()=>matchMedia('(pointer: coarse)').matches))
  for(const id of ['C','W','F'])await capture(id,'restored-'+id)
}

// Restore one family at a time after selection. Report the actual submitted
// triangle delta, since a selected range on a culled draw saves no GPU work.
export function isolate(){
  const service=courtDetail,original=service.select,gl=walk.renderer.getContext()
  let owner=''
  const frame=()=>{
    walk.render()
    const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    if(gl.getError())throw Error('Coverage read failed')
    const {calls,triangles}=walk.renderer.info.render
    return {calls,triangles,pixels}
  }
  const results={}
  try{
    service.select=function(...args){
      original.apply(this,args)
      if(owner)for(const {part} of this.street.records.values())if(part.owner===owner)part.apply(0)
      if(owner==='prop')for(const range of this.ranges.values())range.enabled=false
      if(owner==='tree')for(const range of this.street.bark.values())range.allowed.clear()
    }
    const auto=frame()
    for(owner of ['building','tree','prop','ground','person','all']){
      service.full=owner==='all'
      const ref=frame()
      let max=0,worst=0
      for(let i=0;i<ref.pixels.length;i++){
        const delta=Math.abs(ref.pixels[i]-auto.pixels[i])
        if(delta>max){max=delta;worst=i}
      }
      results[owner]={triangles:ref.triangles-auto.triangles,calls:ref.calls-auto.calls,max,worst,values:[ref.pixels[worst],auto.pixels[worst]]}
    }
    return results
  }finally{service.select=original;service.full=false;walk.render()}
}

// Search from outside each shell, so that a near-plane intersection cannot
// qualify a clipped facade. Only a subsequent real draw can establish savings.
export function facade(){
  const service=courtDetail,street=service.street,camera=walk.chase.camera,old=camera.clone()
  const shells=[...street.records.values()].map(r=>r.part).filter(p=>p.owner==='building')
  const eligible=shells.filter(p=>p.levels.length>1&&!p.bounds.isEmpty())
  const stats={shells:shells.length,eligible:eligible.length}
  for(const p of eligible.slice(0,8)){
    const {min,max}=p.bounds
    const y=(min.y+max.y)/2
    for(const sign of [1,-1])for(const x of [min.x,max.x]){
      const z=sign>0?max.z:min.z
      camera.position.set(x,Math.max(35,max.y+5),z+sign*18)
      camera.lookAt(x,y,z)
      service.present(street.sources.site.furniture,walk.renderer,street.sources)
      const match=service.snapshot().find(([k,s])=>s.level&&JSON.parse(k)[1]==='building')
      if(match){
        walk.gfx.sky.position.copy(camera.position)
        return {...stats,match}
      }
    }
  }
  camera.copy(old)
  walk.gfx.sky.position.copy(old.position)
  return stats
}

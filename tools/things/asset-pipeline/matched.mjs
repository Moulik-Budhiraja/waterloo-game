import {measure} from './measure.mjs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'

export function difference(a,b,paint=()=>{}){
  assert.equal(a.rgb.length,b.rgb.length)
  assert.equal(a.mask.length,b.mask.length)
  let maximum=0,flips=0,covered=0
  for(let i=0;i<a.rgb.length;i+=4){
    const delta=Math.max(...[0,1,2].map(k=>Math.abs(a.rgb[i+k]-b.rgb[i+k])))
    const flip=a.mask[i]!==b.mask[i]
    if(a.mask[i])covered++
    if(flip)flips++
    maximum=Math.max(maximum,delta)
    if(delta||flip)paint(i,flip,delta)
  }
  return {maximum,flips,covered,pass:covered>0&&!flips&&maximum<=2}
}
async function expose({manifest,level,view}){
  const api=await import('/reader.js')
  const {renderer:r,scene,chase:{camera:c},site:{furniture:f}}=walk
  const saved=c.clone(),item=f.items[0]
  const model=await api.loadLevel(api.readAsset(manifest),'yellow',level,new AbortController().signal)
  const obj=model.scene
  const pools=['BackedTimber','BackedFrameyellow'].map(k=>f.pools.get(k).mesh)
  const backup=pools.map(p=>({data:p.instanceMatrix.array.slice(),count:p.count}))
  const target=walk.lens.screen.clone()
  target.samples=0
  // The mask reader uses bytes, including when the live lens is HDR.
  target.texture.type=1009 // THREE.UnsignedByteType
  target.texture.colorSpace='srgb'
  target.texture.internalFormat=null
  const white=new api.MeshBasicMaterial({color:0xffffff,toneMapped:false,fog:false})
  try{
    window.restoreActors()
    if(view==='W'){c.position.set(28,20.6905,55);c.lookAt(19,6.1905,73)}
    if(view.startsWith('F')){
      c.position.set(17.65,[25.869464,80.869464,202][+view[1]],66.70)
      c.rotation.set(-Math.PI/2,2.45,0,'YXZ')
    }
    c.updateMatrixWorld(true)
    for(const p of pools){
      let matches=0
      for(let i=0;i<p.count;i++){
        const mat=item.matrix.clone()
        p.getMatrixAt(i,mat)
        if(mat.elements.every((n,k)=>Math.abs(n-item.matrix.elements[k])<.00001)){
          matches++
          p.getMatrixAt(--p.count,mat)
          p.setMatrixAt(i,mat)
          p.instanceMatrix.needsUpdate=true
        }
      }
      if(matches!==1)throw Error('Expected one original '+p.name)
    }
    obj.matrixAutoUpdate=false
    obj.matrix.copy(item.matrix)
    obj.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}})
    scene.add(obj)
    obj.updateMatrixWorld(true)
    await r.compileAsync(scene,c)
    window.restoreActors()
    walk.render()
    const png=r.domElement.toDataURL().split(',')[1]
    const {calls,triangles}=walk.info()
    const w=target.width,h=target.height
    const auto=r.autoClear,material=new Map(),bg=scene.background,old=r.getRenderTarget(),clear=r.getClearColor(new api.Color()),alpha=r.getClearAlpha()
    const raw=new Uint8Array(w*h*4)
    try{
      scene.background=null
      r.setClearColor(0,1)
      r.setRenderTarget(target)
      scene.traverse(o=>{
        if(o.material)for(const m of [o.material].flat()){
          if(!material.has(m))material.set(m,m.colorWrite)
          m.colorWrite=false
        }
      })
      const originals=new Map()
      obj.traverse(o=>{if(o.isMesh){originals.set(o,o.material);o.material=white}})
      // Depth first so that later occluders also erase covered samples.
      try{
        white.colorWrite=false
        r.render(scene,c)
        white.colorWrite=true
        r.autoClear=false
        r.render(obj,c)
        r.readRenderTargetPixels(target,0,0,w,h,raw)
      }finally{
        r.autoClear=auto
        for(const [o,m] of originals)o.material=m
      }
    }finally{
      for(const [m,value] of material)m.colorWrite=value
      r.setRenderTarget(old);r.setClearColor(clear,alpha);scene.background=bg
    }
    const canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h
    const ctx=canvas.getContext('2d'),im=ctx.createImageData(w,h)
    let left=w,right=-1,top=h,bottom=-1
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=4*(y*w+x),hit=raw[4*((h-1-y)*w+x)]>127
      if(hit){
        left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
      }
      im.data[i]=im.data[i+1]=im.data[i+2]=hit?255:0
      im.data[i+3]=255
    }
    ctx.putImageData(im,0,0)
    return {png,mask:canvas.toDataURL().split(',')[1],extent:Math.max(right-left+1,bottom-top+1),w,h,calls,triangles,
      matrix:c.matrixWorld.toArray(),projection:c.projectionMatrix.toArray(),exposure:r.toneMappingExposure,ratio:r.getPixelRatio()}
  }finally{
    pools.forEach((p,i)=>{p.count=backup[i].count;p.instanceMatrix.array.set(backup[i].data);p.instanceMatrix.needsUpdate=true})
    c.copy(saved);c.updateMatrixWorld(true)
    model.release();white.dispose();target.dispose()
  }
}
export async function matched(page,out,manifest,signal){
  const results=[]
  const retry=structuredClone(manifest),dir=out+'/corrected',name='yellow-l1.glb'
  mkdirSync(dir)
  await promisify(execFile)('blender',['-b','--factory-startup','--python-exit-code','1','--python',
    'tools/things/asset-pipeline/retry.py','--',dir],{signal})
  retry.levels[1].bounds=retry.levels[0].bounds
  retry.files[name]=await measure({...retry,model:'retry'},dir,name,1)
  assert.equal(retry.files[name].triangles,1876)
  writeFileSync(dir+'/measure.json',JSON.stringify(retry.files[name]))
  const route='**/assets/things/asset-pipeline/court-bench/'+name
  for(const [time,view] of ['C','W','F0','F1','F2'].entries()){
    let full,settings
    for(const attempt of [0,1,2,'retry',0]){
      const corrected=attempt==='retry',level=corrected?1:attempt
      if(corrected)await page.route(route,r=>r.fulfill({path:dir+'/'+name}),{times:1})
      const asset=corrected?retry:manifest
      signal.throwIfAborted()
      const {png,mask,extent,calls,triangles,...camera}=await page.evaluate(expose,{manifest:asset,level,view})
      const {w,h}=camera,prefix=out+'/'+view+'-l'+attempt
      if(settings)assert.deepEqual(camera,settings)
      else settings=camera
      const canvas=createCanvas(w,h),ctx=canvas.getContext('2d')
      async function decode(data,suffix){
        const bytes=Buffer.from(data,'base64')
        const img=await loadImage(bytes)
        assert.equal(img.width,w);assert.equal(img.height,h)
        ctx.drawImage(img,0,0)
        if(!full||level)writeFileSync(prefix+suffix+'.png',bytes)
        return ctx.getImageData(0,0,w,h).data
      }
      const current={rgb:await decode(png,''),mask:await decode(mask,'-mask')}
      const row={view,corrected,time:time<2?time:time+1,level,extent,calls,triangles,camera,assetTriangles:asset.files['yellow-l'+level+'.glb'].triangles}
      if(!full){
        assert(extent>0,'Empty '+view)
        full=current
        if(view==='C'){
          const i=full.mask.findIndex((v,i)=>v&&i%4===0)
          for(const n of [2,3,0]){
            const probe=structuredClone(full)
            if(n)probe.rgb[i]+=probe.rgb[i]>252?-n:n
            else probe.mask[i]=0
            assert.equal(difference(full,probe).pass,n===2)
          }
        }
      }else{
        const diff=ctx.createImageData(w,h)
        const grade=difference(full,current,(i,flip,d)=>{
          diff.data[i]=flip?255:d;diff.data[i+1]=flip?0:d;diff.data[i+2]=flip?0:d
        })
        if(!level){assert.equal(grade.maximum+grade.flips,0,'Unrelated change '+view);continue}
        for(let i=3;i<diff.data.length;i+=4)diff.data[i]=255
        ctx.putImageData(diff,0,0)
        writeFileSync(prefix+'-difference.png',canvas.toBuffer('image/png'))
        Object.assign(row,grade,{qualifiedExtent:grade.pass?extent:null})
      }
      results.push(row)
      console.log(view,attempt,extent,row.maximum,row.flips)
    }
  }
  assert(results.some(r=>r.view!=='C'&&r.assetTriangles<2558&&r.pass))
  writeFileSync(out+'/matched.json',JSON.stringify(results,null,2))
}

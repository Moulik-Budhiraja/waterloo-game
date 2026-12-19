// Offline diagnostic calibration. No approval or level eligibility is inferred.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {sha} from '../measure.mjs'
import assert from 'node:assert/strict'

async function pixels(path,w,h){
  const ctx=createCanvas(w,h).getContext('2d')
  ctx.drawImage(await loadImage(readFileSync(path)),0,0)
  return ctx.getImageData(0,0,w,h).data
}
async function render({bytes,records,derived,yellow}){
  const {THREE:T,GLTFLoader}=api
  const gltf=await new GLTFLoader().parseAsync(Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)).buffer,'')
  if(yellow)gltf.scene.traverse(o=>{
    if(o.isMesh&&o.material.name==='paint')o.material.color.set('#f2c80f')
  })
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(256,256)
  const scene=new T.Scene(),pivot=new T.Group()
  scene.add(pivot,new T.HemisphereLight(0xffffff,0x999999,1.4))
  pivot.add(gltf.scene)
  for(const [x,y,z,power] of [[-3,5,4,2],[4,3,2,1],[0,4,-3,1.4]]){
    const l=new T.DirectionalLight(0xffffff,power)
    l.position.set(x,y,z);scene.add(l)
  }
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=1024
  const ctx=canvas.getContext('2d'),rows=[]
  for(const record of records){
    const allowed=new Set(record.indices)
    gltf.scene.traverse(o=>{
      if(!o.isMesh)return
      let node=o
      while(node&& (derived?node.userData.catalogueIndex:gltf.parser.associations.get(node)?.nodes)===undefined)node=node.parent
      if(!node)throw Error('Unmapped mesh '+o.name)
      o.visible=allowed.has(derived?node.userData.catalogueIndex:gltf.parser.associations.get(node).nodes)
    })
    const box=new T.Box3(new T.Vector3(...record.bounds[0]),new T.Vector3(...record.bounds[1]))
    const radius=box.getSize(new T.Vector3()).length()/2
    gltf.scene.position.copy(box.getCenter(new T.Vector3())).negate()
    const d=1.25*radius,camera=new T.OrthographicCamera(-d,d,d,-d,radius,10*radius)
    camera.position.set(0,2*radius,5*radius);camera.lookAt(0,0,0)
    ctx.clearRect(0,0,1536,1024)
    const costs=[]
    for(let i=0;i<24;i++){
      pivot.rotation.y=i*Math.PI/12
      renderer.render(scene,camera)
      costs.push([renderer.info.render.calls,renderer.info.render.triangles])
      ctx.drawImage(renderer.domElement,i%6*256,Math.floor(i/6)*256)
    }
    rows.push({id:record.id,level:record.level,costs,png:canvas.toDataURL().split(',')[1]})
  }
  renderer.dispose();renderer.forceContextLoss()
  return rows
}

export async function turns(root,out,signal=new AbortController().signal){
  const candidates=JSON.parse(readFileSync(join(root,'candidates/checked.json')))
  const inventory=JSON.parse(readFileSync(join(root,'catalogue.json')))
  const bundle=await build({preserveSymlinks:true,stdin:{contents:"import * as THREE from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';window.api={THREE,GLTFLoader}",resolveDir:process.cwd()},bundle:true,write:false})
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--mute-audio']})
  try{
    let first
    for(const pass of ['calibration','replay']){
      const dir=join(out,pass),results=[]
      mkdirSync(dir,{recursive:true})
      for(const f of inventory.files){
        signal.throwIfAborted()
        const name=f.path.slice(0,-4).replaceAll('/','-')
        const source=readFileSync('public/'+f.path)
        assert.equal(sha(source),f.sha256)
        const records=[]
        for(const r of f.records)for(const level of ['near','far']){
          if(!r[level].roots.length)continue
          const indices=[]
          function visit(i){indices.push(i);for(const child of f.nodes[i].children??[])visit(child)}
          r[level].roots.forEach(visit)
          records.push({id:r.id,level,indices,bounds:r[level].bounds})
        }
        for(const l of name.includes('court-bench')?[0]:[0,1,2]){
          const b=l?readFileSync(join(root,'candidates',name,'l'+l+'.glb')):source
          if(l)assert.equal(sha(b),candidates.find(c=>c.id===name).levels[l-1].sha256)
          const page=await browser.newPage()
          try{
            await page.addScriptTag({content:bundle.outputFiles[0].text})
            const frames=await page.evaluate(render,{bytes:b.toString('base64'),records,derived:!!l,yellow:f.path.includes('/court-bench')})
            for(const {png,...row} of frames){
              const bytes=Buffer.from(png,'base64'),file=results.length+'.png'
              writeFileSync(join(dir,file),bytes)
              assert(row.costs.every(([calls,tris])=>calls>0&&tris>0))
              const comparison={}
              if(l){
                const full=results.find(r=>r.path===f.path&&r.id===row.id&&r.level===row.level&&!r.candidate)
                const [a,b]=await Promise.all([full.file,file].map(n=>pixels(join(dir,n),1536,1024)))
                let maximum=0,flips=0
                for(let i=0;i<a.length;i+=4){
                  if(!!a[i+3]!==!!b[i+3])flips++
                  for(let k=i;k<i+4;k++)maximum=Math.max(maximum,Math.abs(a[k]-b[k]))
                }
                Object.assign(comparison,{maximum,flips})
              }
              results.push({file,comparison,path:f.path,source:sha(b),candidate:l,...row,digest:sha(bytes)})
            }
          }finally{await page.close()}
        }
        console.log(pass,name,results.length)
      }
      writeFileSync(join(dir,'records.json'),JSON.stringify(results))
      if(first)assert.deepEqual(results,first)
      first=results
    }
  }finally{await browser.close()}
}

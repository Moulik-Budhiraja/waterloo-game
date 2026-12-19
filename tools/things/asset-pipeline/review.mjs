import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync,readdirSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {build} from './asset.mjs'
import {sha,check} from './measure.mjs'
import {costFor} from '../../../src/things/asset-pipeline/index.ts'

const folder='tools/things/asset-pipeline'
const registry='tools/things/art-reference-set/references.json'
const read=p=>JSON.parse(readFileSync(p))
const write=(p,o)=>writeFileSync(p,JSON.stringify(o,null,2))
const photo={key:'waterloo-court-001',url:'https://transforms.landscapeforms.com/production/images/ideas/site-furniture-projects/University-of-Waterloo-Project/University-of-Waterloo-Project-LF-001.jpg?auto=compress,format&dm=1712864095&fit=min&s=4f386fa095b41451e589b3220db38867&w=768',date:'undated',accessed:'2026-12-19',credit:'Landscape Forms, photographer not listed',sha256:'e6d0d85aa89ef06859769f2672db9eb690313036345e3da42c6ac125aa951e71'}
function missing(message){throw Object.assign(Error(message),{code:'ENOENT'})}
function verify(path,digest){
  const bytes=readFileSync(path)
  check(sha(bytes)===digest,path+' digest',sha(bytes),digest)
  return bytes
}
export function reference(entries,key,test=false){
  const entry=entries.find(r=>r.key===key)
  if(!entry||entry.withdrawn||entry.testOnly!==undefined&&!test)missing('Missing approved reference '+key)
  const {glb,photo,variant,pose,dimensions,approval,tint}=entry
  assert(variant&&pose&&dimensions?.length===3&&dimensions.every(x=>x>0)&&tint)
  assert(photo.credit&&photo.date&&photo.accessed&&photo.key&&/^https:\/\//.test(photo.url))
  const digest=sha(JSON.stringify({key,glb,photo,variant,pose,dimensions,tint}))
  if(test)assert(entry.testOnly===true)
  else if(approval?.by!=='Moulik'||approval.digest!==digest||!/^https:\/\//.test(approval.link))missing('Approval required for '+key+' '+digest)
  verify(glb.path,glb.sha256)
  verify(photo.path,photo.sha256)
  return {...entry,approved:!test}
}
export function samples(duration,other=0){
  assert(Number.isFinite(duration)&&duration>0&&Number.isFinite(other)&&other>=0)
  return Array.from({length:Math.ceil(duration*30)+1},(_,i)=>{
    const t=Math.min(i/30,duration)
    return [t,t/duration*other]
  })
}
export async function render(config,signal,onFrame){
  signal.throwIfAborted()
  mkdirSync(config.out,{recursive:true})
  const path=join(config.out,'job.json')
  write(path,config)
  const worker=spawn('blender',['-b','-t','10','--factory-startup','--python-exit-code','1','--python',folder+'/rig.py','--',path],{stdio:['ignore','pipe','inherit']})
  const stop=()=>worker.kill('SIGKILL')
  signal.addEventListener('abort',stop,{once:true})
  let log=''
  worker.stdout.on('data',b=>{
    log+=b
    for(const match of log.matchAll(/^Rendered (\d+)$/gm))onFrame?.(+match[1])
    log=log.slice(log.lastIndexOf('\n')+1)
  })
  try{
    const [code]=await once(worker,'close')
    signal.throwIfAborted()
    check(code===0,config.file+' Blender exit',code,0)
    return read(join(config.out,'bounds.json'))
  }finally{signal.removeEventListener('abort',stop)}
}
const frame=i=>String(i).padStart(2,'0')+'.png'
export async function pixels(path,w,h){
  const image=await loadImage(readFileSync(path))
  assert.equal(image.width,w,path)
  assert.equal(image.height,h,path)
  const ctx=createCanvas(w,h).getContext('2d')
  ctx.drawImage(image,0,0)
  return sha(ctx.getImageData(0,0,w,h).data)
}
async function assemble(dir,subjects,photos,label,calibration,signal){
  const sheet=createCanvas(1536,1024),sheetCtx=sheet.getContext('2d')
  const hashes={}
  for(let i=0;i<26;i++){
    signal.throwIfAborted()
    const canvas=createCanvas(1536,1632),c=canvas.getContext('2d')
    c.fillStyle='#202328';c.fillRect(0,0,1536,1632)
    const images=await Promise.all(subjects.map(s=>loadImage(readFileSync(join(s.out,frame(i))))))
    for(const [j,img] of images.entries()){
      assert(img.width===768&&img.height===768)
      const x=j*768,p=photos[j],k=768/Math.max(p.width,p.height)
      c.drawImage(img,x,0)
      c.drawImage(p,x+(768-p.width*k)/2,768+(768-p.height*k)/2,p.width*k,p.height*k)
      if(i>=24){
        const width=subjects[j].radius*2.5
        const metres=10**Math.floor(Math.log10(width*.6))
        c.fillStyle='black';c.font='18px sans-serif'
        c.fillRect(x+24,729,768*metres/width,4)
        c.fillText(metres+' m',x+24,721)
      }
    }
    if(calibration)assert.deepEqual(c.getImageData(0,0,768,768).data,c.getImageData(768,0,768,768).data)
    c.fillStyle='white';c.font='20px sans-serif'
    c.fillText(label+'    '+(i<24?i*15+'°':i===24?'Front':'Side'),18,1562,1500)
    subjects.forEach((s,j)=>c.fillText(s.label+'   '+s.bounds.dimensions.map(n=>n.toFixed(4)).join(' × ')+' m   width '+(2.5*s.radius).toFixed(4)+' m',18+768*j,1591,730))
    c.fillText(subjects.map(s=>s.photo.key).join('     |     '),18,1619,1500)
    if(i<24)sheetCtx.drawImage(canvas,0,0,768,768,i%6*256,Math.floor(i/6)*256,256,256)
    writeFileSync(join(dir,frame(i)),canvas.toBuffer('image/png'))
    hashes[frame(i)]=sha(c.getImageData(0,0,1536,1632).data)
  }
  writeFileSync(join(dir,'sheet.png'),sheet.toBuffer('image/png'))
  hashes['sheet.png']=sha(sheetCtx.getImageData(0,0,1536,1024).data)
  return hashes
}
export async function validateRecord(path){
  const record=read(path),base=dirname(path)
  assert.equal(record.version,1)
  for(const [file,digest] of Object.entries(record.inputs))verify(join(base,file),digest)
  for(const level of record.levels){
    assert.deepEqual(Object.keys(level.frames).sort(),[...Array.from({length:26},(_,i)=>frame(i)),'sheet.png'])
    for(const [name,hash] of Object.entries(level.frames)){
      const file=join(base,level.dir,name)
      check(await pixels(file,1536,name==='sheet.png'?1024:1632)===hash,file+' pixels','changed',hash)
    }
  }
  return record
}
export async function review(key,out,{signal,calibration=false,from,variant,cache}){
  const prior=from&&await validateRecord(from)
  if(prior){
    assert.equal(prior.key,key)
    calibration=prior.calibration
    variant=prior.variant
    cache=join(dirname(from),'court.jpg')
  }
  if(calibration)assert(['asset-pipeline/court-bench','asset-pipeline/court-bench-light'].includes(key))
  assert.match(key,/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/)
  const recipe=read('tools/things/'+key+'/recipe.json')
  const ref=calibration?null:reference(existsSync(registry)?read(registry).entries:[],recipe.reference)
  const asset=await build(key,join(out,'check'),{compare:true,signal,variant})
  const set=join(out,'check/set')
  const source=recipe.photo??photo
  if(!cache&&process.env.WALK_COURT_PHOTO)cache=process.env.WALK_COURT_PHOTO
  const bytes=cache?verify(cache,source.sha256):Buffer.from(await (await fetch(source.url,{signal})).arrayBuffer())
  check(sha(bytes)===source.sha256,source.url,sha(bytes),source.sha256)
  writeFileSync(join(out,'court.jpg'),bytes)
  const photos=[await loadImage(bytes),await loadImage(ref?verify(ref.photo.path,ref.photo.sha256):bytes)]
  if(calibration)assert(photos.every(i=>i.width===768&&i.height===432))
  const status=calibration?'Calibration only':'Approved reference'
  const report={version:1,key,variant,calibration,status,approved:!!ref,reference:ref??source,photo:source,
    fps:4,loopSeconds:6,build:read(join(out,'check/complete.json')).blender,peak:asset.peak,
    tools:Object.fromEntries(['rig.py','review.mjs','asset.mjs','measure.mjs'].map(f=>[f,sha(readFileSync(join(folder,f)))])),
    inputs:{},levels:[]}
  for(const file of ['court.jpg','check/set/manifest.json',...Object.keys(asset.files).map(f=>'check/set/'+f)]){
    report.inputs[file]=sha(readFileSync(join(out,file)))
  }
  write(join(out,'sources.json'),{source,reference:ref??source,status})
  if(prior){
    assert.deepEqual(report.inputs,prior.inputs)
    assert.deepEqual(report.tools,prior.tools)
  }
  for(const v of asset.variants)for(const [level,name] of v.outputs.entries()){
    const dir=v.id+'-l'+level,root=join(out,dir)
    const candidate={file:join(set,name),tint:v.tint,label:key+' '+v.id,photo:source}
    const other=ref?{file:resolve(ref.glb.path),tint:ref.tint,label:ref.key+' '+ref.variant,photo:ref.photo}:candidate
    const subjects=[candidate,other].map((s,j)=>({...s,out:join(root,j?'reference':'candidate')}))
    for(const [j,s] of subjects.entries()){
      s.bounds=await render({...s,measure:true},signal)
      const dims=j&&ref?ref.dimensions:asset.levels[level].bounds
      assert(s.bounds.dimensions.every((n,i)=>Math.abs(n-dims[i])<=.001))
    }
    const radii=subjects.map(s=>s.bounds.radius),R=Math.max(...radii)
    for(const close of Math.min(...radii)<R/2?[false,true]:[false]){
      const dest=close?root+'-close':root
      for(const [j,s] of subjects.entries()){
        s.radius=close?radii[j]:R
        s.out=join(dest,j?'reference':'candidate')
        await render(s,signal)
      }
      const frames=await assemble(dest,subjects,photos,status+'    '+dir+'    intact',calibration,signal)
      report.levels.push({dir:close?dir+'-close':dir,frames,settings:subjects.map(s=>read(join(s.out,'settings.json'))),
        costs:['intact','frame','removed'].map(state=>({state,...costFor(asset,v.id,level,{instance:'court',present:state!=='removed',timber:state==='intact'},asset.levels[level].maxInstances)}))})
    }
  }
  if(prior)assert.deepEqual(JSON.parse(JSON.stringify(report)),prior)
  signal.throwIfAborted()
  write(join(out,'complete.json'),report)
}

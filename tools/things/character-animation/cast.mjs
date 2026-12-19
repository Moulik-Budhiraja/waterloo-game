import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {inventory} from './inventory.mjs'
import {demo} from '../../world/demo.mjs'
export function compare(full,candidate,background){
  let pixels=0,max=0
  for(let i=0;i<full.length;i+=4){
    let a=false,b=false
    for(let j=i;j<i+3;j++){
      a||=full[j]!==background[j];b||=candidate[j]!==background[j]
      max=Math.max(max,Math.abs(full[j]-candidate[j]))
    }
    assert.equal(a,b,'coverage')
    pixels+=+a
  }
  assert(pixels>0&&max<=2,'pixels '+pixels+' max '+max)
  return {pixels,max}
}
async function read(path){
  const image=await loadImage(path),c=createCanvas(image.width,image.height),ctx=c.getContext('2d')
  ctx.drawImage(image,0,0)
  return ctx.getImageData(0,0,image.width,image.height).data
}
export async function cast(page,out,frame,n,measure){
  const files=inventory(),owners=await page.evaluate(()=>walk.characterCourt.cast.owners())
  const report={files,owners,checks:[]}
  console.log('active owners',owners.length)
  const ownersRun=()=>page.evaluate(()=>walk.characterCourt.cast.ownerCases())
  const poses=await ownersRun()
  assert.deepEqual(poses,await ownersRun())
  writeFileSync(out+'/owners.json',JSON.stringify(poses))
  const events=[0,.3,.66,1.38,1.5,1.7,1.8,2]
  const times=[...new Set([...events,...Array.from({length:121},(_,i)=>i/60)])].sort((a,b)=>a-b)
  await frame('start','C');await frame('half','W');await frame('return','C')
  for(const {name,path,shared} of files){
    console.log('loading',name)
    await page.evaluate(path=>walk.characterCourt.cast.load(path),path)
    const replay=()=>page.evaluate(times=>times.map(t=>walk.characterCourt.cast.advance(t)),times)
    const samples=await replay()
    await page.evaluate(()=>walk.characterCourt.cast.reset())
    writeFileSync(out+'/'+name+'.json',JSON.stringify(samples))
    if(measure){assert.deepEqual(await replay(),samples);continue}
    if(n===10){
      const film=await page.evaluate(times=>{
        const c=document.createElement('canvas');c.width=12*160;c.height=11*100
        const ctx=c.getContext('2d')
        walk.chase.camera.copy(window.original)
        for(const [i,t] of times.entries()){
          walk.characterCourt.cast.advance(t)
          walk.render()
          ctx.drawImage(walk.renderer.domElement,(i%12)*160,Math.floor(i/12)*100,160,100)
        }
        return c.toDataURL('image/jpeg',.93).split(',')[1]
      },times)
      writeFileSync(out+'/'+name+'-film.jpg',Buffer.from(film,'base64'))
      await page.evaluate(()=>walk.characterCourt.cast.reset())
    }
    for(const [i,t] of events.entries()){
      const actual=await page.evaluate(t=>walk.characterCourt.cast.advance(t),t)
      assert.deepEqual(actual,samples[times.indexOf(t)])
      const base=name+'-'+i
      for(const v of ['C','W','S']){
        await frame(base,v)
        if(name==='student'&&t===.66&&v!=='C')writeFileSync(out+'/'+(v==='S'?'close':'wide')+'.jpg',Buffer.from(await demo(out+'/'+base+'-'+v+'.png'),'base64'))
        if(n!==11||v==='S'||!actual.active)continue
        await page.evaluate(()=>walk.characterCourt.cast.visible(false))
        await frame(base+'-hidden',v)
        await page.evaluate(()=>walk.characterCourt.cast.visible(true))
        // The pipeline's shared levels use the original bytes and full rate.
        await frame(base+'-restored',v)
        const images=await Promise.all(['','-restored','-hidden'].map(s=>read(out+'/'+base+s+'-'+v+'.png')))
        report.checks.push({name,t,v,shared,...compare(...images)})
      }
      await page.evaluate(()=>walk.chase.camera.copy(window.original))
    }
    if(n===11)await page.evaluate(()=>walk.characterCourt.cast.stream())
    writeFileSync(out+'/coverage.json',JSON.stringify(report,null,2))
  }
  await page.evaluate(()=>walk.characterCourt.cast.dispose())
  await page.evaluate(async()=>{
    const court=walk.characterCourt
    for(const n of [10,11,12]){
      const result=await court.prepare({case:n,body:'student',time:.66},37)
      await court.ready()
      if(JSON.stringify(result)!==JSON.stringify(court.observe()))throw Error('capture adapter')
    }
  })
  assert.deepEqual(inventory(),files)
  writeFileSync(out+'/coverage.json',JSON.stringify(report,null,2))
}

import {paired} from './pair.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {resolve} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {base,sha,write} from './manifest.mjs'
import {poses,skin} from './matrix.mjs'
export async function compare(entries,options,out,run){
  const left=entries.find(e=>e.row.key===options.clip)
  const right=options.against?entries.find(e=>e.row.key===options.against):left
  assert(left&&right,'unknown key')
  const student=await skin(),twin=await skin(),jobs=new Map()
  const descriptor=left.asset.model==='typing'&&options.against===left.row.key?student:await skin(undefined,left.variant.id.split('-')[1])
  const partner=await skin(undefined,left.variant.id.split('-')[1])
  const isPair=left.asset.model==='hug'
  const panels=[left,right].map((e,i)=>{
    const body=i?student:descriptor
    const inverse=Object.fromEntries(Object.entries(body.description.rest).map(([n,m])=>[n,m.map((x,j)=>j>=12&&j<15?-x:x)]))
    const team=entries.filter(x=>x.row.glb===e.row.glb)
    const pair=isPair?paired(team,[body,i?twin:partner],false):null
    const {frames}=pair?pair[0]:poses(e,body)
    if(pair)frames.forEach((f,j)=>{f.other=pair[1].frames[j].pose;f.contacts.push(...pair[1].frames[j].contacts)})
    const selected=options.effort?frames.filter(f=>f.t===e.asset.motion.recipe.effort):frames
    assert(selected.length)
    return selected.map(f=>{
      const id=sha(JSON.stringify([f.pose,f.other,inverse]))
      jobs.set(id,{id,...f,inverse})
      return {...f,id,key:e.row.key,seed:e.row.seed,revision:e.row.revision,body:body===student?'student':'inferred'}
    })
  })
  const inverse=Object.fromEntries(left.asset.motion.recipe.bind.map(b=>[b.name,b.inverse]))
  write(out+'/render.json',{out,file:resolve('public/assets/student.glb'),tint:{},radius:isPair?1.4:1.15,frames:[...jobs.values()],inverse})
  await run(base+'/render.py',[out+'/render.json'])
  const count=panels[0].length
  const sheet=createCanvas(Math.min(count,13)*144,Math.ceil(count/13)*4*144),ctx=sheet.getContext('2d'),digests={}
  for(const [v,view] of ['front','side'].entries())for(let i=0;i<count;i++){
    const canvas=createCanvas(1536,864),c=canvas.getContext('2d')
    c.fillStyle='#252525';c.fillRect(0,0,1536,864)
    for(const [side,frames] of panels.entries()){
      const f=frames[i],image=await loadImage(out+'/'+f.id+'-'+view+'.png')
      assert.equal(image.width,768)
      c.drawImage(image,768*side,0)
      ctx.drawImage(image,144*(i%13),144*(4*Math.floor(i/13)+v*2+side),144,144)
      const lines=[f.key+'  v'+f.revision+'  seed '+f.seed,
        'Technical only • '+f.body+' • '+view+' • '+f.t.toFixed(6)+' s',
        f.contacts.map(([s,status,p,a])=>s+' '+status+' '+p.toExponential(1)+'m '+a.toExponential(1)+'rad').join('    ')]
      const svg='<svg xmlns="http://www.w3.org/2000/svg" width="768" height="96">'+
        lines.map((line,n)=>'<text x="12" y="'+(24+n*26)+'" font-size="13" fill="white">'+line+'</text>').join('')+'</svg>'
      c.drawImage(await loadImage(Buffer.from(svg)),768*side,768)
    }
    const name=view+'-'+i+'.png'
    fs.writeFileSync(out+'/'+name,canvas.toBuffer('image/png'))
    digests[name]=sha(c.getImageData(0,0,1536,864).data)
  }
  fs.writeFileSync(out+'/sheet.png',sheet.toBuffer('image/png'))
  write(out+'/panels.json',panels)
  return digests
}

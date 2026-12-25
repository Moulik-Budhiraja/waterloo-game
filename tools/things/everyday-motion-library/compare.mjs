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
  const student=await skin(),jobs=new Map()
  const panels=[left,right].map((e,i)=>{
    const {frames}=poses(e,student)
    return frames.map(f=>{
      const id=sha(JSON.stringify(f.pose))
      jobs.set(id,{id,...f})
      return {...f,id,key:e.row.key,seed:e.row.seed,revision:e.row.revision,body:'student'}
    })
  })
  const inverse=Object.fromEntries(left.asset.motion.recipe.bind.map(b=>[b.name,b.inverse]))
  write(out+'/render.json',{out,file:resolve('public/assets/student.glb'),tint:{},radius:1.15,frames:[...jobs.values()],inverse})
  await run(base+'/render.py',[out+'/render.json'])
  const sheet=createCanvas(13*144,4*144),ctx=sheet.getContext('2d'),digests={}
  for(const [v,view] of ['front','side'].entries())for(let i=0;i<13;i++){
    const canvas=createCanvas(1536,864),c=canvas.getContext('2d')
    c.fillStyle='#252525';c.fillRect(0,0,1536,864)
    for(const [side,frames] of panels.entries()){
      const f=frames[i],image=await loadImage(out+'/'+f.id+'-'+view+'.png')
      assert.equal(image.width,768)
      c.drawImage(image,768*side,0)
      ctx.drawImage(image,144*i,144*(v*2+side),144,144)
      const lines=[f.key+'  v'+f.revision+'  seed '+f.seed,
        'Technical only • student • '+view+' • '+f.t.toFixed(6)+' s',
        f.contacts.map(([s,status,p,a])=>s+' '+status+' '+p.toExponential(2)+' m '+a.toExponential(2)+' rad').join('    ')]
      const svg='<svg xmlns="http://www.w3.org/2000/svg" width="768" height="96">'+
        lines.map((line,n)=>'<text x="12" y="'+(24+n*26)+'" font-size="18" fill="white">'+line+'</text>').join('')+'</svg>'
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

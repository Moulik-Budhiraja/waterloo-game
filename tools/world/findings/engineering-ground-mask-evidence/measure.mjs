import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync} from 'node:fs'
import {inRing} from '../../../../src/geo.ts'
import assert from 'node:assert/strict'

import {resolve} from 'node:path'
const dir=resolve(process.argv[2])+'/'
assert.ok(!dir.startsWith(process.cwd()+'/'))
const read=name=>JSON.parse(readFileSync(dir+name+'.json'))
const views=read('views')
const result=[]
for(const v of views){
  const [width,height]=v.size
  const images=await Promise.all(['base','repeat','owner','positive','alpha'].map(m=>loadImage(dir+v.name+'-'+m+'.png')))
  const ctx=createCanvas(width,height).getContext('2d')
  const [A,...others]=images.map(img=>{
    ctx.drawImage(img,0,0)
    return ctx.getImageData(0,0,width,height).data
  })
  const masks=others.map(B=>{
    const d=new Uint8Array(width*height)
    for(let i=0,k=0;i<d.length;i++,k+=4)d[i]=Math.max(...[0,1,2].map(c=>Math.abs(A[k+c]-B[k+c])))
    return d
  })
  const stats={}
  for(const [id,poly] of Object.entries(v.boxes)){
    const samples=[]
    for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(inRing(x+.5,y+.5,poly))samples.push(y*width+x)
    const metrics=masks.map(d=>{
      let changed=0,ge3=0,max=0,sum=0,peak
      for(const p of samples){
        if(d[p])changed++
        if(d[p]>=3)ge3++
        if(d[p]>max){max=d[p];peak=[p%width,Math.floor(p/width)]}
        sum+=d[p]
      }
      return {changed,ge3,max,mean:samples.length?+(sum/samples.length).toFixed(5):null,peak}
    })
    stats[id]={pixels:samples.length,noise:metrics[0],owner:metrics[1],positive:metrics[2],alpha:metrics[3]}
  }
  const alphaFrame=masks[3].reduce((a,b)=>a+Number(b!==0),0)
  const noiseFrame=masks[0].reduce((a,b)=>a+Number(b!==0),0)
  const {target:[cx,cy],footprint:[a,b]}=v
  const [x,y,u,t]=[a[0]-cx,a[1]-cy,b[0]-cx,b[1]-cy]
  const r=x*x+y*y+u*u+t*t,det=Math.abs(x*t-u*y),major=Math.sqrt((r+Math.sqrt(Math.max(0,r*r-4*det*det)))/2)
  const minor=det/major
  const footprintPx=[minor,major].map(n=>+n.toFixed(3))
  result.push({...v,footprintPx,noiseFrame,alphaFrame,stats})
  console.log(v.name,'noise',noiseFrame,'seam',stats.seam.owner,'control',stats.seam.positive,'centre',stats.centre,'flanks',stats.minus.owner.changed,stats.plus.owner.changed)
  // Matched crops, with overlays confined to the diagnostics and margin ticks.
  const plate=createCanvas(1280,702),g=plate.getContext('2d')
  g.fillStyle='#101924';g.fillRect(0,0,1280,702)
  const label=(text,x,y,size,color='#eef4f7')=>{
    g.font='600 '+size+'px Helvetica';g.fillStyle=color;g.fillText(text,x,y)
  }
  label(v.name.replaceAll('-','   /   ').toUpperCase(),24,37,23)
  label('x '+v.site.x.toFixed(3)+' m     z '+v.site.z.toFixed(3)+' m     |     camera '+v.range.toFixed(1)+' m     |     '+width+' × '+height,600,37,18,'#acbdcc')
  const heat=createCanvas(width,height),h=heat.getContext('2d'),im=h.createImageData(width,height)
  masks[1].forEach((n,i)=>im.data.set([n*60,n*48,n*14,255],4*i))
  h.putImageData(im,0,0)
  const cropW=v.range>20?96:v.range>6?196:392,cropH=cropW*252/600
  const sx=Math.round(cx-cropW/2),sy=Math.round(cy-cropH/2)
  const panes=[images[0],images[2],heat,images[3]]
  for(let i=0;i<4;i++){
    const left=24+(i%2)*620,top=92+Math.floor(i/2)*294
    label(['A    Shared masks','B    Owner gutters','|A − B|    Max RGB channel, amplified 60×','Control    Deliberately changed gutters'][i],left,top-11,18)
    g.imageSmoothingEnabled=false
    g.drawImage(panes[i],sx,sy,cropW,cropH,left,top,600,252)
    g.save()
    g.beginPath();g.rect(left,top,600,252);g.clip()
    const draw=(poly,color)=>{
      g.strokeStyle=color;g.lineWidth=1.4;g.beginPath()
      for(const [x,y] of poly)g.lineTo(left+600*(x-sx)/cropW,top+252*(y-sy)/cropH)
      g.closePath();g.stroke()
    }
    if(i===3)for(const k of ['plus','minus'])draw(v.boxes[k],'#85ffb2')
    if(i===3||i===2)draw(v.boxes.seam,'#53ddff')
    const tx=left+(cx-sx)*600/cropW,ty=top+(cy-sy)*252/cropH
    g.strokeStyle='#53ddff';g.lineWidth=2;g.beginPath()
    for(const side of [-1,1]){g.moveTo(tx,ty+side*104);g.lineTo(tx,ty+side*125)}
    g.stroke();g.restore()
  }
  label('Cyan band ±0.20 m     •     Green flanks 0.60–1.00 m     •     Changed '+stats.seam.owner.changed+' / '+stats.seam.pixels+'     •     Peak '+stats.seam.owner.max+' / 255     •     Noise '+noiseFrame+' px',24,680,18,'#95dced')
  writeFileSync(dir+v.name+'.jpg',plate.toBuffer('image/jpeg',96))
}
writeFileSync(dir+'results.json',JSON.stringify({setup:read('setup'),views:result})+'\n')
const setup=read('setup'),walks=read('walks'),{edits,...audit}=read('audit')
const paths=[]
for(let i=0;i<walks.length;i+=2){
  const a=walks[i],b=walks[i+1]
  assert.deepEqual(a.record,b.record)
  assert.ok(a.distance>1&&a.record.every(r=>!r[4]))
  const cover=a.record.map(r=>r[3]).filter((v,i,a)=>!i||v!==a[i-1])
  paths.push({site:a.site,sign:a.sign,finishBeyondMetres:a.distance,identicalSamples:a.record.length,cover})
}
assert.equal(paths.length,8)
assert.equal(setup.ownerDecodeDifferences,0)
assert.equal(audit.coverDisagreementsWithCentreClassifier,0)
assert.equal(result.length,19)
const compact=result.map(v=>{
  const {name,site,range,camera,player,fov,arm,footprintPx,target,noiseFrame,alphaFrame}=v
  const {seam,minus,plus,centre}=v.stats
  assert.equal(noiseFrame,0,name)
  assert.equal(minus.owner.changed+plus.owner.changed,0,name)
  if(name.includes('hidden'))assert.equal(centre.positive.changed,0)
  else if(!name.includes('cutaway')){
    assert.ok(seam.positive.changed>0,name)
    if(!name.includes('far'))assert.ok(centre.positive.changed>0,name)
    if(site.id==='road')assert.equal(seam.owner.changed,0)
    else if(!name.includes('far'))assert.ok(seam.owner.changed>0,name)
  }
  return {name,site,range,camera,player,fov,arm,footprintPx,target,noiseFrame,alphaFrame,
    seamPixels:seam.pixels,owner:seam.owner,control:seam.positive,
    centre:[centre.pixels,centre.owner.changed,centre.positive.changed],
    flanks:[minus.pixels,plus.pixels,minus.owner.changed,plus.owner.changed]}
})
writeFileSync(dir+'summary.json',JSON.stringify({setup,audit,edits:edits.length,paths,views:compact},null,2)+'\n')
console.log('Verified',compact.length,'matched views and',paths.length,'paired walks')

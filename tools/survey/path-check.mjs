// Hold the earlier independent flights out of all reconstruction, including model training.
// Contrast across a path edge should exceed contrast on the parallel verge.
// Report both original and revised results, including regional regressions.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tiles,side,cells,scale,cacheFile} from './path-source.mjs'
import {segments,local,random,clamp,midpoint} from '../../src/geo.ts'
import {adjustWalks,walk} from '../walks.mjs'
import {quantile as q} from './cloud.mjs'
import {brush} from './path-evidence.mjs'
import {surfaces} from '../surfaces.mjs'
import {windowTest} from './walkways.mjs'

export function checkPathErrors(dir,game,controls,aprons,epoch=9){
  const after=structuredClone(game.streets)
  adjustWalks(after,controls)
  const images=[]
  for(const tile of tiles()){
    const image=readFileSync(cacheFile(join(dir,'tiles'),epoch,tile.id))
    if(!image.some(v=>v>0&&v<248))throw Error('No usable pixels in held-out flight '+epoch+' tile '+tile.id)
    images[tile.i+8*tile.j]=image
  }
  function sample(x,z,into,weight){
    const i=Math.floor((x+1040)*scale),j=Math.floor((z+992)*scale)
    const tile=images[(i>>10)+8*(j>>10)]
    if(!tile||i<0||j<0||i>=8192||j>=8192)return
    const k=3*((i&1023)+(j&1023)*side)
    for(let h=0;h<3;h++)into[h]+=tile[k+h]*weight
  }
  const point=(x,z,angle)=>{
    const vec=[0,0,0],c=Math.cos(angle),s=Math.sin(angle)
    for(const j of [-.42,0,.42])for(const sign of [-1,1])for(const dist of [.241,.566]){
      sample(x+c*j+s*sign*dist,z-s*j+c*sign*dist,vec,sign/6)
    }
    return Math.min(86,Math.hypot(...vec)/Math.sqrt(3))
  }
  const evaluate=({p,w})=>{
    let length=0,total=0,inside=0,outside=0
    for(const [a,b,len,angle] of segments(p)){
      const n=Math.ceil(len/.5),weight=len/n*.5
      for(let i=0;i<n;i++){
        const h=len*(i+.5)/n
        const [x,z]=local(...a,angle,h,0)
        if(Math.hypot(x+21,z-31)>999)continue
        for(const sign of [-1,1]){
          const r=sign*w*.5
          length+=weight
          total+=point(...local(x,z,angle,0,r),angle)*weight
          inside+=point(...local(x,z,angle,0,r-.847*sign),angle)*weight
          outside+=point(...local(x,z,angle,0,r+.847*sign),angle)*weight
        }
      }
    }
    const val=v=>length?v/length:0
    return {length,edge:val(total),delta:val(total-.5*inside-.5*outside)}
  }
  const records=[]
  for(let i=0;i<game.streets.length;i++){
    const r=game.streets[i],f=after[i]
    if(!walk(r)||JSON.stringify([r.p,r.w])===JSON.stringify([f.p,f.w]))continue
    const a=evaluate(r),b=evaluate(f)
    if(a.length<=.01)continue
    const [x,z]=midpoint(r.p)
    records.push({id:i,x,z,dist:Math.hypot(x+21,z-31),a,b,change:(b.edge-a.edge)*a.length})
  }
  const fmt=n=>+n.toFixed(3)
  const rnd=random(79)
  const sum=items=>items.reduce((s,p)=>s+p,0)
  const stats=(rows)=>{
    const L=sum(rows.map(t=>t.a.length))
    if(L===0)return {}
    const mu=(k,x)=>fmt(sum(rows.map(t=>t.a.length*t[k][x]))/L)
    const bootstrap=[]
    for(let b=0;b<1000;b++){
      let n=0,score=0
      for(let i=0;i<rows.length;i++){
        const r=rows[Math.floor(rnd()*rows.length)]
        n+=r.a.length;score+=r.change
      }
      bootstrap.push(score/n)
    }
    return {n:rows.length,metres:Math.round(L),before:mu('a','edge'),after:mu('b','edge'),confidence:[fmt(q(bootstrap,.025)),fmt(q(bootstrap,.975))],aboveNeighbours:[mu('a','delta'),mu('b','delta')]}
  }
  const comparison={all:stats(records),campus:stats(records.filter(t=>t.dist<435)),perimeter:stats(records.filter(t=>t.dist>=435))}
  // Compare the exact baked surface compositor, not the nominal centre
  // lines. Exclude floors, which use a separate alpha cut after this pass.
  const report={pavedAdded:0,pavedRemoved:0,addStrong:0,addWeak:0,negated:0,protected:0}
  const render=(t,streets,polygons)=>{
    const canvas=brush(t),g=canvas.g
    g.fillStyle='#000000';g.fillRect(t.x,t.z,256,256)
    surfaces(g,{...game,streets},windowTest(t.x+128,t.z+128,147),polygons)
    for(const b of game.blocks)if(b.kind!=='roof'&&!b.lifted)canvas.stroke([b],'#ffff00')
    return canvas.read()
  }
  const index=(d,k)=>d[k]>201&&d[k+1]>200?3:d[k]>200&&d[k+2]<65?1:d[k+1]>200&&d[k+2]<65?1:d[k+2]>200&&d[k+1]<65&&d[k]<70?1:0
  for(const t of tiles()){
    const a=render(t,game.streets,[]),b=render(t,after,aprons)
    const p=readFileSync(cacheFile(join(dir,'tiles'),'path',t.id))
    for(let i=0;i<cells;i++){
      const src=index(a,4*i),dst=index(b,4*i)
      if(src===dst||src===3||dst===3)continue
      const x=t.x+(i%side+.5)/scale,z=t.z+(Math.floor(i/side)+.5)/scale
      if((x+21)**2+(z-31)**2>=1000000)continue
      const add=dst===1
      report[add?'pavedAdded':'pavedRemoved']+=1/16
      if(add&&p[i*2]>155&&p[i*2+1]>155)report.addStrong+=1/16
      if(add&&p[i*2]<90&&p[i*2+1]<90)report.addWeak+=1/16
      if(!add&&p[i*2]>155&&p[i*2+1]>155)report.negated+=1/16
      if(!add&&p[i*2]<90&&p[i*2+1]<90)report.protected+=1/16
    }
  }
  return {comparison,report,records:records.sort((a,b)=>a.change-b.change)}
}
if(import.meta.main){
  const [dir,year=9]=process.argv.slice(2)
  const read=key=>JSON.parse(readFileSync(key+'.json'))
  const scores=checkPathErrors(dir,read(join(dir,'baseline')),read('tools/survey/walks'),read('tools/survey/aprons'),Number(year))
  writeFileSync(join(dir,'path-check-'+year+'.json'),JSON.stringify(scores))
  console.log(JSON.stringify(scores.comparison))
  console.log(scores.report)
  for(const {id,x,z,a,b,change} of scores.records.slice(0,8))console.log(id,Math.round(x),Math.round(z),Math.round(a.length),a.edge.toFixed(2),b.edge.toFixed(2),Math.round(change))
}

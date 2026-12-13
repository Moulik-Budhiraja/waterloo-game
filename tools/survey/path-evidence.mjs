// Fit pavement vs verge on registered academic walks, untouched by the
// generated game. Separate the leaf-on/leaf-off and point return evidence
// so inconsistencies under trees can be measured instead of silently filled.
import {universityMap,windowTest,trace} from './walkways.mjs'
import {samples,cells,tiles,side,scale,cacheFile} from './path-source.mjs'
import {createCanvas} from '@napi-rs/canvas'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

export function brush({x,z}){
  const g=createCanvas(side,side).getContext('2d')
  g.setTransform(scale,0,0,scale,-x*scale,-z*scale)
  const inside=windowTest(x+128,z+128,153)
  g.lineJoin='round'
  g.lineCap='round'
  const stroke=(items,color,width=0,closed=true)=>{
    for(const f of items)if(inside(f)){
      trace(g,f,closed)
      if(closed){g.fillStyle=color;g.fill('evenodd')}
      if(width){
        g.strokeStyle=color
        g.lineWidth=typeof width==='function'?width(f):width
        if(g.lineWidth>0)g.stroke()
      }
    }
  }
  return {g,stroke,read:()=>g.getImageData(0,0,side,side).data}
}
function borders(tile,map){
  const b=brush(tile)
  for(const key of ['sidewalk','drive','ringroad'])b.stroke(map[key],'#ff0000',7.4)
  for(const key of ['sidewalk','drive','ringroad'])b.stroke(map[key],'#000000',2.54)
  for(const key of ['sidewalk','drive','ringroad']){
    b.stroke(map[key],key==='sidewalk'?'#00ff00':'#0000ff')
  }
  for(const key of ['buildings','links'])b.stroke(map[key],'#000000',4.5)
  return b.read()
}

export function columns(d,k,f=new Int16Array(24)){
  const {spring,summer,fresh,laser,raw}=d
  const p=3*k
  for(let i=0;i<3;i++){
    const b=i===0?fresh:i===1?spring:summer
    const r=b[p],g=b[p+1],l=b[p+2]
    const u=i*6
    f[u]=g
    f[u+1]=128+g-r
    f[u+2]=128+g-l
    f[u+3]=128+(g*2-r-l)
    f[u+4]=128+r-l
    f[u+5]=Math.max(r,l,g)-Math.min(r,l,g)
  }
  f[18]=(laser[4*k+1]&65535)>>>8
  f[19]=raw[8*k+7]
  f[20]=raw[8*k+6]
  f[21]=Math.abs(f[0]-f[6])
  f[22]=Math.abs(f[6]-f[12])
  f[23]=Math.min(f[0],f[6],f[12])
  return f
}

function training(tile,map,d){
  const mask=borders(tile,map)
  const hit=[[],[],[]]
  const delta=[-side-1,-1,-side,1,side,side+1,1-side,side-1]
  for(let k=3*side+3;k<cells-3*side-3;k+=7){
    for(let t=0;t<3;t++){
      if(mask[4*k+t]!==255||d.raw[k*8+6]>14||d.laser[4*k]===-32768)continue
      if(!delta.every(offset=>mask[(k+offset*2)*4+t]>246))continue
      hit[t].push(columns(d,k))
    }
  }
  return hit
}

export function collect(dir){
  const map=universityMap(dir),all=[[],[],[]],held=[[],[],[]]
  for(const tile of tiles()){
    const test=windowTest(tile.x+128,tile.z+128,135)
    if(!map.sidewalk.some(test)&&!map.drive.some(test))continue
    const imgs=samples(join(dir,'tiles'),tile.id)
    const h=training(tile,map,imgs)
    const dst=(tile.i+3*tile.j)%4===0?held:all
    for(let i=0;i<h.length;i++)for(const p of h[i])dst[i].push(p)
  }
  return {all,held}
}

function describe(all){
  const stats=all.map(c=>{
    const byCol=Array.from(c[0],(_,i)=>c.map(p=>p[i]).sort((a,b)=>a-b))
    return byCol.map(v=>[.1,.5,.9].map(q=>v[Math.floor(q*v.length)]).join('/'))
  })
  console.log(all.map(t=>t.length))
  for(let i=0;i<stats[0].length;i++)console.log(i,stats.map(s=>s[i]).join('    '))
}

if(import.meta.main){
  const [dir]=process.argv.slice(2)
  const {all,held}=collect(dir)
  console.log(held.map(t=>t.length));describe(all)
  writeFileSync(join(dir,'labels.bin'),Buffer.concat([...all,...held].map(rows=>{
    const head=Buffer.alloc(4)
    head.writeInt32LE(rows.length)
    return Buffer.concat([head,...rows.map(v=>Buffer.from(v.buffer))])
  })))
}

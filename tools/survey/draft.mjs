// Read a floor drawing with Poppler. Keep drawing units (points) until
// registration, since the plotted scale may be different on each page.
import {execFileSync} from 'node:child_process'
import {createCanvas} from '@napi-rs/canvas'
import {existsSync,writeFileSync,readFileSync} from 'node:fs'
import {join,basename} from 'node:path'
import {fileURLToPath} from 'node:url'

const values=s=>s.match(/-?(?:\d*\.)?\d+(?:e[-+]?\d+)?/g)?.map(Number)||[]
const round=x=>Math.round(x*100)/100
export function draft(pdf,cache=true) {
  const name=pdf.replace(/\.pdf$/i,'.lines')
  if(cache&&existsSync(name))return JSON.parse(readFileSync(name,'utf8'))
  const raw=execFileSync('pdftocairo',['-svg',pdf,'-'],{encoding:'utf8',maxBuffer:1024*1024*140})
  const [,,width,height]=values(raw.match(/viewBox="(.+?)"/)[1])
  const walls=[],vectors=[]
  // Two generations of plotters. The more recent ones store plots as
  // independent, rotated 600dpi primitives. Older plots use page coordinates.
  for(const row of raw.slice(raw.indexOf('</defs>')+7).matchAll(/<path ([^>]+?) d="([^"]+)"([^>]*)>/g)){
    const [,attr,d,opts]=row
    if(attr.includes('clip-rule')||attr.includes('100%, 100%, 100%'))continue
    const m=opts.match(/matrix\(([^)]+)\)/)
    const [a,b,c,e,x,z]=m?values(m[1]):[1,0,0,1,0,0]
    const weight=round(+((attr.match(/stroke-width="([^"]+)"/)||[])[1]||0)*Math.hypot(a,b))
    const solid=attr.includes('fill-rule')
    for(const path of d.split('M ')){
      const p=values(path),q=[]
      if(p.length<4)continue
      for(let i=0;i<p.length;i+=2){
        const u=round(p[i]*a+p[i+1]*c+x),v=round(p[i]*b+p[i+1]*e+z)
        if(q[q.length-2]!==u||q[q.length-1]!==v)q.push(u,v)
      }
      if(solid&&q.length>=6)walls.push(q)
      else if(!solid&&q.length>=4)vectors.push([weight,...q])
    }
  }
  const answer={width,height,walls,vectors}
  if(cache)writeFileSync(name,JSON.stringify(answer))
  return answer
}

export function draw(page,scale,weights,showWalls=true) {
  const {width,height,walls,vectors}=page
  const c=createCanvas(Math.round(width*scale),Math.round(height*scale)),g=c.getContext('2d')
  g.fillStyle='#ffffff';g.fillRect(0,0,c.width,c.height);g.scale(scale,scale)
  g.fillStyle='#151c20';g.strokeStyle='#151c20'
  function shape(l,offset=0){
    g.beginPath()
    g.moveTo(l[offset],l[offset+1])
    for(let j=offset+2;j<l.length;j+=2)g.lineTo(l[j],l[j+1])
  }
  if(showWalls)for(const p of walls){shape(p);g.closePath();g.fill();g.lineWidth=.067;g.stroke()}
  if(weights===true||weights?.length){
    if(showWalls)g.strokeStyle='#686561'
    for(const p of vectors)if(weights===true||weights.includes(p[0])){shape(p,1);g.lineWidth=Math.max(.65/scale,p[0]);g.stroke()}
  }
  return c
}
if(process.argv[1]===fileURLToPath(import.meta.url))for(const file of process.argv.slice(2)){
  const page=draft(file)
  const dir=file.slice(0,-4)
  writeFileSync(dir+'-walls.png',draw(page,1.18,[]).toBuffer('image/png'))
  writeFileSync(dir+'-ink.png',draw(page,1.4,true).toBuffer('image/png'))
  console.log(basename(file),page.width,page.height,page.walls.length,page.vectors.length)
}

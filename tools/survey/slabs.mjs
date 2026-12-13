// Re-run the actual interior generators with an area check on every
// triangulation. An opening that crosses the shell or an adjacent shaft
// may create a large invisible floor even if earcut returns triangles.
import {Batch} from '../../src/mesh.ts'
import {winding,bounds,inRing} from '../../src/geo.ts'
import {storeys} from '../../src/levels.ts'
import {venues,interior} from '../../tests/world.mjs'
import {fileURLToPath} from 'node:url'
import {writeFileSync} from 'node:fs'

export function slabAudit(keys=[]){
  const errors=[],areas=[],slab=Batch.prototype.slab
  let room,count=0
  Batch.prototype.slab=function (p,y,c,k,holes=[],...rest){
    const i0=this.indices.length
    const r=slab.call(this,p,y,c,k,holes,...rest)
    if(!p.length)return r
    const expected=Math.abs(winding(p))-holes.reduce((a,h)=>a+Math.abs(winding(h)),0)
    const a=this.positions,ii=this.indices
    let area=0
    for(let i=i0;i<ii.length;i+=3){
      const x=ii[i]*3,b=ii[i+1]*3,d=ii[i+2]*3
      area+=.5*Math.abs((a[b]-a[x])*(a[d+2]-a[x+2])-(a[d]-a[x])*(a[b+2]-a[x+2]))
    }
    count++
    if(holes.length)areas.push({room,y,k,expected,area})
    if(Math.abs(expected-area)>.0091){
      const stack=new Error().stack.split('\n')[2].trim()
      errors.push({room,y,k,bounds:bounds(p),expected,area,delta:area-expected,holes:holes.map(h=>({bounds:bounds(h),outside:h.filter(q=>!inRing(...q,p)).length})),stack})
    }
    return r
  }
  try{
    for(const l of venues)if(!keys.length||keys.includes(l.b.ref||l.b.shop||String(l.b.id)))for(const n of storeys(l)){
      room=(l.b.ref||l.b.shop||l.b.id)+' '+n
      interior(l,n)
    }
  }finally{Batch.prototype.slab=slab}
  return {errors,areas,count}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const report=slabAudit(process.argv.slice(2))
  const {count,areas,errors}=report
  if(process.env.REPORT)writeFileSync(process.env.REPORT,JSON.stringify(report))
  console.log(count,'slabs',areas.length,'with holes',errors.length,'area discrepancies')
  for(const {room,delta,holes,y,k,stack} of errors.sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))){
    console.log(room,'y='+y.toFixed(2),'material',k,delta.toFixed(3)+'m²',holes.filter(h=>h.outside).length+' / '+holes.length,'outside',stack.slice(-38))
  }
}

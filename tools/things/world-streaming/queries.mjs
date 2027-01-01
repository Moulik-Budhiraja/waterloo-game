import {Lane} from '../../../src/traffic.ts'
import {walkKey} from '../../../src/things/resident-model/sources.ts'
import {stops} from '../../../src/fleet.ts'
import {Ground} from '../../../src/height.ts'
import {Plan} from '../../../src/layout.ts'
import {Physics} from '../../../src/physics.ts'
import {CampusProps} from '../../../src/site.ts'
import {Crowd} from '../../../src/crowd.ts'
import {Group} from 'three'
import {local} from '../../../src/geo.ts'
// Record the survey cells read by the still synchronous construction passes.
export function legacy(c,a,h,s){
  const heights=new Set(),cover=new Set()
  const bytes=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)
  class Recorder extends Ground{
    raw(x,z){
      const u=Math.min(1823,Math.max(0,Math.floor(x/2)+912)),v=Math.min(1823,Math.max(0,Math.floor(z/2)+912))
      heights.add(v*1825+u)
      return super.raw(x,z)
    }
    surface(x,z){
      if(Math.max(Math.abs(x),Math.abs(z))<1792)cover.add((Math.floor(z*2)+3584)*3584+Math.floor(x)+1792)
      return super.surface(x,z)
    }
  }
  const g=new Recorder(bytes(h),bytes(s))
  const plan=new Plan(structuredClone({...c,assembly:a}),g)
  const placements=[],treeOffsets=[],segments=[]
  for(const [lane,drive] of c.drives.entries()){
    const {line}=new Lane(drive,lane)
    for(let i=0;i<line.p.length-1;i++)segments.push({lane,i,p:line.p.slice(i,i+2)})
  }
  const physics=new Physics(plan)
  const markings=[],spans=[],fixtures=[]
  const site=new CampusProps(physics,{poster:{sign(){}}},new Group(),(p,y,offset,umbrella)=>placements.push({p,y,offset,umbrella}),false,m=>markings.push(m),s=>spans.push(s),
    {ground:Object.assign(Object.create(g),{raw:Ground.prototype.raw}),place:row=>fixtures.push(row)})
  const crowd=new Crowd(physics,[])
  const seats=[...new Set([...crowd.seats.cells.values()].flat())].sort((a,b)=>a.id-b.id)
  const routes=crowd.walks.paths.map(path=>({path,dog:crowd.dogs.routes.get(path)}))
  const slots=new Map()
  for(const [list,kind] of [[routes,'walk'],[seats,'seat']])for(const r of list){
    const k=kind==='walk'?walkKey(r.path):JSON.stringify([r.x,r.z,r.a,r.terrace??null])
    r.identity={k,slot:slots.get(k)??0}
    if(kind==='walk')r.path.identity=r.identity
    slots.set(k,r.identity.slot+1)
  }
  let draws=0
  for(const [x,z,,type] of plan.data.trees){
    treeOffsets.push(draws)
    if(!plan.nearEntrance(x,z,.55))draws+=type===2?4:5
  }
  for(const [x,z] of [...c.trees,...c.props])g.raw(x,z)
  for(const [,,,,x,,z] of Object.values(stops))for(let u=-6;u<=6;u+=2)for(let v=-6;v<=6;v+=2)g.raw(x+u,z+v)
  for(const bank of c.parking)for(const side of [-1,0,1])for(let j=0;j<bank.n;j++)
    g.surface(...local(...bank.p,bank.a,(j+.5)*bank.w,side*bank.d/2))
  for(const {p} of [...c.streets,...c.drives]){
    for(let k=1;k<p.length;k++){
      const [x,z]=p[k-1],dx=p[k][0]-x,dz=p[k][1]-z,n=Math.ceil(Math.hypot(dx,dz))||1
      for(let i=0;i<=n;i++)for(let u=-6;u<=6;u+=2)for(let v=-6;v<=6;v+=2)
        g.raw(x+i*dx/n+u,z+i*dz/n+v)
    }
  }
  // Consecutive grade queries share corners. A 32-vertex mask and its
  // starting rank address each original centimetre sample exactly once.
  const words=Math.ceil(h.length/64),masks=new Uint32Array(words)
  for(const k of heights)for(const d of [0,1,1825,1826]){
    const n=k+d
    masks[n>>>5]|=1<<(n&31)
  }
  const buf=Buffer.alloc(8+words*8+h.length+cover.size*5)
  buf.writeUInt32LE(cover.size,4)
  let pos=8+words*8
  masks.forEach((mask,w)=>{
    buf.writeUInt32LE(mask,8+w*8)
    buf.writeUInt32LE(pos,12+w*8)
    for(let bit=0;bit<32;bit++)if(mask&(1<<bit)){
      const at=(32*w+bit)*2
      buf.writeInt16LE(h.readInt16LE(at),pos)
      pos+=2
    }
  })
  buf.writeUInt32LE(pos)
  for(const k of [...cover].sort((a,b)=>a-b)){buf.writeUInt32LE(k,pos);buf[pos+4]=s[k];pos+=5}
  return {buf:buf.subarray(0,pos),placements,treeOffsets,seats,routes,segments,markings,spans,fixtures,cars:site.cars.map(({matrix,parking,...car})=>({...car,matrix:matrix.toArray(),key:parking?.key}))}
}

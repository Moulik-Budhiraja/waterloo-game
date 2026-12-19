import {stops} from '../../../src/fleet.ts'
import {Ground} from '../../../src/height.ts'
import {Plan} from '../../../src/layout.ts'
import {Physics} from '../../../src/physics.ts'
import {CampusProps} from '../../../src/site.ts'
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
  const placements=[],treeOffsets=[]
  new CampusProps(new Physics(plan),{poster:{sign(){}}},new Group(),(p,y,offset,umbrella)=>placements.push({p,y,offset,umbrella}))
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
  const buf=Buffer.alloc(8+heights.size*12+cover.size*5)
  buf.writeUInt32LE(heights.size);buf.writeUInt32LE(cover.size,4)
  let pos=8
  for(const k of [...heights].sort((a,b)=>a-b)){
    buf.writeUInt32LE(k,pos)
    for(const d of [0,1825])h.copy(buf,pos+4+(d?4:0),2*(k+d),2*(k+d)+4)
    pos+=12
  }
  for(const k of [...cover].sort((a,b)=>a-b)){buf.writeUInt32LE(k,pos);buf[pos+4]=s[k];pos+=5}
  return {buf,placements,treeOffsets}
}

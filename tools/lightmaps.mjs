// Precompute light falloff, diffuse contact and the reflected fixture layout for each
// public level. Occupancy comes from the same meshes and instanced furniture as the game.
import {writeFileSync,mkdirSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {Group,Matrix4} from 'three'
import {venues,interior} from '../tests/world.mjs'
import {storeys} from '../src/room.ts'
import {clamp,distSq,segments} from '../src/geo.ts'

const root='public/assets/lights'
mkdirSync(root,{recursive:true})
const flags=new Set(process.argv.slice(2))
const gain=.86
function bake(r){
  const [x0,z0,x1,z1]=r.bounds,w=x1-x0,d=z1-z0
  const retail=!!r.l.b.shop
  const scale=Math.min(retail?23:8,594/Math.max(w,d),Math.sqrt(260000/(w*d)))
  const W=Math.ceil(w*scale),H=Math.ceil(d*scale),N=W*H
  const sx=W/w,sz=H/d
  const mask=new Float32Array(N),lighting=new Float32Array(N),reflection=new Float32Array(N)
  const lamps=[]
  const px=x=>(x-x0)*sx,pz=z=>(z-z0)*sz
  const point=(x,z)=>Math.round(z)*W+Math.round(x)
  function rasterize(pos,indices,matrix) {
    const vert=new Float32Array(pos.length)
    const a=matrix?.elements
    for(let i=0;i<pos.length;i+=3){
      const x=pos[i],y=pos[i+1],z=pos[i+2]
      vert[i]=px(a?a[0]*x+a[8]*z+a[12]:x)
      vert[i+1]=a?a[5]*y+a[13]:y
      vert[i+2]=pz(a?a[2]*x+a[10]*z+a[14]:z)
    }
    for(let i=0;i<indices.length;i+=3) {
      const j=indices[i]*3,k=indices[i+1]*3,l=indices[i+2]*3
      const h=Math.min(vert[j+1],vert[k+1],vert[l+1])
      if(h<.079||h>2.35)continue
      const ax=vert[j],az=vert[j+2],bx=vert[k],bz=vert[k+2],cx=vert[l],cz=vert[l+2]
      const det=(bx-ax)*(cz-az)-(cx-ax)*(bz-az)
      if(Math.abs(det)<.0001)continue
      const X0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),X1=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx)))
      const Z0=Math.max(0,Math.floor(Math.min(az,bz,cz))),Z1=Math.min(H-1,Math.ceil(Math.max(az,bz,cz)))
      for(let z=Z0;z<=Z1;z++)for(let x=X0;x<=X1;x++){
        const dx=x+.5-ax,dz=z+.5-az
        const u=((cz-az)*dx-(cx-ax)*dz)/det,v=((bx-ax)*dz-(bz-az)*dx)/det
        if(u>=-.002&&v>=-.002&&u+v<=1.002) {
          const p=z*W+x
          mask[p]=Math.max(mask[p],h)
        }
      }
    }
  }
  function wall(a,b,height=2.31) {
    const x=px(a[0]),z=pz(a[1]),dx=px(b[0])-x,dz=pz(b[1])-z
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)*2))
    for(let j=0;j<=n;j++){
      const u=clamp(Math.floor(x+dx*j/n),0,W-1),v=clamp(Math.floor(z+dz*j/n),0,H-1)
      const k=u+v*W
      mask[k]=Math.max(mask[k],height)
    }
  }
  rasterize(r.m.positions,r.m.indices)
  const things=new Group(),transform=new Matrix4()
  r.items.populate(things,{})
  for(const m of things.children) {
    const g=m.geometry
    for(let i=0;i<m.count;i++){
      m.getMatrixAt(i,transform)
      rasterize(g.attributes.position.array,g.index.array,transform)
    }
    m.dispose()
  }
  for(const p of [r.outer,...r.annexes||[],...r.holes])for(const [a,b] of segments(p,true))wall(a,b)
  for(const [x,z,u,v,h] of r.marks)if(h>1.77)wall(r.toRoom([x,z]),r.toRoom([u,v]),Math.min(h,2.23))
  function light(x,y,z,w,d,brightness=1,glint=1) {
    const span=clamp(y*.665,.95,4.65)
    const reach=span*2.26
    const u0=Math.max(0,Math.floor(px(x-reach-w/2))),u1=Math.min(W-1,Math.ceil(px(x+reach+w/2)))
    const v0=Math.max(0,Math.floor(pz(z-reach-d/2))),v1=Math.min(H-1,Math.ceil(pz(z+reach+d/2)))
    const small=retail?.127:.186
    for(let j=v0;j<=v1;j++)for(let i=u0;i<=u1;i++){
      const du=Math.max(0,Math.abs(x0+(i+.5)/sx-x)-w*.38)
      const dv=Math.max(0,Math.abs(z0+(j+.5)/sz-z)-d*.38)
      const id=j*W+i,d2=du*du+dv*dv
      const intensity=1/(1+d2/(span*span*.5625))
      lighting[id]+=brightness*intensity*intensity
      const spot=1/(1+d2/(small*small))
      reflection[id]=Math.max(reflection[id],glint*spot*spot)
    }
  }
  // Multiple tubes and trim pieces on one fixture count as a single source.
  const combined=new Map()
  for(const lamp of r.m.emitters){
    const [x,y,z,bw,bd]=lamp
    if(y<1.34)continue
    const id=Math.floor(x*1.75)+'_'+Math.floor(z*1.75)
    if(!combined.has(id)||combined.get(id)[3]*combined.get(id)[4]<bw*bd)combined.set(id,lamp)
  }
  for(const [x,y,z,bw,bd] of combined.values())light(x,y,z,bw,bd,clamp(.711+Math.sqrt(bw*bd)*.56,.62,1.256))
  if(r.l.b.ref==='EIT'||r.l.b.ref==='PSE'||r.l.b.ref==='SLC'){
    for(const zone of r.zones)if(/atrium|great hall|museum/i.test(zone.name))light(...[zone.p[0],6.55,zone.p[1],zone.w*.45,zone.d*.36,.552,.052])
  }
  if(r.ground)for(const p of r.entrances)light(p[0],4.27,p[1],retail?Math.min(11,w):3.72,.3,.722,.087)
  if(retail)light(0,3.141,z1,w*.974,.13,.534,.217)
  const dirs=[]
  const count=12
  for(let j=0;j<count;j++){
    const a=2*Math.PI*(j+(j%2)*.072)/count
    const dx=Math.cos(a)*sx,dz=Math.sin(a)*sz
    dirs.push([.056,.117,.187,.306,.48,.76,1.13,1.72,2.46].map(t=>[Math.round(t*dx),Math.round(t*dz),t]))
  }
  const occ=new Float32Array(N)
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    let total=0
    for(let k=0;k<dirs.length;k++) {
      const ray=dirs[k]
      let max=0
      for(let s=0;s<ray.length;s++){
        const sample=ray[s],x=i+sample[0],z=j+sample[1],d=sample[2]
        if(x<0||z<0||x>=W||z>=H)break
        const y=mask[x+z*W]
        if(y<.05)continue
        const t=y/(y+d+.053)
        max=Math.max(max,t*(1-d/2.72))
        if(max>.882)break
      }
      total+=max
    }
    occ[j*W+i]=Math.min(1,total/count*1.279)
  }
  // One metre per unit. Filter the probes in model space, independently of resolution.
  const temp=occ.slice()
  for(let j=0;j<2;j++){
    const st=j?W:1
    for(let u=0;u<N;u++) {
      const x=j?Math.floor(u/W):u%W
      const left=Math.min(3,x),right=Math.min(3,(j?H:W)-x-1)
      let n=0,v=0
      for(let k=-left;k<=right;k++){const w=4-Math.abs(k);v+=w*occ[u+k*st];n+=w}
      temp[u]=v/n
    }
    occ.set(temp)
  }
  const c=createCanvas(W,H),g=c.getContext('2d'),img=g.createImageData(W,H),data=img.data
  for(let i=0;i<N;i++){
    const E=1-Math.exp(-lighting[i]*gain)
    data[i*4]=Math.round(235*E)
    data[i*4+1]=Math.round(228*occ[i])
    data[i*4+2]=Math.round(255*Math.sqrt(reflection[i]))
    data[i*4+3]=255
  }
  g.putImageData(img,0,0)
  writeFileSync(root+'/'+r.l.b.id+'_'+r.level+'.webp',c.toBuffer('image/webp',92))
  return N
}
let pixels=0,n=0
for(const l of venues){
  if(flags.size&&![String(l.b.id),l.b.ref,l.b.shop,l.b.shop?'shops':'academic'].some(q=>flags.has(q)))continue
  for(const level of storeys(l)){
    pixels+=bake(interior(l,level));n++
  }
}
console.log(n,'levels,',Math.round(pixels/100000)/10,'million light probes')

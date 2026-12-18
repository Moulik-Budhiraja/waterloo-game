// Run from the project root. Optional folder with 43.png, 42.png, 44.png and 8.png.
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import proj4 from 'proj4'
import {MeshLambertMaterial} from 'three'
import {Woods} from '../../../../src/trees.ts'
import {plan} from '../../../../tests/world.mjs'
import {front,east} from '../../../../src/plaza.ts'
import {join} from 'node:path'

const records=[
  // ID, game anchor, summer 43 approximate crown box W N E S in output pixels
  ['A',302.01,-240.02,[235,264,380,425]],
  ['B',305.85,-240.34,[329,244,453,374]],
  ['C',307.90,-236.24,[356,318,481,449]]
]
const zone=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const pixel=(x,z)=>{
  const [e,n]=zone.forward([-80.542+x/80920,43.47-z/111110])
  return [(e-537330)*20,(4813370-n)*20]
}
const fmt=arr=>arr.map(x=>+x.toFixed(2)).join(' ')
const woods=new Woods(plan,{textures:{canopy:null},material:()=>new MeshLambertMaterial()})
async function raster(file,size){
  const img=await loadImage(file),{width:w,height:h}=img
  if(size)assert.deepEqual([w,h],[size,size])
  const ctx=createCanvas(w,h).getContext('2d')
  ctx.drawImage(img,0,0)
  const bytes=ctx.getImageData(0,0,w,h).data
  return {w,h,at:(x,y,c)=>bytes[4*(Math.floor(y)*w+Math.floor(x))+c]}
}
const atlas=await raster('public/assets/canopy.webp')

// Near cards at rest. As in contributor-shade-3, sample in plan every 5 cm,
// inverting the projected quad to look up the nearest alpha texel.
function project(t){
  const {crown}=woods.layers[0][2*t.type+t.variant]
  const {position:p,uv}=crown.geometry.attributes
  const c=Math.cos(t.turn),s=Math.sin(t.turn)
  const pos=i=>[20*(c*p.getX(i)*t.sx+s*p.getZ(i)*t.sz),20*(-s*p.getX(i)*t.sx+c*p.getZ(i)*t.sz)]
  const cells=new Set()
  let l=Infinity,r=-Infinity,n=Infinity,b=-Infinity
  for(let i=0;i<p.count;i+=4){
    const [x,z]=pos(i),[x1,z1]=pos(i+1),[x2,z2]=pos(i+3)
    const a=x1-x,d=x2-x,f=z1-z,g=z2-z,det=a*g-f*d
    if(Math.abs(det)<1e-7)continue
    const xmin=Math.floor(Math.min(x,x1,x2,x+a+d)),xmax=Math.ceil(Math.max(x,x1,x2,x+a+d))
    const zmin=Math.floor(Math.min(z,z1,z2,z+f+g)),zmax=Math.ceil(Math.max(z,z1,z2,z+f+g))
    for(let k=zmin;k<=zmax;k++)for(let j=xmin;j<=xmax;j++){
      const u=((j-x)*g-(k-z)*d)/det,v=((k-z)*a-(j-x)*f)/det
      if(u<0||v<0||u>1||v>1)continue
      const col=(uv.getX(i)+(uv.getX(i+1)-uv.getX(i))*u)*atlas.w
      const row=(1-uv.getY(i)-(uv.getY(i+3)-uv.getY(i))*v)*atlas.h
      if(atlas.at(col,row,3)<255*crown.material.alphaTest)continue
      cells.add(j+1000*k)
      l=Math.min(l,j);r=Math.max(r,j);n=Math.min(n,k);b=Math.max(b,k)
    }
  }
  assert.ok(cells.size&&r-l<1000)
  return {box:[l,n,r,b],filled:(x,y)=>cells.has(x+1000*y)}
}
function coverage([l,n,r,b],filled){
  const bins=[[0,0],[0,0]]
  for(let y=n;y<=b;y++)for(let x=l;x<=r;x++){
    const radius=Math.hypot((2*x-l-r)/(r-l),(2*y-n-b)/(b-n))
    if(radius>1||radius>.65&&radius<.85)continue
    const bin=bins[Number(radius>.65)]
    bin[0]+=Number(filled(x,y))
    bin[1]++
  }
  return bins.map(([hit,count])=>Math.round(100*hit/count))
}
function edges([l,n,r,b],x=0,y=0){
  return [x-l,r-x,y-n,b-y,r-l,b-n].map(v=>v/20)
}
console.log('West eave',fmt(pixel(...east(-36.037,3.368))))
const bearing=([x,z])=>Math.atan2(x-307.9,-236.24-z)*180/Math.PI
console.log('From C, degrees E of N to A, B and cafe',fmt([bearing([302.01,-240.02]),bearing([305.85,-240.34]),bearing(front(14.8,3))]))
for(const [id,x,z,box] of records){
  const matches=[...woods.grid.around(x,z,1)].filter(t=>Math.hypot(t.x-x,t.z-z)<.01)
  assert.equal(matches.length,1,id)
  const [t]=matches,mesh=project(t)
  const photo=edges(box,...pixel(x,z)),game=edges(mesh.box)
  console.log(id,'lat lon',43.47-z/111110,-80.542+x/80920,'px',fmt(pixel(x,z)),'h/type/variant',t.h,t.type,t.variant)
  console.log('W E N S width depth | photo',fmt(photo),'mesh',fmt(game),'delta',fmt(game.map((v,i)=>v-photo[i])),'mesh core/rim %',coverage(mesh.box,mesh.filled))
}

if(process.argv[2]){
  for(const layer of [8,42,43,44]){
    const {at}=await raster(join(process.argv[2],layer+'.png'),1000)
    const green=(x,y)=>2*at(x,y,1)-at(x,y,0)-at(x,y,2)>=8
    console.log(layer,'green core/rim %',records.map(([id,,,box])=>[id,...coverage(box,green)]))
    if(layer!==43)continue
    const luma=(x,y)=>.2126*at(x,y,0)+.7152*at(x,y,1)+.0722*at(x,y,2)
    console.log('lane px',fmt(pixel(293,-246)),fmt(pixel(302,-234)))
    for(const offset of [-1,0,1]){
      const values=Array.from({length:150},(_,i)=>{
        const d=(i+.5)/10
        return luma(...pixel(293+.6*d+.8*offset,-246+.8*d-.6*offset))
      })
      for(const threshold of [100,120,140]){
        const edges=values.flatMap((y,i)=>i===0||(y<threshold)!==(values[i-1]<threshold)?[i/10,y<threshold?'dark':'light']:[])
        console.log('offset',offset,'Y <',threshold,'metres',values.filter(y=>y<threshold).length/10,edges.join(' '))
      }
    }
  }
}

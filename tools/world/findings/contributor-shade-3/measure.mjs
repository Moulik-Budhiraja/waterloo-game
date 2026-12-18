// Run from repo root. Optional argument is the layer 43 PNG linked in README.
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import proj4 from 'proj4'
import {MeshLambertMaterial} from 'three'
import {Woods} from '../../../../src/trees.ts'
import {plan,data} from '../../../../tests/world.mjs'

const projection=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const woods=new Woods(plan,{textures:{canopy:null},material:()=>new MeshLambertMaterial()})
const records=[
  // asset, park E/N, hand bounds left/right/top/bottom on summer crop
  [10303638,538160.382825,4812883.861029,[410,567,143,345]],
  [10303751,538160.501225,4812867.239029,[428,566,433,599]],
  [10303692,538179.558625,4812878.296029,[706,861,274,433]]
]
async function raster(file){
  const img=await loadImage(file),{width:w,height:h}=img
  const ctx=createCanvas(w,h).getContext('2d')
  ctx.drawImage(img,0,0)
  return {w,h,rgba:ctx.getImageData(0,0,w,h).data}
}
const atlas=await raster('public/assets/canopy.webp')

// Project each planar leaf card to x,z on a 5 cm grid and union texels
// passing alphaTest. Static near mesh, nearest texture sample, no wind or mip.
function footprint(t){
  const {position:p,uv}=woods.layers[0][2*t.type+t.variant].crown.geometry.attributes
  const c=Math.cos(t.turn),s=Math.sin(t.turn),cells=new Set(),N=800
  const point=i=>[20*(c*p.getX(i)*t.sx+s*p.getZ(i)*t.sz),20*(-s*p.getX(i)*t.sx+c*p.getZ(i)*t.sz)]
  for(let i=0;i<p.count;i+=4){
    const [x,z]=point(i),[x1,z1]=point(i+1),[x2,z2]=point(i+3)
    const a=x1-x,b=z1-z,d=x2-x,e=z2-z,det=a*e-b*d
    if(Math.abs(det)<1e-7)continue
    const xmin=Math.floor(Math.min(x,x1,x2,x+a+d)),xmax=Math.ceil(Math.max(x,x1,x2,x+a+d))
    const zmin=Math.floor(Math.min(z,z1,z2,z+b+e)),zmax=Math.ceil(Math.max(z,z1,z2,z+b+e))
    for(let k=zmin;k<=zmax;k++)for(let j=xmin;j<=xmax;j++){
      const u=((j-x)*e-(k-z)*d)/det,v=((k-z)*a-(j-x)*b)/det
      if(u<0||v<0||u>1||v>1)continue
      const col=Math.floor((uv.getX(i)+(uv.getX(i+1)-uv.getX(i))*u)*atlas.w)
      const row=Math.floor((1-uv.getY(i)-(uv.getY(i+3)-uv.getY(i))*v)*atlas.h)
      if(atlas.rgba[4*(row*atlas.w+col)+3]>=255*.43)cells.add((k+400)*N+j+400)
    }
  }
  let west=0,east=0,north=0,south=0
  for(const key of cells){
    const x=key%N-400,z=Math.floor(key/N)-400
    west=Math.max(west,-x);east=Math.max(east,x);north=Math.max(north,-z);south=Math.max(south,z)
  }
  return [west,east,north,south].map(n=>n/20)
}

for(const [asset,E,N,[l,r,top,bottom]] of records){
  const [lon,lat]=projection.inverse([E,N]),x=(lon+80.542)*80920,z=(43.47-lat)*111110
  const match=t=>Math.hypot(t.x-x,t.z-z)<.02
  assert.equal(data.trees.filter(([x,z])=>match({x,z})).length,1)
  const [t]=[...woods.grid.around(x,z,1)].filter(match)
  assert.ok(t)
  const X=(E-538126)/.07,Y=(4812904-N)*771/54
  const photo=[(X-l)*.07,(r-X)*.07,(Y-top)*54/771,(bottom-Y)*54/771]
  const game=footprint(t)
  const fmt=v=>v.map(d=>d.toFixed(2)).join(' ')
  console.log(asset,lat.toFixed(7),lon.toFixed(7),t.x,t.z,t.h,t.type,t.variant,'W E N S | image',fmt(photo),'| mesh',fmt(game),'| delta',fmt(game.map((d,i)=>d-photo[i])))
}

if(process.argv[2]){
  const {w,h,rgba}=await raster(process.argv[2])
  assert.deepEqual([w,h],[1200,771])
  for(const [id,,,[l,r,t,b]] of records){
    const bins=[[0,0],[0,0]]
    for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
      const q=Math.hypot((2*x-l-r)/(r-l),(2*y-t-b)/(b-t))
      if(q>1||q>.65&&q<.85)continue
      const i=(y*w+x)*4,bin=bins[Number(q>.65)]
      if(rgba[i+1]-rgba[i]>=5&&rgba[i+1]-rgba[i+2]>=9)bin[0]++
      bin[1]++
    }
    console.log(id,'green core/rim %',bins.map(([green,n])=>Math.round(100*green/n)))
  }
  function light(x,z){
    const [E,N]=projection.forward([-80.542+x/80920,43.47-z/111110])
    assert.ok(E>=538126&&E<538210&&N>4812850&&N<=4812904)
    const i=4*(Math.floor((4812904-N)*h/54)*w+Math.floor((E-538126)*w/84))
    return .2126*rgba[i]+.7152*rgba[i+1]+.0722*rgba[i+2]
  }
  for(const [x,z,dx,dz,steps] of [[1105.04,249.89,20.23,-14.77,249],[1147.64,225.92,18.46,-2.97,160]]){
    const k=.1/Math.hypot(dx,dz)
    const values=Array.from({length:steps},(_,i)=>light(x+(i+.5)*k*dx,z+(i+.5)*k*dz))
    const quantile=f=>Math.round([...values].sort((a,b)=>a-b)[Math.floor(steps*f)])
    console.log(x,'Y10/50/90',...[.1,.5,.9].map(quantile))
    for(const limit of [100,120,140]){
      const flips=values.flatMap((v,i)=>i===0||(v<limit)!==(values[i-1]<limit)?[i/10,v<limit?'dark':'light']:[])
      console.log('Y <',limit,values.filter(v=>v<limit).length/10,'m',flips.join(' '))
    }
  }
}

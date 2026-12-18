// Static alpha projection adapted from contributor-shade-3/measure.mjs.
// Run from repo root. Optional argument is a detail PNG as specified in README.
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import proj4 from 'proj4'
import {MeshLambertMaterial} from 'three'
import {Woods} from '../../../../src/trees.ts'
import {plan,ground} from '../../../../tests/world.mjs'

const projection=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const woods=new Woods(plan,{textures:{canopy:null},material:()=>new MeshLambertMaterial()})
// Name, game x,z and summer photo envelope (left, right, top, bottom).
const records=[
  ['spruce',-17.78,-375.07,[89,343,317,558]],
  ['apple',-6.93,-374.85,[411,697,265,555]],
  ['pine',-1.72,-381.34,[560,804,139,319]]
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
  return {width:(west+east)/20,depth:(north+south)/20,fill:Math.round(100*cells.size/((west+east+1)*(north+south+1)))}
}

const round=n=>+n.toFixed(2)
const image=process.argv[2]?await raster(process.argv[2]):null
if(image)assert.deepEqual([image.w,image.h],[900,630])
for(const [name,x,z,[l,r,t,b]] of records){
  const [tree]=[...woods.grid.around(x,z,1)].filter(q=>Math.hypot(q.x-x,q.z-z)<.01)
  assert.ok(tree,name)
  const E=537018+(l+r)/60,N=4813499-(t+b)/60
  const [lon,lat]=projection.inverse([E,N])
  const dx=(lon+80.542)*80920-x,dz=(43.47-lat)*111110-z
  assert.ok(Math.hypot(dx,dz)<2.5,name+' registration')
  console.log(name,{x,z,y:round(tree.y),h:tree.h,type:tree.type,variant:tree.variant,
    E:round(E),N:round(N),lat:+lat.toFixed(7),lon:+lon.toFixed(7),dx:round(dx),dz:round(dz),
    photo:[round((r-l)/30),round((b-t)/30)],mesh:footprint(tree)})
  if(!image)continue
  const bins=[[],[]],a=image.rgba
  for(let v=t;v<b;v++)for(let u=l;u<r;u++){
    const q=Math.hypot((2*u-l-r)/(r-l),(2*v-t-b)/(b-t))
    if(q>1||(q>.65&&q<.85))continue
    const bin=bins[Number(q>.65)],i=4*(900*v+u)
    bin.push(a[i+1]-Math.max(a[i],a[i+2]))
  }
  console.log('median G-max(R,B), core/rim',bins.map(v=>v.sort((a,b)=>a-b)[Math.floor(v.length/2)]))
}
const path=Array.from({length:101},(_,i)=>[-14.65+.0798*i,-368.59-.1484*i])
const ys=path.map(p=>ground.at(...p)),length=Math.hypot(7.98,14.84)
console.log('length, Y start/end, net grade %',round(length),round(ys[0]),round(ys.at(-1)),round((ys.at(-1)-ys[0])*100/length))
assert.ok(path.every(p=>ground.surface(...p)===5))

// Short pavement-only axis below the curbside boxes, common to three flights.
if(image){
  const a=image.rgba,dist=Math.hypot(160,290)/30
  const values=Array.from({length:110},(_,j)=>{
    const f=(j+.5)/110,u=Math.round(280+160*f),v=Math.round(590-290*f)
    let y=0
    for(let d=-3;d<=3;d++){
      const i=4*(900*v+u+d)
      y+=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2]
    }
    return y/7
  })
  for(const k of [110,130,150]){
    console.log('Y <',k,round(dist*values.filter(y=>y<k).length/110),'of',round(dist),
      values.flatMap((v,i)=>!i||(v<k)!==(values[i-1]<k)?[round(i*dist/110),v<k?'dark':'bright']:[]))
  }
}

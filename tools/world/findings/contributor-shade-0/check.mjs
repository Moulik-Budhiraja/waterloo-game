// From repo root, Node 24. Optional argument is a local copy of the layer 43 JPEG.
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import proj4 from 'proj4'
import * as T from 'three'
import {plan} from '../../../../tests/world.mjs'
import {Woods} from '../../../../src/trees.ts'
import {inRing} from '../../../../src/geo.ts'
import {waterlooSun} from '../../../../src/weather.ts'
import {youngTrees} from '../../../arts-quad.mjs'

const base='https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export'
const url=i=>base+'?bbox=537040,4813010,537140,4813110&bboxSR=26917&imageSR=26917&size=1600,1600&format=jpg&layers=show:'+i+'&f=image'
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const fmt=x=>+x.toFixed(2)
const point=([u,v])=>{
  const en=[537040+u/16,4813110-v/16], [lon,lat]=utm.inverse(en)
  return {en,world:[(lon+80.542)*80920,(43.47-lat)*111110]}
}
// Spring stem proxies and manually traced summer crown boxes (W,N,E,S).
const marks=[[[313,1044],[298,1029,338,1068]],[[324,1124],[307,1107,346,1148]],[[335,1208],[320,1191,361,1230]]]
const pixels=async path=>{
  const im=await loadImage(path),ctx=createCanvas(im.width,im.height).getContext('2d')
  ctx.drawImage(im,0,0)
  return ctx.getImageData(0,0,im.width,im.height)
}
console.log(url(43))
if(process.argv[2]){
  const {width,height,data}=await pixels(process.argv[2])
  assert.equal(width,1600)
  assert.equal(height,1600)
  for(const threshold of [120,135,150]){
    const bands=[]
    for(const [a,b] of [[1020,1090],[1090,1180],[1180,1260]]){
      const dark=[],lit=[]
      for(let v=a;v<b;v++){
        const u=Math.round(264+.155*(v-1055))
        let sum=0
        for(let x=u-2;x<=u+2;x++){
          const i=4*(v*width+x)
          sum+=data[i]+data[i+1]+data[i+2]
        }
        const group=sum/15<threshold?dark:lit
        group.push([v,sum/15])
      }
      const mean=arr=>arr.reduce((s,p)=>s+p[1],0)/arr.length
      bands.push([dark[0][0],dark.at(-1)[0],dark.length,fmt(mean(dark)/mean(lit))])
      assert.ok(dark.length>=24&&dark.length<=40)
    }
    console.log('City threshold, first/last row, count, dark/lit',threshold,bands)
  }
}

// Use the actual deterministic variant and rotation, and test alpha through both
// sides of the near cards at rest. No GPU filtering, vertex wind or wood here.
const tex=await pixels(fileURLToPath(new URL('../../../../public/assets/canopy.webp',import.meta.url)))
const woods=new Woods(plan,{textures:{canopy:null},air:{},material:()=>new T.MeshBasicMaterial()})
const ray=new T.Raycaster()
const trees=youngTrees().slice(0,3).map(([x,z],i)=>{
  const t=woods.grid.around(x,z,2).find(e=>e.x===x&&e.z===z)
  assert.ok(t)
  const {en,world}=point(marks[i][0]), [w,n,e,s]=marks[i][1]
  const dx=marks[i][0][0]-375,dy=marks[i][0][1]-1025,k=22.739/(47**2+345**2)
  console.log('path frame u,v',[(dx*345-dy*47)*k,(dx*47+dy*345)*k].map(fmt))
  console.log('W'+(i+1),'UTM',en.map(fmt),'raw world',world.map(fmt),'game',[x,z,t.h],
    'summer box m',[(e-w)/16,(s-n)/16].map(fmt))
  const {geometry,material}=woods.layers[0][2*t.type+t.variant].crown
  const m=new T.Mesh(geometry,material)
  m.position.set(x,t.y-.065,z)
  m.rotation.y=t.turn
  m.scale.set(t.sx,t.h*.1,t.sz)
  m.updateMatrixWorld()
  return m
})
function hit(x,y,z,dir){
  ray.set(new T.Vector3(x,y,z),dir)
  return ray.intersectObjects(trees,false).some(({uv})=>{
    const u=Math.floor(uv.x*tex.width),v=Math.floor((1-uv.y)*tex.height)
    return tex.data[4*(v*tex.width+u)+3]>=.43*255
  })
}
const down=new T.Vector3(0,-1,0)
let last
for(const {position:{x,z}} of trees){
  const xs=[],zs=[]
  for(let u=-34;u<=34;u++)for(let v=-34;v<=34;v++){
    if(hit(x+u/20,16,z+v/20,down)){xs.push(u);zs.push(v)}
  }
  const span=a=>(1+Math.max(...a)-Math.min(...a))/20
  const w=span(xs),d=span(zs),fill=xs.length/400/w/d
  assert.ok(w>1&&w<3.5&&fill>.25)
  const north=z+(Math.min(...zs)-.5)/20
  console.log('model alpha projection W×D, box fill, gap to previous (m)',w,d,fmt(fill),last?fmt(north-last):'-')
  last=north+d
}
const blocks=plan.data.blocks.filter(b=>b.p.some(([x,z])=>Math.hypot(x-15,z-72)<100))
for(const minute of [585,810]){
  const {east,up,south}=waterlooSun(Date.parse('2025-07-15T16:00Z'),minute)
  const dir=new T.Vector3(east,up,south)
  for(const [label,x,z] of [['west',9.2,64.5],['paint',17.177,65.693]]){
    const runs=[],building=[],padded=[],names=new Set()
    let count=0
    for(let i=0;i<=305;i++){
      const X=x+.05*i*Math.sin(.16012), Z=z+.05*i*Math.cos(.16012)
      const Y=plan.terrain.at(X,Z)+.02
      // Conservative roof allowance, sample each building volume to its top.
      for(const b of blocks){
        for(let l=0;l*up+Y<=b.base+b.h+1;l+=.2){
          if(inRing(X+l*east,Z+l*south,b.p)){
            names.add(b.name)
            if(l*up+Y<=b.base+b.h)building.push(i)
            padded.push(i)
            break
          }
        }
      }
      if(hit(X,Y,Z,dir)){
        count++
        if(!runs.length||i-runs.at(-1)[1]>3)runs.push([i,i])
        else runs.at(-1)[1]=i
      }
    }
    console.log(label,minute,'building names, nominal and +1m [first,last,count]',[...names],
      [building,padded].map(a=>a.length?[a[0]/20,a.at(-1)/20,a.length]:[]))
    if(label==='west'||minute===810)assert.equal(padded.length,0)
    else assert.ok(names.has('Tatham Centre')&&building.length>0)
    console.log(label,minute,'W1–3 ground hits /306',count,'clusters (m)',runs.map(r=>r.map(v=>v/20)))
    if(label==='west'&&minute===585)assert.ok(count>60&&runs.length===3)
    else assert.equal(count,0)
  }
}

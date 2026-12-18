import test from 'node:test'
import assert from 'node:assert/strict'
import {copyFileSync,mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {ground,phys,plan} from './world.mjs'

test('Columbia Lake junction has four paved flares bounded by lawn',()=>{
  for(const [x,z] of [[-969.75,-743.75],[-964.25,-742.25],[-965.75,-736.25],[-972.25,-738.75]])
    assert.equal(ground.surface(x,z),5,[x,z].join(','))
  for(const [x,z] of [[-970.75,-745.75],[-961.75,-742.75],[-965.25,-734.25],[-974.75,-737.25]])
    assert.equal(ground.surface(x,z),1,[x,z].join(','))
})

function traverse(a,b,n){
  let [x,z]=a,max=0
  for(let i=1;i<n;i++){
    const [u,v]=a.map((value,j)=>value+(b[j]-value)*i/(n-1))
    const y=plan.floor(x,z)
    const [r,s]=phys.move(x,z,y,u-x,v-z)
    assert.ok(Math.hypot(r-u,s-v)<.005&&!phys.wet(r,s)&&!phys.blocked(r,y+.14,s),[u,v].join(','))
    assert.equal(ground.surface(r,s),5,[r,s].join(','))
    max=Math.max(max,Math.abs(plan.floor(r,s)-y))
    x=r;z=s
  }
  return Math.ceil(max*1000)
}

test('Laurel Trail approach and both cross paths stay open in both directions',t=>{
  const a=[-943.72,-730.833],b=[-967.689,-739.534]
  const steps=[traverse(a,b,103),traverse(b,a,103)]
  t.diagnostic('103 samples per direction, maximum step in mm '+steps.join(', '))
  assert.ok(Math.max(...steps)<=4)
  const junction=[-967.87,-739.6]
  for(const path of [[a,junction,[-986.73,-746.61],[-1009.39,-754.64]],
    [[-956.81,-763.63],[-965.23,-744.77],junction,[-973.27,-729],[-979.18,-722.56],[-988.58,-716.16]]]){
    let max=0
    for(let i=1;i<path.length;i++){
      const from=path[i-1],to=path[i],n=1+Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/.25)
      max=Math.max(max,traverse(from,to,n),traverse(to,from,n))
    }
    t.diagnostic('Through junction both ways, maximum step in mm '+max)
    assert.ok(max<=100)
  }
})

const tile=new URL('../public/assets/land/-4_-3.png',import.meta.url)
const loadMask=url=>loadImage(readFileSync(url))

test('Laurel mask loads from a directory containing spaces, % and #',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'deployment check % #'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const copy=pathToFileURL(join(dir,'-4_-3.png'))
  copyFileSync(tile,copy)
  const image=await loadMask(copy)
  assert.deepEqual([image.width,image.height],[1540,1540])
})

test('Southwest flare rejoins the bike path without paving the northwest lawn',async t=>{
  const g=createCanvas(1540,1540).getContext('2d')
  g.drawImage(await loadMask(tile),0,0)
  const mask=g.getImageData(0,0,1540,1540).data
  const paved=(x,z)=>mask[4*(Math.floor((x+1024)*6+2)+1540*Math.floor((z+768)*6+2))]>127
  // Perpendicular to the first mapped segment, from the centre of the junction.
  const length=Math.hypot(5.4,10.6),u=-5.4/length,v=10.6/length
  const widths=[],encroachments=[]
  for(let i=0;i<=40;i++){
    const d=7.5+i/10
    let count=0
    for(let j=-300;j<=300;j++)
      if(paved(-967.87+d*u+j/100*v,-739.6+d*v-j/100*u))count++
    widths.push(count/100)
    if(paved(-967.87+d*u-1.8*v,-739.6+d*v+1.8*u))encroachments.push(d)
  }
  const median=widths.sort((a,b)=>a-b)[20]
  t.diagnostic('41 sections (m) min/median/max '+[widths[0],median,widths.at(-1)].join('/'))
  assert.equal(ground.surface(-974.75,-730.25),1)
  assert.equal(paved(-974.75,-730.25),false)
  assert.deepEqual(encroachments,[])
  assert.ok(Math.abs(median-3.3)<=.1)
  assert.ok(widths.every(w=>w>=3 && w<=3.6))
})

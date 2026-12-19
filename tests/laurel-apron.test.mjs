import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {loadMask,checkMaskCopy} from './terrain-mask.mjs'
import {ground,phys,plan} from './world.mjs'

test('Columbia Lake junction has four paved flares bounded by lawn',()=>{
  for(const [x,z] of [[-969.75,-743.75],[-964.25,-742.25],[-965.75,-736.25],[-972.25,-738.75]])
    assert.equal(ground.surface(x,z),5,[x,z].join(','))
  for(const [x,z] of [[-970.75,-745.75],[-961.75,-742.75],[-965.25,-734.25],[-974.75,-737.25]])
    assert.equal(ground.surface(x,z),1,[x,z].join(','))
})

function traverse(a,b,n,materials=[5]){
  let [x,z]=a,max=0
  for(let i=1;i<n;i++){
    const [u,v]=a.map((value,j)=>value+(b[j]-value)*i/(n-1))
    const y=plan.floor(x,z)
    const [r,s]=phys.move(x,z,y,u-x,v-z)
    assert.ok(Math.hypot(r-u,s-v)<.005&&!phys.wet(r,s)&&!phys.blocked(r,y+.14,s),[u,v].join(','))
    assert.ok(materials.includes(ground.surface(r,s)),[r,s].join(','))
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

test('Laurel mask loads from a directory containing spaces, % and #',t=>checkMaskCopy(t,tile))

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

test('North flare matches the spring 2026 T and the south track stays grass',async()=>{
  const g=createCanvas(1540,1540).getContext('2d')
  g.drawImage(await loadMask(new URL('../public/assets/land/-5_-3.png',import.meta.url)),0,0)
  const mask=g.getImageData(0,0,1540,1540).data
  const paved=(x,z)=>mask[4*(Math.floor((x+1280)*6+2)+1540*Math.floor((z+768)*6+2))]>127
  for(const [x,z] of [[-1060.59,-640],[-1064.45,-629.94],[-1069.72,-615.07],[-1072.24,-610.12]]){
    assert.equal(paved(x,z),false)
    assert.equal(ground.surface(x,z),1)
  }
  for(const [north,width] of [[3,11.2],[4,9],[5,6.4]]){
    const row=-643.43-north
    let count=0
    for(let i=-120;i<=120;i++)if(paved(-1058.34+i/10,row))count++
    assert.ok(Math.abs(count/10-width)<.8,`${north} m north, ${count/10} m wide`)
  }
  for(const x of [-1063.25,-1061.75,-1058.25,-1056.25])assert.equal(ground.surface(x,-647.25),5)
  for(const end of [[-1074,-643.65],[-1040.2,-640.83],[-1054.89,-652.6]]){
    const fork=[-1058.34,-643.43]
    const materials=end[1]< -650?[2,5]:[2]
    traverse(end,fork,90,materials)
    traverse(fork,end,90,materials)
  }
})

test('Laurel yellow lines stop before the crossing and stay on asphalt through the bends',async()=>{
  const {laurelLines}=await import('../src/streets.ts')
  assert.equal(laurelLines.length,2)
  for(const [i,{kind,w,p}] of laurelLines.entries()){
    assert.equal(kind,'yellow')
    assert.equal(w,.12)
    const [x,z]=p[0]
    assert.ok(Math.hypot(x+967.87,z+739.6)>5&&Math.hypot(x+967.87,z+739.6)<6)
    const [u,v]=p.at(-1)
    assert.ok(i===0?u> -931&&v< -725:Math.hypot(u+1060.18,v+646.05)<.5)
    for(let j=1;j<p.length;j++){
      const [a,b]=p[j-1],[c,d]=p[j],n=Math.ceil(Math.hypot(c-a,d-b)*5)
      for(let k=0;k<=n;k++){
        const x=a+(c-a)*k/n,z=b+(d-b)*k/n
        assert.equal(ground.surface(x,z),5,[x,z].join(','))
      }
    }
  }
})

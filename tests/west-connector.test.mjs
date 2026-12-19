import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {ground,phys,plan} from './world.mjs'
import {distSq} from '../src/geo.ts'
import {connectorBend,westTie,connectorStripe,connectorPavement} from '../src/west-connector.ts'

test('West Connector asphalt follows both shoulders through the Clair Lake bend',()=>{
  for(const [i,[x,z]] of connectorBend.entries()){
    const [a,b]=connectorBend[Math.max(0,i-1)], [u,v]=connectorBend[Math.min(i+1,connectorBend.length-1)]
    const d=Math.hypot(u-a,v-b)
    const end=Math.min(i,connectorBend.length-1-i)
    if(end<2)continue
    const shoulder=end<5?.75:1.15
    for(const t of [-shoulder,0,shoulder]){
      assert.equal(ground.surface(x-t*(v-b)/d,z+t*(u-a)/d),5,[x,z,t].join(','))
    }
  }
  assert.equal(ground.surface(-1006,764),1)
  assert.equal(ground.surface(-996.8,767.9),1)
})

function walk(a,b,n){
  let [x,z]=a,max=0
  for(let i=1;i<n;i++){
    const [u,v]=a.map((k,j)=>k+(b[j]-k)*i/(n-1))
    const y=plan.floor(x,z)
    const [r,s]=phys.move(x,z,y,u-x,v-z)
    assert.ok(Math.hypot(r-u,s-v)<.005&&!phys.wet(r,s)&&!phys.blocked(r,y+.14,s),[u,v].join(','))
    max=Math.max(max,Math.abs(plan.floor(r,s)-y))
    x=r;z=s
  }
  return Math.ceil(max*1000)
}

test('Craigleith approach and West Connector are open both ways',t=>{
  const a=[-983.72,740.702],b=[-997.861,765.734]
  const steps=[walk(a,b,116),walk(b,a,116)]
  t.diagnostic('116 points each way, maximum step in mm '+steps.join(', '))
  assert.ok(Math.max(...steps)<=13)
  const path=[[-1019,753.48],...connectorBend,[-975,754.01]]
  let max=0
  for(let i=1;i<path.length;i++){
    const start=path[i-1],end=path[i]
    const n=1+Math.ceil(Math.hypot(end[0]-start[0],end[1]-start[1])/.25)
    max=Math.max(max,walk(start,end,n),walk(end,start,n))
  }
  t.diagnostic('through bend and both joins, maximum step in mm '+max)
  assert.ok(max<=100)
})

// Waterloo spring 2026 layer 44, 1100 px square, NW (535996.724,4812395.728)
// EPSG:26917, 10 cm pixels. Pixel centres transformed via UTM 17N to game
// metres. Fixed survey stations, independent of the rounded path vertices.
const stripeDistance=([x,z])=>Math.sqrt(Math.min(...connectorBend.slice(1).map(
  (p,i)=>distSq(x,z,connectorBend[i],p))))

test('Craigleith stripe stays on the west approach and apex',t=>{
  const errors=[[-1017.15,753.17],[-1013.76,755.69],[-1010.28,758.31],
    [-1005.79,761.74],[-997.81,765.88]].map(stripeDistance)
  t.diagnostic('stripe offsets (m) at columns 356,390,425,470,550: '+errors.map(d=>d.toFixed(3)))
  assert.ok(errors.every(d=>d<.22))
})

test('west join follows the 36.7 degree aerial tangent',t=>{
  const angles=connectorBend.slice(1).flatMap(([x,z],i)=>{
    const [u,v]=connectorBend[i]
    return u< -1006 ? [Math.atan2(z-v,x-u)*180/Math.PI] : []
  })
  t.diagnostic('west bearings '+Math.min(...angles).toFixed(1)+' to '+Math.max(...angles).toFixed(1))
  assert.ok(angles.length&&angles.every(a=>a>=32&&a<=41))
})

test('both asphalt edges bracket the aerial stripe, including the house walk',()=>{
  // Normal sections at columns 356 and 425 span about 32–35 pixels.
  // Allow for half-metre cover quantisation and shadow at the verges.
  for(const [x,z] of [[-1017.15,753.17],[-1010.28,758.31]]){
    for(const side of [-1,1]){
      const sample=d=>ground.surface(x-.6*d*side,z+.8*d*side)
      assert.equal(sample(1.15),5)
      assert.equal(sample(2.1),1)
    }
  }
  for(const [x,z] of [[-1013.77,755.89],[-1014.37,756.71]])assert.equal(ground.surface(x,z),5)
})

test('Craigleith approach meets the bend without a new corner',()=>{
  const path=[...connectorPavement.slice(0,2),...westTie,...connectorBend.slice(1,3)]
  let last=34
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i]
    const angle=Math.atan2(v-z,u-x)*180/Math.PI
    assert.ok(Math.abs(angle-last)<5&&angle>22)
    last=angle
  }
  for(const [x,z] of [[-1023,754.7],[-1022,753.4],[-1021.4,752.6],[-1020.8,751.8],[-1020.2,751.2]])
    assert.notEqual(ground.surface(x,z),1)
  assert.equal(ground.surface(-973,752.25),5)
})

test('rendered asphalt reaches both independently picked spring 2026 verges',async()=>{
  const g=createCanvas(1540,1540).getContext('2d')
  g.drawImage(await loadImage('public/assets/land/-4_2.png'),0,0)
  // Edge pairs (346,439)/(366,411) and (415,489)/(435,463).
  // Probe across the observed normal, allowing two 1/6 m texels for
  // shadow, rasterisation and the difference between paint and midline.
  for(const [x,z] of [[-1017.15,753.17],[-1010.28,758.31]]){
    for(const sign of [-1,1]){
      const asphalt=d=>{
        const i=2+Math.floor((x+1024-.6*d*sign)*6)
        const j=2+Math.floor((z-512+.8*d*sign)*6)
        const [r,,b]=g.getImageData(i,j,1,1).data
        return r>190&&b<100
      }
      assert.ok(asphalt(1.32)&&!asphalt(1.98),[x,z,sign].join(','))
    }
  }
})

// Layer 44, NW (535986.724,4812415.728), 10 cm pixels. Separately
// sampled paint centres, unit normals and signed verge distances (metres).
const sections=[
  // (380,574) between (388,561) and (373,585)
  [-1024.73,748.03,-.53,.848,-1.5,1.3],
  // (400,587) between (408,574) and (393,598)
  [-1022.73,749.34,-.55,.835,-1.5,1.3],
  // (900,614) between (892,603) and (909,626)
  [-972.73,752.31,.59,.807,-1.35,1.5],
  // (1000,541) between (991,529) and (1009,553)
  [-962.69,745.06,.59,.807,-1.5,1.5],
  // North of the lake, (1600,247) between rows 232 and 261
  [-902.51,715.97,0,1,-1.5,1.4]
]

test('Clair Lake approaches match independent paint and shoulder picks',async t=>{
  const tiles=new Map()
  for(const i of [-5,-4]){
    const g=createCanvas(1540,1540).getContext('2d')
    g.drawImage(await loadImage('public/assets/land/'+i+'_2.png'),0,0)
    tiles.set(i,g)
  }
  for(const [x,z,nx,nz,left,right] of sections){
    const sample=d=>[x+d*nx,z+d*nz]
    const paved=d=>{
      const [u,v]=sample(d),i=Math.floor(u/256)
      const [r,,b]=tiles.get(i).getImageData(2+Math.floor((u-i*256)*6),2+Math.floor((v-512)*6),1,1).data
      return r>190&&b<100
    }
    assert.equal(ground.surface(x,z),5,'asphalt at '+x)
    const offset=Math.sqrt(Math.min(...connectorStripe.slice(1).map((p,i)=>distSq(x,z,connectorStripe[i],p))))
    assert.ok(offset<.2,'paint at '+x)
    const edges=[left,right].map(edge=>{
      const s=Math.sign(edge)
      assert.equal(ground.surface(...sample(s*1)),5)
      // The southern verge at the lake is woodland, not lawn.
      assert.equal(ground.surface(...sample(s*2)),x===-902.51&&s>0?2:1)
      let d=0
      while(d<2.2&&paved(s*d))d+=.01
      assert.ok(Math.abs(s*d-edge)<.33,[x,edge,s*d].join(','))
      return (s*d).toFixed(2)
    })
    t.diagnostic([x,offset.toFixed(3),...edges].join(' '))
  }
})

test('Craigleith sidewalk to lake fork is walkable both ways with unpainted branches',t=>{
  let max=0
  for(let i=1;i<connectorPavement.length;i++){
    const a=connectorPavement[i-1],b=connectorPavement[i]
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.2)
    max=Math.max(max,walk(a,b,n+1),walk(b,a,n+1))
    for(let j=0;j<n;j++){
      const [x,z]=a.map((v,k)=>v+(b[k]-v)*j/n)
      if(x> -1032)assert.equal(ground.surface(x,z),5,[x,z].join(','))
    }
  }
  t.diagnostic('maximum trail step in mm '+max)
  assert.ok(max<100)
  for(const [a,b,material] of [
    [[-992.16,765.25],[-995.45,775.28],3],
    [[-836.94,762.3],[-833.45,758.1],5],
    [[-836.94,762.3],[-833.6,775.06],5],
    [[-1033.81,743.41],[-1033.17,742.32],3]
  ]){
    walk(a,b,80)
    walk(b,a,80)
    assert.equal(ground.surface(...b),material)
    assert.ok(connectorStripe.slice(1).every((p,i)=>distSq(...b,connectorStripe[i],p)>16))
  }
})

test('the full yellow line has continuous rendered asphalt beneath it',async()=>{
  const pixels=new Map()
  for(const i of [-5,-4]){
    const g=createCanvas(1540,1540).getContext('2d')
    g.drawImage(await loadImage('public/assets/land/'+i+'_2.png'),0,0)
    pixels.set(i,g.getImageData(0,0,1540,1540).data)
  }
  for(let j=1;j<connectorStripe.length;j++){
    const [x,z]=connectorStripe[j-1],[u,v]=connectorStripe[j]
    const length=Math.hypot(u-x,v-z)
    for(let d=0;d<length;d+=.1){
      const a=x+(u-x)*d/length,b=z+(v-z)*d/length,i=Math.floor(a/256)
      const k=4*(2+Math.floor((a-i*256)*6)+1540*(2+Math.floor((b-512)*6)))
      assert.equal(pixels.get(i)[k],255,[a,b].join(','))
    }
  }
})

test('Craigleith keeps its concrete curb, sidewalk and paved house walk',()=>{
  for(const [distance,material] of [[2,5],[4,3],[5,5],[6,5],[8,3],[10,5]])
    assert.equal(ground.surface(-1040.55+.826*distance,738.84+.562*distance),material)
  // The old approach also stays paved across the shifted entrance.
  for(const [x,z] of [[-1035.13,742.52],[-1032.19,744.52],[-1030.65,745.53]])
    assert.ok([3,5].includes(ground.surface(x,z)))
  // Walk from the north house to the asphalt. The half-metre cell
  // containing (-1011.58,752.90) previously sounded like grass.
  assert.equal(ground.surface(-1011.58,752.90),3)
  for(let i=0;i<=100;i++){
    const m=ground.surface(-1007.72-6.05*i/100,747.62+8.27*i/100)
    assert.ok(m===3||m===5,'house walk sample '+i)
  }
  assert.equal(ground.surface(-1012.75,752.75),1)
})


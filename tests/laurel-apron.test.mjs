import test from 'node:test'
import assert from 'node:assert/strict'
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

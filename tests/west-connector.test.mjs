import test from 'node:test'
import assert from 'node:assert/strict'
import {ground,phys,plan} from './world.mjs'
import {connectorBend} from '../src/west-connector.ts'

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

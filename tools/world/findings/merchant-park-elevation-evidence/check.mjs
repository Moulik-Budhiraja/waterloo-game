// Run from the project root. All experiments are local height functions.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {CENTER,smooth} from '../../../../src/geo.ts'
import {Walker} from '../../../../src/physics.ts'
import {plan,ground,phys} from '../../../../tests/world.mjs'
import data from '../../../../tests/vertical-controls.json' with {type:'json'}
const raw=(x,z)=>ground.raw(x,z),live=(x,z)=>plan.floor(x,z)
const road=(u,v)=>[1010.12+.5145*u+.8575*v,691.43+.8575*u-.5145*v]
const round=x=>+x.toFixed(3)
const controls=[]
for(let i=0;i<data.length;i+=3){
  const x=data[i]/10,z=data[i+1]/10,y=data[i+2]/100
  if(!plan.at(x,z))controls.push([x,z,y])
}
const ring=controls.filter(([x,z])=>Math.floor(Math.hypot(x-CENTER[0],z-CENTER[1])/200)===6)
const anchor=[1005.5,664.2]
assert.equal(ground.surface(...anchor),3)
assert.equal(controls.find(([x,z])=>x===anchor[0]&&z===anchor[1])[2],.06)
// Earlier fix-map-flight-1 sag. Replay with today's unchanged ground and controls.
// Use the actual floor away from the old grade box, where other grades apply.
function historical(inner,outer){
  return (x,z)=>{
    if(x<936||x>1090||z<585||z>792)return live(x,z)
    const dx=x-1010.12,dz=z-691.43,u=.5145*dx+.8575*dz,v=.8575*dx-.5145*dz
    const park=smooth(-4,12,v)*smooth(0,15,-u)*(1-smooth(40,64,-u))
    const boulevard=(1-smooth(8+(inner-8)*park,18+(outer-18)*park,Math.abs(v)))*(1-smooth(75,97,Math.abs(u)))
    const merchant=(1-smooth(8,19,Math.abs(u)))*(1-smooth(60,73,Math.abs(v)))
    const blend=Math.max(boulevard,merchant)
    if(!blend)return raw(x,z)
    const target=-5.93+.041*(Math.hypot(u,10)-10)+.013*v+1.83*smooth(8,68,v)+1.6*smooth(38,74,-v)
    return raw(x,z)+(target-raw(x,z))*blend
  }
}
const streets=plan.data.streets
function segmentFrom(x,z,a,b){
  const path=streets.find(s=>s.type==='foot'&&s.p[0][0]===x&&s.p[0][1]===z&&s.p.at(-1)[0]===a&&s.p.at(-1)[1]===b)
  assert.ok(path)
  return path
}
const loop=segmentFrom(1013.44,677.67,994.49,645.58)
const sidewalk=[segmentFrom(1013.44,677.67,1001.67,657.58),segmentFrom(1001.67,657.58,994.49,645.58)]
function peak(height){
  let max=-1,at,count=0
  return {
    add(p,q,length){
      if(ground.surface(...p)!==3||ground.surface(...q)!==3)return
      const grade=Math.abs(height(...q)-height(...p))/length
      count++
      if(grade>max){max=grade;at=p}
    },
    result(){assert.ok(count>0);return [round(100*max),...at.map(round),count]}
  }
}
function grid(h){
  const across=peak(h)
  for(let u=-63;u<=0;u+=.25)for(let v=0;v<38;v+=.25)across.add(road(u,v),road(u,v+.25),.25)
  return across.result()
}
function path(h,paths){
  const tangent=peak(h),normal=peak(h)
  for(const {p,w} of paths)for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z,L=Math.hypot(dx,dz)
    const loc=(s,t)=>[x+(s*dx+t*dz)/L,z+(s*dz-t*dx)/L]
    const n=Math.ceil(L*4),width=Math.floor(w*2)
    for(let j=0;j<=n;j++){
      const s=j*L/n
      if(j)tangent.add(loc((j-1)*L/n,0),loc(s,0),L/n)
      for(let k=-width;k<width;k++)normal.add(loc(s,k/4),loc(s,(k+1)/4),.25)
    }
  }
  return {tangent:tangent.result(),normal:normal.result()}
}
const base=historical(14,37),tight=historical(8,18)
function review(name,h){
  const misses=ring.filter(([x,z,y])=>Math.abs(h(x,z)-y)>.45).length
  const axis=grid(h),straight=path(h,sidewalk),curve=path(h,[loop])
  const ringPass=misses<.031*ring.length
  // Diagnostic threshold from the 9% loop continuity test, applied across as well.
  const reject=[straight,curve].some(p=>p.normal[0]>=9||p.tangent[0]>=9)
  console.log(name,{anchor:round(h(...anchor)),misses,total:ring.length,ringPass,axis,straight,curve,reject})
  return {misses,axis,ringPass,reject}
}
const first=review('14/37',base),second=review('8/18',tight)
review('6/10',historical(6,10))
const liveResult=review('current',live)
review('raw in box',(x,z)=>x>=936&&x<=1090&&z>=585&&z<=792?raw(x,z):live(x,z))
assert.deepEqual([ring.length,first.misses,second.misses],[1287,40,34])
assert.equal(round(base(...anchor)),-5.071)
assert.equal(first.axis[0],27.381)
assert.deepEqual(second.axis.slice(0,3),[66.419,1001.759,654.172])
assert.ok(second.ringPass&&second.reject)
const lines=readFileSync(new URL('sections.csv',import.meta.url),'utf8').trim().split('\n').slice(1)
const section=new Map()
for(const row of lines){
  const [id,t,x,z,E,N,count,other,fit,check,H]=row.split(',')
  section.set(id+'/'+t,{x:+x,z:+z,h:H===''?null:round(+H-330+.15),count:+count})
}
function sample(id,t){return section.get(id+'/'+t)}
assert.equal(sample('control',0).count,14)
assert.ok(Math.abs(sample('control',0).h-.06)<.02)
assert.ok(sample('control',11.5).h-sample('control',13).h>.6)
assert.ok(sample('bend',-3).h-sample('bend',-2).h>.45)
assert.ok(Math.abs(sample('south',-1).h-sample('south',1).h)<.1)
function compare(label,x,z,h){
  console.log(label,x,z,h,...[raw,base,tight,live].map(fn=>round(fn(x,z))))
}
console.log('sample x z observed raw old narrow current (m)')
for(const id of ['control','bend','south','westEdge','parkEdge','street']){
  const stations={control:[-16,-9,0,11.5,13,15],bend:[-3,-2,0],south:[-2,0,1],
    street:[-25,-5,0,8,17,22,29]}[id]??[-16,-8,0]
  for(const t of stations){
    const {x,z,h}=sample(id,t)
    compare(id+'/'+t,x,z,h)
  }
}
for(const [x,z,y] of controls){
  if(Math.hypot(x-1005.5,z-664.2)<27&&z>643)compare('controlPoint',x,z,y)
}
// Walk the two park routes and both streets in both directions with site collisions.
for(const line of [loop.p,sidewalk[0].p.concat(sidewalk[1].p.slice(1)),
  [[962.37,614.83],[986.69,648.87],[997.44,668.94],[1006.08,684.08],[1010.12,691.43],[1041.05,740.18]],
  [[951.53,723.28],[1005.16,694.42],[1010.12,691.43],[1064.34,660.24],[1079.82,651.36]]]){
  for(const route of [line,line.toReversed()]){
    const p=new Walker(),[x,z]=route[0]
    p.teleport(x,phys.height(x,z),z,0)
    let largest=0
    for(const [a,b] of route.slice(1)){
      for(let i=0;i<6000&&Math.hypot(p.x-a,p.z-b)>.055;i++){
        const h=p.y
        p.tick(1/90,{right:0,forward:1,run:false,jump:false},Math.atan2(p.x-a,p.z-b),phys)
        largest=Math.max(largest,Math.abs(h-p.y))
        assert.ok(p.grounded,'airborne at '+[p.x,p.z])
      }
      p.vx=p.vz=0
      assert.ok(Math.hypot(p.x-a,p.z-b)<.06,'blocked en route to '+[a,b])
    }
    console.log('walk',route[0],route.at(-1),'max mm/tick',round(1000*largest))
  }
}
if(process.argv.includes('--guard')){
  const issues=[]
  if(!liveResult.ringPass)issues.push('ring count exceeds limit')
  if(liveResult.reject)issues.push('at least 9% along or across a concrete walk')
  for(const [x,z,h] of [[1005.5,664.2,.06],[1018.6,656.8,-1.47],[1017.5,672.5,-.66]]){
    assert.ok(controls.some(([a,b,y])=>x===a&&z===b&&h===y))
    if(Math.abs(live(x,z)-h)>.45)issues.push('more than 45 cm off at '+[x,z])
  }
  assert.equal(issues.length,0,issues.join(', '))
}

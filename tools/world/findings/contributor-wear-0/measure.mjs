import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ground,phys,data} from '../../../../tests/world.mjs'
import {artsLamps,plinth} from '../../../../src/arts-quad.ts'
import {porterPoint} from '../../../../src/porter-plan.ts'
import {local} from '../../../../src/geo.ts'
import {pathAt} from '../../../../src/two-row-path.ts'
import {ring,control} from './replay.mjs'

const round=n=>+n.toFixed(4)
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const at=p=>ground.at(...p)
const surface=p=>ground.surface(...p)
const loc=p=>[...p.map(round),round(at(p)),surface(p)]
// GSP full image 3, pixel u right, v down. Match the two light pole feet.
const [a,b]=artsLamps.slice(0,2).map(p=>porterPoint(...p))
const du=1370-2032,dv=2246-1880,den=du**2+dv**2
const c=((b[0]-a[0])*du+(b[1]-a[1])*dv)/den
const s=((b[1]-a[1])*du-(b[0]-a[0])*dv)/den
function project(u,v){
  return [a[0]+c*(u-2032)-s*(v-1880),a[1]+s*(u-2032)+c*(v-1880)]
}
const scale=Math.hypot(c,s),inlet=project(1466,1810),lid=project(1142,842)
const signEnds=[[1448,2134],[1880,1890]].map((p,i)=>{
  const q=porterPoint(...local(plinth.x,plinth.z,plinth.yaw,(2*i-1)*plinth.w/2,0))
  return [project(...p).map(round),q.map(round),round(dist(q,project(...p)))]
})
const nearest=data.streetPlan.posts.filter(p=>p[3]==='drain').sort((a,b)=>dist(inlet,a)-dist(inlet,b))[0]
console.log({scale,inlet:loc(inlet),lid:loc(lid),nearest,offset:round(dist(nearest,inlet))})
console.table(signEnds)
assert.ok(Math.max(...signEnds.map(r=>r[2]))<.4)
assert.ok(dist(inlet,[45,56])<.2&&surface(inlet)===1&&surface(lid)===4)
assert.ok(dist(nearest,inlet)>100&&!phys.wet(...inlet))

function profile(path){
  let length=0
  const legs=path.slice(1).map((b,i)=>{
    const a=path[i],d=dist(a,b),n=Math.ceil(10*d),changes=[]
    length+=d
    for(let j=0;j<=n;j++){
      const p=a.map((v,k)=>v+(b[k]-v)*j/n)
      const kind=pathAt(...p)?'Two Row':String(surface(p))
      if(changes.at(-1)?.[1]!==kind)changes.push([round(d*j/n),kind])
      assert.ok(!phys.wet(...p)&&!phys.blocked(p[0],at(p)+.2,p[1]),JSON.stringify(p))
    }
    return [a,b,round(d),round(at(a)),round(at(b)),round((at(b)-at(a))*100/d),changes]
  })
  console.log(JSON.stringify({length:round(length),legs}))
  return length
}
assert.ok(profile(ring)>90)
assert.ok(profile(control)>22)

// survey.py row order: centre, north, east, south, west, game low, checks.
const rows=JSON.parse(readFileSync(new URL('survey.json',import.meta.url)))
if(process.argv[2])assert.deepEqual(JSON.parse(readFileSync(process.argv[2])),rows)
const C=rows[0],S=rows[3]
const trial=p=>at(p)-.09*Math.max(0,1-dist(p,C)**2/4)**2
const inward=(p,height)=>round(height(p)-height(C))
const drop=p=>inward(p,r=>r[3])
console.table(rows.map(p=>[p[0],p[1],p[2],p[3],round(at(p)),surface(p),drop(p),inward(p,at),inward(p,trial)]))
const matches=f=>rows.slice(1,5).every(p=>inward(p,f)>0&&Math.abs(inward(p,f)-drop(p))<=.065)
assert.ok(!matches(at)&&inward(S,at)<0)
assert.ok(matches(trial)&&inward(S,trial)>0)
for(const p of rows.slice(1,5))for(const column of [4,5])assert.ok(p[column]>C[column])
assert.ok(ring.concat(control).every(p=>at(p)===trial(p)))
const edges=[[-2,0],[2,0],[0,-2],[0,2],[-2,2],[2,-2]]
for(const p of [[44,58],[52,64]]){
  const rises=edges.map(e=>round(at([p[0]+e[0],p[1]+e[1]])-at(p)))
  console.log({vertex:loc(p),rises,wet:!!phys.wet(...p)})
  assert.ok(Math.min(...rises)>0)
}

// The south leg contains a second local minimum in game paving.
// Compare the relative station heights, removing the unknown vertical tie.
const south=rows.slice(-5)
const eastSteps=f=>south.slice(1).map((p,i)=>round(f(p)-f(south[i])))
const laser=eastSteps(p=>p[3]),game=eastSteps(at)
console.log({laser,game})
assert.ok(laser.every(y=>y<0)&&game[1]>0)
for(const p of south)assert.equal(surface(p),4)
const wear=Array.from({length:7},(_,i)=>{
  const p=project(1448+432*(i+1)/8+48*.49,2134-244*(i+1)/8+48*.872)
  return loc(p)
})
console.log({wear})
assert.ok(wear.every(p=>p[3]===1))

// Connected sublevel components on the bare 2 m terrain, without structures.
// Raise the level a centimetre at a time until a lower vertex is reachable.
function escape(p){
  const cm=q=>Math.round(at(q)*100),start=cm(p)
  for(let rise=0;rise<=40;rise++){
    const todo=[p],seen=new Set([p.join()])
    for(const q of todo){
      for(const delta of edges){
        const n=q.map((v,k)=>v+delta[k])
        if(seen.has(n.join())||cm(n)>start+rise)continue
        if(cm(n)<start)return {p,rise,to:n}
        assert.ok(dist(p,n)<30,'expand survey')
        seen.add(n.join())
        todo.push(n)
      }
    }
  }
  throw Error('spill above window')
}
console.log([[44,58],[52,64]].map(escape))
assert.deepEqual([[44,58],[52,64]].map(p=>escape(p).rise),[1,6])
// Use the existing end heights and scale the observed fall between them.
const west=south[0],east=south.at(-1)
const tied=p=>at(west)+(p[3]-west[3])*(at(east)-at(west))/(east[3]-west[3])
console.log('tied profile',south.map(p=>round(tied(p))))
assert.ok(eastSteps(tied).every(v=>v<0))
for(let x=14;x<=66;x+=2)for(let z=36;z<=90;z+=2){
  const i=(ground.half+z/2)*ground.width+ground.half+x/2
  assert.ok(!(ground.fine?.[i]>1))
}

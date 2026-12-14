import test from 'node:test'
import assert from 'node:assert/strict'
import {data,labels,navigation,phys,where} from './world.mjs'
import {floor,walk} from './routes.mjs'
import {actions,approaches,rowRoutes} from './activity.mjs'
import {clearFloor} from './park-structure.mjs'
import {slabAudit} from '../tools/survey/slabs.mjs'
import {walkReturns} from '../tools/survey/walk.mjs'
import {seats,approaches as outside} from '../tools/survey/seat-check.mjs'
import {roofHeight} from '../tools/west-roofs.mjs'
import {bounds,inRing,local,segments} from '../src/geo.ts'
import {Batch} from '../src/mesh.ts'
import {hsGround,hsUpper,hsLocal,pondAt} from '../src/west-health-plan.ts'
import {hsSkin} from '../src/west-health-skin.ts'

const l=where('HS')
function bothWays(line){
  const path=line.map(([x,z,n])=>n?[x,z,'HS',n]:[x,z])
  for(const route of [path,path.toReversed()])walk(route,route[0][3]||1,w=>{w.outdoor=phys.outdoor})
}

test('Health Services connects both entrances, waiting rooms and the projecting upper lounge',()=>{
  assert.equal(l.doors.length,2)
  const entry=[[31.9,-19.85],[21.86,-18.39],[15.33,-19.07],[11.268,-20.531],[8.628,-22.857],[3.413,-26.192,1]]
  bothWays([...entry,[-.958,-27.722,1],[-8.395,-29.911,1],[-12.896,-32.238],[-16.062,-33.549]])
  bothWays([...entry,[.12,-22.235,1],[-.773,-19.036,1],[-.723,-12.254,1],[-27.917,-12.321,1],[-27.909,-5.754,1],
    [27.893,-5.164,1],[27.873,-12.513,1]])
  bothWays([...entry,[.211,-29.128,1],[...pondAt(-13.663,-33.744),1],[...pondAt(-12.814,-38.141),1],[...pondAt(-12.809,-50.3),1]])
  bothWays([[-.746,-19.071,2],[.539,-14.492,2],[4.82,-14.523,2],[5.77,-8.02,2],[11.422,-8.09,2]])
  bothWays([[-.736,-19.017,2],[.504,-22.809,2],[1.115,-25.156,2],[...pondAt(-12.677,-30.61),2]])
  // The row of chairs in the north lobby leaves all four staff
  // doorways clear from the side hall.
  bothWays([[...pondAt(-16.399,-19.42),2],[...pondAt(-16.399,-27.622),2]])
  const bench=seats.filter(q=>{
    const [x,z]=hsLocal(q.x,q.z)
    return Math.hypot(x-12.294,z+15.721)<2
  })
  assert.equal(bench.length,2)
  for(const q of outside(bench))assert.ok(q.approach)
})

test('Health Services foyer and west stair, lift, slab cutouts, furnishings and collision agree',()=>{
  for(const dx of [0,.192,-.192]){
    bothWays([[-.359,-21.287+dx,1],[-2.383,-21.287+dx,1],[-5.267+dx,-21.287+dx,1],[-5.267+dx,-19.146,2],[-5.267+dx,-16.036,2]])
    const returns=walkReturns('HS',.54,Math.sign(dx)*.167)
    assert.equal(returns.length,4)
    for(const q of returns)assert.ok(!q.error,q.error)
  }
  assert.deepEqual(slabAudit(['HS']).errors,[])
  let n=0
  for(const level of [1,2]){
    const r=floor(l,level)
    assert.deepEqual(clearFloor(r,navigation(r,.174)),[])
    const {x,z,angle}=r.lift
    for(const d of [0,1.59]){
      const [u,v]=local(x,z,angle,0,d)
      assert.ok(!r.barriers.blocked(u,r.y+.16,v,.31,1.72)&&!phys.walls.blocked(u,r.y+.16,v,.31,1.72))
    }
    const books=actions(r).filter(q=>q.book!==undefined),chairs=actions(r).filter(q=>q.seat!==undefined)
    const available=[...approaches(r,undefined,.185),...approaches(r,books,.196),...rowRoutes(r,chairs,.218)]
    n+=available.length
    for(const q of available)assert.ok(q.positions.length,q.centre.join())
  }
  assert.ok(n>=39)
})

test('a press advances the display once and feeds a paper ticket after hand contact',()=>{
  const r=floor(l,1),p=actions(r).find(q=>q.label==='Take a number')
  const number=r.group.getObjectByName('HS number'),slip=r.group.getObjectByName('HS ticket')
  assert.equal(number.userData.number,12)
  assert.equal(slip.visible,false)
  const tones=[]
  p.run((...a)=>tones.push(a))
  r.activity.tick(.245)
  assert.equal(number.userData.number,12)
  p.run((...a)=>tones.push(a))
  r.activity.tick(.01)
  assert.equal(number.userData.number,13)
  assert.equal(slip.visible,false)
  r.activity.tick(.57)
  assert.equal(tones.length,6)
  assert.equal(slip.visible,true)
  r.activity.tick(2.1)
  assert.equal(slip.visible,false)
})

test('Health Services footpaths and cycle paths stay clear across the east slope',()=>{
  let length=0
  for(const q of data.streets){
    if(!['foot','bike','steps','service','approach','aisle'].includes(q.type))continue
    for(const [a,,d,t] of segments(q.p))for(let h=.052;h<d;h+=.216){
      const get=o=>local(...a,t,h+o,0)
      const c=get(0),[x,z]=hsLocal(...c)
      if(x< -42||x>45||z< -59||z>5)continue
      length+=.216
      assert.ok(!phys.blocked(c[0],phys.height(...c)+.118,c[1],.299,1.644),c.join())
      const grade=Math.abs(phys.height(...get(.615))-phys.height(...get(-.615)))/1.23
      assert.ok(grade<.171,c.join()+' slope '+grade)
    }
  }
  assert.ok(length>210)
})

test('path lights stay on land and out of the open pond bank by the bridge',()=>{
  const nodes=new Set([...phys.outdoor.grid.cells.values()].flat())
  let posts=0
  for(const e of nodes){
    if(Math.abs(e.r-.131)>.001||Math.abs(e.top-e.base-4.25)>.002)continue
    const [x,z]=e.a
    posts++
    assert.ok(Math.hypot(x+319.38,z+130.47)>6,[x,z].join())
    for(const [u,v] of [[0,0],[-.299,0],[.299,0],[0,-.299],[0,.299]])assert.ok(!phys.wet(x+u,z+v),[x,z].join())
  }
  assert.ok(posts>1200)
})

test('the original pond wing, entrance overhang and stepped HS roofs close at both distances',()=>{
  const returns=[[-21.5,-1.5,4.56],[-17.5,-4.5,4.59],[-15.5,-12.5,8.3],[-13.5,-14.5,8.28],[-9.5,-14.5,8.26],
    [-9.5,-45.5,3.39],[-8.5,-51.5,3.38],[-5.5,-11.5,8.33],[-3.5,-.5,4.57],[-2.5,-11.5,8.29],[-1.5,-21.5,8.28],
    [-.5,-32.5,8.27],[2.5,-31.5,8.29],[4.5,-27.5,8.31],[8.5,-34.5,7.27],[11.5,-.5,4.59],[12.5,-33.5,3.4],
    [14.5,-30.5,3.39],[16.5,-25.5,3.45],[18.5,-25.5,3.43],[22.5,-11.5,4.58],[26.5,-1.5,4.58],[-.5,-24.5,8.26],[-6.5,-55.5,3.46]]
  const job={local:hsLocal,build:(m,n)=>hsSkin(m,new Batch(),l,labels,n)}
  for(const near of [true,false]){
    const cast=roofHeight(job,near)
    for(const [x,z,y] of returns)assert.ok(Math.abs(cast(x,z)-y)<.16,[x,z,y,cast(x,z)].join())
    for(const [p,minimum] of [[hsGround,3.05],[hsUpper,7.3]]){
      const [a,b,c,d]=bounds(p)
      for(let x=a+.043;x<c;x+=.172)for(let z=b+.071;z<d;z+=.183){
        if(inRing(x,z,p))assert.ok(cast(x,z)>minimum,[x,z,cast(x,z)].join())
      }
    }
  }
})

test('the pond façade and sloping clerestory project onto the reserved bridge frame',async()=>{
  const {readFileSync}=await import('node:fs')
  const {archive,landmarks}=await import('../tools/survey/registration-3d.mjs')
  const {pond}=await import('../tools/survey/photos/colleges.mjs')
  const {align}=await import('../tools/survey/bundle.mjs')
  const {project}=await import('../tools/survey/pose.mjs')
  const {inPond}=await import('../src/west-health-plan.ts')
  const rig=JSON.parse(readFileSync(archive,'utf8')).healthPond
  const {poses,rms,heldRms}=align(rig,pond)
  assert.ok(rms<4.61&&heldRms<3.88)
  assert.equal(pond.held.length,8)
  assert.ok(pond.controls.every(q=>q[0]!==pond.test))
  const jambs=landmarks(pond,poses,['L','M','N','R'],[0,0,1,-49.25])
  for(const [key,x] of Object.entries({L:-9.759,M:-12.808,N:-14.549,R:-17.592})){
    const q=jambs[key]
    assert.ok(Math.abs(q.xyz[0]-x)<.024&&Math.abs(q.xyz[1]-5.435)<.167&&q.rms<4.22)
  }
  for(const near of [true,false]){
    const m=new Batch(),points=[]
    hsSkin(m,new Batch(),l,labels,near)
    for(let i=0;i<m.positions.length;i+=3){
      const [x,z]=inPond(...hsLocal(m.positions[i],m.positions[i+2]))
      points.push([x,m.positions[i+1],z])
    }
    let error=0
    for(const [id,x,y,z,u,v,name] of pond.held){
      let nearest,d=Infinity
      for(const p of points){
        const ds=(x-p[0])**2+(y-p[1])**2+(z-p[2])**2
        if(ds<d){nearest=p;d=ds}
      }
      assert.ok(Math.sqrt(d)<.09,name+' '+Math.sqrt(d)+' m')
      const [s,t]=project(poses[id],nearest)
      const delta=Math.hypot(u-s,v-t)
      assert.ok(delta<6.6,name+' '+delta+' px')
      error+=delta**2
    }
    assert.ok(Math.sqrt(error/pond.held.length)<3.65)
  }
})

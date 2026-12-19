import {test} from 'node:test'
import assert from 'node:assert/strict'
import {phys,site,plan} from './world.mjs'
import {local} from '../src/geo.ts'
import {layovers,terminalRoofs,terminalStops,onboardBus} from '../src/terminal-plan.ts'
import {busway,stops,plazaGrade,returnStart,westCurb} from '../src/rail-line.ts'
import {busApproaches} from '../tools/survey/bus-approaches.mjs'
import {Walker} from '../src/physics.ts'
import {Life} from '../src/life.ts'
import {Chase} from '../src/camera.ts'

const points=[...new Set([...site.points.cells.values()].flat())]
const quiet={selected:[]}
const pos=(t,u,v)=>local(t.x,t.z,t.angle,u,v)

test('all platform waiting areas connect to both approaches, behind and in front of the shelters',()=>{
  assert.deepEqual(terminalStops.map(s=>s.code),[1260,1262,1223,1264,1078,102800])
  assert.equal(terminalRoofs.length,7)
  for(const r of terminalRoofs){
    const b=plan.data.blocks.find(b=>b.id===r.id)
    for(const p of b.p){
      const [u,v]=busway.uv(...p)
      assert.ok(Math.abs(Math.abs(v-r.v)-2.405)<.002&&Math.min(Math.abs(u-r.left),Math.abs(u-r.right))<.002)
    }
    assert.equal(b.h,r.high)
  }
  phys.walkY=0
  for(const s of stops){
    for(const d of [.68,1.036,5.737]){
      const v=s.edge-d*s.side
      let prev
      for(let u=s.left+.08;u<s.right;u+=.092){
        const [x,z]=busway.world(u,v)
        const y=phys.height(x,z)
        assert.ok(prev===undefined||Math.abs(y-prev)<.035)
        assert.ok(Math.abs(y-plazaGrade(u,v))<.02)
        assert.ok(!phys.blocked(x,y+.14,z,.301,1.56),'platform '+s.id+' '+[u,v])
        prev=y
      }
    }
  }
})

test('passengers walk and run from every open bus door to both ends of the aisle and back to the platform',()=>{
  let trials=0
  for(const t of layovers)for(const [index,d] of t.doors.entries())for(const run of [false,true])for(const fps of [30,60]){
    const p=new Walker(),cam=new Chase()
    const [sx,sz]=pos(t,d,2.27)
    phys.walkY=t.y+.118
    p.teleport(sx,phys.height(sx,sz),sz,t.angle)
    cam.place(t.angle,.131)
    const exit=t.doors[1-index]
    const route=t.go?
      [[d,.11],[4.736,.107],[4.736,-.824],[.966,-.824],[.966,0],[-5.02,0],[5.79,0],
       [.966,0],[.968,-.824],[4.766,-.824],[4.763,.109],[d,.113],[d,2.26]]:
      [[d,0],[-4.478,0],[4.937,0],[exit,0],[exit,2.26]]
    let high=0
    const dt=1/fps,rate=run?5.8:1.93
    for(const [u,v] of route){
      const [x,z]=pos(t,u,v)
      for(let n=0;;n++){
        const dx=x-p.x,dz=z-p.z,dist=Math.hypot(dx,dz),previous=p.y
        if(dist<.025&&p.speed<.19)break
        if(n>=800)assert.fail('Stuck on '+t.code+' approaching '+[u,v])
        const yaw=Math.atan2(-dx,-dz)
        const forward=dist<.015?0:Math.max(.05,Math.min(1,dist/(rate*.192)))
        p.tick(dt,{right:0,forward,run,jump:false},yaw,phys)
        if(dist>.035)cam.yaw=yaw
        cam.tick(dt,p,phys)
        assert.ok(Math.abs(p.y-previous)<dt*rate*.96+.009)
        assert.ok(!phys.blocked(p.x,p.y+.14,p.z,.298,1.56))
        high=Math.max(high,p.y-t.y)
      }
      assert.equal(onboardBus(p.x,p.z),v>1.3?undefined:t)
    }
    assert.ok(high>(t.go?2.1:.751))
    assert.ok(Math.abs(p.y-(t.y+.119))<.05)
    trials++
  }
  assert.equal(trials,28)
})

test('all 174 passenger seats, including window seats, and the four fare readers are accessible from the kerb',()=>{
  for(const t of layovers){
    const nodes=busApproaches(t,phys)
    const places=points.filter(q=>onboardBus(q.x,q.z)===t&&(q.seat!==undefined||q.label.startsWith('Tap')))
    const seen=new Set(),p=new Walker(),cam=new Chase()
    let readers=0
    for(const q of places){
      if(seen.has(q))continue
      const life=new Life()
      const n=nodes.find(k=>{
        if(Math.abs(q.y-k.y)>.09||Math.hypot(k.x-q.x,k.z-q.z)>q.radius)return false
        phys.walkY=k.y
        p.teleport(k.x,k.y,k.z,0)
        cam.place(Math.atan2(k.x-q.x,k.z-q.z),.215)
        return life.offer(p,cam,{phys},site,quiet)?.point===q
      })
      if(!n)continue
      const chimes=[],sound={engine:{piano(...tone){chimes.push(tone)}}}
      const act=()=>life.act(p,cam,{phys},site,quiet,sound)
      act()
      if(q.seat===undefined){
        readers++
        assert.equal(life.motion,'push')
        assert.equal(chimes.length,t.go?2:1)
        assert.ok(!phys.blocked(p.x,p.y+.14,p.z,.298,1.56))
        continue
      }
      assert.equal(life.seat.point,q)
      seen.add(q)
      for(const dir of ['left','right']){
        if(!life.seat)act()
        let a=q
        while(a[dir]){
          a=a[dir]
          for(let i=0;i<20;i++)life.step(1/60,p,{forward:0,right:dir==='left'?-1:1,jump:false},cam,phys)
          assert.equal(life.seat.point,a)
          assert.ok(Math.hypot(a.x-p.x,a.y-p.y,a.z-p.z)<.005)
          seen.add(a)
        }
        act()
        assert.ok(!life.seat&&Math.hypot(p.x-n.x,p.z-n.z)<.001)
        p.teleport(n.x,n.y,n.z,0)
        cam.place(Math.atan2(n.x-q.x,n.z-q.z),.215)
      }
    }
    assert.equal(readers,1)
    assert.equal(seen.size,t.go?81:31)
    assert.equal(seen.size+readers,places.length)
    for(const q of seen){
      phys.walkY=q.y
      p.teleport(q.x,q.y,q.z,q.seat+Math.PI)
      cam.place(p.heading,.147)
      cam.tick(0,p,phys,true,true)
      const camera=cam.camera.position
      assert.ok(camera.y<phys.roof(p.x,p.z,p.y)-.167)
      // The upper windows used to be inside an invisible canopy edge.
      if(t.go&&q.y-t.y>2)assert.ok(cam.arm>.55,'window on '+t.code+' at '+[q.x,q.z])
    }
  }
})

test('all 80 waiting seats are offered from connected platform positions, including inside heated rooms',()=>{
  let count=0
  for(const r of terminalRoofs){
    const nodes=[],step=.109,visited=new Set()
    function walk(i,j){
      const u=r.mid+i*step,v=r.v+j*step,key=i*100+j
      if(u<r.left||u>r.right||Math.abs(v-r.v)>2.43||visited.has(key))return
      visited.add(key)
      const [x,z]=busway.world(u,v),y=plazaGrade(u,v)
      if(!phys.blocked(x,y+.14,z,.301,1.56))nodes.push({i,j,x,y,z})
    }
    walk(0,r.side*21)
    for(const n of nodes){
      walk(n.i+1,n.j)
      walk(n.i-1,n.j)
      walk(n.i,n.j-1)
      walk(n.i,n.j+1)
    }
    const seats=points.filter(q=>{
      const [u,v]=busway.uv(q.x,q.z)
      return q.seat!==undefined&&u>r.left&&u<r.right&&Math.abs(v-r.v)<.21
    })
    assert.equal(seats.length,r.platform===4?20:10)
    const life=new Life(),cam=new Chase(),p=new Walker()
    for(const q of seats){
      const n=nodes.find(k=>{
        if(Math.hypot(k.x-q.x,k.z-q.z)>q.radius)return false
        phys.walkY=k.y
        p.teleport(k.x,k.y,k.z,0)
        cam.place(Math.atan2(k.x-q.x,k.z-q.z),.187)
        return life.offer(p,cam,{phys},site,quiet)?.point===q
      })
      assert.ok(n,'platform '+r.platform+' seat at '+busway.uv(q.x,q.z))
      count++
    }
  }
  assert.equal(count,80)
})

test('rendered platform 4 pier bases and capitals track the registered walk including withheld frames',async()=>{
  const {checkPiers}=await import('../tools/terminal-photos.mjs')
  const {registered,fit,held}=checkPiers()
  assert.equal(registered,91)
  assert.equal(fit.n,18)
  assert.equal(held.n,14)
  assert.ok(fit.rms<7.5&&held.rms<7.5&&held.max<13)
})

test('the angled west approach connects the first column to the path between the lamp and bin',()=>{
  let previous
  for(let u=returnStart+.01;u<stops[1].left+.17;u+=.045){
    const v=westCurb(u)+2.194-.746*Math.max(0,Math.min(1,(u+.336)/2.736)),[x,z]=busway.world(u,v)
    const y=phys.height(x,z)
    assert.ok(Math.abs(y-plazaGrade(u,v))<.016)
    assert.ok(!phys.blocked(x,y+.14,z,.49,1.56))
    if(previous!==undefined)assert.ok(Math.abs(y-previous)<.011)
    previous=y
  }
})

test('the west landing covers the surveyed diagonal, with no terrain breaking through',async()=>{
  const {surface}=await import('../src/terminal.ts')
  const {approachEdges,approachEnd}=await import('../src/rail-line.ts')
  const triangles=[]
  surface({frame(x,y,z,a,f){f()},tri(a,b,c,col,k){if(k===168||k===2)triangles.push([a,b,c])},
    quad(a,b,c,d,col,k){this.tri(a,b,c,col,k);this.tri(a,c,d,col,k)}},-25,returnStart)
  function top(u,v){
    let result=-Infinity
    for(const [[x,y,z],[a,b,c],[d,e,f]] of triangles){
      const det=(a-x)*(f-z)-(d-x)*(c-z)
      if(!det)continue
      const s=((u-x)*(f-z)-(v-z)*(d-x))/det,t=((v-z)*(a-x)-(u-x)*(c-z))/det
      if(Math.min(s,t,1-s-t)>=-1e-8)result=Math.max(result,y+s*(b-y)+t*(e-y))
    }
    return result
  }
  // Independent stations read off the registered 2026 and 2025 aerials.
  for(const [u,back,front] of [[-32,5.6,8],[-29,5,7.7],[-27,2.9,6.9],[-25,.25,6],[-22,-3.75,4.65]]){
    const [l,r]=approachEdges(u)
    assert.ok(Math.abs(l-back)<.2&&Math.abs(r-front)<.2)
  }
  for(let u=-35.98;u<approachEnd;u+=.09){
    const [back,front]=approachEdges(u)
    for(let v=back+.04;v<7.99;v+=.11){
      const y=top(u,v),p=busway.world(u,v)
      assert.ok(y>plan.terrain.at(...p),'pavement gap '+[u,v])
      if(v>back+1.21&&v<front-.25)assert.ok(Math.abs(plazaGrade(u,v)-y)<.011,'grade '+[u,v])
    }
  }
})

test('the entry meets the rail bed without extending the platform beyond its footprint',async()=>{
  const {approachEdges,plazaFloor}=await import('../src/rail-line.ts')
  assert.equal(approachEdges(-36.1),undefined)
  for(const v of [5.9,6.6,7.8,8.6,11,14,16]){
    let last
    for(let u=-39;u<=-23;u+=.05){
      const p=busway.world(u,v),y=plan.floor(...p)
      if(u< -36.01)assert.equal(plazaFloor(...p),undefined)
      if(last!==undefined)assert.ok(Math.abs(y-last)<.036,'step '+[u,v,y-last])
      last=y
    }
  }
})

test('each terminal axle follows the local apron and the stripe reaches the west stop bar',async()=>{
  const {axleHeight}=await import('../src/buses.ts')
  const {approachStripe,stopLineEnd}=await import('../src/terminal.ts')
  const {railCrossings}=await import('../src/rail-line.ts')
  for(const t of layovers)for(const sign of [-1,1]){
    for(const x of t.go?[t.w-2.798,-t.w+4.189,-t.w+2.689]:[t.w-2.633,-t.w+3.341]){
      const floor=busway.y(t.u-t.side*x,t.v-t.side*sign*1.276)+.027
      assert.ok(Math.abs(t.y+axleHeight(t,x,sign)-.509-floor)<.001)
    }
  }
  assert.equal(approachStripe(stopLineEnd),11.508)
  assert.equal(approachStripe(stops[1].left),(stops[0].edge+stops[1].edge)/2)
  assert.deepEqual(site.tracks.map(t=>railCrossings(t).find(x=>x.name==='Transit Plaza').width),[14,15.5])
})

test('Transit Plaza paint follows the slope across both panels and reaches both stop lines',async()=>{
  const {plazaMarkings}=await import('../src/streets.ts')
  const {crossingGrade}=await import('../src/rail-line.ts')
  const faces=[]
  plazaMarkings({quad(a,b,c,d,col){
    const uv=[a,b,c,d].map(([x,y,z])=>[...busway.uv(x,z),y])
    faces.push({uv,col})
    for(const [x,y,z] of [a,b,c,d])assert.ok(y>plan.terrain.at(x,z),'buried paint')
  }},plan.terrain)
  const line=faces.filter(f=>f.col===0xe2b951).map(f=>f.uv)
  assert.ok(Math.abs(line[0][0][0]+53.12)<.001)
  assert.ok(Math.abs(line.at(-1)[1][0]+28.048)<.001)
  for(let i=0;i<line.length;i++){
    const [a,b,c,d]=line[i]
    if(i)assert.deepEqual(a,line[i-1][1])
    assert.ok(b[0]>a[0]&&Math.abs(a[1]-d[1]-.132)<.001)
    for(const [u,v,y] of [a,b,c,d])if(u> -48&&u< -36.5){
      const lift=y-crossingGrade(v)
      assert.ok(lift>.002&&lift<.013,'paint must clear the slab and stay below the rail channel')
    }
  }
  // Project the split terrain faces back onto the Ring Road axis.
  const stripes=new Map()
  for(const {uv,col} of faces)if(col===0xedeae0){
    const [u,v]=uv[0],row=Math.round((v+.04*(u+68)-5.7)/.942)
    stripes.set(row,(stripes.get(row)??0)+uv[1][0]-u)
  }
  assert.deepEqual([...stripes.keys()],Array.from({length:11},(_,i)=>i))
  for(const length of stripes.values())assert.ok(Math.abs(length-2.74)<.015)
})

test('Transit Plaza west bars and island ends match the spring orthophoto',async()=>{
  const {westBars}=await import('../src/streets.ts')
  const {railCrossings}=await import('../src/rail-line.ts')
  assert.equal(westBars.length,2)
  for(const [i,bar] of westBars.entries()){
    for(const [j,p] of bar.p.entries()){
      const [u,v]=busway.uv(...p)
      assert.ok(Math.abs(u-[-53.15,-52.45][i])<.12)
      assert.ok(Math.abs(v-[11.35,14.9][j])<.1)
    }
  }
  for(const t of site.tracks){
    const {d,width}=railCrossings(t).find(c=>c.name==='Transit Plaza')
    for(const side of [-1,1]){
      const q=t.sample(d+side*width/2)
      const v=busway.uv(q.x,q.z)[1]
      assert.ok(Math.abs(v-(t.south?12.3:12.44)-side*width/2)<.12)
    }
  }
})

test('south curb and paving share the walking height down both ramps',async()=>{
  const {southWalk}=await import('../src/streets.ts')
  let count=0,peak=0
  southWalk({quad(a,b,c,d){
    for(const tri of [[a,b,c],[a,c,d]]){
      const [x,y,z]=tri[0].map((_,i)=>tri.reduce((sum,p)=>sum+p[i]/3,0))
      const [u,v]=busway.uv(x,z)
      const lift=y-plan.terrain.at(x,z)
      assert.ok(Math.abs(y-phys.height(x,z))<.025,'shoe mismatch '+[u,v,y-phys.height(x,z)])
      assert.ok(lift>0,'buried paving '+[u,v])
      if(u< -34.8||u> -7.6)assert.ok(lift<.045)
      if(v<14.9)peak=Math.max(peak,lift)
      count++
    }
  }},plan.terrain)
  assert.ok(count>0&&peak>.13&&peak<.17)
})

test('both walks and lanes cross the west junction and tracks in either direction',()=>{
  const routes=[
    [[-82,4.9],[-64,4.9],[-54,6.6],[-32,6.6],[-29,6.45],[-26,4.6],[-22,-2.6],[6,-2.8]],
    [[-64,4.9],[-54,6.6],[-32,6.6],[-29,6.45],[-26,4.6],[-25,2.36],[-21.484,2.36],[-19.23,2.36],[64,2.36],[80,2.36],[112,2.36]],
    [[-82,16],[-8,16.8],[-2,19],[6,21]],
    [[-82,9.7],[-58,9.7],[-38,9.8],[6,9.8]],
    [[-82,12.6],[-55,13],[-29,13],[6,13]]
  ]
  for(const path of routes)for(const route of [path,path.toReversed()]){
    const p=new Walker(),[x,z]=busway.world(...route[0])
    p.teleport(x,phys.height(x,z),z,0)
    for(const uv of route.slice(1)){
      const [a,b]=busway.world(...uv)
      for(let i=0;Math.hypot(a-p.x,b-p.z)>.05;i++){
        assert.ok(i<3200,'blocked approaching '+uv)
        const y=p.y
        p.tick(1/60,{right:0,forward:1,run:false,jump:false},Math.atan2(p.x-a,p.z-b),phys)
        assert.ok(Math.abs(p.y-y)<.035,'step at '+busway.uv(p.x,p.z))
      }
    }
  }
})

test('Transit Plaza keeps the red finish inside both full-width slabs and rails 30 mm proud',async()=>{
  const {rails}=await import('../src/rail-bed.ts')
  const {railCrossings}=await import('../src/rail-line.ts')
  for(const track of site.tracks){
    const cut=railCrossings(track).find(c=>c.name==='Transit Plaza')
    let length=0
    rails({tracks:site.tracks,plan,group:{add(){}},physics:{outdoor:{circle(){},line(){}}},add(x,z,build){
      const d=track.nearest(x,z)
      if(Math.abs(d-cut.d)>=cut.width/2)return
      const {a}=track.sample(d)
      const across=([px,,pz])=>local(0,0,-a,px-x,pz-z)[1]
      const panels=[],heads=[]
      build({frame(){},post(){},tube(){},box(){},quad(p,q,r,s,color,kind){
        if(kind===171)panels.push({p,q,s,color})
        if(color===0xc2c9ca)heads.push([p,s])
      }})
      if(!panels.length)return
      const red=panels.find(f=>f.color===0xc36a5c)
      assert.ok(red)
      const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<.001,actual+' vs '+expected)
      near(across(red.p),1.55)
      near(across(red.s),-1.55)
      length+=Math.hypot(red.q[0]-red.p[0],red.q[2]-red.p[2])
      for(const sign of [-1,1]){
        const edge=panels.find(f=>f!==red&&Math.sign(across(f.p))===sign)
        assert.ok(edge&&edge.color!==red.color)
        near(across(edge.p),sign>0?1.87:-1.55)
        near(across(edge.s),sign>0?1.55:-1.87)
        near(edge.p[1],red.p[1])
        const [p,s]=heads.find(([p])=>Math.sign(across(p))===sign)
        near((across(p)+across(s))/2,sign*.751)
        near(p[1]-red.p[1],.03)
      }
    }},track)
    assert.ok(Math.abs(length-cut.width)<.01)
  }
})

test('Transit Plaza ballast stays above terrain up to all four slab ends',async()=>{
  const {rails}=await import('../src/rail-bed.ts')
  const {railCrossings}=await import('../src/rail-line.ts')
  for(const track of site.tracks){
    const cut=railCrossings(track).find(c=>c.name==='Transit Plaza')
    const ends=new Set()
    const mesh={frame(){},post(){},tube(){},box(){},quad(a,b,c,d,color){
      if(color!==0x777977)return
      for(const tri of [[a,b,c],[a,c,d]]){
        const [x,y,z]=a.map((_,i)=>tri.reduce((sum,p)=>sum+p[i],0)/3)
        const offset=track.nearest(x,z)-cut.d
        if(Math.abs(offset)>cut.width/2+5)continue
        assert.ok(y>plan.terrain.at(x,z),'exposed turf at '+[x,z])
        if(Math.abs(offset)<cut.width/2+.35)ends.add(Math.sign(offset))
      }
    }}
    rails({tracks:site.tracks,plan,group:{add(){}},physics:{outdoor:{circle(){},line(){}}},add(x,z,build){
      if(Math.hypot(x-cut.x,z-cut.z)<18)build(mesh)
    }},track)
    assert.equal(ends.size,2)
  }
})

test('Platform 3 west bend rises towards 1260 without a fold in the walk or rear shoulder',async()=>{
  const {Batch}=await import('../src/mesh.ts')
  const {surface}=await import('../src/terminal.ts')
  const mesh=new Batch()
  surface(mesh,-25,returnStart)
  const faces=[]
  for(let i=0;i<mesh.indices.length;i+=3){
    const [[a,b,c],[d,e,f],[g,h,j]]=mesh.indices.slice(i,i+3).map(id=>{
      const [x,y,z]=mesh.positions.slice(3*id,3*id+3)
      return [...busway.uv(x,z),y]
    })
    if(mesh.kinds[mesh.indices[i]]!==168||Math.max(a,d,g)< -26||Math.min(a,d,g)>-19)continue
    const det=(d-a)*(h-b)-(g-a)*(e-b)
    const du=((f-c)*(h-b)-(j-c)*(e-b))/det
    const dv=((j-c)*(d-a)-(f-c)*(g-a))/det
    faces.push({a,b,c,d,e,g,h,du,dv,det})
  }
  for(const v of [1.86,2.36,2.86,3.36]){
    const strip=faces.filter(p=>Math.min(p.b,p.e,p.h)<=v&&Math.max(p.b,p.e,p.h)>=v)
    let last
    for(let mm=-25000;mm<=-19000;mm++){
      const u=mm/1000,y=phys.height(...busway.world(u,v))
      if(last!==undefined)assert.ok(y>=last-1e-8,'reverse fall at '+[u,v])
      last=y
      const p=strip.find(({a,b,d,e,g,h,det})=>{
        const s=((u-a)*(h-b)-(v-b)*(g-a))/det,t=((v-b)*(d-a)-(u-a)*(e-b))/det
        return Math.min(s,t,1-s-t)>=-1e-8
      })
      assert.ok(p&&Math.abs(y-p.c-p.du*(u-p.a)-p.dv*(v-p.b))<.001,'face mismatch at '+[u,v])
    }
    for(const fps of [30,60,120])for(const dir of [-1,1])for(const offset of [0,.013,.028]){
      const p=new Walker(),yaw=busway.a-dir*Math.PI/2
      const [x,z]=busway.world(-24-dir*(2+offset),v)
      phys.walkY=phys.height(x,z)
      p.teleport(x,phys.walkY,z,yaw)
      for(let i=0;i<3*fps;i++){
        const y=p.y
        p.tick(1/fps,{forward:1,right:0,run:false,jump:false},yaw,phys)
        const [u,t]=busway.uv(p.x,p.z)
        assert.ok(p.grounded&&Math.abs(t-v)<1e-6&&Math.abs(p.y-y)<.01,'step at '+[u,v,fps,dir])
        assert.ok(Math.abs(p.y-phys.height(p.x,p.z))<.001)
        if((u+24)*dir>=2)break
        assert.ok(i+1<3*fps,'walk stalled')
      }
    }
  }
  // Bound each triangle's longitudinal slope even at the narrow parking return.
  for(const p of faces)if(Math.min(p.b,p.e,p.h)<1.5){
    assert.ok(Math.abs(p.du)<.15,'rear fold at '+[p.a,p.b,p.du])
    const u=(p.a+p.d+p.g)/3,v=(p.b+p.e+p.h)/3
    const y=p.c+p.du*(u-p.a)+p.dv*(v-p.b)
    assert.ok(Math.abs(phys.height(...busway.world(u,v))-y)<.001,'rear face mismatch at '+[u,v])
  }
})

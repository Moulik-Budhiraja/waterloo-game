import test from 'node:test'
import assert from 'node:assert/strict'
import {Ray,Vector3} from 'three'
import {where,plan,phys,navigation,site} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {actions,rowRoutes} from './activity.mjs'
import {conflicts} from '../tools/survey/shell-conflicts.mjs'
import {lifeColumns,lifeFin} from '../src/life-centre-plan.ts'
import {local} from '../src/geo.ts'
import {green,unionWorld,east,inEast,pacAt} from '../src/union-plan.ts'

const slc=where('SLC'),main=floor(slc,1),lower=floor(slc,0)
const both=(route,n=1)=>{
  const exterior=w=>{w.outdoor=phys.outdoor}
  walk(route,n,exterior)
  walk(route.slice().reverse(),n,exterior)
}
const via=(p,n=1)=>p.map(([x,z])=>[x,z,'SLC',n])
test('the window piers match the inside and outside projections on each floor',()=>{
  for(let n=0;n<=3;n++){
    const r=floor(slc,n)
    assert.deepEqual(conflicts(r,true),[],'SLC '+n)
    for(const v of lifeColumns){
      const {h,d,out}=lifeFin(v)
      const y=r.y+.125
      if(n<1||y>=slc.b.base+h)continue
      const [x,z]=green(out-d,v),[u,w]=green(out,v)
      assert.ok(r.barriers.blocked(x,y,z,.059,.135),'inner edge '+[v,n])
      assert.ok(phys.outdoor.blocked(u,y,w,.059,.135),'outer edge '+[v,n])
    }
  }
})
test('every third-floor pod in The Nest and Lounge on 3 can be selected',()=>{
  const r=floor(slc,3),all=actions(r).filter(p=>p.seat!==undefined)
  assert.ok(all.length>=59)
  for(const {centre,positions} of rowRoutes(r,all))assert.ok(positions.length,'seat '+centre)
})

test('the Ring Road vestibule opens onto three stair aisles and an independent two-run ramp',()=>{
  const d=slc.doors.find(d=>d.edge===61)
  assert.ok(d&&Math.abs(plan.floor(...local(d.x,d.z,d.yaw,0,.2))-2.11)<.055)
  const street=[-90.112,15.106]
  for(const z of [13.714,15.106,16.398]){
    both([street,...via([[-79.589,15.106],[-79.487,z],[-74.178,z],[-69.729,15.102],[-67.301,15.102],[-67.301,12.912],[-66.379,10.661],[-63.889,5.736],[-61.664,2.75],[-59.254,-.101]])])
  }
  both([street,...via([[-79.392,15.106],[-79.392,11.473],[-76.88,11.473],[-76.88,4.37],[-75.358,4.37],[-75.358,14.934],[-69.695,14.934]])])
})
test('the basement wall ends under the Ring Road landing, clear of both door leaves',()=>{
  const d=slc.doors.find(d=>d.edge===61)
  const {positions,indices}=lower.m
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3()
  for(const u of [-.42,0,.42]){
    const [x,z]=local(d.x,d.z,d.yaw,u,0)
    const [from,to]=[.35,-.35].map(v=>lower.toRoom(local(d.x,d.z,d.yaw,u,v)))
    for(const [y,solid] of [[lower.y+1.75,true],[plan.floor(x,z)+.14,false]]){
      assert.equal(lower.barriers.blocked(x,y,z,.29,.19),solid,'Wall at '+[u,y])
      const ray=new Ray(new Vector3(from[0],y-lower.y,from[1]),new Vector3(to[0]-from[0],0,to[1]-from[1]).normalize())
      let blocked=false
      for(let i=0;i<indices.length;i+=3){
        a.fromArray(positions,3*indices[i])
        b.fromArray(positions,3*indices[i+1])
        c.fromArray(positions,3*indices[i+2])
        if(ray.intersectTriangle(a,b,c,false,hit)&&hit.distanceTo(ray.origin)<.7){blocked=true;break}
      }
      assert.equal(blocked,solid,'Mesh at '+[u,y])
    }
  }
})
test('the inner automatic doors clear both sides and the snack counter is on the lower landing',()=>{
  const q=actions(main).find(p=>p.label.includes('Flock Stop'))
  assert.ok(q&&q.product==='snack')
  assert.ok(Math.abs(q.y-2.13)<.043)
  both(via([[-82.512,15.106],[-79.304,15.106],[-79.304,10.237]]))
  const pair=main.group.children.filter(o=>o.name==='Ring Road inner door')
  assert.equal(pair.length,2)
  for(const [u,open] of [[-81.112,true],[-69.323,false],[-83.328,true],[-57.381,false]]){
    const [x,z]=unionWorld(u,15.206)
    for(let j=0;j<85;j++)main.activity.tick(.02,{x,y:2.131,z})
    assert.ok(pair.every(d=>open?Math.abs(d.rotation.y)>1.47:Math.abs(d.rotation.y)<.05))
  }
})
test('the Bike Centre service lane descends to the lower level and joins the main lift route',()=>{
  const d=slc.outlets.find(d=>d.level===0)
  assert.ok(d&&d.edge===52&&Math.abs(d.y+.409)<.03)
  const nav=navigation(lower,.216)
  const p=lower.toRoom(local(d.x,d.z,d.yaw,0,-.84))
  assert.equal(nav.component(p),nav.main)
  both([[-81.839,-26.21],[-79.357,-20.86],...via([[-79.357,-15.373],[-79.357,-11.322]],0)],0)
  for(const [u,v,y] of [[-79.4,-20.92,-.49],[-81.6,-25.53,-.24],[-82.7,-32.79,.51]]){
    const g=plan.terrain.at(...unionWorld(u,v))
    assert.ok(Math.abs(g-y)<.225,'Misaligned laser grade at '+[u,v,g])
  }
})
test('the covered MC path stays open at ground level beneath the bridge piers',()=>{
  const track=plan.paths.find(p=>p.line.name==='SLC to MC')
  assert.ok(track&&Math.abs(track.ends[0].y-7.319)<.039)
  const nav=navigation(floor(slc,2),.21)
  assert.equal(nav.component(east(-1.719,30.689)),nav.main)
  for(const side of [-.702,0,.702])for(let u=.487;u<43;u+=.116){
    const [x,z]=green(u,30.689+side),y=plan.floor(x,z)
    assert.ok(!phys.blocked(x,y+.138,z,.269,1.714),'Obstruction at '+[x,z])
  }
})

test('the PAC approach meets the three east entrance levels and both interior ramp runs',()=>{
  for(const [v,target] of [[-34.718,4.154],[1.247,3.647],[30.688,3.14],[66.266,3.14]]){
    const d=slc.doors.find(d=>Math.hypot(d.x-green(0,v)[0],d.z-green(0,v)[1])<.044)
    assert.ok(d&&Math.abs(plan.floor(d.x,d.z)-target)<.011)
    both([east(3.744,v),...via([east(-1.112,v),east(-4.111,v)])])
  }
  for(const [n,x,left,start,end,a,b,count] of [
    [1,-2.432,-10.116,-7.344,-6.235,-15.693,-6.092,3],
    [1,-2.602,-7.512,7.161,8.269,7.024,19.984,2],
    [2,-2.546,-6.382,16.215,17.655,7.354,20.233,2],
    [3,-2.546,-6.382,16.215,17.655,7.354,20.233,2]
  ]){
    for(let j=0;j<count;j++){
      const u=left+(x-left)*(j+.5)/count
      both(via([east(u,start-1.217),east(u,end+1.217)],n),n)
    }
    both(via([east(-1.467,a-1.113),east(-1.467,b+1.113)],n),n)
  }
  for(const x of [-4.706,-5.494])both(via([-22.651,-5.001,6.483,10.537,26.468].map(v=>east(x,v))))
})
test('all PAC turnstile steps and the long ramp have a continuous walking surface',()=>{
  const p=(x,d)=>east(...local(-16.535,-14.148,.807,x,-d))
  for(let i=0;i<3;i++){
    const u=-3.951+4.055*(i+.5)/3
    both(via([p(u,-.804),p(u,2.447)]))
  }
  both(via([p(.953,-.931),p(.953,11.023)]))
})
test('the return stair opposite PAC connects both upper galleries to the lift lobby',()=>{
  const p=(x,z,n)=>[...east(...local(-19.348,-5.192,.807,x,z)),'SLC',n]
  for(const n of [1,2]){
    const a=p(-.674,1.15,n),b=p(.674,1.15,n+1)
    for(const [s,t,sign] of [[a,b,-1],[b,a,1]]){
      walk([s,p(.674*sign,-4.166,s[3]),p(-.674*sign,-4.166,s[3]),t],s[3])
    }
  }
})
test('the split level lifts chairs and tables along with the gallery',()=>{
  for(const n of [1,2,3]){
    const room=floor(slc,n)
    let raised=0
    for(const [name,instances] of room.items.entries)for(const matrix of instances){
      const a=matrix.elements
      const y=room.decks.map(d=>d(a[12],a[14])).find(y=>y!==undefined)
      if(!y||y<=.069)continue
      assert.ok(a[13]>=y-.061,name+' below the floor at '+[a[12],a[14]])
      raised++
    }
    assert.ok(raised>=14)
  }
})

test('The filmed Brubakers walk from Subway past the mobile pickup stays clear in both directions',()=>{
  const lane=[[-5.072,14.501],[-5.053,17.014],[-4.734,19.552],[-4.662,21.536],[-4.888,23.990],
    [-5.432,26.447],[-6.941,27.999],[-11.017,29.613],[-15.654,31.7],[-19.81,33.648],
    [-21.766,34.81],[-26.636,36.794],[-31.456,37.638]]
  both(via(lane.map(p=>east(...p))))
})

test('the Great Hall walking tour fits around the six low tables and under the corner skylights',()=>{
  both(via([[-47.58,-8.43],[-51.38,-6.174],[-53.659,-4.617],[-55.895,-3.125],[-59.254,-.101],[-61.664,2.75],[-63.889,5.736]]))
  assert.ok(main.headroom(-57,1)>7.5&&main.headroom(-57,1)<7.91)
  assert.ok(main.headroom(-70,1)<2.75)
  const upper=floor(slc,2)
  assert.equal(upper.inside(-58,2),false)
  assert.equal(upper.inside(-59,18),true)
})

test('the Great Hall and marketplace seats have usable approaches and do not overlap diners',()=>{
  const hall=([x,z])=>x> -68.55&&x< -48.29&&z> -8.131&&z<12.136
  const market=p=>{
    const [u,v]=inEast(...p)
    return u> -35.644&&v>28.668&&v<65.823&&u>Math.min(-31.4,-34.1+.67*(v-41.16))
  }
  const places=actions(main).filter(p=>p.seat!==undefined)
  const selected=p=>hall(p)||market(p)
  const centre=p=>main.toRoom([p.x,p.z])
  const chairs=places.filter(p=>selected(centre(p)))
  assert.ok(chairs.filter(p=>hall(centre(p))).length>=30)
  assert.ok(chairs.filter(p=>market(centre(p))).length>=260)
  for(const q of rowRoutes(main,chairs,.19))assert.ok(q.positions.length,'blocked '+q.centre)
  const positions=chairs.map(centre)
  for(const p of main.patrons){
    if(!['dining','seated'].includes(p.type))continue
    const local=main.toRoom(p.p)
    if(selected(local))positions.push(local)
  }
  for(const [i,p] of positions.entries())for(let j=0;j<i;j++)
    assert.ok(Math.hypot(p[0]-positions[j][0],p[1]-positions[j][1])>(hall(p)?.865:.478),'crowded '+p+' and '+positions[j])
})

test('the eight courtyard tables clear the PAC squash courts and are on the walkable deck',()=>{
  const points=[...new Set([...site.points.cells.values()].flat())].filter(p=>{
    const [u,v]=pacAt(p.x,p.z)
    return p.seat!==undefined&&u> -38&&u< -7&&v>34&&v<58
  })
  assert.equal(points.length,32)
  for(const {x,y,z} of points){
    assert.ok(!plan.at(x,z),'inside wall '+[x,z])
    assert.ok(Math.abs(phys.height(x,z)-y)<.142,'floating seat '+[x,y,z])
  }
})

test('the Brubakers back doors open from the PAC courtyard and return closed',()=>{
  const doors=main.group.children.filter(o=>o.name==='Food court inner door')
  assert.equal(doors.length,2)
  const entry=[-24.628,-21.173]
  both([entry,...via([[-24.662,-16.614],[-24.772,-12.966],[-24.762,-8.564],[-20.853,-6.534],[-19.234,-5.328]])])
  for(const [v,open] of [[-15.253,true],[-18.437,false],[-10.801,true],[-7.345,false]]){
    const [x,z]=unionWorld(-24.772,v)
    for(let j=0;j<75;j++)main.activity.tick(.02,{x,y:main.y,z})
    for(const d of doors)assert.ok(Math.abs(Math.abs(d.rotation.y+Math.PI/2)-(open?1.554:0))<.01)
  }
})

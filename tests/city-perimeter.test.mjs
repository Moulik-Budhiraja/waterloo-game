import test from 'node:test'
import assert from 'node:assert/strict'
import {plan,phys,ground,data,where,interior} from './world.mjs'
import {walk} from './routes.mjs'
import {approaches,actions} from './activity.mjs'
import {surveyRoom} from '../tools/shops-check.mjs'
import {insideWorld,local,inRing,winding,segments,distSq} from '../src/geo.ts'
import {albertTenants,DEPOT,ROYALE,GLADIATOR,BOWL,IN_OUT,UNIVERSITY_131,ALBERT_222,ALBERT_228} from '../src/city-albert-plan.ts'
import {corridor} from '../tools/streets.mjs'

const shell=id=>plan.layouts.find(l=>l.b.id===id).b
test('all five street-side units sit inside both their podiums and the world boundary',()=>{
  for(const t of albertTenants){
    const l=where(t.id),r=interior(l)
    const base=plan.layouts.find(q=>q.b.city?.retail?.includes(t.id)).b
    const level=base.city.stores
    assert.equal(l.b.shop,t.name)
    assert.ok(Math.abs(l.b.base+l.b.h-base.base-level.h)<.0011,t.name)
    for(const p of l.b.p)assert.ok(insideWorld(...p,1),t.name+' beyond the walk boundary')
    for(const [a,b,width,yaw] of segments(l.b.p,true))for(let i=.131;i<width;i+=.251){
      const p=local(...a,yaw,i,-.049)
      assert.ok(inRing(...p,base.p)&&!level.rings.some(r=>inRing(...p,r)),t.name+' overlaps the lobby near '+p)
    }
    assert.ok(winding(l.b.p)<-89)
    assert.deepEqual(surveyRoom(l,plan).outside,[])
    for(const d of l.doors){
      const path=[-1.969,-.877,1.461].map((s,j)=>[...r.toRoom(local(d.x,d.z,d.yaw,0,s)),...j===2?[]:[t.id,1]])
      walk(path,1)
      walk(path.reverse(),1)
      for(const v of [.346,.891,1.381,1.911]){
        const [x,z]=local(d.x,d.z,d.yaw,0,v)
        assert.ok(!phys.blocked(x,ground.at(x,z)+.163,z,.29),t.name+' exterior')
        assert.ok([2,3,4,5,8].includes(ground.surface(x,z)),t.name+' doorstep')
      }
    }
  }
  for(const [id,y] of [[ALBERT_222,10.968],[ALBERT_228,13.419]]){
    const b=shell(id)
    assert.ok(b.h>39&&b.city.parts[0].from===y)
  }
})

test('shop customers can reach all table seats, tills and drink machines from the street',()=>{
  const counts=new Map([[DEPOT,14],[ROYALE,32],[GLADIATOR,51],[BOWL,24],[IN_OUT,0]])
  for(const t of albertTenants){
    const r=interior(where(t.id)),list=actions(r),seats=list.filter(p=>p.seat!==undefined)
    assert.ok(seats.length>=counts.get(t.id),t.name)
    assert.equal(list.filter(p=>p.run||p.product).length,3)
    for(const {point,centre,positions} of approaches(r,list)){
      assert.ok(positions.length>=(point.seat===undefined?20:3),t.name+' '+point.label+' at '+centre+' '+positions.length)
      assert.ok(insideWorld(point.x,point.z,.4))
    }
  }
})

test('equipment turns in the kitchens and the cold drink dispenser can be reused',()=>{
  for(const [id,name,read] of [[DEPOT,'Pizza conveyor',o=>o.position.x],[ROYALE,'Chicken rotisserie',o=>o.rotation.y],
    [ROYALE,'Lamb rotisserie',o=>o.rotation.y],[IN_OUT,'Ice mixer',o=>o.rotation.z]]){
    const r=interior(where(id)),part=r.group.getObjectByName(name),a=read(part)
    r.activity.tick(.817,{})
    assert.ok(Math.abs(a-read(part))>.084,name)
  }
  const r=interior(where(IN_OUT)),p=actions(r).find(p=>p.run)
  const cup=r.group.getObjectByName('Slush cup'),tap=r.group.getObjectByName('Slush stream')
  // The push motion stands at the action point, facing its inward normal.
  assert.equal(p.motion,'push')
  assert.ok(Math.cos(p.yaw+Math.PI-r.yaw)>.99)
  assert.ok(!r.barriers.blocked(p.x,p.y+.112,p.z,.29,1.74))
  for(let i=0;i<2;i++){
    const notes=[]
    p.run((...args)=>notes.push(args))
    r.activity.tick(.661,{})
    const at=cup.position.z
    assert.ok(cup.visible&&tap.visible&&notes.length>2)
    r.activity.tick(1.634,{})
    assert.ok(cup.visible&&!tap.visible&&cup.position.z>at+.165)
    r.activity.tick(1.963,{})
    assert.ok(!cup.visible&&!tap.visible)
  }
})

test('131 University has a clear undercroft and a row of young trees on its lawn',()=>{
  const tower=shell(UNIVERSITY_131),row=tower.city.stores.rows.find(r=>r.from===4)
  for(let u=-16.625;u<16.671;u+=.182){
    const [x,z]=local(row.x,row.z,row.yaw,u,1.586)
    assert.ok(!phys.blocked(x,ground.at(x,z)+.224,z,.286),'Arcade blocked near '+[x,z])
  }
  for(const [x,z] of [[586.68,-268.88],[590.81,-261.82],[594.84,-255.39],[599.07,-247.72],[599.19,-239.51]])
    assert.ok(data.trees.some(([a,b,h])=>Math.hypot(a-x,b-z)<.64&&h>=3&&h<=7),'Tree missing at '+[x,z])
})

test('the path along Albert follows the rebuilt verges and avoids the overhead poles',()=>{
  const {guide}=corridor('albert')
  const paths=data.streets.filter(r=>r.type==='foot'&&r.p.some(p=>Math.hypot(p[0]-774,p[1]+518)<170))
  const d=q=>Math.sqrt(Math.min(...paths.flatMap(r=>Array.from(segments(r.p),([a,b])=>distSq(...q,a,b)))))
  // Independent control points picked on the bright concrete in the
  // July 2025 flight, away from the bends used to build the lines.
  for(const point of [[494,12.81],[552,13.09],[588,8.421],[621,12.635],[662,12.741],
      [714,11.16],[529,-4.118],[570,-7.449],[615,-7.611],[688,-7.472]]){
    assert.ok(d(guide.at(...point))<.442,'Wrong edge at '+point)
  }
  for(const p of data.streetPlan.posts){
    if(!['power','utility'].includes(p[3]))continue
    const [s,v]=guide.nearest(p[0],p[1])
    if(s>480&&s<690&&v>5&&v<14)assert.ok(d(p.slice(0,2))>1.117,'Pole on the footway '+p)
  }
})

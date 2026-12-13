import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshLambertMaterial,Ray,Vector3} from 'three'
import {data,plan,labels,ground,phys} from './world.mjs'
import {Batch} from '../src/mesh.ts'
import {footprint} from '../src/layout.ts'
import {Grid,bounds,inRing,midpoint,segments,distSq,local,CENTER,RADIUS} from '../src/geo.ts'
import {citySkin,cityOutline} from '../src/city-skin.ts'
import {CitySkyline} from '../src/city-skyline.ts'
import {homeEntries,homes} from '../src/city-homes.ts'
import {lobbyDoor} from '../src/city-entries.ts'
import {passageFrame} from '../src/city-passages.ts'
import {atPoint} from '../tools/city-verify.mjs'
import survey from '../tools/city-survey.json' with {type:'json'}
import addresses from '../tools/city-address.json' with {type:'json'}
import {addressNumbers} from '../tools/city-address.mjs'

const shells=plan.layouts.filter(l=>l.b.city)
const radius=b=>Math.hypot(...midpoint(b.p).map((x,i)=>x-CENTER[i]))
const block=id=>data.blocks.find(b=>b.id===id)
const solid=(b,x,z)=>footprint(b,x,z)

test('street housing remains separate from shops and campus interiors throughout the playing area',()=>{
  const nearby=shells.filter(l=>radius(l.b)<=RADIUS)
  assert.ok(nearby.length>520)
  for(const {b} of shells){
    assert.ok(!b.shop&&!b.visit,'A city shell closed a public venue at '+b.id)
    assert.ok(b.h>(b.lifted??0)&&b.levels>=1,'Invalid volume at '+b.id)
  }
  const grid=new Grid(31)
  for(const b of data.blocks){
    if(b.lifted||radius(b)>RADIUS+190)continue
    const [x0,z0,x1,z1]=bounds(b.p),[x,z]=midpoint(b.p)
    for(const q of new Set(grid.around(x,z,Math.max(x1-x0,z1-z0)+1))){
      if(!b.city&&!q.city)continue
      const [a,c,d,e]=bounds(q.p)
      let area=0
      for(let u=Math.max(a,x0)+.125;u<Math.min(d,x1);u+=.25){
        for(let v=Math.max(c,z0)+.125;v<Math.min(e,z1);v+=.25){
          if(solid(q,u,v)&&solid(b,u,v))area+=.0625
          if(area>1)assert.fail('Overlapping city blocks '+b.id+' and '+q.id)
        }
      }
    }
    grid.addBox(b,bounds(b.p))
  }
})

test('the tower bases, upper floors and setbacks follow the surveyed streets',()=>{
  const icon=block(553423731),society=block(957225261),albert=block(1173519103)
  assert.equal(icon.city.parts.length,2)
  assert.deepEqual(atPoint(icon,232,-727),[76.92,25])
  assert.equal(atPoint(icon,282,-635)[1],25)
  assert.equal(atPoint(icon,251,-676)[1],6)
  assert.deepEqual(society.city.parts.map(t=>t.levels+society.city.podium[0]),[20,23])
  assert.equal(atPoint(society,297,-750)[1],6)
  assert.equal(albert.city.parts.length,2)
  assert.equal(atPoint(albert,761,-491)[1],6)
  assert.equal(block(1086329663).levels,25)
  for(const id of [741764664,741764665,438272086,760090114,1200703036])assert.ok(block(id).levels>=12)
  for(const {b} of shells)for(const t of b.city.parts??[]){
    assert.ok(t.h>t.from&&t.h<=b.h&&t.from>=(b.lifted??0))
    for(const [a,,width,angle] of segments(t.p,true))for(let i=0;i<width;i+=.21){
      const p=local(...a,angle,i,0)
      if(!inRing(...p,b.p)){
        const d=Math.min(...Array.from(segments(b.p,true),([a,b])=>distSq(...p,a,b)))
        assert.ok(d<.014**2,'Unsupported tower at '+b.id+' on '+p)
      }
    }
  }
  const publicCounts=shells.filter(({b})=>survey[b.id]?.[0]>0)
  const close=publicCounts.filter(({b})=>Math.abs(survey[b.id][0]-b.levels)<=1)
  assert.ok(publicCounts.length>165&&close.length>=.96*publicCounts.length)
})

test('narrow two-storey units, their garages and the surveyed tree canopies remain distinct',()=>{
  const homes=shells.filter(q=>q.b.id>=837001084&&q.b.id<=837001130&&q.b.kind==='house')
  assert.equal(homes.length,32)
  for(const {b} of homes)assert.ok(b.levels===2&&b.h>8&&b.city.form?.rise>2)
  assert.ok(block(837001088).h<5)
  assert.ok(block(799387291).h<5)
  assert.ok(block(141712447).levels===3&&block(141712447).h<11)
  assert.equal(block(799387242),undefined,'The pool west of the pavilion is at grade')
})

test('homes, garage bays and lobbies have distinct clear approaches from the street',()=>{
  const types={garage:0,home:0,lobby:0}
  for(const l of shells){
    const {b}=l,c=b.city
    if(b.lifted||Math.hypot(l.origin[0]-CENTER[0],l.origin[1]-CENTER[1])>RADIUS)continue
    for(const e of l.edges){
      const small=homes.has(c.style)
      const doors=small?homeEntries(b,e):[lobbyDoor(b,e)].filter(Boolean)
      let last=-Infinity
      for(const door of doors){
        assert.ok(last<=door.x-door.w*.5,'Overlapping doors at '+b.id)
        last=door.x+door.w*.5
        const at=v=>local(e.x,e.z,e.yaw,door.x,v)
        types[door.garage?'garage':small?'home':'lobby']++
        assert.ok([.35,.7].some(v=>ground.surface(...at(v))!==1),'No approach at '+b.id)
        const eave=b.base+b.h-(c.form?.rise??0)
        assert.ok(eave-ground.at(...at(.22))>=2.4,'Insufficient headroom at '+b.id)
        if(door.garage){
          const grade=ground.at(...at(.15))
          for(const side of [-.5,.5]){
            const p=local(e.x,e.z,e.yaw,door.x+side*door.w,.15)
            assert.ok(Math.abs(grade-ground.at(...p))<.163,'Uneven garage sill at '+b.id)
          }
        }
        for(let i=0;i<4;i++){
          const [x,z]=at(.51+i*.39)
          if(phys.blocked(x,ground.at(x,z)+.28,z,.24))assert.fail('Obstruction at '+b.id+' near '+[x,z])
        }
      }
    }
  }
  assert.ok(types.garage>240&&types.home>430&&types.lobby>110)
  assert.ok(data.streets.filter(l=>l.type==='driveway').length>220)
})

test('verified civic numbers face the street without a wall, fin or cornice in front',()=>{
  const register=addressNumbers(data.blocks,addresses)
  const numbered=shells.filter(l=>l.b.city.number)
  assert.ok(numbered.length>385)
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3()
  for(const l of numbered){
    const number=l.b.city.number
    assert.equal(number,register[l.b.id]?.[2])
    const m=new Batch(),letters=[],rays=[]
    citySkin(m,l,plan,{poster:{sign(m,text,x,y,z,w,h,yaw,bg,fg,style){
      if(style!=='civic')return
      letters.push(text)
      const origin=new Vector3(...m.world(x,y,z))
      const outward=new Vector3(...m.world(x,y,z+1)).sub(origin)
      rays.push(new Ray(origin,outward))
    }}},true)
    assert.equal(letters.join(''),number,'Missing number at '+l.b.id)
    for(let i=0;i<m.indices.length;i+=3){
      a.fromArray(m.positions,3*m.indices[i])
      b.fromArray(m.positions,3*m.indices[i+1])
      c.fromArray(m.positions,3*m.indices[i+2])
      for(const ray of rays)if(ray.intersectTriangle(a,b,c,false,hit)&&hit.distanceTo(ray.origin)<1.63){
        assert.fail('Civic number obscured at '+l.b.id)
      }
    }
  }
})

test('the old excavation at 330 Phillip has a level entrance and parking courtyard',()=>{
  const tower=block(553423731)
  assert.ok(Math.abs(tower.base-8.27)<.31)
  if(!tower.lifted){
    assert.equal(tower.city.number,'330')
    assert.ok(Math.hypot(tower.city.front[0]-268.50,tower.city.front[1]+626.55)<.75)
  }
  for(let u=-27;u<51;u+=.92)for(let v=-68;v<72;v+=1.37){
    const at=(x,z)=>ground.at(...local(260,-682,.494,x,z))
    const h=at(u,v)
    assert.ok(h>7.29&&h<10.39,'Unfilled cut at '+[u,v])
    assert.ok(Math.abs(at(u+1,v)-h)<.219&&Math.abs(at(u,v+1)-h)<.219)
  }
})

test('covered routes stay walkable from the street through to the court, with solid piers and walls',()=>{
  for(const id of [553423731,693974822,741767828,741767829]){
    const b=block(id),q=b.city.ground
    assert.ok(q?.p&&q.rings.length>=2)
    const {at,length}=passageFrame(q.p)
    const tracks=b.city.style==='icon'?[-5.26,-1.26,0,1.26,5.26]:[-1.08,0,1.08]
    for(const v of tracks)for(let u=-2;u<length+2;u+=.2){
      const [x,z]=at(u,v),y=ground.at(x,z)
      assert.ok(!plan.at(x,z)&&!phys.blocked(x,y+.061,z,.389,2.073),'Blocked passage at '+[id,u,v])
      assert.ok(ground.surface(x,z)!==1&&Math.abs(y-ground.at(...at(u+.2,v)))<.036)
    }
    for(const side of [-1,1]){
      const [x,z]=at(length*.5,side*q.half)
      assert.ok(phys.blocked(x,ground.at(x,z)+.061,z))
      const inner=plan.at(...at(length*.5,side*(q.half+.27)))?.b.id
      assert.ok(inner===id||b.city.retail?.includes(inner),'Missing backing wall at '+id)
    }
    for(const p of q.rings.slice(2)){
      assert.equal(plan.at(...midpoint(p))?.b.id,id)
      assert.ok(phys.blocked(p[0][0],b.base+.37,p[0][1]))
    }
  }
})

test('roof changes, walls, balconies and eaves have finite outward faces at every detail level',()=>{
  for(const l of shells){
    const {b}=l
    for(const level of b.h>=12?[0,1,2]:[1,2]){
      const m=new Batch()
      if(level===0)cityOutline(m,l)
      else citySkin(m,l,plan,labels,level===2)
      const p=m.positions,n=m.normals,t=m.indices
      assert.ok(p.length>0&&p.length===n.length&&m.uvs.every(Number.isFinite))
      assert.ok(m.colors.every(Number.isFinite)&&p.every(Number.isFinite))
      for(let i=0;i<t.length;i+=3){
        const a=t[i]*3,c=t[i+1]*3,d=t[i+2]*3
        const ux=p[c]-p[a],uy=p[c+1]-p[a+1],uz=p[c+2]-p[a+2]
        const vx=p[d]-p[a],vy=p[d+1]-p[a+1],vz=p[d+2]-p[a+2]
        const face=(uy*vz-uz*vy)*n[a]+(uz*vx-ux*vz)*n[a+1]+(ux*vy-uy*vx)*n[a+2]
        // Cylinder caps share the side vertices and their radial normals.
        const cap=uy===0&&vy===0&&n[a+1]===0&&Math.abs(uz*vx-ux*vz)>1e-9
        if(!cap&&!(face>1e-9))assert.fail('Bad city face, block '+b.id+', detail '+level+', triangle '+i/3)
      }
    }
  }
})

test('the distant skyline is a single reusable mesh and releases each tower to the nearby model',()=>{
  const scene=new Group(),material=new MeshLambertMaterial()
  const skyline=new CitySkyline(plan,{walls:material},scene)
  const l=shells.find(l=>l.b.id===553423731),m=new Batch()
  cityOutline(m,l)
  assert.equal(scene.children.length,1)
  const g=scene.children[0].geometry,vertices=g.attributes.position
  const count=(x,z,live=new Map())=>{skyline.update(x,z,live);return g.drawRange.count}
  const far=count(-360,-382)
  assert.ok(far>m.indices.length)
  assert.equal(far-count(-360,-382,new Map([[l,{}]])),m.indices.length)
  assert.equal(count(-360,-382),far)
  assert.equal(count(5000,5000),0)
  assert.equal(count(-360,-382),far)
  assert.equal(g.attributes.position,vertices)
  g.dispose()
  material.dispose()
})

import {servedComponents} from '../tools/survey/egress.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBasicMaterial} from 'three'
import {plan,phys,where,venues,interior,navigation,labels} from './world.mjs'
import {walk} from './routes.mjs'
import {Room,storeys} from '../src/room.ts'
import {buildInterior,Interiors} from '../src/interiors.ts'
import {Chase} from '../src/camera.ts'
import {Walker,Physics} from '../src/physics.ts'
import {local} from '../src/geo.ts'
import {northRow,westRow,EAST_FRONT} from '../src/plaza.ts'

test('turning back to a shop can reuse a hidden room briefly without delaying travel or a floor change',()=>{
  for(const mobile of [false,true]){
    const fixture=(n=1)=>{
      const plan={paths:[],at:()=>undefined,blocks:{around:()=>[]}}
      const rooms=new Interiors({plan},{},mobile),list=[]
      rooms.unload=r=>{rooms.live.delete(r.l);r.released=true}
      for(let i=0;i<n;i++){
        const l={b:{id:800000+i,shop:'Shop'},doors:[{x:100,z:0}]}
        const r={l,ground:true,level:1,setVisible(value){this.visible=value}}
        rooms.live.set(l,r)
        rooms.detailRooms.add(l)
        list.push(r)
      }
      const scan=(elapsed,x=0,snap=false)=>rooms.scan({x,y:0,z:0,elapsed},snap)
      return {rooms,list,scan}
    }
    const {rooms,list,scan}=fixture(16)
    list[1].l.b={id:382735686,ref:'PSE'}
    list[1].layers=[list[1]]
    scan(1)
    assert.ok(list.every(r=>r.visible))
    rooms.detailRooms.clear()
    scan(1.2)
    assert.equal(rooms.live.size,14)
    assert.equal(rooms.live.get(list[1].l),list[1])
    assert.ok([...rooms.live.values()].every(r=>!r.visible))
    const first=list[0]
    assert.equal(rooms.load(first.l,1),first)
    rooms.detailRooms.add(first.l)
    scan(3.5)
    assert.equal(first.visible,true)
    rooms.detailRooms.clear()
    scan(4.3)
    assert.deepEqual([...rooms.live.values()],[first])
    assert.equal(first.visible,false)
    scan(6.9)
    assert.equal(rooms.live.size,0)
    for(const action of ['turn','leave','travel','timeout','other floor','joined']){
      const {rooms,list:[r],scan}=fixture()
      r.l.b={id:382735686,ref:'PSE'}
      r.l.doors[0].x=373.2
      r.layers=[r]
      if(action==='other floor')r.level=2
      scan(1)
      rooms.detailRooms.clear()
      if(action==='joined')r.joined={l:{}}
      scan(action==='timeout'?4.26:3.7,action==='leave'?4:0,action==='travel')
      if(action==='turn'){
        assert.equal(r.visible,false)
        assert.equal(rooms.load(r.l,1),r)
        rooms.detailRooms.add(r.l)
        scan(4)
        assert.equal(r.visible,true)
      }else assert.equal(r.released,true,action)
    }
    for(const action of ['walk','travel','snap while visible','upper floor','connected floors','joined','ordinary building','distant']){
      const {rooms,list:[r],scan}=fixture()
      if(action==='upper floor')r.ground=false
      if(action==='connected floors')r.layers=[r]
      if(action==='ordinary building')delete r.l.b.shop
      if(action==='distant')r.l.doors[0].x=150
      scan(1)
      if(action==='snap while visible')scan(1.01,0,true)
      if(action==='joined')r.joined={l:{}}
      rooms.detailRooms.clear()
      scan(1.2,action==='walk'?4:0,action==='travel')
      assert.equal(r.released,true,action)
    }
  }
})

test('shops and campus rooms release temporary columns without losing geometry or retained views',t=>{
  if(!ArrayBuffer.prototype.resize)return t.skip('Resizable buffers unavailable')
  for(const name of ['Lazeez Shawarma','HH'])for(const access of ['scan','view','arrays']){
    let live,copy
    const rooms=new Interiors(phys,{...labels,material:()=>new MeshBasicMaterial(),lights:{acquire({m}){
      copy=m.coordinates(0)
      live=access==='arrays'?{positions:m.positions,normals:m.normals}:m.coordinates(access==='scan'?'scan':undefined)
      return {ready:Promise.resolve(),release(){}}
    }}})
    const r=rooms.load(where(name))
    const {position,normal}=r.body.attributes
    if(access==='scan'){
      assert.equal(live.positions.buffer.byteLength,0)
      assert.equal(live.normals.buffer.byteLength,0)
    }
    assert.ok(copy.positions.length>6144)
    assert.deepEqual(position.array,new Float32Array(copy.positions))
    assert.deepEqual(normal.array,new Float32Array(copy.normals))
    rooms.unload(r)
    rooms.glass.dispose()
    if(access!=='scan')for(const key of ['positions','normals'])assert.deepEqual(Array.from(live[key]),Array.from(copy[key]))
  }
})

// Some vestibules turn before the end of the 2.2 m clearance probe.
// Trace each branch in coordinates relative to the sill. Require both
// directions with a moving player as well as the sampled clearance.
function entranceTurns(ref,edge){
  if(ref==='DC'&&[7,27].includes(edge))
    return [-1,1].map(side=>[[0,1.1],[0,-1.018],[side*1.182,-1.018]])
  if(ref==='EC3'&&edge===2)
    return [[[0,1.1],[0,-.692],[-.671,-.788],[-.671,-4.269]]]
}
function proveTurn(r,door,turn){
  const path=turn.map(([u,v])=>local(door.x,door.z,door.yaw,u,v))
  for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],[dx,dz]=[path[j][0]-x,path[j][1]-z]
    const steps=Math.ceil(Math.hypot(dx,dz)/.106),y=r.y+(door.rise||0)+.16
    for(let k=0;k<=steps;k++){
      const u=x+dx*k/steps,v=z+dz*k/steps
      assert.ok(!r.barriers.blocked(u,y,v,.31,1.72)&&!phys.blocked(u,y,v,.31,1.72)&&!phys.wet(u,v),
        r.l.b.ref+' door '+door.edge+' blocked at '+r.toRoom([u,v]))
    }
  }
  const route=path.map((p,j)=>[...r.toRoom(p),...(j?[r.l.b.ref,r.level]:[])])
  for(const dir of [route,route.toReversed()])walk(dir,r.level,w=>w.outdoor=phys.outdoor)
}

test('all public floors have a connected walkable route to their exits or lift',()=>{
  let stops=0,floors=0
  const failed=[]
  for(const l of venues)for(const level of storeys(l)){
    const tag=(l.b.shop||l.b.ref||l.b.name)+' '+level
    const r=interior(l,level),nav=navigation(r,l.b.shop?.16:.29)
    if(!(nav.components[nav.main]>=7))failed.push(tag+' too little accessible space')
    const served=servedComponents(r,nav)
    if(nav.targets.some(p=>!served.has(nav.component(p,.368))))failed.push(tag+' disconnected exit')
    if(storeys(l).length>1){
      // A narrow strip behind a railing can contain both elevator checks
      // while still trapping the player. Reach the main area of the floor.
      if(nav.components[nav.main]<Math.max(...nav.components)*.95)failed.push(tag+' lift in an isolated pocket')
      if(l.b.ref==='EV2'||l.b.ref==='B2'){
        const access=l.b.ref==='EV2'?'EV1':'B1'
        assert.ok(r.stairs.length&&l.joints.some(j=>j.level===level&&j.peer.b.ref===access))
      }else if(!r.lift||!r.lift.stops.includes(level))failed.push(tag+' missing elevator')
      else for(const d of [0,1.59]){
        const {x,z,angle}=r.lift
        const [u,v]=local(x,z,angle,0,d)
        if(r.barriers.blocked(u,r.y+.16,v,.31,1.72)||phys.walls.blocked(u,r.y+.16,v,.31,1.72))failed.push(tag+' lift obstructed')
      }
    }
    if(r.ground)for(const door of l.doors){
      const turns=entranceTurns(l.b.ref,door.edge)
      if(turns){
        for(const turn of turns)proveTurn(r,door,turn)
        continue
      }
      for(let t=-2.2;t<1.1;t+=.117){
        const [u,v]=local(door.x,door.z,door.yaw,0,t)
        if(r.barriers.blocked(u,r.y+(door.rise||0)+.16,v,.31,1.72)||phys.blocked(u,r.y+(door.rise||0)+.16,v,.31,1.72)||phys.wet(u,v)){
          failed.push(tag+' door blocked '+t.toFixed(2)+' m from sill');break
        }
      }
    }
    floors++;stops+=nav.targets.length
  }
  assert.deepEqual(failed,[])
  assert.ok(floors>=233&&stops>=352,'Public levels missing')
})
test('verified storefronts and door positions track the retail boundaries',()=>{
  for(const shop of [...northRow,...westRow]){
    const l=where(shop.id),d=l?.doors[0]
    assert.equal(l?.b.shop,shop.name)
    assert.ok(Math.abs(l.size[0]-(shop.right-shop.left))<.02||l.b.shop==='Sweet Dreams Teashop'||l.b.shop==='Hakka Nation',shop.name)
    assert.ok(Math.abs(d.w-shop.width)<.04,shop.name+' door width')
    assert.ok(Math.abs(d.t+shop.left-shop.door)<.125||shop.name==='Rani Chettinad',shop.name+' door centre')
  }
  const row=EAST_FRONT.map(where)
  for(let i=1;i<row.length;i++){
    assert.deepEqual(row[i-1].b.p[1],row[i].b.p[0])
    assert.deepEqual(row[i-1].b.p[2],row[i].b.p.at(-1))
  }
  // Two glazed bays measured between the three soffit posts of units 7 and 8.
  assert.ok(Math.abs(where('Nuri Village').size[0]-9.23)<.075)
  assert.ok(where('The Alley').size[0]<6)
  assert.ok(where('Zhangliang Spicy Hotpot').doors[0])
})
test('location-specific details are present in the model and the graphics atlas',()=>{
  const atlas=JSON.parse(readFileSync(new URL('../public/assets/signs.json',import.meta.url)))
  const layouts={
    'Lazeez Shawarma':['Lazeez wallpaper','Proudly Canadian','Cola clock','Delicious'],
    'Sweet Dreams Teashop':['Ink panels','Raspberry'],
    'Campus Pizza':['Pizza deals','Campus slice menu'],
    'The Alley':['Stag wall','Alley menu'],
    'Izna Poke Plus':['Izna chalk','Poké menu'],
    'Zhangliang Spicy Hotpot':['Zhangliang menu'],
    'Kabob Hut':['Persia 1','Kabob grill'],
    "Harvey's":['Harveys badge 1','Harveys menu 1'],
    'Sowon':['Han River','Han night']
  }
  for(const [name,required] of Object.entries(layouts)){
    const seen=new Set()
    const r=new Room(where(name),plan,{poster:{sign(m,k,x,y,z,w,h,a,bg,fg,style,sub){
      seen.add(k);assert.ok(atlas[[k,bg,fg,style,sub].join('|')],name+' missing '+k)
    }}})
    buildInterior(r)
    for(const label of required)assert.ok(seen.has(label),name+' lost '+label)
  }
})
test('camera follows through doorframes and stays out of the prep area',()=>{
  const world=new Physics(plan)
  for(const [name,localPos,turn,max] of [
    ['Sowon',[.912,6.419],.073,1.726],
    ['The Alley',[.627,6.864],.103,1.47],
    ["Harvey's",[-.318,-1.739],3.17,1.043]
  ]){
    const l=where(name),r=interior(l)
    world.current=l;world.furniture=r.barriers;world.sight=r.sight;world.ceiling=r.y+r.h
    const [x,z]=r.world(...localPos)
    const chase=new Chase(),p=new Walker()
    chase.place(l.yaw+turn,.139);p.teleport(x,r.y,z,l.yaw+turn)
    chase.tick(.016,p,world,true)
    assert.ok(chase.arm<=max&&chase.arm>.31,name+' camera distance was '+chase.arm)
    assert.equal(plan.at(chase.camera.position.x,chase.camera.position.z),l,name+' camera outside')
  }
})

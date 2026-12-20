import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {Group,MeshBasicMaterial,PerspectiveCamera} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {interior,where,labels} from '../../../tests/world.mjs'
import {local} from '../../../src/geo.ts'
import {parent,frames,westFrames,resolveDoor,enabled,previewFloor,separate,openings,fallback} from '../../../src/things/room-plates/inventory.ts'
import {hallBatch} from '../../../src/things/room-plates/detail.ts'
import {floorSurvey} from '../../../src/things/room-plates/floor.ts'
import {bearing,overlaps,railBarrier} from '../../../src/things/room-plates/support.ts'
import {projection,samplePlan,directory,departments,turn,direction,caption} from '../../../src/things/room-plates/layout.ts'
import {panelFace,destinations} from '../../../src/things/room-plates/maps.ts'
import {costFor,readAsset,shapesFor,socketsFor} from '../../../src/things/asset-pipeline/index.ts'
import {readRooms} from '../campus-room-registry/release.mjs'

const path='public/assets/things/room-plates/'
const json=file=>JSON.parse(readFileSync(file))
const font=json(path+'inter.json')
const measure=(s,cap)=>[...s].reduce((n,c)=>n+font.rows[c][0],0)*cap/font.cap
const close=(a,b,t=.00001)=>assert(Math.abs(a-b)<t,a+' vs '+b)
const draft=process.env.PLATE_DRAFT

test('Reader axes, uniform scale, north and degenerate extents',()=>{
  for(const a of [0,Math.PI/2,-Math.PI/2,.463022251]){
    const m=samplePlan(a)
    close(m.disc[0],0);close(m.disc[1],0)
    close(m.branch[0],60);close(m.branch[1],30)
    close(m.scale,6)
  }
  for(const [w,h,x,y] of [[140,90,840,540],[70,90,420,540],[140,45,840,270]]){
    const rim=[[0,0],[w,0],[w,h],[0,h]]
    const map=projection(rim,[w/2,h/2],0)
    assert.deepEqual([map.width,map.height],[x,y])
    assert.deepEqual(map.point(rim[0]),[-x/2,y/2])
    assert.deepEqual(map.point(rim[2]),[x/2,-y/2])
    assert.throws(()=>projection(rim,[141,5],0),/off the floor/)
  }
  for(const bad of [[],[[1,2],[1,3]],[[NaN,0],[5,2]]])assert.throws(()=>projection(bad,[0,0],0))
})

test('Directory grid, measured continuation, department cap and captions',()=>{
  const entries=Array.from({length:41},(_,i)=>({level:1,name:'Room '+String(i+1).padStart(2,'0'),
    id:String(i),number:String(1001+i),first:'Right'}))
  const bank=directory(entries.reverse(),measure)
  assert.deepEqual(bank.map(p=>p.length),[40,1])
  assert.deepEqual(bank[0][19],['1','Room 20','1020','Right'])
  assert.deepEqual(bank[0][20],['1','Room 21','1021','Right'])
  assert.deepEqual(bank[1][0],['1','Room 41','1041','Right'])
  assert.equal(directory([{...entries[0],name:'Computer Research Reading Room'}],measure)[0].length,2)
  const strip={parent,id:'one',level:1,kind:'office',date:'2026-12-20',width:.6,height:.12,distance:2}
  const candidates=[strip,{...strip,id:'two',level:2,kind:'reception'},{...strip,id:'lcd',kind:'display',level:3,installed:true}]
  for(const n of [0,1,2,3])assert.equal(departments(parent,candidates.slice(0,n)).length,Math.min(n,2))
  assert.deepEqual(departments(parent,candidates).map(c=>c.id),['lcd','two'])
  assert.deepEqual(departments(parent,[{...strip,width:1,height:.465}]),[])
  assert.throws(()=>departments(parent,candidates.map(c=>({...c,installed:true}))),/Noncompliant/)
  assert.equal(departments(parent,[{...strip,distance:2.001}]).length,0)
  assert.equal(caption('Mathematics','MATH',false,measure).cap,24)
  assert.deepEqual(caption('To the Davis Centre','DC',true,measure).lines,['To the Davis','Centre'])
  assert.deepEqual(caption('A very long destination with several words','DC',true,measure).lines,['DC'])
})

test('Signed turn boundaries, target and independent reverse checks, closure, stairs',()=>{
  const degrees=[-180,-151,-150,-31,-30,0,30,31,150,151,180]
  assert.deepEqual(degrees.map(turn),['u-right','u-left','left','left','straight','straight','straight','right','right','u-right','u-right'])
  assert.throws(()=>turn(NaN))
  const link=(from,to)=>({from,to,level:1,destination:to,open:true})
  const a=link('A','B'),b=link('B','DC'),back=link('DC','B')
  assert.equal(direction(a,b,back,'DC',-90).turn,'left')
  assert.equal(direction(a,b,back,'MC',-90),null)
  assert.equal(direction(a,b,link('DC','A'),'DC',90),null)
  for(const open of [false,true])assert.equal(!!direction(a,{...b,open},back,'DC',90),open)
  assert.equal(direction(a,{...b,level:2},back,'DC',0),null)
  assert.equal(direction(a,{...b,level:2,via:'lift'},back,'DC',0).via,'lift')
})

test('Metric GLBs, front-only ink, level budgets, detachable hardware and curled sheet',async()=>{
  for(const name of ['panel','paper','strip','shoe','rail']){
    const asset=readAsset(json(path+name+'/manifest.json'))
    for(const level of [0,1,2]){
      const state={instance:'test'},cost=costFor(asset,'printed',level,state,1)
      assert(cost.triangles<=[1000,400,100][level]&&cost.colourDraws<=[4,2,1][level])
      assert.deepEqual(shapesFor(asset,state),[])
      assert.deepEqual(socketsFor(asset,state)[0].center,[0,0,0])
      assert.equal(asset.levels[level].eligible,level===0)
      const file=readFileSync(path+name+'/printed-l'+level+'.glb')
      const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
      const [w,h]=asset.sources[0].dimensions
      let ink=0,tabs=0,top=0
      scene.traverse(o=>{
        if(!o.isMesh)return
        const {position:p,uv}=o.geometry.attributes
        if(o.material.name==='tape')tabs++
        for(let j=0;j<p.count;j++){
          if(uv.getX(j)<0)continue
          ink++
          close((uv.getX(j)-.5)*w,p.getX(j))
          close((.5-uv.getY(j))*h,p.getY(j))
          assert(p.getZ(j)>0)
          top=Math.max(top,p.getZ(j))
        }
      })
      assert.equal(ink>0,name!=='shoe'&&name!=='rail')
      if(name==='paper'){close(top,.00425);assert.equal(tabs,level===2?0:1)}
    }
  }
})

test('Private Davis floor, matched ranges, opaque support, plan coverage and stable IDs',{skip:!draft},()=>{
  const catalogue=readRooms(json(draft+'/release.json').revision,draft,{test:true})
  assert(!catalogue.coverage().manifest.complete)
  const h=catalogue.open(parent)
  enabled.add(labels);previewFloor.add(labels)
  try{
    const r=interior(where('DC'),1),before=r.m.indices.length
    separate(r,new MeshBasicMaterial())
    r.body=r.m.geometry();r.glazing=r.glass.geometry()
    assert.equal(r.m.indices.length+fallback.get(r).geometry.index.count,before)
    assert.equal(openings.get(r).length,161)
    for(const f of westFrames)assert.equal(resolveDoor(r,h,f).number,'1351')
    const {marks,gaps}=floorSurvey(r,h)
    assert.deepEqual(gaps,[])
    assert.equal(new Set(marks.map(m=>m.key)).size,marks.length)
    assert.deepEqual(marks.map(m=>m.key),floorSurvey(r,h).marks.map(m=>m.key))
    assert.equal(marks.length,98)
    assert.deepEqual(marks.filter(m=>m.kind==='washroom').map(m=>m.text).sort(),
      ['1920','1921','1925','1926','1934','1935'])
    const plans=marks.filter(m=>m.kind==='plan').map(m=>m.landing)
    const landings=marks.filter(m=>m.kind==='stair'&&m.landing).map(m=>m.landing)
    assert.deepEqual(landings,['1805','1806','1841A','1841B','1842A','1842B'])
    assert.deepEqual(plans,['1818','1819',...landings])
    assert.equal(marks.filter(m=>m.kind==='directory').length,3)
    assert.equal(marks.filter(m=>m.kind==='paper'||m.text==='1330').length,0)
    const hallRows=['1350','1351'].map(text=>({text,room:h.find(text,1).record.id}))
    for(const mark of marks){
      const mount=bearing(r,mark.site)
      assert(mount,mark.key)
      assert(mount.hits.every(hit=>Math.abs(hit)<.001))
      assert(!marks.some(m=>m!==mark&&overlaps(m.site,mark.site)),mark.key)
      if(mark.site.rail!==undefined){
        assert.equal(mount.feet.length,18)
        if(mark.kind==='plan'){
          const show=railBarrier(r,mark.site),[x,z]=r.world(6.7,-27.26)
          const blocked=()=>r.barriers.blocked(x,r.y+1.35,z,.1,.4)
          assert.equal(blocked(),false)
          show(true);show(true)
          assert(blocked())
          const [p,q]=r.barriers.adjust(x,r.y+1.35,z,.1,.4)
          assert(Math.hypot(p-x,q-z)>.04)
          show(false);show(false)
          assert.equal(blocked(),false)
        }
      }
      if(mark.kind==='directory'){
        const rows=destinations(mark.text,marks.concat(hallRows))
        assert.equal(directory(rows,measure).length,1)
      }
      if(mark.kind!=='plan')continue
      const art=panelFace(r,mark),{x,z,a}=mark.site
      const [u,v]=local(x,z,a,0,.9)
      close(art.reader[0],u);close(art.reader[1],v)
      const [east,south]=r.world(u,v)
      assert(!r.barriers.blocked(east,r.y+.14,south,.29,1.56))
      assert(art.width<=840.001&&art.height<=540.001)
      if(mark.landing==='1818'){
        close(x,9.367);close(z,-49.256);close(a,0)
        assert(!bearing(r,{...mark.site,z:z+.003}))
        assert(!bearing(r,{...mark.site,a:Math.PI}))
      }
    }
  }finally{h.release();enabled.delete(labels);previewFloor.delete(labels)}
})

test('Four identical Hall faces share submissions, but keep their independent attachments',async()=>{
  const file=readFileSync(path+'plate/printed-l0.glb')
  const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
  const releases=[],batch=hallBatch({domElement:{width:1440,height:900},getPixelRatio:()=>1},fn=>releases.push(fn))
  const full=batch.pack(scene)
  batch.root.addLevel(full,0)
  batch.root.addLevel(new Group(),1)
  const room=interior(where('DC'),1),origin=room.world(0,0)
  batch.root.position.set(origin[0],room.y,origin[1])
  batch.root.rotation.y=room.yaw
  batch.root.updateMatrixWorld()
  const c=new PerspectiveCamera(55,1.6)
  c.position.set(-1.6456958298042288,5.535,-325.5384700699128)
  c.updateMatrixWorld()
  batch.root.update(c)
  assert.equal(full.visible,false)
  c.position.x+=.1
  c.updateMatrixWorld()
  batch.root.update(c)
  assert.equal(full.visible,true)
  assert.equal(full.children.length,3)
  for(const removed of [true,false]){
    batch.sync(new Set(removed?[frames[0].id]:[]))
    assert(full.children.every(m=>m.count===(removed?3:4)))
  }
  for(const release of releases)release()
})

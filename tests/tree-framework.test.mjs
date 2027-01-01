import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {plan,phys} from './world.mjs'
import {Woods} from '../src/trees.ts'
import {Graphics} from '../src/graphics.ts'
import {spread,trunkRadius} from '../src/canopy.ts'
import {distSq} from '../src/geo.ts'
import {shapesFor,socketsFor,partsFor} from '../src/things/asset-pipeline/index.ts'
import {cells,sheet,CUT,SIDE} from '../src/things/tree-framework/blades.ts'
import {catalogue,dimensions,habits,skeleton,sprig,validateGraph,PARTS,SPRIGS} from '../src/things/tree-framework/growth.ts'
import {grow,loadTemplate,names,surfaces} from '../src/things/tree-framework/render.ts'
import {snapshot} from '../src/things/ambient-light-and-occlusion/scene.ts'
import {forests} from '../src/things/surface-weather-layer/render.ts'
import {WorldStreaming,key} from '../src/things/world-streaming/index.ts'
import {bind} from '../src/things/wind-field/motion.ts'
import feature from '../src/things/tree-framework/thing.ts'

const near=(a,b,by=.001)=>assert.ok(Math.abs(a-b)<=by,a+' is not '+b)
const species=catalogue(),signal=new AbortController().signal
const served=globalThis.fetch
globalThis.fetch=async path=>new Response(readFileSync('public'+path))
const levels=new Map()
for(const name of names)levels.set(name,await Promise.all([0,1,2].map(l=>loadTemplate(name,signal,l))))
globalThis.fetch=served
const row=i=>{const [x,z,h,type,sx=1,sz=1,angle=0]=plan.data.trees[i];return {x,z,h,type,sx,sz,angle}}
// The vertices of a grown tree in metres from its root.
function metres(g,{scale}){
  const p=g.getAttribute('position')
  return Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i).multiply(scale))
}
function ring(cage,points){
  const at=u=>points[cage.axis.findIndex((a,i)=>a===0&&cage.arc[i]===1&&cage.ring[i]===u)]
  return at(0).distanceTo(at(.5))
}
const rest=cage=>Array.from({length:cage.count},(_,i)=>new T.Vector3().fromBufferAttribute(cage.position,i))

test('A trunk diameter sets the height, and a survey height sets the diameter',()=>{
  const upright=species.resolve(1),a=dimensions(upright,undefined,9.74)
  near(a.dbh,22.228916,1e-6);assert.equal(a.inferred,true)
  near(a.base,3.3116,1e-9);near(a.x,2.7272,1e-9);assert.equal(a.ring,1.3)
  for(const [dbh,h,r] of [[3,3.65,.015],[14,7.008,.07],[41,15.972,.205],[61,22,.305],[90,22,.45]]){
    const d=dimensions(upright,dbh)
    near(d.h,h,1e-9);near(d.r,r,1e-9);assert.equal(d.inferred,false)
  }
  // A measurement outside the curve keeps its value and borrows the end of the curve.
  const giant=dimensions(upright,140)
  assert.equal(giant.r,.7);assert.equal(giant.lookup,90);assert.equal(giant.h,22)
  near(dimensions(upright,[30,40]).dbh,50,1e-9)
  for(const bad of [0,-3,NaN,Infinity])assert.throws(()=>dimensions(upright,bad),/Invalid dimension/)
  assert.throws(()=>dimensions(upright,undefined,0),/Invalid dimension/)
})

test('A species name belongs to one record until that record is withdrawn',()=>{
  const list=catalogue(),curve=[{dbh:3,height:4,x:1,z:1,base:1},{dbh:90,height:30,x:9,z:8,base:3}]
  const remove=list.registerSpecies({key:'sugar-maple',kind:0,revision:2,aliases:['Acer saccharum'],knots:curve,
    cultivars:{'Green Column':{crown:.12}}})
  assert.equal(list.resolve(1,' acer  SACCHARUM ').key,'sugar-maple')
  assert.equal(list.resolve(1,'unknown').key,'upright')
  assert.equal(list.resolve(1,'acer saccharum','green column').crown,.12)
  const d=dimensions(list.resolve(1,'sugar-maple'),90)
  assert.deepEqual([d.h,d.x,d.z,d.base],[30,9,8,3])
  for(const copy of [{key:'sugar-maple'},{key:'red-maple',aliases:['ACER saccharum']},{key:'red-maple',cultivars:{'green column':{}}},{key:'upright'}])
    assert.throws(()=>list.registerSpecies({kind:0,revision:1,...copy}),/Duplicate/)
  for(const bad of [{kind:9},{revision:0},{key:'Red Maple'},{knots:curve.slice(1)},{blade:{length:.1,width:0,form:'oval'}}])
    assert.throws(()=>list.registerSpecies({key:'red-maple',kind:0,revision:1,...bad}))
  // None of the rejected records left anything behind.
  list.registerSpecies({key:'red-maple',kind:0,revision:1})()
  remove()
  assert.equal(list.resolve(1,'acer saccharum').key,'upright')
})

test('A limb can only grow from an earlier limb',()=>{
  const leader=[-1,0,0]
  validateGraph([leader,[0,.5,1],[1,.5,2],[0,-1,3]])
  for(const axes of [[],[[0,0,0]],[leader,[1,.5,0]],[leader,[2,.5,0],[1,.5,0]],[leader,[0,.5,0],[1,-1,0]],[leader,[0,1.1,0]],[leader,[0,.5,NaN]]])
    assert.throws(()=>validateGraph(axes))
})

test('Six exported trees keep the same limbs, sockets and parts at all three levels',()=>{
  assert.equal(names.length,6)
  for(const name of names){
    const [l0,l1,l2]=levels.get(name),{manifest,growth}=l0,kind=habits.findIndex(h=>name.startsWith(h.key)),{rows,whorl}=habits[kind]
    assert.equal(manifest.levels.length,3)
    const state={instance:'probe'},arms=rows*whorl
    for(const l of [l0,l1,l2]){
      assert.deepEqual(partsFor(l.manifest,state).map(p=>p.id),['stem','sprays'])
      assert.deepEqual(socketsFor(l.manifest,state).map(s=>s.id),['leader',...Array.from({length:arms},(_,i)=>'arm-'+i)])
      assert.equal(shapesFor(l.manifest,state).length,1)
      for(const cage of [l.stem,l.sprays])for(const a of cage.axis)assert.ok(growth.axes[a],'Unknown limb '+a)
    }
    // The stem, three laterals on each arm with two shoots each, and the roots.
    const limbs=new Set(l0.stem.axis),wood=growth.axes.filter(a=>a[1]>=0).length
    assert.equal(limbs.size,growth.axes.length)
    const clusters=new Set(Array.from(l0.sprays.axis,(a,i)=>a+'/'+Math.floor(l0.sprays.arc[i]/PARTS)))
    assert.equal(clusters.size,kind===2?768:288)
    assert.ok(wood>=1+arms)
    const d=dimensions(species.resolve(kind),undefined,growth.height),points=rest(l0.stem)
    near(ring(l0.stem,points),d.dbh/100)
    const s=skeleton(growth.axes,species.resolve(kind),d,growth.variant)
    for(const [i,[,,,length,diameter]] of growth.axes.entries()){
      if(!i)continue
      near(2*s.limbs[i].r,diameter)
      near(new T.Vector3(...s.limbs[i].p).distanceTo(new T.Vector3(...s.limbs[i].q)),length)
    }
  }
})

test('The running game poses the exported rest tree within a millimetre',()=>{
  for(const name of names)for(const t of levels.get(name).slice(0,2)){
    const kind=habits.findIndex(h=>name.startsWith(h.key)),{own}=grow(t,species.resolve(kind),null,null,{height:t.growth.height})
    for(const [cage,g] of [[t.stem,own.wood],[t.sprays,own.leaf]]){
      const exported=rest(cage)
      metres(g,own).forEach((p,i)=>assert.ok(p.distanceTo(exported[i])<.001,name+' vertex '+i+' moved '+p.distanceTo(exported[i])))
    }
  }
})

test('Trunks from 3 to 90 cm carry leaves of one size inside their outline',()=>{
  for(const name of names){
    const [t]=levels.get(name),p=species.resolve(habits.findIndex(h=>name.startsWith(h.key)))
    for(const dbh of [3,14,41,61,90]){
      const {own,size,skeleton:s}=grow(t,p,null,null,{dbh}),stem=metres(own.wood,own),leaves=metres(own.leaf,own)
      near(ring(t.stem,stem),dbh/100)
      for(const v of [...stem,...leaves]){
        assert.ok([v.x,v.y,v.z].every(Number.isFinite))
        assert.ok(v.y<=size.h+.001)
      }
      for(const v of leaves){
        assert.ok(Math.hypot(v.x/s.X,v.z/s.Z)<=1.0001,name+' leaf leaves the outline')
        assert.ok(v.y>=size.base-.05)
      }
      // Each sprig is a square print. Its sides give the scale of its blades.
      const uv=own.leaf.getAttribute('uv')
      let worst=0
      for(let i=0;i<leaves.length;i+=4)for(let k=0;k<4;k++){
        const a=i+k,b=i+(k+1)%4,length=leaves[a].distanceTo(leaves[b]),pixels=SIDE*Math.hypot(uv.getX(a)-uv.getX(b),uv.getY(a)-uv.getY(b))
        const cell=cells.findIndex(c=>Math.abs(c.side-pixels)<.01)
        assert.notEqual(cell,-1)
        worst=Math.max(worst,Math.abs(length/(SPRIGS[cell]*sprig(p.blade))-1))
      }
      assert.ok(worst<.03,name+' stretches a blade by '+worst)
      // Seen level from afar, sprigs that all end at one height would cut the crown off flat.
      for(const end of [Math.max,Math.min]){
        const ends=Array.from({length:leaves.length/4},(_,i)=>end(...[0,1,2,3].map(k=>leaves[4*i+k].y))),last=end(...ends)
        const level=ends.filter(y=>Math.abs(y-last)<.001*size.h).length
        assert.ok(level<=.01*ends.length,name+' ends '+level+' sprigs at one height')
      }
    }
  }
})

test('Every limb starts on its parent and every root stays in the soil',()=>{
  for(const name of names){
    const [t]=levels.get(name),p=species.resolve(habits.findIndex(h=>name.startsWith(h.key)))
    for(const size of [{dbh:3},{height:9.74},{dbh:90}]){
      const grade=(x,z)=>.03*x-.05*z,{own,skeleton:s}=grow(t,p,null,null,size,{grade}),points=metres(own.wood,own)
      const roots=new Map()
      points.forEach((v,i)=>{
        const id=t.stem.axis[i],arc=t.stem.arc[i],limb=s.limbs[id]
        if(!id)return
        if(arc===0){
          // The collar sits just inside the bark of the parent.
          const up=s.limbs[limb.parent]
          if(!limb.parent){
            const c=s.sway(v.y),l=Math.hypot(v.x-c[0],v.z-c[2])
            assert.ok(l<s.girth(v.y),name+' has a loose limb '+id)
          }else{
            let l=Infinity
            for(let k=0;k<=200;k++){
              const u=k/200,a=(1-u)**2,b=2*u*(1-u),c=u*u
              l=Math.min(l,v.distanceTo(new T.Vector3(...[0,1,2].map(j=>a*up.p[j]+b*up.c[j]+c*up.q[j])))-up.r*(1-.8*u))
            }
            assert.ok(l<.01,name+' has a loose limb '+id)
          }
        }
        if(limb.depth===-1)roots.set(id,(roots.get(id)??new Map()).set(arc,[...roots.get(id)?.get(arc)??[],v]))
      })
      assert.equal(roots.size,5)
      // Follow the lowest edge of each root. Once it is clear of the stem it
      // must run in the soil, so that no light shows beneath it.
      let clear=0
      for(const [id,rings] of roots){
        const list=[...rings].sort((a,b)=>a[0]-b[0]).map(r=>r[1])
        for(let k=1;k<list.length;k++)for(let j=0;j<=20;j++){
          const edge=list[k-1].map((v,i)=>v.clone().lerp(list[k][i],j/20)),depth=v=>v.y-grade(v.x,v.z)
          const v=edge.reduce((a,b)=>depth(b)<depth(a)?b:a),out=Math.hypot(v.x,v.z)
          if(out<=s.girth(v.y)+s.swell(v.y,Math.atan2(v.z,v.x)))continue
          clear++
          assert.ok(depth(v)<.002,name+' shows light under root '+id+': '+depth(v))
        }
      }
      assert.ok(clear>=50)
    }
  }
})

test('The Hazel house tree keeps its fitted outline and collider and spares the path',()=>{
  const e=row(11742),[t]=levels.get('upright-b'),wide=spread(e.type),foot=trunkRadius([e.x,e.z,e.h,e.type,e.sx,e.sz])
  near(wide*e.sx,4.66995,1e-5);near(wide*e.sz,5.53385,1e-5);near(foot,.234934,1e-6)
  const c=Math.cos(e.angle),s=Math.sin(e.angle),world=(x,z)=>[e.x+c*x+s*z,e.z-s*x+c*z]
  const paths=plan.data.streets.filter(l=>l&&l.p.some((b,i)=>i&&distSq(e.x,e.z,l.p[i-1],b)<(l.w/2+3)**2))
  assert.ok(paths.length>=2)
  const paved=(x,z)=>paths.some(l=>l.p.some((b,i)=>i&&distSq(x,z,l.p[i-1],b)<(l.w/2)**2))
  const grown=grow(t,species.resolve(e.type),null,null,{height:e.h},{x:wide*e.sx,z:wide*e.sz,foot,soil:(x,z)=>!paved(...world(x,z))})
  for(const g of [grown.own.wood,grown.own.leaf])for(const v of metres(g,grown.own))
    assert.ok(Math.hypot(v.x/4.66995,v.z/5.53385)<=1.00001)
  metres(grown.own.wood,grown.own).forEach((v,i)=>{
    if(grown.skeleton.limbs[t.stem.axis[i]].depth===-1)assert.ok(!paved(...world(v.x,v.z)),'A root crosses the path')
  })
  const stems=phys.outdoor.grid.at(e.x,e.z).filter(w=>w.a[0]===e.x&&w.a[1]===e.z)
  assert.equal(stems.length,1)
  near(stems[0].r,.234934,1e-6)
  const probe=new phys.outdoor.constructor(),y=plan.terrain.at(e.x,e.z)+1
  probe.line(stems[0].a,stems[0].b,stems[0].r,stems[0].base,stems[0].top)
  assert.deepEqual([.283934,.285934].map(x=>probe.blocked(e.x+x,y,e.z,.05,.01)),[true,false])
})

test('A leaf sheet holds whole blades of the species and keeps its cover at a distance',()=>{
  for(const kind of [0,1,2]){
    const {blade}=species.resolve(kind),{levels:mips,prints}=sheet(blade)
    assert.deepEqual(mips.map(m=>m.width),Array.from({length:11},(_,i)=>SIDE>>i))
    for(const [cell] of cells.entries())assert.ok(prints.some(p=>p.cell===cell),'Empty cell '+cell)
    for(const {cell,x,y,turn} of prints){
      const w=SPRIGS[cell]*sprig(blade),side=blade.form==='needle'?0:blade.width/2,c=Math.cos(turn),d=Math.sin(turn)
      for(const l of [0,blade.length])for(const q of [-side,side]){
        const px=x+l*c-q*d,py=y+l*d+q*c
        assert.ok(px>=-1e-9&&py>=-1e-9&&px<=w+1e-9&&py<=w+1e-9,'A blade is cut by the edge of its print')
      }
    }
    const cover=m=>{let n=0;for(let i=3;i<m.data.length;i+=4)n+=+(m.data[i]>=255*CUT);return n/m.width**2}
    const whole=cover(mips[0])
    assert.ok(whole>.1&&whole<.7,'Cover '+whole)
    for(const m of mips.slice(1,6))near(cover(m),whole,.06)
    // No drawn pixel touches the border of a cell, so no square can show.
    const [{data}]=mips
    for(const {x,y,side} of cells)for(let k=-2;k<side+2;k++)
      for(const [i,j] of [[x-2,y+k],[x+side+1,y+k],[x+k,y-2],[x+k,y+side+1]])assert.equal(data[4*(j*SIDE+i)+3],0)
  }
})

test('The bark program calls only what the game has already declared',()=>{
  const gfx=new Graphics()
  gfx.textures.canopy=null
  const woods=new Woods({data:{trees:[]},nearEntrance:()=>false,terrain:{at:()=>0}},gfx),bark=surfaces(woods).bark()
  const shader={...T.ShaderLib.lambert,uniforms:{}}
  bark.onBeforeCompile(shader,{})
  // The furrows use the noise of the game's header, and main uses the furrows.
  const order=['float noise21(','float ridge(','float barkGroove(','void main() {','barkGroove(bark'].map(k=>shader.fragmentShader.indexOf(k))
  assert.deepEqual(order,[...order].sort((a,b)=>a-b))
  // Every part of the furrows found its place in the program.
  for(const part of ['vFurrow=vec4','float noise21(','float ridge(','float barkGroove(','barkGroove(bark','normal-barkTilt'])assert.ok((shader.vertexShader+shader.fragmentShader).includes(part),part)
  assert.notEqual(bark.customProgramCacheKey(),woods.timber().customProgramCacheKey())
})

test('Surface lighting reads the gaps between printed leaves',()=>{
  const [t]=levels.get('upright-a'),p=species.resolve(1),{levels:[{data}]}=sheet(p.blade)
  const leaves=new T.MeshLambertMaterial({map:new T.DataTexture(data,SIDE,SIDE),alphaTest:CUT}),{own}=grow(t,p,null,leaves,{height:9.74})
  const crown=new T.InstancedMesh(own.leaf,leaves,1)
  crown.setMatrixAt(0,new T.Matrix4().makeScale(...own.scale))
  const [{mask,uv}]=snapshot([crown],{x:0,y:2,z:0},40)
  assert.deepEqual([mask.width,mask.height,mask.flip],[SIDE,SIDE,false])
  assert.equal(uv.data,own.leaf.getAttribute('uv').array)
  for(let i=0;i<SIDE*SIDE;i+=97)assert.equal(mask.alpha[i>>3]>>(i&7)&1,+(data[4*i+3]>=255*CUT))
})

test('A tree can take its own mesh and give it back without moving its neighbours',()=>{
  const e=row(11742),trees=[[e.x+4,e.z,8,1,.9,.8,.3],[e.x,e.z,e.h,1,e.sx,e.sz,e.angle],[e.x-5,e.z+3,9,1],[e.x,e.z-9,7,2]]
  const gfx={textures:{canopy:null},material:()=>new T.MeshLambertMaterial()}
  const woods=new Woods({data:{trees},nearEntrance:()=>false,terrain:{at:()=>2}},gfx),camera=new T.PerspectiveCamera()
  camera.position.set(e.x,4,e.z+12);camera.updateMatrixWorld()
  const shown=()=>woods.layers.flat().flatMap(({bark,crown})=>Array.from({length:bark.count},(_,i)=>{
    const m=new T.Matrix4(),colour=new T.Color()
    bark.getMatrixAt(i,m);crown.getColorAt(i,colour)
    return {at:m.elements,geometry:bark.geometry,leaves:crown.material,colour:colour.getHex()}
  }))
  const others=()=>shown().filter(t=>Math.hypot(t.at[12]-e.x,t.at[14]-e.z)>.01).map(t=>t.at.join()).sort()
  const mine=()=>shown().filter(t=>Math.hypot(t.at[12]-e.x,t.at[14]-e.z)<.01)
  woods.update(e.x,e.z+12,camera)
  const before=others(),meshes=woods.group.children.length,[old]=mine()
  assert.equal(before.length,3)
  const tree=woods.grid.at(e.x,e.z).find(t=>t.x===e.x&&t.z===e.z)
  const leaves=woods.foliage(null),{own}=grow(levels.get('upright-b')[0],species.resolve(1),woods.timber(),leaves,{height:e.h})
  woods.bind(tree,own)
  let found=mine()
  assert.equal(found.length,1,'The old mesh must leave with the change')
  assert.equal(found[0].geometry,own.wood);assert.equal(found[0].leaves,leaves)
  assert.equal(found[0].at[13],2,'The new tree stands at grade')
  assert.deepEqual(others(),before)
  // It keeps its own shape from far away too.
  camera.position.set(e.x,30,e.z+150);camera.updateMatrixWorld()
  woods.update(e.x,e.z+150,camera)
  assert.equal(mine()[0].geometry,own.wood)
  let freed=0
  own.wood.addEventListener('dispose',()=>freed++);own.leaf.addEventListener('dispose',()=>freed++)
  camera.position.set(e.x,4,e.z+12);camera.updateMatrixWorld()
  woods.update(e.x,e.z+12,camera)
  woods.bind(tree)
  found=mine()
  assert.equal(found.length,1);assert.equal(freed,2)
  assert.deepEqual(found[0].at,old.at);assert.equal(found[0].colour,old.colour)
  assert.deepEqual(others(),before)
  assert.equal(woods.group.children.length,meshes)
})

// Leaf prints come from a worker in the game.
globalThis.Worker=class{
  postMessage(blade){queueMicrotask(()=>this.onmessage({data:sheet(blade).levels}))}
  terminate(){}
}
// The real area loader, forest and feature. Only the network is a stand-in.
function game(t,search='?trees'){
  const gfx=new Graphics(),city={},stream=new WorldStreaming('v'),cleanup=[],log={asked:0,answer:Promise.resolve()}
  gfx.textures.canopy=new T.Texture()
  const woods=new Woods(plan,gfx,true),quit=new AbortController()
  const fake=t.mock.method(globalThis,'fetch',async(url,{signal}={})=>{
    if(url.endsWith('.glb')){
      log.asked++
      await Promise.race([log.answer,new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)))])
    }
    if(url.includes('/tree-framework/'))return new Response(readFileSync('public'+url))
    const k=url.split('/').pop().replace('.json','')
    return new Response(JSON.stringify({schema:1,key:k,version:'v',bounds:[0,0,1,1],covered:true,ground:{bytes:1},land:{bytes:1}}))
  })
  globalThis.location={hostname:'localhost',search}
  stream.register({id:'rows',layer:'props',stage(page){
    let remove=[]
    const drop=()=>{for(const f of remove.splice(0))f()}
    return {publish(){remove=[3784,11742].filter(i=>key(plan.data.trees[i][0],plan.data.trees[i][1])===page.key).map(i=>woods.attach(plan.data.trees[i],i,i))},
      rollback:drop,dispose:drop,snapshot:()=>[]}
  }})
  forests.set(city,woods)
  feature.setup({city,plan,physics:phys,gfx,ground:{finished:(x,z)=>plan.terrain.at(x,z)},camera:new T.PerspectiveCamera(),scene:new T.Scene(),
    signal:quit.signal,onCleanup:f=>cleanup.push(f),get:()=>stream})
  const own=()=>woods.grid.at(1074,-643.57)?.find(t=>t.row===11742).near?.own
  t.after(()=>{stream.stop();for(const f of cleanup.reverse())f();fake.mock.restore()})
  return {stream,log,own,
    async arrives(ticket){
      let timer
      const late=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('The area waits for its tree')),8000)})
      try{await Promise.race([ticket.commit(),late])}finally{clearTimeout(timer)}
    },
    async grows(){for(let i=0;i<200&&!own();i++)await new Promise(next=>setTimeout(next,10));return !!own()}}
}
const beside={x:1072,z:-638},away={x:-727,z:-620}

test('The trees in play keep their earlier mesh until a page asks for the new ones',async t=>{
  const {stream,log,own,arrives}=game(t,'?qa')
  await arrives(stream.prepare(beside,'move'))
  await new Promise(next=>setTimeout(next,50))
  assert.equal(own(),undefined);assert.equal(log.asked,0)
})

test('An area opens while its tree is still on the way, and a later visit asks for the tree again',async t=>{
  const {stream,log,own,arrives,grows}=game(t)
  let answer
  log.answer=new Promise(next=>{answer=next})
  await arrives(stream.prepare(beside,'move'))
  assert.equal(own(),undefined,'The earlier tree stands until the new one is here')
  answer()
  assert.ok(await grows(),'The tree never changed')
  // This time the answer never comes.
  const second=game(t)
  second.log.answer=new Promise(()=>{})
  await second.arrives(second.stream.prepare(beside,'move'))
  assert.equal(second.own(),undefined)
  await second.arrives(second.stream.prepare(away,'move'))
  const {asked}=second.log
  second.log.answer=Promise.resolve()
  await second.arrives(second.stream.prepare(beside,'move'))
  assert.ok(await second.grows(),'The tree never changed after a second visit')
  assert.ok(second.log.asked>asked)
})

test('A cancelled area load leaves the trees of the next load alone',async t=>{
  const {stream,log,arrives,grows,own}=game(t)
  let answer
  log.answer=new Promise(next=>{answer=next})
  const first=stream.prepare(beside,'move')
  first.commit().catch(()=>{})
  for(let i=0;i<200&&!log.asked;i++)await new Promise(next=>setTimeout(next,10))
  // The player crosses into the next area, which still holds the tree.
  const second=arrives(stream.prepare({x:1072,z:-450},'move'))
  await new Promise(next=>setTimeout(next,50))
  answer()
  await second
  assert.ok(await grows(),'The cancelled load took the tree away')
  const mesh=own()
  first.cancel()
  await new Promise(next=>setTimeout(next,50))
  assert.equal(own(),mesh)
})

test('Grown leaves keep one program, cast their own shadow and leave the wind with their tree',async t=>{
  const gfx=new Graphics()
  gfx.textures.canopy=new T.Texture()
  const e=row(11742),trees=[[e.x+4,e.z,8,1],[e.x,e.z,e.h,1,e.sx,e.sz,e.angle]]
  const woods=new Woods({data:{trees},nearEntrance:()=>false,terrain:{at:()=>2}},gfx),scene=new T.Scene().add(woods.group)
  const field={current:()=>({sky:[0,0],city:[0,0]}),placement(){},batch:(points,out)=>out.fill(1)}
  let wind=bind(gfx,field,()=>1)
  t.after(()=>wind.release())
  const readers=wind.resources().bindings,surface=surfaces(woods),p=species.resolve(1),leaves=await surface.leaves(p)
  assert.equal(wind.resources().bindings,readers+1)
  // The program checked before the tree is shown must be the one in play.
  gfx.finishes.update({pack:{arrays:[new T.Texture(),new T.Texture()]}})
  gfx.surfaceStage.set({report:assert.fail})
  const program=leaves.customProgramCacheKey()
  assert.match(program,/surface/)
  const {own}=grow(levels.get('upright-b')[0],p,surface.bark(),leaves,{height:e.h}),tree=woods.grid.at(e.x,e.z).find(t=>t.x===e.x)
  const camera=new T.PerspectiveCamera()
  camera.position.set(e.x,4,e.z+12);camera.updateMatrixWorld()
  woods.bind(tree,own);woods.update(e.x,e.z+12,camera)
  gfx.surfaceStage.discover(scene,undefined,gfx.textures.canopy)
  assert.equal(leaves.customProgramCacheKey(),program)
  wind.update(0)
  for(const {crown} of woods.layers[0])if(crown.castShadow&&crown.count){
    const map=crown===tree.near.crown?leaves.map:gfx.textures.canopy
    assert.ok(crown.customDepthMaterial.map===map&&crown.customDistanceMaterial.map===map,'A crown casts the shadow of other leaves')
  }
  woods.bind(tree)
  surface.dispose()
  assert.equal(wind.resources().bindings,readers,'The wind still holds the leaf texture')
  wind.release()
  wind=bind(gfx,field,()=>1)
  assert.equal(wind.resources().bindings,readers)
})

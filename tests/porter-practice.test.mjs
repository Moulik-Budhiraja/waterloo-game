import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {floor,walk} from './routes.mjs'
import {where} from './world.mjs'
import {approaches,start,schedule,pod} from '../src/practice.ts'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {practiceTable} from '../src/porter-practice.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'

test('Porter 10B has two walkable approaches and a clear neighbouring aisle',()=>{
  const r=floor(where('LIB'),10)
  const lift=r.toRoom([r.lift.x,r.lift.z])
  const [x,z]=r.world(1.105,-5.857)
  assert.ok(r.barriers.blocked(x,r.y+.01,z,.29,1.74))
  for(const path of [
    [lift,[-4.6,-2.18],[2.25,-2.18],approaches[0]],
    [lift,[-4.6,-3.2],[-1.55,-3.2],[-1.55,-3.96],[-.595,-3.96],approaches[1]],
    [lift,[-3.5,-3.2],[-3,-6]]
  ]){
    const route=path.map(p=>[...p,'LIB',10])
    walk(route,10)
    walk(route.reverse(),10)
  }
})

test('partners exchange turns and lift their hands before switching',()=>{
  assert.equal(schedule(12,0).hand,0)
  assert.equal(schedule(30,0).press,0)
  assert.equal(schedule(42,0).hand,1)
  assert.equal(schedule(70,0).speaker,1)
})

test('invalid sessions release both pages immediately',()=>{
  const room=new Group(),kit=new Group(),people=[0,1].map(()=>({group:new Group()}))
  for(const p of people)room.add(p.group)
  let count=0
  const host={room,kit,people,claim:()=>({valid:()=>false,release:result=>{
    assert.equal(result,'interrupted')
    count++
  }})}
  assert.equal(start(host,0,'Slope'),undefined)
  assert.equal(count,1)
  assert.equal(room.children.length,2)
})

test('10B students decline, practise, stop, resume and clear both places on unload',async t=>{
  const previous=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
  t.after(()=>{globalThis.document=previous})
  const load=async name=>(await new GLTFLoader().parseAsync(Uint8Array.from(readFileSync('public/assets/'+name+'.glb')).buffer,'')).scene
  const models=[null,await load('reader'),null,await load('varsity')]
  const kit=await load('practice')
  t.mock.method(GLTFLoader.prototype,'load',(path,done)=>{
    assert.equal(path,'/assets/practice.glb')
    done({scene:kit})
  })
  const r=floor(where('LIB'),10)
  const p={grounded:true,elapsed:0,y:r.y}
  const go=a=>{[p.x,p.z]=r.world(...a)}
  go(approaches[0])
  let minute=1078,message,visible=false
  let field
  const study=practiceTable(models,p,()=>minute,()=>visible,value=>{field=value;message=resolve(value,'en-CA').text})
  function hud(en,fr){
    for(const [locale,expected] of [['en-CA',en],['fr-CA',fr]]){
      const result=resolve(field,locale)
      assert.equal(result.fallback,undefined,field.key)
      assert.equal(result.text,expected)
    }
    field=undefined
  }
  study.update(r)
  const table=r.group.getObjectByName('Porter 10B')
  assert.equal(study.act(),false)
  checkPose(0)
  visible=true
  function offer(){
    assert.equal(study.label(),'Talk to student')
    study.act()
    assert.match(message,/stuck/)
    hud('We’re stuck on slope. Do you have a practice question?','On a du mal avec la pente. Tu as un exercice à nous proposer?')
    assert.equal(study.label(),'Offer a practice question')
    study.act()
    if(minute===780)hud('Yes, let’s try it. What’s the slope from (1, 2) to (3, 6)?','Oui, essayons! Quelle est la pente entre les points (1, 2) et (3, 6)?')
  }
  offer()
  assert.match(message,/can’t/)
  hud('We can’t start a problem right now.','On ne peut pas commencer un exercice maintenant.')
  assert.equal(table.children.length,2)
  minute=780
  offer()
  assert.equal(table.children.length,4)
  function checkPose(elapsed){
    p.elapsed=elapsed
    study.update(r)
    table.updateMatrixWorld(true)
    for(const [i,actor] of table.children.slice(0,2).entries()){
      const d=i?-1:1,angle=(i?0:Math.PI)-.083
      let count=0,overDesk=0
      actor.traverse(m=>{
        if(!m.isSkinnedMesh)return
        const transform=table.matrixWorld.clone().invert().multiply(m.matrixWorld)
        const v=new Vector3()
        for(let j=0;j<m.geometry.attributes.position.count;j++){
          m.getVertexPosition(j,v).applyMatrix4(transform)
          const x=(v.x+d*.553)*Math.cos(angle)-(v.z-d*.793)*Math.sin(angle)
          const z=(v.x+d*.553)*Math.sin(angle)+(v.z-d*.793)*Math.cos(angle)
          const bone=m.skeleton.bones[m.geometry.attributes.skinIndex.getX(j)].name
          if(/Hand|Fore/.test(bone)&&Math.abs(v.z)<.46){
            overDesk++
            assert.ok(v.y>.752,bone+' '+v.y)
          }
          assert.ok(pod[1]-v.x> -5.44,'behind wall')
          assert.ok(!(Math.abs(x)<.243&&Math.abs(z+.222)<.032&&Math.abs(v.y-.73)<.111),'inside chair back')
          count++
        }
      })
      assert.ok(count>1000&&overDesk>0)
    }
  }
  for(const elapsed of [12,42,70])checkPose(elapsed)
  minute=1081
  study.update(r)
  assert.equal(table.children.length,2)
  minute=780
  for(const [step,[en,fr]] of [
    ['Pick two points','Choisir deux points'],['Find the rise','Calculer la variation verticale'],
    ['Find the run','Calculer la variation horizontale'],['Divide rise by run','Diviser la variation verticale par la variation horizontale']
  ].entries()){
    offer()
    p.elapsed+=step*60+12
    study.act()
    hud('Explaining · '+en,'Explication · '+fr)
    p.elapsed+=30
    study.act()
    hud('Checking · '+en,'Vérification · '+fr)
    go(approaches[1])
    study.act()
    assert.match(message,/office hours/)
    for(let i=0;i<2;i++){
      if(i)study.act()
      hud(`We’ll ask about this in office hours. ${en}.`,`On en parlera aux heures de consultation. ${fr}.`)
    }
    assert.equal(table.children.length,2)
    go([-4.6,.654])
    study.update(r)
    go(approaches[0])
  }
  offer()
  p.elapsed+=241
  study.update(r)
  assert.match(message,/slope is two/)
  hud('We got it! The slope is two.','On a trouvé! La pente est de deux.')
  study.act()
  hud('We got it! The slope is two.','On a trouvé! La pente est de deux.')
  assert.equal(table.children.length,2)
  go([-4.6,.654])
  study.update(r)
  go(approaches[0])
  offer()
  r.cleanup.at(-1)()
  assert.equal(table.children.length,0)
  assert.equal(table.parent,null)
  assert.equal(study.label(),undefined)
})

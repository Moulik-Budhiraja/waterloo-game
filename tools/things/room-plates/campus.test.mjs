import {Box3,Vector3} from 'three'
import {Batch,GLASS,STONE} from '../../../src/mesh.ts'
import {occluders} from '../../../src/things/room-plates/occlusion.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compare,faultTests} from './reconcile.mjs'
import {replacements,stamp,signId,checkLink} from '../../../src/things/room-plates/campus.ts'
import {departments} from '../../../src/things/room-plates/layout.ts'
import {overlaps} from '../../../src/things/room-plates/support.ts'

const book=JSON.parse(readFileSync('public/assets/things/room-plates/sites.json'))
test('Building, part, level, opening and side stay unique in either traversal',()=>{
  const runs=new Map()
  for(const s of book.floors){
    assert(s.parent&&s.faces.length)
    const colours=[s.bg,s.fg]
    if(runs.has(s.parent))assert.deepEqual(runs.get(s.parent),colours)
    runs.set(s.parent,colours)
    const used=new Set()
    for(const [i,f] of s.faces.entries()){
      assert(f.text&&f.key&&f.site.width>0&&f.site.height>0)
      assert(!s.faces.slice(0,i).some(v=>overlaps(f.site,v.site)))
      if(f.replace){assert(!used.has(f.replace));used.add(f.replace)}
    }
  }
  const rows=groups=>groups.flatMap(s=>s.faces.map(f=>signId(s,f))).sort()
  const ids=rows(book.floors)
  assert.equal(new Set(ids).size,ids.length)
  assert.deepEqual(rows(book.floors.toReversed()),ids)
})
test('Census failures name the exact bad opening or omitted sheet, including empty sheets',()=>{
  const rows=new Map([['a/1',['a/1/frame/return']],['b/0',[]]])
  assert.equal(faultTests(rows,rows).omitted,'a/1')
  assert.deepEqual(compare(['x','y'],['y','y','z']),{missing:['x'],orphans:['z'],duplicate:['y'],repeated:[]})
})
test('A moved label, extra approach or changed role preserves the whole original range',()=>{
  const entry={role:'plate',x:1,y:1.5,z:1,yaw:Math.PI,text:'2045',start:16,end:80}
  const s={faces:[{key:'office',replace:stamp(entry)}]}
  assert.deepEqual(replacements(s,[entry]),[{id:'office',start:16,end:80}])
  for(const list of [[],[entry,entry],[{...entry,role:'label'}],[{...entry,x:1.01}],[{...entry,text:'2045A'}]])
    assert.equal(replacements(s,list),undefined)
})
test('Directed link requires the right peer, not just a coincident end',()=>{
  const l={b:{ref:'DC'}},other={b:{ref:'CIM'}}
  const r={l,level:2,plan:{paths:[{line:{name:'deck'},ends:[{owner:l,level:2},{owner:other,level:2}]}]}}
  assert(checkLink(r,{link:'deck',text:'CIM'}))
  other.b.ref='MC'
  assert(!checkLink(r,{link:'deck',text:'MC'}))
  assert(!checkLink(r,{link:'deck',text:'CIM'}))
})
test('One physical cap across wings and levels, with installed screen reserved',()=>{
  const a={parent:'p',width:.6,height:.12,date:'2026-12-20',level:1,distance:2}
  const all=[{...a,id:'cim',kind:'office'},{...a,id:'dc',kind:'reception',level:2},
    {...a,id:'digital',kind:'display',level:3,installed:true},{...a,id:'other',parent:'q',kind:'display'}]
  assert.deepEqual(departments('p',all).map(v=>v.id),['digital','dc'])
  assert.deepEqual(departments('p',all.toReversed()).map(v=>v.id),['digital','dc'])
})


test('Only a single opaque front rectangle enclosing all projected corners hides a bank',()=>{
  const box=new Box3(new Vector3(-.5,1.1,-.1),new Vector3(.5,1.9,.1))
  const eye=new Vector3(0,1.5,5)
  function check(width,surface=STONE,angle=0){
    const b=new Batch()
    b.face(0,1.5,1,width,2,0xffffff,surface,angle)
    const geometry=b.geometry(),hidden=occluders(geometry,box)
    geometry.dispose()
    return hidden
  }
  const wall=check(2)
  assert(wall(eye))
  assert(!wall(new Vector3(0,1.5,-2)))
  assert(!wall(new Vector3(5,1.5,4)))
  assert(!check(.75)(eye))
  assert(!check(3,GLASS)(eye))
  assert(!check(3,STONE,Math.PI)(eye))
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {barTrials} from './bar-trials.mjs'
import {Bar,barStock,region} from '../../../src/things/tabletop-and-bar-games-equipment/bar.ts'
import {defineBar} from '../../../src/things/tabletop-and-bar-games-equipment/cases.ts'
import {furniture,fit} from '../../../src/things/furniture-asset-contract/index.ts'
for(const n of [3,4])test('Bar trial '+n,()=>assert.deepEqual(barTrials(n,30),barTrials(n,60)))
test('Wire boundaries and clockwise order',()=>{
 for(const r of [6.35,15.9,99,107,162,170])for(const d of [-.5,.5])assert.equal(region(0,(r+d)/1000).ring,'wire')
 assert.equal(region(.1,0).sector,6)
 assert.equal(region(.1*Math.sin(Math.PI/20),.1*Math.cos(Math.PI/20)).ring,'wire')
})
for(const kind of ['bristle','electronic','shuffleboard'])test(kind+' requires clear approaches',()=>{
 const f=furniture(new AbortController().signal)
 const def=defineBar(f,JSON.parse(readFileSync('public/assets/things/tabletop-and-bar-games-equipment/'+kind+'/manifest.json')))
 const pose={center:[0,0,0],rotation:[0,0,0,1]}
 const room={instance:'test',support:{id:kind==='bristle'?'wall':'floor',pose,ancestors:[],gap:()=>0},obstacles:[],required:['play'],connected:true,route:()=>true}
 assert(fit(def,pose,room).ok)
 room.obstacles.push({...pose,id:'glass',kind:'door',type:'box',size:[.02,2,.2],center:kind==='shuffleboard'?[2.8,1,0]:[0,1,3]})
 assert(!fit(def,pose,room).ok)
 f.clear()
})
test('Slow point bounces and duplicate release has no effect',()=>{
 const b=new Bar(barStock('fixture','bristle'))
 assert(b.reserve('P','dart-0',1));b.advance(.2);assert(b.drive('P'))
 for(let i=0;i<2;i++)assert(b.launch('P',1,[0,1.73,.01],[0,0,-1]))
 assert(!b.launch('P',1,[0,1.73,.01],[0,0,-3]))
 b.advance(.02);assert(b.state.pieces[0].v[2]>0);b.dispose()
})
import {barControls} from '../../../src/things/tabletop-and-bar-games-equipment/bar-controls.ts'
import {Group,Vector3} from 'three'
test('Player grip, drive and release use the selected dart once',()=>{
 const b=new Bar(barStock('fixture','bristle')),input=barControls(b,new Group(),1)
 const view={actor:'P',item:'fists',feet:new Vector3(0,0,.5),lens:new Vector3(0,1.6,3),ray:new Vector3(0,0,-1)}
 const h={serial:1,view,winner:{slot:'primary'},report:()=>true}
 assert(input.begin(h,input.query(view)[0]))
 b.advance(.2);view.feet.z=2.37;view.lens.z=4
 assert(input.begin(h,input.query(view).find(o=>o.slot==='primary')))
 for(let i=0;i<30;i++){b.advance(1/120);input.query(view)}
 input.release(h);assert(b.state.pieces[0].v[2]<-5)
 assert.equal(b.state.pieces.filter(p=>p.status==='free').length,1)
 input.dispose();b.dispose()
})
test('Lodging persists and no pulse is replayed on load',()=>{
 const b=new Bar(barStock('fixture','electronic'))
 b.reserve('P','dart-0',1);b.advance(.2);b.drive('P')
 assert(b.launch('P',1,[0,1.833,.01],[0,0,-5]));b.advance(.1)
 const restored=new Bar(JSON.parse(JSON.stringify(b.state))),events=[]
 restored.subscribe(e=>events.push(e));restored.advance(1)
 assert.deepEqual(restored.state,b.state);assert.equal(events.length,0)
 restored.loseSupport();restored.advance(.1)
 assert(restored.state.pieces[0].pos[1]<1.83)
 restored.dispose();b.dispose()
})
test('Occupied weight paths clamp at the last clear pose',()=>{
 const b=new Bar(barStock('fixture','shuffleboard'))
 b.reserve('P','weight-0',1);b.advance(.2);b.drive('P')
 assert(!b.move('P',[-1.69,.811,.18],[0,0,0,1]))
 assert.equal(b.state.pieces[0].pos[2],-.18)
 b.dispose()
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Box3,Matrix4,Scene,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createInventory,itemId,key} from '../inventory-and-ownership/index.ts'
import {bin} from '../inventory-and-ownership/graph.ts'
import {createCrafting} from '../crafting-system/index.ts'
import {separation,socket,validate} from '../held-props-and-grips/profiles.ts'
import {Grips,hand as holding} from '../held-props-and-grips/index.ts'
import {Bindings,sampleBody} from '../character-animation/rig.ts'
import {applyLayers,fitLayers} from '../character-animation/layers.ts'
import {acceptPhysics,requestPhysics} from '../character-animation/transfer.ts'
import {calendarBook,key as date} from '../game-clock/calendar.ts'
import {carry} from './carry.ts'
import {define} from '../furniture-asset-contract/index.ts'
import {loadLevel,readAsset} from '../asset-pipeline/index.ts'
import {asset,data} from './asset.ts'
import {motion,session,plate,profile,fit,tools,id,owner,kind,drill} from './press.ts'
import manifest from '../../../public/assets/things/sound-asset-pipeline/manifest.json' with {type:'json'}

test('press sockets, calibrated bores and levels',async()=>{
 const definition=define(asset,data)
 assert.ok(definition.ok,JSON.stringify(definition.errors))
 validate(profile)
 const original=globalThis.fetch
 globalThis.fetch=async url=>new Response(await readFile('public'+url))
 try{
  for(let i=0;i<3;i++){
   const model=await loadLevel(readAsset(asset),'pse',i,new AbortController().signal)
   if(!i){
    const mesh=model.parts.get('plate'),size=new Box3().setFromObject(mesh).getSize(new Vector3())
    assert.ok(size.distanceTo(new Vector3(.12,.004,.025))<.0001)
    const vertices=mesh.geometry.attributes.position
    for(const x of [-.04,.04]){
     const radii=Array.from({length:vertices.count},(_,j)=>Math.hypot(vertices.getX(j)-x,vertices.getZ(j)))
     assert.ok(Math.abs(Math.min(...radii)-.003)<.00001)
     assert.ok(radii.filter(r=>Math.abs(r-.003)<.00001).length>=64)
    }
   }
   model.release();model.release()
  }
 }finally{globalThis.fetch=original}
})
test('session boundaries, fits and all four strokes',()=>{
 const book=calendarBook(),open=(day,minute=720)=>!!session({...book.record(date(day)),minute})
 for(const [day,minute,ok] of [['06',659,false],['06',660,true],['06',839,true],['06',840,false],['07',720,false],['08',720,true]]){
  assert.equal(open('2026-10-'+day,minute),ok)
 }
 // Holidays and the winter break are closed. The sessions either side of them are not.
 for(const day of ['2027-07-01','2026-12-24','2026-12-29','2026-12-31'])assert.equal(open(day),false,day)
 for(const day of ['2027-06-29','2027-07-06','2026-12-22','2027-01-05'])assert.equal(open(day),true,day)
 for(let i=0;i<4;i++){
  assert.ok(Math.abs(motion(.6*i+.35).lift-.08)<1e-8)
  assert.equal(motion(.6*i+.5).feed,.024)
  assert.equal(motion(.6*i+.5).offset,i<2?.04:-.04)
 }
 for(const quality of [45,50])assert.equal(fit({kind,uses:1,quality},{key:'rack',precision:true,clear:true}),quality===45?'grade':'fit')
})
test('a real recording whose cutting passes follow the four contacts',async()=>{
 const found=manifest.deliveries.find(d=>d.assetId===drill.asset&&d.revision===drill.revision)
 assert.equal(found.owner,owner);assert.equal(found.status,'reviewed')
 const wav=await readFile('tools/things/metalworking-station/sound/master.wav'),start=wav.indexOf('data')+8
 const pcm=Float32Array.from({length:(wav.length-start)/3},(_,i)=>wav.readIntLE(start+3*i,3)/2**23)
 assert.equal(pcm.length,found.trimmed)
 // The encoded file is what plays. Its peak is a little below the master's.
 const peak=10**(found.dbtp/20)
 assert.ok(Math.abs(peak*drill.gain-.18)<.01,String(peak*drill.gain))
 // The voice starts at the first peak, so job time is clip time plus 0.35 s.
 const level=(from,to)=>Math.sqrt(pcm.subarray((from-.35)*48000,(to-.35)*48000).reduce((n,v)=>n+v*v,0)/((to-from)*48000))
 for(let i=0;i<4;i++){
  const contact=.6*i+.5
  assert.ok(level(contact+.03,contact+.23)>1.6*level(contact-.1,contact),'pass '+i)
  // A miss is seen a frame late. Nothing of the pass may sound by then.
  assert.ok(level(contact,contact+.03)<1.5*level(contact-.1,contact),'lead '+i)
 }
})
for(const route of plate.routes)for(const trial of ['loss','equal','early','late','power','miss','gap','full','offsite','shelf','denied']){
 test(route.name+' / '+trial,()=>{
  const inv=createInventory(undefined,()=>true),unit=itemId(owner,id),actor='player'
  const place={anchor:id,city:'Waterloo',room:'PSE',level:1}
  const bins={input:bin([1050,350,150],6000,5),output:{...bin([560,360,250],3000,1),separate:true}}
  inv.register(owner,1,{units:[{key:id,owner:'pse',place:{anchor:id,offsite:true},def:{fixed:true,kind:'store',mass:160000,size:[1721,2160,1327],bins}}]})
  const run=createCrafting({inventory:inv,minute:()=>720,clear:()=>true,seed:37}),c=run.service
  c.registerRecipes(owner,1,[plate])
  let room='PSE',power=true,time=0
  const point={x:0,y:1.05,z:0}
  c.registerActor(actor,{read:()=>({...place,room,feet:{x:0,y:0,z:.7975},ready:true})})
  c.registerStation({id,place,family:'steel-press',base:{x:0,y:0,z:0},point,slots:1,tools,
    input:{unit,slot:'input'},output:{unit,slot:'output'},sample:()=>({open:true,permitted:trial!=='denied',power,
      tip:.024-motion(time).feed+(trial==='gap'?.020:trial==='miss'?.021:0)})})
  const supply=serial=>c.supply(actor,serial,route.id==='a'?'flat-bar':'spring-steel',actor,{parent:unit,slot:'input'},'fixture')
  assert.equal(supply('first').status,'committed')
  const events=[],effects=[]
  c.subscribe({},e=>events.push(e))
  const plan=()=>c.preview(actor,id,key(kind,route.id))
  const start=()=>c.start(plan().plan,c.nextStart(actor))
  if(trial==='denied'){assert.equal(plan().reason,'permission');run.dispose();return}
  assert.equal(plan().failure,10);assert.equal(plan().quality,45)
  run.test.force(trial==='loss'?9:10)
  const first=start()
  assert.equal(first.status,'started')
  assert.equal(plan().reason,'busy')
  function advance(n){for(let i=0;i<n;i++){time+=.01;run.advance(.01)}}
  advance(trial==='late'?231:229)
  if(['early','late'].includes(trial))run.interrupt(actor,'movement')
  if(trial==='power')power=false
  advance(11)
  if(['early','power','miss'].includes(trial)){
   assert.equal(events.at(-1).type,trial==='miss'?'finish':'cancel')
   if(trial==='miss')assert.equal(events.at(-1).elapsed,.6)
   assert.equal(c.practice(actor,'metal').points,0)
   assert.equal(inv.contents(unit).length,1)
   if(trial==='miss'){run.dispose();return}
   power=true;time=0;assert.equal(start().status,'started');advance(240)
  }
  const results=events.filter(e=>e.type==='result')
  assert.equal(results.length,1)
  const result=results[0].result
  assert.equal(result.waste,route.slots[0].require.mass_g-(trial==='loss'?0:90))
  assert.equal(c.practice(actor,'metal').points,trial==='loss'?1:2)
  if(trial==='loss'){assert.equal(result.outcome,'failed');run.dispose();return}
  if(trial==='full'){assert.equal(supply('second').status,'committed');assert.ok(plan().reason)}
  const item=result.item,collect=()=>c.collect(actor,id,item).status
  if(trial==='offsite'){room='E5';assert.equal(collect(),'refused');room='PSE'}
  assert.equal(collect(),'committed');assert.equal(collect(),'refused')
  let open=trial!=='shelf'
  c.registerVessel({id:'rack',use:'mount',on:'rack',read:()=>({open,point}),mix:e=>{effects.push(e);open=false}})
  if(!open){assert.equal(c.use(actor,item).status,'refused');assert.equal(c.product(item).uses,45);open=true}
  assert.equal(c.use(actor,item).status,'used');assert.equal(c.use(actor,item).status,'refused')
  assert.deepEqual(effects.map(e=>e.effect),[plate.effect])
  const inventory=createInventory(structuredClone(inv.save()),()=>true)
  const next=createCrafting({inventory,minute:()=>720,clear:()=>true,saved:run.save()})
  next.service.registerRecipes(owner,1,[plate])
  assert.equal(next.service.product(item).uses,44);assert.equal(next.service.product(item).holder,actor)
  next.dispose();run.dispose()
 })
}

// The collected bracket in a real student's hand, drawn by the real carry().
async function collected(t,side,saved){
 const bytes=await readFile('public/assets/student.glb')
 const {scene:student}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 const bindings=new Bindings(),body=bindings.attach('student',1,student,37)
 const inventory=createInventory(saved?.inventory),grips=new Grips(inventory,undefined,saved?.grips),stop=[]
 if(!saved)inventory.register('issuer',1,{units:[{key:'plate',owner:'player',def:plate.def,place:{actor:'player',slot:side==='R'?'right':'left'}}]})
 grips.register(owner,1,[profile])
 const ctx={avatar:{body},scene:new Scene(),signal:new AbortController().signal,rooms:{},onCleanup:fn=>stop.push(fn),
  physics:{blocked:()=>false,height:()=>-1}}
 const original=globalThis.fetch
 globalThis.fetch=async url=>new Response(await readFile('public'+url))
 t.after(()=>{globalThis.fetch=original;for(const fn of stop)fn();grips.dispose();bindings.releaseBody(body)})
 const seat={},held=carry(ctx,inventory,grips,()=>seat.item),item=itemId('issuer','plate')
 const ground={height:()=>0,blocked:()=>false}
 // The game updates its items first and poses the student afterwards.
 let time=0
 const pose=()=>{applyLayers(body,time);fitLayers(body,time);sampleBody(body,time)}
 const frame=()=>{time+=1/60;grips.fall(1/60,time,720,ground);held(time);pose()}
 const settle=async()=>{for(let i=0;i<200&&!grips.read(item)?.available;i++){frame();await new Promise(r=>setTimeout(r,5))}}
 const drawn=()=>{
  const found=[]
  for(const root of [student,ctx.scene])root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)found.push(o)})
  return found
 }
 pose()
 const own=drawn().length
 await settle()
 return {student,body,inventory,grips,seat,item,pose,frame,settle,drawn:()=>drawn().slice(own),now:()=>time}
}
for(const side of ['R','L'])test('the collected bracket lies in the hand and stays with it, '+side,async t=>{
 const {student,body,grips,seat,item,pose,frame}=await collected(t,side)
 const sample=grips.read(item)
 assert.equal(sample?.phase,'attached')
 assert.ok(sample.position<=.005&&sample.angle<=.05236,JSON.stringify(sample))
 const hand=body.bones['Hand'+side],mesh=hand.children.find(o=>o.isMesh)
 assert.ok(mesh)
 const offset=()=>hand.matrixWorld.clone().invert().multiply(mesh.matrixWorld).toArray()
 student.updateWorldMatrix(true,true)
 assert.ok(new Vector3().setFromMatrixScale(mesh.matrixWorld).distanceTo(new Vector3(1,1,1))<1e-6)
 // It rests on the open palm and fingers, neither through them nor at the wrist.
 const at=new Vector3().setFromMatrixPosition(mesh.matrixWorld)
 assert.ok(at.distanceTo(socket(body,'grip'+side))<.035,'from the palm '+at.distanceTo(socket(body,'grip'+side)))
 const gap=separation(body,side,profile,new Matrix4().copy(mesh.matrixWorld))
 assert.ok(gap>=-.0005&&gap<.002,'gap '+gap)
 // A step taken after the items have updated still carries the plate.
 const before=offset(),from=new Vector3().setFromMatrixPosition(mesh.matrixWorld)
 student.position.x+=.05;pose();student.updateWorldMatrix(true,true)
 assert.ok(Math.abs(new Vector3().setFromMatrixPosition(mesh.matrixWorld).sub(from).x-.05)<1e-6)
 assert.ok(offset().every((v,i)=>Math.abs(v-before[i])<1e-6))
 seat.item=item;frame()
 assert.equal(grips.read(item),undefined)
 assert.equal(hand.children.includes(mesh),false)
})
for(const knocked of [false,true])test('a '+(knocked?'knockdown':'punch')+' leaves one bracket, still in the hand, also after a reload',async t=>{
 const visit=await collected(t,'R'),{body,inventory,grips,item,frame,settle,now}=visit
 const one=({inventory,grips,drawn})=>{
  assert.equal(inventory.byProvider('issuer').length,1)
  assert.equal(holding(inventory.get(item),'player'),'R',JSON.stringify(inventory.get(item).place))
  assert.equal(grips.flight(item),undefined)
  assert.equal(grips.read(item)?.phase,'attached')
  assert.deepEqual(drawn().map(o=>o.parent.name),['HandR'])
 }
 one(visit)
 // A fall can take the body over just before the hit that caused it is reported.
 const token={id:'strike/1'}
 if(knocked)assert.ok(acceptPhysics(token,requestPhysics(body,token,now())))
 assert.ok(grips.hit('player',token.id,{city:'Waterloo',room:'PSE',level:1,time:now(),minute:720,velocity:new Vector3()}).ok)
 for(let i=0;i<60;i++)frame()
 if(knocked){body.controlled=false;await settle()}
 one(visit)
 one(await collected(t,'R',structuredClone({inventory:inventory.save(),grips:grips.save()})))
})

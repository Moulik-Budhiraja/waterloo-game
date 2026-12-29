import assert from 'node:assert/strict'
import test from 'node:test'
import {CENTER} from '../src/geo.ts'
import {Hud} from '../src/hud.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'
import {mount} from '../src/things/localized-text-system/screen.ts'

function fixture(t){
  const state={revision:0,text:1,locale:'en-CA'}
  t.after(mount({read:()=>state,resolve:r=>resolve(r,state.locale,state.revision)}))
  const fonts={status:'loaded',ready:Promise.resolve()}
  const calls={images:[],strokes:[],text:[],poses:[]}
  const noop=()=>{}
  let segments=0
  const g={miterLimit:10,save:noop,restore:noop,translate:noop,rotate:noop,scale:noop,
    fill:noop,arc:noop,moveTo:noop,closePath:noop,fillRect:noop,strokeText:noop,
    beginPath(){segments=0},lineTo(){segments++},stroke(){calls.strokes.push(segments)},
    drawImage(...args){calls.images.push(args)},fillText(text){calls.text.push(text)},
    measureText(text){return {width:text.length*6}}}
  const canvas=()=>Object.assign(new EventTarget(),{getContext:()=>g,width:384,height:384})
  const element=()=>({hidden:true,dataset:{},style:{},classList:{toggle:noop},
    setAttribute:noop,removeAttribute:noop,append(...nodes){this.lastChild=nodes.at(-1)}})
  const nodes={mini:canvas(),full:canvas()}
  let resets=[]
  const oldDocument=globalThis.document,oldObserver=globalThis.MutationObserver
  t.after(()=>{
    if(oldDocument)globalThis.document=oldDocument
    else delete globalThis.document
    if(oldObserver)globalThis.MutationObserver=oldObserver
    else delete globalThis.MutationObserver
  })
  globalThis.MutationObserver=class{
    observe(){}
    takeRecords(){const observed=resets;resets=[];return observed}
  }
  globalThis.document={fonts,documentElement:{lang:state.locale},
    querySelector:key=>nodes[key]??=element(),getElementById:key=>nodes[key]??=element(),
    createTextNode:element,createElement:tag=>tag==='canvas'?canvas():element()}
  const hud=new Hud({blocks:[],streets:[],areas:[]},noop,noop)
  const p={x:57.8,z:58.1}
  const draw=(yaw=1.438,room,bridge=false)=>hud.draw(p,yaw,'Arts Quad',room,bridge)
  hud.bindMapDraw(()=>calls.poses.push(hud.mapPose))
  return {hud,p,state,draw,calls,fonts,reset:()=>resets.push({attributeName:'width'})}
}

test('a stationary outdoor map keeps publishing fresh poses and repaints after every visible change',t=>{
  const {hud,p,draw,state,calls,fonts,reset}=fixture(t)
  hud.labels.push({text:'LIB',p:[p.x+30,p.z]})
  for(let i=0;i<20;i++)draw()
  assert.equal(calls.images.length,1)
  assert.deepEqual(calls.text,['LIB','N'])
  assert.equal(calls.poses.length,20)
  assert.notEqual(calls.poses[0],calls.poses[1])
  assert.deepEqual(calls.poses.at(-1),{...p,yaw:1.438,indoors:false})
  for(const change of [
    ()=>p.x+=1e-8,()=>p.z+=1e-8,()=>hud.labels[0].text='PSE',()=>hud.labels[0].p[1]+=.5,
    ()=>hud.labels.push({p:[p.x,p.z+25],text:'DC'}),()=>hud.mapProjection.radarWidth=190,
    ()=>hud.mini.width=200,()=>hud.mini.height=200,()=>hud.atlas.width=2048,
    ()=>hud.atlas.height=2048,()=>state.text=1.25,()=>state.revision++,
    ()=>fonts.ready=Promise.resolve(),reset,()=>hud.mini.dispatchEvent(new Event('contextrestored'))
  ]){
    const n=calls.images.length
    change();draw();draw()
    assert.equal(calls.images.length,n+1,String(change))
  }
  const n=calls.images.length
  draw(1.4380001);draw(1.4380001)
  assert.equal(calls.images.length,n+1)
  hud.refreshText()
  assert.deepEqual(calls.text.slice(-3),['PSE','DC','N'])
  fonts.status='loading';draw();draw()
  fonts.status='loaded';draw();draw()
  assert.equal(calls.images.length,n+5)
})

test('the map clips only the distant outline and still draws near the boundary at every bearing',t=>{
  const {p,draw,calls}=fixture(t)
  draw()
  assert.deepEqual(calls.strokes,[3])
  p.x=CENTER[0]-1299;p.z=CENTER[1]
  for(const yaw of [0,Math.PI/4,Math.PI/2,Math.PI]){
    draw(yaw)
    assert.ok(calls.strokes.at(-2)>500)
    assert.equal(calls.strokes.at(-1),3)
  }
  assert.equal(calls.images.length,5)
})

test('room, exit and bridge changes still redraw with a fixed camera',t=>{
  const {p,draw,state,calls}=fixture(t)
  const room={l:{b:{},doors:[{x:p.x+10,z:p.z}]},ground:true,world:(x,z)=>[x+p.x,z+p.z],
    outer:[[-12,-12],[12,-12],[12,12],[-12,12]],holes:[],marks:[],stairs:[],elevators:[],plan:{paths:[]},level:1}
  draw();draw(1,room)
  assert.deepEqual(calls.text.slice(-2),['EXIT','N'])
  room.marks.push([p.x,p.z,p.x+5,p.z,3])
  state.locale='fr-CA';state.revision++
  draw(1,room)
  assert.deepEqual(calls.text.slice(-2),['SORTIE','N'])
  assert.ok(calls.strokes.includes(1))
  const end={x:p.x+15,z:p.z,caption:'DC',owner:room.l,level:1}
  room.plan.paths.push({ends:[end,{...end,x:p.x-15,caption:'LIB'}],points:[[p.x+15,p.z],[p.x-15,p.z]],width:2})
  draw(1,room,true)
  assert.deepEqual(calls.text.slice(-3),['LIB','DC','N'])
  end.caption='PSE';draw(1,room,true)
  assert.deepEqual(calls.text.slice(-3),['LIB','PSE','N'])
  draw(1,undefined,true);draw();draw()
  assert.deepEqual(calls.poses.map(p=>p.indoors),[false,true,true,true,true,true,false,false])
  assert.equal(calls.images.length,3)
})

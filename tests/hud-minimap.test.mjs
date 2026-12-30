import assert from 'node:assert/strict'
import test from 'node:test'
import {CENTER} from '../src/geo.ts'
import {Hud,places} from '../src/hud.ts'
import {chart,radar} from '../src/things/map-icon-set/views.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'
import {mount} from '../src/things/localized-text-system/screen.ts'

function fixture(t,mobile=false,streets=[]){
  const state={revision:0,text:1,locale:'en-CA'}
  t.after(mount({read:()=>state,resolve:r=>resolve(r,state.locale,state.revision)}))
  const fonts={status:'loaded',ready:Promise.resolve()}
  const calls={images:[],strokes:[],text:[],poses:[],scales:[],lines:[],travel:[]}
  const noop=()=>{}
  let segments=0
  const g={miterLimit:10,save:noop,restore:noop,translate:noop,rotate:noop,scale(...args){calls.scales.push(args)},
    fill:noop,arc:noop,moveTo(...p){calls.lines.push(p)},closePath:noop,fillRect:noop,strokeText:noop,
    beginPath(){segments=0},lineTo(...p){segments++;calls.lines.push(p)},stroke(){calls.strokes.push(segments)},
    drawImage(...args){calls.images.push(args)},fillText(text){calls.text.push(text)},
    measureText(text){return {width:text.length*6}}}
  const canvas=()=>Object.assign(new EventTarget(),{getContext:()=>g,width:384,height:384})
  const element=()=>({hidden:true,dataset:{},style:{},classList:{toggle:noop},
    setAttribute:noop,removeAttribute:noop,append(...nodes){this.lastChild=nodes.at(-1)}})
  const buttons=[]
  const nodes={mini:canvas(),full:canvas(),chart:{...element(),append:b=>buttons.push(b),querySelectorAll:()=>buttons}}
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
  globalThis.document={fonts,documentElement:{lang:state.locale},body:{classList:{add:noop}},querySelectorAll:()=>[],
    querySelector:key=>nodes[key]??=element(),getElementById:key=>nodes[key]??=element(),
    createTextNode:element,createElement:tag=>tag==='canvas'?canvas():element()}
  const hud=new Hud({blocks:[],streets,areas:[]},(...args)=>calls.travel.push(args),noop,undefined,undefined,mobile)
  const p={x:57.8,z:58.1}
  const draw=(yaw=1.438,room,bridge=false)=>hud.draw(p,yaw,'Arts Quad',room,bridge)
  hud.bindMapDraw(()=>calls.poses.push(hud.mapPose))
  return {hud,p,state,draw,calls,fonts,buttons,nodes,reset:()=>resets.push({attributeName:'width'})}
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

test('stationary indoor radar reuses the picture until a drawing input changes',t=>{
  const {hud,p,draw,state,calls,fonts,reset}=fixture(t)
  hud.mini.getContext('2d').strokeRect=()=>{}
  const floor=()=>({
    l:{b:{},doors:[{x:p.x+10,z:p.z}]},ground:true,level:1,origin:[p.x,p.z],yaw:0,
    world(x,z){return [this.origin[0]+x,this.origin[1]+z]},
    outer:[[-12,-12],[12,-12],[12,12],[-12,12]],holes:[],annexes:[],
    marks:[[p.x,p.z,p.x+5,p.z,3]],elevators:[{x:p.x-11,z:p.z}],
    stairs:[{bottom:[p.x,p.z],top:[p.x,p.z+4],width:2}],plan:{paths:[]}
  })
  const room=floor(),joined=floor(),stair=room.stairs[0]
  const end={x:p.x+15,z:p.z,owner:room.l,level:1,label:'LIB'}
  const path={ends:[end,{...end,x:p.x-15,label:'DC'}],points:[[p.x+15,p.z],[p.x-15,p.z]],width:2}
  room.plan.paths.push(path)
  let yaw=1,bridge=false
  const tick=()=>draw(yaw,room,bridge)
  const paints=()=>calls.text.filter(s=>s==='N').length
  for(let i=0;i<30;i++)tick()
  assert.equal(paints(),1)
  assert.deepEqual(calls.text,['EXIT','↕','LIB','DC','N'])
  assert.equal(calls.poses.length,30)
  assert.ok(calls.poses.every(p=>p.indoors))
  for(const change of [
    ()=>p.x+=1e-8,()=>p.z+=1e-8,()=>yaw+=1e-8,
    ()=>room.outer[1][0]++,()=>room.origin[0]++,()=>room.yaw+=.1,
    ()=>room.holes.push([[0,0],[0,3],[3,3]]),()=>room.holes[0][0][1]++,
    ()=>room.annexes.push([[12,0],[16,0],[16,4]]),()=>room.annexes[0][2][1]++,
    ()=>room.marks[0][4]=2,()=>room.marks[0][2]++,()=>room.l.b.shop=true,
    ()=>stair.top[0]++,()=>stair.bottom[1]++,()=>stair.width++,
    ()=>stair.arc={center:[p.x,p.z],radius:2,start:0,sweep:1},
    ()=>stair.arc.center[0]++,()=>stair.arc.radius++,()=>stair.arc.sweep+=.1,()=>stair.arc.start+=.2,
    ()=>room.l.doors[0].z++,()=>room.elevators[0].x++,()=>room.ground=false,()=>room.ground=true,
    ()=>path.width++,()=>path.points[1][1]++,()=>end.label='SLC',()=>end.caption='PSE',
    ()=>end.x++,()=>end.level++,()=>end.level--,()=>end.owner=joined.l,
    ()=>room.level++,()=>room.level--,()=>room.joined=joined,()=>joined.marks[0][1]++,
    ()=>joined.outer[0][0]++,()=>joined.elevators[0].x=p.x,()=>joined.l.doors[0].x=p.x,
    ()=>room.joined=undefined,()=>bridge=true,()=>end.caption='PAC',()=>bridge=false,
    ()=>{state.locale='fr-CA';state.revision++},()=>state.text=1.25,
    ()=>fonts.ready=Promise.resolve(),()=>hud.mapProjection.radarWidth=190,
    ()=>hud.mini.width=300,()=>hud.mini.height=300,reset,()=>hud.mini.dispatchEvent(new Event('contextrestored'))
  ]){
    const before=paints()
    change();tick();tick()
    assert.equal(paints(),before+1,String(change))
  }
  assert.ok(calls.text.includes('SORTIE'))
  const before=paints()
  fonts.status='loading';tick();tick()
  fonts.status='loaded';tick();tick()
  assert.equal(paints(),before+3)
  draw();tick();tick()
  assert.equal(paints(),before+5)
})

test('indoor labels select the nearest ground exit and lift across joined floors, keeping the first tie',t=>{
  const {p,draw,calls}=fixture(t)
  const floor=dx=>({l:{b:{},doors:[{x:p.x+dx,z:p.z}]},ground:true,level:1,world:(x,z)=>[x,z],
    outer:[[0,0],[0,1],[1,1]],holes:[],marks:[],stairs:[],elevators:[{x:p.x,z:p.z+dx}],plan:{paths:[]}})
  const room=floor(10)
  room.joined=floor(1)
  draw(0,room)
  assert.deepEqual(calls.text,['N']) // the nearest markers are under the cursor
  room.joined.ground=false
  draw(0,room)
  assert.deepEqual(calls.text.slice(-2),['EXIT','N'])
  const translations=[]
  const g=document.getElementById('mini').getContext('2d')
  g.translate=(x,z)=>translations.push([x,z])
  room.joined=floor(-10)
  draw(0,room)
  assert.deepEqual(calls.text.slice(-3),['EXIT','↕','N'])
  assert.deepEqual(translations.slice(-3,-1),[[p.x+10,p.z],[p.x,p.z+10]])
})

test('phone and desktop atlases keep the same streets, route projections, map scales and pin targets',async t=>{
  const route=[[57.8,58.1],[80,30],[93,4]]
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b)
  const globals={innerWidth:1000,innerHeight:900,devicePixelRatio:3}
  for(const key of Object.keys(globals)){
    const old=Object.getOwnPropertyDescriptor(globalThis,key)
    t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key]})
  }
  Object.assign(globalThis,globals)
  let desktop
  for(const mobile of [false,true])await t.test(mobile?'phone':'desktop',async t=>{
    const {hud,draw,calls,p,nodes,buttons}=fixture(t,mobile,[{p:route,type:'road',w:7}])
    const side=mobile?2048:4096
    assert.deepEqual([hud.atlas.width,hud.atlas.height],[side,side])
    assert.deepEqual(calls.lines,route)
    const [f]=calls.scales[0]
    const frame=[side/f,hud.mapProjection]
    draw(Math.PI/4)
    const [,x,y,w,h,...destination]=calls.images[0]
    near((x+w/2-side/2)/f,p.x-CENTER[0]);near((y+h/2-side/2)/f,p.z-CENTER[1])
    near(w/f,312);near(h/f,312)
    const mini=radar(hud,hud.mapPose,160)
    frame.push(destination,route.map(pt=>mini.project(...pt)))
    assert.equal(hud.mapProjection.radarWidth,208)
    for(const size of [320,720]){
      const rect={left:30,top:40,width:size,height:size}
      hud.chart.clientWidth=size
      hud.full.style={}
      hud.full.getBoundingClientRect=hud.chart.getBoundingClientRect=()=>rect
      for(const b of buttons){
        b.offsetWidth=22
        b.getBoundingClientRect=()=>({left:rect.left+size*parseFloat(b.style.left)/100-11,
          top:rect.top+size*parseFloat(b.style.top)/100-11,width:22,height:22})
      }
      hud.map(p)
      assert.equal(hud.full.width,2*size)
      assert.equal(nodes.scale.textContent,size<530?'500 m':'200 m')
      assert.equal(hud.mapProjection.width,2949)
      const view=chart(hud,hud.mapPose,rect)
      frame.push(calls.images.at(-1).slice(1),buttons.map(b=>[b.style.left,b.style.top]),route.map(pt=>view.project(...pt)))
      buttons[3].onclick()
      assert.deepEqual(calls.travel.at(-1),[3])
      const point=view.project(places[8].x,places[8].z)
      nodes.pin.offsetWidth=20
      nodes.pin.style.removeProperty=nodes.pin.style.setProperty=()=>{}
      hud.mark=(x,z)=>({x,z,offset:0,label:'Lake'})
      await hud.dropPin(rect.left+point.x,rect.top+point.y)
      near(parseFloat(nodes.pin.style.left)*size/100,point.x)
      near(parseFloat(nodes.pin.style.top)*size/100,point.y)
      nodes.depart.onclick()
      const [index,target]=calls.travel.at(-1)
      assert.equal(index,-1)
      near(target.x,places[8].x);near(target.z,places[8].z)
      hud.clearPin()
    }
    if(mobile)assert.deepEqual(frame,desktop)
    else desktop=frame
  })
})

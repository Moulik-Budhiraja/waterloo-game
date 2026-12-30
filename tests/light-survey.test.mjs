import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {Bounds} from '../src/physics.ts'
import {renderBinding} from '../src/things/night-light-rendering/renderer.ts'
import {source} from '../src/things/night-light-rendering/photometry.ts'

const mount=(i,fields={})=>source('surfaces',{
  id:String(i),key:'lamp/'+i,world:'waterloo',level:0,position:{x:i%8,y:4,z:0},
  kind:'point',rangeM:6,candela:60,kelvin:3000,evidence:{position:'test'},...fields
},1)
const lights=()=>Array.from({length:128},(_,i)=>mount(i))
function district(){
  const physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  const wall={a:[-4,2],b:[4,2],r:.1,base:0,top:7,camera:false,owner:{b:{id:7}}}
  physics.walls.grid.add(wall,0,2)
  const binding=renderBinding(new Scene(),physics,{initTexture(){}},{x:2,z:1})
  const page=()=>binding.values.nightData.value
  const stage=(sources=lights())=>{binding.stage(sources)();return page()}
  return {physics,wall,binding,page,stage}
}

test('an equivalent survey retains its texture while the registry advances and moving lights stay live',()=>{
  const {binding,stage,page}=district()
  const first=stage(),version=binding.stats().version
  const stable=binding.stage(lights())
  assert.equal(binding.stats().version,version)
  stable()
  assert.equal(binding.stats().version,version+1)
  assert.equal(page(),first)
  const rows=lights()
  rows[45]=mount(45,{dimmer:.32})
  const next=stage(rows)
  assert.notEqual(next,first)
  assert.equal(stage(rows),next)
  const back=binding.stage(rows)
  const third=stage()
  assert.notEqual(third,next)
  back()
  assert.notEqual(page(),third)
  const moving=mount(151,{position:{x:2,y:1,z:1}})
  binding.stageMotion([moving])()
  const both=page()
  assert.equal(stage(rows),both)
  assert.equal(binding.values.nightClear.value.w,0)
  assert.equal(binding.active().at(-1),'surfaces/151')
  binding.suspend()
})

test('a new pane must be checked against the walls seen by the lights, even without a new bulb',()=>{
  const {wall,binding,stage}=district()
  const panes=new Map(),glass={a:[1,2],b:[3,2],base:2,top:4}
  const survey=()=>{binding.optics.reset(panes,[]);return stage()}
  const solid=survey()
  const data=solid.image.data
  // Light zero's first shadow link points at the wall's two texels.
  const slot=4*Math.trunc(Math.abs(data[Math.abs(data[13])]))+7
  assert.equal(data[slot],0)
  panes.set(8,[glass])
  assert.equal(survey(),solid)
  assert.equal(data[slot],0)
  panes.set(7,[glass])
  binding.optics.reset(panes,[])
  const install=binding.stage(lights())
  assert.equal(data[slot],0)
  install()
  const open=solid
  assert.equal(binding.values.nightData.value,open)
  const first=data[slot]
  assert.equal(first,128*4)
  function cut(){
    const header=4*(data[slot]+1)
    assert.equal(data[header+1],1)
    const offset=data[header]*4
    return [...data.slice(offset,offset+4)]
  }
  assert.deepEqual(cut(),[5,7,2,4])
  assert.equal(survey(),open)
  assert.equal(data[slot],first)
  glass.top=5
  const tall=survey()
  assert.equal(tall,open)
  assert.deepEqual(cut(),[5,7,2,5])
  panes.delete(7)
  assert.equal(survey(),open)
  assert.equal(data[slot],0)
  panes.set(7,[glass])
  assert.equal(survey(),open)
  assert.deepEqual(cut(),[5,7,2,5])
  wall.base=9
  const absent=survey()
  assert.notEqual(absent,tall)
  assert.equal(binding.stats().links,0)
  wall.base=0
  assert.notEqual(survey(),absent)
  assert.ok(binding.stats().links>0)
  binding.suspend()
})

test('room holes, wall ordering, cell changes and a custom resolver invalidate a static survey',()=>{
  const {physics,wall,binding,stage}=district()
  const room={outer:[[-2,-2],[2,-2],[2,2],[-2,2]],holes:[],floorVoids:[],origin:[0,0],yaw:0,y:1,h:6}
  const rooms=()=>{binding.optics.reset(new Map(),[room]);return stage()}
  const intact=rooms()
  assert.equal(rooms(),intact)
  room.floorVoids.push([[-1,-1],[1,-1],[1,1],[-1,1]])
  const hole=rooms()
  assert.notEqual(hole,intact)
  room.floorVoids[0][1][0]=.8
  assert.notEqual(rooms(),hole)
  const grid=physics.walls.grid
  const copy={...wall,a:[-4,3],b:[4,3]}
  grid.add(copy,0,3)
  const more=stage()
  grid.at(0,3).reverse()
  const reversed=stage()
  assert.notEqual(reversed,more)
  grid.at(0,3).pop()
  const fewer=stage()
  assert.notEqual(fewer,reversed)
  const resolve=binding.optics.wall.bind(binding.optics)
  let n=0
  binding.optics.wall=w=>{n++;return resolve(w)}
  assert.notEqual(stage(),fewer)
  assert.ok(n>=128)
  binding.suspend()
})

test('updating glass on a full light page repacks instead of overwriting a cell header',()=>{
  const {binding,stage}=district()
  const full=Array.from({length:8192},(_,i)=>mount(i))
  const solid=stage(full)
  const glass={a:[1,2],b:[3,2],base:2,top:4}
  binding.optics.reset(new Map([[7,[glass]]]),[])
  const open=stage(full)
  assert.notEqual(open,solid)
  const data=open.image.data
  const slot=4*Math.trunc(Math.abs(data[Math.abs(data[13])]))+7
  assert.ok(data[slot]>4*full.length)
  const row=data[4*(data[slot]+1)]*4
  assert.deepEqual([...data.slice(row,row+4)],[5,7,2,4])
  binding.suspend()
})

test('the pane update uploads both its new cut and the wall pointer from the restoration copy',()=>{
  const uploads=[]
  const gl={pixelStorei(){},texSubImage2D(...args){uploads.push(args)}}
  const renderer={initTexture(){},getContext:()=>gl,state:{activeTexture(){},bindTexture(){},unbindTexture(){}},
    properties:{get:()=>({__webglTexture:{}})}}
  const physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  physics.walls.grid.add({a:[-4,2],b:[4,2],r:.1,base:0,top:7,camera:false,owner:{b:{id:7}}},0,2)
  const binding=renderBinding(new Scene(),physics,renderer,{x:0,z:0})
  binding.stage(lights())()
  binding.resume()
  const page=binding.values.nightData.value,{data,width}=page.image
  const slot=4*Math.trunc(Math.abs(data[data[13]]))+7
  binding.optics.reset(new Map([[7,[{a:[1,2],b:[3,2],base:2,top:4}]]]),[])
  binding.stage(lights())()
  assert.equal(binding.values.nightData.value,page)
  assert.equal(uploads.length,2)
  for(const [i,offset] of [4*data[slot],slot].entries()){
    const [, ,x,y,w,h,,,copy,start]=uploads[i]
    assert.equal(copy,data)
    assert.equal(x,0)
    assert.equal(w,width)
    assert.equal(start,4*width*y)
    assert.ok(start<=offset&&offset<start+4*width*h)
  }
  binding.stage(lights())()
  assert.equal(uploads.length,2)
  const before=data.slice(),version=binding.stats().version
  const send=gl.texSubImage2D
  let transfers=0
  gl.texSubImage2D=()=>{if(++transfers===2)throw Error('transfer failed')}
  binding.optics.reset(new Map([[7,[{a:[1,2],b:[3,2],base:2,top:6}]]]),[])
  assert.throws(binding.stage(lights()),/transfer failed/)
  assert.equal(binding.stats().version,version)
  assert.deepEqual(data,before)
  gl.texSubImage2D=send
  binding.stage(lights())()
  assert.equal(uploads.length,4)
  assert.notEqual(data[slot],before[slot])
  binding.suspend()
})

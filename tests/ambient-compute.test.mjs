import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DataUtils,Triangle,Vector3} from 'three'
import {bake,scale,width} from '../src/things/ambient-light-and-occlusion/atlas.ts'
import {indexFaces} from '../src/things/ambient-light-and-occlusion/grid.ts'
import {contact,directions} from '../src/things/ambient-light-and-occlusion/index.ts'
import {collect,pageBuilder} from '../src/things/ambient-light-and-occlusion/triangles.ts'
import {hierarchy} from '../src/things/ambient-light-and-occlusion/trace.ts'

const centre={x:0,y:0,z:0}
function packet(part,positions,extra={}){
  return {
    part,first:0,end:positions.length/3,ground:false,room:false,metal:0,transmission:0,
    pos:{data:Float64Array.from(positions),stride:3,offset:0,scale:1},
    tint:[.5,.4,.3],bounds:[0,0,0,40],transform:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],...extra
  }
}
function build(packets,radius){
  const builder=pageBuilder(centre,radius)
  builder.add(packets)
  return builder.finish()
}
function seeded(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/2**32
}

test('a triangle can be reached beyond the index and win a coincident hit in an earlier cell',()=>{
  const plane=(u,v)=>packet('shared',[u,.515625,-2,v,.515625,-2,u,.515625,8],{tint:[u,0,0]})
  const long=plane(0,15),short=plane(6,7)
  const point=new Vector3(.125,.12,.25),dir=new Vector3(1,.0625,0)
  const outside=indexFaces(build([long],4),centre,4).first(point,dir,12)
  assert.equal(outside.distance,6.33)
  const page=build([long,short],16)
  // Same part, primitive and distance. The long triangle was encountered first.
  const tie=indexFaces(page,centre,16).first(point,dir,12)
  assert.equal(tie.distance,outside.distance)
  assert.equal(tie.face.colour[0],0)
})

test('an exact triangle edge is covered while an arbitrarily small negative barycentric is outside',()=>{
  const page=build([packet('panel',[0,1,0,1,1,0,0,1,1])],4)
  const field=indexFaces(page,centre,4),up=new Vector3(0,1,0)
  assert.equal(field.first(new Vector3(0,0,.25),up).distance,1)
  assert.equal(field.first(new Vector3(-Number.EPSILON/32,0,.25),up),undefined)
})

test('hemisphere rays on metre cells, midplanes and shared triangle edges preserve both crossings',()=>{
  const sheet=(part,y)=>packet(part,[
    -3,y,-3,3,y,-3,-3,y,3,3,y,3,-3,y,3,3,y,-3
  ],{transmission:.5})
  const packets=[sheet('pane',.75),sheet('roof',1.75)]
  const original=hierarchy(collect(packets,centre,6,true).faces)
  const field=indexFaces(build(packets,6),centre,6,{words:new Uint32Array(5000),octants:new Uint8Array(720*1024)})
  const up=new Vector3(0,1,0),rays=[up,...directions(up),new Vector3(1,1,-1),new Vector3(-1,1,1)]
  for(const x of [-1,-.5,0,.5,1])for(const delta of [-1e-10,-Number.EPSILON,0,Number.EPSILON,1e-10]){
    const point=new Vector3(x+delta,.125,-x)
    const home=field.prepareHemisphere(point,up)
    assert.notEqual(home,-1)
    for(const dir of rays)for(const min of [0,.625]){
      const expected=original.first(point,dir,4,min),hit=field.first(point,dir,4,min,home)
      assert.equal(hit?.distance,expected?.distance)
      assert.equal(hit?.face.part,expected?.face.part)
      assert.equal(hit?.face.primitive,expected?.face.primitive)
    }
  }
})

test('an overflowing direction list falls back to every triangle in the cell',()=>{
  const ix=Uint16Array.from({length:513*3},(_,i)=>i%3)
  const panel=packet('panel',[-1,.5,-1,1,.5,-1,0,.5,1],{ix,end:ix.length})
  const field=indexFaces(build([panel],4),centre,4,{words:new Uint32Array(5000),octants:new Uint8Array(720*1024)})
  const up=new Vector3(0,1,0),home=field.prepareHemisphere(centre,up)
  assert.equal(home,-1)
  const hit=field.first(centre,up,4,0,home)
  assert.equal(hit.distance,.5)
  assert.equal(hit.face.primitive,0)
})

test('random packed rays preserve cutouts, nearest distances and colours with and without atlas scratch',()=>{
  const random=seeded(42629),range=n=>(random()*2-1)*n
  const packets=[]
  for(let i=0;i<8;i++){
    const points=[],texels=[]
    for(let k=0;k<160;k++){
      const x=range(4),y=range(2),z=range(4)
      points.push(x,y,z,x+range(1.5),y+range(1.5),z+range(1.5),x+range(2),y+range(2),z+range(2))
      texels.push(0,0,1,0,0,1)
    }
    const cutout={
      uv:{data:Float32Array.from(texels),offset:0,stride:2,scale:1},
      mask:{alpha:Uint8Array.of(0b101001),bits:true,width:3,height:2,flip:true,cut:128}
    }
    packets.push(packet('mesh'+i,points,{tint:[i/8,.5,.75],...(i%3===0?cutout:{})}))
  }
  const page=build(packets,10),reference=hierarchy(collect(packets,centre,10,true).faces)
  const words=new Uint32Array(100000)
  for(let i=0;i<words.length;i+=2)words[i]=i+1
  const full=indexFaces(page,centre,10,{words,octants:new Uint8Array(720*1024).fill(255)})
  const small=indexFaces(page,centre,10,{words:new Uint32Array(2),octants:new Uint8Array(1)})
  const o=new Vector3(),d=new Vector3()
  let hits=0
  for(let i=0;i<1200;i++){
    o.set(range(4),range(2),range(4))
    d.set(range(1),range(1),range(1))
    if(i%5===0)d.setComponent(i%3,0)
    d.normalize()
    const min=i%3?0:random(),limit=2+random()*3,expected=reference.first(o,d,limit,min)
    if(expected)hits++
    for(const field of [full,small]){
      const got=field.first(o,d,limit,min,field.prepareHemisphere(o,d))
      assert.equal(got?.distance,expected?.distance)
      assert.equal(got?.face.part,expected?.face.part)
      assert.equal(got?.face.primitive,expected?.face.primitive)
      assert.deepEqual(got?.face.colour,expected?.face.colour)
    }
  }
  assert.ok(hits>200)
  for(let i=0;i<words.length;i+=2)assert.equal(words[i],i+1)
})

test('large pages preserve high triangle IDs when the octant masks need their own bytes',()=>{
  const sheet=(part,y)=>packet(part,[-1,y,-1,1,y,-1,0,y,1])
  const page=build([sheet('high',.75),sheet('low',.25)],2)
  const [high,low]=page.blocks
  page.blocks=Array.from({length:1024},(_,i)=>({...high,part:'high'+i}))
  page.blocks.push(low)
  page.length=page.blocks.length
  const field=indexFaces(page,centre,2)
  const hit=field.first(centre,new Vector3(0,1,0))
  assert.equal(hit.face.part,'low')
  assert.equal(hit.distance,.25)
})

test('floor contact tiles agree with direct closest points across height and tile boundaries',()=>{
  const random=seeded(9988),patch=(part,x,y)=>packet(part,[
    x,y,-2,x+2,y,-2,x+2,y,2,x,y,-2,x+2,y,2,x,y,2
  ],{ground:true})
  const ground=[patch('lower',-2,.125),patch('upper',0,.875)]
  const points=[]
  for(let i=0;i<96;i++){
    const x=4*random()-2,z=4*random()-2,y=(i%2?.125:.875)+random()*.5-.25
    points.push(x,y,z,x+.29,y+.04,z-.13,x+.05,y+.35,z+.34)
  }
  const blockers=packet('edges',points),{data}=bake([...ground,blockers],centre)
  const faces=collect([blockers],centre,80,true).faces.map(({a,b,c})=>new Triangle(a,b,c))
  const p=new Vector3(),q=p.clone(),n=p.clone()
  let touched=0
  for(let j=-24;j<24;j++)for(let i=-24;i<24;i++){
    const y=i<0?.125:.875
    p.set((i+width/2+.5)/scale-48,y,(j+width/2+.5)/scale-48)
    let gap=Math.fround(.24)
    for(const triangle of faces){
      const {a,b,c}=triangle
      if(Math.max(a.y,b.y,c.y)<y+.002)continue
      triangle.closestPointToPoint(p,q)
      if(q.y<y+.002&&Math.abs(triangle.getNormal(n).y)>.9)continue
      gap=Math.fround(Math.min(gap,p.distanceTo(q)))
    }
    if(gap<.23)touched++
    const k=4*((j+width/2)*width+i+width/2)
    assert.equal(data[k],DataUtils.toHalfFloat(y))
    assert.equal(data[k+1],DataUtils.toHalfFloat(contact(gap)))
  }
  assert.ok(touched>100)
})

test('steep rays still reach the far side of empty tiles at the slope boundary',()=>{
  const up=new Vector3(0,1,0)
  for(const sx of [-1,0,1])for(const sz of [-1,0,1]){
    const slope=(Math.abs(sx)+Math.abs(sz))/2
    if(!slope)continue
    const o=new Vector3(sx*1.99,.99,sz*1.99)
    // Start just short of a tile corner. Both panes are a long way
    // beyond the first empty column, barely above the limiting slope.
    function sheet(part,y,transmission){
      const x=o.x+sx*(y-o.y)/slope,z=o.z+sz*(y-o.y)/slope
      return packet(part,[x-.08,y,z-.08,x+.08,y,z-.08,x,y,z+.08],{transmission,ground:true})
    }
    const objects=[sheet('glass',15.1,.5),sheet('roof',15.25,0)]
    const reference=hierarchy(collect(objects,centre,34,true).faces)
    const field=indexFaces(build(objects,34),centre,34,{
      words:new Uint32Array(10000),octants:new Uint8Array(720*1024).fill(255)
    })
    const home=field.prepareHemisphere(o,up)
    for(const tilt of [-1e-5,0,1e-5]){
      const dir=new Vector3(sx,slope+tilt,sz).normalize()
      let min=0
      for(const part of ['glass','roof']){
        const expected=reference.first(o,dir,32,min),hit=field.first(o,dir,32,min,home)
        assert.equal(expected?.face.part,part)
        assert.equal(hit?.face.part,part)
        assert.equal(hit.distance,expected.distance)
        min=hit.distance+1e-6
      }
      assert.equal(field.first(o,dir,32,min,home),undefined)
    }
  }
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DataUtils,Triangle,Vector3} from 'three'
import {bake,half,scale,width} from '../src/things/ambient-light-and-occlusion/atlas.ts'
import {contact} from '../src/things/ambient-light-and-occlusion/index.ts'
import {volume} from '../src/things/ambient-light-and-occlusion/volume.ts'

const centre={x:0,y:0,z:0}
function packet(part,vertices,extra={}){
  return {part,ground:false,room:false,metal:0,transmission:0,bounds:[0,0,0,100],
    pos:{data:new Float64Array(vertices),stride:3,offset:0,scale:1},
    first:0,end:vertices.length/3,tint:[1,1,1],
    transform:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],...extra}
}

test('contacts at page edges agree with exact closest points, including a blocker outside the page',()=>{
  const terrain=packet('ground',[-50,0,-50,-50,0,50,50,0,-50,50,0,-50,-50,0,50,50,0,50],{ground:true})
  const vertices=[
    [48.16,0,47,48.16,1,47,48.16,0,48.5],
    [-48,.002,-48,-48,.002,-47.5,-47.5,.002,-48],
    [-.3,-.1,.1,.35,.2,.2,.35,.3,.2],
    [-.5,.15,-.2,.5,.15,-.2,.5,.1500001,-.1999999]
  ]
  const blockers=vertices.map((v,i)=>packet(String(i),v))
  const {data}=bake([terrain,...blockers],centre)
  const triangles=vertices.map(v=>new Triangle(new Vector3().fromArray(v),new Vector3().fromArray(v,3),new Vector3().fromArray(v,6)))
  const point=new Vector3(),q=new Vector3(),n=new Vector3()
  for(const offset of [0,width/2-8,width-16]){
    for(let j=offset;j<offset+16;j++)for(let i=offset;i<offset+16;i++){
      point.set(-48+(i+.5)/scale,0,-48+(j+.5)/scale)
      let gap=Math.fround(.24)
      for(const triangle of triangles){
        triangle.closestPointToPoint(point,q)
        if(q.y<.002&&Math.abs(triangle.getNormal(n).y)>.9)continue
        gap=Math.min(gap,Math.fround(point.distanceTo(q)))
      }
      const k=4*(j*width+i)
      assert.equal(data[k],half(0))
      assert.equal(data[k+1],half(contact(gap)))
    }
  }
  assert.ok(data[4*(width*width-1)+1]<half(contact(.24)))
})

test('dominant voxel projections keep the right axis, height stride and signed distance',()=>{
  const grid={side:4,rows:5,pitch:.5,base:-1,offset:7}
  for(const axis of [0,1,2]){
    const point=(u,v)=>{
      const xyz=[0,0,0]
      xyz[axis]=-.375
      xyz[(axis+1)%3]=u
      xyz[(axis+2)%3]=v
      return new Vector3(...xyz)
    }
    const face={part:'sheet',primitive:0,transmission:0,colour:[1,0,0],
      a:point(-3,-3),b:point(8,-3),c:point(-3,8)}
    const data=new Uint16Array(4*(7+4*4*5)).fill(123)
    volume(data,[face],centre,grid,()=>{})
    for(let y=0;y<5;y++)for(let z=0;z<4;z++)for(let x=0;x<4;x++){
      const d=Math.abs([x,y,z][axis]-1),at=4*(7+x+4*z+16*y)
      assert.equal(DataUtils.fromHalfFloat(data[at+2]),d?-d:16)
      assert.equal(data[at+3],d?123:half(180+axis*5+1))
      assert.equal(data[at],123)
    }
  }
})

test('skipping distant packed blocks preserves each progress notification',()=>{
  const ix=new Uint16Array(3*100001)
  for(let i=0;i<ix.length;i++)ix[i]=i%3
  const far=packet('far',[70,0,1,70,1,1,70,0,2],{ix,end:ix.length})
  const events=[]
  const page=bake([far],centre,stage=>events.push(stage))
  assert.equal(page.faces,100001)
  assert.deepEqual(events.filter(s=>s.startsWith('blocker')||s.startsWith('volume')),
    ['blocker60000','volume144-100000','volume112-100000'])
})

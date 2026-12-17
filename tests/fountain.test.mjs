import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {Matrix4,Ray,Vector3} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {fountainShape} from '../src/fountain-model.ts'
import {fixture} from '../src/drinking-fountain.ts'
import {where} from './world.mjs'
import {floor} from './routes.mjs'
import {approaches,actions} from './activity.mjs'

const bytes=readFileSync(new URL('../public/assets/fountain.glb',import.meta.url))
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const shape=fountainShape(scene),P=shape.getAttribute('position'),C=shape.getAttribute('color')
const near=(a,b,e=.0015)=>assert.ok(Math.abs(a-b)<e,a+' should be '+b)
const points=[...Array(P.count).keys()].map(i=>[P.getX(i),P.getY(i),P.getZ(i)])

test('The fountain matches the manufacturer levels and leaves the knee space open',()=>{
  shape.computeBoundingBox()
  const {min,max}=shape.boundingBox
  near(max.x-min.x,fixture.width);near(max.z,fixture.depth);near(min.z,0);near(max.y,fixture.top)
  near(min.y,fixture.bottom,.004)
  assert.ok(Math.min(...points.filter(p=>p[2]>.28).map(p=>p[1]))>=.6855,'Apron drops into the knee space')
  // Look straight down into the basin, clear of the rest and mouthguard.
  for(const [x,z] of [[-.12,.23],[-.1,.35],[.05,.33],[.1,.25]]){
    let top=0
    const ray=new Ray(new Vector3(x,2,z),new Vector3(0,-1,0)),hit=new Vector3(),v=i=>new Vector3(...points[shape.index.getX(i)])
    for(let i=0;i<shape.index.count;i+=3)if(ray.intersectTriangle(v(i),v(i+1),v(i+2),false,hit))top=Math.max(top,hit.y)
    assert.ok(top>.745&&top<.76,'Basin is '+top+' at '+[x,z])
  }
  // The filler is a shallow 90 mm housing. Only the mouthguard rises in front.
  assert.ok(points.every(([x,y,z])=>y<.9||z<.092))
  assert.ok(points.filter(p=>p[1]>.83&&p[2]>.12).every(p=>p[0]>.1))
  assert.deepEqual(scene.children.map(o=>o.name).sort(),['Breakable_Optics','Combustible_Polymer','Fixed','Movable_Polymer'])
  assert.ok(shape.index.count/3<13000)
})

const surfaceKind=shape.getAttribute('surface'),lamp=shape.getAttribute('uv')
const of=(kind,keep=()=>true)=>points.map((p,i)=>i).filter(i=>surfaceKind.getX(i)===kind&&keep(points[i]))
const average=list=>{
  assert.ok(list.length)
  return [0,1,2].map(k=>list.reduce((t,i)=>t+[C.getX,C.getY,C.getZ][k].call(C,i),0)/list.length)
}
test('The finish is the neutral gray moulding over a flecked granite cabinet',()=>{
  const cap=average(of(0,p=>p[1]>1.305)),cabinet=average(of(179))
  assert.ok(cap[0]<cap[2]*1.25&&cap[0]>.33,'Cap '+cap)
  assert.ok(Math.min(...cabinet)>.6,'Cabinet '+cabinet)
  assert.ok(of(179).every(i=>points[i][1]<.69))
})

test('The bottle counter, three blue filter lights and alcove lamp are lit',()=>{
  const display=of(8,p=>p[1]>1.2)
  const blue=display.filter(i=>C.getZ(i)>C.getX(i)*3),spots=[]
  for(const i of blue)if(!spots.some(q=>Math.hypot(q[0]-points[i][0],q[1]-points[i][1])<.0055))spots.push(points[i])
  assert.equal(spots.length,3)
  const counter=display.filter(i=>!blue.includes(i)).map(i=>points[i])
  assert.ok(Math.max(...counter.map(p=>p[0]))-Math.min(...counter.map(p=>p[0]))>.04)
  // Eight digits stand clear of the lit panel, so the counter is never blank.
  const digits=points.filter((p,i)=>surfaceKind.getX(i)===0&&p[1]>1.235&&p[1]<1.247&&p[2]>.0917)
  assert.ok(digits.length>80)
  assert.ok(digits.every(p=>p[2]>Math.max(...counter.map(q=>q[2]))))
  assert.equal(new Set(digits.map(p=>Math.floor((p[0]*1000-1.6)/5.1))).size,8)
  // The panel is brightest beside the lamp and fades toward the basin.
  const wash=of(178),at=(low,high)=>Math.max(...wash.filter(i=>points[i][1]>low&&points[i][1]<high).map(i=>lamp.getX(i)))
  assert.ok(at(1.1,1.14)>.8);assert.ok(at(.79,.85)<.12)
})

test('Two guide boxes sit to the right of the bottle outline',()=>{
  const print=points.filter((p,i)=>surfaceKind.getX(i)===0&&Math.abs(p[2]-.0282)<1e-4&&p[0]>.05&&p[1]<.91&&C.getX(i)>.8)
  for(const x of [.081,.122])assert.ok(print.some(p=>Math.abs(p[0]-x)<.019&&p[1]>.9)&&print.some(p=>Math.abs(p[0]-x)<.019&&p[1]<.862),'No guide at '+x)
})

test('No visible part of the fixture is drawn inside out',()=>{
  const index=shape.index,v=i=>new Vector3(...points[index.getX(i)])
  const tris=[];for(let i=0;i<index.count;i+=3)tris.push([v(i),v(i+1),v(i+2)])
  const ray=new Ray(),hit=new Vector3(),wrong=[]
  let seen=0
  for(const eye of [[0,1.6,1.4],[-1.1,1.5,.9],[1.1,1.5,.9],[0,2.2,.45],[-.9,.5,1],[0,1.05,.8]]){
    ray.origin.set(...eye)
    for(let x=-.217;x<=.221;x+=.0275)for(let y=.34;y<=1.3;y+=.0241){
      ray.direction.set(x,y,y<.8?.2:.05).sub(ray.origin).normalize()
      let best=Infinity,back=false
      for(const [a,b,c] of tris){
        if(!ray.intersectTriangle(a,b,c,false,hit))continue
        const d=hit.distanceTo(ray.origin)
        if(d<best-1e-5){best=d;back=!ray.intersectTriangle(a,b,c,true,hit)}
      }
      if(best<Infinity){seen++;if(back)wrong.push([eye,x.toFixed(2),y.toFixed(2)].join(' '))}
    }
  }
  assert.ok(seen>2000)
  assert.deepEqual(wrong,[])
})

// First drawn surface behind the fixture, in its own frame.
function surface(room,inverse,x,y){
  const {positions:p,indices:t}=room.m,v=[0,1,2].map(()=>new Vector3())
  let front=-Infinity
  for(let i=0;i<t.length;i+=3){
    for(let k=0;k<3;k++)v[k].fromArray(p,t[i+k]*3).applyMatrix4(inverse)
    const [a,b,c]=v,d=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y)
    if(Math.abs(d)<1e-9)continue
    const u=((b.y-c.y)*(x-c.x)+(c.x-b.x)*(y-c.y))/d,w=((c.y-a.y)*(x-c.x)+(a.x-c.x)*(y-c.y))/d
    if(u<0||w<0||u+w>1)continue
    const z=u*a.z+w*b.z+(1-u-w)*c.z
    if(z<.7&&z>front)front=z
  }
  return front
}

// Gap from the louvres to the nearest drawn wall on one side, in metres.
function vent(room,inverse,side){
  const {positions:p,indices:t}=room.m,v=[0,1,2].map(()=>new Vector3())
  let gap=Infinity
  for(let i=0;i<t.length;i+=3){
    for(let k=0;k<3;k++)v[k].fromArray(p,t[i+k]*3).applyMatrix4(inverse)
    const [a,b,c]=v
    if(Math.min(a.y,b.y,c.y)>.77||Math.max(a.y,b.y,c.y)<.54||Math.min(a.z,b.z,c.z)>.195||Math.max(a.z,b.z,c.z)<.025)continue
    const d=(b.y-c.y)*(a.z-c.z)+(c.z-b.z)*(a.y-c.y)
    if(Math.abs(d)<1e-9)continue
    for(const y of [.545,.6,.65,.7,.76])for(const z of [.03,.07,.11,.15,.19]){
      const u=((b.y-c.y)*(z-c.z)+(c.z-b.z)*(y-c.y))/d,w=((c.y-a.y)*(z-c.z)+(a.z-c.z)*(y-c.y))/d
      if(u<0||w<0||u+w>1)continue
      const x=(u*a.x+w*b.x+(1-u-w)*c.x)*side
      if(x>.2)gap=Math.min(gap,x-.2235)
    }
  }
  return gap
}

const all=[['HLTH',1],['HLTH',2],['HLTH',3],['BMH',1],['BMH',2],['BMH',3],['PHY',1],['HS',1]]
for(const [ref,level] of all)test('Fountain on '+ref+' '+level+' sits flush, blocks its full depth and can be used',()=>{
  const room=floor(where(ref),level),list=room.items.entries.get('fountain')
  assert.equal(list?.length,1)
  const inverse=new Matrix4().copy(list[0]).invert()
  for(const x of [-.23,-.1,0,.1,.23])for(const y of [.33,.65,.9,1.3]){
    const z=surface(room,inverse,x,y)
    assert.ok(Math.abs(z)<.003,'Wall is '+Math.round(z*1000)+' mm from the fixture at '+[x,y])
  }
  // Note E on page 3 asks for 152 mm of open air beside the louvres.
  for(const side of [-1,1]){
    const gap=vent(room,inverse,side)-.0055
    if(process.env.SHOW)console.log(ref,level,side<0?'left':'right',gap.toFixed(3))
    assert.ok(gap>=.152,'Vent has '+Math.round(gap*1000)+' mm on the '+(side<0?'left':'right'))
  }
  // Walk up to the basin, straight on and at either corner.
  const at=(x,z)=>{
    const v=new Vector3(x,0,z).applyMatrix4(list[0]);return room.world(v.x,v.z)
  }
  const hit=(x,z,r)=>{
    const [u,v]=at(x,z)
    return room.barriers.grid.around(u,v,1).some(e=>{
      if(e.base>list[0].elements[13]+room.y+1||e.top<list[0].elements[13]+room.y+.2)return false
      const dx=e.b[0]-e.a[0],dz=e.b[1]-e.a[1],l=dx*dx+dz*dz
      const k=l?Math.max(0,Math.min(1,((u-e.a[0])*dx+(v-e.a[1])*dz)/l)):0
      return Math.hypot(u-e.a[0]-k*dx,v-e.a[1]-k*dz)<r+e.r
    })
  }
  for(const x of [-.2,0,.2])assert.ok(hit(x,fixture.depth+.02,.03),'Open basin edge at '+x)
  assert.ok(!hit(0,fixture.depth+.34,.3),'No room to stand in front')
  const q=actions(room).filter(q=>q.label==='Fill water bottle')
  assert.equal(q.length,1)
  assert.ok(approaches(room,q)[0].positions.length)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Group,MeshBasicMaterial,Scene} from 'three'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {installLamps,lampGeometry,surveyed} from '../src/campus-lamps.ts'
import {beds,loungers,northCourt,pride} from '../src/arts-quad.ts'
import {courtDiners,furniture,plot} from '../src/arts-furniture.ts'
import {Crowd} from '../src/crowd.ts'
import {porterPoint} from '../src/porter-plan.ts'
import {canopy,spread} from '../src/canopy.ts'
import {distSq,inRing,segments} from '../src/geo.ts'
import {Air} from '../src/horizon.ts'
import {Physics} from '../src/physics.ts'
import {CampusProps} from '../src/site.ts'
import {data,labels,phys,plan,site} from './world.mjs'

const raw=readFileSync(new URL('../public/assets/campus-lamp.glb',import.meta.url))
const asset=await new GLTFLoader().parseAsync(new Uint8Array(raw).buffer,'')
const shape=name=>lampGeometry(asset.scene.getObjectByName(name))
const size=g=>new Box3().setFromBufferAttribute(g.attributes.position)
// Piers along the walk by the letters, from the spring 2026 orthophoto.
const quad=[[29.45,26.7],[37.1,36.7],[44.781,46.712],[52.257,56.603]]

test('each lamp matches its photographed size at both levels of detail',()=>{
  for(const [name,top,width,budget] of [['Single',4.555,.826,2300],['Twin',5.651,1.826,3800],['Saucer',5.938,.866,1500],['Compact',6.68,.6,1900]]){
    const near=shape(name),far=shape(name+'_far')
    for(const g of [near,far]){
      const b=size(g)
      assert.ok(Math.abs(b.max.y-top)<.01,name+' top '+b.max.y)
      assert.ok(Math.abs(b.max.x-b.min.x-width)<.02,name+' width')
      assert.ok(b.min.y<-.2,name+' footing stops above a slope')
      assert.ok([...g.attributes.surface.array].includes(175),name+' has no lens')
    }
    assert.ok(near.index.count/3<budget)
    assert.ok(far.index.count/3<500)
  }
})

test('the shade lens faces down from under an opaque top',()=>{
  const g=shape('Single'),{position:p,normal:n,surface:s}=g.attributes
  let lens=0
  for(let i=0;i<s.count;i++)if(s.getX(i)===175){
    lens++
    assert.ok(n.getY(i)<-.99)
    assert.ok(Math.abs(p.getY(i)-4.38)<.01)
  }
  assert.ok(lens>=4)
})

test('mapped lamps stand on grade, block the pole and leave room to pass',()=>{
  const lamps=site.lamps
  assert.ok(lamps.length>=200)
  for(const q of lamps)assert.ok(Math.abs(q.y-plan.terrain.at(q.x,q.z))<.001)
  for(const [x,z] of quad){
    const q=lamps.find(q=>Math.hypot(q.x-x,q.z-z)<.02)
    assert.equal(q?.kind,'Single','missing '+[x,z])
    assert.ok(phys.outdoor.blocked(x,q.y+.1,z,.05,1.7))
    let open=0
    for(let i=0;i<16;i++)if(!phys.outdoor.blocked(x+.9*Math.cos(i*Math.PI/8),q.y+.1,z+.9*Math.sin(i*Math.PI/8),.26,1.7))open++
    assert.ok(open>=8,'boxed in at '+[x,z])
  }
  for(const [x,z,,kind] of surveyed){
    const near=lamps.filter(q=>Math.hypot(q.x-x,q.z-z)<4)
    assert.deepEqual(near.map(q=>q.kind),[kind],'duplicate or missing at '+[x,z])
    assert.ok(!plan.at(x,z),'inside a building at '+[x,z])
  }
  // These four mapped points are planting beds and lawn in the same photo.
  for(const [x,z] of [[9.93,51.54],[.51,58.23],[-11.56,63.66],[-22.26,70.57]])
    assert.ok(!lamps.some(q=>Math.hypot(q.x-x,q.z-z)<3),'phantom lamp at '+[x,z])
  for(const [x,z] of quad)for(const r of plan.roads.at(x,z)||[]){
    if(r.type==='rail'||r.sky||r.bridge)continue
    for(const [a,b] of segments(r.p))assert.ok(distSq(x,z,a,b)>(r.w/2+.3)**2,'pier on the walk at '+[x,z])
  }
})

test('no tree crown hides a surveyed lamp by the letters',()=>{
  for(const [x,z] of quad)for(const tree of data.trees){
    const d=Math.hypot(tree[0]-x,tree[1]-z),{sx,sz}=canopy(tree)
    assert.ok(d>Math.max(sx,sz)*spread(tree[3])+.42,'crown over the shade at '+[x,z])
  }
  // The spring 2026 aerial shows bare ground where these two stood, and
  // young trees in mulch rings at the second pair.
  for(const [x,z] of [[28,38],[36,38]])assert.ok(!data.trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<1.5))
  for(const [x,z] of [[28.6,39.6],[29.9,31]])assert.ok(data.trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<.3&&t[2]<7))
})

test('the Pride route follows its paint and clears the lamp and tables both ways',()=>{
  const route=data.streets.find(r=>r.p[0][0]===15.31&&r.p[0][1]===54.2)
  assert.deepEqual(route.p.at(-1),[23.19,90.7])
  for(let v=0;v<=pride.d;v+=.5){
    const [x,z]=plot(0,v)
    assert.ok(segments(route.p).some(([a,b])=>distSq(x,z,a,b)<.15**2),'route leaves the paint at '+v)
  }
  for(const [x,z] of surveyed)for(const [a,b] of segments(route.p))
    assert.ok(distSq(x,z,a,b)>(route.w/2+.3)**2,'pier on the route at '+[x,z])
  for(const points of [route.p,route.p.toReversed()])for(const [a,b,len] of segments(points))for(let d=0;d<=len;d+=.1){
    const x=a[0]+(b[0]-a[0])*d/len,z=a[1]+(b[1]-a[1])*d/len
    assert.ok(!phys.outdoor.blocked(x,plan.terrain.at(x,z)+.1,z,.3,1.7),'blocked at '+[x.toFixed(1),z.toFixed(1)])
  }
})

const ground=async key=>{
  const g=createCanvas(1540,1540).getContext('2d'),[i,j]=key.split('_').map(Number)
  g.drawImage(await loadImage(readFileSync(new URL('../public/assets/land/'+key+'.png',import.meta.url))),0,0)
  return (x,z)=>[...g.getImageData(Math.round((x-i*256)*6+1.5),Math.round((z-j*256)*6+1.5),1,1).data].slice(0,3)
}
test('the Pride route clears every bed by more than the width of the player',async()=>{
  const route=data.streets.find(r=>r.p[0][0]===15.31&&r.p[0][1]===54.2),at=await ground('0_0')
  const planted=beds.map(b=>b.map(p=>porterPoint(...p)))
  let close=9
  for(const [a,b,len] of segments(route.p))for(let d=0;d<=len;d+=.1){
    const x=a[0]+(b[0]-a[0])*d/len,z=a[1]+(b[1]-a[1])*d/len
    // South of the stripes the old end of the route crosses the main walk.
    if(z>88)continue
    for(let i=0;i<8;i++){
      const [r,g,c]=at(x+.3*Math.cos(i*Math.PI/4),z+.3*Math.sin(i*Math.PI/4))
      assert.ok(g>200&&!(r>200&&c>200),'planting painted beside the route at '+[x.toFixed(2),z.toFixed(2)])
    }
    for(const p of planted){
      assert.ok(!inRing(x,z,p),'route in a bed at '+[x.toFixed(2),z.toFixed(2)])
      for(const [c,e] of segments(p,true))close=Math.min(close,Math.sqrt(distSq(x,z,c,e)))
    }
  }
  assert.ok(close>.6,'bed '+close.toFixed(2)+' m from the route')
})

test('people by the Pride path and on the terrace sit on furniture that is there',()=>{
  const crowd=new Crowd(phys,[]),seated=new Set()
  for(const list of crowd.seats.cells.values())for(const r of list)
    if(r.x>0&&r.x<60&&r.z>35&&r.z<95&&r.action!=='talk')seated.add(r)
  assert.ok(seated.size>=8)
  for(const r of seated)assert.ok([...site.points.around(r.x,r.z,3)].some(p=>Math.hypot(p.x-r.x,p.z-r.z)<.3),'no seat under '+[r.x.toFixed(2),r.z.toFixed(2)])
  for(const q of courtDiners)assert.ok([...seated].some(r=>Math.hypot(r.x-q.x,r.z-q.z)<.01))
  assert.ok(loungers.length>=14)
  // One table, three benches.
  assert.deepEqual(furniture.filter(f=>f[3]<0).map(f=>f[0]),['Table','Backless','Backless','Backless'])
  for(const f of furniture)if(f[3]<0)assert.ok(inRing(f[2],f[3],northCourt))
})

// The ground mask as the renderer samples it: green is paving, blended
// linearly between texels.
const paving=async key=>{
  const g=createCanvas(1540,1540).getContext('2d'),[i,j]=key.split('_').map(Number)
  g.drawImage(await loadImage(readFileSync(new URL('../public/assets/land/'+key+'.png',import.meta.url))),0,0)
  const {data}=g.getImageData(0,0,1540,1540)
  return (x,z)=>{
    const u=(x-i*256)*6+1.5,v=(z-j*256)*6+1.5,a=Math.floor(u),b=Math.floor(v),s=u-a,t=v-b
    const q=(c,d)=>data[(d*1540+c)*4+1]/255
    return (q(a,b)*(1-s)+q(a+1,b)*s)*(1-t)+(q(a,b+1)*(1-s)+q(a+1,b+1)*s)*t
  }
}
// Distance from a pier's centre to the paving along each of 72 rays.
const clear=(at,x,z,far=1.5)=>Math.min(...Array.from({length:72},(_,i)=>{
  for(let d=0;d<far;d+=.01)if(at(x+d*Math.cos(i*Math.PI/36),z+d*Math.sin(i*Math.PI/36))>=.5)return d
  return far
}))
test('the whole of each pier stands clear of the filtered paving',async()=>{
  for(const [key,list] of [['0_0',quad],['-1_-1',[[-36.15,-58.3]]]]){
    const at=await paving(key)
    for(const [x,z] of list){
      let n=0,paved=0,peak=0
      for(let a=-.3;a<=.3;a+=.01)for(let b=-.3;b<=.3;b+=.01)if(Math.hypot(a,b)<=.3){
        const v=at(x+a,z+b);n++;paved+=v>=.5;peak=Math.max(peak,v)
      }
      assert.equal(paved,0,`${(100*paved/n).toFixed(0)}% of the pier at ${[x,z]} is on paving`)
      assert.ok(peak<.1,'paving bleeds under the pier at '+[x,z])
      assert.ok(clear(at,x,z)>.42,'edge '+clear(at,x,z).toFixed(2)+' m from '+[x,z])
    }
  }
  // Paving is 0.5 to 0.6 m from this centre in the spring 2026 aerial.
  const near=clear(await paving('0_0'),...quad[1])
  assert.ok(near>.5&&near<.7,'edge '+near.toFixed(2))
})

test('both edges of the walk by the letters follow the spring 2026 aerial without a bulge',async()=>{
  const at=await paving('0_0'),l=Math.hypot(21.82,28.72),u=[21.82/l,28.72/l]
  const edge=(t,s)=>{
    for(let d=2;d<6;d+=.01){const v=s*d;if(at(21.34+u[0]*t+u[1]*v,9.6+u[1]*t-u[0]*v)<.5)return d}
    return 6
  }
  // West of the centre line, from the wedge seat to the bench wall.
  for(let t=14;t<=33.5;t+=.25)assert.ok(Math.abs(edge(t,-1)-3.22)<.1,'west edge '+edge(t,-1).toFixed(2)+' at '+t)
  // East, up to where the mapped route starts to turn.
  for(let t=.5;t<=35;t+=.25)assert.ok(Math.abs(edge(t,1)-3.08)<.12,'east edge '+edge(t,1).toFixed(2)+' at '+t)
  // Then no jump where it meets the cross walk.
  for(let t=35.5;t<=62;t+=.5)assert.ok(Math.abs(edge(t,1)-edge(t-.5,1))<.1,'step at '+t)
})

test('pavers stop short of the Physics pier and grass surrounds it',async()=>{
  const at=await ground('-1_-1')
  for(const r of [0,.3,.45])for(let i=0;i<16;i++)
    assert.ok(at(-36.15+r*Math.cos(i*Math.PI/8),-58.3+r*Math.sin(i*Math.PI/8)).every(v=>v<60),'paving under the pier')
  assert.ok(at(-34,-58.3)[1]>200)
})

test('the Physics pole stands on its surveyed pier beside the path',()=>{
  const near=site.lamps.filter(q=>Math.hypot(q.x+36.15,q.z+58.3)<6)
  assert.deepEqual(near.map(q=>[q.x,q.z,q.kind]),[[-36.15,-58.3,'Compact']])
  for(const r of plan.roads.at(-36.15,-58.3)||[])if(r.type==='foot')for(const [a,b] of segments(r.p))
    assert.ok(distSq(-36.15,-58.3,a,b)>(r.w/2+.3)**2,'pier on '+r.name)
})

test('every head has one light, at the height of its lens',()=>{
  const air=new Air(),props=new CampusProps(new Physics(plan),{...labels,air},new Group())
  const heights={Single:4.38,Twin:5.48,Saucer:5.71,Compact:6.578}
  for(const q of props.lamps){
    let heads=0
    for(let i=0;i<air.sources.length;i+=3){
      const [x,y,z]=air.sources.slice(i,i+3)
      if(Math.hypot(x-q.x,z-q.z)<.7&&Math.abs(y-q.y-heights[q.kind])<.001)heads++
    }
    assert.equal(heads,q.kind==='Twin'?2:1,q.kind+' at '+[q.x,q.z])
    // The ground light map covers 3 km centred near the Arts Quad.
    if(Math.abs(q.x-90)<1500&&Math.abs(q.z)<1500)assert.ok(air.illumination(q.x,q.z)>.45,q.kind+' is dark at '+[q.x,q.z])
  }
  // Unlit by day.
  air.twilight.value=0
  assert.equal(air.person(...quad[0]),0)
})

test('instances switch detail once and drop a removed lamp',async t=>{
  t.mock.method(GLTFLoader.prototype,'loadAsync',async()=>asset)
  const scene=new Scene(),lamps=site.lamps.slice()
  const update=await installLamps(scene,new MeshBasicMaterial(),lamps)
  assert.ok(scene.children.length<=8)
  const count=()=>scene.children.reduce((n,o)=>n+o.count,0)
  for(const [x,z] of [quad[0],[5.2,-19.4],[4000,4000]]){
    update(x,z)
    assert.equal(count(),lamps.filter(q=>Math.hypot(q.x-x,q.z-z)<236).length)
  }
  update(...quad[0])
  const before=count()
  lamps.splice(lamps.findIndex(q=>Math.hypot(q.x-quad[0][0],q.z-quad[0][1])<.1),1)
  update(...quad[0])
  assert.equal(count(),before-1)
})

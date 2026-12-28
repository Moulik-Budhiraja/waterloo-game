import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Group,Matrix4,MeshBasicMaterial,Scene} from 'three'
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
import {eastInset,ends,half,inset,laidAt,pathAt,pathPoint} from '../src/two-row-path.ts'
import {lawnAt} from '../src/grass.ts'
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
  // East, the lawn starts 0.12 m under the courses, which end 2.86 to 3.0 m out.
  for(let t=.5;t<=35;t+=.25)assert.ok(Math.abs(edge(t,1)-2.84)<.12,'east edge '+edge(t,1).toFixed(2)+' at '+t)
})

// Stations run from (21.34, 9.60) toward (43.16, 38.32) and offsets are normal
// to that line, as in tools/world/findings/fix-model-campus-lamp-1/transects.mjs.
// A smooth edge in the wrong place has to fail here.
test('past 35 m both edges stay where the spring 2026 aerial has them, through the crossing',async()=>{
  const at=await paving('0_0'),l=Math.hypot(21.82,28.72),u=[21.82/l,28.72/l]
  const point=(t,d)=>[21.34+u[0]*t+u[1]*d,9.6+u[1]*t-u[0]*d]
  // The ground shader keeps the map only outside the laid courses.
  const drawn=(x,z)=>{
    const q=pathAt(x,z,half+1),g=at(x,z),out=q&&(q.t<0?eastInset(q.s)-q.t:q.t)
    return q&&out<half+.4?out<=half||g>=.9:g>=.5
  }
  const edge=(on,t,s)=>{
    for(let d=1.5;d<7;d+=.01)if(!on(...point(t,s*d)))return d
    return 7
  }
  const map=(x,z)=>at(x,z)>=.5
  // East: steepest fall in brightness at 2.84 to 3.12 m on the uninterrupted
  // stations, median 3.02 m. The audit read 3.12, 3.30 and 3.10 m, give or take 0.2 m.
  for(let t=35.5;t<=68;t+=.25){
    const e=edge(drawn,t,1),m=edge(map,t,1)
    assert.ok(Math.abs(e-3.03)<.15,'drawn east edge '+e.toFixed(2)+' at '+t)
    assert.ok(Math.abs(m-2.91)<.15,'mapped east edge '+m.toFixed(2)+' at '+t)
  }
  for(const [t,read] of [[50,3.12],[58,3.3],[62,3.1]])assert.ok(Math.abs(edge(drawn,t,1)-read)<.3,'audit station '+t)
  // West, between the wedge seats: 3.16 to 3.20 m at stations 42 to 56.
  for(let t=42;t<=60;t+=.25){
    const e=edge(drawn,t,-1),m=edge(map,t,-1)
    assert.ok(Math.abs(e-3.2)<.15,'drawn west edge '+e.toFixed(2)+' at '+t)
    assert.ok(Math.abs(m-3.33)<.1,'mapped west edge '+m.toFixed(2)+' at '+t)
  }
  // The cross walk meets the east edge at z 63.1 to 63.6, not 62.0.
  for(const [x,z] of [[68,63.2],[72,63.34],[76,63.5],[80,63.56]]){
    assert.ok(!map(x,z-.45),'paving north of the cross walk at '+x)
    assert.ok(map(x,z+.45),'lawn on the cross walk at '+x)
  }
})

test('the courses start at the fork and stop at Ring Road, and nothing beside them is striped',async()=>{
  const at=await paving('0_0'),total=160
  assert.ok(Math.abs(inset-.305)<.001)
  for(const [i,[p,n]] of ends.entries()){
    const along=[n[1],-n[0]]
    // Across the joint, 3 m either way from its mapped point
    let inside=0,outside=0
    for(let d=-3;d<=3;d+=.25){
      const x=p[0]+along[0]*d,z=p[1]+along[1]*d
      inside+=laidAt(x+n[0]*.15,z+n[1]*.15);outside+=laidAt(x-n[0]*.15,z-n[1]*.15)
      if(!i&&laidAt(x+n[0]*.15,z+n[1]*.15))assert.ok(at(x+n[0]*.15,z+n[1]*.15)>.9,'courses start on paving')
    }
    assert.ok(inside>=12,`joint ${i} has courses just inside, ${inside}`)
    assert.equal(outside,0,`courses run past joint ${i}`)
  }
  // The joint at the fork is the one in the spring 2026 aerial, near (20, 6).
  const north=pathAt(ends[0][0][0]+.2,ends[0][0][1]+.5,9)
  assert.ok(north&&north.s<-13&&north.s>-17,'start '+north?.s)
  // The northwest and west branches of the fork, the plaza and the lawn
  for(const [x,z] of [[18,3.4],[16,4.5],[12,3],[14,8],[10,10],[17,12],[20,16],[26,6],[30,12]])assert.ok(!laidAt(x,z),'striped at '+[x,z])
  // East of the courses is lawn that grows blades, all the way to the cross walk.
  for(let s=-11;s<=56;s+=.5){
    const p=pathPoint(s,eastInset(s)-half-.2)
    assert.ok(!laidAt(...p)&&at(...p)<.1,'paving east of the courses at '+s)
    // Blades need lawn in every half metre cell they touch.
    assert.ok(lawnAt(phys,...pathPoint(s,eastInset(s)-half-.5)),'no blades east of the courses at '+s)
    assert.ok(laidAt(...pathPoint(s,eastInset(s)-half+.1))&&laidAt(...pathPoint(s,half-.1)),'gap in the courses at '+s)
    assert.ok(!laidAt(...pathPoint(s,half+.1)),'courses west of the edge at '+s)
  }
  // The bench wall by the letters and the bed behind it stay clear.
  for(const [x,z] of [[35.5,39.5],[38.6,40.2],[40.2,41.6]])assert.ok(!laidAt(x,z),'striped at '+[x,z])
  // Past the crossing the path is its full width again.
  assert.equal(eastInset(64.5),0)
  assert.equal(eastInset(58),inset)
  assert.ok(laidAt(...pathPoint(70,.05-half))&&laidAt(...pathPoint(total,0)))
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

test('lamps keep their occupied rows through motion, removal and missed uploads',async t=>{
  t.mock.method(GLTFLoader.prototype,'loadAsync',async()=>asset)
  const scene=new Scene()
  const initial=[0,12,38,70,120,236,300].map(x=>({kind:'Single',x,y:1,z:0,yaw:x/10}))
  const lamps=initial.slice(),update=await installLamps(scene,new MeshBasicMaterial(),lamps)
  const [close,distant]=scene.children
  const check=x=>{
    update(x,0)
    for(const mesh of [close,distant]){
      const rows=initial.filter(q=>lamps.includes(q)&&Math.abs(q.x-x)<236&&(Math.abs(q.x-x)>=38)===(mesh===distant))
      assert.equal(mesh.count,rows.length)
      assert.equal(mesh.visible,!!rows.length)
      const expected=new Float32Array(rows.flatMap(q=>new Matrix4().makeRotationY(q.yaw).setPosition(q.x,q.y,q.z).elements))
      assert.deepEqual(mesh.instanceMatrix.array.subarray(0,expected.length),expected)
    }
  }
  check(0)
  const a=close.instanceMatrix,b=distant.instanceMatrix
  assert.deepEqual(a.updateRanges,[{start:0,count:32}])
  assert.deepEqual(b.updateRanges,[{start:0,count:48}])
  const version=()=>[a.version,b.version]
  const same=version()
  a.clearUpdateRanges()
  check(-.25)
  lamps.reverse()
  check(0)
  assert.deepEqual(version(),same)
  initial[1].yaw+=.1
  check(0)
  assert.deepEqual(version(),[same[0]+1,same[1]])
  lamps.splice(lamps.indexOf(initial[2]),1)
  check(0)
  assert.deepEqual(b.updateRanges,[{start:0,count:48}])
  b.clearUpdateRanges()
  check(900)
  lamps.push(initial[2])
  check(0)
  assert.deepEqual(b.updateRanges,[{start:0,count:48}])
  check(38)
  check(300)
  check(0)
})

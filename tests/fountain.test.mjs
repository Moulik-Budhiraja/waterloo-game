import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {BufferAttribute,Matrix4,Ray,Vector3} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {fountainShape} from '../src/fountain-model.ts'
import {fixture} from '../src/drinking-fountain.ts'
import {Life} from '../src/life.ts'
import {CityState} from '../src/city-state.ts'
import {Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {where,phys,labels,site} from './world.mjs'
import {floor,SimulatedRooms} from './routes.mjs'
import {approaches,actions,standingY} from './activity.mjs'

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

// Everything below is measured on the mesh the game draws, in millimetres.
const SLOTS=[[[-103,249],[-96,250.8],[-89,251.7]],[[-111,255],[-108,256.1],[-105.5,257.2]],[[-92,260.8],[-88.4,261.1],[-85,261]],
  [[-118.5,260.7],[-117.3,261.3],[-116,262]],[[-103,268],[-100.8,268.4],[-98.5,268.8]],[[-86,269.9],[-83.5,270],[-81,269.7]]]
const STEEL_BETWEEN=[[-104.5,253],[-92,256],[-99,259],[-109.5,265.3],[-86,265.5],[-92.4,269.5]]
function sheet(g){
  const p=g.getAttribute('position'),n=g.index,tris=[]
  for(let i=0;i<n.count;i+=3){
    const t=[0,1,2].map(k=>{const j=n.getX(i+k);return [p.getX(j)*1000,p.getZ(j)*1000,p.getY(j)*1000]})
    const d=(t[1][1]-t[2][1])*(t[0][0]-t[2][0])+(t[2][0]-t[1][0])*(t[0][1]-t[2][1])
    if(Math.abs(d)>1e-7)tris.push({t,d,box:[0,1].flatMap(k=>[Math.min(...t.map(v=>v[k])),Math.max(...t.map(v=>v[k]))])})
  }
  // Highest surface under a point, looking down from inside the alcove so the
  // cap over the shelf does not count.
  return (x,y)=>{
    let top=-Infinity
    for(const {t:[a,b,c],d,box} of tris){
      if(x<box[0]||x>box[1]||y<box[2]||y>box[3])continue
      const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/d,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/d
      if(u>=-1e-6&&v>=-1e-6&&u+v<=1+1e-6){const z=u*a[2]+v*b[2]+(1-u-v)*c[2];if(z<900)top=Math.max(top,z)}
    }
    return top
  }
}
function drainFaults(g){
  const top=sheet(g),faults=[],steel=STEEL_BETWEEN.map(p=>top(...p))
  const level=Math.max(...steel)
  if(steel.some(z=>z<745||z>752))faults.push('steel between slots at '+steel.map(z=>z.toFixed(1)))
  SLOTS.forEach((line,i)=>{if(line.some(p=>top(...p)>level-20))faults.push('slot '+(i+1)+' is closed')})
  for(const p of [[-120,230],[-100,350],[50,330],[100,250],[0,200],[-180,300]])if(top(...p)<level)faults.push('bowl is lower than its drain at '+p)
  return faults
}
function ridgeFaults(g){
  const top=sheet(g)
  // Crest, then the bowl 25 mm behind it. The last pair is the shoulder.
  return [[-148,385,-148,350],[-91,407,-91,377],[-30,417,-30,387],[30,417,30,387],[104,400,88,372]]
    .filter(([x,y,u,v])=>top(x,y)-top(u,v)<10).map(([x,y])=>'no raised lip at '+[x,y])
}
function ribFaults(g){
  const top=sheet(g),faults=[]
  for(const x of [-48,-24,0,24,48]){
    // Length in one unbroken run, and width across the middle of it.
    const run=(at,from,to)=>{let best=0,n=0;for(let v=from;v<=to;v+=.5){n=at(v)>807.8?n+.5:0;best=Math.max(best,n)}return best}
    const long=run(y=>top(x,y),x?24:74,140),wide=run(v=>top(v,105),x-11.5,x+11.5)
    if(process.env.SHOW)console.log('rib',x,'length',long,'width',wide)
    if(long<(x?60:35)||wide<5||wide>13)faults.push('rib at '+x+' is '+long+' by '+wide)
  }
  return faults
}
test('Six slots drain the bowl from its lowest point, with steel between them',()=>{
  assert.deepEqual(drainFaults(shape),[])
})
test('A grate on the bottle shelf alone does not count as a bowl drain',()=>{
  // Close the bowl again and leave the shelf strainer as it is.
  const plug=shape.clone(),n=P.count,old=[...shape.index.array],add=[[-130,240],[-70,240],[-70,280],[-130,280]]
  const xyz=new Float32Array((n+4)*3);xyz.set(P.array);add.forEach(([x,z],i)=>xyz.set([x/1000,.7485,z/1000],(n+i)*3))
  plug.setAttribute('position',new BufferAttribute(xyz,3));plug.setIndex([...old,n,n+2,n+1,n,n+3,n+2])
  assert.equal(drainFaults(plug).filter(f=>f.startsWith('slot')).length,6)
  const top=sheet(plug)
  assert.ok(top(6.5,56)>808&&top(6.5,56)<812,'Shelf strainer is missing')
})
test('A pressed lip runs along the front and around the bubbler',()=>assert.deepEqual(ridgeFaults(shape),[]))
test('Five long ribs stand on the bottle shelf',()=>assert.deepEqual(ribFaults(shape),[]))

// The rear ledges run straight beside the bottle rest and roll into the bowl.
// Sections stay outside the rest and short of the rounded side corners.
const SECTIONS=[-176,-162,-148,-134,-120,-106,-92,92,106,120,134,148,162,176]
function ledgeFaults(g){
  const top=sheet(g),faults=[],edges=[]
  for(const x of SECTIONS){
    const line=[];for(let d=110;d<=235;d+=.5)line.push([d,top(x,d)])
    const crest=Math.max(...line.map(p=>p[1])),floor=line.at(-1)[1]
    const below=z=>line.find(([d,h])=>d>line.find(p=>p[1]===crest)[0]&&h<z)[0]
    const edge=below(crest-5),foot=below(floor+5)
    edges.push([x,edge])
    if(Math.abs(crest-799)>1)faults.push('crest at '+x+' is '+crest.toFixed(1)+' high')
    if(foot-edge<18)faults.push('edge at '+x+' drops within '+(foot-edge)+' mm')
    // Angle of the sheet every 4 mm. A smooth roll never turns sharply.
    const slope=[];for(let i=8;i<line.length;i+=8)slope.push(Math.atan2(line[i-8][1]-line[i][1],4)*180/Math.PI)
    const turn=Math.max(...slope.slice(1).map((v,i)=>Math.abs(v-slope[i]))),steep=Math.max(...slope)
    if(turn>32)faults.push('edge at '+x+' turns '+Math.round(turn)+' degrees in 4 mm')
    if(process.env.SHOW)console.log('ledge',x,'crest',crest.toFixed(2),'edge',edge,'foot',foot,'steepest',steep.toFixed(0),'turn',turn.toFixed(0))
  }
  for(const s of [-1,1]){
    const own=edges.filter(e=>e[0]*s>0).map(e=>e[1]),bow=Math.max(...own)-Math.min(...own)
    if(bow>4)faults.push((s<0?'left':'right')+' ledge bows '+bow+' mm')
  }
  return faults
}
// Where the step meets a side wall the sheet turns gradually, not at a crease.
// Measured across the step at half height and at its foot.
function cornerFaults(g){
  const top=sheet(g),faults=[]
  for(const s of [-1,1])for(const level of [775,756]){
    let d=130;while(top(s*172,d)>level)d+=.5
    const slope=[];for(let x=166;x<=202;x+=3)slope.push(Math.atan2(top(s*(x+3),d)-top(s*x,d),3)*180/Math.PI)
    const turn=Math.max(...slope.slice(1).map((v,i)=>v-slope[i]))
    if(process.env.SHOW)console.log('corner',s,level,'at',d,slope.map(v=>v.toFixed(0)).join(' '),'turn',turn.toFixed(0))
    if(turn>30)faults.push((s<0?'left':'right')+' corner turns '+Math.round(turn)+' degrees at '+level)
  }
  return faults
}
// The same mesh with each ledge point moved to another outline.
function reshaped(move){
  const g=shape.clone(),p=g.getAttribute('position').clone()
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)*1000,y=p.getY(i)*1000,d=p.getZ(i)*1000
    if(Math.abs(x)<84||Math.abs(x)>208||d<125||d>240||y<740||y>830)continue
    const [u,h]=move(x,d,y);p.setY(i,h/1000);p.setZ(i,u/1000)
  }
  g.setAttribute('position',p);return g
}
test('The rear ledges are straight and roll smoothly into the bowl',()=>assert.deepEqual(ledgeFaults(shape),[]))
test('The rear corners turn into the side walls without a crease',()=>assert.deepEqual(cornerFaults(shape),[]))
test('A bowed ledge fails',()=>{
  // The earlier outline reached 33 mm further out at the ends.
  const bowed=reshaped((x,d,y)=>{const f=Math.max(0,Math.min(1,(d-125)/25,(240-d)/45));return [d+f*(46*(x/190)**2-8),y]})
  assert.equal(ledgeFaults(bowed).filter(f=>f.includes('ledge bows')).length,2)
})
test('A straight ledge with a square drop fails',()=>{
  const square=reshaped((x,d,y)=>y>798||d<151?[d,y]:[d<171?170+(d-151)*.05:d,d<160?799:y>760?752:y])
  const faults=ledgeFaults(square)
  assert.ok(!faults.some(f=>f.includes('bows')),faults.join('; '))
  assert.equal(faults.filter(f=>f.includes('drops within')).length,SECTIONS.length)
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

// The pressed basin is satin sheet with its own finish. Polished parts keep the
// shared steel, which mirrors the sky and turned the bowl lavender indoors.
function basinFaults(g){
  const p=g.getAttribute('position'),k=g.getAttribute('surface'),u=g.getAttribute('uv'),faults=new Set()
  let satin=0
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),kind=k.getX(i)
    // Clear of the chrome bubbler on the right and the dark cup under the slots.
    if(Math.abs(x)<.11&&z>.2&&z<.4&&y>.748&&y<.77&&kind!==180)faults.add('Bowl floor uses finish '+kind)
    if(kind!==180)continue
    satin++
    if(Math.abs(x)>.2295||y<.74||y>.83||z>.4785)faults.add('Satin outside the basin')
    // Brushing follows the plan of the part, so it never turns with a face.
    if(Math.abs(u.getX(i)-x)>1e-4||Math.abs(u.getY(i)-1-z)>1e-4)faults.add('Grain is not laid out in plan')
  }
  if(satin<2000)faults.add('Too little satin')
  return [...faults]
}
test('The basin alone is brushed satin, laid out in plan',()=>{
  assert.deepEqual(basinFaults(shape),[])
  const polished=of(14)
  assert.ok(polished.length>500)
  assert.ok(polished.some(i=>points[i][1]>1.2),'Filler surround')
  assert.ok(polished.some(i=>points[i][1]<.33),'Cabinet screws')
})
test('A basin in the shared polished steel fails',()=>{
  const old=shape.clone(),kind=old.getAttribute('surface')
  for(let i=0;i<kind.count;i++)if(kind.getX(i)===180)kind.setX(i,14)
  assert.deepEqual(basinFaults(old),['Bowl floor uses finish 14','Too little satin'])
})
test('The satin is shaded apart from polished steel and loses the sky tint indoors',()=>{
  const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8')
  const paint=read('graphics.ts'),room=read('lighting.ts')
  const satin=paint.slice(paint.indexOf('} else if(m==180.) {'),paint.indexOf('} else if(m==191.) {'))
  // Scratches fade before they reach a pixel, so they cannot shimmer.
  assert.match(satin,/smoothstep\(\.4,1\.4,spread\)/)
  // Polished steel adds .17 of the sky plus .41 at grazing angles.
  const [,flat,grazing]=satin.match(/\(\.(\d+)\+\.(\d+)\*fresnel\)/)
  assert.ok(+('.'+flat)<=.17/3&&+('.'+grazing)<=.41/3)
  assert.match(room,/if\(m==180\.\)outgoingLight=mix\(outgoingLight,vec3\(dot\(outgoingLight/)
  assert.match(room,/if\(m==180\.\)\{[^}]*vAcross/)
  assert.doesNotMatch(paint+room,/m==1[14]\.\|\|m==180\.|m==180\.\|\|m==1[14]\./)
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
  assert.equal(q[0].product,undefined)
  assert.equal(q[0].refill,true)
  const {positions}=approaches(room,q)[0]
  assert.ok(positions.length)
  const [u,v,yaw]=positions[0],[x,z]=room.world(u,v)
  const rooms=new SimulatedRooms(Object.create(phys),labels)
  rooms.live.set(room.l,room)
  rooms.enter(room)
  const p=new Walker(),cam=new Chase(),life=new Life(),city=new CityState()
  p.teleport(x,standingY(room,u,v,q[0].y),z,yaw)
  cam.place(yaw,.14)
  city.data.cash=0
  life.charge=()=>assert.fail('Fountain tried to charge')
  life.refill=()=>city.refill()
  const crowd={selected:[]}
  assert.equal(life.offer(p,cam,rooms,site,crowd)?.point,q[0])
  life.act(p,cam,rooms,site,crowd,{})
  assert.equal(life.product,'drink')
  assert.ok(city.data.item.refill)
  assert.equal(city.data.cash,0)
  assert.deepEqual(city.data.history,[])
})

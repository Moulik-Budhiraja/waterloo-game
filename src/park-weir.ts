import * as T from 'three'
import {local,nearLine,random,segments,type Pt,type Ring} from './geo.ts'
import {Batch,STEEL,STONE,WOOD,tint,type V} from './mesh.ts'
import {lakeCrossings,silverLevel} from './park-lake-plan.ts'
import {sculpt} from './park-play.ts'
import {beds,crest,cutStone,fallHeight,spillPool,tailLevel,weirName} from './park-weir-plan.ts'
import type {CampusProps} from './site.ts'

const pi=Math.PI
// A few notches in the curved stone crest carry most of the water. The
// low shelf to the west has a shorter drop and exposed stones at the toe.
const sheets=[
  [1,.352,.544,.13],[2,.046,.181,.32],[3,.667,.791,.24],
  [4,.36,.437,.18],[4,.66,.961,.52],[5,.01,.294,.23],
  [6,.159,.219,.143],[6,.523,.745,.57],[6,.812,.906,.31],
  [7,.028,.146,.316],[7,.218,.661,.76],[7,.752,1,1],
  [8,0,.713,1],[8,.79,.887,.382],[9,.041,.218,.79],
  [9,.344,.581,.46],[10,.247,.41,.39],[10,.453,.502,.19],
  [11,.756,.829,.16],[12,.062,.187,.19]
]
const cap=0xb0a58f,wet=0x655948
function armour(m:Batch){
  const rnd=random(1290492)
  for(const [i,{at}] of beds.entries()){
    for(let cycle=0;cycle<3;cycle++){
      const h=silverLevel+.026-(2-cycle)*.586
      const y=h-.614
      const breadth=(2-cycle)*.034
      const p=(a:number,z:number,level:number):V=>{
        const [x,v]=at(a,z)
        return [x,level,v]
      }
      const end=(i===1||i===14?-.063:.009)+.023*rnd(),back=-.997+rnd()*.239
      const front=end+breadth
      const profile=[
        [0,back],[0,front-.182],[.091,front-.041],[.249,front],[.853,front-.005],
        [.971,front-.073],[1,front-.168],[1,back]
      ]
      const base=cycle===2?cap:cycle===1?0x756a5b:wet
      const c=tint(base,.847+rnd()*.26)
      const upper=profile.map(([u,v])=>p(u,v,h-.024*rnd()))
      const lower=profile.map(([u,v])=>p(u,v-.019+rnd()*.02,y+.014*rnd()))
      for(let j=0;j<upper.length;j++){
        const k=(j+1)%upper.length
        m.quad(lower[j],lower[k],upper[k],upper[j],tint(c,.86+.112*rnd()),STONE)
        m.tri(p(.5,-.351,h+.018),upper[j],upper[k],c,STONE)
      }
    }
  }
  // Thin irregular blocks above the waterline alternate with notches.
  for(const [index,from,to,up] of [[0,.13,.94,.112],[1,.61,.916,.119],[2,.241,.726,.083],
    [3,.149,.579,.169],[4,.017,.293,.173],[5,.362,.967,.068],[6,.279,.478,.087],
    [7,.471,.661,.043],[8,.859,.998,.063],[9,.677,.978,.118],[10,.562,.846,.091],
    [11,.051,.594,.138],[12,.316,.92,.179],[13,.228,.981,.184]]){
    const {at,yaw,length}=beds[index]
    const [x,z]=at((from+to)*.5,-.247)
    m.frame(x,silverLevel,z,yaw,()=>sculpt(m,[0,.008,0],[(to-from)*length*.61,up,.39],tint(cap,.91+rnd()*.22),STONE,6))
  }
  const log=(i:number,a:number,t:number,b:number,s:number)=>{
    const [x,z]=beds[i].at(a,t),[u,v]=beds[i].at(b,s)
    m.tube([x,silverLevel+.112,z],[u,silverLevel+.16,v],.046,.087,0x7a644d,7,WOOD)
  }
  log(8,.542,-.563,.917,.046)
  log(12,.343,-.96,.917,-.287)
}

function bank(site:CampusProps,m:Batch){
  const rnd=random(1267854)
  for(const [i,[a,b,d,yaw]] of [...segments(cutStone)].entries()){
    const rows=i===0?4:5
    const n=Math.max(2,Math.round(d/1.417))
    const h=-4.237-(i===12?.17:i>=13?.35:0)
    for(let j=0;j<rows;j++){
      const y=h-(j+.5)*.747
      for(let k=0;k<n+(j%2);k++){
        const lo=Math.max(0,k-.5*(j%2)),hi=Math.min(n,k+1-.5*(j%2))
        const [x,z]=local(...a,yaw,d*(lo+hi)*.5/n,-.04*j)
        const c=tint([0xb1a28a,0x887e69,0x9f998c][(j+k*3+i)%3],.932+.134*rnd())
        const w=d*(hi-lo)/n
        m.box(x,y,z,w+.008,.739,.961+.122*rnd(),c,STONE,yaw)
        m.box(x,y+.195,z,w*.971,.286,1.141,tint(c,1.041),STONE,yaw+.049*(rnd()-.5))
      }
    }
    site.physics.outdoor.line(a,b,.738,h-3.847,h+.035)
    site.physics.outdoor.line(a,b,.088,h-.102,h+.987)
    for(let k=0;k<=n;k++){
      const [x,z]=local(...a,yaw,d*k/n,.062)
      m.post(x,h-.151,z,1.151,.043,0x3c3f38,7,.04,STEEL)
    }
    const next=i===11||i===12?h-.171:h
    for(const t of [.452,.913])m.tube([a[0],h+t,a[1]],[b[0],next+t,b[1]],.032,.032,0x333934,7,STEEL)
    if(i>7){
      const n=Math.ceil(d/.162)
      for(let k=1;k<n;k++){
        const [x,z]=local(...a,yaw,d*k/n,.02)
        m.box(x,h+.43,z,.021,.941,.028,0x333934,STEEL,yaw)
      }
    }
  }
  // Concrete lip and the dark opening at the end of the tail race.
  const a=cutStone[5],b=cutStone[6]
  const d=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
  const [x,z]=local(...a,yaw,.47*d,-.667)
  m.frame(x,tailLevel,z,yaw,()=>{
    m.box(0,.687,0,5.341,1.914,.477,0x161d1e)
    m.box(0,1.747,0,6.284,.38,1.154,0x969387,STONE)
    for(const s of [-1,1])m.box(s*2.777,.611,0,.464,1.946,1.162,0xadaba0,STONE)
    for(let i=-11;i<=11;i++)m.box(i*.223,.702,-.317,.058,1.727,.118,0x6f7370,STEEL)
  })
  const clusters:Ring=[[1275.41,495.91],[1277.22,496.48],[1281.34,497.012],[1282.26,498.49],
    [1284.34,502.64],[1293.24,486.54],[1295.17,491.85],[1296.93,496.454],[1298.92,503.384]]
  for(const [cx,cz] of clusters){
    for(let i=0;i<29;i++){
      const x=cx+(rnd()-.5)*2.391,z=cz+(rnd()-.5)*3.35,level=site.plan.terrain.at(x,z)
      const r=.056+rnd()*.191
      if(i<14){
        sculpt(m,[x,level,z],[r*1.23,r*.872,r],tint(0xa69784,.61+rnd()*.61),STONE,6)
      }else{
        const h=.142+rnd()*.522
        for(let j=0;j<7;j++){
          const theta=j*2.399
          const u=Math.cos(theta),v=Math.sin(theta)
          const p:V=[x-.04*v,level-.073,z+.04*u],q:V=[x+.04*v,level-.073,z-.04*u]
          const tip:V=[x+u*r*1.278,level+h*(.866+rnd()*.335),z+v*r*1.278]
          const c=tint(j%3?0x567039:0x77863a,.79+rnd()*.371)
          m.tri(p,q,tip,c);m.tri(q,p,tip,c)
        }
      }
    }
  }
  for(const [a,b,d,yaw] of segments(spillPool.slice(9))){
    const n=Math.ceil(d/.687)
    for(let i=0;i<n;i++){
      const [x,z]=local(...a,yaw,d*(i+.5)/n,.043)
      const y=Math.max(site.plan.terrain.at(x,z),tailLevel-.186)
      sculpt(m,[x,y,z],[.494,.368+.111*rnd(),.457],tint(0x8c856e,.86+.22*rnd()),STONE,6)
    }
  }
}

function riparian(site:CampusProps,m:Batch){
  const rnd=random(493683)
  for(const [cx,cz,r,n] of [[1288.6,481.37,2.04,18],[1292.464,484.24,2.79,21],
    [1294.585,489.166,1.68,16],[1299.84,495.16,2.127,18],[1300.76,502.13,2.09,22],
    [1282.263,501.567,1.79,19],[1267.286,492.758,2.31,19],[1262.614,492.43,1.677,17],
    [1275.296,456.873,1.701,13],[1281.194,477.976,1.506,14]]){
    for(let j=0;j<n;j++){
      const theta=j*2.39996,reach=r*Math.sqrt(rnd())
      const x=cx+Math.cos(theta)*reach,z=cz+Math.sin(theta)*reach
      const y=site.plan.terrain.at(x,z)-.171
      if(y<tailLevel-.32||x>1302.26||lakeCrossings.slice(5).some(q=>nearLine(x,z,q.p,q.w*.5+.864)))continue
      const h=.433+.977*rnd(),width=.283+.53*rnd(),leaf=[0x527329,0x71833a,0x6d762a,0x455d23,0x40582d][rnd()*5|0]
      const col=tint(leaf,.57+rnd()*.476)
      const base:V=[x,y,z]
      sculpt(m,[x,y+h*.51,z],[width,h*.419,width*.86],col,0,6)
      for(let k=0;k<9;k++){
        const a=k*2.39996+j,dx=Math.cos(a),dz=Math.sin(a)
        const u=x+dx*width*.781,v=z+dz*width*.781,H=y+h*(1.12-.072*k)
        const dark=tint(col,.611+.029*k)
        m.tube(base,[u,H-.073,v],.019,.008,0x4f3f26,4,WOOD,false)
        m.tri([u+.23*dz,H-.384,v-.23*dx],[u-.224*dz,H-.321,v+.224*dx],[u,H+.13,v],dark)
        for(let t=0;t<6;t++){
          const ang=t*2.4+.924*k,l=.103+.13*rnd(),f=H+.067-.042*t
          const c=tint(leaf,.734+rnd()*.46)
          const p:V=[u,f-.116,v],q:V=[u+l*Math.cos(ang),f+.047,v+l*Math.sin(ang)]
          const edge:V=[q[0]+.097*Math.sin(ang),f-.081,q[2]-.097*Math.cos(ang)]
          m.tri(p,q,edge,c);m.tri(edge,q,p,col)
        }
      }
    }
  }
}

// Common shape for both the falling sheets and the drifting lace of foam.
// Time runs at constant horizontal speed during free fall. Suspended
// bubbles carry the velocity out into the channel, spreading as they slow.
const vertexShader=`
attribute vec4 water;
uniform float clock;
varying vec4 flow;
void main(){
  flow=water;
  vec3 p=position;
  if(water.w<.5){
    p.y+=.011*max(water.y,0.)*sin(clock*15.1+water.x*14.9);
  }else{
    p.y+=.009*sin(p.x*7.9+p.z*5.6-clock*3.44);
  }
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const fragmentShader=`
uniform float clock,twilight,wetness;
varying vec4 flow;
float random2(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(random2(i),random2(i+vec2(1.,0.)),f.x),
    mix(random2(i+vec2(0.,1.)),random2(i+1.),f.x),f.y);
}
void main(){
  float x=flow.x,y=flow.y,f=flow.z;
  float t=clock*(1.+wetness*.27);
  vec3 col;
  float alpha;
  if(flow.w<.5){
    float strands=noise(vec2(39.*x,(y-1.92*t)*1.41));
    float drops=noise(vec2(118.*x,(y-1.92*t)*13.71));
    float bubbles=smoothstep(.23,.91,.52*strands+.381*drops+.154*y+.121*f);
    col=mix(vec3(.143,.201,.167),vec3(.82,.912,1.),bubbles);
    alpha=clamp(.294+.66*bubbles+.148*f,.13,.923);
  }else{
    vec2 p=vec2(x,y);
    float r=length(p);
    vec2 q=p*vec2(7.,14.)-vec2(.26,1.816)*t;
    float eddies=noise(q+noise(p*5.9+t*.47)*2.);
    float lace=noise(q*3.21+vec2(t*1.29,0.));
    float froth=smoothstep(.37,.81,.71*eddies+.38*lace+.491*(1.-r));
    alpha=(1.-smoothstep(.24,.99,r))*froth*(.71+.26*f);
    col=mix(vec3(.32,.417,.369),vec3(.928,.967,1.),froth);
  }
  col*=mix(vec3(.884,.902,.926),vec3(.078,.118,.174),twilight);
  gl_FragColor=vec4(col,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

type Fell={at:(t:number,outward:number)=>Pt,length:number}
function falling(site:CampusProps){
  const positions:number[]=[],water:number[]=[],index:number[]=[]
  const point=([x,z]:Pt,y:number,u:number,t:number,power:number,kind:number)=>{
    positions.push(x,y,z)
    water.push(u,t,power,kind)
  }
  const foam=(bed:Fell,mid:number,power:number,landing:number,y:number,width:number)=>{
    const id=positions.length/3
    const n=18
    const d=.87+1.447*power
    const uv=(u:number,v:number)=>bed.at(mid+u*(.66+width*.75)/bed.length,landing+(v+.756)*d)
    point(uv(0,0),y,0,0,power,1)
    for(let j=0;j<=n;j++){
      const a=j*2*pi/n,u=Math.cos(a),v=Math.sin(a)
      point(uv(u,v),y,u,v,power,1)
      if(j)index.push(id,id+j,id+j+1)
    }
  }
  for(const [i,a,b,strength] of sheets){
    const bed=beds[i]
    const width=bed.length*(b-a),n=Math.ceil(width/.062)+1
    const [x,z]=bed.at((a+b)*.5,.548)
    const level=Math.max(tailLevel,site.plan.terrain.at(x,z)+.018)
    const fall=Math.max(.166,Math.min(fallHeight,silverLevel-level))
    const time=Math.sqrt(fall/4.905),launch=.675+strength*.431
    const bottom=launch*time
    const start=positions.length/3,rows=12
    for(let j=0;j<=n;j++)for(let k=0;k<=rows;k++){
      const t=(k-1)/(rows-2),u=a+(b-a)*j/n
      const distance=t<0?-.647:.097+bottom*t
      const y=silverLevel+.079-(t<0?0:4.905*(t*time)**2)
      point(bed.at(u,distance),y,i*2+u*bed.length,t,strength,0)
      if(j&&k){
        const r=start+j*(rows+1)+k
        index.push(r-rows-2,r-rows-1,r-1,r-1,r-rows-1,r)
      }
    }
    foam(bed,(a+b)*.5,strength,bottom,level+.052,width)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('water',new T.Float32BufferAttribute(water,4))
  geometry.setIndex(index)
  const uniforms={clock:{value:0},twilight:site.gfx.air?.twilight??{value:0},wetness:site.gfx.air?.wetness??{value:0}}
  const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,side:T.DoubleSide})
  material.forceSinglePass=true
  const stream=new T.Mesh(geometry,material)
  stream.name='Mill falls'
  site.group.add(stream)
  stream.visible=false
  site.animate((dt,p)=>{
    stream.visible=(p.x-1284.5)**2+(p.z-493.7)**2<177**2
    uniforms.clock.value+=dt
  })
}
export function spillway(site:CampusProps){
  if(!site.plan.data.areas.some(q=>q.name===weirName))return
  for(const [a,b] of segments(crest))site.physics.outdoor.line(a,b,.081,tailLevel-.42,silverLevel+.148)
  const m=new Batch(true)
  armour(m)
  bank(site,m)
  const bed=m.mesh(site.gfx.walls)
  m.discardVertices()
  bed.name='Mill dam'
  site.group.add(bed)
  site.add(1286,491,m=>riparian(site,m))
  falling(site)
}

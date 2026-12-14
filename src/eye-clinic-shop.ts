import * as T from 'three'
import {Batch,GLASS,LIGHT,PAINT,STEEL,UPHOLSTERY,WOOD} from './mesh.ts'
import {local,random} from './geo.ts'
import {clinicShop as room} from './eye-clinic-plan.ts'
import {opticalMirror} from './optical-frames.ts'
import type {Room} from './room.ts'

const half=Math.PI*.5,pi=Math.PI
const oak=0x925634,black=0x242324,paper=0xf0ece3,metal=0xaba8a0,desk=0xa7633d,trim=0x57443a
const back=room.u+room.deep,north=room.left,south=room.right
export const mirrorFrame={u:back-.239,v:north+4.046,a:-half,w:.411,h:.959,y:1.354}

// Several hundred pairs sit on small metal pegs. Use one reusable low
// detail frame per finish here. The worn pair has its own full rim mesh.
function sampleFrames(r:Room){
  const bank:{[key:number]:T.Matrix4[]}={},series=[0x292423,0x6c392a,0xc09875,0x452038,0xb79a71,0x415a67,0xa04d43,0x88877d]
  const seed=random(419)
  const mount=(u:number,y:number,v:number,a:number,shade=false,kid=false)=>{
    const n=(shade?8:0)+Math.floor(seed()*series.length)
    const t=new T.Matrix4().makeRotationY(a)
    if(kid)t.scale(new T.Vector3(.813,.838,.691))
    ;(bank[n]??=[]).push(t.setPosition(u,y,v))
  }
  function finish(){
    const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.245,roughness:.433})
    r.cleanup.push(()=>metal.dispose())
    for(const [k,points] of Object.entries(bank)){
      const b=new Batch(),t=+k,colour=series[t%8]
      for(const s of [-1,1]){
        const coord=(i:number):[number,number,number]=>{
          const a=pi*.25*i
          return [s*(.032+.026*Math.cos(a)),(.021+(t%3)*.002)*Math.sin(a)+.003*Math.cos(a),-.004*Math.cos(a)]
        }
        const rim=t>=8?.0034:.0024
        for(let j=0;j<8;j++){
          const u=coord(j),v=coord(j+1)
          b.tube(u,v,rim,rim,colour,3,STEEL,false)
          if(t>=8)b.tri([s*.032,0,0],s>0?u:v,s>0?v:u,j<4?0x4c5660:0x181f2d)
        }
        b.tube([s*.058,.008,0],[s*.062,.006,-.069],.0026,.0023,colour,4,STEEL,false)
      }
      b.tube([-.01,.009,.002],[.01,.009,.002],.0025,.0025,colour,4,STEEL,false)
      const geom=b.mesh(metal,false).geometry
      const inst=new T.InstancedMesh(geom,metal,points.length)
      inst.name='Display frames'
      for(const [i,a] of points.entries())inst.setMatrixAt(i,a)
      r.group.add(inst)
      r.cleanup.push(()=>{inst.dispose();geom.dispose()})
    }
  }
  return {mount,finish}
}
type Rack=ReturnType<typeof sampleFrames>
function cabinet(r:Room,rack:Rack,x:number,z:number,a:number,cols:number,kid=false){
  const {m}=r
  const pitch=kid?.163:.196,w=pitch*cols+.041
  m.frame(x,0,z,a,()=>{
    m.box(0,1.194,.072,w,1.257,.14,kid?0xe4e6d1:0xeee6dc,PAINT)
    m.box(0,1.819,.14,w,.022,.06,0xffedcf,LIGHT)
    m.box(0,.555,.075,w,.029,.146,paper,PAINT)
    for(let i=0;i<cols;i++){
      const u=(i-(cols-1)*.5)*pitch
      m.post(u,.587,.169,1.182,.007,metal,6)
      for(let j=0;j<11;j++){
        const y=.654+j*.105
        m.box(u,y,.192,.012,.016,.108,metal,STEEL)
        if((i*7+j*11+cols)%19!==0)rack.mount(...position(x,z,a,u,y+.001,.229),a,false,kid)
      }
    }
  })
  r.block(...local(x,z,a,0,.105),w,.208,a,1.832)
}

function position(x:number,z:number,a:number,u:number,y:number,v:number):[number,number,number]{
  const [p,q]=local(x,z,a,u,v)
  return [p,y,q]
}
function children(r:Room,rack:Rack){
  const z=north+.77,x=back-.089,{m}=r
  m.frame(x,0,z,-half,()=>{
    m.box(0,1.127,.006,1.187,2.187,.036,0xece9d5,PAINT)
    m.box(0,2.18,.047,1.373,.049,.142,paper)
    for(let j=0;j<4;j++)for(let k=0;k<9;k++){
      const v=-.46+j*.31,y=.16+k*.195,c=[0xc18633,0xe7c456,0x658c9d,0xa8ad72,0xb88064][(j*3+k)%5]
      m.tube([v,y,.03],[v,y,.051],.052,.052,c,8)
    }
    for(let i=0;i<5;i++)for(let j=0;j<16;j++){
      const pt=(t:number):[number,number,number]=>[Math.cos(t)*(.33-i*.047),1.725+Math.sin(t)*(.33-i*.047),.066]
      m.tube(pt(j*pi/16),pt((j+1)*pi/16),.024,.024,[0xc47554,0xe29862,0xf1ca76,0x91a58f,0x83aeb0][i],4,0,false)
    }
  })
  r.label('Kids’ Corner!',x-.102,2.251,z,1.004,.147,-half,paper,0x755335)
  cabinet(r,rack,x-.052,z,-half,6,true)
}

function fittingTable(r:Room,x:number,z:number,a:number,id:number){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.756,0,1.629,.053,.741,desk,WOOD)
    m.box(0,.616,-.185,1.541,.185,.035,oak,WOOD)
    for(const s of [-1,1])m.box(.758*s,.368,0,.046,.721,.695,oak,WOOD)
    m.box(.29,.792,.158,.701,.009,.371,paper)
    for(const d of [-1,1]){
      m.box(.254,.795,.158+d*.154,.568,.006,.007,metal)
      m.box(.254+d*.282,.795,.158,.008,.006,.311,metal)
    }
    m.post(-.48,.775,-.119,.575,.018,black,8)
    m.box(-.433,1.073,-.147,.191,.054,.114,black)
    m.box(-.403,1.076,-.16,.538,.334,.048,black,0,-.332)
    m.face(-.393,1.065,-.193,.502,.29,0x2d535d,LIGHT,pi-.332)
    m.box(-.373,.804,-.238,.416,.028,.12,0x242530)
    m.box(.011,.821,.149,.178,.061,.18,oak)
    m.box(.01,.87,.166,.172,.018,.146,black)
    if(id<2){
      m.post(-.652,.774,.148,.552,.01,metal,7)
      m.post(-.652,.781,.148,.023,.091,metal,12)
      m.tube([-.653,1.305,.144],[-.488,1.324,.182],.012,.012,metal,6)
      m.post(-.47,1.204,.181,.144,.102,metal,12,.045,STEEL)
      m.post(-.47,1.197,.181,.016,.065,0xffedbf,9,.061,LIGHT)
      for(let j=0;j<4;j++)m.box(.421,.795+j*.038,.273,.283,.037,.188,j%2?0xadada9:0x858e94)
    }else{
      m.post(.581,.772,.117,.318,.007,metal,6)
      m.post(.581,.778,.117,.019,.098,metal,11)
      m.tube([.581,1.094,.078],[.581,1.094,.116],.154,.154,black,17)
      m.tube([.581,1.094,.119],[.581,1.094,.123],.141,.141,id%2?0x879ca4:0xc7c4bc,18,GLASS)
    }
  })
  r.block(x,z,1.629,.743,a,.792)
  const [cx,cz]=local(x,z,a,.168,.748)
  m.frame(cx,0,cz,a+pi,()=>{
    m.box(0,.439,0,.468,.079,.449,black,UPHOLSTERY)
    m.box(0,.691,-.219,.443,.382,.045,black,UPHOLSTERY)
    for(const s of [-1,1]){
      for(const f of [-1,1])m.tube([s*.199,.016,f*.224],[s*.202,.444,f*.168],.014,.014,black,5)
      m.box(s*.234,.655,.016,.033,.039,.333,black)
      m.post(s*.226,.438,.155,.208,.013,black,5)
    }
  })
  r.block(cx,cz,.441,.436,a,.839,false)
  r.seat(cx,cz,a+pi)
}

function sunglasses(r:Room,rack:Rack,x:number,z:number){
  const {m}=r,frame=0x2c2b29
  m.box(x,.329,z,.802,.635,.442,black)
  for(const y of [.659,.964,1.324,1.673,2.051]){
    m.box(x,y,z,.802,.021,.445,0xc3b29b)
    if(y>.7)m.box(x,y-.021,z,.724,.014,.346,0xb0ddff,LIGHT)
  }
  for(const s of [-1,1])for(const t of [-1,1])
    m.post(x+s*.386,.625,z+t*.209,1.514,.016,metal,6)
  m.box(x,2.14,z,.856,.194,.473,frame)
  m.post(x,2.161,z,.771,.025,metal,7)
  r.label('Sunglasses',x,2.141,z-.245,.68,.134,pi,frame,paper)
  r.glass.box(x,1.34,z,.786,1.412,.438,0x8bb0c1,GLASS)
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
    const u=x+(i-1.5)*.183
    rack.mount(u,1.54+j*.111,z-.176,pi,true)
    if(j<2)m.box(u,.749+j*.318,z,.148,.073,.101,j?0x544134:0x29313d,PAINT)
  }
  r.block(x,z,.811,.449,0,2.224)
}

export function eyeglassShop(r:Room){
  const {m}=r,bank=sampleFrames(r),mirror=mirrorFrame
  r.zone('Optical Dispensary',room.u+room.deep*.5,(south+north)/2,room.deep,south-north)
  // The fitting room uses rectangular troffers and narrow tracks of
  // adjustable heads above the displays on both long walls.
  for(const [x,z,a,w] of [[back-.926,mirror.v,-half,6.339],[back-4.172,south-.829,pi,7.074]]){
    m.frame(x,2.787,z,a,()=>{
      m.box(0,0,0,w,.041,.061,0xc6beb5,STEEL)
      for(let j=0;j<10;j++){
        const u=(j-4.5)*w/10
        m.post(u,-.079,0,.069,.013,metal,6)
        m.tube([u,-.049,0],[u,-.159,-.101],.039,.046,paper,8)
        m.tube([u,-.159,-.101],[u,-.164,-.106],.041,.041,0xfff2cd,8,LIGHT)
      }
    })
  }
  children(r,bank)
  for(const dz of [-2.142,-.887,.887,2.142])
    cabinet(r,bank,back-.088,mirror.v+dz,-half,6)
  for(let i=0;i<5;i++)cabinet(r,bank,back-1.897-i*1.277,south-.083,pi,6)
  for(const x of [room.u+1.014,room.u+2.322])cabinet(r,bank,x,north+.082,0,6)
  m.frame(mirror.u,0,mirror.v,mirror.a,()=>{
    m.box(0,1.258,-.071,.492,1.278,.115,paper)
    m.box(0,.829,.047,.495,.035,.202,black)
    for(const s of [-1,1])m.box(s*.211,1.314,-.005,.017,.948,.021,metal,STEEL)
    // Curved silver cap at the same height as the frame displays.
    for(let i=0;i<16;i++){
      const p=(t:number):[number,number,number]=>[.207*Math.cos(t),1.708+.158*Math.sin(t),.017]
      m.tube(p(i*pi/16),p((i+1)*pi/16),.009,.009,metal,5,STEEL,false)
    }
  })
  opticalMirror(r,mirror.u,mirror.v,mirror.a,mirror.w,mirror.h,mirror.y)
  const row=room.u+3.528
  fittingTable(r,row-.966,north+2.18,0,0)
  fittingTable(r,row+.897,north+2.18,0,1)
  fittingTable(r,row-.91,south-1.732,pi,2)
  fittingTable(r,row+1.761,south-1.732,pi,3)
  fittingTable(r,row+3.592,south-1.732,pi,4)
  sunglasses(r,bank,row+.437,south-1.732)
  bank.finish()
}

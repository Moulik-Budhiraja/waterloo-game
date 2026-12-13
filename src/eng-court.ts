import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {Batch,LIGHT,STEEL,STONE,PLASTER,GLASS,PAINT,SLATS,WOOD,type V} from './mesh.ts'
import type {Graphics,Signs} from './graphics.ts'
import type {Layout,Edge,Plan} from './layout.ts'
import type {Physics} from './physics.ts'
import {strips} from './layout.ts'
import {local,random,type Pt} from './geo.ts'
import {letters} from './letters.ts'
import {engineeringMapped} from './eng-plan.ts'
import {escPiers,escCanopy} from './eng-sciences-plan.ts'
import {bridgePiers,porchPiers} from './eng-physics-plan.ts'
import {courtPiers,earthWorld,eastSection,museum,earthChem} from './eng-east-plan.ts'
import {sixMapped,sixWorld,sixYaw} from './eng-six-plan.ts'

const metal=0xbec3c2,anodized=0x949da1,ash=0x737879,iron=0x2a2d32,glass=0x627a86,dark=0x242729
const pi=Math.PI,half=pi/2
export const universityGlass=44
// The lower storey is glazed across the court. At close range this exposes
// the lobby behind it, while the upper triangular frit remains opaque.
export function engGround(m:Batch,windows:Batch,l:Layout,e:Edge,near:boolean,h:number){
  const {b}=l,w=e.length,door=e.door,north=b.ref==='PSE'&&l.edges[0]===e
  const base=b.ref==='E5'?0:.129
  const doorH=north?2.703:2.794
  const sides=near&&e.door?8.851:0
  const mullion=north?0x9c9e9c:0x747f83
  for(const [a,c] of strips(e)){
    const width=c-a,x=(a+c-w)/2,at=a-w/2
    if(width<.301){m.face(x,h*.5,.014,width,h,0x535b5e);continue}
    m.box(x,-.035,.042,width,.27,.157,anodized,STEEL)
    const count=Math.max(1,Math.round(width/1.516)),step=width/count
    const hi=h-.085
    for(let i=0;i<count;i++){
      const mid=at+(i+.5)*step
      const byDoor=door&&Math.abs(mid-door.t+w/2)<=sides
      const leaf=north&&Math.abs(mid)<5.682
      if(leaf||byDoor){
        windows.face(...m.world(mid,hi/2,.028),step,hi,0xb2c0c0,universityGlass,e.yaw)
        m.box(mid,doorH+.13,.041,step,.06,.102,mullion,STEEL)
      }else m.face(mid,hi/2,.031,step,hi,glass,GLASS,0,[0,.069,1.567,hi+.069],.81,.979)
      if(leaf){
        m.box(mid,1.351,.023,step,2.714,.038,0x445054,GLASS)
        const actual=Math.abs(mid)<4.31
        if(actual){
          m.box(mid,.135,.116,step,.241,.118,metal,STEEL)
          m.box(mid,2.641,.118,step,.131,.104,metal,STEEL)
          const k=mid<0?1:-1
          for(const s of [-1,1])m.box(mid+s*(step*.5-.069),1.353,.11,.103,2.644,.103,metal,STEEL)
          m.post(mid+k*(step*.5-.206),.813,.189,.524,.019,anodized,6,.019,STEEL)
          m.box(mid,1.056,.097,step-.15,.09,.049,metal,STEEL)
        }
      }
      m.box(mid-step/2,h/2,.073,.064,h,.155,mullion,STEEL)
    }
    m.box(at+width,h/2,.073,.067,h,.155,mullion,STEEL)
  }
  if(door)m.face(door.t-w/2,(doorH+h)*.5,.019,door.w,h-doorH,glass,GLASS)
  m.box(0,h-.041,.027,w,.125,.224,anodized,STEEL)
}
export function engEntry(m:Batch,l:Layout,e:Edge,sign:Signs){
  const mapped=engineeringMapped(l),i=l.edges.indexOf(e)
  const shift=mapped&&l.b.ref==='PSE'&&i===0?3.764:0
  const door=e.door!,at=door.t-e.length/2-shift
  if(mapped){
    if(l.b.ref==='PSE'&&(i===1||i===12)||l.b.ref==='E5'&&i!==8)return
  }
  m.frame(shift,0,0,0,()=>{
  if(l.b.ref==='PSE'&&e===l.edges[0]){
    // Nameplate installed in 2025. Recessed lights and door returns sit under
    // the broad canopy, which extends the full width of the bank of glass.
    const w=mapped?12.354:13.962
    m.box(0,3.676,1.91,w,.498,4.024,0x9b9fa1,STEEL)
    m.box(0,3.694,3.931,w,.739,.182,0xd2d3d2,STEEL)
    m.box(0,3.309,3.889,w,.047,.313,0x1c1d1f)
    for(let j=0;j<9;j++){
      const x=(j-4)*w/9
      m.box(x,3.389,1.91,w/9-.017,.085,3.781,0x767b79,STEEL)
      m.box(x,3.341,1.903,.146,.083,3.679,0x232627)
      for(const z of [.811,1.928,3.011])m.box(x,3.294,z,.079,.017,.741,0xffedd6,LIGHT)
      m.box(x+w/18,3.701,4.029,.012,.725,.013,anodized)
    }
    letters(m,'PEARL SULLIVAN ENGINEERING BUILDING',0,3.703,4.059,w-.893,.423,.079,0x1a2025,0,0,.082)
    for(const s of [-1,1]){
      m.box(s*(w*.5-.104),1.659,1.943,.18,3.331,3.914,0x35383b,42)
      m.box(s*(w*.5-.259),1.642,1.83,.063,3.292,.055,0x1d2022)
      m.box(s*(w*.5-.267),1.642,3.635,.063,3.292,.055,0x1d2022)
    }
    const x=.236-w*.5
    letters(m,'WATERLOO',x,2.096,1.931,2.651,.279,.047,metal,half,STEEL,.06)
    letters(m,'ENGINEERING',x,1.756,1.931,2.643,.262,.047,metal,half,STEEL,.061)
    m.box(3.793,.642,1.156,.181,1.32,.185,metal,STEEL)
    m.box(3.793,.892,1.255,.145,.163,.026,iron)
    sign.sign(m,'EXIT',at,2.995,-.146,1.032,.321,pi,0x1f6242,0xffffff)
  }else{
    const five=l.b.ref==='E5'
    const width=five?(mapped?9.64:11.104):Math.min(5.796,e.length-.074)
    m.box(at,3.21,.718,width,.311,1.563,0x889195,STEEL)
    m.box(at,3.241,1.502,width,.459,.094,metal,STEEL)
    if(five){
      letters(m,'ENGINEERING 5',at,3.233,1.564,5.321,.383,.073,iron)
    }
    for(const s of [-1,1])m.box(at+s*(width*.31),3.046,.797,1.025,.03,.124,0xfff2d9,LIGHT)
  }
  })
}
// The northern wing is only two storeys. It projects in front of the
// classroom floors and carries two rows of metal lettering on mirror panels.
export function fiveFace(m:Batch,l:Layout,e:Edge,near:boolean){
  const id=l.edges.indexOf(e)
  if(id===1){
    m.frame(...[e.length/2,0,0,0] as [number,number,number,number],()=>{
      const a=e.length-e.common![1],extra=e.common![0],left=-a/2
      m.face(left,.048,.023,a,9.124,0x36383c,42)
      m.box(left,4.638,.021,a,.151,.284,0x474c4f,STEEL)
      const hi=17.489
      const n=a-14.966
      m.face(-a+n/2,4.66+hi/2,.012,n,hi,0xb7c2c4,29,0,[0,0,2.185,8])
      for(let j=0;j<=9;j++)m.box(-a+n*j/9,4.657+hi/2,.067,.048,hi,.097,anodized)
      for(let j=0;j<=8;j++)m.box(-a+n/2,4.657+hi*j/8,.069,n,.057,.091,metal)
      if(extra>.015){
        const x=-e.length+extra/2
        m.face(x,8.793,0,extra,26.782,0x667780,GLASS)
        for(let j=0;j<=7;j++)m.box(-e.length+j*extra/7,8.793,.048,.063,26.784,.176,metal,STEEL)
      }
      const center=-11.494
      m.face(center,-1.869,.081,16.632,5.101,0x353e47,GLASS)
      for(let i=0;i<=10;i++)m.box(center-8.325+i*1.665,-1.875,.193,.022,5.107,.031,iron)
      m.box(center,-4.393,.11,16.62,.271,.244,iron)
      m.box(center,-1.786,.194,16.65,.019,.031,iron)
      if(near){
        letters(m,'WATERLOO',center,-.862,.234,13.339,1.502,.176,0xbac0c2,0,STEEL,.082)
        letters(m,'ENGINEERING',center,-2.719,.234,13.357,1.47,.188,0xaeb4b6,0,STEEL,.075)
      }
    })
    return true
  }
  if(id===2||id===3){
    m.face(0,-.079,.014,e.length,9.505,0x383b3c,42)
    m.box(0,4.587,.074,e.length,.122,.263,0x4b5052,STEEL)
    return true
  }
  return false
}
export function fiveRoof(m:Batch,l:Layout){
  const b=l.b,y=b.base+b.h,join=l.edges[1]
  const north=local(...join.b,join.yaw,-14.934,0)
  m.slab([b.p[0],b.p[1],north,...b.p.slice(4)],y,0x707376,4)
  m.slab([north,b.p[2],b.p[3],b.p[4]],b.base+4.665,0x494c4c,4)
  const w=Math.hypot(north[0]-b.p[4][0],north[1]-b.p[4][1])
  const angle=l.edges[4].yaw
  m.frame((north[0]+b.p[4][0])*.5,b.base,(north[1]+b.p[4][1])*.5,angle,()=>{
    m.face(0,13.412,.021,w,17.53,0xbec2c1,29,0,[0,0,2.512,8])
    for(let j=0;j<=10;j++)m.box(-w/2+w*j/10,13.448,.065,.043,17.633,.081,anodized)
    for(let j=0;j<=8;j++)m.box(0,4.647+j*2.183,.061,w,.063,.086,metal)
  })
}
export function courtMirror(plan:Plan,main:T.Camera,mobile:boolean) {
  const e5=plan.layouts.find(l=>l.b.ref==='E5')
  if(!e5)return
  const e=e5.edges[1],[x,z]=local(...e.b,e.yaw,-11.494,.149)
  const plane=new Reflector(new T.PlaneGeometry(16.597,5.059),{clipBias:.001,textureWidth:mobile?384:896,textureHeight:mobile?256:640,color:0x646963,multisample:0})
  plane.position.set(x,e5.b.base-1.869,z);plane.rotation.y=e.yaw
  const draw=plane.onBeforeRender.bind(plane)
  plane.onBeforeRender=(renderer,scene,camera,geometry,material,group)=>{
    if(camera===main)draw(renderer,scene,camera,geometry,material,group)
  }
  return plane
}

type Rack=(m:Batch,seed:number)=>void
export function entryCourt(phy:Physics,gfx:Graphics,rack:Rack,m?:Batch,roof?:Batch){
  if(!m){
    const optics=phy.plan.layouts.find(l=>l.b.ref==='PHY'&&eastSection(l.b))
    if(optics)for(const p of bridgePiers){
      const [x,z]=earthWorld(...p)
      phy.outdoor.box(x,z,.51,.51,optics.yaw,2.762,6.91,true)
    }
    if(optics)for(const p of porchPiers){
      const [x,z]=earthWorld(...p)
      phy.outdoor.box(x,z,.338,.326,optics.yaw,3.274,3.332,true)
    }
  }
  const esc=phy.plan.layouts.find(l=>eastSection(l.b)===earthChem)
  if(esc&&!m){
    for(const p of escPiers){
      const [x,z]=earthWorld(...p)
      for(const t of [0,1])phy.outdoor.box(x,z,t?.649:.307,t?.307:.649,esc.yaw,1.053,4.105,true)
    }
    for(const p of escCanopy){
      const [x,z]=earthWorld(...p)
      phy.outdoor.box(x,z,.186,.186,esc.yaw,1.034,2.9,true)
    }
  }
  const earth=phy.plan.layouts.find(l=>eastSection(l.b)===museum)
  if(earth&&!m)for(const p of courtPiers){
    const [x,z]=earthWorld(...p)
    phy.outdoor.box(x,z,.628,1.487,earth.yaw,3.891,5.272,true)
  }
  const l=phy.plan.engineering
  if(!l)return
  const six=phy.plan.layouts.find(sixMapped)
  if(six){
    const [x,z]=sixWorld(-20.051,-21.965),y=phy.plan.terrain.at(x,z)
    if(!m)phy.outdoor.box(x,z,2.762,.158,sixYaw,y-.054,1.831,true)
    else m.frame(x,y,z,sixYaw,()=>{
      for(const u of [-1.131,1.131])m.box(u,.532,0,.066,1.301,.067,anodized,STEEL)
      m.box(0,1.349,0,2.76,.816,.157,0xd1d2ce,STEEL)
      for(const a of [0,pi])m.frame(0,0,0,a,()=>{
        m.face(0,1.349,.083,2.697,.752,0xf6f6f1)
        letters(m,'ENGINEERING 6',0,1.347,.091,2.232,.187,.022,0x202326)
      })
    })
  }
  const [ox,oz]=l.origin,a=l.yaw,at=(x:number,z:number)=>local(ox,oz,a,x,z)
  const base=l.b.base-.016
  const start=-3.675,end=31.38,stride=(end-start)/9,mid=(end+start)/2
  const posts=[-67.785,-62.855]
  const lights=[-2.37,5.82,11.332,19.322]
  const lamps=-51.74
  const signX=-47.653,signZ=25.66
  const hydrant:Pt=[-45.997,34.617]
  if(!m){
    const box=(x:number,z:number,w:number,d:number,h:number,camera=true)=>
      phy.outdoor.box(...at(x,z),w,d,a,base-.09,h+.09,camera)
    for(const x of posts)for(let j=0;j<=9;j++)box(x,start+j*stride,.187,.207,3.04)
    for(let j=0;j<9;j++)for(const x of [-66.56,-64.01])box(x,start+stride*(j+.5),1.836,3.16,1.142,false)
    for(const z of lights)box(lamps,z,.114,.193,4.196)
    box(signX,signZ,.273,1.071,2.66)
    box(-54.94,35.91,15.97,.967,.51,false)
    box(-46.104,36.812,1.981,.614,1.176)
    phy.outdoor.circle(...at(...hydrant),.199,base,.94)
    phy.headers.box(...at(-65.313,mid),6.87,end-start+.97,a,base+2.77,.47)
    if(roof)roof.frame(ox,base,oz,a,()=>roof.horizontal(-65.316,3.182,mid,6.989,end-start+1.13,0xafd3d4))
    return
  }
  const cement=0xc7c5bb,grey=0x636968,brown=0x4c4139,concrete=43
  const way='Pearl Sullivan Engineering'
  m.frame(ox,base,oz,a,()=>{
    m.slab([[-70.35,-6],[-45.76,-6],[-45.76,23.65],[-38.604,23.65],[-38.604,37.774],[-70.35,37.774]],0,0xc1bfba,concrete)
    // Narrow linear drain and the contrasting band that leads to the entrance.
    m.horizontal(-54.452,.006,30.634,31.55,.313,0x696a69,STONE)
    for(let i=0;i<34;i++)m.horizontal(-39.187-i*.905,.008,30.634,.869,.247,i%2?0x7d7b75:0x878681,STONE)
    for(const k of [-1,1])m.horizontal(-54.43,.009,30.634+k*.134,31.39,.02,0x3a3734)
    m.horizontal(-58.35,.005,33.65,22.168,.112,0x83817e,STONE)
    m.horizontal(-70.18,.003,15.71,.27,43.321,0x989897,STONE)
    // Long covered cycle park next to the drive aisle.
    for(const x of posts) {
      m.box(x,2.947,mid,.214,.28,end-start+.831,brown,STEEL)
      m.box(x,2.811,mid,.259,.045,end-start+.831,iron,STEEL)
      for(let j=0;j<=9;j++){
        const z=start+stride*j
        m.box(x,1.402,z,.165,2.83,.185,brown,STEEL)
        m.box(x,.063,z,.271,.133,.265,0x5a5250,STEEL)
        m.box(x,2.701,z,.232,.251,.233,iron,STEEL)
        if(x===posts[1]&&j%2===1){
          m.box(x+.116,1.597,z,.062,2.217,.115,dark)
          m.box(x+.153,1.597,z,.029,2.106,.084,0xfff2d5,LIGHT)
        }
      }
    }
    for(let j=0;j<=27;j++){
      const z=start+stride*j/3
      const depth=j%3===0?.152:.077
      m.box(-65.313,3.085,z,6.935,.154,depth,brown,STEEL)
      m.box(-65.313,3.192,z,6.935,.041,depth+.019,metal,STEEL)
      for(const side of [-1,1])m.box(-65.313+side*3.382,3.108,z,.168,.159,depth,anodized)
    }
    for(const x of [-68.773,-65.313,-61.853])
      m.box(x,3.166,mid,.046,.069,end-start+1.09,anodized,STEEL)
    for(let j=0;j<9;j++){
      const z=start+(j+.5)*stride
      for(const x of [-66.56,-64.01])m.frame(x,0,z,half,()=>rack(m,50+j*27+Math.abs(x*100)))
    }
    // Inset grates around the young trees and vertical strip lights.
    for(const z of [1.93,10.17,18.62]){
      const x=-52.492
      m.horizontal(x,.006,z,1.7,1.915,0x453e34,STONE)
      for(let j=-17;j<=17;j++)for(const side of [-1,1]){
        const len=Math.abs(j)<5?.705:.942
        m.box(x+j*.047,.016,z+side*(.951-len*.5),.026,.016,len,grey,STEEL)
      }
      for(const side of [-1,1])m.box(x+side*.84,.011,z,.049,.026,1.919,anodized,STEEL)
    }
    for(const z of lights){
      m.box(lamps,2.078,z,.118,4.153,.196,iron,STEEL)
      m.box(lamps,.052,z,.281,.102,.283,grey)
      for(const s of [-1,1])m.box(lamps+s*.062,3.534,z,.018,1.047,.148,0xffeeca,LIGHT)
      m.box(lamps,3.529,z-.101,.119,1.04,.02,0xffeed6,LIGHT)
    }
    // Concrete ledge and divided waste station by the mirrored panel.
    for(let i=0;i<5;i++){
      const x=-54.941+(i-2)*3.193
      m.box(x,.224,35.873,3.184,.504,.96,cement,STONE)
      m.box(x,.346,35.383,3.182,.186,.048,grey,STONE)
      m.box(x,.424,35.39,3.185,.132,.158,0xded9cb,STONE)
      m.box(x,.504,35.871,3.182,.065,1.071,0xabae9c,STONE)
      if(i!==0)m.box(x-1.594,.546,35.862,.027,.033,1.092,anodized,STEEL)
    }
    for(let j=-1;j<=1;j++){
      const x=-46.075+j*.654
      m.box(x,.466,36.805,.645,.934,.614,0x53595a,STEEL)
      m.box(x,.946,36.797,.654,.192,.642,[0x2a6bba,0x3f3b35,0x438466][j+1])
      m.box(x,.945,36.467,.389,.104,.04,0x1d2526)
      m.box(x,.733,36.487,.224,.171,.015,0xfbf8e6)
    }
    m.frame(...[hydrant[0],0,hydrant[1],0] as [number,number,number,number],()=>{
      const red=0xcd2925
      m.post(0,-.021,0,.181,.166,red,14)
      m.post(0,.113,0,.527,.132,red,14)
      m.post(0,.641,0,.064,.194,red,14)
      m.post(0,.689,0,.141,.157,red,14,.071)
      m.post(0,.793,0,.08,.047,red,6)
      for(const a of [-half,half,pi])m.frame(0,0,0,a,()=>{
        m.tube([0,.506,0],[0,.506,.177],.089,.089,red,10)
        m.tube([0,.506,.173],[0,.506,.237],.102,.102,0xb51e1b,12)
        m.tube([0,.506,.237],[0,.506,.254],.031,.031,0xc5291f,6)
      })
    })
    m.frame(signX,0,signZ,-half,()=>{
      m.box(0,1.377,0,1.012,2.774,.228,0x26282a,42)
      for(const side of [-1,1])m.frame(0,0,0,side===1?0:pi,()=>{
        m.box(0,2.617,.121,.937,.043,.021,0xe9b417)
        gfx.poster.sign(m,'E7',-.193,2.256,.124,.561,.335,0,0x1f2225,0xe7b71f)
        gfx.poster.sign(m,way,0,1.924,.124,.905,.127,0,0x1f2225,0xffffff)
        for(const [j,t] of ['Engineering 5','RoboHub','IDEAs Clinic'].entries())
          gfx.poster.sign(m,t,0,1.564-.143*j,.124,.861,.103,0,0x1f2225,0xe4e5df)
      })
    })
  })
}

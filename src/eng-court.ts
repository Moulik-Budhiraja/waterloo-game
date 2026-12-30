import {mounted} from './things/campus-building-registry/presentation.ts'
import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import type {FrameBudget} from './frame-budget.ts'
import {Batch,LIGHT,STEEL,STONE,PLASTER,GLASS,PAINT,SLATS,WOOD,type V} from './mesh.ts'
import type {Graphics,Signs} from './graphics.ts'
import type {Layout,Edge,Plan} from './layout.ts'
import type {Physics} from './physics.ts'
import {strips} from './layout.ts'
import {local,random,type Pt} from './geo.ts'
import {letters} from './letters.ts'
import {courtGlass} from './eng-elevation.ts'
import {serviceWalk} from './eng-path.ts'
import {engOrigin,engYaw,engWorld,engLocal,engSeam,engineeringMapped} from './eng-plan.ts'
import {escPiers,escCanopy} from './eng-sciences-plan.ts'
import {bridgePiers,porchPiers} from './eng-physics-plan.ts'
import {canopySolids} from './eng-physics-canopy.ts'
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
  const shift=mapped&&l.b.ref==='PSE'&&i===0?(22.368+engSeam)/2-engLocal(e.x,e.z)[1]:0
  const door=e.door!,at=door.t-e.length/2-shift
  if(mapped){
    if(l.b.ref==='PSE'&&(i===1||i===3||i>=7&&i<=9||i===13||i>=15)||l.b.ref==='E5'&&i!==8)return
  }
  m.frame(shift,0,0,0,()=>{
  if(l.b.ref==='PSE'&&e===l.edges[0]){
    // Nameplate installed in 2025. Recessed lights and door returns sit under
    // the broad canopy, which extends the full width of the bank of glass.
    const w=mapped?12.354:13.962
    m.box(0,3.676,1.91,w,.498,4.024,0x9b9fa1,STEEL)
    m.box(0,3.694,4.257,w,.739,.182,0xd2d3d2,STEEL)
    m.box(0,3.309,4.173,w,.047,.358,0x1c1d1f)
    for(let j=0;j<9;j++){
      const x=(j-4)*w/9
      m.box(x,3.389,1.91,w/9-.017,.085,3.781,0x767b79,STEEL)
      m.box(x,3.341,1.903,.146,.083,3.679,0x232627)
      for(const z of [.811,1.928,3.011])m.box(x,3.294,z,.079,.017,.741,0xffedd6,LIGHT)
      m.box(x+w/18,3.701,4.352,.012,.725,.013,anodized)
    }
    letters(m,mounted('PSE').name.toUpperCase(),0,3.703,4.393,w-.893,.423,.079,0x1a2025,0,0,.082)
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
    if(five&&mapped){
      for(const dx of [-4.116,-2.71,-1.348,1.276,2.688,4.087]){
        m.box(at+dx,2.967,1.016,.092,.068,1.867,iron)
        m.box(at+dx,2.926,1.016,.063,.016,1.576,0xfff1cf,LIGHT)
      }
      return
    }
    const width=five?11.104:Math.min(5.796,e.length-.074)
    m.box(at,3.21,.718,width,.311,1.563,0x889195,STEEL)
    m.box(at,3.241,1.502,width,.459,.094,metal,STEEL)
    if(five){
      letters(m,mounted('E5').name.toUpperCase(),at,3.233,1.564,5.321,.383,.073,iron)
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
// A plane's reflection uses the main view with its local X axis flipped.
// Bound the whole pane, including clamped edge texels when it leaves the
// screen. Its cached projection can also appear inside another reflection.
function reflectionRect(plane:Reflector,camera:T.Camera){
  const target=plane.getRenderTarget()
  const corners=plane.geometry.attributes.position
  const view=new T.Matrix4(),p=new T.Vector3()
  return ()=>{
    const {width,height}=target
    let l=1,r=0,b=1,t=0
    view.multiplyMatrices(camera.matrixWorldInverse,plane.matrixWorld)
    for(let i=0;i<corners.count;i++){
      p.fromBufferAttribute(corners,i).applyMatrix4(view)
      // When the pane straddles the eye, the corners alone cannot bound it.
      if(p.z>=-.001){target.scissorTest=false;return}
      p.x=-p.x
      p.applyMatrix4(camera.projectionMatrix)
      const x=.5+.5*p.x,y=.5+.5*p.y
      l=Math.min(l,x);r=Math.max(r,x)
      b=Math.min(b,y);t=Math.max(t,y)
    }
    // Leave a filter margin and round out to whole blocks, so a narrow
    // border never changes the alignment of the rasterized fragments.
    const left=Math.max(0,Math.floor((l*width-2)/16)*16),bottom=Math.max(0,Math.floor((b*height-2)/16)*16)
    const right=Math.min(width,Math.ceil((r*width+2)/16)*16),top=Math.min(height,Math.ceil((t*height+2)/16)*16)
    target.scissor.set(left,bottom,right-left,top-bottom)
    target.scissorTest=right-left<width||top-bottom<height
  }
}

// The projected image and its texture matrix form a pair. Reuse both between
// refreshes and stagger the two panes so they don't redraw the city together.
function glazing(plane:Reflector,main:T.Camera,budget:FrameBudget|undefined,slot:number){
  const draw=plane.onBeforeRender.bind(plane),clip=reflectionRect(plane,main)
  const eye=new T.Vector3(),aim=new T.Quaternion()
  let last=-Infinity
  plane.onBeforeRender=(renderer,scene,camera,geometry,material,group)=>{
    if(camera!==main)return
    if(budget?.level&&!plane.forceUpdate){
      const distance=eye.distanceToSquared(main.position),turn=1-Math.abs(aim.dot(main.quaternion))
      const moving=distance>.0001||turn>1e-6
      const period=moving?(budget.level<3?2:4):8
      if(distance<.75**2&&turn<.003&&budget.frame-last<period&&budget.frame%period!==slot)return
    }
    clip()
    // The outer render has already updated this scene's world matrices.
    const auto=scene.matrixWorldAutoUpdate
    scene.matrixWorldAutoUpdate=false
    try{draw(renderer,scene,camera,geometry,material,group)}
    finally{scene.matrixWorldAutoUpdate=auto}
    eye.copy(main.position);aim.copy(main.quaternion)
    last=budget?.frame??0
  }
  return plane
}
export function courtMirror(plan:Plan,main:T.Camera,mobile:boolean,budget?:FrameBudget) {
  const e5=plan.layouts.find(l=>l.b.ref==='E5')
  if(!e5)return
  const e=e5.edges[1],[x,z]=local(...e.b,e.yaw,-11.494,.149)
  const plane=new Reflector(new T.PlaneGeometry(16.597,5.059),{clipBias:.001,textureWidth:mobile?384:896,textureHeight:mobile?256:640,color:0x646963,multisample:0})
  plane.position.set(x,e5.b.base-1.869,z);plane.rotation.y=e.yaw
  return glazing(plane,main,budget,0)
}

// The recessed atrium reflects the rail corridor and the far edge of campus.
// A single surface spans the glazing, behind all the individual caps and fins.
export function atriumMirror(plan:Plan,main:T.Camera,mobile:boolean,gfx:Graphics,budget?:FrameBudget){
  const l=plan.engineering
  if(!l)return
  const {front,start,bottom,top}=courtGlass
  const [x,z]=engWorld(front-.028,(start+engSeam)/2)
  const plane=new Reflector(new T.PlaneGeometry(engSeam-start-.077,top-bottom-.09),{
    clipBias:.001,textureWidth:mobile?384:832,textureHeight:mobile?256:578,multisample:0
  })
  plane.position.set(x,l.b.base+(bottom+top)*.5,z)
  plane.rotation.y=engYaw-half
  const mat=plane.material as T.ShaderMaterial
  mat.transparent=true
  mat.depthWrite=false
  mat.uniforms.late=gfx.air.twilight
  mat.fragmentShader='uniform float late;\n'+mat.fragmentShader.replace(
    'gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );',
    'gl_FragColor = vec4(base.rgb * vec3(.397,.635,.685), .744-.534*late);')
  return glazing(plane,main,budget,1)
}

// The six glazed bays end with an open bay on the line to the lobby.
// Survey coordinates here are the same as the facade above the roof.
export const cycleCourt={grid:[-6.227,-.118,5.986,12.066,18.155,24.211,30.784],posts:[-67.673,-62.153],height:3.766}
// The inventory counts 84 places, or 42 bolted hoops. Their shadows in the
// spring 2026 aerial give seven per bay, .645 m apart, in the five bays away
// from the door. The other seven stand in a wider row behind, seen in photo
// 233. That row's exact pitch is inferred from the photo's perspective.
export const cycleHoops:Pt[]=[
  ...[0,1,2,3,4].flatMap(i=>Array.from({length:7},(_,j)=>[-63.98,(cycleCourt.grid[i]+cycleCourt.grid[i+1])/2+(j-3)*.645] as Pt)),
  ...Array.from({length:7},(_,j)=>[-66.1,22.7-j*1.36] as Pt)
]
// The near row stands on exposed aggregate between the posts and the court.
export const cycleStrip={a:-65.02,b:-62.36,top:.014,court:.002}
function cycleShelter(phy:Physics,base:number,m?:Batch,glass?:Batch){
  const {grid,posts,height}=cycleCourt
  const start=grid[0],end=grid[grid.length-1],mid=(start+end)*.5
  const x0=-68.009,x1=-61.865,width=x1-x0,cx=(x1+x0)*.5
  if(!m){
    for(const x of posts)for(const z of grid)phy.outdoor.box(...engWorld(x,z),.201,.224,engYaw,base-.16,height+.09)
    phy.headers.box(...engWorld(cx,mid),width,end-start+.511,engYaw,base+height-.399,.448)
    if(glass)glass.frame(engOrigin[0],base,engOrigin[1],engYaw,()=>{
      glass.horizontal(cx,height-.037,mid,width,end-start+.318,0x8abac6)
      glass.horizontal(cx,height+.048,(end+34.398)*.5,width,34.42-end,0x98bdc1)
    })
    return
  }
  m.frame(engOrigin[0],base,engOrigin[1],engYaw,()=>{
    const iron=0x3d4749
    for(const x of posts){
      m.box(x,height-.235,mid,.206,.293,end-start+.388,iron,STEEL)
      m.box(x,height-.388,mid,.241,.041,end-start+.391,0x374345,STEEL)
      for(const [i,z] of grid.entries()){
        m.box(x,height*.5-.25,z,.181,height-.248,.195,iron,STEEL)
        m.box(x,.042,z,.283,.179,.293,0x687076,STEEL)
        m.box(x,height-.483,z,.227,.242,.274,0x252c2c,STEEL)
        if(i%2===1)for(const s of [-1,1])m.box(x+s*.106,1.899,z,.043,2.838,.091,0xffde95,LIGHT)
      }
    }
    for(let i=0;i<6;i++)for(let j=0;j<4;j++){
      const z=grid[i]+(grid[i+1]-grid[i])*j/4
      m.box(cx,height-.106,z,width,.166,j?.059:.133,iron,STEEL)
      m.box(cx,height-.002,z,width,.032,j?.046:.13,metal,STEEL)
    }
    m.horizontal((cycleStrip.a+cycleStrip.b)/2,cycleStrip.top,(start+grid[5])/2,cycleStrip.b-cycleStrip.a,grid[5]-start,0xaaa195,74)
    for(const x of [x0,-65.924,-63.91,x1])m.box(x,height-.074,mid,.058,.097,end-start+.312,anodized,STEEL)
    for(const z of [end,34.346])m.box(cx,height-.136,z,width,.282,.128,iron,STEEL)
    for(const x of [x0,x1])m.box(x,height-.132,32.596,.085,.291,3.713,iron,STEEL)
  })
}
export function entryCourt(phy:Physics,gfx:Graphics,m?:Batch,roof?:Batch){
  if(!m){
    const optics=phy.plan.layouts.find(l=>l.b.ref==='PHY'&&eastSection(l.b))
    if(optics)for(const p of bridgePiers){
      const [x,z]=earthWorld(...p)
      phy.outdoor.box(x,z,.51,.51,optics.yaw,2.762,6.91,true)
    }
    if(optics)canopySolids(phy)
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
        letters(m,mounted('E6').name.toUpperCase(),0,1.347,.091,2.232,.187,.022,0x202326)
      })
    })
  }
  const [ox,oz]=l.origin,a=l.yaw,at=(x:number,z:number)=>local(ox,oz,a,x,z)
  const base=l.b.base-.016
  cycleShelter(phy,base,m,roof)
  if(m)serviceWalk(phy,m)
  const lights=[-2.37,5.82,11.332,19.322]
  const lamps=-51.74
  if(!m&&gfx.air){
    for(const z of lights){
      const [x0,z0]=at(lamps,z)
      gfx.air.add(x0,base+3.6,z0,9.189,1.013,true)
    }
    for(let i=1;i<=5;i+=2)for(const x of cycleCourt.posts){
      const [u,v]=engWorld(x,cycleCourt.grid[i])
      gfx.air.add(u,base+2.002,v,6.237,1.017,true)
    }
    for(const x of [-68.33,-54.271,-42.255]){
      const [u,v]=engWorld(x,28.455)
      gfx.air.add(u,base+2.816,v,7.214,.667)
    }
  }
  const signX=-47.653,signZ=25.66
  const hydrant:Pt=[-45.997,34.617]
  if(!m){
    const box=(x:number,z:number,w:number,d:number,h:number,camera=true)=>
      phy.outdoor.box(...at(x,z),w,d,a,base-.09,h+.09,camera)
    for(const z of lights)box(lamps,z,.114,.193,4.196)
    box(signX,signZ,.273,1.071,2.66)
    box(-54.94,35.91,15.97,.967,.51,false)
    box(-46.104,36.812,1.981,.614,1.176)
    phy.outdoor.circle(...at(...hydrant),.199,base,.94)
    return
  }
  const cement=0xc7c5bb,grey=0x636968,brown=0x4c4139,concrete=43
  const way=mounted('PSE')
  m.frame(ox,base,oz,a,()=>{
    m.slab([[-70.35,-6],[-45.76,-6],[-45.76,23.65],[-38.604,23.65],[-38.604,37.774],[-70.35,37.774]],0,0xc1bfba,concrete)
    // Narrow linear drain and the contrasting band that leads to the entrance.
    m.horizontal(-54.452,.006,30.634,31.55,.313,0x696a69,STONE)
    for(let i=0;i<34;i++)m.horizontal(-39.187-i*.905,.008,30.634,.869,.247,i%2?0x7d7b75:0x878681,STONE)
    for(const k of [-1,1])m.horizontal(-54.43,.009,30.634+k*.134,31.39,.02,0x3a3734)
    m.horizontal(-58.35,.005,33.65,22.168,.112,0x83817e,STONE)
    m.horizontal(-70.18,.003,15.71,.27,43.321,0x989897,STONE)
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
        gfx.poster.sign(m,way.code!,-.193,2.256,.124,.561,.335,0,0x1f2225,0xe7b71f)
        gfx.poster.sign(m,way.short,0,1.924,.124,.905,.127,0,0x1f2225,0xffffff)
        for(const [j,t] of [mounted('E5').short,'RoboHub','IDEAs Clinic'].entries())
          gfx.poster.sign(m,t,0,1.564-.143*j,.124,.861,.103,0,0x1f2225,0xe4e5df)
      })
    })
  })
}

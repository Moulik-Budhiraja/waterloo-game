import type {Skin} from './park-club-kit.ts'
import {Batch,BRICK,GLASS,ROOF,SLATS,STEEL,STONE} from './mesh.ts'
import {segments,type Ring} from './geo.ts'
import {band,cap,doors,elevation,flat,ribbon} from './west-facade.ts'
import {cream,half,iron,trim} from './west-shell.ts'
import {uBase,uRise,uDown,uChapel,uDoors,uWest,uEast,uGreen,uNorth,uOrigin,uYaw,uLocal,uRoof,
  graduatePath,graduateOrigin,graduateYaw} from './west-united-plan.ts'

const brown=0x855741,walnut=0x694536,cocoa=0x694e46,burgundy=0x772641,stucco=0xe1dfd6,
  gravel=0x766f62,slate=0x49515a,shale=0x565758,chartreuse=0xb7c963
const atCreek=uBase-uDown,uUpper=uBase+uRise
const dorm=(solid:boolean)=>ribbon({colour:brown,sill:.822,head:2.394,pitch:3.654,jamb:1.527,frame:0xdbdbd6,solid})
const glassDoor=ribbon({colour:trim,kind:STEEL,sill:.206,head:3.303,pitch:2.942,jamb:.133,panes:2,offset:2.175})
const library=ribbon({colour:brown,sill:1.617,head:3.196,pitch:3.652,jamb:1.656,frame:cream})
const greens=[0xbcbdb7,slate,0x879697,0xa5a7aa,slate,slate,0x9c9990,0xc3c4ba]
type Row=Parameters<typeof cap>[0]

// Staggered grey and lime cladding on the two long faces. Interleaving
// the window and spandrel bands leaves the north end as one glass wall.
function panels(s:Row,level:number,y:number,h:number,active:boolean){
  const {m,edge,near}=s
  const n=active?8:Math.max(1,Math.round(edge.length/3.6))
  const pitch=edge.length/n
  for(let j=0;j<n;j++){
    const u=(j-(n-1)*.5)*pitch,k=(j+level*3)%8
    const accent=(k===6&&level%2===1||j===2&&level===2||j===5&&level===4)
    const c=accent?chartreuse:greens[k]
    const w=active?Math.min(pitch*.478,1.815):0
    const step=pitch-w,left=(j+level)%2?1:-1
    const g=u-step*.5*left
    flat(m,u,pitch,y,y+.97,c,SLATS)
    flat(m,u,pitch,y+h-.683,y+h,w?0xd8d9d3:c,STEEL)
    flat(m,u+w*.5*left,step,y+.97,y+h-.683,greens[(k+3)%8],SLATS)
    if(!active)continue
    m.face(g,y+h*.5+.144,.048,w,h-1.637,level%2===0?0x475965:slate,GLASS)
    if(!near)continue
    m.face(g,y+1.352,.061,w,.048,trim,STEEL)
    for(const k of [-1,1])m.face(g+w*.482*k,y+h*.5+.144,.06,.049,h-1.647,trim,STEEL)
    m.box(g,y+.97,.117,w+.049,.062,.117,trim,STEEL)
    m.face(u,y+h-.016,.125,pitch,.028,0x777977)
    m.face(u-pitch*.5,y+h*.5,.126,.021,h,0x767c7d)
  }
}

function green(s:Row,i:number){
  const long=i===90||i===94
  const lower=ribbon({colour:walnut,solid:false,sill:.89,head:2.564,pitch:3.863,jamb:1.898,panes:2})
  const high=ribbon({colour:0xc9c9bf,kind:SLATS,sill:.309,head:3.318,pitch:2.811,jamb:.237,panes:2,offset:2.216,solid:true})
  band(s,-1.1,atCreek,brown)
  band(s,atCreek,uBase,walnut,BRICK,long||i===95?lower:undefined)
  if(long){
    band(s,uBase,uUpper,stucco,SLATS,high)
    const h=(uRoof.green-uUpper)/6
    for(let j=0;j<6;j++)panels(s,j,uUpper+j*h,h,true)
  }else{
    const n=i===91||i===93||i===95
    for(let j=0;j<7;j++){
      const h=(uRoof.green-uBase)/7
      band(s,uBase+h*j,uBase+h*(j+1),cocoa,BRICK,n?ribbon({colour:cocoa,sill:.174,head:h-.193,
        pitch:10,jamb:Math.max(.61,s.edge.length-2.1),frame:trim,solid:true,panes:2,offset:.951}):undefined)
    }
  }
  cap(s,uRoof.green,trim)
}

function chapel(s:Row,i:number){
  const {m,glass,edge}=s,w=edge.length
  flat(m,0,w,.832,uBase,brown)
  flat(m,0,w,uBase,uBase+.966,brown)
  flat(m,0,w,9.081,uRoof.chapel,0xaaa798,STONE)
  m.box(0,uBase+.984,.063,w+.12,.126,.37,0x9a9183,STONE)
  if(i%3===2){
    flat(m,0,w,uBase+.965,9.082,stucco,STONE)
    m.box(0,7.924,.081,w-.13,2.291,.264,stucco,STONE)
  }else{
    glass.face(...m.world(0,7.884,.049),w+.031,2.432,0xb6bfbe,0,edge.yaw)
    m.box(-w*.5,7.919,.062,.056,2.409,.133,trim,STEEL)
    m.box(0,8.719,.062,w,.065,.112,trim,STEEL)
  }
  cap(s,uRoof.chapel,trim)
}

function roof(m:Batch,p:Ring,y:number,kind=ROOF){
  m.slab(p,y,gravel,kind)
  for(const [a,b,w,angle] of segments(p,true))m.box((a[0]+b[0])*.5,y+.044,(a[1]+b[1])*.5,w+.097,.127,.21,trim,STEEL,angle)
}

function roofs(m:Batch,near:boolean){
  roof(m,uWest,uRoof.west)
  roof(m,uEast,uRoof.east)
  roof(m,uGreen,uRoof.green)
  roof(m,uNorth,uRoof.lecture)
  roof(m,uChapel,uRoof.chapel)
  const core:Ring=[[1.032,-14.39],[-8.481,-14.39],[-8.481,-11.837],[-10.739,-11.837],
    [-10.739,21.894],[-2.02,21.894],[-2.02,25.479],[11.228,25.479],[11.228,19.824],
    [24.989,19.824],[24.989,6.959],[17.476,6.959],[17.476,-.949],[1.032,-.949]]
  roof(m,core,uRoof.main)
  m.box(-12.964,10.067,10.316,4.521,.332,4.704,0x75665e,ROOF)
  m.box(-10.739,11.884,10.316,.236,3.424,4.791,brown,BRICK)
  m.box(-4.562,15.761,-14.386,7.889,4.562,.218,brown,BRICK)
  m.box(-5.372,13.021,21.894,10.78,1.063,.221,brown,BRICK)
  m.box(.043,19.719,28.492,.218,14.432,6.471,cocoa,BRICK)
  m.box(5.638,20.166,25.479,11.324,13.557,.242,cocoa,BRICK)
  m.box(22.134,13.796,10.486,.19,.681,7.064,brown,BRICK)
  m.box(20.016,11.889,19.826,8.812,3.371,.214,brown,BRICK)
  m.post(20.024,uRoof.chapel,22.246,.422,4.877,0x85817a,32,1.029,STEEL)
  m.post(20.024,10.761,22.246,.327,.912,0x747170,18)
  m.post(20.024,11.088,22.246,.083,.962,trim,18)
  m.post(20.024,11.161,22.246,.392,.736,0xb2c7c7,16,.388,GLASS)
  m.box(6.932,14.542,6.319,20.976,1.854,14.593,0xb8b6aa,STEEL)
  m.box(6.932,15.438,6.319,21.179,.111,14.737,gravel,ROOF)
  m.box(5.351,16.407,5.909,7.923,1.946,7.353,0x999c98,SLATS)
  m.box(5.351,17.416,5.909,8.138,.123,7.51,gravel,ROOF)
  m.box(7.056,28.318,30.029,3.434,2.789,5.073,0x81847f,SLATS)
  m.box(7.056,29.717,30.029,3.546,.151,5.265,gravel,ROOF)
  if(!near)return
  for(const [u,v,w,d] of [[25.161,9.904,1.44,8.564],[28.591,5.213,8.179,1.152],[32.112,4.218,1.079,12.289],
    [33.535,10.339,3.898,1.321],[36.519,-1.614,1.707,6.128]]){
    m.box(u,14.687,v,w,1.111,d,0xbeb9ac,STEEL)
  }
  for(const p of [[25.101,9.848],[29.089,-3.227],[36.595,8.244]]){
    m.box(p[0],14.936,p[1],2.435,1.181,2.293,0x9b9a91,SLATS)
    m.post(p[0],15.522,p[1],.072,.712,shale,14)
  }
  for(const x of [8.321,10.512])for(let j=0;j<4;j++){
    const z=27.984+j*1.841
    m.box(x,27.172,z,1.565,.598,1.544,0xa7a8a2,SLATS)
    m.post(x,27.464,z,.041,.589,slate,12)
  }
}

export const unitedSkin:Skin=(m,glass,l,gfx,near)=>{
  const visited=dorm(false),closed=dorm(true)
  for(const [i,e] of l.edges.entries()){
    elevation(m,glass,l,e,near,s=>{
      if(i>=89&&i<=96)green(s,i)
      else if(i>=1&&i<=32)chapel(s,i)
      else if(i>=52&&i<=72){
        band(s,3.641,uUpper,brown)
        const wing=e.length>12,stair=i===55||i===69
        for(let j=0;j<3;j++){
          const h=(uRoof.west-uUpper)/3
          band(s,uUpper+h*j,uUpper+h*(j+1),brown,BRICK,wing?closed:stair?ribbon({
            colour:brown,sill:.252,head:h-.213,pitch:7,jamb:3.274,solid:j>0}):undefined)
        }
        cap(s,uRoof.west,trim)
      }else if(i>=80&&i<=88){
        band(s,.791,atCreek,brown)
        band(s,atCreek,uBase,brown,BRICK,i===86?visited:undefined)
        for(let j=0;j<2;j++){
          const h=(uRoof.east-uBase)/2
          band(s,uBase+h*j,uBase+h*(j+1),brown,BRICK,e.length>5?j?closed:visited:undefined)
        }
        cap(s,uRoof.east)
      }else{
        const hall=i===47||i===48,short=i>=76&&i<=78,lecture=i>=35&&i<=45
        const top=short?10.233:lecture?uRoof.lecture:uRoof.main
        const h=i>=49&&i<=75?3.843:atCreek
        const glazed=i===0||i===35||i===97
        band(s,-.522,h,brown)
        band(s,h,uBase,brown,BRICK,i===79?library:undefined)
        if(short)band(s,uBase,top,brown,BRICK,i===77?glassDoor:undefined)
        else{
          band(s,uBase,uUpper,brown,BRICK,glazed?glassDoor:i===79||i===75||i===49?library:undefined)
          band(s,uUpper,top,brown,BRICK,hall?library:glazed?glassDoor:i===75||i===49?visited:undefined)
        }
        cap(s,top,trim)
      }
      if(s.d){
        const d=e.link||e.door!
        const [u,v]=uLocal(d.x,d.z)
        const title=uDoors.find(q=>Math.hypot(q[0]-u,q[1]-v)<1)?.[4]||'United College'
        doors(s,gfx,title,i===35?walnut:burgundy)
        if(i===35||i===0||i===54||i===70){
          m.box(s.d.x,s.d.y+3.574,1.386,s.d.w+1.081,.224,3.011,stucco,STONE)
          m.box(s.d.x,s.d.y+3.652,1.397,s.d.w+1.245,.087,3.166,trim,STEEL)
        }
      }
    })
  }
  m.frame(uOrigin[0],0,uOrigin[1],uYaw,()=>{
    roofs(m,near)
    m.box(28.545,13.112,19.463,7.123,1.936,.214,brown,BRICK)
    gfx.poster.sign(m,'UNITED COLLEGE',28.545,13.204,19.583,5.519,.591,0,walnut,cream)
    gfx.poster.sign(m,'AT THE UNIVERSITY OF WATERLOO',28.545,12.672,19.583,4.891,.235,0,walnut,cream)
  })
}

// The graduate apartment building narrows at the entry facing the college.
// The upper floors span the change in grade between the lot and creek.
export const graduateSkin:Skin=(m,glass,l,gfx,near)=>{
  const top=uRoof.apartments
  for(const [i,e] of l.edges.entries())elevation(m,glass,l,e,near,s=>{
    const h=(top-5.596)/4
    band(s,.511,1.962,cocoa)
    band(s,1.962,5.596,cocoa,BRICK,e.length>12?dorm(true):undefined)
    for(let j=0;j<4;j++){
      const end=i===1||i===7
      const windows=ribbon({colour:end?stucco:brown,kind:end?STONE:BRICK,solid:true,
        sill:.847,head:end?1.893:2.561,pitch:end?15:3.448,jamb:end?9.138:1.172,
        frame:trim,offset:.526,panes:end?1:2})
      band(s,5.596+j*h,5.596+(j+1)*h,end?stucco:brown,end?STONE:BRICK,end||e.length>5.96?windows:undefined)
    }
    cap(s,top,trim)
  })
  m.frame(graduateOrigin[0],0,graduateOrigin[1],graduateYaw,()=>{
    roof(m,graduatePath,top)
    m.box(-35.991,12.229,4.571,1.294,14.137,2.831,walnut,BRICK)
    m.box(-36.765,8.636,2.817,3.058,.491,8.654,stucco,STONE)
    m.box(-38.109,6.914,6.991,.319,3.329,.406,trim,STONE)
    m.box(-36.391,6.877,2.288,.193,3.045,3.477,iron)
    for(const x of [-1.743,-.626,.626,1.743])m.face(-36.502,6.913,2.288+x,.984,2.817,slate,GLASS,-half)
    gfx.poster.sign(m,'Graduate Apartments',-38.312,8.642,2.802,4.278,.307,-half,walnut,cream)
    m.box(-29.182,19.134,2.136,7.124,1.11,5.124,shale,SLATS)
    for(let j=-3;j<=3;j++)m.box(21.434+j*2.584,18.987,.152,1.611,.694,1.943,trim,STEEL)
    if(!near)return
    for(const s of [-1,1]){
      m.box(8.541,19.761,s*5.482,14.388,.054,.081,iron,STEEL)
      for(let j=0;j<=16;j++)m.box(1.378+j*.896,19.209,s*5.482,.05,1.151,.054,iron,STEEL)
    }
  })
}

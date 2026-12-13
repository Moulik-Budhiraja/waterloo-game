import type {Graphics} from './graphics.ts'
import type {Skin} from './park-club-kit.ts'
import {Batch,BRICK,GLASS,LIGHT,ROOF,SLATS,STEEL,STONE} from './mesh.ts'
import {segments,type Ring} from './geo.ts'
import {band,cap,doors,elevation,flat,ribbon} from './west-facade.ts'
import {cream,half,iron,trim,pi} from './west-shell.ts'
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
  flat(m,0,edge.length,y,y+h,shale,SLATS)
  for(let j=0;j<n;j++){
    const u=(j-(n-1)*.5)*pitch,k=(j+level*3)%8
    const accent=(k===6&&level%2===1||j===2&&level===2||j===5&&level===4)
    const c=accent?chartreuse:greens[k]
    const w=active?Math.min(pitch*.478,1.815):0
    const step=pitch-w,left=(j+level)%2?1:-1
    const g=u-step*.5*left
    m.face(u,y+.485,.12,pitch,.97,c,SLATS)
    m.face(u,y+h-.342,.12,pitch,.684,w?0xd8d9d3:c,STEEL)
    m.face(u+w*.5*left,y+h*.5+.144,.12,step,h-1.653,greens[(k+3)%8],SLATS)
    if(!active)continue
    m.face(g,y+h*.5+.144,.12,w,h-1.653,level%2===0?0x475965:slate,GLASS)
    if(!near)continue
    m.face(g,y+1.352,.127,w,.048,trim,STEEL)
    for(const k of [-1,1])m.face(g+w*.482*k,y+h*.5+.144,.127,.049,h-1.647,trim,STEEL)
    m.box(g,y+.97,.117,w+.049,.062,.117,trim,STEEL)
    m.face(u,y+h-.016,.125,pitch,.028,0x777977)
    m.face(u-pitch*.5,y+h*.5,.126,.021,h,0x767c7d)
  }
}

function green(s:Row,i:number){
  const long=i===90||i===94
  const lower=ribbon({colour:walnut,solid:false,sill:.89,head:2.564,pitch:3.863,jamb:1.898,panes:2})
  const high=ribbon({colour:0xc9c9bf,kind:SLATS,sill:.094,head:3.318,pitch:2.811,jamb:.237,panes:2,offset:2.216})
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
  cap(s,uRoof.chapel,stucco,.059)
  if(!s.near)return
  m.box(0,9.116,.149,w+.089,.102,.143,stucco,STONE)
  m.box(0,10.257,.149,w+.089,.095,.143,stucco,STONE)
  if(i%4===2){
    m.box(0,9.693,.151,.147,1.123,.138,stucco,STONE)
    m.box(0,9.824,.151,.659,.158,.138,stucco,STONE)
  }else if(i%2===0)m.box(0,9.687,.142,.077,1.127,.118,stucco,STONE)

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
  for(let i=0;i<32;i++)m.frame(20.024,10.631,22.246,i*pi/16,()=>{
    m.box(0,.785,1.011,.116,1.571,.187,0xdadbd4,STEEL)
  })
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

// Nested U-shaped blades on the courtyard and entry signs.
function crest(m:Batch,x:number,y:number,z:number,scale:number){
  m.frame(x,y,z,0,()=>{
    for(const k of [.178,.319,.459]){
      for(const sign of [-1,1]){
        const h=k+.063
        m.box(sign*k*scale,(h*.5-.043)*scale,0,.071*scale,h*scale,.064*scale,0x007fa6,STEEL)
      }
      for(let j=0;j<9;j++){
        const a=j*pi/9,b=a+pi/9
        m.tube([k*scale*Math.cos(a),(-.059-k*Math.sin(a))*scale,0],
          [k*scale*Math.cos(b),(-.059-k*Math.sin(b))*scale,0],.038*scale,.038*scale,0x008eb8,5,STEEL,false)
      }
    }
  })
}
function innerLobby(s:Row,gfx:Graphics){
  if(!s.d)return
  const {m,d,edge,glass}=s,L=edge.length/2
  const top=12.685,transom=d.y+2.742,w=d.w*.5
  for(const k of [-1,1])glass.face(...m.world(k*(L+w)*.5,(top+uBase)*.5,.027),L-w+.017,top-uBase,0xb4c6ce,0,edge.yaw)
  glass.face(...m.world(d.x,(top+transom)*.5,.027),d.w+.014,top-transom,0xb4c6ce,0,edge.yaw)
  // Keep the glass clear over the door too.
  for(const v of [-L,-L+.961,-L+1.721,-w,0,w,L-1.721,L-.961,L]){
    const y=Math.abs(v)<.213?transom:uBase
    m.box(v,(top+y)*.5,.037,.056,top-y,.145,0xd5d8d5,STEEL)
  }
  for(const y of [transom,transom+1.64,transom+3.344])m.box(0,y,.037,edge.length,.069,.168,0xd5d8d5,STEEL)
  m.box(0,13.389,.676,edge.length,1.408,1.822,stucco,STEEL)
  for(const side of [-1,1])m.box(side*(L+.172),9.851,.728,.424,8.718,1.921,walnut,BRICK)
  gfx.poster.sign(m,'105',1.527,8.803,.155,.633,.299,0,slate,cream)
  gfx.poster.sign(m,'UNITED COLLEGE',.509,13.398,1.596,4.783,.465,0,stucco,0x30333a)
  crest(m,-2.464,13.389,1.658,.938)
  for(const x of [-2.836,-1.421,0,1.421,2.836]){
    m.post(x,12.647,.935,.052,.096,0xffefda,12,.096,LIGHT)
    m.face(x+.713,13.385,1.593,.016,1.382,0x838b8f)
  }
}
function mainEntry(s:Row,gfx:Graphics){
  const {m,d}=s
  if(!d)return
  m.frame(d.x,uUpper,0,0,()=>{
    m.box(0,3.439,1.75,4.957,.982,3.859,stucco,STEEL)
    m.box(0,3.964,1.745,5.046,.085,3.911,slate,STEEL)
    m.box(-2.942,2.476,3.254,1.255,4.961,1.124,walnut,BRICK)
    m.box(-2.942,4.981,3.254,1.294,.084,1.155,trim,STONE)
    gfx.poster.sign(m,'MAIN  ENTRANCE',.864,3.376,3.689,2.596,.219,0,stucco,0x33353b)
    gfx.poster.sign(m,'UNITED',-2.94,3.848,3.825,.976,.242,0,walnut,cream)
    gfx.poster.sign(m,'COLLEGE',-2.94,3.598,3.825,.984,.231,0,walnut,cream)
    crest(m,-2.937,4.365,3.866,.431)
    for(const v of [1.312,2.861])m.post(.594,2.911,v,.051,.162,0xffecca,12,.162,LIGHT)
    for(const k of [-1,1]){
      m.box(k*1.468,1.472,.125,.094,2.948,.213,trim,STEEL)
      m.box(k*2.236,1.472,1.833,.115,2.948,.112,trim,STEEL)
      m.box(k*2.236,1.472,3.413,.115,2.948,.112,trim,STEEL)
      m.box(k*2.236,.913,1.865,.116,.066,3.279,trim,STEEL)
      for(const x of [k*2.236]){
        const p=m.world(x,1.481,1.838)
        s.glass.face(...p,3.188,2.923,0xb6c3c4,0,s.edge.yaw+k*half)
      }
    }
  })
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
          band(s,uUpper+h*j,uUpper+h*(j+1),brown,BRICK,wing?closed:undefined)
        }
        if(stair){
          gfx.poster.sign(m,'190',-1.832,17.341,.142,1.171,.507,0,brown,cream)
          crest(m,0,16.252,.197,1.18)
          gfx.poster.sign(m,'UNITED',0,15.072,.138,3.134,.619,0,brown,cream)
          gfx.poster.sign(m,'COLLEGE',0,14.396,.138,3.135,.553,0,brown,cream)
          m.box(0,13.19,.247,2.627,.081,.354,iron,STEEL)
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
        if(i===35)innerLobby(s,gfx)
        else if(short)band(s,uBase,top,brown,BRICK,i===77?glassDoor:undefined)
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
        doors(s,gfx,title,burgundy,i!==35&&i!==75)
        if(i===75)mainEntry(s,gfx)
        if(i===0||i===54||i===70){
          m.box(s.d.x,s.d.y+3.574,1.386,s.d.w+1.081,.224,3.011,stucco,STONE)
          m.box(s.d.x,s.d.y+3.652,1.397,s.d.w+1.245,.087,3.166,trim,STEEL)
        }
      }
    })
  }
  m.frame(uOrigin[0],0,uOrigin[1],uYaw,()=>{
    roofs(m,near)
  })
}

// The graduate apartment building narrows at the entry facing the college.
// The upper floors span the change in grade between the lot and creek.
export const graduateSkin:Skin=(m,glass,l,gfx,near)=>{
  const top=uRoof.apartments
  for(const [i,e] of l.edges.entries())elevation(m,glass,l,e,near,s=>{
    const base=1.962,h=(top-base)/6
    band(s,.511,base,cocoa)
    const main=i===2||i===4||i===6||i===8,stair=i===1||i===7
    for(let j=0;j<6;j++){
      const y=base+j*h
      if(!main&&!stair){
        flat(m,0,e.length,y,y+h,i===9||i===0?cocoa:stucco,i===9||i===0?BRICK:STONE)
        continue
      }
      const n=stair?2:Math.max(1,Math.round(e.length/3.336)),w=e.length/n
      for(let k=0;k<n;k++){
        const u=w*(k-(n-1)*.5)
        const along=e.a[0]-graduateOrigin[0]+e.length*(k+.5)/n*(i===8?-1:1)
        const dark=main&&(along< -26.431&&j<3||along>3.851&&along<17.612&&j<5||along>7&&along<14.526||along>22.19&&along<29.492&&j<3)
        const c=dark?0x5c4237:stucco
        const win=ribbon({colour:c,kind:dark?BRICK:STONE,sill:.764,head:2.148,pitch:8,
          jamb:w-(stair?1.212:1.891),frame:trim,panes:1,solid:true,offset:.417})
        win(s,u,w,y,y+h)
        if(main&&near&&k%2===0){
          m.face(u+w*.41,y+1.451,.124,.438,1.165,dark?0x786866:0xbcb8ac,SLATS)
          m.face(u+w*.41,y+.808,.142,.521,.042,trim,STEEL)
        }
      }
    }
    cap(s,top,trim)
  })
  m.frame(graduateOrigin[0],0,graduateOrigin[1],graduateYaw,()=>{
    roof(m,graduatePath,top)
    m.box(-35.991,10.744,5.448,1.294,17.388,2.352,walnut,BRICK)
    m.box(-37.237,10.758,2.815,3.389,.548,8.539,stucco,STONE)
    m.box(-38.71,8.968,6.928,.322,3.114,.347,trim,STONE)
    m.box(-36.391,8.973,2.056,.193,3.059,4.752,iron)
    for(const k of [-1.673,-.553,.553,1.673])m.face(-36.502,8.974,2.08+k,1.026,2.817,slate,GLASS,-half)
    for(const k of [-1,1])m.box(-36.537,8.584,2.079+k*.151,.061,.609,.036,trim,STEEL)
    gfx.poster.sign(m,'Graduate Apartments',-38.943,10.771,2.901,4.278,.291,-half,stucco,iron)
    gfx.poster.sign(m,'196',-36.648,17.275,5.456,1.623,.736,-half,walnut,cream)
    m.box(-29.182,19.134,2.136,7.124,1.11,5.124,shale,SLATS)
    for(let j=-3;j<=3;j++)m.box(21.434+j*2.584,18.987,.152,1.611,.694,1.943,trim,STEEL)
    if(!near)return
    for(const s of [-1,1]){
      m.box(8.541,19.761,s*5.482,14.388,.054,.081,iron,STEEL)
      for(let j=0;j<=16;j++)m.box(1.378+j*.896,19.209,s*5.482,.05,1.151,.054,iron,STEEL)
    }
  })
}

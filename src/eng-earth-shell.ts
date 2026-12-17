import {eastCorner,plantRecess} from './eng-earth-corner.ts'
import {Batch,BRICK,GLASS,LIGHT,PLASTER,ROOF,SLATS,STEEL,STONE,tint} from './mesh.ts'
import {distSq,local,random,type Pt,type Ring} from './geo.ts'
import {edgeFrame,type Edge,type Layout,type Plan} from './layout.ts'
import {aperture} from './aperture.ts'
import {openings} from './joints.ts'
import {facadeOpenings} from './eng-windows.ts'
import {courtPiers,earthOrigin,eastFloors,eastLevel,eastOutline,museum} from './eng-east-plan.ts'
import {dcYaw} from './davis-plan.ts'
import {universityGlass} from './eng-court.ts'
import {half,pi} from './furniture.ts'

const brick=0xc2a485,cream=0xd3bd99,pale=0xd5d6d4,metal=0x999f9f
const smoke=0x565b5b,glass=0x42797d,blue=0x72a89b
const roof=26.755,rim=27.119
type Band=[number,number,number?]

// Tall window beside the Domtar north doors. The three dividers were solved
// from the museum's 2021 tour, at 2.12, 3.25 and 4.39 m above the landing.
// Measurements: tools/world/findings/fix-sector-0_-1-model-1.
export const lobbyWindow={z:57.132,left:21.977,right:26.945,sill:2.081,head:7.874,
  bars:[4.209,5.339,6.479],face:.062,inner:57.25,outer:57.06}
// Painted underside of the overhang, level with the foyer ceiling.
export const lobbySoffit={left:-26.945,right:-16.5,back:54.685,front:57.12,y:7.944,
  lights:[[-24.5,56.15],[-18.95,56.15]],light:.65}

// Projected into the north elevation using the upper and lower corners
// of the overhang. Heights are in the same reference frame as the laser
// return strips and the floors, so no scaling is needed at the entry.
function domtar(m:Batch,g:Batch,l:Layout,near:boolean){
  const rnd=random(1801),start=m.indices.length,front=g.indices.length
  const panel=(x:number,a:number,w:number,b:number,color:number,style=BRICK)=>{
    if(w<.012||b-a<.01)return
    m.face(x,(a+b)*.5,.046,w+.009,b-a+.006,color,style)
    if(near)m.face(x,(a+b)*.5,-.113,w+.009,b-a+.005,style===BRICK?cream:pale,style,pi)
  }
  const elevation=(z:number,u:number,v:number,bottom:number,top:number,rows:Band[]=[],pitch=1.518,clear=false,bars?:number[])=>{
    m.frame(0,0,z,pi,()=>{
      const w=v-u,x=(u+v)*.5
      // The lobby frame is deeper and stands mostly inside the glass.
      const {inner,outer,face}=lobbyWindow
      const depth=bars?inner-outer:.11,middle=bars?z-(inner+outer)/2:.013
      let last=bottom
      for(const [a,b,pieces] of rows){
        panel(x,last,w,a,brick)
        const count=pieces??Math.max(1,Math.round(w/pitch)),step=w/count
        for(let i=0;i<count;i++){
          const h=b-a,c=u+step*(i+.5),color=rnd()<.268?0x3c645d:rnd()<.458?0x488c81:blue
          if(clear&&near)g.face(...m.world(c,(a+b)*.5,-.012),step+.003,h,0x9eb7b8,universityGlass,l.yaw+pi)
          else m.face(c,(a+b)*.5,-.028,step+.002,h+.005,tint(color,.79+rnd()*.486),GLASS,0,[0,.1,step,h+.1])
          if(near)m.box(c-step*.5,(a+b)*.5,middle,bars?.056:.048,h+.052,depth,metal,STEEL)
        }
        if(near){
          m.box(v,(a+b)*.5,bars?middle:.019,.061,b-a+.053,bars?depth:.131,metal,STEEL)
          for(const y of [a,b])m.box(x,y,bars?middle:.019,w+.033,.055,bars?depth-.002:.158,metal,STEEL)
          if(bars)for(const y of bars)m.box(x,y,middle+.001,w,face,depth-.004,metal,STEEL)
          else if(b-a>2.571)m.box(x,a+(b-a)*.357,.013,w,.036,.117,metal,STEEL)
        }
        last=b
      }
      panel(x,last,w,top,brick)
    })
  }
  // Recessed grade frontage and the offset glazed vestibule.
  elevation(59.25,-.169,1.937,-.153,8.12)
  elevation(59.25,1.937,10.743,-.153,8.12,[[2.607,3.876,6],[6.231,7.443,6]])
  elevation(59.25,10.743,12.267,-.153,8.12)
  elevation(59.25,12.267,16.657,-.153,8.12,[[2.607,3.776,3],[6.095,7.363,3]])
  elevation(59.25,16.657,18.373,-.153,8.12,[[6.095,7.363,2]])
  elevation(55.7,18.373,21.977,1.252,8.11,[[2.082,5.23,4],[5.387,7.876,2]],1.57,true)
  elevation(lobbyWindow.z,lobbyWindow.left,lobbyWindow.right,1.195,8.11,[[lobbyWindow.sill,lobbyWindow.head,3]],1.52,true,lobbyWindow.bars)
  elevation(54.78,26.945,29.267,-.151,10.439)
  elevation(54.78,29.267,33.145,-.151,10.439,[[2.833,5.021,3],[5.663,8.146,3]])
  elevation(54.78,33.145,37.743,-.151,10.439)
  elevation(54.78,37.743,45.019,-.151,10.439,[[2.927,4.527,5],[6.353,8.188,5]])
  elevation(54.78,45.019,47.86,-.151,10.439)
  // Staggered brick planes trace a continuous zigzag through the glazing.
  const high:Band[]=[[14.016,16.923,22],[17.343,20.155,22]]
  elevation(55.77,-.169,2.191,8.052,14.022,[[10.352,12.157,2]])
  elevation(55.77,2.191,4.789,8.052,14.022)
  elevation(55.77,4.789,16.51,8.052,14.022,[[10.352,12.157,8]])
  elevation(55.77,16.51,29.29,8.052,14.022,[[10.352,12.157,9]])
  elevation(54.79,16.51,18.05,8.052,14.031,[[10.444,12.322,1]])
  elevation(54.79,18.05,22.39,8.052,14.031)
  elevation(54.79,22.39,26.917,8.052,14.031,[[10.444,12.322,3]])
  elevation(54.79,26.917,29.29,8.052,14.031)
  elevation(55.77,-.169,33.106,14.016,20.188,high)
  elevation(55.77,29.29,33.106,10.426,14.022,[[10.418,13.471,3]])
  elevation(55.77,33.106,35.641,10.426,18.248)
  elevation(55.77,35.641,44.855,10.426,18.248,[[10.422,13.219,6],[13.642,16.263,6]])
  elevation(55.77,44.855,46.684,10.426,18.248)
  elevation(55.77,46.684,48.169,10.426,18.248,[[10.43,12.192,1]])
  elevation(55.77,48.169,51.83,8.032,18.248)
  elevation(55.77,33.106,37.948,18.248,22.251)
  elevation(55.77,37.948,47.921,18.248,22.251,[[18.418,20.096,7]])
  elevation(55.77,47.921,51.83,18.248,22.251)
  m.frame(0,0,55.77,pi,()=>{
    const silver=(u:number,v:number,a:number,b:number)=>panel((u+v)*.5,a,v-u,b,pale,STEEL)
    silver(-.169,33.106,16.896,17.378)
    silver(-.493,33.106,20.135,22.273)
    silver(-.493,51.83,22.242,23.799)
    silver(-.493,7.655,23.754,rim)
    silver(9.565,16.277,23.775,rim)
    silver(45.426,51.83,23.775,rim)
    silver(47.921,51.83,18.418,20.096)
    for(const [u,v,count] of [[7.655,9.565,1],[16.277,45.426,20]]){
      const x=(u+v)*.5,w=v-u
      m.face(x,25.428,.051,w,3.313,smoke,SLATS)
      if(near){
        for(let i=0;i<=count;i++)m.box(u+w*i/count,25.43,.103,.041,3.306,.094,metal,STEEL)
        for(let i=0;i<13;i++)m.box(x,23.902+i*.254,.119,w,.061,.125,metal,STEEL)
      }
    }
    for(const x of [4.43,9.764,16.179,22.506,28.891,35.25,41.518,45.65,50.715]){
      const a=x>33.1?22.31:20.192,b=x>16.233&&x<45.48?23.785:rim
      m.box(x,(a+b)*.5,.074,.042,b-a,.07,metal,STEEL)
    }
    m.box(25.814,rim,.082,52.153,.104,.255,metal,STEEL)
  })
  m.box(-35.527,10.413,54.709,25.381,.083,.31,metal,STEEL)
  m.box(-42.941,22.269,55.762,18.899,.077,.29,metal,STEEL)
  m.box(-22.701,14.059,54.738,13.399,.091,.315,metal,STEEL)
  m.box(-9.118,8.052,57.523,18.501,.121,3.55,0x938974,STONE)
  m.box(-49.793,8.042,60.597,4.095,.123,9.772,0x968b76,STONE)
  m.box(-22.563,8.05,56.014,13.378,.169,2.668,0x938d80,STONE)
  {const {left,right,back,front,y,lights,light}=lobbySoffit
    m.box((left+right)/2,y+.01,(back+front)/2,right-left,.02,front-back,0xf0efe9,PLASTER,0,1)
    if(near)for(const [u,v] of lights){
      m.box(u,y-.002,v,light+.04,.008,light+.04,0xd9dad6,PLASTER,0,1)
      m.box(u,y-.005,v,light,.006,light,0xccd6da,LIGHT)
    }}
  // The silver entrance canopy projects beyond the concrete return.
  m.box(-19.756,5.262,54.195,4.794,.187,3.728,metal,STEEL)
  m.box(-19.756,5.199,54.165,4.701,.091,3.661,0xa7a79f,STEEL)
  m.box(-19.756,5.309,52.331,4.851,.247,.081,0xbfc1bf,STEEL)
  for(const x of [-21.967,-18.34])m.box(x,3.56,55.696,.184,3.346,.221,pale,STEEL)
  for(const x of [-21.18,-18.384])m.box(x,5.127,53.844,.078,.019,1.361,0xfff8e1,LIGHT)
  for(const x of [-3.646,-7.269,-10.846,-14.516]){
    m.box(x,5.642,59.038,.724,.179,.431,smoke,STEEL)
    if(near)m.box(x,5.538,59.003,.543,.032,.303,0xffefcc,LIGHT)
  }
  // The overhang projects through the north wall. The side faces close
  // the metre-deep step between the two planes of brick and the glass.
  for(const x of [-16.516,-29.204])m.box(x,11.179,55.268,.151,6.159,1.114,brick,BRICK)
  m.box(-16.491,9.209,55.267,.17,2.362,1.109,brick,BRICK)
  m.box(-.013,14.077,55.829,.103,12.142,.214,metal,STEEL)
  m.box(-9.062,8.031,55.79,18.368,.119,.227,brick,BRICK)
  for(const d of openings(l,1))if(d.yaw<-.01||Math.cos(d.yaw)<-.75){
    aperture(m,start,d,.393,2.807)
    aperture(g,front,d,.393,2.807)
  }
}

function side(m:Batch,g:Batch,l:Layout,plan:Plan,n:number,e:Edge,near:boolean){
  const w=e.length,base=museum.base+eastLevel(museum,n),cap=museum.base+eastLevel(museum,n+1)
  const north=Math.cos(e.yaw)<-.999
  if(n>0&&north&&e.z<60)return
  if(n>0&&e.x>-.1&&e.x<.61&&e.length>8&&e.z<90.151&&Math.abs(Math.cos(e.yaw))<.002)return
  const patio=n===3&&Math.abs(e.x+51.83)<.01&&e.length>38
  const back=n===3&&e.z>106.4&&e.x< -52||n===1&&e.z>106.7&&e.x< -53
  const windows=plan.data.assembly?.['EIT-'+n]
  const cuts=openings(l,n)
  if(n===1)for(const j of l.joints||[])if(j.peer.b.ref==='PHY'&&j.to===1)cuts.push(j)
  const gates=cuts.filter(d=>distSq(...local(0,0,-l.yaw,d.x-l.origin[0],d.z-l.origin[1]),e.a,e.b)<.003)
  const bottom=n===1?-.53:base-.219
  const front=topBand(e,n)
  const top=n===0?base+3.006:n===4&&e.x< -42.48&&e.z>107.196?19.278:cap-.209
  const first=m.indices.length,glassStart=g.indices.length
  const color=front?blue:brick
  const vestibule=n<=2&&e.z<59.3&&e.x> -22.111&&e.x< -18.211&&Math.abs(Math.sin(e.yaw))>.94
  const arcade=n===2&&e.z>107.223&&e.x< -43.231&&e.x> -49.948&&(!north||e.z>110)
  const visible=near&&(vestibule||arcade)
  let rows:Pt[]=n<=0||back?[]:facadeOpenings(windows,e,.181,.487)
  if(front||vestibule||arcade)rows=[[0,w]]
  const sill=arcade||vestibule?base+.067:base+(n===1?.97:.859)
  const head=arcade||vestibule?top-.132:base+(front?3.051:2.685)
  const rnd=random(n*777+Math.round(e.x*13+e.z*31))
  m.frame(e.x,0,e.z,e.yaw,()=>{
    const strip=(u:number,v:number,a:number,b:number,c:number,kind=BRICK)=>{
      const x=(u+v-w)*.5
      if(v-u<.008||b-a<.009)return
      m.face(x,(a+b)*.5,.036,v-u+.01,b-a+.004,c,kind)
      if(near)m.face(x,(a+b)*.5,-.065,v-u+.01,b-a+.004,kind===BRICK?cream:pale,kind,pi)
    }
    const band=(u:number,v:number)=>{
      if(v-u<.035)return
      strip(u,v,bottom,sill,front?blue:brick,front?STEEL:BRICK)
      strip(u,v,head,top,front?metal:brick,front?STEEL:BRICK)
      const count=Math.max(1,Math.round((v-u)/1.523)),pitch=(v-u)/count
      for(let j=0;j<count;j++){
        const x=u+(j+.5)*pitch-w*.5
        if(visible)g.face(...m.world(x,(head+sill)*.5,0),pitch,head-sill,0xa9c4c7,universityGlass,e.yaw+l.yaw)
        else m.face(x,(head+sill)*.5,-.013,pitch+.006,head-sill+.006,tint(rnd()<.25?0x37656c:glass,.817+rnd()*.331),GLASS,0,[0,.07,pitch,head-sill+.07])
        if(near)m.box(x-pitch*.5,(head+sill)*.5,.008,.039,head-sill,.126,metal,STEEL)
      }
      if(near){
        m.box(v-w*.5,(head+sill)*.5,0,.071,head-sill,.123,metal,STEEL)
        m.box((u+v-w)*.5,sill,.026,v-u+.067,.057,.224,metal,STEEL)
        m.box((u+v-w)*.5,head,.018,v-u,.043,.113,metal,STEEL)
      }
    }
    const cut=patio?90.315-e.a[1]:w
    let prev=0
    for(const [u,v] of rows){
      if(u>=cut)break
      strip(prev,u,bottom,top,color,front?STEEL:BRICK)
      band(u,Math.min(v,cut))
      prev=v
    }
    strip(prev,cut,bottom,top,color,front?STEEL:BRICK)
    if(patio){
      strip(cut,w,bottom,base+1.116,brick)
      m.box(cut*.5,base+1.119,0,w-cut,.083,.323,metal,STEEL)
    }
    if(near&&n===1&&cut>.107)m.box((cut-w)*.5,base-.163,.024,cut,.364,.18,0x9c998e,STONE)
    if(n===4&&e.x< -42.46&&e.z>107.187)m.box(0,19.277,.015,w,.14,.33,metal,STEEL)
  })
  for(const gate of gates){
    aperture(m,first,gate,.372,2.821)
    aperture(g,glassStart,gate,.372,2.821)
  }
}
function topBand(e:Edge,n:number){
  return n>2&&(e.x> -1.2&&e.z<90.151&&e.length>6||n===4&&e.x< -50.31&&e.z<78)
}

// Services level 6901, its lightwell and the overrun of 6805. The
// laser survey measures three roof planes within the northern recess.
const penthouse:Ring=[
  [-51.73,55.775],[-51.73,67.048],[-49.834,67.048],[-49.834,76.686],
  [-48.319,76.686],[-48.319,81.017],[-38.415,81.017],[-38.415,74.685],
  [-18.532,74.685],[-18.532,95.942],[-24.834,95.942],[-24.834,113.072],
  [-7.061,113.072],[-7.061,108.424],[.64,108.424],[.64,68.538],
  [-9.92,68.538],[-9.92,60.418],[.64,60.418],[.64,55.775]
]
function summit(m:Batch,near:boolean){
  for(const e of edgeFrame(penthouse)){
    if(e.z<56&&e.length>40)continue
    const w=e.length
    m.frame(e.x,0,e.z,e.yaw,()=>{
      m.face(0,24.14,.026,w+.027,5.998,pale,STEEL)
      m.box(0,rim,.031,w+.152,.091,.212,metal,STEEL)
      if(near){
        const n=Math.ceil(w/4.71)
        for(let i=0;i<n;i++)m.box(w*(i/n-.5),24.217,.062,.042,5.821,.063,metal,STEEL)
        if(w>16){
          const east=e.x>.1
          m.face(east?w*.188:-w*.123,24.896,.109,w*(east?.307:.611),3.149,smoke,SLATS)
        }
      }
    })
  }
  m.slab(penthouse,roof,0xb2aca0,ROOF)
  m.slab(museum.outline(5),21.345,0xaaa397,ROOF)
  m.horizontal(-53.763,19.082,116.531,22.727,17.703,0xa49e92,ROOF)
  m.horizontal(-33.658,19.082,110.885,17.623,6.544,0x9c968b,ROOF)
  m.horizontal(-44.522,13.117,85.431,14.461,9.824,0xb0aba1,ROOF)
  m.horizontal(-29.718,13.606,94.268,9.663,26.737,0xa28675,ROOF)
  m.horizontal(-68.319,15.577,108.804,6.918,3.159,0x988f83,ROOF)
  plantRecess(m,near)
  m.box(-34.739,28.541,72.011,6.03,3.504,6.489,pale,STEEL)
  m.box(-34.739,30.293,72.011,6.133,.132,6.612,metal,STEEL)
  m.box(-20.882,27.164,111.304,4.059,.816,3.476,metal,STEEL)
  for(const [x,z,w,d,y] of [[-47.038,118.08,3.364,5.246,19.068]]){
    m.box(x,y+.497,z,w,.997,d,0x898a84,STEEL)
    m.box(x,y+1.016,z,w+.193,.112,d+.172,0xb8b7af,STEEL)
  }
  m.box(-43.845,27.422,64.127,4.123,1.388,1.917,0x969a99,STEEL)
  for(let i=0;i<3;i++)m.post(-42.762-i*1.128,28.1,64.126,.173,.427,smoke,10)
}
function breezeway(m:Batch,near:boolean){
  const stone=0xa99d88
  const wing:Ring=[
    [-71.92,106.977],[-71.92,110.42],[-65.219,110.42],[-65.219,125.372],[-42.5,125.372],
    [-42.5,119.32],[-46.32,119.32],[-46.32,120.18],[-49.92,120.18],[-49.92,110.77],
    [-48.4,110.77],[-48.4,108.227],[-51.83,108.227],[-51.83,107.779],[-61.294,107.779],[-61.294,106.977]
  ]
  m.slab(wing,8.905,stone,STONE,[],true)
  for(const [u,z] of courtPiers){
    m.box(u,6.581,z,.628,5.563,1.487,stone,STONE)
    m.box(u,8.774,z,.713,.333,1.566,0x948b7f,STONE)
  }
  for(const e of edgeFrame(wing)){
    m.box(e.x,9.072,e.z,e.length+.05,.437,.149,brick,BRICK,e.yaw)
  }
  if(near)for(const x of [-61.422,-54.632])for(const z of [110.25,115.987,122.106])
    m.box(x,8.859,z,1.41,.075,.119,0xfff4dc,LIGHT)
}

export function museumSkin(m:Batch,g:Batch,l:Layout,plan:Plan,near:boolean){
  m.frame(earthOrigin[0],0,earthOrigin[1],l.yaw,()=>{
    for(const n of eastFloors(museum))for(const e of edgeFrame(eastOutline(museum,n,l.b)))side(m,g,l,plan,n,e,near)
    eastCorner(m,near)
    domtar(m,g,l,near)
    summit(m,near)
    breezeway(m,near)
  })
}

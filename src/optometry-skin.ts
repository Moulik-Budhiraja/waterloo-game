import {edgeFrame,type Layout} from './layout.ts'
import {openings} from './joints.ts'
import {along,distSq,type Ring} from './geo.ts'
import {marker} from './arts-skin.ts'
import {Batch,BRICK,GLASS,LIGHT,PAINT,ROOF,SLATS,STEEL,STONE,WOOD} from './mesh.ts'
import {ivory} from './furniture.ts'
import type {Graphics} from './graphics.ts'
import {optOrigin,optYaw,optLocal,optPlate,optSection,optGrade,optPiers} from './optometry-plan.ts'

const clay=0x79534a,lintel=0x4b3935,anodized=0xc7c6bc,grey=0x747a78,mullion=0x323b3f
const zinc=0x515858,reflection=0x769497,concrete=0xc4bdae,back=0x344549
type Context={m:Batch,g:Batch,near:boolean,gfx:Graphics}

function wall(ctx:Context,n:number,x:number,z:number,left:number,right:number,h:number){
  const {m,g,near}=ctx,u=(left+right)/2,w=right-left
  if(w<.007)return
  const modern=x>42.71&&z>=-15.154
  const entrance=z>25.971||z>24.301&&x< -7.32
  const louvre=z>51.252||x< -44.46&&z>30.29
  const screen=entrance&&!louvre&&z>31.43&&x>2.76
  const ribbon=n===3||z< -27.83
  const window=entrance&&!screen||modern||(!ribbon&&n<=2&&z>17.62&&x>10.2)
  const glass=window&&(entrance||!modern&&z>18.04)
  const frame=entrance?anodized:modern?mullion:lintel
  const exterior=entrance?0xa39e91:modern?n===2?0xd3d8cf:0x494f4c:clay
  const kind=entrance||modern?STEEL:BRICK
  const strip=(a:number,b:number,k:number,c:number,y0=0,d=.229)=>{
    if(b<=a)return
    if(near)m.box(u,(a+b)/2,y0,w+.025,b-a+.012,d,c,k)
    else m.face(u,(a+b)/2,y0+d*.5,w+.035,b-a+.026,c,k)
  }
  if(n===1)strip(-2.172,.02,STONE,0x8e8b80)
  if(n===4||w<.62||n===3&&z>12.76&&x<5.977){
    strip(0,h,kind,exterior)
    if(n===4)strip(h-.029,h+.292,STEEL,lintel,.03,.312)
    return
  }
  const lo=window?entrance?.086:modern?n===2?1.654:.203:.175:ribbon?.879:.955
  const hi=window?h-(modern?.464:.216):ribbon?h-1.527:h-.729
  strip(0,lo,kind,exterior);strip(hi,h,kind,exterior)
  if(!near){
    strip(lo,hi,GLASS,window?reflection:back,.021,.07)
    return
  }
  if(!glass)strip(lo,hi,GLASS,window?0x577778:back,-.024,.079)
  const count=Math.max(1,Math.round(w/(entrance?1.561:modern?1.324:ribbon?1.417:1.238)))
  const bay=w/count
  for(let j=0;j<=count;j++){
    const a=left+j*bay
    const pier=!window&&!ribbon&&j%3===0
    m.box(a,(hi+lo)/2,.035,pier?.243:.069,hi-lo+.09,pier?.202:.132,pier?clay:frame,pier?BRICK:STEEL)
    if(j===count)continue
    if(glass)g.box(a+bay/2,(lo+hi)/2,.008,bay+.006,hi-lo+.036,.039,entrance?0x9ebabe:0x6e8f91,GLASS)
    if(entrance&&j%2===0)m.box(a,h*.5,.162,.109,h,.194,0xc6c9bf,STEEL)
  }
  if(window){
    m.box(u,hi,.071,w+.118,.078,.231,frame,STEEL)
    m.box(u,lo,.071,w+.118,.09,.226,frame,STEEL)
    if(hi-lo>2.3)m.box(u,hi-.598,.063,w,.068,.155,frame,STEEL)
  }else{
    strip(lo-.092,lo+.023,STEEL,lintel,.101,.14)
    strip(hi-.025,hi+.084,STEEL,lintel,.101,.14)
  }
  if(louvre){
    // The laminated horizontal fins are carried outside the continuous
    // glass wall, so they shade both the classroom and the corridor.
    for(let y=.31;y<h-.091;y+=.421){
      m.box(u,y,.326,w+.051,.048,.433,0xdadbd4,STEEL)
      m.box(u,y+.016,.546,w+.051,.081,.025,0xbbbfb5,STEEL)
    }
    for(let j=0;j<=count;j+=2)m.box(left+j*bay,h*.5,.544,.054,h+.155,.111,anodized,STEEL)
  }
}

function elevations(ctx:Context,l:Layout){
  const {m,g,gfx,near}=ctx
  for(let n=1;n<=4;n++){
    const p=optPlate(n),doors=openings(l,n)
    const y=optGrade+optSection[n-1],h=optSection[n]-optSection[n-1]
    for(const e of edgeFrame(p)){
      const gates=doors.filter(d=>distSq(...optLocal(d.x,d.z),e.a,e.b)<.003)
        .map(d=>({...d,t:along(...optLocal(d.x,d.z),e.a,e.b)*e.length})).sort((a,b)=>a.t-b.t)
      m.frame(e.a[0],y,e.a[1],e.yaw,()=>g.frame(e.a[0],y,e.a[1],e.yaw,()=>{
        let cursor=0
        for(const gate of gates){
          const x=gate.t,w=gate.w,v=gate.height??2.36
          wall(ctx,n,e.x,e.z,cursor,x-w*.5,h)
          m.box(x,(v+h)*.5,0,w+.063,h-v+.04,.227,mullion,STEEL)
          m.box(x,v+.312,.129,w+.042,.367,.024,0x78857f,GLASS)
          m.box(x,v+.532,.172,w+.114,.074,.147,anodized,STEEL)
          if(near){
            marker(m,gfx,'OPT','Optometry',x+w/2+.539,1.707,.236)
            m.box(x,v+.803,.491,w+.886,.146,1.121,anodized,STEEL)
            m.box(x,v+.716,.73,w-.19,.04,.074,0xfff4c5,LIGHT)
            gfx.poster.sign(m,n===2?'SCHOOL OF OPTOMETRY':e.x<24?'EYE OPENER CAFÉ':'OPTOMETRY',x,v+.326,.148,w-.05,.296,0,mullion,ivory)
          }
          cursor=x+w/2
        }
        wall(ctx,n,e.x,e.z,cursor,e.length,h)
      }))
    }
  }
}
const south:Ring=[[-48.899,24.496],[-7.266,24.496],[-7.266,25.787],[25.821,25.787],
  [25.821,32.389],[27.464,32.389],[27.464,52.902],[-44.927,52.902],[-44.927,30.247],[-48.899,30.247]]
const main:Ring=[[-7.226,-22.416],[-6.785,-23.514],[-5.691,-23.966],[41.102,-23.966],[42.189,-23.516],[42.59,-22.501],
  [42.59,24.214],[42.157,25.347],[41.028,25.814],[-5.691,25.814],[-6.751,25.361],[-7.226,24.208]]
function arcadeRoof(m:Batch,near:boolean){
  // In the laser cross section the Lot X link rises continuously
  // towards the west door. Its eastern end merges into the low roof.
  const a=-48.864,b=-23.406,z0=24.503,z1=30.131,h=16.811,y=15.705
  m.quad([a,h,z0],[a,h,z1],[b,y,z1],[b,y,z0],0x868983,ROOF)
  for(const z of [z0,z1]){
    m.quad([a,h,z],[b,y,z],[b,15.618,z],[a,15.618,z],0xadb0ab,STEEL)
    m.quad([b,y,z],[a,h,z],[a,15.618,z],[b,15.618,z],0xadb0ab,STEEL)
    if(near)m.tube([a,h+.024,z],[b,y+.024,z],.089,.089,anodized,6,STEEL)
  }
  m.box(a,(h+15.621)/2,(z0+z1)/2,.186,h-15.62,z1-z0,0x939893,STEEL)
  m.box(14.077,17.167,43.061,6.739,2.992,10.751,0xafafa4,SLATS)
  m.box(14.077,18.657,43.061,6.885,.081,10.893,0x94928e,ROOF)
  m.box(15.066,19.122,42.581,2.168,.961,1.552,0xa9a9a4,SLATS)
  m.box(-29.981,17.386,42.536,20.711,3.381,15.832,0x557375,GLASS)
  m.box(-29.981,19.103,42.536,20.932,.239,15.994,0x84877e,ROOF)
  m.box(-25.476,19.745,42.38,1.641,1.078,2.106,0xc2bebb,SLATS)
  if(!near)return
  for(let i=0;i<=12;i++)for(const v of [34.546,50.539])m.box(-40.333+i*1.725,17.34,v,.076,3.477,.177,grey,STEEL)
  for(const v of [34.546,50.539])for(const h of [15.967,17.06,18.811])m.box(-29.981,h,v,20.832,.082,.203,grey,STEEL)
}
function theatreRoof(m:Batch,near:boolean){
  // Fit the four returns and both neighbouring flat roofs together.
  // See fitParapets in optometry-check. Omitting each side in turn
  // gives a 5.39–5.44 m straight half-span and a 1.79–1.84 m radius.
  const x0=17.729,z0=.786,span=5.396,run=9.47,r1=.94,r2=1.827
  // Keep the drum parallel to the hooked return and set it back
  // 4 cm to avoid coincident masonry faces below the parapet.
  const d=(span+run)*Math.SQRT1_2+r2-.18,c=(run+r2-.18)*Math.SQRT2-d
  const cap:Ring=[[-c,-d],[c,-d],[d,-c],[d,c],[c,d],[-c,d],[-d,c],[-d,-c]]
  m.frame(x0,0,z0,0,()=>{
    m.slab(cap,27.251,0x92918a,ROOF)
    for(const e of edgeFrame(cap))m.box(e.x,25.2535,e.z,e.length+.069,4.469,.281,0x795147,BRICK,e.yaw)
  })
  const arc=(r:number,s:number)=>{
    const pieces=near?14:8
    return Array.from({length:pieces+1},(_,i)=>{
      const a=Math.PI*(.5-i/pieces)
      return [s*(span+Math.cos(a)*r),run+Math.sin(a)*r] as [number,number]
    })
  }
  const rim=[...arc(r2,1),...arc(r1,1).reverse(),...arc(r1,-1),...arc(r2,-1).reverse()]
  for(let i=0;i<4;i++)m.frame(x0,0,z0,(i*.5-.25)*Math.PI,()=>{
    for(let j=0;j<rim.length;j++){
      const [x,z]=rim[j],[u,v]=rim[(j+1)%rim.length]
      const base=j<rim.length/4||j>=rim.length*.75?23.031:27.218
      m.quad([x,base,z],[u,base,v],[u,29.405,v],[x,29.405,z],0x75584d,BRICK)
      m.quad([x,29.404,z],[u,29.404,v],[u,29.475,v],[x,29.475,z],0x393c3b,STEEL)
    }
    m.slab(rim,29.475,0x373a3b,STEEL)
  })
  // The cooling tower and both large air handlers are also visible
  // in the spring 2026 ortho. The two tall stacks are on the west.
  m.frame(x0,0,z0,-Math.PI/4,()=>{
    m.box(.18,29.312,.141,5.497,4.224,3.327,0x8a918a,SLATS)
    m.box(.18,31.486,.141,5.588,.216,3.486,0xacb3ab,STEEL)
    m.post(.179,31.589,.136,.051,1.389,0x252d31,18,1.396,STEEL)
    for(const [x,z,w,d,h] of [[5.149,4.195,1.875,3.991,29.365],[5.158,-5.337,1.872,3.984,29.438],
      [2.332,-5.417,1.019,2.712,28.901],[-.302,-5.682,.757,1.596,28.244],[-7.991,-2.121,1.745,.862,28.52],
      [-1.469,3.637,2.067,.958,28.777],[-2.431,-4.536,1.535,.539,27.978],[-3.677,1.699,.771,2.598,28.138],
      [2.29,4.685,1.005,.486,27.977]]){
      m.box(x,(h+27.251)/2,z,w,h-27.251,d,0xb2b2a9,SLATS)
      if(near)m.box(x,h-.039,z,w+.044,.082,d+.044,0xc8c4b8,STEEL)
    }
    for(const [x,z,h] of [[-5.191,-2.503,29.903],[-5.47,-1.008,30.013],[7.02,.471,28.289]]){
      m.post(x,27.246,z,h-27.246,.216,grey,9,.213,STEEL)
      if(near)m.post(x,h-.179,z,.184,.273,0xb7bcb5,9,.269,STEEL)
    }
    if(!near)return
    m.post(.179,31.64,.136,.123,.346,grey,14,.247,STEEL)
    for(let j=0;j<9;j++)m.frame(.179,0,.136,j*2*Math.PI/9,()=>{
      m.box(.062,31.658,.823,.324,.046,.847,0xbebfbb,STEEL,.316)
    })
    for(const s of [-1,1]){
      const z=.132+s*1.918
      m.box(.186,31.727,z,6.239,.144,.647,grey,STEEL)
      m.tube([-2.911,32.448,z],[3.281,32.448,z],.027,.027,grey,5)
      for(const u of [-2.911,-1.373,.181,1.732,3.281])m.post(u,31.784,z,.679,.028,grey,6)
    }
    m.box(-2.798,31.727,.132,.547,.144,3.236,grey,STEEL)
    m.tube([-2.911,32.448,-1.786],[-2.911,32.448,2.05],.027,.027,grey,5)
  })
}
function roof(ctx:Context){
  const {m,near}=ctx
  const edge=(p:Ring,base:number,top:number,c:number,d:number,k:number)=>{
    for(const e of edgeFrame(p))m.box(e.x,(base+top)/2,e.z,e.length+.069,top-base,d,c,k,e.yaw)
  }
  m.slab(south,15.693,0x817f79,ROOF)
  edge(south,15.43,15.928,anodized,.289,STEEL)
  arcadeRoof(m,near)
  // Upper south and west corners of the bronze cube project beyond
  // the lower teaching floor. Close the soffits but keep the porch clear.
  for(const side of [
    [[-7.22,12.746],[-2.39,12.746],[-2.39,14.98],[5.82,23.19],[5.82,25.814],[-7.22,25.814]],
    [[26.776,20.899],[34.555,20.899],[34.555,20.393],[41.134,20.393],[42.568,19.048],[42.568,25.813],[26.776,25.813]]
  ] as Ring[]){
    m.slab(side,15.631,concrete,STONE,[],true)
    m.slab(side,19.321,concrete,STONE)
    for(const e of edgeFrame(side))if(Math.abs(e.z-25.814)<.003||e.x>42.51||e.x< -7.2)
      m.frame(e.x,0,e.z,e.yaw,()=>{
        m.box(0,16.079,0,e.length+.04,.911,.251,clay,BRICK)
        m.box(0,17.168,-.042,e.length+.026,1.293,.117,back,GLASS)
        m.box(0,18.631,0,e.length+.04,1.654,.251,clay,BRICK)
        if(near)for(let j=0;j<=e.length;j+=1.527)m.box(j-e.length/2,17.169,.033,.069,1.294,.138,lintel,STEEL)
      })
  }
  m.box(34.628,15.161,22.985,15.829,.944,5.483,concrete,STONE)
  m.box(30.369,15.201,25.805,23.148,.948,.249,clay,BRICK)
  m.box(30.369,14.706,25.819,23.198,.093,.276,lintel,STEEL)
  if(near)for(const x of [29.831,34.782,39.721])
    m.box(x,14.657,22.785,1.174,.051,.312,0xffecc4,LIGHT)
  m.slab(main,23.082,0x808078,ROOF)
  edge(main,23.034,23.413,clay,.319,BRICK)
  edge(main,23.381,23.464,lintel,.348,STEEL)
  const north=optPlate(3).filter(p=>p[1]< -14.76)
  north.push([-7.221,-23.976],[42.581,-23.976])
  m.slab(north,19.398,0x83827e,ROOF)
  edge(north,19.319,20.216,clay,.331,BRICK)
  edge(north,20.146,20.257,lintel,.359,STEEL)
  const returnRoof:Ring=[[34.714,-39.247],[42.601,-39.247],[42.601,-30.819],[49.414,-30.819],
    [50.447,-30.511],[50.846,-29.691],[50.846,-18.326],[50.217,-16.829],[50.181,-24.031],
    [33.655,-24.031],[33.655,-28.661],[34.714,-29.669]]
  m.slab(returnRoof,15.298,0x848481,ROOF)
  m.box(38.783,15.478,-34.409,7.466,.371,9.612,0x848481,ROOF)
  m.box(38.765,15.48,-29.611,7.652,.064,.165,concrete,STEEL)
  edge(returnRoof,15.284,15.671,concrete,.188,STONE)
  if(near)for(const z of [-32.311,-36.828]){
    m.box(39.133,15.807,z,2.27,.371,.871,grey,SLATS)
    for(const k of [-1,1])m.post(39.133+.546*k,15.986,z,.059,.333,0x393d3f,9)
  }
  theatreRoof(m,near)
  for(const [x,z,w,h,d] of [[12.192,20.509,3.018,.783,2.63],[32.223,-17.41,1.721,.737,1.684],
    [31.049,-39.739,1.449,1.169,4.586],[32.659,-32.65,2.663,.591,1.785]]){
    const y=z< -23?19.413:23.095
    m.box(x,y+h/2,z,w,h,d,0xa4a59c,SLATS)
    if(near)m.post(x,y+h,z,.112,.412,0x4b514e,12,.412,STEEL)
  }
}

// WEI construction update, looking NW from Columbia. The split head
// above the drop-off and the ribbed setback are distinct volumes.
function institute({m,gfx,near}:Context){
  const fascia=0xcfcfc8,wrap=0xc5ccc9
  m.box(59.332,16.172,4.109,33.55,1.041,26.884,zinc,STEEL)
  m.box(59.332,16.662,4.109,33.711,.093,27.122,0x72746c,ROOF)
  m.box(58.796,19.179,.964,16.241,4.993,17.489,0x514c44,SLATS)
  m.box(58.796,21.647,.964,16.458,.151,17.691,mullion,ROOF)
  // Two ribbons: the upper strip projects over the canopy column.
  // On the lower one the glazing turns under the roof, above a deep
  // spandrel. A shadowed reveal remains between the two volumes.
  m.box(67.972,15.839,20.124,16.482,2.019,4.821,wrap,STEEL)
  m.box(67.972,14.739,20.124,16.516,.17,4.848,0xab894e,WOOD)
  m.box(76.181,15.02,4.104,.19,3.319,27.282,0x4b5c60,GLASS)
  m.box(76.178,12.373,4.104,.232,1.911,27.282,fascia,STEEL)
  m.box(67.408,12.362,17.861,17.65,1.943,.265,wrap,STEEL)
  m.box(67.408,14.017,17.931,17.684,1.368,.181,0x54757c,GLASS)
  m.box(51.187,15.824,19.621,17.041,2.068,.312,wrap,STEEL)
  m.box(51.187,14.086,19.687,17.041,1.421,.187,0x47636a,GLASS)
  m.box(51.187,12.357,19.658,17.041,1.974,.226,fascia,STEEL)
  m.box(51.187,11.387,18.391,17.041,.155,2.668,0xac8256,WOOD)
  m.box(59.695,13.018,18.706,.327,3.373,1.991,0x6d7575,STEEL)
  m.box(59.695,15.824,21.174,.327,2.058,2.754,wrap,STEEL)
  m.box(65.608,11.371,16.207,21.177,.139,3.436,0x9a744d,WOOD)
  m.box(74.39,11.353,3.259,3.708,.157,23.564,0x9a744d,WOOD)
  if(near){
    for(let j=0;j<=12;j++){
      const u=j/12
      m.box(59.792+u*16.422,15.84,22.553,.027,2.008,.047,grey,STEEL)
      m.box(59.792+u*16.422,14.631,20.176,.095,.132,4.709,fascia,STEEL)
      m.box(59.792+u*16.422,14.557,20.172,.037,.019,2.713,0xffedc3,LIGHT)
      m.box(58.626+u*17.56,12.373,18.012,.027,1.862,.043,grey,STEEL)
      m.box(58.626+u*17.56,14.067,18.047,.075,1.429,.112,mullion,STEEL)
      m.box(42.731+u*16.867,14.06,19.811,.072,1.416,.102,mullion,STEEL)
      for(const y of [12.353,15.832])m.box(42.741+u*16.914,y,19.814,.025,1.951,.034,grey,STEEL)
    }
    for(let j=0;j<=17;j++){
      const v=-9.454+j*1.594
      m.box(76.342,15.043,v,.316,3.437,.081,0x9eacb3,STEEL)
      m.box(76.31,12.374,v,.041,1.842,.033,grey,STEEL)
    }
    for(let x=50.667;x<67.12;x+=.48)m.box(x,19.121,9.756,.089,4.862,.116,mullion,STEEL)
    for(let z=-7.351;z<9.543;z+=.491)m.box(66.915,19.121,z,.131,4.862,.09,mullion,STEEL)
    // Rounded brick return and the temporary announcement above it.
    m.frame(34.153,20.504,26.018,0,()=>{
      const bg=0x30383f
      m.box(0,0,0,7.76,3.017,.113,bg,STEEL)
      m.box(0,1.404,.066,7.651,.077,.019,0xffdf71,LIGHT)
      const label=(s:string,x:number,y:number,w:number,h:number,c=ivory)=>gfx.poster.sign(m,s,x,y,.092,w,h,0,bg,c)
      label('FUTURE HOME OF',1.926,1.061,3.113,.317,0xffdb72)
      label('WATERLOO EYE',1.912,.587,3.366,.531)
      label('INSTITUTE',1.913,.061,2.831,.523)
      label('UNIVERSITY OF WATERLOO',-1.791,-1.09,3.438,.196)
      label('Vision care, research and education',1.92,-.726,3.31,.215)
      m.box(-1.861,.264,.075,3.801,1.902,.028,0xadc9db)
      m.box(-1.863,-.291,.101,3.798,.761,.026,0x555c62)
      m.box(-1.683,.186,.129,2.998,.762,.049,0x3d4548)
      for(let i=0;i<5;i++){
        const x=-3.011+i*.449,y=.386+i*.064
        m.box(x,y,.158,.456,.478,.032,0xcbd2d3)
        m.box(x,y-.387,.158,.029,.319,.042,0xf1f2ea)
      }
      for(let i=0;i<4;i++)m.box(-.741+i*.136,.223,.164,.035,.761,.044,ivory)
    })
    // Transparent-looking vestibule with the visitor directions on the
    // closed glass doors. The interim clinic is at 419 Phillip.
    for(const s of [-1,1]){
      m.box(51.559+s*.802,9.697,17.648,1.592,2.994,.129,0x476268,GLASS)
      for(const d of [-1,1])m.box(51.565+s*.793+d*.764,9.702,17.754,.067,3.072,.098,anodized,STEEL)
      for(const y of [8.27,9.235,11.128])m.box(51.565+s*.797,y,17.742,1.579,.096,.081,anodized,STEEL)
      m.box(51.565+s*.265,9.267,17.851,.045,.631,.046,anodized,STEEL)
    }
    for(const [x,z,a] of [[29.56,21.121,0],[20.798,26.012,0],[55.335,17.721,0]]){
      m.frame(x,9.698,z,a,()=>{
        m.box(0,0,0,2.457,1.084,.132,0x303e46,STEEL)
        gfx.poster.sign(m,'WATERLOO EYE INSTITUTE',0,.301,.079,2.274,.211,0,0x303e46,0xffdf72)
        gfx.poster.sign(m,'TEMPORARY CLINIC',0,.022,.079,1.979,.212,0,0x303e46,ivory)
        gfx.poster.sign(m,'419 Phillip St · Unit C',0,-.281,.079,2.261,.245,0,0x303e46,ivory)
      })
    }
  }
  for(const [x,z,r,h] of optPiers){
    m.post(x,7.175,z,h-7.001,r,concrete,16,r,STONE)
    m.post(x,h-.25,z,.34,r+.046,grey,16,r+.046,STEEL)
  }
}

export function optSkin(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  const [x,z]=optOrigin
  m.frame(x,0,z,optYaw,()=>g.frame(x,0,z,optYaw,()=>{
    const ctx={m,g,gfx,near}
    elevations(ctx,l)
    roof(ctx)
    institute(ctx)
  }))
}

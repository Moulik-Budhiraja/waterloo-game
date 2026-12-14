import {local,segments,type Pt,type Ring} from './geo.ts'
import {GLASS,STEEL,STONE,ROOF,LIGHT,SLATS,type Batch,type V} from './mesh.ts'
import {iron,pi,half,trim} from './west-shell.ts'
import {band,cap,doors,elevation,ribbon} from './west-facade.ts'
import type {Skin} from './park-club-kit.ts'
import {hsAngle,hsBase,hsGround,hsOrigin,hsRise,hsUpper,hsYaw,pondAt} from './west-health-plan.ts'

const pale=0xc9c6bb,stucco=0xded6c6,nickel=0xb8bec2,shadow=0x35383d,bronze=0x756755
const deck=hsBase+hsRise,capstone=0x777776,glass=0xa6cad4
const view=(sill=.11,head=3.149,pitch=1.494)=>ribbon({colour:shadow,kind:STEEL,sill,head,
  pitch,jamb:.057,frame:iron,glass,panes:1,offset:2.291})

// White corrugated metal, narrow seams on the bronze meeting room,
// and the dark reveals in the rough board-formed car park wall.
function ribs(m:Batch,x:number,w:number,lo:number,hi:number){
  for(let y=lo+.024;y<hi-.046;y+=.113){
    m.quad([x-w*.5,y,.115],[x+w*.5,y,.115],[x+w*.5,y+.044,.131],[x-w*.5,y+.044,.131],nickel,STEEL)
    m.quad([x-w*.5,y+.044,.131],[x+w*.5,y+.044,.131],[x+w*.5,y+.085,.115],[x-w*.5,y+.085,.115],0xcfd3d6,STEEL)
  }
}
function reveals(m:Batch,x:number,y:number,w:number,h:number,near:boolean){
  m.face(x,y,.122,w,h,0x212628)
  m.face(x,y+.021,.129,w-.111,h-.119,0x414f52,GLASS)
  if(!near)return
  m.box(x,y+h*.5+.012,.208,w+.083,.084,.264,pale,STONE)
  m.box(x,y-h*.5,.162,w+.051,.072,.21,trim,STONE)
  for(const k of [-1,1])m.box(x+k*(w*.5+.006),y,.195,.073,h,.176,pale,STONE)
}
function parking(m:Batch,near:boolean){
  for(const [x,y,w,h] of [[-13.336,2.737,1.724,.518],[-7.087,2.712,1.282,.508],[-5.424,2.436,.491,1.552],
    [6.163,2.786,1.389,.507],[10.991,2.463,.457,1.418],[15.321,1.985,1.297,.462],
    [17.246,2.827,1.18,.611],[20.638,2.641,.413,.782]])reveals(m,x,y,w,h,near)
  for(let s of [-1,1]){
    m.box(s*1.013,2.944,.133,.078,3.361,.365,shadow)
    m.face(s*.468,3.136,.131,.928,2.58,0x617273,GLASS)
  }
  if(near)for(let j=-8;j<=8;j++)m.box(j*2.597,3.082,.118,.019,3.25,.021,0x99968e)
}

function upper(m:Batch,g:Batch,near:boolean){
  const silver=0xa5afb5
  for(const [i,[p,q,w,a]] of Array.from(segments(hsUpper,true)).entries()){
    const [x,z]=local(...p,a,w*.5,0)
    const top=i<=3?11.401:[6,7].includes(i)?10.037:9.54
    m.frame(x,0,z,a,()=>{
      const panel=(left:number,right:number,c:number,kind=STEEL,lo=deck,hi=top,pattern=false)=>{
        if(right-left<.002||hi-lo<.002)return
        const u=-w*.5+(left+right)*.5
        m.box(u,(lo+hi)*.5,.002,right-left+.012,hi-lo,.218,c,kind)
        if(near&&pattern)ribs(m,u,right-left,lo,hi)
      }
      const bay=(left:number,right:number,sill:number,head:number,pitch:number,c=nickel,corrugated=false,transparent=true)=>{
        panel(left,right,c,STEEL,deck,sill,corrugated)
        panel(left,right,c,STEEL,head,top,corrugated)
        const u=(left+right-w)*.5,h=head-sill,len=right-left
        if(transparent)g.face(...m.world(u,(head+sill)*.5,.061),len,h,glass,0,a+hsYaw)
        else m.box(u,(head+sill)*.5,0,len,h,.146,0x394957,GLASS)
        const n=Math.max(1,Math.round(len/pitch))
        for(let i=0;i<=n;i++)m.box(u+len*(i/n-.5),(head+sill)*.5,.093,.069,h,.154,iron,STEEL)
        for(const y of [sill,head])m.box(u,y,.095,len,.085,.16,iron,STEEL)
        if(h>2.56)m.box(u,head-1.271,.094,len,.06,.147,iron,STEEL)
      }
      if(i===5){
        panel(0,.717,nickel,STEEL,deck,top,true)
        bay(.717,28.054,5.17,6.953,1.293,silver,true,false)
        panel(28.054,29.502,bronze)
        bay(29.502,36.144,4.716,9.403,1.152,bronze)
        panel(36.144,37.272,bronze)
        bay(37.272,38.413,4.712,9.421,1.31,bronze)
        panel(38.413,w,bronze)
      }else if(i===6){
        panel(0,.599,bronze)
        bay(.599,w-.573,4.903,9.429,1.581,bronze)
        panel(w-.573,w,bronze)
      }else if(i===7){
        panel(0,8.038,bronze)
        bay(8.038,w-.577,5.711,7.312,1.26,bronze)
        panel(w-.577,w,bronze)
      }else if(i===10){
        panel(0,.776,nickel,STEEL,deck,top,true)
        bay(.776,w-1.096,5.061,7.231,1.445,nickel,true)
        panel(w-1.096,w,nickel,STEEL,deck,top,true)
      }else if(i===11){
        panel(0,2.446,nickel,STEEL,deck,top,true)
        bay(2.446,4.473,7.397,9.043,1.922,nickel,true,false)
        panel(4.473,w,nickel,STEEL,deck,top,true)
      }else if(i===14||i===16||i===17||i===0){
        panel(0,.826,nickel,STEEL,deck,top,true)
        bay(.826,w-.634,5.631,7.281,1.458,nickel,true,false)
        panel(w-.634,w,nickel,STEEL,deck,top,true)
      }else if(i===15){
        panel(0,.653,nickel,STEEL,deck,top,true)
        bay(.653,1.233,5.372,7.621,1,nickel,true,false)
        panel(1.233,w,nickel,STEEL,deck,top,true)
      }else if(i<5)panel(0,w,pale,STONE,hsBase,top)
      else panel(0,w,nickel,STEEL,deck,top,true)
      m.box(0,top-.041,.022,w+.125,.101,.281,i>=5&&i<8?bronze:silver,STEEL)
      if(near&&i>=5&&i<8){
        const n=Math.round(w/1.322)
        for(let j=1;j<n;j++)m.box((j/n-.5)*w,7.15,.112,.016,5.314,.015,0x38332e,STEEL)
      }
    })
  }
}

function roof(m:Batch,near:boolean){
  m.slab(hsUpper,8.324,capstone,ROOF)
  m.slab([hsGround[1],hsGround[2],hsGround[3],hsUpper[4],[-28.515,-12.187]],11.365,pale,ROOF)
  const plate:Ring=[...hsGround.slice(4,12),[13.913,-14.009],[13.913,-6.58],[-29.577,-6.58]]
  m.slab(plate,4.617,0xa09d8d,ROOF)
  m.slab([hsGround[33],hsGround[34],hsGround[35],[-6.086,-18.313],hsUpper[16]],4.606,capstone,ROOF)
  m.slab([hsGround[12],hsGround[13],hsGround[14],hsGround[15],hsUpper[11],hsUpper[10],
    hsUpper[9],hsUpper[8],[13.82,-18.328],[13.82,-14.009]],deck-.013,0x817561,SLATS,[],true)
  m.box(-3.457,9.687,-19.011,2.364,2.692,2.114,0xadafaa,STEEL)
  if(near)for(const [x,z,w,d] of [[-10.997,-15.428,2.38,3.55],[-6.31,-9.6,3.316,2.613],[-8.177,-12.073,2.33,2.402],[-.263,-30.772,1.423,1.834]]){
    m.box(x,9.018,z,w,1.414,d,0x9ca29e,STEEL)
    m.box(x,9.751,z,w+.072,.069,d+.08,0xd0cec2,STEEL)
    m.post(x,9.804,z,.069,.505,0x44484a)
  }
}

// North-facing sloped light monitor. The two groups of four glazed
// lights, return jambs and the lower box beam are triangulated in
// tools/survey/photos/colleges.mjs. Work directly in the original grid.
function waterfront(m:Batch,near:boolean){
  const a=-19.531,b=-7.841,x=(a+b)/2
  const deck=(u:number,v:number,U:number,V:number,y:number)=>m.horizontal((u+U)*.5,y,(v+V)*.5,U-u,V-v,0x92938a,ROOF)
  deck(-40.012,-46.124,-7.96,-36.486,3.428)
  deck(-36.004,-36.499,-19.483,-29.588,3.408)
  deck(-8.018,-46.124,8.492,-38.39,3.4)
  deck(-8.018,-38.437,7.45,-33,3.4)
  deck(-8.018,-33.13,6.81,-28.428,3.4)
  deck(a,-53.516,b,-49.878,3.321)
  deck(a,-48.47,b,-41.482,6.444)
  deck(a,-41.506,b,-38.235,5.853)
  deck(a,-38.296,b,-32.375,7.247)
  // Plant enclosure behind a lower, narrow glazed connector.
  m.box(x,5.557,-35.313,b-a,3.352,5.89,stucco)
  m.box(x,5.163,-40.011,b-a-.616,1.399,3.448,0x3d4747,GLASS)
  m.box(x,4.819,-45.041,b-a,3.237,6.939,stucco)
  for(const s of [-1,1]){
    const u=x+s*(b-a)*.5
    m.box(u,5.517,-35.365,.201,4.319,6.079,stucco)
    m.box(x,5.488,-35.365+s*2.943,b-a,4.382,.184,stucco)
    m.box(u,5.026,-45.007,.154,3.31,7.015,stucco)
    m.box(u,3.052,-51.013,.209,2.827,4.899,stucco)
    m.box(u,1.257,-52.986,.227,6.244,.534,stucco)
    m.box(u,.362,-53.155,.223,4.783,.239,0xa8a49c,STONE)
    m.box(u-s*1.398,.256,-51.953,.207,4.419,.26,0xb7b2a6,STONE)
    // A cross wall closes each end of the inclined roof.
    const side:V[]=[[u,3.324,-50.429],[u,6.697,-48.47],[u,3.324,-48.47]]
    if(s<0)side.reverse()
    m.tri(side[0],side[1],side[2],stucco)
  }
  const zAt=(h:number)=>-50.428+(h-3.31)*.581
  const panel=(u:number,v:number,lo:number,hi:number,c:number,kind=STEEL)=>{
    m.quad([v,lo,zAt(lo)],[u,lo,zAt(lo)],[u,hi,zAt(hi)],[v,hi,zAt(hi)],c,kind)
  }
  const bays=[a,-17.592,-14.549,-12.808,-9.759,b]
  for(let k=1;k<bays.length;k++){
    const left=bays[k-1],right=bays[k]
    if(k%2===0){
      panel(left,right,3.856,5.435,0x414d53,GLASS)
      if(near)for(let i=0;i<=4;i++){
        const u=left+i*(right-left)*.25
        m.tube([u,3.85,zAt(3.85)-.031],[u,5.446,zAt(5.446)-.031],.032,.032,iron,6,STEEL)
      }
      panel(left,right,3.31,3.856,nickel)
      panel(left,right,5.435,6.677,0xc9cdd0)
    }else panel(left,right,3.31,6.677,0xc9cdd0)
  }
  if(near)for(let u=a+.056;u<b;u+=.198){
    const to=bays.some((v,i)=>i%2===1&&u>v&&u<bays[i+1])?5.481:3.509
    m.tube([u,to,zAt(to)-.012],[u,6.559,zAt(6.559)-.012],.017,.017,nickel,5,STEEL)
  }
  m.box(x,6.668,-48.473,b-a+.211,.129,.229,shadow,STEEL)
  m.box(x,3.458,-53.296,b-a,1.914,.531,0xd9d4c6)
  m.box(x,4.413,-53.439,b-a+.171,.106,.327,shadow,STEEL)
  m.box(x,2.485,-52.776,b-a+.02,.123,1.027,pale)
  if(near){
    m.box(x,3.122,-53.676,.117,1.252,.212,iron,STEEL)
    m.box(x,3.605,-53.811,.173,.124,.341,iron,STEEL)
    for(let j=0;j<15;j++)m.box(-39.936,3.118,-45.738+j*.61,.227,.043,.612,shadow)
    m.box(-23.816,4.25,-33.803,3.882,1.655,1.913,nickel,STEEL)
    m.box(-23.816,5.09,-33.803,3.964,.096,2.015,trim,STEEL)
  }
}

export const hsSkin:Skin=(m,g,l,gfx,near)=>{
  for(const [i,e] of l.edges.entries())elevation(m,g,l,e,near,s=>{
    const pond=i>=15&&i<=29
    const main=i===14||i===32
    const peak=pond?3.706:4.766
    band(s,-2.189,hsBase,0x878379,STONE)
    if(pond){
      if(i===23)band(s,hsBase,2.538,iron,STEEL,view(.043,2.083,1.11))
      else if(i===21||i===25)band(s,hsBase,peak,stucco,STONE,ribbon({colour:stucco,kind:STONE,
        sill:i===21?1.521:.881,head:2.176,pitch:i===21?1.323:4.031,jamb:i===21?.053:1.226,solid:true,panes:1}))
      else band(s,hsBase,peak,stucco,STONE,i===15||i===28?view(1.009,2.342,1.301):undefined)
      if(i!==23){
        cap(s,peak,shadow,.359)
        m.box(0,peak-.261,.186,e.length+.264,.452,.346,shadow,STEEL)
        if(near)for(let j=0;j<4;j++)m.box(0,peak-.152-.117*j,.369,e.length+.227,.023,.046,iron,STEEL)
      }
      return
    }
    const glazed=main||[11,12,13,30,31,33,34].includes(i)
    if(glazed){
      band(s,hsBase,deck,iron,STEEL,i===34||i===33?view(.619,2.731,1.296):view())
      cap(s,deck,bronze,.391)
    }else{
      band(s,hsBase,peak,pale,STONE)
      cap(s,peak,capstone,.104)
      if(i===7)parking(m,near)
      if(i===5||i===9)reveals(m,0,2.731,1.103,.551,near)
      if(i===10)bandWindow(m,e.length,near)
      if(i===35&&near)for(let j of [-2.286,.469]){
        m.box(j,1.495,.127,1.29,2.247,.128,0x888c8d,STEEL)
        m.box(j+.472,1.394,.221,.098,.241,.075,trim,STEEL)
      }
    }
    if(main)doors(s,gfx,'HEALTH SERVICES',iron)
  })
  m.frame(hsOrigin[0],0,hsOrigin[1],hsYaw,()=>{
    upper(m,g,near)
    roof(m,near)
    m.frame(0,0,0,hsAngle,()=>waterfront(m,near))
  })
}
function bandWindow(m:Batch,length:number,near:boolean){
  for(let j=0;j<5;j++)reveals(m,-length*.5+2.311+j*1.165,1.579,1.132,1.853,near)
}

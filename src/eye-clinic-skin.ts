import {Batch,BRICK,GLASS,LIGHT,ROOF,SLATS,STEEL,STONE,tint,type V} from './mesh.ts'
import {clinicBase,clinicDoor,clinicOrigin,clinicOutline,clinicYaw,lobbyX} from './eye-clinic-plan.ts'
import {random} from './geo.ts'
import type {Layout} from './layout.ts'
import type {Graphics} from './graphics.ts'

const ink=0x202225,flash=0x272d39,pale=0xe5e2d7,brick=0x955d4c,grey=0xa2a6a2
type Ctx={m:Batch,windows:Batch,gfx:Graphics,near:boolean}
const pi=Math.PI
export function eyeMark(m:Batch,u:number,y:number,z:number,w:number){
  const arc=(a:number,t:number):V=>[u+w*(t-.5),y+a*w*.364*Math.sin(t*pi),z]
  for(const s of [-1,1])for(let n=0;n<15;n++){
    const t=n/15,c=s===1?0xf1c733:0xe8b529
    m.tube(arc(s,t),arc(s,t+1/15),w*.054,w*.054,c,6,0,false)
  }
  for(const s of [-1,1])for(let n=0;n<12;n++){
    const circle=(a:number):V=>[u+w*.317*Math.cos(a),y+w*.345*Math.sin(a),z+.011]
    m.tube(circle(s*pi*n/12),circle(s*pi*(n+1)/12),w*.044,w*.044,s>0?0xf6d552:0xe3b024,6,0,false)
  }
}

// The dark header is sheet metal above alternating courses of fluted
// masonry. Most people pass this facade at arm's length from Unit C.
function patientFront({m,windows,gfx,near}:Ctx){
  const end=38.083,cap=5.446,d=clinicDoor,rng=random(419)
  const wall=(lo:number,hi:number,bottom=0,top=3.052)=>{
    if(hi<=lo||top<=bottom)return
    m.box((lo+hi)/2,(bottom+top)/2,.081,hi-lo,top-bottom,.224,near?0x6d4337:brick,BRICK)
    if(near&&hi>d.u&&lo<lobbyX)m.box((lo+hi)/2,(bottom+top)/2,.204,hi-lo+.002,top-bottom,.02,pale)
    if(!near)return
    const step=.201,pitch=.131
    for(let j=0;j<16;j++){
      const b=Math.max(bottom,j*step),t=Math.min(top,(j+1)*step-.009)
      if(t<=b)continue
      for(let i=Math.floor(lo/pitch)-1;i<=hi/pitch;i++){
        const x=(i+(j%2)*.5)*pitch
        const left=Math.max(lo,x),right=Math.min(hi,x+pitch-.009)
        if(right-left<.012)continue
        const colour=tint(brick,.877+rng()*.287)
        const z=.048+rng()*.006,u=(left+right)/2
        m.face(u,(t+b)/2,-z,right-left,t-b,colour,STONE,pi)
        m.face(right,(t+b)/2,-.5*(z+.025),z-.025,t-b,tint(colour,.75),STONE,pi/2)
        m.face(left,(t+b)/2,-.5*(z+.025),z-.025,t-b,tint(colour,.81),STONE,-pi/2)
      }
    }
  }
  m.box(end*.5,-.521,.082,end,1.043,.188,0x918c81,STONE)
  m.box(end*.5,(3.021+cap)/2,.037,end+.108,cap-3.021,.28,flash,STEEL)
  m.box(end*.5,cap-.064,.012,end+.157,.138,.349,0x303641,STEEL)
  m.box(end*.5,3.063,.015,end+.138,.098,.342,0x242632,STEEL)
  if(near)for(let x=.099;x<end;x+=.181)
    m.box(x,4.219,-.129,.049,2.203,.061,0x242831,STEEL)
  // The doors marked 7 and C and four broad windows along the west
  // wing locate the two narrow reception windows seen from inside.
  const bays:[number,number,number,number,string?][]=[
    [5.126,1.482,.818,2.818],[8.748,1.482,.818,2.818],[11.664,1.482,.818,2.818],
    [14.225,1.482,.818,2.818],[d.u,d.w+.159,0,2.966,'C'],
    [d.u+5.545,1.164,0,2.946,'7'],[d.u+7.806,1.457,.823,2.785],
    [lobbyX-7.131,.891,0,3.015],[lobbyX-5.01,.857,0,3.015],
    [lobbyX-2.432,1.457,.818,2.742],[lobbyX+1.341,1.442,.817,2.745]
  ]
  let prev=0
  for(const [x,w,sill,head,name] of bays){
    const a=x-w/2,b=x+w/2
    wall(prev,a);wall(a,b,0,sill);wall(a,b,head)
    prev=b
    for(const s of [-1,1])m.box(x+s*(w/2-.029),(head+sill)/2,.053,.069,head-sill,.22,ink,STEEL)
    for(const y of [sill,head])m.box(x,y,.031,w+.042,.067,.238,ink,STEEL)
    if(name==='C'){
      m.box(x,2.614,.035,w-.122,.697,.073,pale,LIGHT)
      m.frame(x,2.621,-.012,pi,()=>{
        eyeMark(m,-.586,.061,.022,.473)
        gfx.poster.sign(m,'UNIVERSITY OF WATERLOO',.229,-.189,.033,.827,.064,0,pale,ink)
        gfx.poster.sign(m,'WATERLOO',.238,.116,.033,1.055,.164,0,pale,ink)
        gfx.poster.sign(m,'EYE INSTITUTE',.237,-.012,.033,.812,.071,0,pale,ink)
      })
      if(near){
        m.box(x+1.283,1.756,-.069,.19,.188,.074,0x8b2722)
        m.box(x+1.283,1.758,-.114,.097,.091,.021,pale)
        m.box(x+1.135,1.457,-.067,.128,.215,.062,grey,STEEL)
        for(let j=0;j<4;j++)m.box(x+1.135,1.467+j*.019,-.103,.083,.008,.011,ink)
        m.box(x+1.135,1.413,-.103,.048,.043,.013,ink)
        m.box(x+1.135,1.041,-.06,.114,.114,.037,ink,STEEL)
        m.tube([x+1.135,1.041,-.071],[x+1.135,1.041,-.106],.082,.082,grey,16,STEEL)
        m.tube([x+1.135,1.041,-.106],[x+1.135,1.041,-.117],.061,.061,0x767776,15,STEEL)
      }
      continue
    }
    if(name==='7'){
      m.box(x,1.091,.06,w-.06,2.19,.099,ink,STEEL)
      m.box(x,2.573,.09,w-.083,.737,.046,0xaaa589,GLASS)
      gfx.poster.sign(m,'7',x,2.546,.04,.134,.211,pi,0xaaa589,ink)
      m.box(x-.405,.946,-.043,.171,.035,.056,grey,STEEL)
    }else{
      const transparent=x>d.u&&x<lobbyX
      if(near&&transparent)windows.box(x,(head+sill)/2,.077,w-.054,head-sill,.027,0x98afb4,GLASS)
      else m.box(x,(head+sill)/2,.089,w-.054,head-sill,.045,0x52636c,GLASS)
      if(w>1.2)m.box(x,(head+sill)/2,.059,.053,head-sill,.181,ink,STEEL)
      else{
        m.box(x,.353,.073,w-.058,.707,.116,ink,STEEL)
        m.box(x,2.237,.059,w,.104,.19,ink,STEEL)
      }
      m.box(x,Math.max(.711,sill+.379),.022,w,.061,.193,ink,STEEL)
      if(!near)continue
      if(!transparent)m.box(x,1.987,.046,w-.101,1.48,.032,0xb1b1a2,STEEL)
      else for(let y=head-.041;y>(w<1.23?1.533:1.069);y-=.043)
        m.box(x,y,.157,w-.061,.025,.035,0xc7d0d8,STEEL)
    }
  }
  wall(prev,end)
  for(const x of [1.736,16.82,27.024,36.896]){
    m.box(x,4.317,-.224,.391,.218,.251,0x3e4249,STEEL)
    m.box(x,4.218,-.248,.339,.059,.199,0xe8e3b5,LIGHT)
  }
  for(const x of [19.139,20.349]){
    m.post(x,.013,-.118,3.068,.046,0x694336,7)
    for(const y of [.264,1.72,2.818])m.post(x,y,-.118,.041,.058,0x5d473e,7)
  }
  if(near){
    // Gas meter and two yellow guards just west of the public door.
    for(const x of [8.384,9.218]){
      m.post(x,-.109,-.706,1.043,.063,0xdeab3c,9)
      m.post(x,.918,-.706,.031,.063,0xe7b350,9,.045)
    }
    for(const x of [8.568,9.042])m.post(x,-.138,-.476,1.107,.033,grey,7)
    m.box(8.809,.716,-.424,.29,.298,.231,grey,STEEL)
    m.box(8.798,.932,-.479,.519,.052,.057,grey,STEEL)
  }
}

export function clinicSkin(m:Batch,windows:Batch,_l:Layout,gfx:Graphics,near:boolean){
  m.frame(clinicOrigin[0],clinicBase,clinicOrigin[1],clinicYaw,()=>{
    windows.frame(clinicOrigin[0],clinicBase,clinicOrigin[1],clinicYaw,()=>patientFront({m,windows,gfx,near}))
    const p=clinicOutline
    // Three distinct roof planes, including the lower Phillip end.
    m.slab(p,4.429,0x91938d,ROOF)
    m.box(18.983,4.863,15.616,37.976,.776,31.226,0xa3a5a0,ROOF)
    m.box(43.58,4.953,19.273,11.674,.924,36.908,0xa6a39c,ROOF)
    for(let i=0;i<p.length-1;i++){
      const [x,z]=p[i],[u,v]=p[i+1],w=Math.hypot(x-u,z-v),a=Math.atan2(z-v,u-x)
      const h=(x+u)*.5<49.519?(z+v)*.5>32?5.588:5.446:4.625
      m.frame((x+u)/2,0,(z+v)/2,a,()=>{
        m.box(0,(h-1.27)/2,-.087,w+.024,h+1.27,.219,brick,BRICK)
        m.box(0,(h+3.011)/2,-.05,w+.097,h-3.011,.249,flash,SLATS)
        m.box(0,h-.061,-.058,w+.163,.133,.304,flash,STEEL)
        if(w<5.104)return
        const count=Math.max(1,Math.round(w/4.327))
        for(let n=0;n<count;n++){
          const j=((n+.5)/count-.5)*w
          if(i===2||i===9||i===11||i===12)continue
          if((i===1||i===3)&&n===Math.floor(count*.53)){
            m.box(j,1.111,.067,1.082,2.297,.124,ink,STEEL)
            m.box(j-.272,.999,.16,.143,.038,.073,grey,STEEL)
          }else if(i===5||i===7||i===10||i===1||i===0){
            m.box(j,1.842,.038,1.812,1.847,.132,ink)
            m.box(j,1.842,.107,1.692,1.723,.052,0x74878b,GLASS)
            if(near)for(const s of [-1,0,1])m.box(j+s*.841,1.842,.145,.055,1.772,.06,ink)
          }
        }
      })
    }
    for(const [u,v,w,d,h] of [[3.934,16.814,.98,1.026,.66],[15.008,13.245,.91,1.062,.731],
      [24.752,11.219,1.11,.93,.578],[31.648,9.137,1.052,.926,.711],[27.73,20.677,.927,.768,.711],
      [41.324,4.746,2.481,1.105,.756],[47.616,28.784,.942,.759,.815],[80.29,23.495,.868,.751,.512]]){
      const y=u<37.7?5.234:u<49.41?5.4:4.426
      m.box(u,y+h*.5,v,w,h,d,grey,STEEL)
      m.box(u,y+h,v,w+.047,.052,d+.062,0xcac7c1,STEEL)
      if(near)m.box(u,y+h*.5,v-d*.5,w*.784,h*.65,.039,0x404344,SLATS)
    }
  })
}

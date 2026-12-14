import {DoubleSide,Group,MeshPhongMaterial} from 'three'
import {random,segments} from './geo.ts'
import {Batch,CARPET,LIGHT,PANEL,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {fixture} from './park-kit.ts'
import {entranceX as door,entranceY as y,entranceZ as z,entranceWindow,entryPiers,
  heightsBase,heightsCentre,garageLocal,garagePoint,garageYaw,foyerHead,lobbyCut,well,loftMax,loftMin,loftStop,loftY,
  stairX,stairZ,stairHalf,stairR,heightStep} from './west-heights-plan.ts'

const cream=0xe6e0d4,metal=0xcacaca,quartz=0xd7c8b2,linen=0xc1aa8a
const earth=0x654d3c,oil=0x342f2b,ash=0xa7a9a4,brown=0x4e3831,brick=0x984f34
const wide=1.058
const at=(u:number,v:number)=>garagePoint(u,v)

const clockX=-7.954,clockY=4.934,clockZ=3.586
const brass=0xd9bd89
function stairWall(m:Batch){
  // The two-storey stair bends past a square relief and a clock
  // mounted directly on the contrasting wall, without a casing.
  const w=stairX-door-.299
  m.box(door+.299,3.428,6.442,.194,5.19,6.275,0x785a4c)
  m.box(stairX-w/2,3.428,3.406,w+.091,5.19,.164,0x74574b)
  for(const v of [9.503,3.564])
    m.box(door+.405,3.428,v,.079,5.17,.075,brass,STEEL)
  m.frame(door+.428,3.772,8.121,Math.PI/2,()=>{
    m.box(0,0,0,1.338,1.34,.064,linen)
    m.box(0,0,.033,1.279,1.277,.058,cream)
    for(const k of [0,1,2,3]){
      const u=k%2?.308:-.308,v=k<2?-.308:.308
      for(let i=0;i<10;i++){
        const p=(a:number,r:number,z:number):V=>[u+Math.cos(a)*r,v+Math.sin(a)*r,z]
        const a=i*Math.PI/5+k*.374
        m.tri(p(a-.748,.09,.067),p(a-.233,.294,.084),p(a,.337,.157),0xf2ede1)
        m.tri(p(a,.337,.157),p(a+.211,.251,.076),p(a-.748,.09,.067),0xc5b39d)
      }
    }
  })
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=clockX+.427*Math.sin(a),h=clockY+.427*Math.cos(a)
    const r=i%3?.036:.057
    m.box(x,h,clockZ,r,r,.037,brass,STEEL)
  }
  m.box(clockX,clockY,clockZ,.064,.064,.083,brass,STEEL)
}
function clock(site:CampusProps){
  const [x,v]=at(clockX,clockZ+.045)
  const obj=new Group()
  obj.name='Waterloo Heights clock'
  obj.position.set(x,clockY,v)
  obj.rotation.y=garageYaw
  for(const length of [.254,.377]){
    const m=new Batch()
    m.box(0,(length-.034)/2,length>.3?.022:0,.022,length+.068,.012,cream,STEEL)
    obj.add(m.mesh(site.gfx.walls))
  }
  site.group.add(obj)
  site.animate((_dt,p)=>{
    obj.visible=Math.hypot(p.x-x,p.z-v)<32
    if(!obj.visible)return
    const t=site.gfx.air?.localDate?.hour??12
    obj.children[0].rotation.z=-t*Math.PI/6
    obj.children[1].rotation.z=-(t%1)*Math.PI*2
  })
}

function finish(m:Batch){
  const rnd=random(1704)
  // Stone facing, sconces and deep inset panels behind the chairs.
  m.frame(1.233,0,7.564,-Math.PI/2,()=>{
    for(const s of [-1,1]){
      for(let i=0;i<18;i++){
        const mid=(rnd()-.5)*.324
        for(const [l,r] of [[-.36,mid],[mid,.36]])
          m.box(1.208*s+(l+r)*.5,y+.066+i*.122,.004,r-l-.007,.117,.084+rnd()*.064,
            tint(i%3?0x99887c:0xb4aa90,.681+rnd()*.754),STONE)
      }
      m.box(1.677*s,2.034,0,.253,2.279,.235,cream)
      m.box(1.677*s,2.769,.153,.077,.223,.087,brass,STEEL)
      m.box(1.677*s,2.894,.179,.165,.121,.104,0xffedca,LIGHT)
    }
    m.box(-1.225,y+1.097,.114,.197,.297,.045,oil,STEEL)
    for(const a of [-1,1])m.box(-1.225,y+1.097+a*.05,.146,.041,.047,.026,a>0?0xffe4aa:metal,a>0?LIGHT:STEEL)
  })
  for(const [x,v,a,w] of [[-4.207,16.315,Math.PI,4.524],[-3.763,4.491,0,3.644],[1.268,10.73,-Math.PI/2,2.944]]){
    m.frame(x,2.381,v,a,()=>{
      m.box(0,0,.03,w,.943,.097,earth,WOOD)
      m.box(0,0,.096,w-.087,.867,.045,0x62584d)
      m.box(0,.238,.128,w-.179,.29,.049,0x807566)
      for(const side of [-1,1]){
        m.box(.354*w*side,.021,.157,.508,.543,.032,oil)
        m.box(.354*w*side,.021,.182,.426,.456,.031,0xa89e83)
      }
      m.box(0,.511,.156,w+.047,.096,.409,cream)
      m.box(0,.459,.333,w-.041,.023,.054,0xffdfae,LIGHT)
    })
  }
  m.box(.461,2.144,16.312,1.328,1.362,.106,ash)
  m.box(.461,2.144,16.241,1.222,1.252,.077,0xe3d9c1)
  for(let i=0;i<5;i++){
    const x=.076+i*.187,h=1.857+.684*rnd()
    m.tube([x,1.518,16.197],[x+.019,h,16.196],.012,.006,earth,6,WOOD,false)
    m.box(x,h,16.172,.147,.204+.136*rnd(),.045,i%2?0xb1a990:0xb1af7f)
  }
}

function curve(site:CampusProps,m:Batch){
  m.slab(lobbyCut,y,0x767774,TILE)
  m.slab(well,foyerHead,cream,PANEL,[],true)
  for(const [a,b,w,yaw] of segments(well,true)){
    m.box((a[0]+b[0])*.5,4.734,(a[1]+b[1])*.5,w+.011,2.648,.128,quartz,PANEL,yaw)
    m.box((a[0]+b[0])*.5,3.43,(a[1]+b[1])*.5,w+.041,.226,.177,cream,STEEL,yaw)
  }
  for(const u of [-7.66,-3.57])for(const v of [6.31,9.54])
    m.post(u,foyerHead-.04,v,.05,.133,0xfff1d1,9,.122,LIGHT)
  const n=15
  const step=(i:number,s:number,h:number):V=>{
    const [u,v]=heightStep(i/n,s)
    return [u,h,v]
  }
  for(let j=0;j<n;j++){
    const bottom=y+(loftY-y)*j/n,top=bottom+(loftY-y)/n
    const p=(s:number,h:number)=>step(j,s,h),q=(s:number,h:number)=>step(j+1,s,h)
    m.quad(p(stairHalf,top),p(-stairHalf,top),q(-stairHalf,top),q(stairHalf,top),0xc6b6a4,CARPET)
    m.quad(p(stairHalf,bottom),p(-stairHalf,bottom),p(-stairHalf,top),p(stairHalf,top),0xab9d8a,CARPET)
    m.tube(p(stairHalf,top),p(-stairHalf,top),.019,.019,0xafa08d,6,STEEL)
    for(const side of [-1,1]){
      const path=(side>0?1:-1)*stairHalf
      const a=p(path,top),b=q(path,top)
      if(side>0)m.quad(a,b,q(path,y-.043),p(path,y-.043),earth,WOOD)
      else m.quad(b,a,p(path,y-.043),q(path,y-.043),earth,WOOD)
      m.tube(p(path,bottom+.938),q(path,top+.938),.035,.035,cream,7,STEEL)
      const k=side*stairHalf
      for(const f of [0,.5]){
        const [u,v]=heightStep((j+f)/n,k)
        m.post(u,bottom,v,.955,.017,cream,6,.017,STEEL)
      }
    }
  }
  const x=(loftStop+stairX)/2,w=loftStop-stairX
  m.box(x,loftY-.117,(loftMin+loftMax)/2,w,.188,stairHalf*2,cream,PANEL)
  m.box(x,2.114,loftMin,w,2.398,.126,quartz,PANEL)
  for(const p of [stairX,loftStop])m.box(p,2.114,stairZ-stairR,.238,2.398,stairHalf*2+.024,quartz,PANEL)
  m.box(stairX,3.468,loftMax,.224,5.125,.23,cream)
  m.box(stairX,3.468,loftMax+.114,.086,5.129,.032,metal,STEEL)
  m.box(stairX,2.876,loftMax+.187,.118,.234,.148,0xffedcc,LIGHT)
  m.box(stairX,2.709,loftMax+.179,.137,.082,.153,brass,STEEL)
  m.box(x,loftY-.023,(loftMin+loftMax)/2,w,.047,stairHalf*2,0xc8baa3,CARPET)
  for(const edge of [loftMin,loftMax]){
    m.box(x,loftY+.931,edge,w,.072,.075,cream,STEEL)
    m.box(x,loftY-.098,edge,w,.217,.077,cream)
    for(let j=0;j<=19;j++)m.post(stairX+w*j/19,loftY,edge,.942,.023,cream,6,.023,STEEL)
  }
  m.box(loftStop,loftY+1.218,stairZ-stairR,.166,2.529,1.711,linen,WOOD)
  m.box(loftStop-.09,loftY+1.069,stairZ-stairR,.047,2.141,1.078,earth,WOOD)
  m.frame(loftStop-.131,loftY,stairZ-stairR,-Math.PI/2,()=>{
    m.box(0,1.616,0,.769,.199,.053,oil)
    site.gfx.poster.sign(m,'RESIDENTS',0,1.619,.031,.695,.115,0,oil,cream)
    m.box(.417,1.011,0,.146,.056,.254,ash,STEEL)
  })
}

function entry(site:CampusProps,m:Batch){
  const rnd=random(17244)
  const stones=[0xa16e48,0x926050,0x95683c,0x725f52,0xab8158,0xad8864,0x835e4b,brick]
  for(const v of entryPiers)m.frame(door-1.216,heightsBase,v,-Math.PI/2,()=>{
    m.box(0,1.22,0,.626,2.488,.626,0x715d4b,STONE)
    for(let k=0;k<4;k++)m.frame(0,0,0,k*Math.PI/2,()=>{
      for(let j=0;j<17;j++){
        const mid=(rnd()-.5)*.313
        for(const [a,b] of [[-.32,mid],[mid,.32]])
          m.box((a+b)/2,j*.145+.061,.324,b-a-.014,.128,.042+rnd()*.018,stones[Math.floor(rnd()*stones.length)],STONE)
      }
      if(k!==0)return
      m.post(0,1.551,.424,.442,.084,ash,10,.084,STEEL)
      for(const dy of [1.787,1.832,1.955])m.post(0,dy,.424,.019,.087,0xffe9ce,10,.087,LIGHT)
    })
  })
  for(const i of [0,2]){
    const a=entranceWindow[i][1],b=entranceWindow[i+1][1],v=(a+b)*.5
    m.box(door,y+.214,v,.169,.429,b-a,earth,STONE)
    m.box(door,3.219,v,.126,.218,b-a,quartz,STEEL)
    m.box(door,2.082,v,.065,.063,b-a,oil,STEEL)
    const n=i?2:3
    for(let k=0;k<=n;k++)m.box(door,2.131,a+k*(b-a)/n,.134,2.094,.07,metal,STEEL)
  }
  m.box(door-.611,y-.004,z,1.312,.071,2.387,ash,STONE)
  m.box(door-.351,y+.037,z,1.091,.027,1.919,0x42463f,CARPET)
  m.box(door,3.181,z,.168,.284,2*wide+.12,cream,STEEL)
  m.box(door-.108,3.131,z,.061,.071,.366,oil,STEEL)
  m.box(door-.625,3.24,z,.162,.073,1.334,0xfff5df,LIGHT)
  for(const k of [-1,1]){
    m.box(door-.107,1.964,z+1.13*k,.086,.249,.143,oil)
    m.box(door-.161,1.964,z+1.13*k,.032,.134,.112,0x316489)
  }
}

function movingGlass(site:CampusProps){
  const clear=new MeshPhongMaterial({color:0x7b9594,transparent:true,opacity:.225,depthWrite:false,side:DoubleSide})
  const unit=new Group(),yaw=garageYaw-Math.PI/2,[x,b]=at(door,z)
  unit.rotation.y=yaw;unit.position.set(x,y,b)
  unit.name='Waterloo Heights entrance'
  const fixed=new Batch()
  for(const i of [0,2]){
    const a=entranceWindow[i][1]-z,c=entranceWindow[i+1][1]-z
    fixed.face((a+c)/2,1.336,0,c-a,1.968,cream)
  }
  unit.add(fixed.mesh(clear,false))
  const sliding=[-1,1].map(side=>{
    const m=new Batch(),glass=new Batch(),w=wide-.015
    for(const k of [-1,1])m.box(k*(w*.5-.03),1.056,0,.061,2.114,.069,metal,STEEL)
    for(const h of [.104,1.091,2.061])m.box(0,h,0,w,.105,.076,metal,STEEL)
    m.box(-side*(w*.5-.037),1.087,.068,.057,.472,.083,oil,STEEL)
    glass.face(0,1.075,0,w,2.05,cream)
    const obj=new Group()
    obj.add(m.mesh(site.gfx.walls),glass.mesh(clear,false))
    unit.add(obj)
    return {obj,side}
  })
  let t=0
  const pose=()=>{for(const {obj,side} of sliding)obj.position.set((wide*.5+t*wide)*side,0,.063)}
  pose()
  unit.visible=false
  site.group.add(unit)
  site.animate((dt,p)=>{
    unit.visible=(p.x-x)**2+(p.z-b)**2<124**2
    if(!unit.visible&&t===0)return
    const [u,v]=garageLocal(p.x,p.z)
    const open=Math.abs(u-door)<3.901&&Math.abs(v-z)<2.532&&p.y<2.74
    const next=Math.min(1,Math.max(0,t+dt*(open?3.13:-1.57)))
    if(t!==next){t=next;pose()}
  })
}

const seats=[[-4.651,4.992,2],[-2.897,4.992,2],[.473,9.214,0],[.473,10.919,0],[-3.257,15.545,1],[-5.169,15.545,1]]
const facing=(i:number)=>i===2?0:i?Math.PI:-Math.PI/2
function sitting(site:CampusProps,m:Batch){
  // Three pairs of chocolate-coloured lounge chairs, with a short lamp
  // table between the arms and a flower table next to the lift.
  for(const [u,v,k] of seats)m.frame(u,y,v,facing(k),()=>{
    m.box(0,.261,0,.888,.383,.796,brown,UPHOLSTERY)
    m.box(0,.411,.058,.733,.136,.691,0x765042,UPHOLSTERY)
    m.box(0,.547,-.336,.948,.794,.221,brown,UPHOLSTERY)
    for(const side of [-1,1]){
      m.box(.451*side,.434,-.032,.161,.433,.847,0x583c31,UPHOLSTERY)
      for(const k of [-1,1])m.post(.399*side,.003,.34*k,.133,.041,oil)
    }
  })
  for(const [u,v] of [[-3.774,5.012],[.481,10.069],[-4.211,15.561]]){
    m.post(u,y,v,.574,.143,brown)
    m.post(u,y+.556,v,.066,.312,earth,11,.314,WOOD)
    m.post(u,y+.631,v,.512,.031,oil)
    m.post(u,y+1.124,v,.254,.193,0xffdb98,10,.138,LIGHT)
  }
  for(const side of [-1,1]){
    const v=7.571+side*.398
    m.box(1.302,y+1.085,v,.124,2.176,.777,ash,STEEL)
    m.box(1.194,y+1.083,v,.062,.301,.923,0xd1cabc,STEEL)
  }
  m.box(1.212,y+2.262,7.573,.074,.163,2.079,linen,STEEL)
  m.frame(1.164,y+2.252,7.573,-Math.PI/2,()=>{
    site.gfx.poster.sign(m,'Elevator',0,0,0,.931,.125,0,linen,oil)
  })
  for(const [x,z] of [[-.282,12.867],[-8.442,15.773]]){
    m.post(x,y,z,.482,.182,quartz,10,.234,STONE)
    for(let j=0;j<8;j++){
      const a=j*2.399,u=x+.263*Math.cos(a),v=z+.263*Math.sin(a)
      m.tube([x,y+.381,z],[u,y+1.13+.339*Math.cos(j),v],.026,.076,0x496b36)
      m.post(u,y+1.093+.339*Math.cos(j),v,.231,.133,j%2?0x687e43:0x587641,6,.028)
    }
  }
}

export function heightsFoyer(site:CampusProps){
  const [x,b]=heightsCentre,bar=site.physics.outdoor
  fixture(site,[x,b],garageYaw,m=>{entry(site,m);curve(site,m);stairWall(m);sitting(site,m);finish(m)},0)
  movingGlass(site)
  clock(site)
  for(const v of entryPiers)bar.box(...at(door-1.216,v),.662,.658,garageYaw,.703,2.561)
  for(const i of [0,2])bar.line(at(...entranceWindow[i]),at(...entranceWindow[i+1]),.082,.263,3.463)
  for(const side of [-1,1]){
    for(let i=0;i<15;i++){
      const from=heightStep(i/15,side*stairHalf),to=heightStep((i+1)/15,side*stairHalf)
      bar.line(at(...from),at(...to),.046,.789,y+(loftY-y)*(i+1)/15+1.001)
    }
  }
  for(const v of [loftMin,loftMax])bar.line(at(stairX,v),at(loftStop,v),.051,loftY-.216,loftY+1.017)
  bar.line(at(stairX,loftMin),at(loftStop,loftMin),.079,.706,loftY)
  bar.line(at(stairX,loftMin),at(stairX,loftMax),.119,.706,loftY-.19)
  bar.box(...at(stairX,loftMax),.234,.251,garageYaw,.711,5.383)
  bar.line(at(loftStop,loftMin),at(loftStop,loftMax),.119,.706,loftY)
  bar.line(at(door+.299,3.201),at(door+.299,9.522),.113,.655,foyerHead)
  bar.line(at(door+.299,3.406),at(stairX,3.406),.143,.655,foyerHead)
  bar.line(at(loftStop,loftMin),at(loftStop,loftMax),.104,.706,foyerHead)
  for(const [u,v,k] of seats){
    const yaw=garageYaw+facing(k),p=at(u,v)
    site.seat(p[0],y,p[1],yaw)
    bar.box(...p,1.031,.891,yaw,y-.06,.998,false)
  }
  for(const [u,v] of [[-3.774,5.012],[.481,10.069],[-4.211,15.561],[-.282,12.867],[-8.442,15.773]])
    bar.circle(...at(u,v),.312,y-.086,1.317)
  for(const [u,v] of [[door-1,z],[-3.774,5.012],[.481,10.069],[-4.211,15.561],[-5.128,9.306]]){
    const [a,b]=at(u,v)
    site.gfx.air?.add(a,3.107,b,5.687,.93,false)
  }
}

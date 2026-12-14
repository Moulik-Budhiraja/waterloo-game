import {balconyFace} from './eng-poets-deck.ts'
import {BRICK,GLASS,LIGHT,PAINT,PLASTER,ROOF,SLATS,STEEL,STONE,tint,type Batch} from './mesh.ts'
import {aperture} from './aperture.ts'
import type {Assembly} from './data.ts'
import {universityGlass} from './eng-court.ts'
import {earthLocal} from './eng-east-plan.ts'
import {setback} from './eng-setback.ts'
import {pollock,pollockStair,wright,wrightEast} from './eng-south-plan.ts'
import {pollockDrive} from './eng-pollock-court.ts'
import {backpans,facadeOpenings} from './eng-windows.ts'
import {half,pi} from './furniture.ts'
import {distSq,random,type Pt,type Ring} from './geo.ts'
import {openings} from './joints.ts'
import {edgeFrame,type Edge,type Layout,type Plan} from './layout.ts'

const sandstone=0xc3a886,buff=0xbfa07e,slab=0xd2c9b8,cream=0xece8df,iron=0x423d37
const close=(x:number,y:number,r=.039)=>Math.abs(x-y)<r
const between=(x:number,a:number,b:number)=>x>=a&&x<=b
const blank:Ring=[]

// The twelve-foot module is continuous past room partitions in Wright.
// Level one has a solid west end where the passage reaches room 1501.
function wrightLights(e:Edge,n:number,data:Assembly|undefined){
  const {x,z,length:w}=e
  if(close(x,70.529)||close(x,94.127)){
    const openings:Pt[]=[]
    for(let k=-1;k<13;k++){
      const centre=323.166+k*3.6576,t=Math.abs(centre-e.a[1]),r=n===1?.838:.784
      if(centre<Math.min(e.a[1],e.b[1])+.79||centre>Math.max(e.a[1],e.b[1])-.79)continue
      openings.push([t-r,t+r])
    }
    return openings.sort(([a],[b])=>a-b)
  }
  if(w>55&&(close(z,305.29)||close(z,325.966))){
    const lo=n===1?(z<310?12.613:7.884):-2.697
    const out:Pt[]=[]
    for(let j=0;j<20;j++){
      const X=2.512+3.6576*j
      // The north wall has masonry piers between individual sashes.
      // The first pair in 1501 is beside the high end of the aisle.
      const T=Math.abs(X-e.a[0]),R=z<310?.838:1.578
      if(X-R<lo||X>68.966)continue
      if(T-R>=0&&T+R<w)out.push([T-R,T+R])
    }
    return out.sort(([a],[b])=>a-b)
  }
  if(close(x,-2.829)&&n===1)return blank
  if(close(z,304.469)&&w>28)return [[.118,w-.118]]
  if(z<301.1&&x>145.82||close(x,150.554))return blank
  if(close(z,369.36)||close(z,373.751))return blank
  if(w>20&&z>313&&n===3)return [[0,w]]
  return facadeOpenings(data,e,(close(z,304.469)||close(x,-2.829))?.197:.282,.57)
}

// Separate the low ribbon over the lounge from the taller turret and
// the curtain wall of the bridge. The concrete bands return around the
// piers, with a deep shadow line under the upper fascia.
function pollockLights(e:Edge,n:number,data:Assembly|undefined){
  const {x,z,length:w}=e
  if(close(x,121.795)&&z<225||close(x,150.554)||z>300.01&&x>150.55)return blank
  if(close(x,120.942)||close(x,124.331)||close(z,275.164)&&x<124.34)return blank
  if(close(x,133.811)&&n===4&&z>277)return [[.065,w-.073]]
  if(close(x,129.473)||close(z,207.629)||close(x,123.147)&&n===1)return blank
  if(x<132.031&&between(z,276.86,286.904))return blank
  if(x<130.297&&between(z,274.909,276.895)&&n>=2)return blank
  if(x<135.492&&between(z,280.92,286.432)&&n===2)return blank
  if(close(x,135.503)&&z>281&&n>=2)return [[0,w]]
  if(x<135.812&&between(z,280.991,286.33)&&n===1)return blank
  if(z>296&&x<150&&n===4)return [[0,w]]
  if(z>296||w<.658)return blank
  if(z>=287.31&&z<=296&&n>2)return [[0,w]]
  if(z>280.4&&z<287.31&&x>141&&x<145.812&&n<=2)return [[0,w]]
  if(z>268&&z<281.161){
    if(close(x,130.174))return [[0,w]]
    if(n<3&&(z<274.9&&x<133&&w>2||close(z,274.953)))return [[0,w]]
  }
  if(n===4&&w>4&&x<158)return [[.106,w-.106]]
  if(n===3&&close(x,153.799))return [[.347,w-.347]]
  if(n>=3&&close(z,287.31))return [[0,w]]
  if(between(z,233.513,256.391)&&x<=134.98&&n<=2)return blank
  if(n===3&&x<128&&w>8)return [[.423,w-.423]]
  if(close(x,165.81)&&n<3&&w>15){
    const spans:Pt[]=[]
    for(let t=1.547;t<w-1.218;t+=5.837)spans.push([t,Math.min(t+2.391,w-.396)])
    return spans
  }
  if(z<229&&between(x,126,153)&&w>=6)return facadeOpenings(data,e,.197,.421)
  return facadeOpenings(data,e,.251,.687)
}

function face(m:Batch,g:Batch,e:Edge,plan:Plan,cp:boolean,n:number,annex:boolean,detail:boolean,yaw:number){
  const {x,z,length:w,yaw:a}=e,s=cp?pollock:wright
  if(cp&&!annex&&balconyFace(m,e,n))return
  const assembly=plan.data.assembly?.[s.ref+'-'+n]
  const ledge=cp&&n>=3&&z>=287&&x<150.909
  const stair=cp&&x>150.5&&z>299.39
  const floor=annex&&cp?wright.base+wright.stops[n-1]:s.base+s.stops[n-1]
  const next=annex&&cp&&n===1?wright.base+wright.stops[1]:s.base+s.stops[n]
  const low=n===1?floor-1.741:floor-.353
  const rooftop=cp&&n===4
  const western=cp&&n===4&&x<132.531&&between(z,265.778,278.092)
  const drive=!cp&&close(z,304.469)&&w>28
  const portico=cp&&x<146&&z>265.22
  const duct=!cp&&n===3&&between(x,116.173,146.27)
  const top=duct?11.923:western?17.188:cp&&z<227.51&&n===3?13.653:
    cp&&n===3&&x<132.965&&between(z,233.5,256.391)?14.266:next-.01
  const high=cp&&n===1&&z>268.019&&z<281.059&&x<132.611
  const doorway=cp&&(close(z,287.082)&&x>140&&x<146||close(z,285.059)&&close(x,144,2))
  const glass=(cp?pollockLights(e,n,assembly):wrightLights(e,n,assembly))
  const masks=backpans(assembly,e,cp?.483:.596)
  const seed=random(Math.round(161*x+771*z+317*n))
  const mullion=drive?0x424344:cp?iron:0xb9bab5
  const brick=drive?0x45403f:portico?0xb2a797:cp?sandstone:buff
  const vertical=Math.abs(Math.sin(a))>.7
  const wing=!cp&&(close(x,94.127)||close(x,70.529))
  const sill=floor+(drive?.458:high?1.073:doorway?.071:ledge?.744:wing?.939:.977)
  const head=floor+(drive?3.202:duct?2.184:western?2.3:high?3.343:doorway?3.517:ledge?3.011:cp?2.85:2.853)
  m.frame(x,0,z,a,()=>{
    const panel=(left:number,right:number,base:number,h:number,c=brick,kind=BRICK)=>{
      if(right-left<.002||h-base<.002)return
      const u=(left+right-w)/2,W=right-left+.013,H=h-base+.017,y=(base+h)/2
      m.face(u,y,.045,W,H,c,kind)
      if(detail)m.face(u,y,-.134,W,H,cream,PLASTER,pi)
    }
    let last=0
    for(const [l,u] of glass){
      if(u<=l+.06)continue
      panel(last,l,low,top)
      panel(l,u,low,sill,ledge?slab:brick,ledge?STONE:BRICK)
      panel(l,u,head,top,cp?slab:brick,cp?STONE:BRICK)
      last=u
      const count=Math.max(1,Math.round((u-l)/(wing?1.713:ledge?1.599:cp?1.274:1.552)))
      const width=(u-l)/count,h=head-sill,y=(head+sill)/2
      for(let j=0;j<count;j++){
        const mid=l+width*(j+.5),X=mid-w/2
        const hidden=masks.some(([start,end])=>mid>=start-.014&&mid<=end+.014)
        const window=detail&&!hidden&&(!cp||!stair)
        if(window)g.face(...m.world(X,y,-.04),width,h,drive?0x485359:portico?0x677074:0x91abb2,universityGlass,yaw+a)
        else{
          m.face(X,y,-.042,width+.012,h+.012,tint(cp?0x5a5955:0x758388,.734+seed()*.376),GLASS)
          if(detail)m.face(X,y,-.069,width+.01,h+.01,0x716c62,PAINT,pi)
        }
        if(!detail)continue
        m.box(X-width/2+.028,y,-.039,.061,h,.121,mullion,STEEL)
        if(j===count-1)m.box(X+width/2-.031,y,-.039,.062,h,.121,mullion,STEEL)
        if(doorway||wing||!cp&&width>1.359)
          m.box(X,y,-.036,.036,h,.124,mullion,STEEL)
        for(const y0 of [sill,head-.423,head])
          m.box(X,y0,-.032,width,.056,.138,mullion,STEEL)
        if(!cp)m.box(X,sill+.511,-.032,width,.044,.125,mullion,STEEL)
      }
      if(detail){
        for(const t of [l,u])m.box(t-w/2,y,0,.062,h,.327,cp?brick:slab,STONE)
        m.box((l+u-w)/2,head-.011,-.015,u-l,.032,.295,iron,STEEL)
        m.box((l+u-w)/2,sill-.022,.027,u-l+.107,.065,.461,cp?slab:cream,STONE)
      }
    }
    panel(last,w,low,top)
    if(drive){
      m.box(0,top-.42,.071,w+.084,.871,.45,0xc8c8bf,STONE)
      m.box(0,top-.887,.058,w+.049,.143,.476,0x37373a,STEEL)
      m.box(0,top-.011,.063,w+.095,.084,.467,0x414549,STEEL)
      if(detail)for(let t=1.773;t<w;t+=3.6576)
        m.box(t-w/2,(floor+head)/2,.104,.136,head-floor+.162,.341,0xbbb6ac,STONE)
    }
    if(cp&&w>1.371&&!stair&&(ledge||rooftop||z>266&&x>134&&n>1)){
      const fac=western?.955:rooftop?1.308:ledge?.628:.447
      m.box(0,top-fac*.5,.046,w+.121,fac,.337,slab,STONE)
      if(detail){
        m.box(0,top-fac-.017,.047,w,.036,.338,0x776c60,STEEL)
        const count=Math.round(w/3.671)
        for(let j=1;j<count;j++)m.box((j/count-.5)*w,top-fac/2,.224,.015,fac,.018,0xada89b)
      }
    }
    if(!cp&&n===1&&w>3)m.box(0,floor+.117,.043,w,.275,.071,0x9b9589,STONE)
    if(!cp&&w>5&&z>310&&n===3&&vertical&&wing)
      m.box(0,top-.224,.059,w,.261,.231,0xc1b397,STONE)
    if(!detail||w<.513)return
    if(rooftop||!cp&&n===3||cp&&n===3&&z<227.516)m.box(0,top-.044,.017,w+.065,.085,.256,iron,STEEL)
  })
}

function cap(m:Batch,outline:Ring,h:number,detail:boolean){
  m.slab(outline,h,0x8b8980,ROOF)
  for(const {x,z,length:w,yaw:a} of edgeFrame(outline)){
    m.box(x,h+.077,z,w+.026,.154,.164,0xb6af9f,STONE,a)
    if(detail)m.box(x,h+.162,z,w+.058,.049,.204,0x85847a,STEEL,a)
  }
}

function highBay(m:Batch,cp:boolean,detail:boolean){
  function penthouse(x:number,z:number,u:number,v:number,bottom:number,top:number){
    const w=u-x,d=v-z,h=top-bottom,X=(x+u)/2,Z=(z+v)/2
    m.box(X,bottom+h/2,Z,w,h,d,0x968e81,SLATS)
    m.box(X,top-.057,Z,w+.144,.119,d+.117,0x85857a,ROOF)
    if(!detail)return
    for(const s of [x,u]){
      m.box(s,bottom+.157,Z,.164,.336,d+.047,0x797468,STEEL)
      for(let j=0;j<d;j+=2.46)m.box(s,bottom+h/2,z+j,.147,h-.073,.048,0xbdb6a4,STEEL)
    }
  }
  if(cp){
    m.box(145.064,18.154,292.634,24.994,.213,16.734,slab,STONE)
    m.box(145.067,18.285,292.634,25.036,.062,16.841,0x7f7b71,ROOF)
    m.box(121.04,13.943,244.663,23.124,.619,20.901,sandstone,BRICK)
    m.box(121.041,14.25,244.655,23.149,.069,20.916,0x94948e,ROOF)
    m.box(120.471,14.662,245.341,20.47,.793,2.183,0xa3a19b,SLATS)
    m.box(144.938,18.214,266.926,24.994,.182,34.627,0xc5bfad,STONE)
    m.box(126.741,16.967,271.788,11.515,.431,12.638,0xbdb39f,STONE)
    m.box(126.741,17.188,271.788,11.563,.049,12.681,0x8a8981,ROOF)
    m.box(131.002,18.166,264.406,3.072,.224,3.47,slab,STONE)
    m.box(132.453,17.598,271.79,.137,1.288,12.61,slab,STONE)
    m.box(132.809,17.976,280.649,.771,.574,6.083,slab,STONE)
    m.box(133.345,17.195,239.093,1.834,2.107,23.334,slab,STONE)
    m.box(137.214,17.484,227.764,9.463,1.57,1.745,slab,STONE)
    penthouse(123.866,230.473,132.623,235.419,13.591,15.963)
    return
  }
  // The long lantern is lower than the lift headhouses. The east
  // section has a separate high roof and a lower mechanical link.
  penthouse(40.113,315.746,45.176,320.32,13.092,16.884)
  penthouse(72.572,307.479,76.624,310.133,13.093,16.562)
  penthouse(72.473,309.316,84.099,315.827,13.092,16.563)
  penthouse(70.457,315.765,79.854,321.442,13.091,16.567)
  penthouse(79.756,315.751,84.534,318.018,13.092,16.548)
  penthouse(103.074,306.685,116.137,330.729,13.096,15.296)
  penthouse(99.572,324.199,103.261,328.434,13.059,14.777)
  penthouse(116.146,315.208,146.051,317.136,9.244,11.617)
  // Paired ventilation banks rise above the otherwise flat two-storey
  // roof opposite the Pollock sculpture.
  for(const x of [127.931,134.116]){
    penthouse(x-1.938,311.514,x+1.94,313.641,9.232,13.114)
    m.box(x,9.927,314.144,4.741,1.419,1.922,0x9c9c97,STEEL)
    if(detail)for(const t of [-1.209,0,1.209]){
      m.post(x+t,9.282,311.484,3.719,.376,0x979c9b,14,.392,STEEL)
      m.post(x+t,12.91,311.484,.358,.461,0x797a78,14,.472,STEEL)
      m.post(x+t,13.239,311.484,.05,.383,0x353839,14,.403,STEEL)
    }
  }
  m.box(131.159,11.871,318.779,30.238,.159,4.166,0x8a8b82,ROOF)
  m.box(82.238,14.014,344.824,4.931,1.867,40.535,0xb9bbb8,STEEL)
  m.box(82.238,15.014,344.824,5.341,.167,41.516,0x7c817e,ROOF)
  m.box(82.19,13.257,319.798,5.567,.297,5.773,0xaea99d,SLATS)
  if(detail)for(let k=0;k<22;k++)for(const x of [79.757,84.713]){
    const z=325.646+k*1.817
    m.box(x,14.325,z,.076,1.022,1.759,0x819498,GLASS)
  }
}

// The lounge roof stops below the upper parapet, as seen in the two
// distinct decks on the survey strip through the campus drive.
function eastRoof(r:Ring):Ring{
  const p:Ring=[]
  for(const e of edgeFrame(r)){
    const [[x,z],[u,v]]=[e.a,e.b],a=x>=132.453,b=u>=132.453
    if(a)p.push(e.a)
    if(a!==b)p.push([132.453,z+(v-z)*(132.453-x)/(u-x)])
  }
  return p
}

function doors(m:Batch,cp:boolean,detail:boolean){
  if(cp){
    m.box(143.543,5.213,287.576,5.032,.491,1.253,slab,STONE)
    for(const x of [141.197,145.881])m.box(x,3.431,287.545,.316,3.466,1.318,slab,STONE)
    if(detail)m.box(143.542,4.949,287.777,1.064,.044,.243,0xfff4d7,LIGHT)
    // The raised Lot A walkway meets a glazed end panel on the south
    // stair. The current construction barrier sits outside these doors.
    m.frame(159.544,10.023,304.819,0,()=>{
      m.box(0,1.305,0,3.524,2.647,.135,iron,STEEL)
      for(const s of [-1,1]){
        m.box(s*1.419,1.261,.073,.541,2.361,.029,0x425151)
        m.box(s*.557,1.119,.098,.994,2.002,.04,0x506263)
        if(detail){
          m.box(s*.152,1.043,.156,.044,.439,.097,cream,STEEL)
          m.box(s*.554,.191,.134,1.048,.251,.051,slab,STEEL)
        }
      }
    })
    pollockDrive(m,detail)
    return
  }
  // South stair and canopy between the white sash and the lift end.
  for(const [x,z,w,a,y] of [[87.169,313.711,4.253,pi,1.697],[71.705,310.084,2.316,pi,1.697],
    [144.349,298.967,3.116,-half,1.697],[-2.835,314.817,5.336,-half,5.471]]){
    m.frame(x,y,z,a,()=>{
      m.box(0,2.935,.839,w,.286,1.978,0x484b49,STEEL)
      if(detail){
        m.box(0,3.095,.847,w+.087,.081,2.01,cream,STEEL)
        for(const s of [-1,1]){
          m.box(s*(w/2-.123),1.336,1.511,.137,3.083,.138,iron,STEEL)
          m.box(s*(w/2-.376),2.774,1.196,.336,.063,.124,0xfff7d9,LIGHT)
        }
      }
    })
  }
}

export function engineeringSouthSkin(m:Batch,g:Batch,l:Layout,plan:Plan,detail:boolean){
  const cp=l.b.ref==='CPH',s=cp?pollock:wright,N=s.stops.length-1
  const sets=Array.from({length:N},(_,i)=>{
    const n=i+1,p=s.outline(n)
    const outline=!cp&&n===1?p.slice(0,-3):p
    return cp&&n<3?[outline,pollockStair]:!cp&&n===3?[outline,wrightEast]:[outline]
  })
  m.frame(l.origin[0],0,l.origin[1],l.yaw,()=>{
    for(let n=1;n<=N;n++){
      const plates=sets[n-1],gates=openings(l,n)
      for(const [i,ring] of plates.entries())for(const e of edgeFrame(ring)){
        const a=m.indices.length,b=g.indices.length
        face(m,g,e,plan,cp,n,i>0,detail,l.yaw)
        for(const d of gates){
          if(distSq(...earthLocal(d.x,d.z),e.a,e.b)>.003)continue
          const h=d.height?d.height+.074:2.793
          aperture(m,a,d,.657,h)
          aperture(g,b,d,.657,h)
        }
        if(!cp&&n===1&&close(e.z,305.29)&&e.length>60){
          const [x,,z]=m.world(-1.232,0,305.29),d={x,z,w:3.181,y:1.69,yaw:l.yaw}
          aperture(m,a,d,.331,2.476)
          aperture(g,b,d,.331,2.476)
        }
      }
      if(n===N)for(const ring of plates){
        if(!cp&&ring===wrightEast){
          cap(m,[...ring.slice(0,5),...ring.slice(12)],s.roof,detail)
          cap(m,ring.slice(6,11),s.roof,detail)
        }else cap(m,cp?eastRoof(ring):ring,s.roof,detail)
      }
      else{
        const y=s.base+s.stops[n]
        setback(m,plates,sets[n],y-.077,y-.311)
      }
    }
    highBay(m,cp,detail)
    doors(m,cp,detail)
  })
}

import {patioSeat} from './things/restaurant-seating/groups.ts'
import {Batch,BOARD,BRICK,GLASS,LIGHT,PAINT,PLASTER,SLATS,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint,type V} from './mesh.ts'
import {strips,type Edge,type Layout} from './layout.ts'
import type {Signs} from './graphics.ts'
import {SWEET,CLINIC,PHARM,SOWON,HARVEYS,KABOB,ALLEY,ZHANG,IZNA,FARAH,INDIAN,HAKKA,PIZZA,CHUNG,SHINWA,SUBWAY,NURI,westBay,EAST_FRONT,covered} from './plaza.ts'
import type {Physics} from './physics.ts'
import type {CampusProps} from './site.ts'
import {williamsPatio} from './plaza-patio.ts'
import {northColumns,onRow} from './plaza.ts'
import {eastCover,eastObstacles} from './plaza-east-front.ts'
import {shopProps} from './shops-front.ts'
import {local,type Pt} from './geo.ts'

const dark=0x201f21,warm=0xffe4af,red=0xb72624,black=0x131517,white=0xf9f3ec,metal=0xa09d9a
// Allow the whole 75 mm frame and projecting pull to clear the divider.
const clinicDivider=-.387
const colours:Record<number,[string,number,number,number,number?]>={
  [SWEET]:['Sweet Dreams',0xd3c1a1,0x241e1e,1.149,.858],
  [CLINIC]:['Walk-In Clinic',0xefebe4,0x163157,.927,.574],
  [PHARM]:['PHARMASAVE',0xe6e3dd,0xca2732,.989,.981],
  [SOWON]:['SOWON',0xffda16,0x2e180c,.839,.962],
  [HARVEYS]:["HARVEY'S",0xa28f7a,0xf46817,.826,.817],
  [KABOB]:['KaBob HUT',0xa69480,0xa92027,1.801,.462],
  [ZHANG]:['ZHANGLIANG',0xb93925,0xf6f2e0,.877,.796],
  [ALLEY]:['THE ALLEY',0xe6e4dc,0x252931,1.168,.791],
  [IZNA]:['IZNA POKE PLUS',0xf0ece5,0xab2d32,.951,1.117],
  [FARAH]:['FARAH FOODS',0xd52f24,0xffedb6,.911,.775],
  [INDIAN]:['Indian Sweet Master',0x291d1b,0xc62b25,1.017,.98],
  [HAKKA]:['HAKKA + NATION',0x242529,0xdfdbd2,.867,.86],
  [PIZZA]:['CAMPUS PIZZA',0xf8d433,0xe73725,1.506,.976],
  [CHUNG]:['CHUNGCHUN',0xe4e4e2,0x0e1011,1.558,1.014],
  [SHINWA]:['Shinwa Asian Cuisine',0xbd2741,0x221e1d,1.117,.838],
  [SUBWAY]:['SUBWAY',0x009c55,0xeaeae8,1.629,1.001],
  [NURI]:['Nuri Village',0xf7d317,0x29252c,1.42,.984],
  39606023:['YUMMY CHONGQING',0x352634,0xeeeade,.954,.582],
  39606021:['Home Garden',0xfff5db,0x9e1722,.988,.906],
  39606020:['Akkila Dental Clinic',0x2185bd,0xf4eeeb,1.442,.992],
  39606018:['D Spot Dessert Cafe',0x271d1a,0xf7ece5,.992,.984]
}
function overhang(m:Batch,id:number,w:number,h:number,deep:number,outline:Pt[]){
  const left=-w/2,ridge=5.992,z=-7.553
  const siding=0xb6a088,fascia=4.221
  m.box(0,2.76,deep*.5-.15,w,.17,deep+.335,0xb9a68f,BOARD)
  m.box(0,(fascia+2.79)/2,deep-.146,w,fascia-2.68,.312,siding,SLATS)
  for(let i=0;i<11;i++){
    const y=2.794+i*(fascia-2.8)/10.78
    m.box(0,y,deep,w,.127,.083,siding,BOARD)
    m.box(0,y-.052,deep+.05,w,.017,.031,0x6e6053)
  }
  m.box(0,fascia,deep+.04,w,.108,.182,0x544436)
  m.box(0,fascia+.076,deep+.086,w,.078,.124,0x332727)
  m.box(0,2.729,deep-.009,w,.104,.172,0x514137)
  m.box(0,(h+2.628)/2,-.014,w,h-2.628,.128,0x8a684c,BRICK)
  m.box(0,2.613,.036,w,.162,.195,dark)
  m.box(0,-.096,(deep+.356)*.5,w,.227,deep+.364,0xc2b4a1,STONE)
  m.box(0,-.067,deep+.356,w,.183,.172,0xb8a991,STONE)
  for(let j=0;j<Math.round(w/1.56);j++){
    const x=left+(j+.49)*w/Math.round(w/1.56)
    m.post(x,2.643,deep*.656,.044,.107,0x665c51,12)
    m.post(x,2.634,deep*.656,.025,.085,0xffe6b2,12,.084,LIGHT)
    m.box(x,.019,1.361,.008,.011,2.722,0x938371)
  }
  // The frontage has a continuous roof, including over bays with stepped floors.
  const low=fascia+.093,tile=0x543e35
  const back=outline.reduce((t,p)=>Math.min(t,p[1]),0),right=-left
  const start=id===HAKKA?-.331:left,end=id===SWEET?.4:right
  const nearL:V=[left,low,deep+.16],nearR:V=[right,low,deep+.16]
  const highL:V=[start,ridge,z],highR:V=[end,ridge,z]
  const lastL:V=[id===HAKKA?outline[3][0]:left,h,back],lastR:V=[right,h,back]
  m.quad(nearL,nearR,highR,highL,tile,28)
  m.quad(highL,highR,lastR,lastL,tile,28)
  m.box((start+end)/2,ridge,z,end-start,.098,.172,0x483429)
  function closeHip(points:V[],peak:V){
    for(let j=0;j<points.length-1;j++){
      const a=points[j],b=points[j+1]
      m.tri(a,b,peak,tile,28);m.tri(b,a,peak,tile,28)
      m.tube(a,b,.069,.069,0x46352d,6)
    }
  }
  if(id===HAKKA){
    closeHip([lastL,...outline.slice(4).map(([u,v]):V=>[u,h+.03,v]),[left,h,0],nearL],highL)
  }else closeHip([lastL,nearL],highL)
  if(id===SWEET){
    const [u,v]=outline[2]
    closeHip([nearR,[right,h,.04],[u,h+.03,v],lastR],highR)
  }else closeHip([nearR,lastR],highR)
  if(id===SWEET||id===HAKKA){
    const side=id===SWEET?right:left
    m.box(side,3.475,deep/2,.104,1.562,deep+.022,siding,SLATS)
    m.box(side,-.088,deep/2,.118,.178,deep+.086,0xb8a48f,STONE)
  }
  if(id===KABOB||id===HAKKA||id===SWEET||id===ZHANG){
    const crest=id===KABOB?6.012:id===HAKKA?5.651:id===ZHANG?5.23:4.989
    m.tri([left,4.148,deep+.126],[-left,4.148,deep+.126],[0,crest,deep+.126],siding,SLATS)
    const pole:V=[0,crest,deep+.197]
    for(const u of [left,-left]){
      m.tube(pole,[u,4.28,deep+.197],.081,.074,0x372924,6)
      const corners:V[]=[[u,low,deep+.14],[0,crest,deep+.14],[0,ridge,z],u>0?highR:highL]
      if(u>0)corners.reverse()
      m.quad(corners[0],corners[1],corners[2],corners[3],0x66483b,28)
    }
  }
  if(id!==SWEET||w>3.5)for(const x of pillars(id,w)){
    m.post(x,-.112,deep-.213,2.851,.176,0xd0b18f,16,.188,PLASTER)
    m.post(x,-.077,deep-.213,.133,.201,0xbda685,16)
  }
  if(w>5.8){
    m.post(-.164*w,5.48,-5.072,1.092,.133,0x554d43,9,.132,STEEL)
    m.post(-.164*w,6.505,-5.072,.15,.197,metal,11,.157,STEEL)
    if(id%3===0)m.box(.139*w,6.25,-9.11,1.47,1.06,1.33,0x827b76,SLATS)
  }
}
const pillars=(id:number,w:number)=>{
  const p=id===ZHANG?[]:[-w/2+.031]
  if(id===FARAH)p.push(-2.07,2.231)
  else if(id===INDIAN||w>9.62&&id!==ALLEY&&id!==CLINIC)p.push(0)
  if(id===SWEET)p.push(w/2-.061)
  return p
}
export function arcadeProps(phys:Physics,l:Layout,site?:CampusProps) {
  const {id,base}=l.b
  if(l.b.shop)shopProps(phys,l,site)
  if(!l.b.visit||!(covered(id)||onRow(id)))return
  const e=l.edges[l.doors[0].edge]
  if(onRow(id)){
    const {cafe,centers,depth,roof}=northColumns(id,e.length)
    // Cover the underside as well as the projecting sign. A ray parallel
    // to the glazing can enter the soffit without crossing its outer rim.
    const front=roof+(id===39606054?.28:.09)
    const bands=Math.ceil(front/.4)
    for(let i=0;i<bands;i++){
      const point=(x:number)=>local(e.x,e.z,e.yaw,x,(i+.5)*front/bands)
      phys.headers.line(point(-e.length/2),point(e.length/2),front/(2*bands),base+2.22,base+3.71)
    }
    for(const x of centers){
      const p=local(e.x,e.z,e.yaw,x,depth)
      if(cafe&&x>0)phys.outdoor.box(...p,.587,.578,e.yaw,base-.114,2.44)
      else phys.outdoor.circle(...p,.255,base-.118,2.425)
    }
    if(id===39606057){
      const t=l.edges.at(-1)!
      phys.outdoor.circle(...local(t.x,t.z,t.yaw,-t.length/2+.019,.073),.162,base-.118,2.425)
    }
    if(id===39606058)phys.outdoor.box(...local(e.x,e.z,e.yaw,-e.length/2-.134,.669),.738,.656,e.yaw,base-.103,1.097,false)
    if(cafe&&site)williamsPatio(site)
    return
  }
  if(EAST_FRONT.includes(id))return eastObstacles(phys,l,e)
  for(const x of pillars(id,e.length)){
    const p=local(e.x,e.z,e.yaw,x,1.925)
    phys.outdoor.circle(...p,.19,base-.15,2.877,true)
  }
  if(id===ZHANG||id===KABOB){
    const p=local(e.x,e.z,e.yaw,-e.length/2,1.011)
    phys.outdoor.box(...p,.756,2.111,e.yaw,base-.12,2.917,true)
  }
  if(id===CLINIC){
    phys.outdoor.box(...local(e.x,e.z,e.yaw,clinicDivider,1.078),.266,2.161,e.yaw,base-.122,2.89,true)
    phys.outdoor.box(...local(e.x,e.z,e.yaw,4.159,.395),.97,.536,e.yaw,base-.103,.675,false)
  }
  if(id===SWEET){
    for(const x of [-1.608,1.917]){
      const [u,v]=local(e.x,e.z,e.yaw,x,1.011)
      phys.outdoor.box(u,v,1.616,.725,e.yaw,base-.121,1.003,false)
      for(const side of [-1,1]){
        const [a,b]=local(u,v,e.yaw,side*.598,0)
        if(site)patioSeat(site,'sweet',u,v,e.yaw,site.seat(a,base,b,e.yaw-side*Math.PI/2))
      }
    }
  }
}
function sweetSidewalk(m:Batch,signs:Signs,deep:number){
  for(const x of [-1.608,1.917]){
    m.post(x,.02,1.011,.052,.261,0x696d3e,12,.178)
    m.post(x,.027,1.011,.738,.037,0x66802a,8)
    m.post(x,.743,1.011,.053,.381,0x91b539,24,.372,PAINT)
    for(const s of [-1,1]){
      const u=x+s*.598
      for(let k=0;k<3;k++){
        m.box(u,.445,1.011+(k-1)*.122,.384,.032,.099,0x2b2422,WOOD)
        m.box(u+s*.19,.813-k*.076,1.011,.029,.066,.376,0x292322,WOOD)
      }
      for(const q of [-1,1]){
        const z=1.011+.157*q
        m.tube([u-.194,0,z],[u+.187,.462,z],.017,.016,dark,6)
        m.tube([u+.193,0,z],[u-.187,.452,z],.017,.015,dark,6)
        m.tube([u+.17*s,.438,z],[u+.207*s,.852,z],.014,.015,dark,5)
      }
    }
  }
  for(let i=0;i<5;i++){
    const x=-2.111+i*1.084
    m.tube([x,4.477,deep+.204],[x,4.56,deep+.797],.021,.02,dark,6)
    m.tube([x,4.568,deep+.797],[x,4.479,deep+.814],.022,.024,dark,6)
    m.post(x,4.254,deep+.812,.226,.126,0x25272e,12,.051)
    m.post(x,4.244,deep+.812,.021,.109,warm,12,.108,LIGHT)
  }
}
export function arcadeFacade(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs){
  const {id}=l.b,w=e.length,left=-w/2,east=EAST_FRONT.includes(id),deep=2.137
  const d=e.door!,door=left+d.t
  const [name,bg,fg,h,scale=1]=colours[id]
  if(east)eastCover(m,l,e,signs,name,bg,fg)
  else{
    overhang(m,id,w,l.b.h,deep,l.b.p.map(p=>local(0,0,-e.yaw,p[0]-e.x,p[1]-e.z)))
    const mid=id===CLINIC?2.166:id===SWEET?.149:id===IZNA?-.204:0
    const y=id===KABOB?4.361:3.472
    const size=w*scale
    m.box(mid,y,deep+.146,size+.059,h+.06,.223,0x4d4642)
    m.box(mid,y,deep+.241,size+.024,h+.034,.07,bg)
    signs.sign(m,name,mid,y,deep+.281,size,h,0,bg,fg,'shop')
  }
  if(id===KABOB)signs.sign(m,'Persian Cuisine',0,3.147,deep+.151,4.116,.53,0,0x514538,white)
  if(id===ZHANG||id===KABOB){
    m.box(left,1.376,deep/2,.738,2.814,deep+.043,0xb8a78f,SLATS)
    m.box(left,3.463,deep+.04,.75,1.422,.224,0xb8a78f,SLATS)
    for(const v of [-.376,.376])m.box(left+v,2.144,deep+.049,.044,4.31,.127,0xc9b899)
  }
  if(id===CLINIC){
    m.box(clinicDivider,1.378,deep/2,.258,2.763,deep+.028,0xc9b399,PLASTER)
  }
  if(id===ALLEY){
    m.tube([w/2-.085,3.347,deep+.499],[w/2+.086,3.347,deep+.499],.458,.459,black,36)
    m.box(w/2,3.349,deep+.168,.094,.143,.464,dark)
    for(const s of [-1,1]){
      m.tube([w/2+.091*s,3.347,deep+.499],[w/2+.102*s,3.347,deep+.499],.437,.437,0xe7e4df,36)
      signs.sign(m,'Alley disc',w/2+.103*s,3.32,deep+.499,.626,.656,s*Math.PI/2,0xffffff,0x222222,'art')
    }
    signs.sign(m,'OPEN',door+.901,2.089,.162,.493,.201,0,0x211f22,0xfaffff)
  }
  if(id===SWEET)sweetSidewalk(m,signs,deep)
  const art=(name:string,x:number,y:number,w:number,h:number)=>signs.sign(m,name,x,y,.157,w,h,0,0xffffff,0x222222,'art')
  for(const [a,b] of strips(e)){
    const span=b-a,x=(a+b-w)/2
    if(span<.022)continue
    m.box(x,.063,0,span,.136,.173,0x2f2928)
    m.box(x,2.309,.025,span,.063,.166,0x2b2420)
    const n=Math.max(1,Math.round(span/1.452))
    windows.face(x,east?1.196:1.342,.049,span,east?2.194:2.494,east?0x516468:0x8ba3a8,east?166:0)
    for(let j=0;j<=n;j++)m.box(a+span*j/n-w/2,east?1.161:1.345,.056,.056,east?2.284:2.512,.131,dark)
    if(id===SWEET)art(a===0?'Grow local':'Boba waves',x,1.22,span-.084,2.087)
    if(id===CLINIC){
      m.box(x,.711,.095,span,1.278,.031,0xb6c3d0,PLASTER)
      m.box(x,1.351,.139,span,.117,.018,dark)
      for(let j=0;j<=n;j++)m.box(a+span*j/n-w/2,.723,.139,.047,1.251,.067,dark)
      if(a!==0){
        signs.sign(m,'Waterloo Walk-In Clinic',x+span*.295,1.352,.155,span*.349,.109,0,dark,white)
        signs.sign(m,'OPEN',x-span*.313,2.07,.159,.531,.202,0,0x181717,0xbfb6ad)
        m.box(x+span*.321,.274,.394,.936,.553,.538,0x292e31)
        m.box(x+span*.321,.559,.394,.978,.045,.557,0x826449,WOOD)
        for(let i=-4;i<=4;i++)m.box(x+span*.321+i*.102,.273,.669,.014,.53,.036,black)
      }
    }
    if(id===ZHANG&&a!==0&&span>2.7){
      art('Zhangliang 1',x-.576,1.44,.949,1.478)
      art('Zhangliang 2',x+.411,1.44,.924,1.478)
    }
    if(id===IZNA&&a===0)art('Lottery',x-.445,1.22,span*.547,2.183)
    if(id===PHARM||id===HARVEYS||id===HAKKA||id===SHINWA||id===SUBWAY||id===INDIAN){
      const c=id===PHARM?0x94312e:id===HARVEYS?0x9d641c:0x898e91
      m.box(x,.612,.128,span,.034,.017,c)
      m.box(x,.574,.128,span,.012,.017,c)
      if(id===INDIAN||id===HAKKA)m.face(x,.634,.132,span,.681,0x999fa3)
    }
    if(id===PIZZA){
      m.box(x,.217,.127,span,.361,.053,0x363233)
      m.box(x,.913,.125,span,.191,.029,0x9d253b)
      if(a===0){
        const left=-w/2+b-.274
        m.box(left,1.148,.125,.516,2.271,.067,0x39282a)
        art('Pizza deals',left,.766,.439,.709)
        art('Pizza deals',left,1.872,.434,.282)
        for(let k=0;k<3;k++)m.box(x-.565+k*.423,1.646,.14,.374,.187,.012,0xcccac1)
      }else{
        for(let k=0;k<3;k++)m.box(x+(k-1)*.291,1.646,.14,.248,.207,.012,0xf1e8d5)
        signs.sign(m,'OPEN',x,2.048,.163,.627,.212,0,0x1c191c,0xff5241)
      }
    }
    if(id===SHINWA){
      m.box(x,.58,.14,span,1.062,.023,0xb2b4bd,PLASTER)
      m.box(x,.973,.157,span,.021,.017,0x474947)
      for(let i=0;i<n;i++){
        const u=x+(i+.5-n/2)*span/n
        m.box(u+span/n/2,.642,.159,.031,1.156,.031,black)
        signs.sign(m,'SHINWA',u,.88,.16,.351,.1,0,0xb2b4bd,0x35202b)
      }
    }
    if(id===FARAH&&span>1.8){
      for(let k=0;k<Math.round(span/2);k++){
        const u=x+span*((k+.5)/Math.round(span/2)-.5)
        art(k%2?'Market drinks':'Market snacks',u,.558,1.032,.716)
      }
      if(a!==0)signs.sign(m,'OPEN 24 HOURS',x,2.03,.158,1.321,.253,0,0x1f2122,0xff7345)
    }
    if(id===INDIAN&&a===0)for(let q of [-2.14,1.353])art('Mithai glass',q,.654,1.169,.51)
    if(id===39606023){
      m.face(x,1.141,.131,span,.676,0xa5241e)
      if(span>1.81){
        signs.sign(m,'重庆味道',x,1.169,.149,span*.736,.424,0,0xa5241e,0x281311)
        for(const s of [-1,1])art('Chongqing '+(s===1?1:0),x+span*.389*s,1.121,.398,.581)
      }
    }
    if(id===SUBWAY){
      m.box(x,.21,.114,span,.424,.069,0x584b39,BOARD)
      if(a>0){
        m.box(1.943,1.113,.096,1.041,2.192,.044,0x2f3535,GLASS)
        m.box(1.953,.953,.162,.071,.524,.071,metal,STEEL)
        m.box(1.943,.934,.155,.91,.239,.016,0xd5d3cd)
        signs.sign(m,'OPEN',.745,2.046,.171,.473,.177,0,0x263738,0xc0f193)
        for(let j=0;j<2;j++)art('Fresh print '+j,3.257+j*1.02,1.194,.981,1.001)
      }
    }
    if(id===NURI){
      m.box(x,.17,.118,span,.213,.04,0x282525)
      m.box(x,1.181,.109,span,.052,.032,0xe3934e)
      m.box(x,a===0?2.217:1.856,-.097,span,a===0?.137:.842,.061,0xe2d9c5,SLATS)
      for(let j=0;j<n;j++){
        const u=x+((j+.5)/n-.5)*span
        art('Nuri window '+(a>0?0:1+j%3),u,.714,span/n-.06,.874)
      }
      if(a===0)signs.sign(m,'OPEN',door-1.264,2.088,.152,.427,.183,0,0x231a27,0xe94439)
    }
    if(id===SOWON||id===CHUNG||id===HAKKA){
      if(span>2){
        for(let j=0;j<n;j++){
          if(id===HAKKA&&j!==n-1)continue
          const u=x+((j+.5)/n-.5)*span
          art((id===CHUNG?'Dogs ':'Window plate ')+(j%4),u,.851,span/n-.108,1.108)
        }
      }
    }
  }
  if(id===SOWON||id===PHARM||id===HARVEYS||id===IZNA)signs.sign(m,'OPEN',door+(door>.01?-1:1)*(d.w/2+.523),2.028,.153,.716,.258,0,0x1d181b,0xff5637)
  if(!east)m.box(door,2.479,.039,d.w,.274,.11,0x253036,GLASS)
}
export function returnWindow(m:Batch,windows:Batch,e:Edge,l:Layout) {
  const w=e.length
  m.box(0,3.38,0,w,1.63,.24,0xab9277,SLATS)
  m.box(0,3.163,.253,w,1.188,.693,0xc4aa86,SLATS)
  m.box(0,2.594,.34,w,.118,.657,dark)
  const solid=w*.289
  m.box(w/2-solid/2,1.327,0,solid,2.65,.155,0x91614a,BRICK)
  m.box(-solid/2,.109,0,w-solid,.218,.096,black)
  windows.face(-solid/2,1.356,.046,w-solid,2.497,0x82939b)
  for(let j=0;j<=6;j++)m.box(-w/2+(w-solid)*j/6,1.296,.053,.054,2.594,.131,dark)
}

export function hakkaBay(m:Batch,windows:Batch,e:Edge) {
  const n=Math.max(1,Math.round(e.length/3.298)),span=e.length/n
  m.box(0,.322,0,e.length,.652,.205,0xa97252,BRICK)
  m.box(0,3.342,0,e.length,1.739,.195,0xa35932,SLATS)
  m.box(0,2.934,.193,e.length,.138,.571,dark)
  m.box(0,3.972,.083,e.length,.184,.428,black)
  for(let j=0;j<n;j++){
    const u=span*(j+.5-n/2)
    const w=span-.827
    for(let s of [-1,1]){
      m.box(u+s*(span/2-.216),1.591,0,.432,1.934,.192,0x9c5e37,BRICK)
      m.box(u+s*w*.5,1.571,.019,.09,1.944,.138,dark)
    }
    for(let v of [.628,1.362,2.489])m.box(u,v,.031,w,.061,.139,dark)
    m.box(u,1.536,.035,.083,1.9,.115,dark)
    windows.face(u,1.891,0,w,1.115,0x8aa4aa)
    m.box(u,1.004,0,w,.706,.019,0x879395,GLASS)
  }
}

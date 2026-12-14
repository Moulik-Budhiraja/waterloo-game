import {Batch,BOARD,BRICK,LIGHT,PLASTER,SLATS,STEEL,type V} from './mesh.ts'
import {strips,type Edge,type Layout} from './layout.ts'
import type {Signs} from './graphics.ts'
import {lazWindow,northColumns,onRow,rowFace,NURI} from './plaza.ts'
import {AUNTY} from './shops-east-plan.ts'

const pi=Math.PI
const black=0x202024,steel=0x939398,cream=0xc1aa8a
function logo(m:Batch,signs:Signs,text:string,x:number,y:number,z:number,w:number,h:number,bg:number,ink:number,style:string,sub=''){
  m.box(x,y,z,w+.052,h+.049,.172,0x393736)
  m.box(x,y,z+.084,w+.023,h+.021,.029,0xbeb5a3,STEEL)
  signs.sign(m,text,x,y,z+.102,w,h,0,bg,ink,style,sub)
}
function placard(m:Batch,signs:Signs,title:string,x:number,y:number,w:number,h:number,inside=false){
  signs.sign(m,title,x,y,inside?-.034:.093,w,h,inside?pi:0,0xffffff,0x222222,'art')
}

// Both notices are attached to the moving leaf, unlike the 5 decal
// immediately to their left. The live leaf has a scaled standard frame.
export function lazeezNotices(m:Batch,signs:Signs,scale=1){
  signs.sign(m,'Lazeez notice',.04,1.106*scale,.043,.346,.266*scale,0,0xeae9de,0x2c3435,'art')
  signs.sign(m,'Lazeez hours',-.247,1.118*scale,.041,.182,.292*scale,0,0xf6f1e4,0x282324,'art')
  for(const [x,w,h]of[[.04,.346,.266],[-.247,.182,.292]]){
    m.face(x,1.112*scale,-.012,w,h*scale,0xd9d6c5,PLASTER,pi)
  }
}

function cateringNotices(m:Batch,signs:Signs,scale=1){
  signs.sign(m,'Catering leaf',0,1.13*scale,.061,.753,1.822*scale,0,0xffffff,0x222222,'art')
  m.face(0,1.13*scale,-.044,.753,1.822*scale,0x338687,PLASTER,pi)
}
function auntyNotices(m:Batch,signs:Signs,scale=1){
  signs.sign(m,'Kitchen leaf',-.016,1.601*scale,.061,.711,.414*scale,0,0xffffff,0x222222,'art')
  m.face(0,1.948*scale,.056,.858,.068*scale,0x81342c,PLASTER)
  for(let i=-5;i<=5;i++)m.face(i*.073,1.948*scale,.061,.031,.023*scale,0xfcce8e)
}
function nuriNotices(m:Batch,signs:Signs,scale=1){
  for(const [title,x,y,w,h]of [
    ['Nuri takeout',-.038,1.669,.433,.417],
    ['Nuri door',0,.592,.789,.738],
    ['Nuri orders',-.038,1.236,.629,.182]
  ] as const){
    signs.sign(m,title,x,y*scale,.059,w,h*scale,0,0xffffff,0x222222,'art')
    if(title!=='Nuri takeout')m.face(x,y*scale,-.034,w,h*scale,0xc2b8a3,PLASTER,pi)
  }
}
export function shopNotices(l:Layout,e:Edge){
  if(l.b.id===39606058)return lazeezNotices
  if(l.b.id===NURI)return nuriNotices
  if(l.b.id===AUNTY)return e.door===l.doors[0]?auntyNotices:cateringNotices
}

function openNeon(m:Batch,x:number){
  const strokes=[
    [[-.01,.76],[-.04,.34],[.01,.1],[.12,.01],[.21,.14],[.236,.61],[.21,.87],[.14,.96],[.05,.92],[-.01,.76]],
    [[.289,.02],[.293,.94],[.415,.951],[.472,.822],[.471,.576],[.405,.481],[.294,.478]],
    [[.716,.938],[.543,.938],[.543,.03],[.718,.035]],[[.541,.487],[.685,.481]],
    [[.779,.017],[.779,.936],[.966,.047],[.965,.941]]
  ]
  m.frame(x,1.965,.072,0,()=>{
    for(const stroke of strokes)for(let j=1;j<stroke.length;j++){
      const v=([u,t]:number[]):V=>[(u-.5)*.336+.046*t,(t-.5)*.124,0]
      m.tube(v(stroke[j-1]),v(stroke[j]),.008,.008,0xff5c79,6,LIGHT)
    }
    m.tube([-.16,.082,0],[-.16,.273,0],.004,.004,black,4)
    m.tube([.178,.082,0],[.178,.273,0],.004,.004,black,4)
  })
}

function shawarmaWindows(m:Batch,windows:Batch,signs:Signs,w:number,door:number,width:number){
  const left=-w/2,right=w/2,closed=lazWindow
  const light=(u:number,v:number,low=.118)=>{
    windows.face((u+v)*.5,(2.263+low)*.5,.023,v-u,2.263-low,0x819194,164)
    m.box((u+v)*.5,2.268,.027,v-u,.084,.146,black)
    m.box((u+v)*.5,low,.027,v-u,.086,.142,black)
  }
  // The transoms stop at each door. The full-height windows between
  // them are punctuated by the clock pier at the former party wall.
  const u=door-width/2,v=door+width/2
  // A single uninterrupted light beside the TV, two between the
  // inactive leaf and the central clock pier. The sash is asymmetric.
  for(const [a,b] of [[-5.707,closed-.526],[closed+.526,-.137],[.137,u],[v,right]]){
    light(a,b)
    if(a>closed)m.box(b<0?-1.897:(a+b)*.5,1.18,.035,.052,2.207,.105,black)
  }
  light(closed-.477,closed+.477,.174)
  m.box((left-5.707)/2,1.158,.031,-5.707-left,2.316,.139,cream,SLATS)
  m.box(-5.706,1.158,.024,.079,2.316,.148,black,STEEL)
  m.box(-2.921,2.326,-.029,5.599,.075,.135,black,STEEL)
  m.box(-2.921,2.384,-.081,5.599,.044,.048,0xebebdf,STEEL)
  m.box(0,1.158,.023,.324,2.316,.181,0x39362e,STEEL)
  for(const x of [left,closed-.498,closed+.498,right])
    m.box(x,1.117,.03,.092,2.235,.142,black,STEEL)
  m.box(closed,2.067,.027,1.012,.097,.147,black)
  m.box(closed,1.065,.022,1.012,.068,.139,black)
  m.box(closed,.122,.024,1.134,.227,.132,black)
  m.post(closed+.413,.807,.107,.588,.025,steel,8,.025,STEEL)
  signs.sign(m,'Lazeez door',closed,.584,.122,.845,.887,0,0xfff4da,0xcd2825,'art')
  signs.sign(m,'NOW OPEN',closed,1.129,-.084,.823,.198,pi,0xcc302d,0xffffff)
  placard(m,signs,'We cater',-4.703,1.781,.575,.774)
  placard(m,signs,'We cater',-4.703,1.781,.575,.774,true)
  placard(m,signs,'Lazeez Offers',-1.018,1.802,.572,.803)
  placard(m,signs,'Student Special',4.967,1.819,.616,.781)
  placard(m,signs,'Lazeez five',1.969,1.143,.322,.534)
  placard(m,signs,'Lazeez hours',closed,1.493,.271,.222)
  placard(m,signs,'Lazeez delivery',3.441,1.111,.595,.242)
  placard(m,signs,'Lazeez drinks',3.485,.558,.34,.436)
  openNeon(m,1.687)
}

function siding(m:Batch,x:number,z:number,w:number,top:number,bottom=2.295){
  const h=top-bottom,n=Math.round(h/.132)
  m.box(x,bottom+h/2,z-.104,w,h,.188,0x786756,BOARD)
  for(let k=0;k<n;k++){
    const y=bottom+h*k/n
    m.box(x,y+h/(2*n),z-.008,w,h/n-.01,.045,0xc2ac93,BOARD)
    m.box(x,y+.011,z+.008,w,.016,.023,0x766350,BOARD)
  }
  m.box(x,bottom+.016,z-.059,w,.068,.152,0x47352c)
}
function soffit(m:Batch,x:number,w:number,d:number,y=2.295){
  m.box(x,y+.048,d/2-.059,w,.093,d+.164,0xd4c2ac,BOARD)
  const n=Math.round(w/1.942)
  for(let i=0;i<n;i++){
    const a=x-w/2+w*(i+.5)/n
    m.post(a,y-.025,1.042,.029,.103,0x4b443e,12)
    m.post(a,y-.032,1.042,.019,.084,0xffeac4,12,.081,LIGHT)
  }
}
// The corner chamfer supports its own fascia. Its west end turns back
// along the side wall before the first full-height kitchen bay.
export function northReturn(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs){
  const left=-e.length/2,right=-left,cafe=l.b.id===39606059
  const low=cafe?1.009:.158,end=cafe?-1.23:right,n=cafe?6:4,w=end-left,center=(left+end)*.5
  const h=l.b.h
  m.box(center,low/2,-.046,w,low,.133,cafe?0x674d37:black,BOARD)
  m.box(center,(h+2.27)*.5,-.045,w,h-2.27,.132,cafe?0xc8b69f:cream,BOARD)
  for(const y of [low,2.246])m.box(center,y,.023,w,.085,.142,black,STEEL)
  for(let j=0;j<=n;j++)m.box(left+w*j/n,(low+2.24)*.5,.036,.065,2.24-low,.106,black,STEEL)
  windows.face(center,(low+2.24)*.5,.019,w,2.24-low,0x809195,164)
  if(cafe){
    m.face((end+right)/2,h/2,0,right-end,h,0xc7af92,BRICK)
    siding(m,left-.951,.556,4.579,3.437)
    m.box(left+.45,2.356,.233,1.287,.095,.582,0xd2bca2,BOARD)
    for(let k=0;k<4;k++){
      const x=left-2.777+k*.904
      m.post(x,2.277,.273,.029,.074,0xffedbe,11,.08,LIGHT)
    }
    return
  }
  m.slab([[left,-.027],[right,-.027],[1.954,.296],[3.592,1.949],[-.708,1.941]],2.298,0xd4c2ac,BOARD,[],true)
  siding(m,1.447,1.97,4.337,3.58)
  m.box(1.44,3.62,1.94,4.358,.093,.151,0x42362f)
  m.frame((left-.511)/2,0,.871,-Math.PI*.25,()=>siding(m,0,.287,2.463,3.441))
  m.post(left+.019,-.093,.073,2.411,.162,cream,16,.169,PLASTER)
  for(const x of [.021,1.914])m.post(x,2.271,.987,.027,.084,0xffeacc,12,.087,LIGHT)
  logo(m,signs,'RANI CHETTINAD',1.447,2.71,2.002,4.248,.777,0x181819,0xfff6eb,'shop')
}
// Individual white channel letters rise over the gable. Stroke widths
// vary between the broad white stems and the narrow upstrokes.
function cafeName(m:Batch,x:number,z:number){
  const strokes=[
    [[0,21],[7,45],[10,41],[14,25],[16,26],[20,37],[23,38],[28,24],[37,8],[42,4]],
    [[34,27],[32,35],[32,39]],[[36,20],[36.6,18]],
    [[46,9],[42,22],[39,33],[39,41]],
    [[53,9],[48,24],[46,35],[46,39]],
    [[56,22],[54,30],[53,36]],[[59,17],[59,15]],
    [[68,25],[65,23],[62,24],[59,29],[58,35],[60,37],[63,36],[67,28],[68,23],[67,30],[68,36]],
    [[73,24],[72,36],[76,26],[78,23],[79,27],[79,35],[84,26],[86,25],[87,33],[90,39]],
    [[104,21],[100,21],[95,24],[93,27],[94,30],[101,30],[104,32],[103,36],[100,39],[96,39],[92,37]]
  ]
  for(const p of strokes){
    for(const back of [true,false]){
      const v=z+(back?.113:.177)
      const pts=p.map(([u,t]):V=>[x+(u-50)*.0367,5.205-t*.039,v])
      for(let j=1;j<p.length;j++){
        const w=back?.073:p[j][1]>p[j-1][1]?.055:.043
        m.tube(pts[j-1],pts[j],w,w,back?0x24221e:0xf8f4ef,6,back?0:LIGHT)
      }
    }
  }
}
function cafeGable(m:Batch,signs:Signs,x:number,z:number){
  const l=x+8.191,r=x+21.802,t=x+14.818,mid=(l+r)/2,w=r-l
  const color=0x6c554a
  m.tri([l,3.521,z],[r,3.642,z],[t,5.357,z],color,SLATS)
  for(let i=0;i<22;i++){
    const y=3.546+i*.078,a=l+(t-l)*((y-3.521)/1.836),b=r+(t-r)*Math.max(0,(y-3.642)/1.715)
    m.box((a+b)/2,y,z+.011,b-a,.017,.019,0x433830)
  }
  m.box(mid,3.255,z-.042,w,.713,.119,color,SLATS)
  m.box(mid,3.623,z+.016,w,.074,.084,0x48352e)
  m.box(mid,2.94,z-.021,w,.094,.119,0x342f29)
  for(const [a,y]of[[l,3.521],[r,3.642]])m.tube([a,y,z+.02],[t,5.357,z+.02],.043,.043,0x342b29,6)
  cafeName(m,t,z)
  signs.sign(m,'Fresh Cafe',x+14.738,3.241,z+.059,2.763,.486,0,color,0x1cc195,'cafe')
}
function bin(m:Batch,x:number){
  const d=0x292b2b
  m.frame(x,0,.669,0,()=>{
    m.box(0,.407,0,.666,.819,.603,d,PLASTER)
    m.box(0,.072,0,.713,.151,.632,0x202125)
    m.box(0,.954,0,.738,.089,.656,0x3a3938)
    for(const s of [-1,1])m.box(.319*s,.882,0,.093,.183,.648,d)
    m.box(0,.867,0,.603,.149,.511,0x141819)
    for(let j=-5;j<=5;j++)m.box(j*.053,.428,.307,.027,.641,.011,0x333535)
  })
}

export function northFacade(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs){
  const {b}=l,tenant=onRow(b.id)!,w=e.length,d=e.door!,
    lazeez=b.id===39606058,rani=b.id===39606057,spud=b.id===39606056,seoul=b.id===39606054
  const {cafe,roof,centers,depth}=northColumns(b.id,w)
  const left=-w*.5,door=left+d.t,x0=w/2-tenant.right
  const lEdge=rani?x0-19.479:cafe?x0+8.191:left
  const rEdge=lazeez?x0+8.191:cafe?x0+21.802:-left
  const mid=(lEdge+rEdge)*.5
  // The sign boxes sit forward of the doors. The tan piers meet the
  // glass, leaving the outer edge of the sidewalk completely open.
  soffit(m,mid,rEdge-lEdge,roof)
  siding(m,mid,roof,rEdge-lEdge,cafe?2.946:3.681)
  m.box(0,2.883,-.033,w,1.288,.134,0x544436,BOARD)
  m.box(0,2.277,.071,w,.081,.161,0x292322,STEEL)
  if(!cafe)m.box(mid,3.662,roof-.029,rEdge-lEdge,.088,.145,0x42362f)
  else cafeGable(m,signs,x0,roof)
  if(lazeez){
    logo(m,signs,'Lazeez',x0-.884,2.723,roof+.024,4.653,.553,0xad242d,0xfff6e8,'grill','MEDITERRANEAN GRILL')
    logo(m,signs,'FALAFEL  ·  WRAPS  ·  SALADS',x0+4.783,2.723,roof+.024,5.469,.552,0xad242d,0xfff6e8,'grill','Lazeez')
    for(const y of [3.19,3.499]){
      m.box(x0+1.608,y,roof+.028,.156,.094,.058,0x5c5145)
      m.tube([x0+1.608,y-.041,roof+.035],[x0+1.608,y-.07,roof+.075],.021,.024,0x322c2a)
    }
    bin(m,left-.134)
  }else if(spud){
    logo(m,signs,'i POTATO',x0-6.194,2.703,roof+.027,4.758,.766,0xd7d4c9,0xf5d265,'deli')
  }else if(seoul){
    m.box(x0-12.335,2.822,roof+.118,6.018,1.029,.256,0x151518)
    m.tube([x0-15.365,3.226,roof+.125],[x0-9.305,3.226,roof+.125],.177,.177,0x222125,12)
    logo(m,signs,'S E O U L  S O U L',x0-12.33,2.743,roof+.202,5.922,.807,0x151417,0xf7f7f5,'shop','KOREAN RESTAURANT')
  }else if(rani){
    logo(m,signs,'Rani Chettinad',x0-17.444,2.838,roof+.067,3.853,1.037,0x181819,0xfff6eb,'shop','THE INDIAN KITCHEN')
  }
  for(const u of centers){
    const post=cafe?0x574b43:cream
    if(cafe&&u>0){
      m.box(u,1.103,depth,.587,2.458,.578,post,BOARD)
      m.box(u,.108,depth,.647,.327,.625,0x362e29)
      m.box(u,1.769,depth+.294,.683,1.043,.03,0x635d56)
      signs.sign(m,'University Shops Plaza',u,1.769,depth+.313,.661,1.021,0,0xf2eee4,black,'shop','PARKING ONLY')
      m.box(u-.216,2.567,roof+.012,.837,.549,.092,0xc1a78e,BOARD)
      m.post(u,2.426,roof+.063,.079,.077,0xf4eeee,9,.104)
      continue
    }
    m.post(u,-.107,depth,2.425,.247,post,18,.254,PLASTER)
    m.post(u,2.219,depth,.085,.267,post,18,.268,PLASTER)
  }
  if(lazeez)shawarmaWindows(m,windows,signs,w,door,d.w)
  else for(const [a,c] of strips(e)){
    const d=c-a,u=left+(a+c)/2,n=Math.max(1,Math.round(d/(spud?1.307:1.444)))
    if(d<.018)continue
    m.box(u,.082,.028,d,.164,.151,black)
    m.box(u,2.235,.033,d,.069,.124,black)
    for(let j=0;j<=n;j++)m.box(left+a+j*d/n,1.141,.035,.061,2.186,.091,black)
    windows.face(u,1.156,.028,d,2.123,0x98a5ac,164)
    if(spud&&d>2.544){
      signs.sign(m,'Spud wrap',u,.521,.099,d,.731,0,0x7e5942,0xfceda1,'art')
      placard(m,signs,'OPENING SPECIALS',u+1.12,1.701,1.232,.682)
      placard(m,signs,'Spud now open',u-.576,1.392,1.282,.739)
    }
  }
  if(rani)placard(m,signs,'Biryani',1.086,1.31,.845,1.479)
  if(seoul){
    placard(m,signs,'Korean dining',-1.806,1.256,1.365,1.56)
    placard(m,signs,'Seoul menu',-1.018,1.362,.503,1.578)
    signs.sign(m,'TAKE OUT',1.899,1.579,.101,1.025,.241,0,0x301513,0xff5345)
  }
  if(!cafe&&!lazeez)signs.sign(m,'OPEN',spud?.126:seoul?1.97:.629,1.902,.102,.61,.261,0,0x281e20,0xff5646)
}

import {Batch,BOARD,BRICK,CARPET,GLASS,LIGHT,PAINT,PLASTER,ROOF,SLATS,STEEL,STONE,TILE,WOOD,tint} from './mesh.ts'
import {strips,type Edge,type Layout} from './layout.ts'
import type {Signs} from './graphics.ts'
import {lazWindow,northColumns,onRow} from './plaza.ts'

const pi=Math.PI
const black=0x202024,steel=0x939398,cream=0xc1aa8a,shingles=0x563d32
function exhaust(m:Batch,x:number,z:number,h:number,cap=false){
  m.post(x,4.6,z,h-4.6,.141,steel,16,.143,STEEL)
  m.post(x,h-.77,z,.35,.246,0x595854,16,.158,STEEL)
  m.post(x,h-.336,z,.098,.172,0x242629,16)
  m.post(x,h-.242,z,.184,cap?.32:.197,0xa6a7a4,16,cap?.326:.198,STEEL)
  m.post(x,h-.06,z,.068,cap?.327:.201,0xb3b3b0,16,.131,STEEL)
}
function logo(m:Batch,signs:Signs,text:string,x:number,y:number,z:number,w:number,h:number,bg:number,ink:number,style:string,sub=''){
  m.box(x,y,z,w+.052,h+.049,.172,0x393736)
  m.box(x,y,z+.084,w+.023,h+.021,.029,0xbeb5a3,STEEL)
  signs.sign(m,text,x,y,z+.102,w,h,0,bg,ink,style,sub)
}
function placard(m:Batch,signs:Signs,title:string,x:number,y:number,w:number,h:number,inside=false){
  signs.sign(m,title,x,y,inside?-.034:.093,w,h,inside?pi:0,0xffffff,0x222222,'art')
}

function shawarmaWindows(m:Batch,windows:Batch,signs:Signs,w:number,door:number,width:number){
  const left=-w/2,right=w/2,closed=lazWindow
  const light=(u:number,v:number,low=.118)=>{
    windows.face((u+v)*.5,(2.657+low)*.5,.023,v-u,2.657-low,0x819194)
    m.box((u+v)*.5,2.683,.027,v-u,.084,.146,black)
    m.box((u+v)*.5,low,.027,v-u,.086,.142,black)
  }
  // The transoms stop at each door. The full-height windows between
  // them are punctuated by the clock pier at the former party wall.
  const u=door-width/2,v=door+width/2
  for(const [a,b] of [[left,closed-.584],[closed+.584,-.137],[.137,u],[v,right]]){
    light(a,b)
    m.box((a+b)*.5,1.395,.035,.052,2.648,.105,black)
  }
  light(u,v,2.413)
  light(closed-.511,closed+.511,.174)
  m.box(0,1.411,.023,.324,2.823,.181,0x39362e,STEEL)
  for(const x of [left,closed-.55,closed+.55,right])
    m.box(x,1.323,.03,.092,2.609,.142,black,STEEL)
  m.box(closed,2.257,.027,1.123,.097,.147,black)
  m.box(closed,1.065,.022,1.068,.068,.139,black)
  m.box(closed,.122,.024,1.134,.227,.132,black)
  m.post(closed+.413,.807,.107,.588,.025,steel,8,.025,STEEL)
  signs.sign(m,'Lazeez door',closed,.636,.122,1.02,.986,0,0xfff4da,0xcd2825,'art')
  signs.sign(m,'NOW OPEN',closed,.967,-.084,.992,.262,pi,0xcc302d,0xffffff)
  placard(m,signs,'We cater',-.916,1.841,.665,.862)
  placard(m,signs,'Lazeez Offers',4.571,1.841,.687,.937)
  placard(m,signs,'We cater',-4.879,1.803,.642,.836,true)
}

export function northFacade(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs){
  const {b}=l,tenant=onRow(b.id)!,w=e.length,d=e.door!,
    lazeez=b.id===39606058,rani=b.id===39606057,spud=b.id===39606056,seoul=b.id===39606054
  const {cafe,roof,centers,depth}=northColumns(b.id,w)
  const left=-w*.5,soffit=3.036
  const door=left+d.t
  // Tan lap siding, a deep canopy and dark weathered shingles above the storefront glass.
  m.box(0,soffit+.054,.991,w,.103,roof+.59,0xc7b59d,BOARD)
  m.box(0,3.861,roof-.136,w,1.612,.265,0x766354,BOARD)
  for(let k=0;k<11;k++){
    m.box(0,3.154+.137*k,roof,w,.13,.051,0x9b8066,BOARD)
    m.box(0,3.091+.137*k,roof+.021,w,.013,.027,0x625344)
  }
  m.box(0,4.672,roof-.015,w,.144,.181,0x372d28)
  m.box(0,4.568,roof+.041,w,.045,.065,0x684937)
  m.box(0,3.086,roof-.066,w,.094,.216,0x47352c)
  m.box(0,3.479,0,w,1.302,.13,0x8c745d,BRICK)
  m.horizontal(0,.015,1.25,w,2.5,0xc9c1b4,STONE)
  m.box(0,-.031,2.51,w,.17,.148,0xb7b1a7,STONE)
  m.box(0,2.887,.04,w,.25,.171,0x3c302b,BOARD)
  if(!cafe){
    m.quad([left,4.716,roof+.075],[-left,4.716,roof+.075],[-left,7.262,-7.46],[left,7.262,-7.46],shingles,28)
    m.quad([left,7.262,-7.46],[-left,7.262,-7.46],[-left,5.28,-19.14],[left,5.28,-19.14],0x574338,28)
    if(rani){
      m.tri([left,4.716,roof+.071],[left,7.263,-7.46],[left,5.28,-19.14],shingles,28)
      exhaust(m,-.65,-3.37,6.709)
    }
  }else{
    // Williams has a broad front gable and a return along the patio.
    m.tri([left,4.683,roof],[-left,4.683,roof],[0,6.58,roof],0x675148,SLATS)
    m.face(0,4.396,roof+.062,w,.612,0x685346,SLATS)
    for(const side of [-1,1]){
      m.tube([0,6.62,roof+.06],[side*left,4.689,roof+.06],.068,.068,0x352d2a,6)
      const x0=side===1?left:0,x1=side===1?0:-left
      m.quad([x0,side===1?4.7:6.59,roof],[x1,side===1?6.59:4.7,roof],
        [x1,side===1?7.264:4.79,-7.46],[x0,side===1?4.79:7.264,-7.46],0x593f34,28)
    }
    m.box(0,3.73,roof+.106,w,.498,.172,0x756054,SLATS)
    m.box(0,4.052,roof+.123,w,.112,.172,0x453c34)
    m.box(0,4.617,roof+.079,w,.162,.17,0x685143,BOARD)
    signs.sign(m,'Williams',0,5.107,roof+.211,4.931,1.598,0,0x685147,0xffeed4,'cafe')
  }
  if(lazeez){
    logo(m,signs,'Lazeez',lazWindow+.013,3.634,roof+.178,w*.407,.711,0xa72526,0xfff6e8,'grill','MEDITERRANEAN GRILL')
    logo(m,signs,'FALAFEL  ·  WRAPS  ·  SALADS',door+.054,3.634,roof+.178,w*.513,.717,0xa72526,0xfff6e8,'grill','Lazeez')
    exhaust(m,-2.4,-6.3,7.46);exhaust(m,4.172,-4.809,7.118,true)
    exhaust(m,1.023,-1.781,6.34)
    m.post(.396*w,6.034,-6.141,.646,.324,0x4e4d4a,14)
  }else if(spud){
    logo(m,signs,'i POTATO',0,3.665,roof+.139,w-.553,.882,0xd7d4c9,0xf5d265,'deli')
    exhaust(m,2.06,-.963,6.63,true)
    m.box(2.17,6.79,-5.289,1.13,.635,.968,0x46433f,SLATS)
  }else if(seoul){
    m.box(0,3.688,roof+.083,w-.202,1.376,.353,0x151518)
    m.tube([left+.09,4.284,roof+.101],[-left-.09,4.284,roof+.101],.224,.224,0x222125,12)
    logo(m,signs,'S E O U L  S O U L',0,3.566,roof+.239,w-.235,.985,0x151417,0xf7f7f5,'shop','KOREAN RESTAURANT')
  }else if(rani){
    logo(m,signs,'Rani Chettinad',0,3.707,roof+.192,w+.096,1.161,0x181819,0xfff6eb,'shop','THE INDIAN KITCHEN')
  }
  for(const u of centers){
    if(cafe){
      m.box(u,1.643,depth,.681,3.33,.609,0x9c8773,BRICK)
      m.box(u,.28,depth,.758,.579,.653,0x84715b,BRICK)
    }else{
      m.post(u,-.055,depth,3.19,.269,cream,16,.254,PLASTER)
      m.post(u,2.934,depth,.146,.287,0xad957b,14)
    }
  }
  for(let i=0;i<Math.floor(w/1.873);i++){
    const x=left+w*(i+.5)/Math.floor(w/1.873)
    m.post(x,soffit-.037,1.32,.044,.103,0x423d33,12)
    m.post(x,soffit-.043,1.32,.022,.081,0xffeac4,12,.081,LIGHT)
  }
  if(lazeez)shawarmaWindows(m,windows,signs,w,door,d.w)
  else for(const [a,c] of strips(e)){
    const d=c-a,u=left+(a+c)/2,n=Math.max(1,Math.round(d/1.444))
    if(d<.018)continue
    m.box(u,.088,.028,d,.156,.181,black)
    m.box(u,2.643,.033,d,.101,.126,black)
    m.box(u,2.314,.035,d,.062,.113,black)
    for(let j=0;j<=n;j++)m.box(left+a+j*d/n,1.358,.035,.057,2.627,.09,black)
    windows.face(u,1.41,.028,d,2.548,0x98a5ac)
    if(spud&&d>2.544){
      signs.sign(m,'Spud wrap',u,.518,.099,d,.731,0,0x7e5942,0xfceda1,'art')
      placard(m,signs,'OPENING SPECIALS',u+.97,1.777,1.416,.813)
      placard(m,signs,'Spud now open',u-.976,1.418,1.488,.854)
    }
  }
  if(rani){
    placard(m,signs,'Biryani',-1.07,1.38,1.06,1.633)
  }
  if(seoul){
    placard(m,signs,'Korean dining',-1.709,1.256,1.55,1.583)
    placard(m,signs,'Seoul menu',-.56,1.366,.635,1.767)
    signs.sign(m,'TAKE OUT',1.899,1.859,.101,1.025,.241,0,0x301513,0xff5345)
  }
  if(!cafe)signs.sign(m,'OPEN',lazeez?1.465:spud?-.981:seoul?1.97:-.39,2.069,.102,.728,.294,0,0x281e20,0xff5646)
  if(cafe)m.post(-left-2,5.491,-3.149,1.193,.091,steel,10)
}
